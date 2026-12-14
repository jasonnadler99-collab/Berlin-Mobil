import * as THREE from 'three';
import {makePipeline,addVegetation,readLocalScene} from './visual-upgrade.js';
import {readObjTiles} from './obj-tiles.js';
import {inspectVehicle,vehicleCamera,makeNightLights} from './vehicle-inspection.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const $=id=>document.getElementById(id),status=$('status'),stage=$('stage');
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});}catch(e){status.textContent='WebGL 2 ist auf diesem Gerät nicht verfügbar. Das alte Spiel bleibt im Archiv.';throw e}
renderer.setPixelRatio(1);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;renderer.outputColorSpace=THREE.SRGBColorSpace;stage.append(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xa6b2bb);scene.fog=new THREE.FogExp2(0xa6b2bb,.006);
const camera=new THREE.PerspectiveCamera(49,1,.08,400);
const pipeline=makePipeline(renderer,scene,camera,t=>{$('renderStatus').textContent=t});
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.maxPolarAngle=Math.PI*.48;controls.minDistance=2;controls.maxDistance=90;
const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();let env=pmrem.fromScene(room,.05);scene.environment=env.texture;room.dispose();
const sun=new THREE.DirectionalLight(0xffefd7,3.3);sun.position.set(-25,38,19);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:.5,far:130});sun.shadow.normalBias=.035;sun.shadow.bias=-.00015;sun.shadow.radius=3;scene.add(sun,sun.target,new THREE.HemisphereLight(0xc9d9e7,0x645b48,1.05));
const textureLoader=new THREE.TextureLoader(),loaded=new Map(),materials={},assetRoot=new URL('../assets/textures/',import.meta.url);
let activeQuality='2',assetCount=0,model=null,modelURL=null,hdrLoaded=false,textureRevision=0;
function mat(color,roughness=.7,metalness=0){return new THREE.MeshStandardMaterial({color,roughness,metalness})}
function mesh(g,m,x=0,y=0,z=0,parent=scene){let o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function box(w,h,d,m,x,y,z,parent=scene){return mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,parent)}
function plane(w,d,m,x,y,z){let o=mesh(new THREE.PlaneGeometry(w,d),m,x,y,z);o.rotation.x=-Math.PI/2;return o}
function getTex(path,repeat,color){let key=path+'|'+repeat.join(',')+'|'+color;if(!loaded.has(key))loaded.set(key,textureLoader.loadAsync(/^https:\/\//.test(path)?path:new URL(path,assetRoot).href).then(t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...repeat);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());if(color)t.colorSpace=THREE.SRGBColorSpace;return t}).catch(e=>{loaded.delete(key);throw e}));return loaded.get(key)}
const surf=[['paving','concrete_wall_008',[3,20],0xb8b4aa],['ballast','asphalt_02',[4,40],0x827b70],['brick','brick_wall_001',[5,3],0xc2b6a6],['asphalt','asphalt_02',[12,12],0x777777]];
for(let [id,,,col] of surf)materials[id]=mat(col,.87);materials.grass=mat(0x687a50,.96);const photoRoot=new URL('./assets/',import.meta.url),photoBase='https://dl.polyhaven.org/file/ph-assets/Textures/jpg/',photoSpecs=[['ballast','gravel_stones',[2.5,55]],['paving','concrete_pavement_02',[2.25,50]],['grass','sparse_grass',[38,38]]];let photoManifest=null;
// A reversible wet-surface treatment: HDR reflections, not screen-space or planar reflections.
const wetIds=['paving','ballast','asphalt'],drySurfaces=new Map();
let wetActive=false;
function rememberDry(id){const m=materials[id];if(!wetIds.includes(id))return;drySurfaces.set(id,{color:m.color.clone(),roughness:m.roughness});applyWetSurface(id)}
function applyWetSurface(id){const m=materials[id],dry=drySurfaces.get(id);if(!dry)return;m.color.copy(dry.color);m.roughness=dry.roughness;if(wetActive){m.color.multiplyScalar(id==='ballast'?.78:.58);m.roughness=Math.min(dry.roughness,id==='ballast'?.56:.26)}}
for(const id of wetIds)rememberDry(id);
async function photoTex(name,kind,res,repeat){let file=name+'_'+kind+'_'+res+'.jpg',local=photoManifest?.files?.some(x=>x.file===file);let url=local?new URL(file,photoRoot).href:photoBase+res+'/'+name+'/'+file;return getTex(url,repeat,kind==='diff')}
async function applyPhoto(q,rev){let result=await Promise.allSettled(photoSpecs.map(async([id,name,repeat])=>{let [diff,nor,rough]=await Promise.all([photoTex(name,'diff',q+'k',repeat),photoTex(name,'nor_gl','2k',repeat),photoTex(name,'rough','2k',repeat)]);return {id,diff,nor,rough}}));if(rev!==textureRevision)return 0;let count=0;for(let x of result){if(x.status!=='fulfilled')continue;let {id,diff,nor,rough}=x.value,m=materials[id];m.map=diff;m.normalMap=nor;m.roughnessMap=rough;m.roughness=1;m.color.set(0xffffff);m.normalScale.set(.9,.9);rememberDry(id);m.needsUpdate=true;count++}window.graphicsLab.photoSurfaces=count;render();return count}
async function applyTextures(q){let rev=++textureRevision;status.textContent='Lade '+q+'K-Fototexturen …';let result=await Promise.allSettled(surf.map(async([id,name,repeat])=>{let [diff,nor]=await Promise.all([getTex((q==='4'?'ultra/':'hd/')+name+'.jpg',repeat,true),getTex('hd/'+name+'_normal.jpg',repeat,false)]);return {id,diff,nor}}));if(rev!==textureRevision)return;assetCount=0;for(let item of result){if(item.status!=='fulfilled')continue;let {id,diff,nor}=item.value,m=materials[id];m.map=diff;m.normalMap=nor;m.normalScale.set(.65,.65);m.color.set(0xffffff);m.roughness=m.roughnessMap?1:.87;rememberDry(id);m.needsUpdate=true;assetCount++}activeQuality=q;status.textContent=assetCount===surf.length?'Grafikengine aktiv · '+q+'K-Fototexturen':'Grafikengine aktiv · '+assetCount+'/'+surf.length+' Textursätze geladen';window.graphicsLab.textureSets=assetCount;window.graphicsLab.quality=q;render();let photo=await applyPhoto(q,rev);if(rev===textureRevision)status.textContent='Grafikengine aktiv · '+q+'K · '+assetCount+'/4 vorhandene und '+photo+'/3 neue Fototextursätze'}
const steel=mat(0xa4a8aa,.27,.87),rust=mat(0x5d4536,.81,.45),dark=mat(0x363c40,.66,.55),paint=mat(0x63747b,.37,.45),tile=mat(0xbcb8af,.85),yellow=mat(0xd0b96b,.68),white=mat(0xe9e9df,.68),roof=mat(0x637078,.48,.56);
plane(170,170,materials.grass,0,-.065,0);plane(16,125,materials.asphalt,19,-.045,0);box(5,.12,110,materials.ballast,0,-.03,0);box(4,.12,110,materials.ballast,-4,-.03,0);
function instances(g,m,items){let o=new THREE.InstancedMesh(g,m,items.length),d=new THREE.Object3D();items.forEach((v,i)=>{d.position.set(...v);d.updateMatrix();o.setMatrixAt(i,d.matrix)});o.castShadow=o.receiveShadow=true;scene.add(o);return o}
// Approximate 60 kg/m Vignole profile, not a surveyed Berlin track.
function railSection(points,material,x,y){const shape=new THREE.Shape();points.forEach(([px,py],i)=>i?shape.lineTo(px,py):shape.moveTo(px,py));shape.closePath();const geo=new THREE.ExtrudeGeometry(shape,{depth:110,bevelEnabled:false,curveSegments:2});return mesh(geo,material,x,y,-55)}
for(let track of [0,-4]){for(let side of [-1,1]){let x=track+side*.7175;railSection([[-.075,0],[.075,0],[.075,.012],[.035,.023],[.010,.041],[.008,.109],[.025,.125],[-.025,.125],[-.008,.109],[-.010,.041],[-.035,.023],[-.075,.012]],rust,x,.108);railSection([[-.025,0],[.025,0],[.036,.010],[.036,.027],[.030,.037],[-.030,.037],[-.036,.027],[-.036,.010]],steel,x,.233)}let ties=[],fast=[];for(let z=-54;z<=54;z+=.62){ties.push([track,.065,z]);for(let side of [-1,1])fast.push([track+side*.7175,.154,z])}instances(new THREE.BoxGeometry(2.45,.15,.25),tile,ties);instances(new THREE.BoxGeometry(.28,.044,.18),rust,fast)}
box(4.5,.87,100,materials.paving,3.9,.38,0);plane(4.5,100,materials.paving,3.9,.823,0);box(.27,.055,100,tile,1.76,.83,0);box(.12,.012,99.8,yellow,2.01,.836,0);box(.07,.013,99.8,white,2.19,.836,0);
let grooves=[];for(let z=-49.6;z<50;z+=.4)grooves.push([2.12,.847,z]);instances(new THREE.BoxGeometry(.13,.012,.17),yellow,grooves);
function beam(a,b,w,m){let p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),o=mesh(new THREE.BoxGeometry(w,p.distanceTo(q),w),m);o.position.copy(p).add(q).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),q.sub(p).normalize());return o}
for(let z=-36;z<=36;z+=9){box(.22,3.3,.22,paint,5.55,2.48,z);box(.37,.13,.37,dark,5.55,.89,z);beam([5.55,3.4,z],[2.5,4.2,z],.085,steel);beam([5.55,4.12,z],[2.0,4.12,z],.15,paint);box(4.3,.12,8.95,roof,4.14,4.26,z);box(3.55,.055,.16,white,4.15,4.13,z);box(.1,.12,8.95,steel,2.03,4.20,z)}
for(let z=-33;z<=33;z+=11){for(let x of [-6.0,7.0]){box(.14,5.7,.14,steel,x,2.85,z);box(.4,.25,.4,tile,x,.125,z)}beam([-6,5.6,z],[7,5.6,z],.1,steel);for(let x of [0,-4]){beam([x,5.6,z],[x,4.98,z],.024,dark);box(.022,.022,11,steel,x,4.98,z+5.5)}}
for(let z of [-19,0,19]){box(1.7,.07,.45,paint,4.4,1.3,z);box(1.7,.37,.045,paint,4.4,1.54,z-.20);for(let d of [-.64,.64])box(.065,.48,.31,steel,4.4+d,1.06,z);box(.09,2.25,.09,steel,4.55,1.95,z+2);box(1.55,.34,.06,mat(0x183957,.5),4.55,3.05,z+2)}
for(let z=-42;z<=42;z+=14){box(8,6.8,12,materials.brick,14,3.4,z);box(8.35,.2,12.35,tile,14,6.9,z);for(let j of [-3.6,0,3.6])for(let y of [2.05,4.7]){box(.12,1.65,1.85,dark,9.94,y,z+j);box(.025,1.49,1.69,mat(0x435663,.14,.12),9.87,y,z+j);box(.15,.08,1.9,tile,9.82,y-.81,z+j);box(.12,.06,1.8,steel,9.83,y,z+j)}}
// Fine-scale, generic station detailing. Instanced geometry keeps the extra draw calls bounded.
const detailMat={fastener:mat(0x44474a,.5,.75),joint:mat(0x686966,.94),galvanized:mat(0x919a9d,.37,.77),rubber:mat(0x252a2d,.92),frame:mat(0x596167,.42,.55),marking:mat(0xd0cec1,.9)};
const bolts=[],clips=[],sleepers=[],joints=[],studs=[],drains=[],curbs=[],markings=[],mullions=[],sills=[],downpipes=[],gutter=[];
for(const track of [0,-4])for(let z=-54;z<=54;z+=.62){
 for(const side of [-1,1]){
  const x=track+side*.7175;
  for(const a of [-1,1]){bolts.push([x+a*.105,.19,z]);clips.push([x+a*.083,.188,z])}
 }
 // Shallow, dark end pads beneath the rail foot.
 sleepers.push([track-.7175,.147,z],[track+.7175,.147,z]);
}
for(let z=-49.5;z<50;z+=.75){
 joints.push([3.9,.825,z]);
 for(const x of [2.28,2.38,2.48])for(let j=0;j<3;j++)studs.push([x,.833,z+j*.20]);
}
for(let z=-45;z<=45;z+=9){
 for(let j=0;j<7;j++)drains.push([5.96,.826,z+(j-3)*.035]);
}
for(let z=-61;z<62;z+=1.25)curbs.push([10.86,.055,z],[27.14,.055,z]);
for(let z=-58;z<60;z+=6)markings.push([19,-.039,z]);
for(let z=-42;z<=42;z+=14){
 downpipes.push([9.79,3.35,z-5.7]);
 for(const j of [-3.6,0,3.6])for(const y of [2.05,4.7]){
  mullions.push([9.835,y,z+j]);
  sills.push([9.835,y+.12,z+j]);
 }
}
for(let z=-36;z<=36;z+=9)gutter.push([1.98,4.19,z]);
const batches=[
 [new THREE.CylinderGeometry(.017,.017,.024,6),detailMat.fastener,bolts],
 [new THREE.BoxGeometry(.046,.025,.11),rust,clips],
 [new THREE.BoxGeometry(.19,.012,.22),detailMat.rubber,sleepers],
 [new THREE.BoxGeometry(4.44,.004,.012),detailMat.joint,joints],
 [new THREE.CylinderGeometry(.027,.035,.012,8),yellow,studs],
 [new THREE.BoxGeometry(.24,.007,.018),detailMat.galvanized,drains],
 [new THREE.BoxGeometry(.16,.18,1.22),tile,curbs],
 [new THREE.BoxGeometry(.12,.004,3),detailMat.marking,markings],
 [new THREE.BoxGeometry(.065,1.5,.047),detailMat.frame,mullions],
 [new THREE.BoxGeometry(.065,.045,1.70),detailMat.frame,sills],
 [new THREE.CylinderGeometry(.045,.045,6.6,10),detailMat.galvanized,downpipes],
 [new THREE.BoxGeometry(.14,.11,8.94),detailMat.galvanized,gutter]
];
let detailInstances=0;for(const [g,m,items] of batches){instances(g,m,items);detailInstances+=items.length}
const cams={platform:[[3.3,2.45,14],[.1,1.7,-9]],track:[[2.7,1.35,6],[.05,.35,-6]],wide:[[15,8,25],[0,2,-7]],model:[[7,3.8,13],[0,2,0]]};
function setView(v){if(city&&testScene.visible===false)return;if(model&&v==='model'){vehicleCamera(model,camera,controls,$('vehicleView').value);render();return}let c=cams[v]||cams.platform;camera.position.set(...c[0]);controls.target.set(...c[1]);controls.update();render()}
const testScene=new THREE.Group();for(const obj of [...scene.children])if(!obj.isLight&&obj!==sun.target)testScene.add(obj);scene.add(testScene);const nightLights=makeNightLights(testScene);let city=null,cityRevision=0,modelRevision=0,dayBackground=null,lightMode='day';const hemi=scene.children.find(o=>o.isHemisphereLight);
function resize(){let w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);renderer.setSize(w,h,false);pipeline.resize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();render()}
function render(){pipeline.render();$('metrics').textContent=renderer.domElement.width+' × '+renderer.domElement.height+' · '+renderer.info.render.triangles.toLocaleString('de-DE')+' Dreiecke · WebGL 2'}
let frame=0;function loop(){frame=requestAnimationFrame(loop);if(controls.update())render()}document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0}else if(!frame){loop();render()}});
function setLight(v){lightMode=v;window.graphicsLab.lightMode=v;const night=v==='night',wet=v==='wet';wetActive=wet;for(const id of wetIds)applyWetSurface(id);nightLights.visible=night;sun.intensity=night?.035:wet?.65:v==='overcast'?1.0:v==='evening'?2.4:3.3;sun.color.set(v==='evening'?0xffba78:night?0xaac7ff:0xffefd7);sun.position.set(-25,v==='evening'?12:38,19);if(hemi)hemi.intensity=night?.06:1.05;scene.environmentIntensity=night?.08:wet?1.15:v==='overcast'?1.15:v==='evening'?.65:.9;renderer.toneMappingExposure=night?1.15:v==='evening'?.85:1.08;scene.backgroundIntensity=v==='evening'?.7:1;scene.background=night?new THREE.Color(0x0b1528):(dayBackground||new THREE.Color(0xa6b2bb));scene.fog.color.set(night?0x0b1528:0xa6b2bb);scene.fog.density=wet?.012:.006;render()}
const loader=new GLTFLoader();function disposeModel(){if(!model)return;scene.remove(model);const disposed=new Set();model.traverse(o=>{if(o.geometry&&!disposed.has(o.geometry)){disposed.add(o.geometry);o.geometry.dispose()}for(let m of (Array.isArray(o.material)?o.material:[o.material]))if(m&&!disposed.has(m)){disposed.add(m);for(let value of Object.values(m))if(value?.isTexture&&!disposed.has(value)){disposed.add(value);value.dispose()}m.dispose()}});model=null;testScene.visible=!city;controls.minDistance=2;controls.maxDistance=90;camera.near=.08;camera.far=400;camera.updateProjectionMatrix();$('vehicleView').disabled=true;$('vehicleOnly').checked=false;$('vehicleOnly').disabled=true;$('vehicleStats').textContent='';window.graphicsLab.vehicleStats=null;if(modelURL){URL.revokeObjectURL(modelURL);modelURL=null}$('removeModel').disabled=true;window.graphicsLab.modelLoaded=false;$('modelStatus').textContent='Kein Fahrzeugmodell geladen. Keine alten Modelle.';render()}
async function loadModel(file){if(!file||!file.name.toLowerCase().endsWith('.glb'))throw Error('Bitte eine eingebettete GLB-Datei auswählen.');if(file.size>100*1024*1024)throw Error('GLB größer als 100 MB. Bitte zuerst optimieren.');let data=await file.arrayBuffer(),dv=new DataView(data);if(data.byteLength<20||dv.getUint32(0,true)!==0x46546c67||dv.getUint32(4,true)!==2||dv.getUint32(8,true)!==data.byteLength||dv.getUint32(16,true)!==0x4e4f534a)throw Error('Keine gültige glTF-2.0-Binärdatei.');let n=dv.getUint32(12,true);if(n>data.byteLength-20)throw Error('GLB beschädigt.');let json=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,n)));if([...(json.buffers||[]),...(json.images||[])].some(x=>x.uri&&!x.uri.startsWith('data:')))throw Error('Bitte GLB mit eingebetteten Texturen und ohne externe URLs verwenden.');let parsed=await loader.parseAsync(data,'');let next=parsed.scene,bounds=new THREE.Box3().setFromObject(next),size=bounds.getSize(new THREE.Vector3());if(!Number.isFinite(size.x+size.y+size.z)||size.length()===0)throw Error('Modell enthält keine nutzbare Geometrie.');disposeModel();if(city||cityRevision){removeCity()}if(size.x>size.z)next.rotation.y=Math.PI/2;bounds.setFromObject(next);let center=bounds.getCenter(new THREE.Vector3());next.position.set(-center.x,.30-bounds.min.y,-center.z);next.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(next);model=next;window.graphicsLab.modelLoaded=true;$('removeModel').disabled=false;$('vehicleView').disabled=false;$('vehicleOnly').disabled=false;let info=inspectVehicle(next);window.graphicsLab.vehicleStats={meshes:info.meshes,triangles:info.triangles,materials:info.materials,physical:info.physical,glass:info.glass,maxTexture:info.maxTexture};$('vehicleStats').textContent=info.meshes+' Meshes · '+Math.round(info.triangles).toLocaleString('de-DE')+' Dreiecke · '+info.materials+' Materialien ('+info.physical+' PBR, '+info.glass+' transparent) · '+info.textures+' Texturen · max. '+info.maxTexture+' px';$('modelStatus').textContent=file.name+' · lokaler Import, Geometrie unverändert · '+Math.max(size.x,size.z).toFixed(2)+' m Länge';setView('model')}
function capture(width){let height=Math.round(width*9/16);if(width>renderer.capabilities.maxTextureSize||height>renderer.capabilities.maxTextureSize)throw Error('Auflösung nicht unterstützt.');let old=renderer.getSize(new THREE.Vector2()),aspect=camera.aspect;try{renderer.setSize(width,height,false);pipeline.resize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix();pipeline.render();return renderer.domElement.toDataURL('image/png')}finally{renderer.setSize(old.x,old.y,false);pipeline.resize(old.x,old.y);camera.aspect=aspect;camera.updateProjectionMatrix();render()}}
window.graphicsLab={ready:false,lightMode:'day',cityLoaded:false,modelLoaded:false,textureSets:0,photoSurfaces:0,quality:'2',hdr:false,detailInstances,get wetSurfaces(){return Object.fromEntries(wetIds.map(id=>[id,{roughness:materials[id].roughness,color:materials[id].color.getHex()}]))},capture,loadModel,disposeModel,setView,renderer};
const wetOption=document.createElement('option');wetOption.value='wet';wetOption.textContent='Nach Regen · nasse Oberflächen';$('weather').append(wetOption);
$('view').onchange=e=>setView(e.target.value);$('weather').onchange=e=>setLight(e.target.value);$('quality').onchange=e=>applyTextures(e.target.value);$('modelFile').onchange=async e=>{try{await loadModel(e.target.files[0])}catch(err){$('modelStatus').textContent=err.message}finally{e.target.value=''}};$('removeModel').onclick=()=>{disposeModel();setView('platform')};$('vehicleView').onchange=()=>{if(model){vehicleCamera(model,camera,controls,$('vehicleView').value);render()}};$('vehicleOnly').onchange=e=>{if(model){testScene.visible=!e.target.checked;render()}};$('capture').onclick=()=>{try{let a=document.createElement('a');a.href=capture(Number($('resolution').value));a.download='Berlin-Mobil-Grafikstudio-'+$('resolution').value+'.png';a.click()}catch(e){status.textContent=e.message}};$('toggle').onclick=()=>{let p=$('panel');p.hidden=!p.hidden;$('toggle').setAttribute('aria-expanded',String(!p.hidden))};
function removeCity(){cityRevision++;if(city){scene.remove(city);let seen=new Set();city.traverse(o=>{for(let m of [o.geometry,...(Array.isArray(o.material)?o.material:[o.material])])if(m&&!seen.has(m)){seen.add(m);for(let t of Object.values(m))if(t?.isTexture&&!seen.has(t)){seen.add(t);t.dispose()}m.dispose()}});city=null}testScene.visible=true;window.graphicsLab.cityLoaded=false;$('cityStatus').textContent='Kein Stadtmodell geladen. Testszene bleibt als solche gekennzeichnet.';$('removeCity').disabled=true;$('view').disabled=false;controls.minDistance=2;controls.maxDistance=90;camera.near=.08;camera.far=400;camera.updateProjectionMatrix();setView('platform')}
async function installCity(task,label){let rev=++cityRevision;try{$('cityStatus').textContent='Lade Stadtgeometrie …';let data=await task();if(rev!==cityRevision){data.scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material]){m.map?.dispose();m.dispose()}}});return}removeCity();disposeModel();let center=data.box.getCenter(new THREE.Vector3()),s=data.size;city=data.scene;city.position.sub(center);city.position.y+=s.y/2;scene.add(city);testScene.visible=false;let dist=Math.max(s.x,s.z,s.y,5);controls.maxDistance=dist*5;camera.far=Math.max(400,dist*10);camera.updateProjectionMatrix();controls.target.set(0,s.y*.35,0);camera.position.set(dist*.65,Math.max(3,dist*.4),dist*.7);controls.update();$('cityStatus').textContent=label+' · '+s.x.toFixed(1)+' × '+s.z.toFixed(1)+' m · '+(data.tiles?data.tiles+' Kachel(n) · '+data.triangles.toLocaleString('de-DE')+' Dreiecke · '+data.textureCount+' texturierte Materialzuweisungen':'Originalgeometrie')+' · Herkunft nicht automatisch überprüft';$('removeCity').disabled=false;$('view').disabled=true;window.graphicsLab.cityLoaded=true;render()}catch(err){if(rev===cityRevision)$('cityStatus').textContent=err.message}}
$('cityFile').onchange=e=>{let file=e.target.files[0];e.target.value='';if(file)installCity(()=>readLocalScene(file),file.name)};
$('objFiles').onchange=e=>{let files=Array.from(e.target.files);e.target.value='';if(files.length)installCity(()=>readObjTiles(files,{zUp:$('objAxis').value==='z'}),'Lokaler OBJ-Import')};
$('removeCity').onclick=removeCity;
$('renderQuality').onchange=async e=>{await pipeline.set(e.target.value==='ao');resize()};
$('vegetation').onclick=async()=>{$('vegetation').disabled=true;$('vegetationStatus').textContent='Lade freigegebene 3D-Vegetation …';try{await addVegetation(testScene,(n,errors)=>{$('vegetationStatus').textContent=n+' echte Modellinstanzen geladen'+(errors.length?' · '+errors.join('; '):'');render()})}catch(e){$('vegetationStatus').textContent=e.message}};
window.addEventListener('resize',resize);setView('platform');resize();loop();
try{let res=await fetch(new URL('manifest.json',photoRoot));if(res.ok)photoManifest=await res.json()}catch{};
// A real photographic HDR panorama for lighting; not a Berlin photo.
const hdrName='bloem_train_track_cloudy_2k.hdr',hdrUrl=photoManifest?.files?.some(x=>x.file===hdrName)?new URL(hdrName,photoRoot).href:'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/'+hdrName;
async function loadHDR(){try{let hdr=await new RGBELoader().loadAsync(hdrUrl);hdr.mapping=THREE.EquirectangularReflectionMapping;let newEnv=pmrem.fromEquirectangular(hdr);scene.environment=newEnv.texture;dayBackground=hdr;if(lightMode!=='night')scene.background=hdr;scene.backgroundBlurriness=.035;env.dispose();env=newEnv;hdrLoaded=true;window.graphicsLab.hdr=true;render()}catch(e){console.warn('HDRI nicht verfügbar; Studio-Umgebung aktiv.',e)}}
await Promise.allSettled([applyTextures('2'),loadHDR()]);window.graphicsLab.ready=true;
