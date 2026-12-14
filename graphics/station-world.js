import * as THREE from 'three';
import {advanceWalker} from './world-rules.mjs?v=2';
// Local training station, not an architectural reconstruction of a named real station.
export function makeStationWorld(profile,stops,scene){
 const group=new THREE.Group();group.name='Training station world';scene.add(group);const floors=[],walls=[];
 const materials={stone:new THREE.MeshStandardMaterial({color:0x9e9a90,roughness:.93}),wall:new THREE.MeshStandardMaterial({color:0xcac6b9,roughness:.83}),roof:new THREE.MeshStandardMaterial({color:0x49535a,roughness:.8}),glass:new THREE.MeshStandardMaterial({color:0x718c9c,roughness:.3}),yellow:new THREE.MeshStandardMaterial({color:0xd9b94e,roughness:.8})};
 function slab(x,z,w,d,y,kind='stone'){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,.12,d),materials[kind]);mesh.position.set(x,y-.06,z);mesh.receiveShadow=true;group.add(mesh);floors.push({x,z,w,d,y});return mesh}
 function wall(x,z,w,d,y,h,kind='wall'){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),materials[kind]);mesh.position.set(x,y+h/2,z);mesh.castShadow=false;group.add(mesh);walls.push({x,z,w,d,y,h});return mesh}
 for(const stop of stops){const side=profile.rail?stop.side:-1,edge=profile.width/2+.11,y=Math.max(.12,profile.floor-.045)-.02,z=stop.z;
  slab(side*(edge+1.5),z,3,profile.length+10,y);
  const x=side*(edge+6);slab(x,z,6,10,y); // Public hall; opening toward platform
  wall(side*(edge+3.06),z-3.1,.12,3.8,y,2.7);wall(side*(edge+3.06),z+3.1,.12,3.8,y,2.7);
  wall(x,z-5,6,.16,y,2.7);wall(x,z+5,6,.16,y,2.7);
  wall(side*(edge+9),z-3.1,.16,3.8,y,2.7);wall(side*(edge+9),z+3.1,.16,3.8,y,2.7);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(6.2,.15,10.2),materials.roof);roof.position.set(x,y+2.8,z);group.add(roof);
  for(const dz of [-3.6,3.6]){wall(x+side*.8,z+dz,1.3,.42,y,.95,'yellow');}
  const steps=Math.max(1,Math.ceil(y/.16));for(let i=0;i<steps;i++)slab(side*(edge+9+.42*(i+.5)),z,.42,2.3,y*(steps-i-1)/steps);
  slab(side*(edge+9+.42*steps+2.5),z,5,8,0);
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;const ctx=canvas.getContext('2d');ctx.fillStyle='#15394b';ctx.fillRect(0,0,512,96);ctx.fillStyle='white';ctx.font='bold 36px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(stop.name,256,48);const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;const sign=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.45),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));sign.position.set(side*(edge+2.9),y+2.25,z);sign.rotation.y=Math.PI/2;group.add(sign);
 }
 function floorAt(x,z){let y=null;for(const f of floors)if(Math.abs(x-f.x)<=f.w/2+.001&&Math.abs(z-f.z)<=f.d/2+.001)y=Math.max(y??-Infinity,f.y);return y}
 function can(x,z){const y=floorAt(x,z);if(y===null)return false;for(const [dx,dz] of [[.17,0],[-.17,0],[0,.17],[0,-.17]]){const f=floorAt(x+dx,z+dz);if(f===null||Math.abs(f-y)>.20)return false}return !walls.some(w=>Math.abs(x-w.x)<w.w/2+.17&&Math.abs(z-w.z)<w.d/2+.17&&w.y+w.h>y+.12&&w.y<y+1.6)}
 return {group,floorAt,can,move(state,dx,dz,guard=()=>true){advanceWalker(state,dx,dz,(x,z)=>{const y=floorAt(x,z);if(!guard(x,z)||!can(x,z)||Math.abs(y-state.y)>.20)return false;state.y=y;return true});return state},dispose(){scene.remove(group);const gs=new Set(),ms=new Set(),ts=new Set();group.traverse(o=>{if(o.isMesh){gs.add(o.geometry);ms.add(o.material);if(o.material.map)ts.add(o.material.map)}});for(const g of gs)g.dispose();for(const m of ms)m.dispose();for(const t of ts)t.dispose()}};
}
