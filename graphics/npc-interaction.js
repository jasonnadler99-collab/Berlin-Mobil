import * as THREE from 'three';
export const INTERACTION_ACTIONS=['press','hold','sit','board','exit'];
// Isolated practice environment, not yet linked to the playable vehicle system.
export function createInteractionStage(H){
 const g=new THREE.Group();g.name='Passenger interaction preview';g.visible=false;
 const mat=(color)=>new THREE.MeshStandardMaterial({color,roughness:.7}),yellow=mat(0xe4b729),frame=mat(0x42494d),grey=mat(0x92999b),seat=mat(0x52667c),green=mat(0x338f4e),light=new THREE.MeshStandardMaterial({color:0x55cf7b,emissive:0x29b75d,emissiveIntensity:1}),glass=new THREE.MeshPhysicalMaterial({color:0xa7c0cc,transparent:true,opacity:.32,depthWrite:false,roughness:.1});
 function box(w,h,d,m,x,y,z,name,parent=g){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.name=name;o.castShadow=!m.transparent;o.receiveShadow=true;parent.add(o);return o}
 function rod(r,h,m,x,y,z,parent=g){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,16),m);o.position.set(x,y,z);parent.add(o);return o}
 const press=new THREE.Group();g.add(press);const buttonTarget=new THREE.Vector3(H*.22,H*.73,H*.25);
 rod(.025,H*.96,yellow,buttonTarget.x,H*.48,buttonTarget.z+.045,press);box(.10,.12,.06,frame,buttonTarget.x,buttonTarget.y,buttonTarget.z+.02,'Button housing',press);
 const button=rod(.035,.025,green,buttonTarget.x,buttonTarget.y,buttonTarget.z-.02,press);button.rotation.x=Math.PI/2;button.name='Door request button';
 const hold=new THREE.Group();g.add(hold);const gripTarget=new THREE.Vector3(H*.23,H*.78,H*.19);rod(.023,H*1.12,yellow,gripTarget.x,H*.56,gripTarget.z,hold);
 const sitting=new THREE.Group();g.add(sitting);const sy=H*.52*.55-.04;box(.53,.08,.42,seat,0,sy,-.04,'Seat cushion',sitting);box(.53,.45,.07,seat,0,sy+.245,-.26,'Seat backrest',sitting);box(.35,sy,.27,frame,0,sy/2-.04,-.05,'Seat base',sitting);
 const doorway=new THREE.Group();g.add(doorway);doorway.position.z=.50;for(const s of [-1,1])box(.12,2.1,.14,yellow,s*.65,1.05,0,'Door pillar',doorway);box(1.42,.12,.14,yellow,0,2.13,0,'Door header',doorway);
 const leaves=[];for(const s of [-1,1]){const leaf=new THREE.Group();leaf.position.x=s*.29;doorway.add(leaf);box(.57,.30,.055,frame,0,.15,0,'Door lower leaf',leaf);box(.53,1.62,.038,glass,0,1.12,0,'Door glass',leaf);for(const x of [-.27,.27])box(.04,1.92,.05,frame,x,.96,0,'Door stile',leaf);leaves.push(leaf)}
 box(1.30,.025,.20,grey,0,.012,0,'Threshold',doorway);
 g.userData={buttonTarget:buttonTarget.toArray(),gripTarget:gripTarget.toArray()};
 g.update=(action,time,contact=false)=>{g.visible=INTERACTION_ACTIONS.includes(action);press.visible=action==='press';hold.visible=action==='hold';sitting.visible=action==='sit';doorway.visible=['board','exit'].includes(action);button.material=contact?light:green;button.position.z=buttonTarget.z-.02+(contact?.012:0);const opening=THREE.MathUtils.smoothstep(time,0,.65)*(1-THREE.MathUtils.smoothstep(time,3.2,3.9));leaves.forEach((o,i)=>o.position.x=(i===0?-1:1)*(.29+.61*opening));};
 return g;
}
