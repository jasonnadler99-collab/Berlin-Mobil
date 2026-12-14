// Training career: fictional timetables, not official BVG/VBB data.
export const SERVICES=Object.freeze({
 basic:Object.freeze({name:'Einführungsdienst',surface:'dry',times:[0,65,130,195],bonus:0}),
 rain:Object.freeze({name:'Regendienst',surface:'wet',times:[0,75,150,225],bonus:20}),
 rush:Object.freeze({name:'Fahrplandienst',surface:'dry',times:[0,50,100,150],bonus:30})
});
export function serviceFor(id){return Object.hasOwn(SERVICES,id)?id:'basic'}
const num=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0?v:0;
export function readCareer(raw){
 const r=raw&&typeof raw==='object'?raw:{},vehicles={};
 for(const id of ['br481','br483','h','flexity','citaro']){
  const v=r.vehicles?.[id];if(v&&typeof v==='object')vehicles[id]={completed:Math.floor(num(v.completed)),best:Math.min(100,Math.round(num(v.best)))};
 }
 return {completed:Math.floor(num(r.completed)),xp:Math.floor(num(r.xp)),passengers:Math.floor(num(r.passengers)),vehicles,last:r.last&&typeof r.last==='object'?{score:Math.min(100,Math.round(num(r.last.score))),service:serviceFor(r.last.service)}:null};
}
export function rank(xp){return xp>=1200?'Fahrprofi':xp>=500?'Erfahren':xp>=150?'Fahrer':'Anwärter'}
export function beginCareer(id,s){id=serviceFor(id);return {id,start:s.time,initialServed:s.served,arrivals:[],emergencies:0,emergency:false,rough:0,result:null}}
export function sampleCareer(c,s,mission,dt){
 if(c.result)return;
 if(s.emergency&&!c.emergency)c.emergencies++;
 c.emergency=!!s.emergency;
 if(Math.abs(s.accel||0)>1.35)c.rough+=Math.max(0,Math.min(.1,dt));
 while(c.arrivals.length<mission.served.length)c.arrivals.push(Math.max(0,s.time-c.start));
}
export function evaluateCareer(c,s){
 if(c.result)return c.result;
 const cfg=SERVICES[c.id],late=c.arrivals.reduce((sum,t,i)=>sum+Math.max(0,t-(cfg.times[i]??t)-10),0);
 const waiting=s.passengers.filter(p=>p.state==='waiting'||p.state==='boarding'||p.state==='seated'||p.state==='standing'||p.state==='alighting').length;
 const penalties={punctuality:Math.min(35,Math.round(late/8)),comfort:Math.min(15,Math.round(c.rough*2)),emergency:Math.min(20,c.emergencies*5),passengers:Math.min(30,waiting*3)};
 const score=Math.max(0,100-Object.values(penalties).reduce((a,b)=>a+b,0));
 c.result={score,xp:score+cfg.bonus,passengers:Math.max(0,s.served-c.initialServed),service:c.id,penalties,late:Math.round(late)};
 return c.result;
}
export function addResult(raw,vehicle,result){
 const r=readCareer(raw),v=r.vehicles[vehicle]||{completed:0,best:0};
 return {...r,completed:r.completed+1,xp:r.xp+result.xp,passengers:r.passengers+result.passengers,vehicles:{...r.vehicles,[vehicle]:{completed:v.completed+1,best:Math.max(v.best,result.score)}},last:{score:result.score,service:result.service}};
}
