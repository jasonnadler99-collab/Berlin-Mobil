import * as THREE from 'three';
import {fitChord,chord,pointAt,angleDelta,clamp} from './motion.mjs?v=1';
const v=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Y=v(0,1,0),X=v(1,0,0);
const trans=(x,y,z)=>new THREE.Matrix4().makeTranslation(x,y,z);
const rotation=a=>new THREE.Matrix4().makeRotationY(a);
const mul=(...m)=>m.reduce((a,b)=>a.multiply(b),new THREE.Matrix4());
function setWorld(o,m){o.parent.updateWorldMatrix(true,false);const local=mul(o.parent.matrixWorld.clone().invert(),m);local.decompose(o.position,o.quaternion,o.scale);o.updateWorldMatrix(false,false)}
function rest(root,o){return mul(root.matrixWorld.clone().invert(),o.matrixWorld)}
function pivotDelta(root,z,angle){return mul(root.matrixWorld,trans(0,0,z),rotation(angle),trans(0,0,-z))}
function dimensions(o){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();return o.geometry.boundingBox.getSize(v())}
function wheels(b,r){const result=[];b.traverse(o=>{if(!o.isMesh||o.geometry.type!=='CylinderGeometry')return;const p=o.geometry.parameters;if(p.radiusTop<r*.26||p.radiusTop>r*1.03||Math.abs(v(0,1,0).applyQuaternion(o.quaternion).x)<.98||Math.abs(o.position.y-r)>.09)return;result.push({o,q:o.quaternion.clone(),r})});return result}
export function makeVehicleMotion(root,type){
 root.updateMatrixWorld(true);
 const road=type==='citaro',radius=type==='flexity'?.33:type==='h'?.36:.41,parts=[],joints=[],allWheels=[],roadWheels=[];
 const nodes=[];root.traverse(o=>{if(o.isGroup&&(road?o.userData.section:o.userData.car||o.userData.carClass||o.userData.module))nodes.push(o)});
 for(const o of nodes){const m=rest(root,o),z=road?(o.userData.range[0]+o.userData.range[1])/2:v().setFromMatrixPosition(m).z,bogies=[];o.traverse(b=>{if(b.isGroup&&/^(Bogie|Low-floor bogie)$/.test(b.name)){const bm=rest(root,b);bogies.push({o:b,m:bm,z:v().setFromMatrixPosition(bm).z,wheelbase:type==='br481'?2.2:type==='br483'?2.1:type==='h'?1.8:1.72});allWheels.push(...wheels(b,radius))}});
 parts.push({o,m,z,bogies,delta:root.matrixWorld.clone(),yaw:0,error:0})}
 parts.sort((a,b)=>a.z-b.z);
 if(!parts.length)throw Error('Missing movable vehicle sections: '+type);
 const nearest=z=>parts.reduce((a,b)=>Math.abs(a.z-z)<=Math.abs(b.z-z)?a:b);
 const connections=[];root.traverse(o=>{if(o.isGroup&&/^(Open gangway|Articulation gangway|Scharfenberg-Mittelkupplung)$/.test(o.name))connections.push(o)});
 for(const group of connections){const m=rest(root,group),z=v().setFromMatrixPosition(m).z;const a=parts.filter(p=>p.z<z-.01).at(-1),b=parts.find(p=>p.z>z+.01);if(!a||!b)continue;const meshes=[];
 group.traverse(o=>{if(!o.isMesh)return;const m=rest(root,o),p=v().setFromMatrixPosition(m),size=dimensions(o);const stretch=size.z>.22&&group.name!=='Scharfenberg-Mittelkupplung';let base=null;
 if(stretch){o.geometry=o.geometry.clone();base=o.geometry.attributes.position.array.slice();}
 meshes.push({o,m,p,base})});
 const span=road?.82:type==='br481'?.96:type==='flexity'?.74:type==='h'?.56:.62;
 joints.push({group,z,a,b,span,meshes,angle:0})}
 // Root-level roofs, cab panels and end faces follow their nearest section.
 // BR481 has nested quarter-train groups, so inspect their direct extras as well.
 const candidates=[...root.children,...root.children.filter(o=>o.userData.quarter).flatMap(o=>[...o.children])];
 for(const o of candidates){if(nodes.includes(o)||connections.includes(o)||o.userData.quarter||o.parent===null)continue;const p=v().setFromMatrixPosition(rest(root,o));nearest(p.z).o.attach(o)}
 if(road){root.updateMatrixWorld(true);root.traverse(o=>{if(o.name!=='Road axle')return;for(const sign of [-1,1]){const children=o.children.filter(q=>q.isMesh&&Math.sign(q.position.x)===sign&&Math.abs(q.position.x)>.4);const steering=new THREE.Group(),roll=new THREE.Group();steering.position.set(sign*1.04,.49,0);o.add(steering);steering.add(roll);for(const q of children){q.position.sub(steering.position);roll.add(q)}roadWheels.push({steering,roll,front:o.userData.axle===1})}})}
 root.updateMatrixWorld(true);
 const jointFor=z=>joints.find(j=>Math.abs(z-j.z)<=j.span/2+.001);
 function bodyFor(z){for(let i=0;i<parts.length-1;i++){const a=parts[i],b=parts[i+1],boundary=joints.find(j=>j.a===a&&j.b===b)?.z??(a.z+b.z)/2;if(z<boundary)return a}return parts.at(-1)}
 function frame(z){const j=jointFor(z);if(!j)return bodyFor(z).delta;const w=clamp((z-j.z)/j.span+.5,0,1),p=v(0,0,z).applyMatrix4(j.a.delta).lerp(v(0,0,z).applyMatrix4(j.b.delta),w),a=j.a.yaw+angleDelta(j.b.yaw,j.a.yaw)*w;return mul(trans(p.x,p.y,p.z),rotation(a),trans(0,0,-z))}
 function updateJoints(){
  for(const j of joints){j.angle=angleDelta(j.b.yaw,j.a.yaw);
   for(const e of j.meshes){const f=frame(clamp(e.p.z,j.z-j.span/2,j.z+j.span/2));setWorld(e.o,mul(f,e.m));
    if(e.base){const inv=e.o.matrixWorld.clone().invert(),p=e.o.geometry.attributes.position,q=v(),a=v(),b=v(),ma=mul(inv,j.a.delta),mb=mul(inv,j.b.delta);for(let i=0;i<p.count;i++){q.set(e.base[i*3],e.base[i*3+1],e.base[i*3+2]).applyMatrix4(e.m);const u=clamp((q.z-j.z)/j.span+.5,0,1);a.copy(q).applyMatrix4(ma);b.copy(q).applyMatrix4(mb);a.lerp(b,u);p.setXYZ(i,a.x,a.y,a.z)}p.needsUpdate=true;e.o.geometry.computeVertexNormals();e.o.geometry.computeBoundingSphere()}
   }
  }
 }
 function spin(distance){for(const {o,q,r} of allWheels)o.quaternion.copy(q).premultiply(new THREE.Quaternion().setFromAxisAngle(X,distance/r));for(const w of roadWheels)w.roll.rotation.x=distance/.49}
 let lastPath=null,lastD=NaN,lastArticulation=NaN;
 function straight(distance=0,steer=0,articulation=0){
  const wasCurved=lastPath!==null;lastPath=null;
  root.updateWorldMatrix(true,false);
  const yaw=root.rotation.y;
  for(const p of parts){const rear=road&&p.z< -2.05;p.yaw=yaw+(rear?articulation:0);p.delta=rear?pivotDelta(root,-2.05,articulation):root.matrixWorld.clone();p.error=0;setWorld(p.o,mul(p.delta,p.m))}
  for(const p of parts)for(const b of p.bogies){setWorld(b.o,mul(p.delta,b.m));b.angle=0}
  for(const w of roadWheels)w.steering.rotation.y=w.front?steer:0;
  if(wasCurved||(road&&Math.abs(articulation-lastArticulation)>1e-5)||!Number.isFinite(lastArticulation))updateJoints();lastArticulation=articulation;
  spin(distance);root.updateMatrixWorld(true)
 }
 function rail(path,d){
  if(road||lastPath===path&&lastD===d)return;lastPath=path;lastD=d;
  const center=pointAt(path,d),heading=chord(path,d,2).yaw;root.position.set(center.x,0,center.z);root.rotation.y=heading;root.updateWorldMatrix(true,false);
  for(const p of parts){const bs=p.bogies.slice().sort((a,b)=>a.z-b.z);let pose;
   if(bs.length>=2){const a=bs[0],b=bs.at(-1),mid=(a.z+b.z)/2,f=fitChord(path,d+mid,b.z-a.z);const offset=p.z-mid;pose={x:f.x+Math.sin(f.yaw)*offset,z:f.z+Math.cos(f.yaw)*offset,yaw:f.yaw,error:f.error};a.track=d+mid-f.span;b.track=d+mid+f.span}
   else if(bs.length===1){const b=bs[0],f=chord(path,d+p.z,Math.max(1,(p.o.userData.length||5)/2-.2)),anchor=pointAt(path,d+b.z),offset=p.z-b.z;pose={x:anchor.x+Math.sin(f.yaw)*offset,z:anchor.z+Math.cos(f.yaw)*offset,yaw:f.yaw,error:0};b.track=d+b.z}
   else{const len=p.o.userData.length||5,f=fitChord(path,d+p.z,len);pose={...f,error:f.error}}
   p.yaw=pose.yaw;p.error=pose.error;p.delta=mul(trans(pose.x,0,pose.z),rotation(pose.yaw),trans(0,0,-p.z));setWorld(p.o,mul(p.delta,p.m))
  }
  // Match a suspended module's two ends to the neighbouring rigid bodies. Its
  // centre can sit off the track, as it is carried by the adjacent modules.
  for(let i=1;i<parts.length-1;i++){const p=parts[i];if(p.bogies.length)continue;const len=p.o.userData.length||5,a=parts[i-1],b=parts[i+1],gap=.70;
   const rear=v(0,0,p.z-len/2-gap/2).applyMatrix4(a.delta),front=v(0,0,p.z+len/2+gap/2).applyMatrix4(b.delta);
   const mid=rear.clone().lerp(front,.5),yaw=Math.atan2(front.x-rear.x,front.z-rear.z);p.yaw=yaw;p.delta=mul(trans(mid.x,0,mid.z),rotation(yaw),trans(0,0,-p.z));setWorld(p.o,mul(p.delta,p.m))
  }
  for(const p of parts)for(const b of p.bogies){const f=chord(path,b.track??d+b.z,b.wheelbase/2),at=v(0,0,b.z).applyMatrix4(p.delta);const delta=mul(trans(at.x,0,at.z),rotation(f.yaw),trans(0,0,-b.z));setWorld(b.o,mul(delta,b.m));b.angle=angleDelta(f.yaw,p.yaw)}
  updateJoints();spin(d);root.updateMatrixWorld(true)
 }
 function attach(o){root.updateMatrixWorld(true);const p=v().setFromMatrixPosition(rest(root,o));nearest(p.z).o.attach(o)}
 function point(p){return p.clone().applyMatrix4(frame(p.z))}
 function orientation(p){return new THREE.Quaternion().setFromRotationMatrix(frame(p.z))}
 function toRest(p,z){return p.clone().applyMatrix4(frame(z).clone().invert())}
 function direction(p,dir){return dir.clone().transformDirection(frame(p.z))}
 function stats(){let trackError=0;if(lastPath)for(const p of parts)for(const b of p.bogies){const q=pointAt(lastPath,b.track??lastD+b.z),a=b.o.getWorldPosition(v());trackError=Math.max(trackError,Math.hypot(a.x-q.x,a.z-q.z))}return {trackError,sections:parts.length,bogies:parts.reduce((n,p)=>n+p.bogies.length,0),joints:joints.length,wheels:allWheels.length+roadWheels.length,bodyAngles:parts.map(p=>p.yaw),bogieAngles:parts.flatMap(p=>p.bogies.map(b=>b.angle||0)),jointAngles:joints.map(j=>j.angle),pivotError:Math.max(...parts.map(p=>p.error))}}
 return {straight,rail,attach,point,direction,orientation,toRest,stats}
}
