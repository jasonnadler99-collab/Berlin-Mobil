import {adhesion} from './dynamics.mjs';
import {approach,roadMotion} from './motion.mjs';
import {planTrip,TRAINING_GRAPH} from './gameplay.mjs';
// Model-based driving core. Values are game approximations, not operating instructions.
export const PROFILES=Object.freeze({
 br481:{name:'BR 481/482',rail:true,accel:.94,brake:1.10,max:100,localClose:true,auto:0,width:3.14,floor:1,length:36.8,route:'S-Bahn'},
 br483:{name:'BR 483/484',rail:true,accel:1,brake:1.15,max:100,localClose:false,auto:3,width:3.14,floor:1,length:36.8,route:'S-Bahn'},
 h:{name:'BVG H',rail:true,accel:1.05,brake:1.15,max:70,localClose:false,auto:0,width:2.65,floor:.95,length:98.74,route:'U-Bahn'},
 flexity:{name:'Flexity F8Z',rail:true,accel:1,brake:1.3,max:60,localClose:false,auto:0,width:2.4,floor:.355,length:40,route:'Tram'},
 citaro:{name:'Citaro C2 G',rail:false,accel:.85,brake:1.25,max:50,localClose:false,auto:0,width:2.55,floor:.37,length:18.125,route:'Bus'}
});
export const STOPS=[{name:'Startbahnhof',z:0,side:-1},{name:'Stadtpark',z:180,side:1},{name:'Umsteigepunkt',z:360,side:-1},{name:'Endstelle',z:540,side:-1}];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createOperation(type,doorSpecs,seatCount=24){
 const profile=PROFILES[type];if(!profile)throw Error('Unknown vehicle');
 const doors=doorSpecs.map((d,i)=>({id:i,side:d.side,z:d.z,x:d.x,state:'locked',progress:0,timer:0,request:false,blocked:0,access:0}));
 const s={type,profile,doors,seatCount,lever:0,steer:0,speed:0,x:0,z:0,yaw:0,accel:0,steerAngle:0,articulation:0,travel:0,wheelTravel:0,surface:'dry',sanding:false,slip:0,lateral:0,time:0,release:0,parking:true,emergency:false,stop:0,atStop:true,stopRequest:false,passengers:[],nextPassenger:0,served:0,transfers:0,clock:0,seed:2718,notice:'Bereit · Feststellbremse lösen'};
 s.random=()=>{s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296};spawn(s,0);return s;
}
function spawn(s,station){if(station>=STOPS.length-1)return;for(let i=0;i<5+station;i++){const destination=station+1+Math.floor(s.random()*(STOPS.length-station-1));s.passengers.push({id:s.nextPassenger++,origin:station,destination,transfer:destination===2&&s.random()<.55,route:destination===2?'Umstieg':'Direktfahrt',itinerary:planTrip(TRAINING_GRAPH,STOPS[station].name,STOPS[destination].name)?.legs||[],state:'waiting',seat:-1,door:-1,progress:0})}}
export function safeSide(s){return s.profile.rail?STOPS[s.stop].side:-1}
export function locked(s){return s.release===0&&s.doors.every(d=>d.state==='locked'&&d.progress===0)}
export function setLever(s,value){s.lever=clamp(Number(value)||0,-1,1);if(s.lever>0&&(s.parking||s.emergency||!locked(s))){s.lever=0;s.notice='Anfahrt gesperrt: Bremse oder Türen';return false}return true}
export function releaseDoors(s,side){if(s.speed>.035||!s.atStop||side!==safeSide(s)||s.emergency){s.notice='Keine Freigabe: Halt und Bahnsteigseite beachten';return false}if(s.release&&s.release!==side)return false;s.lever=0;s.parking=true;s.release=side;for(const d of s.doors){if(d.side===side&&d.state==='locked')d.state='released';if(d.side===side&&d.request)requestDoor(s,d.id)}s.notice='Türen freigegeben';return true}
export function requestDoor(s,id,access=false){let d=s.doors[id];if(!d)return false;if(s.type==='br483'&&s.release&&d.side!==s.release){const opposite=s.doors.filter(x=>x.side===s.release).sort((a,b)=>Math.abs(a.z-d.z)-Math.abs(b.z-d.z))[0];if(opposite&&Math.abs(opposite.z-d.z)<.2)d=opposite}
 if(s.speed>.035||s.release!==d.side||!s.atStop||s.emergency){d.request=true;s.stopRequest=true;return false}d.request=false;d.timer=0;if(access)d.access=7;if(['released','closing','warning'].includes(d.state))d.state='opening';return true}
export function closeLocal(s,id){const d=s.doors[id];if(!s.profile.localClose||!d||d.state!=='open'||d.blocked>0)return false;d.state='warning';d.timer=0;return true}
export function driverDoor(s,id){const d=s.doors[id];if(s.type!=='citaro'||!d||s.speed>.035||!s.atStop||s.emergency)return false;if(d.state==='open'||d.state==='opening'){if(d.blocked>0)return false;d.state='warning';d.timer=0;return true}if(!s.release&&!releaseDoors(s,d.side))return false;return requestDoor(s,id)}
export function toggleBusDoor(s,id){const d=s.doors[id];if(s.type!=='citaro'||!d||d.side!==-1||s.speed>.035||!s.atStop||s.emergency)return false;s.busManualDoors=true;if(d.state==='open'||d.state==='opening'){if(d.blocked>0)return false;d.manual=false;d.request=false;d.state='warning';d.timer=0;return true}if(d.state==='warning'||d.state==='closing'){s.release=-1;s.parking=true;s.lever=0;d.manual=true;d.state='opening';d.timer=0;return true}s.lever=0;s.parking=true;s.release=-1;d.manual=true;d.request=false;d.state='opening';d.timer=0;return true}
export function centralClose(s){s.release=0;for(const d of s.doors){d.manual=false;d.request=false;if(d.progress>0||['opening','open','warning','closing'].includes(d.state)){d.state='warning';d.timer=0}else d.state='locked'}s.notice='Zentrales Schließen'}
export function emergency(s){s.emergency=true;s.lever=-1;s.notice='Notbremse (Simulation)'}
export function resetEmergency(s){if(s.speed>.035)return false;s.emergency=false;s.lever=0;s.parking=true;return true}
export function parking(s,on){if(on&&s.speed>.1)return false;if(!on&&(!locked(s)||s.emergency))return false;s.parking=on;return true}
export function steer(s,v){s.steer=s.profile.rail?0:clamp(Number(v)||0,-1,1)}
function doorStep(s,dt){for(const d of s.doors){d.blocked=Math.max(0,d.blocked-dt);d.access=Math.max(0,d.access-dt);if(d.state==='opening'){d.progress=Math.min(1,d.progress+dt/.95);if(d.progress===1){d.state='open';d.timer=0}}
 else if(d.state==='open'){if(d.blocked>0)d.timer=0;else d.timer+=dt;if(!s.release||(s.profile.auto&&d.timer>=s.profile.auto&&d.access===0)){if(d.blocked===0){d.state='warning';d.timer=0}}}
 else if(d.state==='warning'){if(d.blocked>0){d.state='open';d.timer=0}else{d.timer+=dt;if(d.timer>=.65)d.state='closing'}}
 else if(d.state==='closing'){if(d.blocked>0){d.state='opening';d.timer=0}else{d.progress=Math.max(0,d.progress-dt/1.1);if(d.progress===0){d.state=s.busManualDoors&&!d.manual?'locked':s.release===d.side?'released':'locked';d.timer=0}}}
 if(d.state==='released'&&s.release!==d.side)d.state='locked';
}if(s.busManualDoors&&s.doors.every(d=>d.state==='locked'&&d.progress===0)){s.release=0;s.busManualDoors=false;}}

function peopleStep(s,dt){
 for(const p of s.passengers)if(p.state==='transfer'&&s.time>=p.transferReady)p.connectionAvailable=true; // No fictitious arrival without an actual connecting service.

 for(const p of s.passengers){if(p.state==='boarding'||p.state==='alighting'){const d=s.doors[p.door];if(!d||d.progress<.9){p.progress=0;p.state=p.state==='boarding'?'waiting':p.seat<0?'standing':'seated';continue}d.blocked=.35;p.progress+=dt/1.4;if(p.progress>=1){if(p.state==='alighting'){p.state=p.transfer?'transfer':'arrived';if(p.transfer){p.connection=planTrip(TRAINING_GRAPH,STOPS[s.stop].name,'Anschluss')?.legs||[];p.transferReady=s.time+90}p.seat=-1;s.served++;if(p.transfer)s.transfers++}else{const used=new Set(s.passengers.filter(q=>['seated','boarding','alighting'].includes(q.state)&&q!==p).map(q=>q.seat));if(Number.isInteger(s.playerSeat)&&s.playerSeat>=0)used.add(s.playerSeat);let seat=-1;for(let i=0;i<s.seatCount;i++)if(!used.has(i)){seat=i;break}p.seat=seat;p.state=seat<0?'standing':'seated'}p.progress=1}}
 }
 if(!s.atStop||!s.release)return;s.clock+=dt;if(s.clock<.45)return;s.clock=0;
 const candidates=s.doors.filter(d=>d.side===s.release&&(!s.busManualDoors||d.manual));if(!candidates.length)return;
 const q=s.passengers.find(p=>['seated','standing'].includes(p.state)&&p.destination===s.stop)||s.passengers.find(p=>p.state==='waiting'&&p.origin===s.stop);
 if(!q)return;const d=candidates[q.id%candidates.length];if(d.state!=='open'){requestDoor(s,d.id);return}if(s.passengers.some(p=>['boarding','alighting'].includes(p.state)&&p.door===d.id))return;
 if(q.state==='waiting'&&s.passengers.filter(p=>['seated','standing','boarding'].includes(p.state)).length>=s.seatCount+20)return;
 q.state=q.state==='waiting'?'boarding':'alighting';q.door=d.id;q.progress=0;d.blocked=.4;
}
export function stepOperation(s,dt){dt=clamp(Number(dt)||0,0,.1);if(!dt)return;s.time+=dt;doorStep(s,dt);peopleStep(s,dt);
 const old=s.speed,limit=s.profile.max/3.6,mustBrake=s.parking||s.emergency||!locked(s);
 const target=mustBrake?-s.profile.brake*(s.emergency?1.5:1):s.lever<0?s.lever*s.profile.brake:s.lever*s.profile.accel*(1-.45*s.speed/limit)-.045-.0018*s.speed*s.speed;
 const grip=adhesion(s.type,s.surface,target,s.lateral||0,s.sanding);s.slip=grip.slip;s.adhesion=grip.mu;s.accel=approach(s.accel,grip.actual,s.emergency?4.5:1.55,dt);s.speed=mustBrake&&old<.035?0:clamp(old+s.accel*dt,0,limit);if(s.speed<.015&&target<=0){s.speed=0;s.accel=0}
 const speed=(old+s.speed)*.5;s.travel=(s.travel||0)+speed*dt;s.wheelTravel=(s.wheelTravel||0)+speed*dt*(1+s.slip*.65);
 if(!s.profile.rail)roadMotion(s,dt,speed);else{s.yaw=0;s.x=0;s.z+=speed*dt}
 if(s.z>STOPS.at(-1).z+25){s.speed=0;s.parking=true;s.z=STOPS.at(-1).z+25}
 const previous=s.stop;let nearest=0;for(let i=1;i<STOPS.length;i++)if(Math.abs(s.z-STOPS[i].z)<Math.abs(s.z-STOPS[nearest].z))nearest=i;
 s.atStop=s.speed<.035&&Math.abs(s.z-STOPS[nearest].z)<4&&Math.abs(s.x)<2;
 if(s.atStop){s.stop=nearest;if(previous!==nearest&&!s.passengers.some(p=>p.origin===nearest)){spawn(s,nearest);s.stopRequest=false}}
 if(!s.atStop&&s.passengers.some(p=>['seated','standing'].includes(p.state)&&p.destination>s.stop&&STOPS[p.destination].z-s.z<100))s.stopRequest=true;
}
export function summary(s){const counts={waiting:0,boarding:0,seated:0,standing:0,alighting:0,arrived:0,transfer:0};for(const p of s.passengers)counts[p.state]++;return {...counts,served:s.served,transfers:s.transfers,kmh:Math.round(s.speed*3.6),atStop:s.atStop,locked:locked(s),stop:STOPS[s.stop].name}}
