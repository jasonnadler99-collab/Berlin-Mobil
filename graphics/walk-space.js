import * as THREE from 'three';
import {advanceWalker} from './world-rules.mjs?v=2';
// Vehicle-local conservative collision volumes: no falling through moving vehicles.
export function makeWalkSpace(model,p){
 model.updateMatrixWorld(true);const floors=[],obstacles=[],inv=model.matrixWorld.clone().invert();
 model.traverse(o=>{if(!o.isMesh||!o.visible)return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)),size=b.getSize(new THREE.Vector3());
 if(size.x>.25&&size.z>.16&&size.y<.27&&b.max.y>=p.floor-.13&&b.max.y<=p.floor+.24&&b.min.y<p.floor+.19)floors.push(b);
 let parent=o,seat=false;while(parent&&parent!==model){if(/^(Passenger seat|Longitudinal seat|Fold-up seat|Multipurpose fold-up seat|Folding longitudinal seat|Driver seat)$/.test(parent.name))seat=true;parent=parent.parent}
 if((seat||/partition|bulkhead|wheel housing|engine housing|entrance pillar|driver protective|gangway side|gangway wall/i.test(o.name))&&b.max.y>p.floor+.19&&b.min.y<p.floor+1.65)obstacles.push(b);
 });
 let dynamicGuard=()=>true;
 const radius=.17,limitX=p.width/2-.24,limitZ=p.length/2-2.65;
 function floorAt(x,z){let y=null;for(const b of floors)if(x>=b.min.x-.035&&x<=b.max.x+.035&&z>=b.min.z-.035&&z<=b.max.z+.035)y=Math.max(y??-Infinity,b.max.y);return y}
 function can(x,z){if(!dynamicGuard(x,z)||!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>limitX||Math.abs(z)>limitZ)return false;const y=floorAt(x,z);if(y===null)return false;for(const [dx,dz] of [[radius,0],[-radius,0],[0,radius],[0,-radius],[radius*.707,radius*.707],[-radius*.707,radius*.707],[radius*.707,-radius*.707],[-radius*.707,-radius*.707]]){const support=floorAt(x+dx,z+dz);if(support===null||Math.abs(support-y)>.22)return false}return !obstacles.some(b=>x+radius>b.min.x&&x-radius<b.max.x&&z+radius>b.min.z&&z-radius<b.max.z&&b.max.y>y+.10&&b.min.y<y+1.6)}
 let spawn=null;for(let i=0;i<Math.ceil(p.length/.15)&&!spawn;i++)for(const s of [1,-1]){const z=s*i*.15;if(can(0,z)){spawn={x:0,z,y:floorAt(0,z),yaw:0,pitch:0};break}}
 if(!spawn)throw Error('Kein kollisionsfreier Innenraum gefunden');
 return {state:spawn,can,floorAt,setDynamicGuard(fn){dynamicGuard=fn},floorCount:floors.length,obstacleCount:obstacles.length,move(dx,dz){advanceWalker(spawn,dx,dz,(x,z)=>{const y=floorAt(x,z);if(!can(x,z)||Math.abs(y-spawn.y)>.22)return false;spawn.y=y;return true});return spawn}}
}
