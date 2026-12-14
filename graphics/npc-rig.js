import * as THREE from 'three';
export const NPC_ACTIONS=['idle','walk','board','exit','hold','sit','press','phone','call','talk','gesture'];
// Rest-space skeleton with smoothly weighted limb meshes. Rigid accessories follow their joints.
export function rigNPC(root,D){
 const {H,hip,shoulder,chin,shoulderX,armLength,hipW,knee}=D;
 const bones=[],byName={};function bone(name,parent,x,y,z=0){const b=new THREE.Bone();b.name=name;const world=new THREE.Vector3(x,y,z);if(parent===root)b.position.copy(world);else {parent.updateWorldMatrix(true,false);b.position.copy(parent.worldToLocal(world))}parent.add(b);b.updateWorldMatrix(true,false);bones.push(b);byName[name]=b;return b}
 const pelvis=bone('pelvis',root,0,hip),spine=bone('spine',pelvis,0,(hip+shoulder)/2),head=bone('neck',spine,0,chin);
 const elbowY=shoulder-armLength*.60,wristY=hip-H*.093,ankleY=H*.068,legX=hipW*.51;
 for(const s of [-1,1]){const k=s<0?'L':'R';const a=bone('upperArm'+k,spine,s*shoulderX,shoulder,-.006);const b=bone('forearm'+k,a,s*shoulderX*1.38,elbowY);bone('hand'+k,b,s*shoulderX*1.47,wristY,.007);const t=bone('thigh'+k,pelvis,s*legX*.84,hip);const n=bone('shin'+k,t,s*legX,knee,.005);bone('foot'+k,n,s*legX*.94,ankleY)}
 root.updateMatrixWorld(true);const skeleton=new THREE.Skeleton(bones);const id=n=>bones.indexOf(byName[n]);const blend=(y,center,width)=>THREE.MathUtils.smoothstep(y,center-width,center+width);
 const children=[...root.children].filter(o=>!o.isBone);for(const o of children){
  if(o.name==='Head'){head.attach(o);continue}
  if(!o.isMesh)continue;
  const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const center=g.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(o.matrixWorld);const k=center.x<0?'L':'R';
  const arm=['Arm','Short sleeve','Long sleeve','Cuff'].includes(o.name),leg=['Trouser leg','Trouser seam'].includes(o.name);
  if(arm||leg){const geo=g.clone(),pos=geo.attributes.position,ids=[],weights=[];for(let i=0;i<pos.count;i++){const y=new THREE.Vector3().fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld).y;const w=blend(y,arm?elbowY:knee,H*.045);ids.push(id((arm?'upperArm':'thigh')+k),id((arm?'forearm':'shin')+k),0,0);weights.push(w,1-w,0,0)}geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(ids,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));const mesh=new THREE.SkinnedMesh(geo,o.material);mesh.name=o.name;mesh.position.copy(o.position);mesh.quaternion.copy(o.quaternion);mesh.scale.copy(o.scale);mesh.castShadow=o.castShadow;mesh.receiveShadow=o.receiveShadow;mesh.frustumCulled=false;root.add(mesh);mesh.updateMatrixWorld(true);mesh.bind(skeleton);root.remove(o);g.dispose();
  }else if(['Hand','Finger','Thumb'].includes(o.name))byName['hand'+k].attach(o);
  else if(['Shoe sole','Shoe upper','Boot shaft','Shoe lace'].includes(o.name))byName['foot'+k].attach(o);
  else if(o.name==='Cargo pocket')byName['thigh'+k].attach(o);
  else spine.attach(o);
 }
 root.userData.staticPose=false;root.userData.rig={names:bones.map(b=>b.name),skeleton,byName,hip};root.updateMatrixWorld(true);return root;
}
// CCD reach in world space; constrained by finite iterations and the available limb length.
function reach(root,b,k,target){
 const end=b['hand'+k],point=new THREE.Vector3(...target),palm=()=>{const hand=end.children.find(o=>o.name==='Hand');return hand?hand.getWorldPosition(new THREE.Vector3()):end.getWorldPosition(new THREE.Vector3())};
 for(let i=0;i<8;i++){for(const joint of [b['forearm'+k],b['upperArm'+k]]){
  root.updateMatrixWorld(true);const pivot=joint.getWorldPosition(new THREE.Vector3()),a=palm().sub(pivot),v=point.clone().sub(pivot);
  if(a.lengthSq()<1e-8||v.lengthSq()<1e-8)continue;
  const q=new THREE.Quaternion().setFromUnitVectors(a.normalize(),v.normalize()),parent=joint.parent.getWorldQuaternion(new THREE.Quaternion());joint.quaternion.premultiply(parent.clone().invert().multiply(q).multiply(parent));
 }}
 root.updateMatrixWorld(true);return palm().distanceTo(point)
}
export function poseNPC(root,action='idle',time=0,targets=null){
 const r=root.userData.rig;if(!r||!NPC_ACTIONS.includes(action))return false;
 const b=r.byName;for(const j of r.skeleton.bones)j.rotation.set(0,0,0);b.pelvis.position.y=r.hip;root.position.z=0;root.rotation.y=0;
 const aid=root.userData.profile.aid;const t=Number.isFinite(time)?Math.max(0,time):0,move=['walk','board','exit'].includes(action),travel=action==='walk'?t:Math.max(0,Math.min(2.4,t-.65)),w=Math.sin(travel*Math.PI*2/1.12),op=-w;let contact=false;root.userData.contactError=null;
 if(move){const active=action==='walk'?1:THREE.MathUtils.smoothstep(t,.65,.95)*(1-THREE.MathUtils.smoothstep(t,2.8,3.05));for(const [k,v] of [['L',w],['R',op]]){b['thigh'+k].rotation.x=-v*.34*active;b['shin'+k].rotation.x=Math.max(0,-v)*.67*active;b['foot'+k].rotation.x=(-Math.max(0,-v)*.34+Math.max(0,v)*.12)*active;b['upperArm'+k].rotation.x=v*.24*active;b['forearm'+k].rotation.x=-.12*active}b.pelvis.position.y+=Math.abs(w)*.012*active;b.spine.rotation.z=.018*w*active;const distance=travel/2.4*1.10;if(action==='board')root.position.z=-.12+distance;if(action==='exit'){root.position.z=1.0-distance;root.rotation.y=Math.PI}}
 else if(action==='sit'){const u=THREE.MathUtils.smoothstep(t,0,1.3);b.pelvis.position.y=r.hip*(1-.45*u);b.spine.rotation.x=.10*u;for(const k of ['L','R']){b['thigh'+k].rotation.x=-1.52*u;b['shin'+k].rotation.x=1.52*u;b['upperArm'+k].rotation.x=-.22*u;b['forearm'+k].rotation.x=-.65*u}}
 else if(action==='hold'){b.upperArmR.rotation.z=.45;b.upperArmR.rotation.x=-1.65;b.forearmR.rotation.x=-.62;b.handR.rotation.x=.18;b.spine.rotation.z=.025*Math.sin(t*2)}
 else if(action==='press'){b.upperArmR.rotation.x=-.8;b.forearmR.rotation.x=-.8}
 else if(action==='phone'||action==='call'){b.upperArmR.rotation.x=action==='phone'?-.44:-.95;b.forearmR.rotation.x=action==='phone'?-1.35:-2.0;b.neck.rotation.x=action==='phone'?.22:0}
 else if(action==='talk'||action==='gesture'){b.upperArmR.rotation.x=-.52+.18*Math.sin(t*2.7);b.forearmR.rotation.x=-1.05+.28*Math.sin(t*3);b.neck.rotation.y=.13*Math.sin(t*1.7);b.upperArmL.rotation.x=-.12-.12*Math.sin(t*2)}
 else{b.spine.rotation.z=.008*Math.sin(t*1.4);b.neck.rotation.y=.045*Math.sin(t*.8)}
 if(aid==='wheelchair'){b.pelvis.position.y=r.hip*.55;for(const k of ['L','R']){b['thigh'+k].rotation.x=-1.52;b['shin'+k].rotation.x=1.52;b['upperArm'+k].rotation.x=-.30;b['forearm'+k].rotation.x=-.72}b.spine.rotation.x=.025;if(move){b.upperArmR.rotation.x=-.45+.32*w;b.upperArmL.rotation.x=-.45+.32*w;b.forearmR.rotation.x=-.85+.22*w;b.forearmL.rotation.x=-.85+.22*w;}}else if(['rollator','stroller'].includes(aid)){for(const k of ['L','R']){b['upperArm'+k].rotation.x=-.75;b['forearm'+k].rotation.x=-.70}b.spine.rotation.x=.08;}else if(aid==='cane'){b.upperArmR.rotation.x=-.12;b.forearmR.rotation.x=-.36;}
 root.updateMatrixWorld(true);
 if(aid==='none'&&targets&&['press','hold'].includes(action)){const goal=action==='press'?targets.buttonTarget:targets.gripTarget;const u=action==='press'?THREE.MathUtils.smoothstep(t,.12,.75)*(1-THREE.MathUtils.smoothstep(t,1.65,2.2)):1;const start=b.handR.getWorldPosition(new THREE.Vector3());const target=start.lerp(new THREE.Vector3(...goal),u);root.userData.contactError=reach(root,b,'R',target.toArray());contact=u>.96&&root.userData.contactError<.06;}
 const phone=root.getObjectByName('Action phone');if(phone)phone.visible=['phone','call'].includes(action);
 const item=root.getObjectByName('Personal item');if(item)item.visible=!['phone','call','press','hold'].includes(action)||item.userData.kind==='headphones';
 const equipment=root.getObjectByName('Mobility aid');if(equipment){if(equipment.userData.grips){root.updateMatrixWorld(true);const errors=equipment.userData.grips.map((p,i)=>reach(root,b,i===0?'L':'R',equipment.localToWorld(new THREE.Vector3(...p)).toArray()));root.userData.gripError=Math.max(...errors)}else root.userData.gripError=null;const distance=move?(action==='walk'?t*.65:travel/2.4*1.10):0;equipment.traverse(o=>{if(o.userData.wheelRadius)o.rotation.x=(action==='exit'?-1:1)*distance/o.userData.wheelRadius})}
 root.userData.contact=contact;root.updateMatrixWorld(true);r.skeleton.update();return true;
}