/* 0.7.6: individual passenger journeys and locally persistent transfer queue. */
(function(root){
'use strict';
const C=()=>root.BerlinCity076;
function state(raw){return raw&&Array.isArray(raw.waiting)&&Array.isArray(raw.onboard)?raw:{serial:0,waiting:[],onboard:[],arrived:0,transfers:0,line:'',pending:null}}
function buildPassenger(g,routes,line,index,seed,dir=1){let r=routes[line];if(!r||index+dir<0||index+dir>=r.stops.length)return null;let span=dir===1?r.stops.length-1-index:index,end=index+dir*(1+Math.abs(seed*17)%span),leg={line,from:r.stops[index],to:r.stops[end],start:index,end,dir},legs=[leg];
 if(seed%4===0){let keys=[...g.keys()];for(let j=0;j<8;j++){let tail=C().journey(g,leg.to,keys[Math.abs(seed*43+j*13)%keys.length]);if(tail?.length&&tail[0].line!==line){legs.push(...tail);break}}}
 return {id:seed,destination:legs.at(-1).to,legs,leg:0,status:'waiting',wait:0}
}
function normalizePerson(p,routes){if(!p||!Number.isFinite(p.id)||!Array.isArray(p.legs)||p.legs.length<1||p.legs.length>20||!Number.isInteger(p.leg)||p.leg<0||p.leg>=p.legs.length||!['waiting','transfer','aboard'].includes(p.status))return null;let legs=[];for(let l of p.legs){let r=routes[l.line];if(!r||![l.start,l.end].every(i=>Number.isInteger(i)&&i>=0&&i<r.stops.length)||l.start===l.end||Math.sign(l.end-l.start)!==l.dir)return null;let a={line:l.line,from:r.stops[l.start],to:r.stops[l.end],start:l.start,end:l.end,dir:l.dir};if(legs.length&&C().key(legs.at(-1).to)!==C().key(a.from))return null;legs.push(a)}return {id:Math.max(1,Math.floor(p.id)),destination:legs.at(-1).to,legs,leg:p.leg,status:p.status,wait:Math.max(0,Number(p.wait)||0)}}
function normalize(raw,routes,line){let a=state(raw),p={serial:Math.max(0,Math.floor(Number(a.serial)||0)),waiting:a.waiting.slice(0,500).map(x=>normalizePerson(x,routes)).filter(x=>x&&x.status!=='aboard'),onboard:a.onboard.slice(0,500).map(x=>normalizePerson(x,routes)).filter(x=>x&&x.status==='aboard'&&x.legs[x.leg].line===line),line,arrived:Math.max(0,Math.floor(Number(a.arrived)||0)),transfers:Math.max(0,Math.floor(Number(a.transfers)||0)),pending:null};p.serial=Math.max(p.serial,...p.waiting.map(x=>x.id),...p.onboard.map(x=>x.id));if(a.pending&&a.pending.line===line&&Number.isInteger(a.pending.stop)){let out=Array.isArray(a.pending.out)?a.pending.out.filter(id=>p.onboard.some(x=>x.id===id)):[],inn=Array.isArray(a.pending.in)?a.pending.in.map(x=>normalizePerson(x,routes)).filter(x=>x&&x.status!=='aboard'):[];p.pending={line,stop:a.pending.stop,out,in:inn.slice(0,500)}}return p}
function prepare(a,g,routes,line,index,old,capacity,demand){let r=routes[line];if(!r)return {out:0,in:0};if(a.line!==line){a.onboard=[];a.pending=null;a.line=line}let from=Math.max(0,index-1);
 // Restore an individual manifest for pre-existing aggregate saves.
 while(a.onboard.length<old){let p=buildPassenger(g,routes,line,from,++a.serial);if(!p)break;C().board(p,line,from,1);a.onboard.push(p)}if(a.onboard.length>old)a.onboard.length=old;
 let outgoing=a.onboard.filter(p=>p.legs[p.leg]?.end===index||index===r.stops.length-1),free=Math.max(0,capacity-old+outgoing.length),incoming=[];
 if(index<r.stops.length-1){let count=Math.min(free,Math.round((6+(a.serial%15))*demand));for(let p of a.waiting){let l=p.legs[p.leg];if(incoming.length>=count)break;if(l?.line===line&&l.start===index&&l.dir===1)incoming.push(p)}
 while(incoming.length<count){let p=buildPassenger(g,routes,line,index,++a.serial);if(!p)break;incoming.push(p)}}
 a.pending={line,stop:index,out:outgoing.map(p=>p.id),in:incoming};return {out:outgoing.length,in:incoming.length}}
function complete(a){let p=a.pending;if(!p)return false;let outs=new Set(p.out),ins=new Set(p.in.map(x=>x.id));a.waiting=a.waiting.filter(x=>!ins.has(x.id));a.onboard=a.onboard.filter(x=>{if(!outs.has(x.id))return true;if(C().arrive(x,p.line,p.stop)&&x.status==='transfer'){a.waiting.push(x);a.transfers++}else a.arrived++;return false});for(let x of p.in)if(C().board(x,p.line,p.stop,1))a.onboard.push(x);a.waiting=a.waiting.slice(-500);a.pending=null;return true}
root.BerlinPassengers076={state,normalize,buildPassenger,prepare,complete,normalizePerson};
})(typeof window!=='undefined'?window:globalThis);
