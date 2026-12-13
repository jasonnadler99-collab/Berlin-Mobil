const assert=require('node:assert/strict');require('../world089.js');require('../world088.js');require('../world087.js');const C=globalThis.Berlin089,B=globalThis.Berlin088,p=globalThis.Berlin087.busProfile('bus-bvg-articulated');let n=0;function test(k,f){f();n++;console.log('OK '+k)}
test('three mirror cameras point rearwards',()=>{for(let k of ['left','right','rear']){let c=C.mirrorCamera(k);assert(c.target[2]<c.eye[2])}assert.notEqual(C.mirrorCamera('left').eye[0],C.mirrorCamera('right').eye[0])});
test('friction circle reduces grip at speed',()=>assert(C.tyreGrip(.62,15,.5,6).available<C.tyreGrip(1,2,.1,6).available));
test('suspension and joint bounded 36000 steps',()=>{let a={v:0,steer:0,meters:0};for(let i=0;i<36000;i++){let old=a.v;a.v=10*Math.sin(i/300);a.steer=.3*Math.sin(i/80);a.meters+=Math.abs(a.v)*.1;C.dynamics(a,p,.1,old,0);assert([a.pitch,a.heave,a.articulation,a.lateralG].every(Number.isFinite));assert(Math.abs(a.articulation)<=.65&&Math.abs(a.pitch)<=.12&&Math.abs(a.heave)<=.05)}});
test('collision oriented footprint',()=>{let a={x:0,y:0,heading:0};assert(C.footprint(a,p,{x:0,y:8,radius:1}));assert(!C.footprint(a,p,{x:8,y:0,radius:1}))});
test('tank and charging separate',()=>{let a=C.service();assert.equal(C.supply(a,'fuel',true),0);assert.equal(C.supply(a,'fuel',false),240);assert.equal(C.supply(a,'charge',true),50);assert.equal(C.supply(a,'charge',true),0)});
test('series cab differentiation',()=>assert.notEqual(C.rail('ubahn-a3','U-Bahn').steps,C.rail('ubahn-j','U-Bahn').steps));
console.log(n+' checks passed');
