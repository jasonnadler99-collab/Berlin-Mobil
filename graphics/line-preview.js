import * as THREE from 'three';
import {trainingSchedule,blockAspect} from './gameplay.mjs?v=1';
import {SERVICE,linePath,samplePath} from './world-rules.mjs?v=2';
export async function makeLinePreview(type,length,scene){
 const spec=SERVICE[type];if(spec.network==='bus')throw Error('M27: geprüfter Bus-Linienpfad fehlt noch');
 const response=await fetch('../assets/osm/'+spec.network+'.geojson');if(!response.ok)throw Error('Liniengeodaten fehlen');
 const path=linePath(await response.json(),type,spec.network,spec.line);
 if(path.length<length+60)throw Error('Linienabschnitt zu kurz');
 const g=new THREE.Group();g.name='OSM line preview';scene.add(g);
 const material=new THREE.MeshStandardMaterial({color:0x858b8e,roughness:.5,metalness:.65}),bed=new THREE.MeshStandardMaterial({color:0x5b5751,roughness:.94});
 const step=5,n=112,rails=new THREE.InstancedMesh(new THREE.BoxGeometry(.075,.08,1),material,n*2),ballast=new THREE.InstancedMesh(new THREE.BoxGeometry(2.6,.09,1),bed,n);g.add(rails,ballast);rails.frustumCulled=ballast.frustumCulled=false;
 const obj=new THREE.Object3D();let lastCenter=-Infinity;
 function tracks(center){if(Math.abs(center-lastCenter)<20)return;lastCenter=center;let count=0;for(let i=0;i<n;i++){let d=Math.max(0,center-180)+i*step;if(d>=path.length)break;const a=samplePath(path,d),b=samplePath(path,Math.min(path.length,d+step)),dx=b.x-a.x,dz=b.z-a.z,yaw=Math.atan2(dx,dz),len=Math.hypot(dx,dz);if(len<.01)continue;const x=(a.x+b.x)/2,z=(a.z+b.z)/2;obj.rotation.set(0,yaw,0);obj.scale.set(1,1,len+.03);obj.position.set(x,-.08,z);obj.updateMatrix();ballast.setMatrixAt(count,obj.matrix);for(let s of [-1,1]){obj.position.set(x+Math.cos(yaw)*s*.7175,-.025,z-Math.sin(yaw)*s*.7175);obj.updateMatrix();rails.setMatrixAt(count*2+(s>0?1:0),obj.matrix)}count++}ballast.count=count;rails.count=count*2;ballast.instanceMatrix.needsUpdate=rails.instanceMatrix.needsUpdate=true}
 let position=length/2+5,speed=0;const end=path.length-length/2-5,gap=length+45;let lead=end-position>gap+100?{position:position+gap,speed:0}:null;
 const schedule=trainingSchedule(length,position,end);let clock=0,next=0,dwell=0,aspect='fahrt';if(lead){lead.next=schedule.findIndex(s=>s.position>lead.position+15);if(lead.next<0)lead.next=schedule.length-1;lead.dwell=0}
 function advance(v,limit,dt){const target=Math.min(9,Math.sqrt(Math.max(0,2*.8*(limit-v.position))));v.speed=Math.max(0,v.speed+Math.max(-.8*dt,Math.min(.6*dt,target-v.speed)));v.position=Math.min(limit,v.position+v.speed*dt);if(v.position>=limit)v.speed=0;return v}
 return {group:g,path,spec,get position(){return position},get speed(){return speed},get timetable(){return {clock,next:schedule[next]||null,dwell,aspect,stops:schedule.length}},get lead(){return lead?{...samplePath(path,lead.position),distance:lead.position-position,speed:lead.speed}:null},step(dt){clock+=dt;if(lead){const stop=schedule[lead.next];if(lead.dwell>0){lead.dwell=Math.max(0,lead.dwell-dt);if(!lead.dwell)lead.next++}else{advance(lead,stop?.position??end,dt);if(stop&&lead.position>=stop.position&&lead.speed===0)lead.dwell=stop.dwell}}
 const stop=schedule[next];aspect=blockAspect(position,lead?.position??null,length);const limit=Math.min(stop?.position??end,lead?lead.position-gap:end);if(dwell>0){dwell=Math.max(0,dwell-dt);if(!dwell)next++}else{const own=advance({position,speed},Math.max(position,limit),dt);position=own.position;speed=own.speed;if(stop&&position>=stop.position&&speed===0)dwell=stop.dwell}tracks(position);return samplePath(path,position)},dispose(){scene.remove(g);rails.geometry.dispose();ballast.geometry.dispose();material.dispose();bed.dispose()}};
}
