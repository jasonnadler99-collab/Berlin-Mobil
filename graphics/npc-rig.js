import * as THREE from 'three';
export const NPC_ACTIONS=['idle','walk','board','exit','hold','sit'];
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
export function poseNPC(root,action='idle',time=0){
 const r=root.userData.rig;if(!r||!NPC_ACTIONS.includes(action))return false;
 const b=r.byName;for(const j of r.skeleton.bones)j.rotation.set(0,0,0);b.pelvis.position.y=r.hip;root.position.z=0;root.rotation.y=0;
 const aid=root.userData.profile.aid;const t=Number.isFinite(time)?time:0,w=Math.sin(t*Math.PI*2/1.1),op=Math.sin(t*Math.PI*2/1.1+Math.PI);
 if(['walk','board','exit'].includes(action)){for(const [k,v] of [['L',w],['R',op]]){b['thigh'+k].rotation.x=-v*.38;b['shin'+k].rotation.x=Math.max(0,-v)*.68;b['foot'+k].rotation.x=-Math.max(0,-v)*.24;b['upperArm'+k].rotation.x=v*.26;b['forearm'+k].rotation.x=-.16}b.pelvis.position.y+=Math.abs(w)*.015;root.position.z=action==='board'?Math.min(1.0,Math.max(0,t/2.5)):action==='exit'?-Math.min(1.0,Math.max(0,t/2.5)):0}
 else if(action==='sit'){const u=THREE.MathUtils.smoothstep(t,0,1.3);b.pelvis.position.y=r.hip*(1-.45*u);b.spine.rotation.x=.10*u;for(const k of ['L','R']){b['thigh'+k].rotation.x=-1.52*u;b['shin'+k].rotation.x=1.52*u;b['upperArm'+k].rotation.x=-.22*u;b['forearm'+k].rotation.x=-.65*u}}
 else if(action==='hold'){b.upperArmR.rotation.z=.45;b.upperArmR.rotation.x=-1.65;b.forearmR.rotation.x=-.62;b.handR.rotation.x=.18;b.spine.rotation.z=.025*Math.sin(t*2)}
 else{b.spine.rotation.z=.008*Math.sin(t*1.4);b.neck.rotation.y=.045*Math.sin(t*.8)}
 if(aid==='wheelchair'){b.pelvis.position.y=r.hip*.55;for(const k of ['L','R']){b['thigh'+k].rotation.x=-1.52;b['shin'+k].rotation.x=1.52;b['upperArm'+k].rotation.x=-.30;b['forearm'+k].rotation.x=-.72}b.spine.rotation.x=.025;}else if(['rollator','stroller'].includes(aid)){for(const k of ['L','R']){b['upperArm'+k].rotation.x=-.75;b['forearm'+k].rotation.x=-.70}b.spine.rotation.x=.08;}else if(aid==='cane'){b.upperArmR.rotation.x=-.12;b.forearmR.rotation.x=-.36;}
 root.updateMatrixWorld(true);r.skeleton.update();return true;
}