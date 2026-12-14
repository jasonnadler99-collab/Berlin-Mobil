import * as THREE from 'three';
import {interiorPlan,interiorCan} from './city-interior.mjs';
export function makeInterior(type,parent,origin){
 const plan=interiorPlan(type),group=new THREE.Group(),materials=new Map();group.name='Simulated interior '+plan.label;group.position.set(origin.x,0,origin.z);parent.add(group);
 function material(color){if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.8}));return materials.get(color);}
 function box(w,h,d,x,y,z,color){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material(color));m.position.set(x,y,z);m.receiveShadow=true;group.add(m);return m;}
 const {width:w,depth:d,height:h}=plan;
 box(w,.15,d,0,-.075,0,type==='apartment'?0xa48b70:0x9a9c9b);box(w,.15,d,0,h,0,0xdfded6);
 for(const side of [-1,1]){box(.18,h,d,side*w/2,h/2,0,0xe3e0d6);box(w,h,.18,0,h/2,side*d/2,0xe3e0d6);}
 box(1.05,2.1,.07,0,1.05,d/2-.15,0x354c56);
 for(const o of plan.objects){const color={counter:0x615347,ticket:0x737b80,bench:0x7d6953,rail:0x7a8289,shelf:0x8c938f,bed:0xc2bdb2,kitchen:0xadb2ad,sofa:0x626f7b,table:0x9d7751,cabinet:0xa68f72}[o.kind];box(o.w,o.height,o.d,o.x,o.height/2,o.z,color);
 if(o.kind==='shelf'){for(let j=1;j<=3;j++)box(o.w+.04,.07,o.d,o.x,j*o.height/4,o.z,0xd4cfc4);}
 if(o.kind==='bed')box(o.w-.07,.18,o.d-.08,o.x,o.height+.09,o.z,0xe4e0d5);
 }
 const light=new THREE.HemisphereLight(0xfff3e1,0x8a8882,1.5);group.add(light);
 for(let z=-d/2+3;z<d/2;z+=5){box(2,.06,.24,0,h-.12,z,0xf6f3e6);const lamp=new THREE.PointLight(0xffeed9,18,12,2);lamp.position.set(0,h-.35,z);group.add(lamp);}
 return {group,plan,spawn:{...plan.spawn,x:origin.x+plan.spawn.x,z:origin.z+plan.spawn.z},can:(x,z)=>interiorCan(plan,x-origin.x,z-origin.z),dispose(){parent.remove(group);group.traverse(o=>{if(o.isMesh)o.geometry.dispose();if(o.isLight)o.dispose?.()});for(const m of materials.values())m.dispose();}};
}
