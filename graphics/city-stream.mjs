// Fixed metric grid for all Berlin regions. Geodata remains in original lon/lat.
export const GRID=1000, X=67700, Z=111320, ANCHOR=[13.4,52.52];
export const absolute=p=>[(p[0]-ANCHOR[0])*X,(p[1]-ANCHOR[1])*Z];
export const geographic=p=>[ANCHOR[0]+p[0]/X,ANCHOR[1]+p[1]/Z];
export const keyFor=p=>absolute(p).map(v=>Math.floor(v/GRID)).join('_');
export function keysFor(bbox){const a=absolute([bbox[1],bbox[0]]),b=absolute([bbox[3],bbox[2]]),keys=[];for(let x=Math.floor(a[0]/GRID);x<=Math.floor(b[0]/GRID);x++)for(let z=Math.floor(a[1]/GRID);z<=Math.floor(b[1]/GRID);z++)keys.push(x+'_'+z);return keys;}
export function windowBox(origin,x,z,radius){const scale=111320*Math.cos(origin[1]*Math.PI/180);return [origin[1]+(z-radius)/111320,origin[0]+(x-radius)/scale,origin[1]+(z+radius)/111320,origin[0]+(x+radius)/scale]}
export function localGeo(origin,x,z){return [origin[0]+x/(111320*Math.cos(origin[1]*Math.PI/180)),origin[1]+z/111320]}
export function intersects(a,b){return a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1]}
export function inside(p,b){return p[0]>=b[1]&&p[0]<=b[3]&&p[1]>=b[0]&&p[1]<=b[2]}
export function mergeData(parts){const out={};for(const kind of ['buildings','roads','rail','places','land','platforms']){const map=new Map();for(const part of parts)for(const item of part[kind]||[])if(item.id!==undefined){const id=kind==='buildings'?(String(item.id).match(/way-?(\d+)$/)?.[1]||String(item.id)):String(item.id);if(!map.has(id))map.set(id,item);}out[kind]=[...map.values()]}return out;}
export const LEGACY={
'extra085.json':[[52.557,13.395,52.574,13.425],[52.530,13.190,52.542,13.211],[52.445,13.565,52.460,13.590]],
'extra086.json':[[52.541,13.345,52.552,13.365],[52.476,13.422,52.490,13.441],[52.503,13.482,52.516,13.503]],
'extra087.json':[[52.505,13.292,52.520,13.315],[52.458,13.375,52.473,13.396],[52.548,13.450,52.561,13.470]],
'extra088.json':[[52.519,13.332,52.533,13.358],[52.449,13.316,52.466,13.341],[52.566,13.323,52.581,13.350]],
'extra089.json':[[52.478,13.338,52.494,13.361],[52.505,13.443,52.520,13.466],[52.580,13.270,52.594,13.293]],
'extra091.json':[[52.518,13.358,52.533,13.384],[52.540,13.377,52.555,13.401],[52.468,13.350,52.483,13.375]]};
export function legacyPlan(box){return Object.entries(LEGACY).filter(([,bounds])=>bounds.some(b=>intersects(b,box))).map(([file])=>file)}
export function coverageFrom(parts,keys){const boxes=parts.flatMap(p=>(p.regions||[]).map(r=>String(r.bbox).split(',').map(Number)).filter(b=>b.length===4&&b.every(Number.isFinite)));const tiles=new Set(keys);return p=>tiles.has(keyFor(p))||boxes.some(b=>inside(p,b));}
export function makeLoader(fetcher=fetch){const cache=new Map();let manifestPromise, manifestRetryAt=0;
 function get(path){if(cache.has(path)){const p=cache.get(path);cache.delete(path);cache.set(path,p);return p;}const p=fetcher('../assets/osm/'+path).then(r=>{if(!r.ok)throw Error('Geodaten '+r.status);return r.json()}).then(data=>{if(data.license!=='ODbL-1.0')throw Error('Unbekannte Geodatenlizenz');return data;}).catch(e=>{cache.delete(path);throw e});cache.set(path,p);while(cache.size>24)cache.delete(cache.keys().next().value);return p;}
 async function manifest(){if(Date.now()<manifestRetryAt)return null;if(!manifestPromise){manifestPromise=get('city-tiles/manifest.json').then(m=>{if(m.schema!==1||m.grid!==GRID||!Array.isArray(m.tiles))throw Error('Ungültiges Kachelverzeichnis');return {...m,keys:new Set(m.tiles)}}).catch(()=>{cache.delete('city-tiles/manifest.json');manifestRetryAt=Date.now()+30000;manifestPromise=undefined;return null})}return manifestPromise}
 return async function load(origin,x,z,radius){const box=windowBox(origin,x,z,radius),m=await manifest(),keys=m?keysFor(box).filter(k=>m.keys.has(k)):[],tiles=[],loadedKeys=[];
 const loaded=await Promise.all(keys.map(async k=>{const path='city-tiles/'+k+'.json?v='+encodeURIComponent(m.revision);try{const p=await get(path);if(p.tile!==k){cache.delete(path);return null}return {key:k,data:p}}catch{return null}}));for(const entry of loaded){if(entry){tiles.push(entry.data);loadedKeys.push(entry.key)}}
 const missing=keysFor(box).some(k=>!loadedKeys.includes(k));const legacy=missing?await Promise.all(legacyPlan(box).map(file=>get(file).catch(()=>null))):[];const parts=legacy.filter(Boolean);
 return {data:mergeData([...tiles,...parts]),covered:coverageFrom(parts,loadedKeys),tiles:loadedKeys.length,source:loadedKeys.length?'Berlin-Kacheln + regionale Ergänzungen':'Vorhandene OSM-Stadtregionen'};}
}

export function clipSegment(a,b,cx,cz,r){let t0=0,t1=1;const dx=b[0]-a[0],dz=b[1]-a[1];for(const [p,q] of [[-dx,a[0]-cx+r],[dx,cx+r-a[0]],[-dz,a[1]-cz+r],[dz,cz+r-a[1]]]){if(p===0){if(q<0)return null;continue}const t=q/p;if(p<0)t0=Math.max(t0,t);else t1=Math.min(t1,t);if(t0>t1)return null}return [[a[0]+dx*t0,a[1]+dz*t0],[a[0]+dx*t1,a[1]+dz*t1]]}
