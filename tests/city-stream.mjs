import assert from 'node:assert/strict';import {absolute,geographic,keyFor,keysFor,windowBox,localGeo,mergeData,legacyPlan,coverageFrom,makeLoader,clipSegment} from '../graphics/city-stream.mjs';
const a=[13.388,52.549],b=geographic(absolute(a));assert(Math.abs(a[0]-b[0])<1e-10&&Math.abs(a[1]-b[1])<1e-10);
const box=windowBox(a,0,0,480);assert(keysFor(box).includes(keyFor(a)));assert(legacyPlan(box).includes('extra091.json'));assert.equal(mergeData([{roads:[{id:1}]},{roads:[{id:1},{id:2}]}]).roads.length,2);
assert(coverageFrom([{regions:[{bbox:'52.540,13.377,52.555,13.401'}]}],[])(a));assert(!coverageFrom([],[])(a));assert(coverageFrom([],[keyFor(a)])(a));assert.deepEqual(localGeo(a,0,0),a);
let calls=0;const loader=makeLoader(async url=>{calls++;if(url.includes('manifest'))return {ok:false,status:404};return {ok:true,json:async()=>({license:'ODbL-1.0',regions:[{bbox:'52.540,13.377,52.555,13.401'}],roads:[{id:1}],buildings:[],rail:[]})}});const one=await loader(a,0,0,480);assert(one.covered(a));assert.equal(one.data.roads.length,1);const before=calls;await loader(a,100,0,480);assert.equal(calls,before);console.log('City coordinate grid, coverage, deduplication and cache passed');

assert.deepEqual(clipSegment([-10,0],[10,0],0,0,2),[[-2,0],[2,0]]);assert.equal(clipSegment([-10,5],[10,5],0,0,2),null);assert.equal(mergeData([{buildings:[{id:'osm-way1'}]},{buildings:[{id:'osm085-way1'}]}]).buildings.length,1);

import {project} from '../graphics/city-rules.mjs';
import {lineProject,lineGeo} from '../graphics/manual-route.mjs';
for(const origin of [[13.128,52.537],[13.491,52.636],[13.693,52.452]]){
 const p=localGeo(origin,450,-350),city=project(p,origin),rail=lineProject({origin},p);
 assert.deepEqual(city,rail);
 assert(Math.abs(city[0]-450)<1e-6&&Math.abs(city[1]+350)<1e-6);
 assert.deepEqual(lineGeo({origin},450,-350),p);
 const bounds=windowBox(origin,450,-350,100);assert(p[0]>bounds[1]&&p[0]<bounds[3]&&p[1]>bounds[0]&&p[1]<bounds[2]);
}
