import * as THREE from 'three';
import {OBJLoader} from 'three/addons/loaders/OBJLoader.js';
import {MTLLoader} from 'three/addons/loaders/MTLLoader.js';

// Local-only import for textured, georeferenced OBJ tiles. No network fallback.
export async function readObjTiles(files,{zUp=true}={}){
 files=Array.from(files||[]);const objs=files.filter(f=>/\.obj$/i.test(f.name));
 if(!objs.length)throw Error('Mindestens eine OBJ-Datei auswählen.');
 if(files.reduce((n,f)=>n+f.size,0)>240*1024*1024)throw Error('Maximal 240 MB pro Import. Kleinere Kacheln verwenden.');
 const lookup=new Map(),urls=new Map(),missing=new Set(),root=new THREE.Group(),origin=null;
 const basename=s=>{try{s=decodeURIComponent(s)}catch{}return s.replace(/\\/g,'/').split('/').pop().toLowerCase()};
 for(const f of files){let k=basename(f.name);if(lookup.has(k))throw Error('Doppelter Dateiname: '+f.name);lookup.set(k,f)}
 const manager=new THREE.LoadingManager();let wait=null,pending=0;manager.onStart=()=>pending++;manager.onLoad=()=>{pending=0;wait?.()};manager.onError=url=>missing.add(url);
 manager.setURLModifier(url=>{let k=basename(url),f=lookup.get(k);if(!f){missing.add(k);return 'data:image/png;base64,invalid'}if(!urls.has(k))urls.set(k,URL.createObjectURL(f));return urls.get(k)});
 let offset=null,triangles=0,textureCount=0;
 try{
  for(const file of objs){
   const text=await file.text();let mtlNames=[];let changed=text.replace(/^mtllib[ \t]+(.+)$/gm,(_,name)=>{mtlNames.push(name.trim());return ''}).replace(/^v[ \t]+([^\s]+)[ \t]+([^\s]+)[ \t]+([^\s]+)([^\r\n]*)$/gm,(_,x,y,z,rest)=>{
    const p=[Number(x),Number(y),Number(z)];if(p.some(v=>!Number.isFinite(v)))throw Error('Ungültige Koordinaten.');
    offset??=p;return 'v '+p.map((v,i)=>v-offset[i]).join(' ')+rest;
   });
   const loader=new OBJLoader(manager);
   if(mtlNames.length>1)throw Error('Mehrere Materialbibliotheken in einer OBJ werden noch nicht unterstützt.');
   if(mtlNames.length){const mtl=lookup.get(basename(mtlNames[0]));if(!mtl)throw Error('Materialdatei fehlt: '+mtlNames[0]);const creator=new MTLLoader(manager).parse(await mtl.text(),'');creator.preload();loader.setMaterials(creator)}
   const tile=loader.parse(changed);tile.traverse(o=>{if(o.isMesh){triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;o.castShadow=true;o.receiveShadow=true;for(const m of Array.isArray(o.material)?o.material:[o.material])if(m.map)textureCount++}});
   if(triangles>4000000)throw Error('Mehr als 4 Millionen Dreiecke. Kleineren Ausschnitt wählen.');
   root.add(tile);
  }
  if(pending)await new Promise((resolve,reject)=>{let timer=setTimeout(()=>{wait=null;reject(Error('Texturen konnten nicht rechtzeitig geladen werden.'))},30000);wait=()=>{clearTimeout(timer);wait=null;resolve()}});
  if(missing.size)throw Error('Fehlende oder defekte Texturen: '+[...missing].slice(0,6).join(', '));
  if(!triangles)throw Error('Keine Flächen gefunden.');
  if(zUp)root.rotation.x=-Math.PI/2;
  root.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(root),size=box.getSize(new THREE.Vector3());
  if(!Number.isFinite(size.length())||size.length()===0)throw Error('Keine gültige Modellgröße.');
  return {scene:root,box,size,tiles:objs.length,triangles,textureCount,offset};
 }catch(e){root.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material]){m.map?.dispose();m.dispose()}}});throw e}
 finally{for(const u of urls.values())URL.revokeObjectURL(u)}
}
