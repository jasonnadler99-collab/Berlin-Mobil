import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {makeVehicleFinish} from './br481-finish.js';
// Independent reconstruction; official dimensions, approximate local detail geometry.
// https://sbahn.berlin/das-unternehmen/fahrzeugpark/die-neue-s-bahn/
// Siemens/Stadler vehicle sheet, side elevation and passenger layout, 2016.
export const BR483_DIMENSIONS=Object.freeze({length:36.8,width:3.14,height:3.60,railGauge:1.435,wheelDiameter:.82,bogieWheelbase:2.10,floor:1.0,doorWidth:1.30});
export function createBR483Fleet(){
 const finish=makeVehicleFinish(),cache=new Map();
 const std=(color,roughness=.7,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const paint=color=>new THREE.MeshPhysicalMaterial({color,roughness:.31,metalness:.08,clearcoat:.76,clearcoatRoughness:.22});
 const m={yellow:paint(0xdfc38c),red:paint(0xb51e38),black:std(0x171c20,.36,.15),roof:std(0x969b9a,.69,.32),rubber:std(0x242729,.91),frame:std(0x52595d,.67,.45),steel:std(0xa6afb2,.34,.82),wheel:std(0x41474a,.5,.75),wall:std(0xe4e5e0,.82),floor:std(0x666a6b,.92),blue:std(0x22528b,.63),seatback:std(0x6a737a,.72),glass:new THREE.MeshPhysicalMaterial({color:0xb0c3cb,transparent:true,opacity:.26,depthWrite:false,side:THREE.DoubleSide,roughness:.09,clearcoat:1}),wind:new THREE.MeshPhysicalMaterial({color:0x527481,transparent:true,opacity:.43,depthWrite:false,side:THREE.DoubleSide,roughness:.09,clearcoat:1}),light:new THREE.MeshStandardMaterial({color:0xf5f3e8,emissive:0xf5f3e8,emissiveIntensity:.75}),head:new THREE.MeshStandardMaterial({color:0xfff8ed,emissive:0xfff3da,emissiveIntensity:2}),tail:new THREE.MeshStandardMaterial({color:0xd32330,emissive:0xb81520,emissiveIntensity:.9}),green:new THREE.MeshBasicMaterial({color:0x44c77b}),amber:new THREE.MeshBasicMaterial({color:0xf4ad3c})};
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
    const door=new THREE.Group();door.name='Passenger doorway';door.position.z=z;p.add(door);
    for(const k of [-1,1]){
     const z=k*w/4,lw=w/2-.012,shape=hole(rect(lw,2.06,.035),lw-.20,1.61,.12,0,.03);
     side(door,s,shape,m.black,1.565,2.04,z);side(door,s,hole(rect(lw,2.06,.035),lw-.20,1.61,.12,0,.03),m.red,1.513,2.04,z,true);
     side(door,s,rect(lw-.20,1.61,.12),m.glass,1.535,2.07,z);
     box(door,.020,.032,lw-.16,m.green,s*1.568,3.04,z,.006);
    }
    box(door,.026,2.05,.021,m.rubber,s*1.565,2.04,0);
    cyl(door,.033,.026,m.green,s*1.577,1.72,.49,'x');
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
  panel(edge,end,1,1.56,m.red);panel(edge,end,1.56,3.25,m.yellow);
 }
 function cabFront(p,tail){
  // Nearly planar rounded rectangular black mask, broad windscreen, horizontal LEDs.
  const g=new THREE.Group();g.name='Full driver cab';g.position.z=end;p.add(g);
  const z=.045;
  const front=(shape,mat,x,y,d,name='')=>add(g,new THREE.ShapeGeometry(shape,16),mat,x,y,z+d,name);
  front(hole(rect(3.12,2.04,.20),2.52,1.94,.13,0,-.015),m.yellow,0,2.55,0);
  front(hole(rect(2.52,1.94,.13),2.24,1.12,.08,0,.16),m.black,0,2.535,.008,'Front mask');
  front(rect(2.24,1.12,.08),m.wind,0,2.695,.012,'Windscreen');
  front(hole(rect(3.10,.86,.12),.86,.52,.06,0,.01),m.red,0,1.14,0);
  // Side pillars and upper cap provide depth; no solid block behind the glass.
  for(const s of [-1,1]){
   box(g,.16,1.94,.19,m.yellow,s*1.47,2.52,-.065,.07);
   box(g,.66,.23,.10,m.black,s*1.07,1.27,.065,.045);
   for(let i=0;i<5;i++)box(g,.56,.014,.025,m.frame,s*1.07,1.20+i*.032,.124,.004);
   box(g,.53,.105,.055,m.black,s*.80,1.80,.076,.025);
   box(g,.43,.042,.030,tail?m.tail:m.head,s*.80,1.80,.113,.012,'End lamp');
  }
  box(g,2.78,.11,.22,m.yellow,0,3.53,-.075,.045);
  box(g,.77,.48,.32,m.black,0,1.15,-.15,.04);
  box(g,.36,.23,.37,m.steel,0,.72,.020,.05);
  cyl(g,.085,.20,m.frame,0,.72,.15,'z');
  // Nominal outer coupler face is 9.20 m from car center.
  box(g,.34,.21,.23,m.frame,0,.61,.135,.035,'Outer coupler');
  if(!tail)sign(g,'S41  Ring',1.68,.17,0,3.22,.070);
  else box(g,1.68,.17,.025,m.black,0,3.22,.068,.015);
  bar(g,[.15,2.18,.09],[.86,2.81,.09],.014,m.rubber);
  bar(g,[.86,2.32,.10],[.86,3.03,.10],.010,m.rubber);
  // Interior separated by a rear bulkhead and a blue console with inclined screens.
  box(g,2.88,2.18,.075,m.wall,0,2.09,-2.14,.02);
  box(g,.72,1.94,.085,m.seatback,-.85,2.02,-2.095,.035);
  box(g,.46,.60,.015,m.glass,-.85,2.56,-2.043,.03);
  box(g,2.73,.19,.68,m.blue,0,1.69,-.39,.075);
  const panel=new THREE.Group();panel.position.set(0,1.96,-.12);panel.rotation.x=-.48;g.add(panel);
  box(panel,2.60,.46,.085,m.blue,0,0,0,.035);
  for(const x of [-.67,.20]){box(panel,.62,.34,.07,m.black,x,.015,-.07,.025);box(panel,.51,.24,.018,m.seatback,x,.015,-.113,.012)}
  for(const x of [-1.12,.67,.83,.99,1.13])for(const y of [-.10,.035,.15])cyl(panel,.034,.025,y===.15?m.tail:m.steel,x,y,-.07,'z');
  box(g,.48,.08,.28,m.black,.34,1.81,-.55,.03);bar(g,[.34,1.84,-.55],[.34,2.04,-.66],.021,m.steel);box(g,.07,.08,.09,m.black,.34,2.04,-.66,.025);
  cyl(g,.23,.12,m.frame,.27,1.06,-1.36);cyl(g,.08,.32,m.steel,.27,1.28,-1.36);box(g,.55,.13,.52,m.seatback,.27,1.48,-1.36,.06);box(g,.55,.66,.15,m.seatback,.27,1.87,-1.62,.06);
  box(g,2.6,.06,2.0,m.wall,0,3.19,-1.02,.02);box(g,.72,.024,.20,m.light,0,3.15,-1.02,.01);
 }
 function openEnd(p,z){for(const x of [-1.05,1.05])box(p,.70,2.24,.12,m.wall,x,2.12,z,.035);box(p,1.4,.33,.13,m.wall,0,3.08,z,.035);for(const x of [-.77,.77])box(p,.12,2.05,.28,m.rubber,x,2.03,z,.03);box(p,1.62,.14,.28,m.rubber,0,3.09,z,.03)}
 function car(root,index,count){
  const isEnd=index===0||index===count-1,tail=index===count-1;
  const p=new THREE.Group();p.name=isEnd?'End car':'Intermediate car';p.userData.car=true;p.position.z=(count/2-index-.5)*pitch;p.rotation.y=tail?Math.PI:0;root.add(p);
  box(p,3.0,.16,17.90,m.floor,0,.92,0,.02);
  for(const s of [-1,1])sideWall(p,s,isEnd);
  // Swept rounded roof shell; internal ceiling is separate.
  const cross=[[-1.57,3.25],[-1.46,3.40],[-1.25,3.49],[-.72,3.55],[0,3.57],[.72,3.55],[1.25,3.49],[1.46,3.40],[1.57,3.25]],verts=[],ix=[];
  for(const z of [-end,end])for(const [x,y] of cross)verts.push(x,y,z);
  for(let i=0;i<8;i++)ix.push(i,i+9,i+1,i+1,i+9,i+10);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setIndex(ix);geo.computeVertexNormals();m.roof.side=THREE.DoubleSide;add(p,geo,m.roof);
  for(const z of [-4.3,4.3]){box(p,1.34,.075,1.44,m.roof,0,3.562,z,.025);for(let i=0;i<10;i++)box(p,.99,.012,.021,m.frame,0,3.595,z-.50+i*.10)}
  box(p,2.7,.17,17.2,m.frame,0,.75,0,.04);
  for(const z of [-3.6,0,3.6]){box(p,1.87,.37,1.7,m.frame,0,.52,z,.05);for(const s of [-1,1])for(let i=0;i<7;i++)box(p,.025,.025,1.38,m.steel,s*.94,.40+i*.043,z)}
  for(const bz of [-6.0,6.0]){
   const b=new THREE.Group();b.name='Bogie';b.position.z=bz;p.add(b);box(b,2.12,.21,2.55,m.frame,0,.59,0,.05);
   for(const dz of [-1.05,1.05]){cyl(b,.065,1.95,m.steel,0,.41,dz,'x');for(const s of [-1,1]){cyl(b,.41,.13,m.wheel,s*.78,.41,dz,'x');cyl(b,.36,.018,m.steel,s*.85,.41,dz,'x');cyl(b,.13,.07,m.frame,s*.91,.41,dz,'x');box(b,.21,.21,.32,m.frame,s*.99,.47,dz,.04);cyl(b,.13,.22,m.rubber,s*.99,.73,dz);}}
   for(const s of [-1,1]){box(b,.28,.13,.56,m.frame,s*1.17,.43,.2,.03);bar(b,[s*.98,.42,-.9],[s*.98,.75,-.38],.032,m.steel)}
  }
  const lo=-8.88,hi=isEnd?6.72:8.88;
  function seat(s,x,z,dir){
   const q=new THREE.Group();q.position.set(s*x,0,z);q.rotation.y=dir===1?0:Math.PI;q.name='Passenger seat';p.add(q);
   box(q,.44,.10,.43,upholstery,0,1.47,0,.05);box(q,.44,.57,.10,upholstery,0,1.79,-.205,.045);box(q,.45,.56,.052,m.seatback,0,1.79,-.27,.03);box(q,.40,.065,.34,m.seatback,0,1.39,0,.02);
   bar(q,[0,1.38,-.16],[s*.24,1.18,-.16],.028,m.steel);
  }
  const bays=[[-7.85,-6.85],[-4.35,-3.35],[-2.35,-1.35],[1.35,2.35],[3.35,4.35],[6.85,7.85]];
  for(const [a,b] of bays){if(isEnd&&(a>0&&a<5||b>hi))continue;for(const s of [-1,1])for(const x of [.73,1.19]){seat(s,x,a,1);seat(s,x,b,-1)}}
  if(isEnd)for(const s of [-1,1])for(const z of [1.35,1.88,2.41,2.94,3.47]){const q=new THREE.Group();q.name='Fold-up seat';q.position.set(s*1.22,0,z);q.rotation.y=-s*Math.PI/2;p.add(q);box(q,.45,.085,.39,upholstery,0,1.47,0,.04);box(q,.45,.50,.08,upholstery,0,1.77,-.20,.04)}
  box(p,2.84,.045,hi-lo,m.wall,0,3.13,(lo+hi)/2,.01);
  for(const s of [-1,1]){
   let a=lo;for(const d of doors){const b=d-.68;if(b>a)box(p,.05,.67,b-a,m.wall,s*1.47,1.34,(a+b)/2,.01);a=d+.68}
   if(hi>a)box(p,.05,.67,hi-a,m.wall,s*1.47,1.34,(a+hi)/2,.01);
   box(p,.075,.22,hi-lo,m.wall,s*1.45,3.0,(lo+hi)/2,.025);
   box(p,.12,.026,hi-lo-.1,m.light,s*.99,3.09,(lo+hi)/2,.012);
   bar(p,[s*.93,2.74,lo+.2],[s*.93,2.74,hi-.2],.018,m.steel);
   for(const d of doors)for(const z of [d-.75,d+.75])if(z<hi){
    bar(p,[s*.60,1.0,z],[s*.60,2.76,z],.024,m.steel);
    box(p,.57,.92,.026,m.glass,s*1.18,2.02,z,.008,'Vestibule partition');box(p,.57,.045,.04,m.steel,s*1.18,1.55,z,.01)
   }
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
  root.userData={cars:count,nominalLength:count*pitch,finish,prototype:true};root.updateMatrixWorld(true);return root;
 }
 return {2:build(2),4:build(4),finish};
}
