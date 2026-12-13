const assert=require('node:assert/strict');require('../world085.js');require('../world086.js');require('../visual081.js');require('../audio076.js');const C=globalThis.Berlin086,V=globalThis.Berlin081;let n=0;function test(k,f){f();n++;console.log('OK '+k)}
test('26 unique vehicle profiles',()=>assert.equal(Object.keys(V.profiles).length,26));
test('new distinct series profiles',()=>{assert.equal(V.profile('U-Bahn','ubahn-jk').id,'ubahn-jk');assert(V.profile('Regionalverkehr','db-regio-dosto').double);assert.equal(V.profile('Bus','bus-bvg-articulated').doors,4)});
test('all seven depot models finite and type safe',()=>{for(const [id,p] of Object.entries(C.depots)){let n=C.depotMesh({box(...a){assert(a.slice(0,6).every(Number.isFinite))}},id,p.type);assert(n>15);assert.equal(C.depotProfile(id,'wrong'),null)}assert.equal(C.depotProfile('toString','Bus'),null)});
test('depot layouts vary',()=>assert.notEqual(C.depotMesh({box(){}},'indira','Bus'),C.depotMesh({box(){}},'cicero','Bus')));
test('view culling retains crossing ways',()=>{let a={points:[[13.3,52.5],[13.5,52.5]]},b={points:[[13.3,52.6],[13.5,52.6]]};assert.deepEqual(C.visibleWays([a,b],[13.4,52.5],100,100),[a])});
test('memory trim has hysteresis and floor',()=>{assert.equal(C.trimTarget(393216,100),393216);assert(C.trimTarget(3145728,100000)<3145728);assert.equal(C.trimTarget(786432,300000),786432)});
test('near foliage only',()=>{let m={tri(){}};assert.equal(C.foliage(m,0,20,1,5,'Sommer','Hoch'),8);assert.equal(C.foliage(m,0,200,1,5,'Sommer','Hoch'),0);assert.equal(C.foliage(m,0,20,1,5,'Winter','Hoch'),0)});
test('audio active limit',()=>assert.deepEqual(C.capAudio(new Map(Array.from({length:10},(_,i)=>['x'+i,i]))),['x0','x1']));
test('additional source indices',()=>{for(let id of ['sbRide080','sfield','ufield','rudow080'])assert(globalThis.BerlinAudio076.sources.find(a=>a.id===id).local080.endsWith('086.mp3'))});
test('memory budget and culling 36000 iterations',()=>{let ways=[{points:[[13.3,52.5],[13.5,52.5]]},{points:[[13.2,52.6],[13.21,52.6]]}];for(let i=0;i<36000;i++){assert.equal(C.visibleWays(ways,[13.4,52.5],100,100).length,1);assert(C.trimTarget(3145728,100000)<3145728)}});
console.log(n+' checks passed');
