import assert from 'node:assert/strict';
import {SERVICES,serviceFor,readCareer,rank,beginCareer,sampleCareer,evaluateCareer,addResult} from '../graphics/career.mjs';
assert.equal(serviceFor('toString'),'basic');
assert.equal(SERVICES.rain.surface,'wet');
assert.equal(readCareer({xp:-10,completed:'9'}).xp,0);
const s={time:30,served:0,emergency:false,accel:0,passengers:[]};
const c=beginCareer('rain',s);
for(let i=0;i<4;i++){s.time=30+SERVICES.rain.times[i];sampleCareer(c,s,{served:Array.from({length:i+1},(_,n)=>n)},.05);}
s.served=12;
let r=evaluateCareer(c,s);assert.equal(r.score,100);assert.equal(r.xp,120);assert.equal(r.passengers,12);assert.equal(evaluateCareer(c,s),r);
let record=addResult(null,'br483',r);assert.equal(record.xp,120);assert.equal(record.vehicles.br483.best,100);
record=addResult(record,'br483',{...r,score:75});assert.equal(record.vehicles.br483.completed,2);assert.equal(record.vehicles.br483.best,100);assert.equal(rank(record.xp),'Fahrer');
const d=beginCareer('rush',s);s.time+=100;s.emergency=true;s.accel=2;s.passengers=[{state:'waiting'}];sampleCareer(d,s,{served:[0]},.1);sampleCareer(d,s,{served:[0]},.1);assert.equal(d.emergencies,1);assert(evaluateCareer(d,s).score<100);
console.log('Career rules passed');
