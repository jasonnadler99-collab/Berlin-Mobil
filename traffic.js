/* 0.6.2: independent route-space traffic, deterministic simulation, no camera-relative respawning. */
(function(root){
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const rail=t=>!['Bus','Straßenbahn'].includes(t);
const length=t=>({car:4.5,Bus:12,'Straßenbahn':40,'S-Bahn':40,'U-Bahn':30,Regionalverkehr:46,Fernverkehr:52}[t]||20);
const road=t=>!rail(t);
function limitAt(r,p){let i=0;while(i<r.dist.length-2&&p>=r.dist[i+1])i++;return Math.min(r.limit,r.sectionLimits?.[i]||r.limit)}
function carLimit(r,p){return Math.min(50,limitAt(r,p))}

const capacity075=t=>({car:4,Bus:80,'Straßenbahn':180,'S-Bahn':200,'U-Bahn':180,Regionalverkehr:160,Fernverkehr:200}[t]||100);
function countSeed075(a){return String(a.id).split('').reduce((n,x)=>n+x.charCodeAt(0),0)+a.arrivals*17}
function beginExchange075(a){if(!a.serves)return;let cap=capacity075(a.type),old=clamp(Math.floor(Number(a.passengers)||0),0,cap),seed=countSeed075(a),out=Math.min(old,Math.floor(old*(.12+(seed%7)*.035))),inn=Math.min(cap-old+out,4+seed%17);a.exchange075={old,out,in:inn,duration:Math.max(.1,a.dwell),elapsed:0}}
function tickExchange075(a,dt){if(!a.exchange075)beginExchange075(a);let q=a.exchange075;if(!q)return;q.elapsed=Math.min(q.duration,q.elapsed+dt);let p=root.BerlinVisual075?.exchange(q.old,q.out,q.in,q.duration,q.elapsed);a.passengers=p?p.count:q.old;if(a.dwell<=0){a.passengers=q.old-q.out+q.in;a.exchange075=null}}
function cleanExchange075(a){let q=a.exchange075,cap=capacity075(a.type);a.passengers=clamp(Math.floor(Number(a.passengers)||0),0,cap);a.exchange075=null;if(a.serves&&a.dwell>0&&q&&[q.old,q.out,q.in,q.duration,q.elapsed].every(Number.isFinite)&&q.duration>0&&q.duration<=60){let old=clamp(Math.floor(q.old),0,cap),out=clamp(Math.floor(q.out),0,old),inn=clamp(Math.floor(q.in),0,cap-old+out);a.exchange075={old,out,in:inn,duration:q.duration,elapsed:clamp(q.elapsed,0,q.duration)}}return a}

function make(r,id,type,lane,dir,pos,serves){return {id,type,lane,dir,pos,v:0,serves,stop:dir===1?r.dist.findIndex(x=>x>pos+1):r.dist.findLastIndex(x=>x<pos-1),dwell:0,state:'Fahrt',length:length(type),done:false,arrivals:0,passengers:serves?Math.min(capacity075(type),12+String(id).split('').reduce((n,x)=>n+x.charCodeAt(0),0)%25):0,exchange075:null}}
function create(r,key,playerPos=0){let a=[],L=r.dist.at(-1),isRoad=road(r.type),spawn=(id,t,l,d,p,serves)=>{if(p>=0&&p<=L)a.push(make(r,id,t,l,d,p,serves))};
if(isRoad){ // player runs in own lane at x=0, passing lane and opposite lane
 for(let i=0;i<5;i++){spawn('C+'+i,'car',1,1,100+i*190,false);spawn('C-'+i,'car',2,-1,Math.max(30,Math.min(L-30-4*330,playerPos+230))+i*330,false)}
 for(let i=0;i<3;i++)spawn('T+'+i,r.type,0,1,Math.max(180,playerPos+300)+i*620,true);
}else{let count=Math.min(14,Math.max(3,Math.floor(L/1900))),spacing=L/count;for(let i=0;i<count;i++){let p=460+i*spacing,q=320+i*spacing;if(Math.abs(p-playerPos)>160)spawn('R+'+i,r.type,0,1,p,true);spawn('R-'+i,r.type,1,-1,q,true)}}
return {key,elapsed:0,vehicles:a,serial:a.length,completed:0,lastSpawn:0,hold:0}}
function gap(a,b){return a.dir===1?b.pos-(b.dir===1?b.length:0)-a.pos:a.pos-(b.pos+(b.dir===-1?b.length:0))}
function leader(a,list){let g=Infinity;for(let b of list){if(a.id===b.id||b.done||a.lane!==b.lane||a.dir!==b.dir)continue;let d=gap(a,b);if(d>=-a.length&&a.dir*(b.pos-a.pos)>0)g=Math.min(g,d)}return g}
function advance(sim,r,dt,player=null,weather='Klar',event=null){
 if(!sim||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.1,dt);sim.elapsed+=dt;
 let grip=weather==='Schnee'?.62:weather==='Regen'?.82:1;
 let list=sim.vehicles.filter(a=>!a.done);if(player)list.push({id:'player',type:r.type,lane:0,dir:1,pos:player.pos,v:player.v,length:length(r.type),done:false});
 // Order front to rear separately in each direction; prevents stepping through leaders.
 let sorted=sim.vehicles.filter(a=>!a.done).sort((a,b)=>a.dir===b.dir?a.dir*(b.pos-a.pos):a.dir-b.dir);
 for(let a of sorted){
   if(a.dwell>0){if(a.hold===true){a.v=0;a.state='Angehalten';continue}a.dwell=Math.max(0,a.dwell-dt);tickExchange075(a,dt);a.v=0;a.state='Halt';continue}
   let isCar=a.type==='car',max=(isCar?carLimit(r,a.pos):limitAt(r,a.pos))/3.6;if(r.event084&&root.Berlin084)max=Math.min(max,root.Berlin084.eventLimit(r.event084,sim.key,a.pos)/3.6);
   let dec=(isCar?2.4:rail(a.type)?.85:1.5)*grip,acc=isCar?1.6:rail(a.type)?.75:1.0;
   if(r.type==='Bus'&&a.type==='car'&&root.Berlin088&&Math.floor(sim.elapsed*2)!==a.laneTick088){a.laneTick088=Math.floor(sim.elapsed*2);root.Berlin088.laneChange(a,list)}let g=leader(a,list),safe=isCar?4:rail(a.type)?55:10;
   let target=Math.min(max,Math.sqrt(Math.max(0,2*dec*(g-safe))));for(let i=1;i<r.dist.length-1;i++){let p=r.dist[i],d=a.dir*(p-a.pos);if(d<=0||d>1200)continue;let lim=(isCar?carLimit(r,p+a.dir*.01):limitAt(r,p+a.dir*.01))/3.6;target=Math.min(target,Math.sqrt(lim*lim+2*dec*Math.max(0,d-2)))}if(Number.isFinite(a.dispatchLimit))target=Math.min(target,Math.max(0,a.dispatchLimit)/3.6);if(a.hold===true)target=0;
   if(a.serves)while(a.stop>=0&&a.stop<r.dist.length&&a.dir*(r.dist[a.stop]-a.pos)<-.5)a.stop+=a.dir;let valid=a.serves&&a.stop>=0&&a.stop<r.dist.length,sd=valid?Math.max(0,a.dir*(r.dist[a.stop]-a.pos)):Infinity;
   let light=road(r.type)?redAhead(r,a.pos,a.dir,sim.elapsed):Infinity;if(road(r.type)&&root.Berlin087)light=Math.min(light,root.Berlin087.priorityStop(r,a.pos,a.dir,sim.elapsed,a.v,a.priority087||(a.priority087={})));if(root.BerlinOps074&&rail(r.type))light=Math.min(light,root.BerlinOps074.ahead(sim,r,a,player));if(Number.isFinite(a.networkStop083))light=Math.min(light,Math.max(0,a.dir*(a.networkStop083-a.pos)));if(r.event084?.left>0&&r.event084.limit===0){let e=r.event084,d=a.dir*( (a.dir===1?e.lo:e.hi)-a.pos);if(d>=0)light=Math.min(light,d)}if(Number.isFinite(light))target=Math.min(target,Math.sqrt(Math.max(0,2*dec*light)));
   if(valid)target=Math.min(target,Math.sqrt(Math.max(0,2*dec*sd)));
   if(event==='Signalstörung'&&a.lane===0&&rail(a.type))target=0;
   let old=a.v;a.v=clamp(target,Math.max(0,old-dec*dt),old+acc*dt);a.v=Math.min(a.v,max);
   let move=(old+a.v)*.5*dt;if(Number.isFinite(g))move=Math.min(move,Math.max(0,g-safe));if(Number.isFinite(light)){move=Math.min(move,Math.max(0,light));if(light<=.03)a.v=0}
   if(valid&&sd<=move+.08&&sd<=light+.001&&sd<=Math.max(0,g-safe)+.001){a.pos=r.dist[a.stop];a.v=0;a.dwell=rail(a.type)?24:15;a.stop+=a.dir;a.arrivals++;a.state='Halt';beginExchange075(a);continue}
   a.pos+=a.dir*move;a.v=Math.min(a.v,(isCar?carLimit(r,a.pos):limitAt(r,a.pos))/3.6);if(move===0&&g<=safe){a.v=0}a.state=a.v<.1?'Wartet':target<old?'Bremst':'Fahrt';
   if(a.pos<0||a.pos>r.dist.at(-1)){a.done=true;a.v=0;sim.completed++}
 }
 // Spawn new services only at physical endpoints, not around the player.
 if(road(r.type)&&sim.elapsed-sim.lastSpawn>=40){sim.lastSpawn=sim.elapsed;let L=r.dist.at(-1),isRoad=road(r.type);for(let d of [1,-1]){let lane=isRoad?(d===1?1:2):(d===1?0:1),pos=d===1?0:L,t=isRoad?'car':r.type;let blocked=list.some(a=>a.lane===lane&&a.dir===d&&Math.abs(a.pos-pos)<(isRoad?35:160));if(!blocked&&sim.vehicles.length<56){let a=make(r,'N'+(++sim.serial),t,lane,d,pos,!isRoad);if(!isRoad){a.dwell=20;a.stop=d===1?1:r.dist.length-2}sim.vehicles.push(a)}}}
 for(let dir of [1,-1]){let O=root.BerlinOps074,scheduled=O?O.schedule(sim,r,dir):(sim.lastTransit||0)+100;if(sim.elapsed<scheduled||dir===1&&sim.yardEntry074)continue;let lane=dir===1?0:road(r.type)?2:1,pos=dir===1?0:r.dist.at(-1),clear=Math.max(55,length(r.type)+50);if(sim.vehicles.length<56&&!list.some(a=>a.lane===lane&&a.dir===dir&&Math.abs(a.pos-pos)<clear)){let a=make(r,'T'+(++sim.serial),r.type,lane,dir,pos,true);a.stop=dir===1?1:r.dist.length-2;a.dwell=rail(r.type)?25:15;a.state='Halt';beginExchange075(a);a.scheduled=scheduled;a.delay=Math.max(0,sim.elapsed-scheduled);sim.vehicles.push(a);if(O)O.dispatched(sim,r,dir);else sim.lastTransit=sim.elapsed}}
 sim.vehicles=sim.vehicles.filter(a=>!a.done);
}
function junctions(r){if(!road(r.type))return [];return r.dist.slice(1).map((b,i)=>Math.round((r.dist[i]+b)/2)).filter((v,i)=>v>30&&v<r.dist.at(-1)-30)}
function isRed(at,elapsed,dir=1){let phase=((elapsed+at*.071)%58+58)%58;return phase>=34}
function redAhead(r,p,dir,elapsed){if(r.controls084?.length&&root.Berlin084)return root.Berlin084.roadStop(r,p,dir,elapsed);let best=Infinity;for(let j of junctions(r)){let stop=j-dir*5,d=dir*(stop-p);if(d>=-.02&&isRed(j,elapsed,dir))best=Math.min(best,Math.max(0,d))}return best}
function playerGap(sim,route,pos){if(!sim)return Infinity;let g=Infinity;for(let a of sim.vehicles){if(a.lane!==0||a.dir!==1||a.done)continue;let d=a.pos-a.length-pos;if(d>=-a.length&&a.pos>pos)g=Math.min(g,d)}return g}
function visible(sim,pos,range=600){return (sim?.vehicles||[]).filter(a=>!a.done&&Math.abs(a.pos-pos)<range+100).map(a=>({...a,z:a.pos-pos}))}
function normalize(raw,r,key,pos){if(!raw||raw.key!==key||!Array.isArray(raw.vehicles))return create(r,key,pos);let v=raw.vehicles.filter(a=>a&&typeof a.id==='string'&&['car','Bus','Straßenbahn','S-Bahn','U-Bahn','Regionalverkehr','Fernverkehr'].includes(a.type)&&[0,1,2].includes(a.lane)&&[-1,1].includes(a.dir)&&Number.isFinite(a.pos)&&a.pos>=0&&a.pos<=r.dist.at(-1)&&Number.isFinite(a.v)&&Number.isInteger(a.stop)).slice(0,64).map(a=>({...a,length:length(a.type),v:clamp(a.v,0,(a.type==='car'?carLimit(r,a.pos):limitAt(r,a.pos))/3.6),dwell:clamp(Number(a.dwell)||0,0,60),arrivals:clamp(Number(a.arrivals)||0,0,1e6),done:false})).map(cleanExchange075);return {key,elapsed:Math.max(0,Number(raw.elapsed)||0),vehicles:v,serial:Math.max(v.length,Number(raw.serial)||0),completed:Math.max(0,Number(raw.completed)||0),lastSpawn:Math.max(0,Number(raw.lastSpawn)||0),lastTransit:Math.max(0,Number(raw.lastTransit)||0),ops074:root.BerlinOps074?.sanitize(raw.ops074,r)}}
function atStation(sim,r,index,dir=1){let p=r.dist[index];return sim.vehicles.filter(a=>a.serves&&a.dir===dir&&Math.abs(a.pos-p)<1&&a.v<.1&&a.dwell>0)}
function seedService(sim,r,index,dir=1){let p=r.dist[index],lane=dir===1?0:road(r.type)?2:1;if(sim.vehicles.length>=56||!Number.isFinite(p)||index+dir<0||index+dir>=r.dist.length||sim.vehicles.some(a=>a.lane===lane&&a.dir===dir&&Math.abs(a.pos-p)<Math.max(90,length(r.type)*2)))return null;let a=make(r,'D'+(++sim.serial),r.type,lane,dir,p,true);a.stop=index+dir;a.dwell=32;a.state='Halt';beginExchange075(a);sim.vehicles.push(a);return a}
root.BerlinTraffic={create,advance,visible,playerGap,limitAt,normalize,length,junctions,isRed,redAhead,atStation,seedService};
})(typeof window!=='undefined'?window:globalThis);
