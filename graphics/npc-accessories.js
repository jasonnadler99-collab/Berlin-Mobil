import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export const NPC_ITEMS=['none','suitcase','shopping','headphones','umbrella'];
export const NPC_SEASONS=['everyday','summer','winter','rain'];
export function addNPCItem(root,p,detail){
 const rig=root.userData.rig;if(!rig||p.item==='none')return;
 const H=p.height,g=new THREE.Group();g.name='Personal item';g.userData.kind=p.item;
 const mat=(color,roughness=.8)=>new THREE.MeshStandardMaterial({color,roughness}),dark=mat(0x30363c),steel=mat(0x9ca5ab,.4),fabric=mat(0x455b70),paper=mat(0xb69b77),black=mat(0x202426);
 function mesh(geo,m,x=0,y=0,z=0,name=''){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.name=name;o.castShadow=detail!=='low';g.add(o);return o}
 function box(w,h,d,m,x,y,z,name){return mesh(new RoundedBoxGeometry(w,h,d,1,Math.min(.018,w/2,h/2,d/2)),m,x,y,z,name)}
 function rod(a,b,r,m){const v=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(v);const o=mesh(new THREE.CylinderGeometry(r,r,d.length(),8),m,...v.addScaledVector(d,.5).toArray());o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o}
 if(p.item==='headphones'){rig.byName.neck.add(g);const y=H*.091;const o=mesh(new THREE.TorusGeometry(H*.051,H*.0045,8,24,Math.PI),dark,0,y,0,'Headphone band');o.rotation.z=0;for(const s of [-1,1])box(H*.025,H*.046,H*.034,dark,s*H*.052,y-H*.02,0,'Ear cup');return}
 rig.byName.handR.add(g);g.position.set(0,-H*.043,H*.016);
 if(p.item==='suitcase'){const h=H*.24,base=-H*.29;box(H*.17,h,H*.105,fabric,0,base+h/2,0,'Suitcase shell');for(const s of [-1,1]){rod([s*H*.035,0,0],[s*H*.035,base+h,0],.006,steel);const w=mesh(new THREE.CylinderGeometry(H*.019,H*.019,.025,12),black,s*H*.055,base-.009,0,'Luggage wheel');w.rotation.z=Math.PI/2}rod([-H*.035,0,0],[H*.035,0,0],.009,dark);for(let i=0;i<4;i++)box(.009,h*.83,.004,dark,(i-1.5)*H*.033,base+h/2,H*.053,'Shell rib')}
 if(p.item==='shopping'){box(H*.15,H*.17,H*.085,paper,0,-H*.145,0,'Shopping bag');for(const s of [-1,1]){rod([s*H*.05,-H*.065,H*.029],[0,0,H*.029],.004,dark);rod([s*H*.05,-H*.065,-H*.029],[0,0,-H*.029],.004,dark)}}
 if(p.item==='umbrella'){const top=H*.59;rod([0,-H*.06,0],[0,top,0],.007,steel);const canopy=mesh(new THREE.ConeGeometry(H*.30,H*.13,detail==='high'?32:12,1,true),fabric,0,top-H*.015,0,'Umbrella canopy');canopy.material.side=THREE.DoubleSide;for(let i=0;i<8;i++){const a=i*Math.PI/4;rod([0,top+H*.05,0],[Math.cos(a)*H*.29,top-H*.075,Math.sin(a)*H*.29],.003,dark)}}
}
