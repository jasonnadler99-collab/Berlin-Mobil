import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

// Optional high-quality rendering; direct WebGL remains the fallback.
export function makePipeline(renderer,scene,camera,onStatus){
 let composer=null,active=false,loading=null;
 const size=()=>renderer.getSize(new THREE.Vector2());
 async function enable(){
  if(!renderer.extensions.has('EXT_color_buffer_float'))throw Error('GPU unterstützt keine Float-Renderziele.');
  if(!composer){
   const [{EffectComposer},{RenderPass},{GTAOPass},{OutputPass}]=await Promise.all([
    import('three/addons/postprocessing/EffectComposer.js'),import('three/addons/postprocessing/RenderPass.js'),
    import('three/addons/postprocessing/GTAOPass.js'),import('three/addons/postprocessing/OutputPass.js')]);
   const s=size(),c=new EffectComposer(renderer);
   c.addPass(new RenderPass(scene,camera));
   const ao=new GTAOPass(scene,camera,s.x,s.y);ao.blendIntensity=.55;ao.output=GTAOPass.OUTPUT.Default;
   ao.updateGtaoMaterial({radius:.45,samples:16});c.addPass(ao);c.addPass(new OutputPass());composer=c;
  }
 }
 return {
  get active(){return active},
  async set(value){if(!value){active=false;onStatus('Direktes WebGL');return}try{loading??=enable();await loading;active=true;onStatus('GTAO · Kontaktschatten aktiv')}catch(e){loading=null;active=false;onStatus('Direktes WebGL · GTAO nicht verfügbar: '+e.message)}},
  resize(w,h){if(active)composer.setSize(w,h)},
  render(){if(active){try{composer.render();return}catch(e){active=false;renderer.setRenderTarget(null);onStatus('GTAO-Fallback: '+e.message)}}renderer.render(scene,camera)}
 };
}

// True model geometry only. No replacement trees if the source fails.
export async function addVegetation(parent,report){
 const loader=new GLTFLoader(), specs=[
  {id:'pine_tree_01',points:[[-12,-34],[-12,-12],[-13,17],[-12,41]],height:10},
  {id:'shrub_03',points:[[-8,-20],[-8,-7],[-8,10],[-8,24],[8,-35],[8,35]],height:.65}
 ];
 let count=0;const failures=[];
 for(const spec of specs){try{
  const res=await fetch('https://api.polyhaven.com/files/'+spec.id,{referrerPolicy:'unsafe-url',signal:AbortSignal.timeout(20000)});
  if(!res.ok)throw Error('HTTP '+res.status);
  const meta=await res.json(),entry=meta.gltf?.['1k']?.gltf;
  if(!entry?.url||new URL(entry.url).hostname!=='dl.polyhaven.org')throw Error('Kein verifizierbarer glTF-Download');
  const bytes=(entry.size||0)+Object.values(entry.include||{}).reduce((sum,f)=>sum+(f.size||0),0);
  if(!bytes||bytes>45*1024*1024)throw Error('Downloadbudget überschritten');
  const gltf=await loader.loadAsync(entry.url);const root=gltf.scene,bounds=new THREE.Box3().setFromObject(root),s=bounds.getSize(new THREE.Vector3());
  let triangles=0;root.traverse(o=>{if(o.isMesh){triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;o.castShadow=true;o.receiveShadow=true}});
  if(!Number.isFinite(s.y)||s.y<=0||triangles*spec.points.length>1200000)throw Error('Modell überschreitet Szenenbudget');
  const center=bounds.getCenter(new THREE.Vector3()),scale=spec.height/s.y;
  for(let i=0;i<spec.points.length;i++){const [x,z]=spec.points[i],p=new THREE.Group(),obj=root.clone(true);obj.position.set(-center.x,-bounds.min.y,-center.z);p.add(obj);p.position.set(x,0,z);p.scale.setScalar(scale*(.84+(i%3)*.13));p.rotation.y=i*2.39;parent.add(p);count++}
 }catch(e){failures.push(spec.id+': '+e.message)}report(count,failures)}
 return {count,failures};
}

// A separate local scene, preserving the coordinates of the supplied city model.
export async function readLocalScene(file){
 if(!file?.name.toLowerCase().endsWith('.glb'))throw Error('Bitte GLB auswählen.');
 if(file.size>150*1024*1024)throw Error('Maximal 150 MB pro Stadtmodell.');
 const data=await file.arrayBuffer(),dv=new DataView(data);
 if(data.byteLength<20||dv.getUint32(0,true)!==0x46546c67||dv.getUint32(4,true)!==2||dv.getUint32(8,true)!==data.byteLength||dv.getUint32(16,true)!==0x4e4f534a)throw Error('Ungültiges glTF 2.0.');
 const len=dv.getUint32(12,true);if(len>data.byteLength-20)throw Error('GLB beschädigt.');
 const json=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,len)));
 if([...(json.buffers||[]),...(json.images||[])].some(x=>x.uri&&!x.uri.startsWith('data:')))throw Error('GLB muss alle Texturen enthalten.');
 const {scene}=await new GLTFLoader().parseAsync(data,''),box=new THREE.Box3().setFromObject(scene),s=box.getSize(new THREE.Vector3());
 if(!Number.isFinite(s.length())||s.length()===0)throw Error('Keine gültige Geometrie.');
 scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 return {scene,box,size:s};
}
