import * as THREE from 'three';

export function inspectVehicle(root){
 const bounds=new THREE.Box3().setFromObject(root),size=bounds.getSize(new THREE.Vector3()),materials=new Set(),textures=new Set();
 let meshes=0,triangles=0,physical=0,glass=0,maxTexture=0;
 root.traverse(o=>{if(!o.isMesh)return;meshes++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;
 for(const m of Array.isArray(o.material)?o.material:[o.material])if(!materials.has(m)){materials.add(m);if(m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)physical++;if((m.transmission||0)>0||m.transparent)glass++;for(const t of Object.values(m))if(t?.isTexture&&!textures.has(t)){textures.add(t);const image=t.image;maxTexture=Math.max(maxTexture,image?.width||0,image?.height||0)}}});
 return {bounds,size,meshes,triangles,materials:materials.size,textures:textures.size,physical,glass,maxTexture};
}

export function vehicleCamera(root,camera,controls,view){
 const b=new THREE.Box3().setFromObject(root),s=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3()),length=Math.max(s.z,1),height=Math.max(s.y,1),width=Math.max(s.x,1);
 const halfFov=THREE.MathUtils.degToRad(camera.fov/2),fit=Math.max(length,width,height)/(2*Math.tan(halfFov)*Math.min(1,camera.aspect))*1.18;
 const poses={
  overview:[new THREE.Vector3(1,.34,1).normalize().multiplyScalar(fit),c],
  side:[new THREE.Vector3(fit,0,0),c],
  front:[new THREE.Vector3(0,height*.06,Math.max(width,height)*1.5),new THREE.Vector3(c.x,c.y,b.max.z)],
  rear:[new THREE.Vector3(0,height*.06,-Math.max(width,height)*1.5),new THREE.Vector3(c.x,c.y,b.min.z)],
  roof:[new THREE.Vector3(width*.7,fit,0),c],
  detail:[new THREE.Vector3(width*.85,height*.1,height*.25),new THREE.Vector3(c.x,c.y,b.max.z-length*.16)]
 };
 const [delta,target]=poses[view]||poses.overview;controls.target.copy(target);camera.position.copy(target).add(delta);
 controls.minDistance=.12;controls.maxDistance=Math.max(90,fit*4);camera.near=.04;camera.far=Math.max(400,fit*8);camera.updateProjectionMatrix();controls.update();
}

export function makeNightLights(parent){
 const group=new THREE.Group();group.visible=false;
 for(let z=-36;z<=36;z+=9){
  const light=new THREE.SpotLight(0xffe6bd,150,13,Math.PI*.39,.65,2);light.position.set(4.15,4.05,z);
  light.target.position.set(3.55,.8,z);group.add(light,light.target);
  const surface=new THREE.Mesh(new THREE.PlaneGeometry(3.25,.13),new THREE.MeshBasicMaterial({color:0xffe7c7,side:THREE.DoubleSide}));surface.rotation.x=Math.PI/2;surface.position.set(4.15,4.08,z);group.add(surface);
 }
 parent.add(group);return group;
}
