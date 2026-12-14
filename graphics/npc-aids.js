import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export const MOBILITY_AIDS=['none','wheelchair','rollator','cane','stroller'];
// Independent static mobility equipment; not a medical fit or functional safety specification.
export function createMobilityAid(kind,H=1.72,hip=.89,detail='high'){
 if(!MOBILITY_AIDS.includes(kind))throw Error('Unknown mobility aid');
 const g=new THREE.Group();g.name='Mobility aid';g.userData.kind=kind;if(kind==='none')return g;
 const mat=(color,roughness=.7,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness}),metal=mat(0x9ca5aa,.37,.7),dark=mat(0x2a2c30,.9),fabric=mat(0x42515a,.95),blue=mat(0x466278,.55),rubber=mat(0x262727,.98);
 const n=detail==='high'?32:detail==='medium'?16:8,shadow=detail!=='low';
 function add(geo,m,x,y,z,name){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.name=name;o.castShadow=shadow;o.receiveShadow=shadow;g.add(o);return o}
 function box(x,y,z,w,h,d,m,name){return add(new RoundedBoxGeometry(w,h,d,1,Math.min(.025,w/2,h/2,d/2)),m,x,y,z,name)}
 function bar(a,b,r,m=metal){const p=new THREE.Vector3(...a),v=new THREE.Vector3(...b).sub(p);const o=add(new THREE.CylinderGeometry(r,r,v.length(),Math.min(n,12)),m,...p.addScaledVector(v,.5).toArray(),'Support tube');o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o}
 function wheel(x,y,z,r,large=false){const start=g.children.length;const tire=add(new THREE.TorusGeometry(r*.88,r*.12,8,n),rubber,x,y,z,'Aid wheel');tire.rotation.y=Math.PI/2;const rim=add(new THREE.TorusGeometry(r*.78,.008,6,n),metal,x,y,z,'Wheel rim');rim.rotation.y=Math.PI/2;const hub=add(new THREE.CylinderGeometry(r*.18,r*.18,.05,12),dark,x,y,z,'Wheel hub');hub.rotation.z=Math.PI/2;if(large&&detail!=='low')for(let i=0;i<12;i++){const a=i*Math.PI/6;bar([x,y,z],[x,y+Math.cos(a)*r*.77,z+Math.sin(a)*r*.77], .0025)}const pieces=g.children.slice(start),pivot=new THREE.Group();pivot.name='Rotating aid wheel';pivot.userData.wheelRadius=r;pivot.position.set(x,y,z);g.add(pivot);g.updateMatrixWorld(true);for(const o of pieces)pivot.attach(o)}
 const seatY=hip*.55;
 if(kind==='wheelchair'){
  const width=Math.max(.43,H*.30),half=width/2,back=-.16,front=.20,wr=Math.min(.31,seatY*.62);
  box(0,seatY-.035,.02,width,.07,.39,fabric,'Wheelchair seat');box(0,seatY+.19,back,width,.36,.055,fabric,'Wheelchair backrest');
  for(const s of [-1,1]){const x=s*(half+.045);bar([x,seatY-.08,back],[x,seatY-.12,front],.019);bar([x,seatY-.12,front],[x,wr*.40,.35],.018);bar([x,seatY-.05,back],[x,seatY+.36,back],.018);bar([x,seatY+.36,back],[x,seatY+.36,back-.11],.018,dark);box(x,seatY+.17,.01,.055,.05,.31,dark,'Armrest');wheel(s*(half+.09),wr,-.08,wr,true);wheel(x,.075,.36,.075);box(s*half*.52,.085,.38,.16,.03,.20,dark,'Footrest');}
  bar([-half,seatY-.13,back],[half,seatY-.13,front],.017);bar([half,seatY-.13,back],[-half,seatY-.13,front],.017);
 }else if(kind==='rollator'){
  const y=H*.54;g.userData.grips=[[-.25,y,.355],[.25,y,.355]];for(const s of [-1,1]){const x=s*.25;for(const z of [.32,.78])wheel(x,.095,z,.095);bar([x,.11,.32],[x,y,.42],.019,blue);bar([x,.11,.78],[x,y,.42],.019,blue);bar([x,y,.42],[x,y,.29],.023,dark);}bar([-.25,y-.15,.57],[.25,y-.15,.57],.016);box(0,y-.20,.55,.42,.045,.29,fabric,'Rollator seat');box(0,y-.37,.57,.38,.24,.31,fabric,'Rollator bag');
 }else if(kind==='cane'){
  const x=H*.22,y=H*.48;bar([x,.035,.10],[x,y,.04],.012,metal);bar([x,y,.04],[x,y,-.09],.023,dark);box(x,.025,.10,.045,.05,.045,rubber,'Cane tip');
 }else{
  const y=H*.55;g.userData.grips=[[-.21,y,.35],[.21,y,.35]];for(const s of [-1,1]){const x=s*.25;for(const z of [.45,1.02])wheel(x,.10,z,.10);bar([x,.12,.45],[x,y,.35],.019);bar([x,.12,1.02],[x,y,.35],.019);bar([x,.12,.45],[x,.49,.79],.017)}bar([-.25,y,.35],[.25,y,.35],.024,dark);box(0,.54,.79,.43,.09,.66,fabric,'Stroller bassinet');box(0,.67,1.06,.43,.28,.10,blue,'Stroller hood');for(const s of [-1,1])box(s*.21,.65,.79,.05,.22,.60,blue,'Stroller side');box(0,.27,.76,.39,.18,.46,fabric,'Storage basket');
 }
 return g;
}