import assert from 'node:assert/strict';import {elevation,signalPhase,roadNetwork,advanceTraffic,nearEntrance,roadGradeProfiles,gradeHeight} from '../graphics/city-infrastructure.mjs';
assert.equal(elevation({bridge:'yes'}).height,5);assert.equal(elevation({tunnel:'yes'}).height,-5);for(let t=0;t<40;t++)assert(!(signalPhase(t,0)==='green'&&signalPhase(t,1)==='green'));
const a={a:[0,0],b:[30,0],len:30,width:6,limit:8,oneway:'yes'},b={...a,a:[30,0],b:[60,0]},c={...a,a:[30,0],b:[30,30],level:1};const net=roadNetwork([a,b,c],[{x:30,z:0,offset:0}]);assert.equal(net.next(net.edges[0]).id,1);const v={edge:net.edges[0],distance:20,speed:5,seed:0};for(let i=0;i<80;i++)advanceTraffic(v,net,.05,25);assert(v.distance<=28&&v.edge.id===0);for(let i=0;i<200;i++)advanceTraffic(v,net,.05,0);assert.equal(v.edge.id,1);assert.equal(nearEntrance([{x:2,z:0}],0,0).x,2);console.log('Traffic phases, junction continuity and levels passed');

assert.equal(elevation({layer:'1'}).height,0);assert.equal(elevation({layer:'-1'}).height,0);assert.equal(elevation({tunnel:'building_passage'}).height,0);assert.equal(elevation({bridge:'yes',layer:'2'}).height,5);

// Metric road geometry: connected bridge approaches ramp without lifting an unconnected crossing.
const gradedWays=[
 {id:'approach',tags:{highway:'residential'},points:[[0,0],[25,0],[50,0]]},
 {id:'bridge',tags:{bridge:'yes',highway:'primary'},points:[[50,0],[70,0]]},
 {id:'crossing',tags:{highway:'residential'},points:[[50,-20],[50,20]]},
 {id:'tunnel',tags:{tunnel:'yes'},points:[[70,0],[90,0]]}
];
const profiles=roadGradeProfiles(gradedWays);
assert.deepEqual(profiles.get('approach').map(Math.round),[1,3,5]);
assert.deepEqual(profiles.get('bridge'),[5,5]);
assert.deepEqual(profiles.get('crossing'),[0,0]);
assert(!profiles.has('tunnel'));
assert.equal(gradeHeight(1,5,.5),3);
assert.equal(gradeHeight(1,5,2),5);
