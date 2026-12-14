import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {makeVehicleFinish} from './br481-finish.js';
import {createSBahnPaint} from './sbahn-visual-style.js?v=2';
// Bombardier FLEXITY Berlin, 09-2008 manufacturer drawing; module lengths normalized
// to published body length (the drawing includes a 40.55 m outer dimension).
export const FLEXITY_DIMENSIONS=Object.freeze({width:2.4,height:3.45,railGauge:1.435,floor:.355,entry:.295,doorWidth:1.3,doorHeight:2.02,wheelDiameter:.66});
export const FLEXITY_VARIANTS=Object.freeze({F6Z:{length:30.8,modules:5,doorsPerSide:4,seats:52},F8Z:{length:40,modules:7,doorsPerSide:5,seats:72}});
export function createFlexity(variant='F8Z'){
 const spec=FLEXITY_VARIANTS[variant];if(!spec)throw Error('Unknown Flexity variant');
 const finish=makeVehicleFinish(),cache=new Map(),std=(color,roughness=.65,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const m={yellow:createSBahnPaint(0xf3bd00),white:createSBahnPaint(0xe4e5e2),black:std(0x171b1e,.36),rubber:std(0x242729,.86),frame:std(0x353b3e,.66,.45),steel:std(0xa6afb2,.34,.82),wheel:std(0x41474a,.5,.75),wall:std(0xdcdedb,.82),floor:std(0x747775,.9),pole:std(0xe8c120,.43),glass:new THREE.MeshPhysicalMaterial({color:0x9caeb3,transparent:true,opacity:.32,depthWrite:false,side:THREE.DoubleSide,roughness:.09,clearcoat:1}),wind:new THREE.MeshPhysicalMaterial({color:0x273b42,transparent:true,opacity:.6,depthWrite:false,side:THREE.DoubleSide,roughness:.09,clearcoat:1}),light:new THREE.MeshStandardMaterial({color:0xfff9eb,emissive:0xfff5e3,emissiveIntensity:.75}),head:new THREE.MeshStandardMaterial({color:0xfff7dc,emissive:0xffebc7,emissiveIntensity:1.8}),tail:new THREE.MeshStandardMaterial({color:0xb51b28,emissive:0xb51b28,emissiveIntensity:.8}),green:std(0x328e4e,.5),red:std(0xb72328,.58)};
 for(const k of ['yellow','white','frame','steel','black'])finish.apply(m[k],{dirt:k==='frame'?.48:.23,micro:.12});
 function add(p,g,mat,x=0,y=0,z=0,name=''){const o=new THREE.Mesh(g,mat);o.position.set(x,y,z);o.name=name;o.castShadow=!mat.transparent;o.receiveShadow=true;p.add(o);return o}
 function box(p,w,h,d,mat,x,y,z,r=0,name=''){const k=[w,h,d,r].join('/');if(!cache.has(k))cache.set(k,r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2,h/2,d/2)):new THREE.BoxGeometry(w,h,d));return add(p,cache.get(k),mat,x,y,z,name)}
 function cyl(p,r,h,mat,x,y,z,axis='y'){const k='c/'+r+'/'+h;if(!cache.has(k))cache.set(k,new THREE.CylinderGeometry(r,r,h,24));const o=add(p,cache.get(k),mat,x,y,z);if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;return o}
 function bar(p,a,b,r,mat){const v=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(v);const o=cyl(p,r,d.length(),mat,...v.addScaledVector(d,.5).toArray());o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o}
 function rect(w,h,r=.05){const s=new THREE.Shape(),x=-w/2,y=-h/2;r=Math.min(r,w/2,h/2);s.moveTo(x+r,y);s.lineTo(-x-r,y);s.quadraticCurveTo(-x,y,-x,y+r);s.lineTo(-x,-y-r);s.quadraticCurveTo(-x,-y,-x-r,-y);s.lineTo(x+r,-y);s.quadraticCurveTo(x,-y,x,-y-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
 function hole(shape,w,h,r,dx=0,dy=0){shape.holes.push(new THREE.Path(rect(w,h,r).getPoints(10).map(v=>new THREE.Vector2(v.x+dx,v.y+dy))));return shape}
 function side(p,s,shape,mat,x,y,z,inside=false,name=''){const o=add(p,new THREE.ShapeGeometry(shape,10),mat,s*x,y,z,name);o.rotation.y=s*Math.PI/2+(inside?Math.PI:0);return o}


 const fabricCanvas=document.createElement('canvas');fabricCanvas.width=fabricCanvas.height=256;const fc=fabricCanvas.getContext('2d');fc.fillStyle='#25282a';fc.fillRect(0,0,256,256);let seed=217;for(let i=0;i<650;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=seed%256;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const y=seed%256;fc.fillStyle=['#a5a7a5','#777a79','#d1d1ca'][i%3];fc.fillRect(x,y,2+i%4,2+i%3)}const map=new THREE.CanvasTexture(fabricCanvas);map.colorSpace=THREE.SRGBColorSpace;const fabric=std(0xffffff,.94);fabric.map=map;
 function sign(p,text,w,h,x,y,z,rot=0){const c=document.createElement('canvas');c.width=512;c.height=96;const ctx=c.getContext('2d');ctx.fillStyle='#10171c';ctx.fillRect(0,0,512,96);ctx.fillStyle='#fff6d8';ctx.font='bold 54px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,48);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const o=add(p,new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}),x,y,z);o.rotation.y=rot;return o}
 function skin(p,a,b,mat,name){const v=[],ix=[];for(let i=0;i<a.length;i++)v.push(...a[i],...b[i]);for(let i=0;i<a.length-1;i++){const j=i*2;ix.push(j,j+1,j+2,j+2,j+1,j+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return add(p,g,mat,0,0,0,name)}
 const decalCache=new Map();
 function decal(p,text,w,h,x,y,z,rot=0,color='#20282a'){
  const key=text+color;if(!decalCache.has(key)){const cv=document.createElement('canvas');cv.width=512;cv.height=128;const ctx=cv.getContext('2d');ctx.clearRect(0,0,512,128);ctx.font='600 80px sans-serif';ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';if(text==='wheelchair-icon'||text==='buggy-icon'){
   ctx.save();ctx.translate(256,64);ctx.scale(1.7,1);ctx.strokeStyle=color;ctx.lineWidth=7;ctx.lineCap='round';ctx.lineJoin='round';
   const line=(points)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()};
   const circle=(x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke()};
   if(text==='wheelchair-icon'){circle(-12,18,23);ctx.beginPath();ctx.arc(-12,-38,7,0,Math.PI*2);ctx.fill();line([[-12,-23],[-7,2],[18,2],[33,29],[43,29]]);line([[-8,-10],[13,-10]])}
   else{circle(-24,33,8);circle(24,33,8);line([[-39,-34],[-29,-34],[-13,19],[27,19],[39,-10],[-21,-10]]);ctx.beginPath();ctx.arc(4,-11,25,Math.PI,0);ctx.stroke()}
   ctx.restore();
  }else ctx.fillText(text,256,64,490);const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;decalCache.set(key,new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}))}
  const o=add(p,new THREE.PlaneGeometry(w,h),decalCache.get(key),x,y,z,'Vehicle marking');o.rotation.y=rot;return o
 }
 const shell=m.yellow.clone();shell.side=THREE.DoubleSide;const roof=m.white.clone();roof.side=THREE.DoubleSide;finish.apply(shell,{dirt:.23,micro:.12});finish.apply(roof,{dirt:.25,micro:.12});
 const lengths=variant==='F8Z'?[6.825,5.15,4.05,3.75,4.05,5.15,6.825]:[6.825,5.15,4.05,5.15,6.825],gap=.70;
 const root=new THREE.Group();root.name='Flexity Berlin '+variant;
 const cross=[[-1.2,2.77],[-1.16,2.97],[-1.02,3.12],[-.65,3.22],[0,3.24],[.65,3.22],[1.02,3.12],[1.16,2.97],[1.2,2.77]];
 function cab(p,end,tail){
  const g=new THREE.Group();g.name='Flexity driver cab';g.position.z=end;p.add(g);
  const profile=(x,y)=>-.19*(x/1.2)**2-.085*Math.max(0,y-1.10)-.09*Math.max(0,1.10-y);
  function face(shape,mat,x,y,d,name){
   const flat=new THREE.ShapeGeometry(shape,14),a=flat.attributes.position,idx=flat.index,v=[],normals=[];
   const at=i=>[a.getX(i)+x,a.getY(i)+y],mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
   const push=([xx,yy])=>{v.push(xx,yy,profile(xx,yy)+d);normals.push(...new THREE.Vector3(.38*xx/(1.2**2),yy>1.10?.085:-.09,1).normalize().toArray())};
   function split(a,b,c,n){if(!n){push(a);push(b);push(c);return}const ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);split(a,ab,ca,n-1);split(ab,b,bc,n-1);split(ca,bc,c,n-1);split(ab,bc,ca,n-1)}
   for(let i=0;i<idx.count;i+=3)split(at(idx.getX(i)),at(idx.getX(i+1)),at(idx.getX(i+2)),2);
   flat.dispose();const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));return add(g,geo,mat,0,0,0,name)
  }
  // Broad continuous black glass and light strip, distinct yellow apron and white cap.
  face(hole(rect(2.36,2.43,.13),2.20,1.73,.08,0,.30),m.yellow,0,1.595,0,'Cab composite surround');
  face(hole(rect(2.20,1.73,.08),2.07,1.43,.055,0,.055),m.black,0,1.895,.012,'Black front mask');
  face(rect(2.07,1.43,.055),m.wind,0,1.95,.018,'Panoramic windscreen');
  face(rect(2.25,.18,.035),m.black,0,1.035,.024,'Headlamp band');
  const cap=new THREE.Shape([new THREE.Vector2(-1.18,2.75),new THREE.Vector2(-1.13,2.96),new THREE.Vector2(-.96,3.10),new THREE.Vector2(-.65,3.18),new THREE.Vector2(.65,3.18),new THREE.Vector2(.96,3.10),new THREE.Vector2(1.13,2.96),new THREE.Vector2(1.18,2.75)]);
  face(cap,m.white,0,0,.012,'White front roof cap');
  for(const s of [-1,1]){
   face(rect(.73,.135,.026),m.black,s*.72,1.035,.028,'Lamp cluster surround');
   for(let j=0;j<4;j++){const x=s*(.48+j*.145);face(rect(.108,.083,.032),tail?(j>=2?m.tail:m.black):(j===0?m.black:m.head),x,1.035,.036,'End lamp')}
   const yy=[.39,1.10,1.22,2.61,2.77];
   // Continuous wraparound glass band at the front corner, yellow skirt below it.
   for(let j=0;j<yy.length-1;j++){
    const ys=yy.slice(j,j+2),front=ys.map(y=>[s*1.17,y,profile(s*1.17,y)]),back=ys.map(y=>[s*1.196,y,-.55]);
    skin(g,back,front,j===2?m.wind:j===1||j===3?m.black:shell,j===2?'Wraparound cab glazing':'Cab side blend');
   }
   bar(g,[s*1.18,1.22,-.55],[s*1.17,1.22,profile(s*1.17,1.22)],.015,m.black);
   bar(g,[s*1.18,2.61,-.55],[s*1.17,2.61,profile(s*1.17,2.61)],.015,m.black);
   bar(g,[s*1.13,2.45,-.20],[s*1.185,2.53,-.13],.023,m.black);
   box(g,.09,.31,.12,m.black,s*1.15,2.42,-.09,.035,'Exterior mirror');
  }
  skin(g,cross.map(([x,y])=>[x,y,-.55]),cross.map(([x,y])=>[x*.98,y-.07,profile(x*.98,y-.07)]),roof,'White roof brow');
  face(rect(2.28,.54,.11),m.yellow,0,.66,.010,'Coupler service cover');
  face(rect(2.28,.085,.025),m.black,0,.395,.018,'Lower bumper edge');
  face(hole(rect(1.84,.46,.075),1.81,.43,.065),m.rubber,0,.67,.023,'Service cover seam');
  for(const s of [-1,1])face(rect(.17,.032,.006),m.tail,s*.85,.48,.023,'Lower reflector');
  const dest=sign(g,tail?'M10  Warschauer Str.':'M10  Hauptbahnhof',1.82,.18,0,2.59,profile(0,2.59)+.050);dest.rotation.x=.085;dest.name='Destination display';
  const number=decal(g,variant==='F8Z'?'9053':'4032',.25,.12,.87,.61,profile(.87,.61)+.044);number.rotation.y=.13;
  decal(g,'BVG',.27,.10,0,.89,profile(0,.89)+.041);
  bar(g,[.04,1.20,profile(.04,1.20)+.038],[.56,2.13,profile(.56,2.13)+.038],.011,m.black);
  bar(g,[.56,1.65,profile(.56,1.65)+.04],[.56,2.23,profile(.56,2.23)+.04],.009,m.black);
  const partition=hole(rect(2.24,2.22,.025),1.42,.96,.04,0,.38);const bulk=add(g,new THREE.ShapeGeometry(partition,12),m.wall,0,1.48,-1.62,'Cab partition');bulk.material.side=THREE.DoubleSide;
  add(g,new THREE.ShapeGeometry(rect(1.42,.96,.04),12),m.glass,0,1.86,-1.62,'Cab partition glazing');
  box(g,1.95,.16,.60,m.frame,0,1.02,-.52,.06);
  for(const s of [-1,1])box(g,.42,.18,.70,m.frame,s*.74,1.02,-.88,.065,'Cab side console');
  box(g,.75,.68,.44,m.frame,0,.68,-.42,.045,'Cab desk pedestal');
  const panel=new THREE.Group();panel.name='Inclined driver instrument panel';panel.position.set(0,1.23,-.27);panel.rotation.x=-.45;g.add(panel);
  box(panel,1.91,.37,.09,m.black,0,0,0,.03);
  for(const x of [-.61,.26]){
   box(panel,.49,.28,.05,m.frame,x,0,-.061,.012);
   const cv=document.createElement('canvas');cv.width=480;cv.height=240;const ctx=cv.getContext('2d');ctx.fillStyle='#192832';ctx.fillRect(0,0,480,240);ctx.fillStyle='#c1d9e3';ctx.font='20px sans-serif';ctx.fillText(x<0?'Fahrzeugübersicht':'Geschwindigkeit',18,29);
   if(x<0){for(let i=0;i<5;i++){ctx.fillStyle='#405b67';ctx.fillRect(18+i*90,80,76,45)}ctx.fillStyle='#a1c8b0';ctx.fillText('Fahrzeugstatus',18,169)}else{ctx.strokeStyle='#c1d9e3';ctx.lineWidth=7;ctx.beginPath();ctx.arc(240,166,83,Math.PI,0);ctx.stroke();ctx.font='58px sans-serif';ctx.fillText('0',222,151);ctx.font='21px sans-serif';ctx.fillText('km/h',217,182)}
   const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;const o=add(panel,new THREE.PlaneGeometry(.43,.21),new THREE.MeshBasicMaterial({map:tex}),x,0,-.093,'Cab screen');o.rotation.y=Math.PI
  }
  for(const x of [-.31,-.15,.59,.75])for(const y of [-.08,.06])cyl(panel,.025,.024,y>0?m.green:m.steel,x,y,-.066,'z');
  const pivot=new THREE.Group();pivot.name='Controller pivot';pivot.position.set(-.48,1.10,-.62);pivot.userData.cabDrag='power';g.add(pivot);bar(pivot,[0,0,0],[0,.20,-.09],.024,m.steel).userData.cabDrag='power';box(pivot,.09,.07,.08,m.black,0,.20,-.09,.02,'Driving controller').userData.cabDrag='power';
  box(g,.25,.19,.32,m.black,-.75,1.13,-.82,.035,'Controller base');
  box(g,.07,.29,.05,m.black,.98,1.89,-1.20,.025,'Cab communication handset');
  cyl(g,.19,.32,m.frame,0,.60,-1.04);box(g,.47,.12,.43,fabric,0,.82,-1.04,.05);box(g,.47,.59,.13,fabric,0,1.15,-1.24,.05);box(g,.30,.15,.11,fabric,0,1.50,-1.24,.035,'Driver headrest');for(const s of [-1,1]){box(g,.07,.13,.31,m.black,s*.27,.99,-1.03,.024);box(g,.055,.20,.07,m.frame,s*.27,.90,-1.19,.015)}
  box(g,1.95,.045,1.02,m.wall,0,2.69,-1.17,.02);
 }
 function door(p,s,z){
  const d=new THREE.Group();d.name='Passenger doorway';d.position.z=z;d.userData.side=s;d.userData.openingWidth=1.30;p.add(d);
  for(const k of [-1,1]){
   const start=d.children.length,w=.642,localZ=k*.325;
   side(d,s,hole(rect(w,2.02,.035),w-.16,1.63,.085,0,.07),m.black,1.194,1.305,localZ,false,'Door exterior leaf');
   side(d,s,hole(rect(w,2.02,.035),w-.16,1.63,.085,0,.07),m.frame,1.16,1.305,localZ,true,'Door interior leaf');
   side(d,s,rect(w-.16,1.63,.085),m.glass,1.177,1.375,localZ,false,'Door glazing');for(const part of d.children.slice(start))part.userData.doorLeaf=k;
  }
  box(d,.02,2.02,.02,m.rubber,s*1.195,1.305,0).userData.doorSeal=true;
  // BVG: green interior request combines stop/door request; exterior requests entry.
  // Hardware shape/placement estimated; metadata describes intended virtual control only.
  const buttonDark=std(0x273033,.55),blue=std(0x2876b3,.42);
  const extZ=-s*.59;
  cyl(d,.049,.015,buttonDark,s*1.20,1.31,extZ,'x');
  const ext=cyl(d,.035,.022,m.green,s*1.207,1.31,extZ,'x');ext.name='Exterior door request';ext.userData.control='entry-request';
  decal(d,'↔',.048,.030,s*1.220,1.31,extZ,s*Math.PI/2,'#ffffff');
  for(const k of [-1,1]){
   const zz=k*.78;
   bar(d,[s*1.03,.39,zz],[s*.79,.58,zz],.025,m.steel);
   bar(d,[s*.79,.58,zz],[s*.79,2.48,zz],.024,m.pole);
   bar(d,[s*.79,2.48,zz],[s*.79,2.63,zz],.022,m.steel);
   const request=new THREE.Group();request.name=k===-s?'Interior door request':'Passenger stop request';request.userData.control='stop-and-door-request';request.position.set(s*.79,1.31,zz);d.add(request);
   box(request,.074,.115,.084,m.green,0,0,0,.013);
   cyl(request,.028,.017,m.green,-s*.041,0,0,'x');
   decal(request,k===-s?'↔':'STOP',.057,.029,-s*.052,0,0,-s*Math.PI/2,'#ffffff');
  }
  // Distinct special request at the two multi-purpose modules, not on all doors.
  if(p.userData.accessible){
   const q=new THREE.Group();q.name='Interior accessibility request';q.userData.control='accessibility-request';q.position.set(s*.79,1.06,s*.78);d.add(q);
   box(q,.074,.10,.084,blue,0,0,0,.014);cyl(q,.028,.017,blue,-s*.043,0,0,'x');decal(q,'wheelchair-icon',.055,.052,-s*.054,0,0,-s*Math.PI/2,'#ffffff');
   const e=cyl(d,.034,.02,blue,s*1.207,1.11,extZ,'x');e.name='Exterior accessibility request';e.userData.control='accessibility-request';decal(d,'wheelchair-icon',.052,.052,s*1.221,1.11,extZ,s*Math.PI/2,'#ffffff');
  }
  for(const k of [-1,1]){
   box(d,.085,2.27,.23,m.frame,s*1.12,1.50,k*.80,.022,'Dark entrance pillar');
   box(d,.026,.55,.09,m.steel,s*1.069,1.27,k*.80,.008);
  }
  const alarm=new THREE.Group();alarm.name='Passenger alarm housing';alarm.position.set(s*1.065,2.20,-s*.80);d.add(alarm);
  box(alarm,.04,.16,.12,m.red,0,0,0,.012);
  for(const k of [-1,1])bar(alarm,[-s*.03,-.065,k*.045],[-s*.052,-.125,k*.045],.010,m.red);
  bar(alarm,[-s*.052,-.125,-.045],[-s*.052,-.125,.045],.010,m.red);
  decal(alarm,'Alarm',.10,.041,-s*.025,.034,0,-s*Math.PI/2,'#fff5ed');
  const speaker=new THREE.Group();speaker.name='Passenger communication panel';speaker.position.set(s*1.065,1.84,-s*.80);d.add(speaker);box(speaker,.025,.15,.11,m.wall,0,0,0,.012);for(let i=0;i<5;i++)box(speaker,.006,.007,.075,m.black,-s*.017,.046-i*.016,0,.002);
  box(d,.033,.20,.12,m.red,s*1.065,2.10,s*.80,.012,'Emergency release placeholder');
  box(d,.008,.13,.08,m.wall,s*1.043,2.10,s*.80,.004);
  box(d,.19,.035,1.30,m.steel,s*1.095,.295,0,.006,'Low-floor threshold');
 }
 function module(index,L,center){
  const end=index===0||index===lengths.length-1,tail=index===lengths.length-1,bogie=index%2===0,hasDoors=end||!bogie;
  const p=new THREE.Group();p.name=end?'Cab module':bogie?'Bogie module':'Suspended module';p.userData.module=true;p.userData.length=L;p.position.z=center;p.rotation.y=tail?Math.PI:0;root.add(p);
  const a=-L/2,b=L/2,wallEnd=end?b-.55:b,saloonEnd=end?b-1.62:b;
  const dz=end?b-2.65:0; // keep entrance and equipment behind cab partition
  const bogieZ=end?b-4.8:0; // manufacturer side elevation: 4.8 m from the end
  p.userData.saloonEnd=saloonEnd;p.userData.accessible=index===1||index===lengths.length-2;
  box(p,2.30,.10,L,m.floor,0,.305,0,.012,'Low floor');
  for(const s of [-1,1]){
   const windows=[],ranges=hasDoors?[[a,dz-.65],[dz+.65,saloonEnd]]:[[a,saloonEnd]];
   for(const [lo,hi] of ranges){const span=hi-lo;if(span<.52)continue;const n=span>3.1?2:1,step=span/n;for(let j=0;j<n;j++)windows.push({z:lo+(j+.5)*step,w:step-.20,type:'window'})}
   if(hasDoors)windows.push({z:dz,w:1.30,type:'door'});
   if(end)windows.push({z:b-1.06,w:.92,type:'driver'});
   windows.sort((a,b)=>a.z-b.z);
   const panel=(a,b,y0,y1,mat)=>{if(b-a>.001)box(p,.055,y1-y0,b-a,mat,s*1.172,(y0+y1)/2,(a+b)/2)};
   let edge=a;
   for(const o of windows){
    const l=o.z-o.w/2,h=o.z+o.w/2;panel(edge,l,.38,2.77,m.yellow);
    if(o.type==='door'){panel(l,h,2.315,2.77,m.yellow);door(p,s,o.z)}
    else{const driver=o.type==='driver',lo=driver?1.22:1.04,hi=driver?2.61:2.48,cy=(lo+hi)/2,ht=hi-lo;panel(l,h,.38,lo,m.yellow);panel(l,h,hi,2.77,m.yellow);side(p,s,hole(rect(o.w,ht,.025),o.w-.105,ht-.10,.045),m.black,1.198,cy,o.z,false,'Window frame');side(p,s,rect(o.w-.105,ht-.10,.045),driver?m.wind:m.glass,1.176,cy,o.z,false,driver?'Driver side glazing':'Saloon glazing');side(p,s,hole(rect(o.w,ht,.025),o.w-.105,ht-.10,.045),m.wall,1.144,cy,o.z,true,'Inner window surround');if(!driver&&o.w>1.45)box(p,.024,ht-.08,.033,m.black,s*1.201,cy,o.z,.004,'Window mullion')}
    edge=h;
   }panel(edge,wallEnd,.38,2.77,m.yellow);
   // Lower side trim must end at each door opening, not cross its sill.
   for(const [lo,hi] of (hasDoors?[[a,dz-.65],[dz+.65,wallEnd]]:[[a,wallEnd]])){
    if(hi>lo)box(p,.038,.075,hi-lo,m.black,s*1.175,.375,(lo+hi)/2,.009,'Lower side skirt edge');
   }
   if(end){decal(p,'BVG',.28,.13,s*1.203,.94,b-1.43,s*Math.PI/2);decal(p,variant==='F8Z'?'9053':'4032',.27,.12,s*1.203,.69,b-1.43,s*Math.PI/2)}
   // Lower interior wall lining avoids the door openings.
   for(const [lo,hi] of ranges)if(hi-lo>.1)box(p,.048,.78,hi-lo,m.wall,s*1.12,.765,(lo+hi)/2,.01);
   const rangesForSeats=end?[[a+.18,dz-.80]]:hasDoors?[[a+.2,-.78],[.78,b-.2]]:[[a+.16,b-.16]];
   const rows=end?3:bogie?3:2;
   let seatZ=[];
   if(rangesForSeats.length===1){const [lo,hi]=rangesForSeats[0];for(let j=0;j<rows;j++)seatZ.push(lo+(j+.5)*(hi-lo)/rows)}
   else seatZ=rangesForSeats.map(([lo,hi])=>(lo+hi)/2);
   for(const [j,z] of seatZ.entries())for(const x of [.53,.94]){
    const q=new THREE.Group();q.name='Passenger seat';const folding=index===1&&j===0;q.position.set(folding?s*.86:s*x,0,folding?z+(x===.53?-.23:.23):z);q.rotation.y=folding?-s*Math.PI/2:j%2?Math.PI:0;p.add(q);if(folding){q.userData.folding=true;box(q,.31,.09,.09,m.steel,0,.64,-.20,.01,'Folding seat bracket')}
    const y=bogie?.93:.83;
    box(q,.39,.09,.40,fabric,0,y,0,.045);box(q,.39,.49,.11,fabric,0,y+.28,-.19,.04);
    box(q,.40,.48,.045,m.frame,0,y+.28,-.25,.025);if(!folding)box(q,.34,.45,.34,m.wall,0,y-.26,0,.024);
    for(const x of [-.14,.14])bar(q,[x,y+.46,-.17],[x,y+.60,-.17],.020,m.pole);bar(q,[-.14,y+.60,-.17],[.14,y+.60,-.17],.020,m.pole);
   }
   bar(p,[s*.81,2.43,a+.14],[s*.81,2.43,saloonEnd-.14],.018,m.pole);
   for(let z=a+.45;z<saloonEnd-.2;z+=.90){
    const o=add(p,new THREE.TorusGeometry(.056,.010,8,14),m.rubber,s*.81,2.27,z);o.name='Hand strap';bar(p,[s*.81,2.43,z],[s*.81,2.33,z],.01,m.rubber);
   }
  }
  box(p,2.16,.06,saloonEnd-a,m.wall,0,2.63,(a+saloonEnd)/2,.016);
  box(p,.43,.023,saloonEnd-a-.08,m.light,0,2.585,(a+saloonEnd)/2,.008,'Central ceiling light');
  for(const s of [-1,1])box(p,.32,.22,saloonEnd-a-.04,m.wall,s*.91,2.53,(a+saloonEnd)/2,.085,'Curved ceiling duct');
  const roofA=cross.map(([x,y])=>[x,y,a]),roofB=cross.map(([x,y])=>[x,y,wallEnd]);skin(p,roofA,roofB,roof,'Roof shell');
  if(bogie){
   const b=new THREE.Group();b.name='Low-floor bogie';b.position.z=bogieZ;p.add(b);box(b,1.85,.13,1.9,m.frame,0,.30,0,.035);
   for(const z of [-.86,.86])for(const s of [-1,1]){cyl(b,.33,.13,m.wheel,s*.78,.33,z,'x');cyl(b,.28,.02,m.steel,s*.85,.33,z,'x');box(b,.19,.21,.27,m.frame,s*.97,.32,z,.025);cyl(b,.115,.10,m.rubber,s*.94,.47,z);for(let k=0;k<4;k++)cyl(b,.12,.017,m.steel,s*.94,.44+k*.035,z)}
   for(const s of [-1,1])box(b,.11,.08,.93,m.frame,s*.73,.14,0,.025,'Track brake');
   for(const s of [-1,1])for(const axle of [-.86,.86]){const z=bogieZ+axle;box(p,.075,.45,1.06,m.yellow,s*1.15,.465,z,.055,'Wheel access skirt');side(p,s,hole(rect(1.05,.44,.055),1.00,.39,.04),m.rubber,1.194,.465,z,false,'Wheel access seam');box(p,.024,.035,.16,m.black,s*1.198,.61,z,.005,'Skirt handle')}
   box(p,1.31,.10,L-.65,m.frame,0,.23,0,.025);
  }
  if(end)cab(p,b,tail);
  if(!end||!tail)sign(p,'M10 Hauptbahnhof',.83,.14,0,2.46,a+.31);
  if(hasDoors&&!end){
   for(const s of [-1,1]){const marker=decal(p,s===1?'wheelchair-icon':'buggy-icon',.49,.47,s*.61,.361,dz+.05,0,'#e7c228');marker.rotation.x=-Math.PI/2;marker.name='Accessible floor marking';decal(p,s===1?'Rollstuhl':'Kinderwagen',.54,.12,s*1.203,.82,dz+.88,s*Math.PI/2);}
   for(const s of [-1,1])box(p,.045,.30,.38,m.glass,s*1.05,1.68,dz+.88,.014,'Vestibule screen');
  }
  if(index===1){const machine=new THREE.Group();machine.name='Ticket machine';machine.position.set(-1.04,1.33,.99);p.add(machine);box(machine,.24,.64,.36,m.pole,0,0,0,.035);box(machine,.018,.50,.30,m.wall,.128,0,0,.012);const screen=sign(machine,'Tickets',.23,.15,.142,.12,0,Math.PI/2);box(machine,.018,.06,.22,m.black,.145,-.20,0,.009);bar(machine,[-.06,-.32,0],[-.06,-.69,0],.025,m.steel);}
  if(index%2===0&&!end){const monitor=sign(p,'M10  Hauptbahnhof',.73,.19,0,2.47,a+.47,0);monitor.name='Passenger information screen';}
 }
 let cursor=spec.length/2;const joints=[];
 for(let i=0;i<lengths.length;i++){const L=lengths[i];module(i,L,cursor-L/2);cursor-=L;if(i<lengths.length-1){joints.push(cursor-gap/2);cursor-=gap}}
 for(const z of joints){
  const g=new THREE.Group();g.name='Articulation gangway';g.position.z=z;root.add(g);
  box(g,1.86,.075,.74,m.floor,0,.3175,0,.012,'Articulation floor');
  const ring=add(g,new THREE.CylinderGeometry(.83,.83,.009,48),m.floor,0,.359,0,'Turntable floor');
  for(let i=0;i<12;i++){const zz=-.33+i*.06;for(const s of [-1,1])box(g,.085,2.41,.054,m.rubber,s*1.11,1.55,zz,.016);box(g,2.30,.085,.054,m.rubber,0,2.78,zz,.014)}
  for(let j=0;j<10;j++){const zz=-.315+j*.07;for(const s of [-1,1])box(g,.055,2.10,.058,m.frame,s*.98,1.42,zz,.016,'Inner bellows rib');box(g,1.96,.07,.058,m.frame,0,2.55,zz,.012,'Inner bellows roof rib');for(const s of [-1,1])bar(g,[s*.98,2.46,zz],[s*.83,2.55,zz],.033,m.frame)}
 }
 // Single-arm pantograph is a static visual assembly, not a live electrical system.
 const pan=new THREE.Group();pan.name='Single-arm pantograph';pan.position.z=variant==='F8Z'?-5:0;root.add(pan);
 box(pan,1.15,.11,1.08,m.frame,0,3.28,0,.045);
 for(const s of [-1,1]){cyl(pan,.085,.14,m.rubber,s*.38,3.39,-.30);bar(pan,[s*.25,3.43,-.30],[s*.25,4.22,.36],.045,m.frame);bar(pan,[s*.25,4.22,.36],[s*.19,4.87,-.25],.035,m.steel)}
 box(pan,1.50,.045,.13,m.black,0,4.90,-.25,.02,'Contact strip');
 for(const q of root.children.filter(o=>o.userData.module&&o.name!=='Suspended module')){const z=q.position.z;box(root,1.55,.20,1.75,m.white,0,3.34,z,.055,'Roof HVAC');for(let j=0;j<9;j++)box(root,.98,.014,.025,m.frame,0,3.447,z-.68+j*.17);for(const s of [-1,1])box(root,.025,.085,1.31,m.frame,s*.78,3.34,z,.006,'Roof ventilation grille')}
 for(const s of [-1,1])bar(pan,[s*.49,3.33,-.43],[s*.49,3.33,.43],.022,m.steel);
 root.userData={variant,spec,finish,revision:5,prototype:true};root.updateMatrixWorld(true);return root;
}
