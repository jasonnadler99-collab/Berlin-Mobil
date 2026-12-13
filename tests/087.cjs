const assert=require('node:assert/strict');require('../world087.js');require('../audio076.js');const C=globalThis.Berlin087;let n=0;function test(k,f){f();n++;console.log('OK '+k)}function sim(id){return {s:{v:0,pos:0,throttle:100,brake:0,doors:false,condition:100,passengers:0},r:{kwh:0,regen:0},b:C.busState(),p:C.busProfile(id)}}function tick(a,n=100){for(let i=0;i<n;i++)C.busStep(a.s,a.r,a.b,a.p,.1)}
test('bus accelerates and consumes diesel',()=>{let a=sim('bus-bvg-solo');tick(a);assert(a.s.v>5&&a.b.liters>0&&a.b.electricKwh===0)});
test('neutral prevents propulsion',()=>{let a=sim('bus-bvg-solo');a.b.gear='N';tick(a);assert.equal(a.s.pos,0)});
test('parking and doors interlock',()=>{let a=sim('bus-bvg-solo');a.b.parking=true;tick(a);assert.equal(a.s.pos,0);a.b.parking=false;a.s.doors=true;tick(a);assert.equal(a.s.pos,0)});
test('electric braking regenerates',()=>{let a=sim('bus-bvg-electric');tick(a);a.s.brake=100;tick(a);assert(a.b.electricKwh>0&&a.b.recovered>0&&a.b.liters===0&&a.s.v===0)});
test('brake overrides accelerator',()=>{let a=sim('bus-bvg-solo');a.s.brake=100;tick(a);assert.equal(a.s.v,0)});
test('articulated dimensions',()=>assert(C.busProfile('bus-bvg-articulated').length>C.busProfile('bus-bvg-solo').length));
test('bus creep at low speed',()=>{let a=sim('bus-bvg-solo');a.s.throttle=0;tick(a);assert(a.s.v>=0&&a.s.v<2)});
test('stop holds before release',()=>{let r={controls084:[{id:1,pos:100,kind:'stop'}]},a={};assert.equal(C.priorityStop(r,90,1,0,2,a),6);assert.equal(C.priorityStop(r,96,1,1,0,a),0);assert.equal(C.priorityStop(r,96,1,2,0,a),0);assert.equal(C.priorityStop(r,96,1,2.6,0,a),Infinity)});
test('turn angles',()=>{let g={nodes:[[13.4,52.5],[13.399,52.5],[13.401,52.5]],edges:[[{to:1},{to:2}],[],[]]};let a=C.turnOptions(g,{node:0},0);assert(a[0].angle<0&&a[1].angle>0)});
test('36000 bus steps finite',()=>{let a=sim('bus-bvg-electric-articulated');for(let i=0;i<36000;i++){a.s.throttle=i%600<300?70:0;a.s.brake=i%600<300?0:80;C.busStep(a.s,a.r,a.b,a.p,.1,{grip:i<18000?1:.62});assert(Number.isFinite(a.s.pos)&&a.s.v>=0&&a.s.v<=80/3.6)}assert(a.b.electricKwh>0&&a.b.recovered>0)});
test('radio slot and sources',()=>assert(globalThis.BerlinAudio076.slots.includes('radio')&&globalThis.BerlinAudio076.sources.some(a=>a.local080?.endsWith('087.mp3'))));
console.log(n+' checks passed');

test('free bus pedals coast and brake on a graph',()=>{require('../network078.js');let B=globalThis.Berlin078,g={nodes:[[13.4,52.5],[13.41,52.5]],edges:[[{to:1,d:677}],[]]},v=B.start(0);B.choose(g,v,1);let a={v,history:[0],type:'Bus',series:'bus-bvg-solo',speed:0,throttle:100,limit:35};for(let i=0;i<60;i++)C.freeBusTick(B,g,a,.1);let fast=a.speed;assert(fast>2);a.throttle=0;for(let i=0;i<10;i++)C.freeBusTick(B,g,a,.1);assert(a.speed<fast&&a.speed>0);a.busBrake087=100;for(let i=0;i<100;i++)C.freeBusTick(B,g,a,.1);assert.equal(a.speed,0)});
