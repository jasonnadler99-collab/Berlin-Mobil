import * as THREE from 'three';
import {SBAHN_STYLE,createSBahnPaint} from './sbahn-visual-style.js?v=1';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {makeVehicleFinish} from './br481-finish.js';
// Independent reconstruction; official dimensions, approximate local detail geometry.
// https://sbahn.berlin/das-unternehmen/fahrzeugpark/die-neue-s-bahn/
// Siemens/Stadler vehicle sheet, side elevation and passenger layout, 2016.
export const BR483_DIMENSIONS=Object.freeze({length:36.8,width:3.14,height:3.60,railGauge:1.435,wheelDiameter:.82,bogieWheelbase:2.10,floor:1.0,doorWidth:1.30});
export function createBR483Fleet(){
 const finish=makeVehicleFinish(),cache=new Map();
 const std=(color,roughness=.7,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const paint=createSBahnPaint;
 const m={yellow:paint(SBAHN_STYLE.yellow),red:paint(SBAHN_STYLE.red),black:std(0x171c20,.36,.15),roof:std(0x969b9a,.69,.32),rubber:std(0x242729,.91),frame:std(0x52595d,.67,.45),steel:std(0xa6afb2,.34,.82),wheel:std(0x41474a,.5,.75),wall:std(0xe4e5e0,.82),floor:std(0x666a6b,.92),blue:std(0x22528b,.63),seatback:std(0x6a737a,.72),glass:new THREE.MeshPhysicalMaterial({color:0xb0c3cb,transparent:true,opacity:.26,depthWrite:false,side:THREE.DoubleSide,roughness:.09,clearcoat:1}),wind:new THREE.MeshPhysicalMaterial({color:0x263e48,transparent:true,opacity:.68,depthWrite:false,side:THREE.DoubleSide,roughness:.09,clearcoat:1}),light:new THREE.MeshStandardMaterial({color:0xf5f3e8,emissive:0xf5f3e8,emissiveIntensity:.75}),head:new THREE.MeshStandardMaterial({color:0xfff8ed,emissive:0xfff3da,emissiveIntensity:2}),tail:new THREE.MeshStandardMaterial({color:0xd32330,emissive:0xb81520,emissiveIntensity:.9}),green:new THREE.MeshBasicMaterial({color:0x44c77b}),amber:new THREE.MeshBasicMaterial({color:0xf4ad3c})};
 for(const [key,dirt] of [['yellow',.24],['red',.42],['black',.25],['roof',.45],['frame',.55],['wheel',.5],['steel',.18]])finish.apply(m[key],{dirt,micro:.12,roof:key==='roof'?.9:0});
 function add(p,g,mat,x=0,y=0,z=0,name=''){const o=new THREE.Mesh(g,mat);o.position.set(x,y,z);o.name=name;o.castShadow=!mat.transparent;o.receiveShadow=true;p.add(o);return o}
 function box(p,w,h,d,mat,x,y,z,r=0,name=''){const k=[w,h,d,r].join('/');if(!cache.has(k))cache.set(k,r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2,h/2,d/2)):new THREE.BoxGeometry(w,h,d));return add(p,cache.get(k),mat,x,y,z,name)}
 function cyl(p,r,h,mat,x,y,z,axis='y'){const k='c/'+r+'/'+h;if(!cache.has(k))cache.set(k,new THREE.CylinderGeometry(r,r,h,24));const o=add(p,cache.get(k),mat,x,y,z);if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;return o}
 function bar(p,a,b,r,mat){const v=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(v);const o=cyl(p,r,d.length(),mat,...v.addScaledVector(d,.5).toArray());o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o}
 function rect(w,h,r=.05){const s=new THREE.Shape(),x=-w/2,y=-h/2;r=Math.min(r,w/2,h/2);s.moveTo(x+r,y);s.lineTo(-x-r,y);s.quadraticCurveTo(-x,y,-x,y+r);s.lineTo(-x,-y-r);s.quadraticCurveTo(-x,-y,-x-r,-y);s.lineTo(x+r,-y);s.quadraticCurveTo(x,-y,x,-y-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
 function hole(shape,w,h,r,dx=0,dy=0){shape.holes.push(new THREE.Path(rect(w,h,r).getPoints(10).map(v=>new THREE.Vector2(v.x+dx,v.y+dy))));return shape}
 function side(p,s,shape,mat,x,y,z,inside=false,name=''){const o=add(p,new THREE.ShapeGeometry(shape,10),mat,s*x,y,z,name);o.rotation.y=s*Math.PI/2+(inside?Math.PI:0);return o}
 const seatCanvas=document.createElement('canvas');seatCanvas.width=seatCanvas.height=128;const ctx=seatCanvas.getContext('2d');ctx.fillStyle='#477bc4';ctx.fillRect(0,0,128,128);ctx.fillStyle='#173e82';for(let y=0;y<8;y++)for(let x=0;x<8;x++)ctx.fillRect(x*16+3,y*16+3,10,10);const seatMap=new THREE.CanvasTexture(seatCanvas);seatMap.colorSpace=THREE.SRGBColorSpace;seatMap.wrapS=seatMap.wrapT=THREE.RepeatWrapping;seatMap.repeat.set(2,2);const upholstery=std(0xffffff,.91);upholstery.map=seatMap;
 function sign(p,text,w,h,x,y,z,rotation=0){const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');g.fillStyle='#111619';g.fillRect(0,0,512,96);g.fillStyle='#ffc15b';g.font='bold 54px monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,48);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const o=add(p,new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}),x,y,z);o.rotation.y=rotation;return o}
 const pitch=18.4,end=8.95,doors=[-5.7,0,5.7];
 const noseProfile=(x,y)=>.066-.044*(x/1.57)**2-.095*Math.max(0,y-1.6);
 const roofCross=[[-1.57,3.25],[-1.46,3.40],[-1.25,3.49],[-.72,3.55],[0,3.57],[.72,3.55],[1.25,3.49],[1.46,3.40],[1.57,3.25]];
 function skin(p,a,b,mat,name){const v=[],ix=[];for(let i=0;i<a.length;i++)v.push(...a[i],...b[i]);for(let i=0;i<a.length-1;i++){const j=i*2;ix.push(j,j+1,j+2,j+2,j+1,j+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return add(p,g,mat,0,0,0,name)}
 const nosePaint=paint(SBAHN_STYLE.yellow);nosePaint.side=THREE.DoubleSide;finish.apply(nosePaint,{dirt:.24,micro:.12});
 const apronPaint=paint(SBAHN_STYLE.red);apronPaint.side=THREE.DoubleSide;finish.apply(apronPaint,{dirt:.42,micro:.12});
 function sideWall(p,s,cab){
  const openings=doors.map(z=>({z,w:1.30,type:'door'}));
  for(const z of [-7.65,-3.84,-1.92,1.92,3.84])openings.push({z,w:1.55,type:'window'});
  openings.push({z:7.65,w:cab?.76:1.55,type:cab?'cab':'window'});
  openings.sort((a,b)=>a.z-b.z);
  const panel=(a,b,lo,hi,mat)=>{if(b-a>.001)box(p,.055,hi-lo,b-a,mat,s*1.536,(lo+hi)/2,(a+b)/2)};
  let edge=-end;
  for(const {z,w,type} of openings){
   const a=z-w/2,b=z+w/2;
   panel(edge,a,1,1.56,m.red);panel(edge,a,1.56,3.25,m.yellow);
   panel(a,b,3.08,3.25,m.yellow);
   if(type==='door'){
    const door=new THREE.Group();door.name='Passenger doorway';door.position.z=z;door.userData={side:s,openingWidth:w};p.add(door);
    for(const k of [-1,1]){
     const start=door.children.length,z=k*w/4,lw=w/2-.012,shape=hole(rect(lw,2.06,.035),lw-.20,1.61,.12,0,.03);
     side(door,s,shape,m.black,1.565,2.04,z);side(door,s,hole(rect(lw,2.06,.035),lw-.20,1.61,.12,0,.03),m.red,1.513,2.04,z,true);
     side(door,s,rect(lw-.20,1.61,.12),m.glass,1.535,2.07,z);
     box(door,.020,.032,lw-.16,m.green,s*1.568,3.04,z,.006);for(const part of door.children.slice(start))part.userData.doorLeaf=k;
    }
    box(door,.026,2.05,.021,m.rubber,s*1.565,2.04,0).userData.doorSeal=true;
    // Series interior photo: round opening button on the narrow central door stile.
    const buttonZ=-s*.065;
    cyl(door,.041,.018,m.black,s*1.574,1.72,buttonZ,'x');
    cyl(door,.033,.012,m.green,s*1.585,1.72,buttonZ,'x').name='Exterior door button';
    cyl(door,.041,.016,m.black,s*1.502,1.72,buttonZ,'x');
    cyl(door,.033,.012,m.green,s*1.491,1.72,buttonZ,'x').name='Interior door button';
    // Dark gray entrance jambs: opposite sides are defined relative to the interior view.
    const jambMat=std(0x515457,.78),red=std(0xc22530,.59),white=std(0xe4e5e0,.65);
    const left=-s*.84,right=s*.84;
    for(const z of [left,right])box(door,.055,2.02,.25,jambMat,s*1.47,2.03,z,.014);
    const call=new THREE.Group();call.name='Passenger intercom';call.position.set(s*1.432,1.73,left);door.add(call);
    box(call,.035,.24,.14,white,0,0,0,.014);
    for(let i=0;i<5;i++)box(call,.008,.009,.078,m.black,-s*.021,.066-i*.016,0,.002);
    cyl(call,.029,.012,red,-s*.025,-.072,0,'x');
    const brake=new THREE.Group();brake.name='Passenger emergency brake';brake.position.set(s*1.432,2.48,left);door.add(brake);
    box(brake,.048,.17,.13,red,0,0,0,.012);box(brake,.028,.034,.09,m.black,-s*.031,-.018,0,.006);
    const release=new THREE.Group();release.name='Emergency door release';release.position.set(s*1.432,2.50,right);door.add(release);
    box(release,.042,.14,.12,red,0,0,0,.009);
    box(release,.009,.115,.10,m.glass,-s*.026,0,0,.004);
    box(release,.012,.16,.098,red,-s*.025,-.19,0,.004);
    // Visual geometry only; no simulated emergency operation.
    
    box(door,.14,.035,w,m.steel,s*1.49,1.00,0,.01);
   }else if(type==='cab'){
    side(p,s,hole(rect(w,2.06,.04),w-.27,.96,.08,0,.32),m.yellow,1.566,2.04,z);
    side(p,s,rect(w-.27,.96,.08),m.glass,1.535,2.36,z);
    box(p,.04,.22,.04,m.steel,s*1.575,1.80,z-.26,.01);
    side(p,s,rect(w,.54,.015),m.red,1.567,1.28,z);
   }else{
    panel(a,b,1,1.56,m.red);panel(a,b,1.56,1.76,m.yellow);
    const outer=hole(rect(w,1.32,.014),w-.06,1.23,.10);
    side(p,s,outer,m.yellow,1.56,2.42,z);
    side(p,s,hole(rect(w-.06,1.23,.10),w-.17,1.12,.08),m.black,1.567,2.42,z);
    side(p,s,rect(w-.17,1.12,.08),m.glass,1.542,2.42,z);
    side(p,s,hole(rect(w,1.32,.014),w-.17,1.12,.08),m.wall,1.503,2.42,z,true);
    panel(a,b,1.76,1.77,m.yellow);
   }
   edge=b;
  }
  panel(edge,cab?end-.28:end,1,1.56,m.red);panel(edge,cab?end-.28:end,1.56,3.25,m.yellow);
  if(cab){
   // Exterior camera, positioned in the side pillar without obstructing the door.
   const q=new THREE.Group();q.position.set(s*1.548,2.96,8.35);q.name='Exterior door monitoring camera';p.add(q);
   box(q,.06,.105,.15,m.black,0,0,0,.026);const lens=cyl(q,.024,.012,m.glass,s*.036,-.006,.025,'x');lens.name='Exterior camera lens';
  }
 }
 function lettering(p,text,w,h,x,y,z,rotation=0){
  const c=document.createElement('canvas');c.width=1024;c.height=192;const g=c.getContext('2d');g.clearRect(0,0,1024,192);g.font='600 106px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f0eee6';g.fillText(text,512,96);const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;const o=add(p,new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),x,y,z,'Vehicle lettering');o.rotation.y=rotation;return o
 }
 function cabFront(p,tail){
  // Independently estimated sloped and softly curved composite nose.
  const g=new THREE.Group();g.name='Full driver cab';g.position.z=end;p.add(g);
  const profile=noseProfile;
  const front=(shape,mat,x,y,d,name='')=>{
   const flat=new THREE.ShapeGeometry(shape,12),pos=flat.attributes.position,idx=flat.index,vertices=[],normals=[];
   const push=(a,b)=>{vertices.push(a,b,profile(a,b)+d);normals.push(...new THREE.Vector3(.088*a/(1.57**2),b>1.6?.095:0,1).normalize().toArray())};
   const at=i=>[pos.getX(i)+x,pos.getY(i)+y],mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
   function split(a,b,c,n){if(!n){push(...a);push(...b);push(...c);return}const ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);split(a,ab,ca,n-1);split(ab,b,bc,n-1);split(ca,bc,c,n-1);split(ab,bc,ca,n-1)}
   for(let i=0;i<idx.count;i+=3)split(at(idx.getX(i)),at(idx.getX(i+1)),at(idx.getX(i+2)),2);
   flat.dispose();const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geom.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));return add(g,geom,mat,0,0,0,name)
  };
  front(hole(rect(3.12,2.05,.20),2.52,1.90,.13,0,-.015),m.yellow,0,2.55,0);
  // Swept connector surfaces bridge the side panels to the curved nose. The
  // production lower apron continues the red side sill.
  for(const s of [-1,1]){
   const ys=[1.0,1.20,1.42,1.56,1.8,2.2,2.65,3.0,3.25];
   const edgeX=y=>s*(y<1.20?1.50+(y-1.0)*.30:y>3.0?1.56-(y-3.0)*.11:1.56);
   for(let i=0;i<ys.length-1;i++){
    const a=ys[i],b=ys[i+1];skin(g,[[s*1.5635,a,-.28],[s*1.5635,b,-.28]],[[edgeX(a),a,profile(edgeX(a),a)],[edgeX(b),b,profile(edgeX(b),b)]],a<1.56?apronPaint:nosePaint,'Nose side transition');
   }
  }
  const roofEdge=roofCross.map(([x,y])=>[x,y,-.28]);const noseEdge=roofCross.map(([x])=>{const xx=x/1.57*1.56,corner=Math.max(0,Math.abs(xx)-1.36),yy=3.375+Math.sqrt(Math.max(0,.20**2-corner**2));return [xx,yy,profile(xx,yy)]});
  skin(g,roofEdge,noseEdge,nosePaint,'Curved nose roof transition');
  front(hole(rect(2.52,1.90,.13),2.30,1.22,.10,0,.055),m.black,0,2.535,.008,'Front mask');
  front(rect(2.30,1.22,.10),m.wind,0,2.59,.012,'Windscreen');
  front(hole(rect(2.35,1.27,.115),2.30,1.22,.10),m.rubber,0,2.59,.018,'Windscreen gasket');
  front(hole(rect(3.10,.86,.12),.86,.52,.06,0,.01),m.red,0,1.14,.002,'Red production apron');
  front(hole(rect(2.45,.42,.09),2.22,.31,.06),m.black,0,1.78,.018,'Lower light surround');
  // Side pillars and upper cap provide depth; no solid block behind the glass.
  for(const s of [-1,1]){
   // Swept shell replaces the protruding exterior pillar.
   box(g,.66,.23,.10,m.black,s*1.07,1.27,.065,.045);
   for(let i=0;i<5;i++)box(g,.56,.014,.025,m.frame,s*1.07,1.20+i*.032,.124,.004);
   front(rect(.64,.13,.055),m.black,s*.78,1.78,.025);
   front(rect(.55,.044,.020),tail?m.tail:m.head,s*.78,1.78,.031,'End lamp');
  }
  // Roof brow is integrated into the swept shell.
  front(rect(.36,.028,.010),tail?m.black:m.head,0,3.445,.028,'Upper headlamp');
  box(g,.77,.48,.32,m.black,0,1.15,-.15,.04);
  box(g,.36,.23,.37,m.steel,0,.72,.020,.05);
  cyl(g,.085,.20,m.frame,0,.72,.15,'z');
  // Nominal outer coupler face is 9.20 m from car center.
  box(g,.34,.21,.23,m.frame,0,.61,.135,.035,'Outer coupler');
  if(!tail){const display=sign(g,'S41  Ring',1.68,.15,0,3.31,profile(0,3.31)+.032);display.rotation.x=.095;display.name='Destination display';}
  else front(rect(1.68,.15,.015),m.black,0,3.31,.025);
  const wiper=(a,b,r)=>bar(g,[...a,profile(...a)+.038],[...b,profile(...b)+.038],r,m.rubber);
  wiper([.04,1.99],[.83,2.64],.014);
  wiper([.77,2.20],[.83,2.64],.01);wiper([.83,2.64],[.89,3.02],.01);
  // Interior separated by a rear bulkhead and a blue console with inclined screens.
  box(g,2.88,2.18,.075,m.wall,0,2.09,-2.14,.02);
  box(g,.72,1.94,.085,m.seatback,-.85,2.02,-2.095,.035);
  box(g,.46,.60,.015,m.glass,-.85,2.56,-2.043,.03);
  box(g,2.73,.19,.68,m.blue,0,1.69,-.39,.075);
  const panel=new THREE.Group();panel.position.set(0,1.96,-.12);panel.rotation.x=-.48;g.add(panel);
  box(panel,2.60,.46,.085,m.blue,0,0,0,.035);
  for(const [i,x] of [-.67,.20].entries()){
   box(panel,.62,.34,.07,m.black,x,.015,-.07,.025);
   const cv=document.createElement('canvas');cv.width=512;cv.height=256;const ctx=cv.getContext('2d');ctx.fillStyle='#182a35';ctx.fillRect(0,0,512,256);ctx.fillStyle='#c1d9e2';ctx.font='22px sans-serif';ctx.fillText(i?'Fahrzeugstatus':'Geschwindigkeit',20,32);
   if(!i){ctx.strokeStyle='#c4e5e8';ctx.lineWidth=7;ctx.beginPath();ctx.arc(245,180,90,Math.PI,0);ctx.stroke();ctx.font='56px sans-serif';ctx.fillText('0',230,165);ctx.font='20px sans-serif';ctx.fillText('km/h',225,192)}else{for(let k=0;k<4;k++){ctx.fillStyle='#426b80';ctx.fillRect(22,52+k*42,468,32);ctx.fillStyle='#c2dfb6';ctx.fillText(['Türen','Bremse','Bordnetz','Diagnose'][k],34,75+k*42)}}
   const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;const screen=add(panel,new THREE.PlaneGeometry(.51,.24),new THREE.MeshBasicMaterial({map:tex}),x,.015,-.118,'Driver display');screen.rotation.y=Math.PI;
  }
  for(const x of [-1.12,.67,.83,.99,1.13])for(const y of [-.10,.035,.15])cyl(panel,.034,.025,y===.15?m.tail:m.steel,x,y,-.07,'z');
  box(g,.48,.08,.28,m.black,.34,1.81,-.55,.03);const pivot=new THREE.Group();pivot.name='Controller pivot';pivot.position.set(.34,1.84,-.55);pivot.userData.cabDrag='power';g.add(pivot);bar(pivot,[0,0,0],[0,.20,-.11],.021,m.steel).userData.cabDrag='power';box(pivot,.07,.08,.09,m.black,0,.20,-.11,.025,'Controller grip').userData.cabDrag='power';
  cyl(g,.23,.12,m.frame,.27,1.06,-1.36);cyl(g,.08,.32,m.steel,.27,1.28,-1.36);box(g,.55,.13,.52,m.seatback,.27,1.48,-1.36,.06);box(g,.55,.66,.15,m.seatback,.27,1.87,-1.62,.06);
  box(g,2.6,.06,1.72,m.wall,0,3.19,-1.18,.02,'Recessed cab ceiling');box(g,.72,.024,.20,m.light,0,3.15,-1.18,.01);
 }
 function openEnd(p,z){for(const x of [-1.05,1.05])box(p,.70,2.24,.12,m.wall,x,2.12,z,.035);box(p,1.4,.33,.13,m.wall,0,3.08,z,.035);for(const x of [-.77,.77])box(p,.12,2.05,.28,m.rubber,x,2.03,z,.03);box(p,1.62,.14,.28,m.rubber,0,3.09,z,.03)}
 function car(root,index,count){
  const isEnd=index===0||index===count-1,tail=index===count-1;
  const p=new THREE.Group();p.name=isEnd?'End car':'Intermediate car';p.userData.car=true;p.position.z=(count/2-index-.5)*pitch;p.rotation.y=index>=count/2?Math.PI:0;root.add(p);
  box(p,3.0,.16,17.90,m.floor,0,.92,0,.02);
  for(const s of [-1,1])sideWall(p,s,isEnd);
  // Swept rounded roof shell; internal ceiling is separate.
  const cross=[[-1.57,3.25],[-1.46,3.40],[-1.25,3.49],[-.72,3.55],[0,3.57],[.72,3.55],[1.25,3.49],[1.46,3.40],[1.57,3.25]],verts=[],ix=[];
  for(const z of [-end,isEnd?end-.28:end])for(const [x,y] of cross)verts.push(x,y,z);
  for(let i=0;i<8;i++)ix.push(i,i+9,i+1,i+1,i+9,i+10);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setIndex(ix);geo.computeVertexNormals();m.roof.side=THREE.DoubleSide;add(p,geo,m.roof);
  for(const z of [-4.3,4.3]){box(p,1.34,.075,1.44,m.roof,0,3.562,z,.025);for(let i=0;i<10;i++)box(p,.99,.012,.021,m.frame,0,3.595,z-.50+i*.10)}
  box(p,2.7,.17,17.2,m.frame,0,.75,0,.04);
  // Distinct underfloor equipment housings, with independent service panels.
  for(const [z,w,d,name] of [[-3.9,1.92,1.55,'Auxiliary inverter enclosure'],[-1.75,1.78,1.42,'Battery enclosure'],[.60,1.94,1.80,'Traction inverter enclosure'],[3.5,1.85,1.48,'Electrical equipment enclosure']]){
   const q=new THREE.Group();q.position.z=z;q.name=name;p.add(q);box(q,w,.38,d,m.frame,0,.51,0,.035);
   for(const s of [-1,1]){
    box(q,.028,.29,d-.12,m.black,s*(w/2+.006),.51,0,.008);
    for(let i=0;i<7;i++)box(q,.028,.017,d-.25,m.steel,s*(w/2+.019),.40+i*.035,0,.004);
    for(const zz of [-d/2+.11,d/2-.11])box(q,.05,.06,.04,m.steel,s*(w/2+.024),.55,zz,.008);
   }
  }
  for(const bz of [-6.0,6.0]){
   const b=new THREE.Group();b.name='Bogie';b.position.z=bz;p.add(b);box(b,2.12,.21,2.55,m.frame,0,.59,0,.05);
   for(const dz of [-1.05,1.05]){cyl(b,.065,1.95,m.steel,0,.41,dz,'x');for(const s of [-1,1]){cyl(b,.41,.13,m.wheel,s*.78,.41,dz,'x');cyl(b,.36,.018,m.steel,s*.85,.41,dz,'x');cyl(b,.13,.07,m.frame,s*.91,.41,dz,'x');box(b,.21,.21,.32,m.frame,s*.99,.47,dz,.04);cyl(b,.13,.22,m.rubber,s*.99,.73,dz);}}
   for(const s of [-1,1]){
    box(b,.28,.13,.56,m.frame,s*1.17,.43,.2,.03);bar(b,[s*.98,.42,-.9],[s*.98,.75,-.38],.032,m.steel);
    box(b,.19,.19,2.25,m.frame,s*.96,.61,0,.035);
    for(const zz of [-1.05,1.05]){
     // Spring, axlebox and brake detail; wheel contact geometry is unchanged.
     for(let k=0;k<5;k++)cyl(b,.144,.018,m.steel,s*.99,.64+k*.036,zz);
     box(b,.20,.19,.24,m.frame,s*1.02,.46,zz,.025);
     cyl(b,.18,.045,m.steel,s*.91,.41,zz,'x');
     box(b,.13,.17,.22,m.black,s*.94,.57,zz+.19,.025);
    }
    const spring=cyl(b,.22,.13,m.rubber,s*.75,.77,0);spring.name='Secondary air spring';
    cyl(b,.225,.025,m.steel,s*.75,.84,0);
    bar(b,[s*.86,.64,-.42],[s*.86,.86,.20],.032,m.steel).name='Bogie damper';
    const shoe=box(b,.19,.08,.28,m.frame,s*1.37,.29,.36,.025,'Third rail collector shoe');box(b,.08,.15,.13,m.rubber,s*1.29,.40,.36,.014);
   }
   box(b,.88,.25,.44,m.frame,0,.48,-.52,.045,'Traction motor');
   box(b,.48,.21,.33,m.steel,.28,.48,.65,.035,'Gearbox');
  }
  const lo=-8.88,hi=isEnd?6.72:8.88;
  function seat(s,x,z,dir){
   const q=new THREE.Group();q.position.set(s*x,0,z);q.rotation.y=dir===1?0:Math.PI;q.name='Passenger seat';p.add(q);
   box(q,.44,.10,.43,upholstery,0,1.47,0,.05);box(q,.44,.57,.10,upholstery,0,1.79,-.205,.045);box(q,.45,.56,.052,m.seatback,0,1.79,-.27,.03);box(q,.40,.065,.34,m.seatback,0,1.39,0,.02);
   bar(q,[0,1.38,-.16],[s*.24,1.18,-.16],.028,m.steel);
  }
  // Match current published production totals (31 fixed + 10 folding per end car,
  // 44 fixed + 10 folding per intermediate car). Individual positions remain estimated.
  const rows=isEnd?[[-7.85,1],[-6.85,-1],[-4.35,1],[-3.35,-1],[-2.35,1],[-1.35,-1],[1.35,1],[2.35,-1]]:[[-4.35,1],[-3.35,-1],[-2.35,1],[-1.35,-1],[1.10,1],[1.96,-1],[2.82,1],[3.68,-1],[4.54,1],[6.85,1],[7.85,-1]];
  for(const [z,dir] of rows)for(const s of [-1,1])for(const x of [.73,1.19]){
   if(isEnd&&z===2.35&&s===1&&x===.73)continue;
   seat(s,x,z,dir)
  }
  for(const s of [-1,1])for(const z of (isEnd?[2.98,3.43,3.88,4.33,4.78]:[-8.40,-7.97,-7.54,-7.11,-6.68])){const q=new THREE.Group();q.name='Fold-up seat';q.position.set(s*1.22,0,z);q.rotation.y=-s*Math.PI/2;p.add(q);box(q,.41,.085,.39,upholstery,0,1.47,0,.04);box(q,.41,.50,.08,upholstery,0,1.77,-.20,.04)}
  box(p,2.84,.045,hi-lo,m.wall,0,3.13,(lo+hi)/2,.01);
  for(const s of [-1,1]){
   let a=lo;for(const d of doors){const b=d-.68;if(b>a)box(p,.05,.67,b-a,m.wall,s*1.47,1.34,(a+b)/2,.01);a=d+.68}
   if(hi>a)box(p,.05,.67,hi-a,m.wall,s*1.47,1.34,(a+hi)/2,.01);
   box(p,.075,.22,hi-lo,m.wall,s*1.45,3.0,(lo+hi)/2,.025);
   box(p,.12,.026,hi-lo-.1,m.light,s*.99,3.09,(lo+hi)/2,.012);
   for(let z=lo+.65;z<hi-.25;z+=.92){if(doors.some(d=>Math.abs(z-d)<.80))continue;const loop=new THREE.Mesh(new THREE.TorusGeometry(.065,.012,8,16),m.seatback);loop.position.set(s*.93,2.59,z);p.add(loop);loop.name='Hand strap';bar(p,[s*.93,2.74,z],[s*.93,2.65,z],.011,m.rubber);}
   bar(p,[s*.93,2.74,lo+.2],[s*.93,2.74,hi-.2],.018,m.steel);
   for(const d of doors)for(const z of [d-.75,d+.75])if(z<hi){
    bar(p,[s*.60,1.0,z],[s*.60,2.76,z],.024,m.steel);
    box(p,.57,.92,.026,m.glass,s*1.18,2.02,z,.008,'Vestibule partition');box(p,.57,.045,.04,m.steel,s*1.18,1.55,z,.01)
   }
  }
  // Distinct darker vestibule floors, interior and exterior information screens.
  const vestibule=std(0x454b4d,.94);
  for(const dz of doors){box(p,2.89,.008,1.30,vestibule,0,1.004,dz,.002,'Vestibule floor');for(const s of [-1,1]){
    box(p,.028,.20,.38,m.black,s*1.43,2.82,dz+.93,.025);
    sign(p,'S41 Ring',.34,.14,s*1.411,2.82,dz+.93,-s*Math.PI/2);
  }}
  for(const z of [lo+1,0,hi-1]){const dome=add(p,new THREE.SphereGeometry(.055,16,10,0,Math.PI*2,0,Math.PI/2),m.black,0,3.08,z,'Interior CCTV');dome.rotation.x=Math.PI;}
  for(const s of [-1,1]){
   lettering(p,'S-Bahn Berlin',1.45,.19,s*1.567,1.31,-3.9,s*Math.PI/2);
   lettering(p,(count===2?'483':'484')+' · Modell',1.05,.11,s*1.567,1.18,7.18,s*Math.PI/2);
   for(const z of doors){const jamb=hole(rect(1.33,2.09,.035),1.30,2.06,.025);side(p,s,jamb,m.rubber,1.568,2.04,z,false,'Door perimeter gasket')}
  }
  openEnd(p,-end);if(isEnd)cabFront(p,tail);else openEnd(p,end);
  if(!isEnd||index===0)sign(p,'Naechste Station',1.10,.17,0,2.97,-8.70);
 }
 function build(count){
  const root=new THREE.Group();root.name=count===2?'BR 483':'BR 484';
  for(let i=0;i<count;i++)car(root,i,count);
  for(let i=1;i<count;i++){
   const z=(count/2-i)*pitch,g=new THREE.Group();g.position.z=z;g.name='Open gangway';root.add(g);
   box(g,1.40,.10,.62,m.floor,0,.95,0,.015);box(g,1.43,.08,.62,m.wall,0,3.02,0,.015);
   for(let j=0;j<9;j++){const v=-.24+j*.06;for(const s of [-1,1])box(g,.11,2.09,.055,m.rubber,s*.78,2.04,v,.018);box(g,1.66,.11,.055,m.rubber,0,3.10,v,.015)}
   for(let j=0;j<9;j++)box(g,1.31,.012,.025,m.steel,0,1.003,-.24+j*.06);
  }
  root.userData={cars:count,nominalLength:count*pitch,finish,prototype:true,exteriorRevision:6,interiorRevision:4};root.updateMatrixWorld(true);return root;
 }
 return {2:build(2),4:build(4),finish};
}
