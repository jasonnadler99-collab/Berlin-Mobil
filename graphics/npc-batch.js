import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// Static crowd templates only. Keep editable skeletal close-up models separate.
export function batchNPC(source){
 source.updateMatrixWorld(true);
 const groups=new Map(),old=new Set();let originalMeshes=0;
 source.traverse(o=>{if(!o.isMesh||!o.visible)return;originalMeshes++;old.add(o.geometry);
  const material=o.material,g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);
  for(const name of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(name))g.deleteAttribute(name);
  if(!g.attributes.normal)g.computeVertexNormals();
  // Crowd materials are untextured; UVs are not required. Preserve vertex-coloured skin.
  g.deleteAttribute('uv');
  if(material.vertexColors){if(!g.attributes.color){const a=new Float32Array(g.attributes.position.count*3);a.fill(1);g.setAttribute('color',new THREE.BufferAttribute(a,3))}}else g.deleteAttribute('color');
  if(!groups.has(material))groups.set(material,[]);groups.get(material).push(g);
 });
 const target=new THREE.Group();target.name='Batched NPC template';
 for(const [material,geometries] of groups){const merged=mergeGeometries(geometries,false);if(!merged)throw Error('NPC crowd geometry merge failed');merged.computeBoundingSphere();const mesh=new THREE.Mesh(merged,material);mesh.name='Crowd material batch';mesh.castShadow=false;mesh.receiveShadow=false;target.add(mesh);for(const g of geometries)g.dispose()}
 for(const g of old)g.dispose();target.userData={originalMeshes,batches:target.children.length};return target;
}
