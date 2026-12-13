/* 0.7.4: direction-separated local block protection, timetable and route locks.
   Gameplay model, NOT a real railway signalling system. */
(function(root){
'use strict';
const rail=r=>r.type!=='Bus'&&r.type!=='Straßenbahn';
const finite=(v,d)=>Number.isFinite(v)?v:d;
const interval=r=>({'S-Bahn':300,'U-Bahn':240,'Straßenbahn':360,Bus:600,Regionalverkehr:1800,Fernverkehr:1800}[r.type]||600);
const length=t=>root.BerlinTraffic?.length(t)||40;
function layout(r){
 let end=r.dist.at(-1),cuts=[0];for(let i=1;i<r.dist.length;i++){let a=r.dist[i-1],b=r.dist[i],n=Math.max(1,Math.ceil((b-a)/550));for(let j=1;j<=n;j++)cuts.push(a+(b-a)*j/n)}
 let switches=[];for(let i=1;i<r.dist.length-1;i++){let p=r.dist[i]-Math.min(110,(r.dist[i]-r.dist[i-1])*.35),idx=cuts.findIndex(x=>x>p);if(idx>0){let s=cuts[idx-1];if(s>100&&s<end-100&&!switches.some(x=>x.pos===s))switches.push({id:'W'+(switches.length+1),pos:s,station:i})}}
 return {cuts,switches,end}
}
const cache=new WeakMap();function get(r){if(!cache.has(r))cache.set(r,layout(r));return cache.get(r)}
function state(sim,r){let g=get(r);if(!sim.ops074||typeof sim.ops074!=='object')sim.ops074={switches:{},holds:{},dispatch:{'1':0,'-1':0},serial:0};
 let a=sim.ops074;if(!a.switches)a.switches={};if(!a.holds)a.holds={};if(!a.dispatch)a.dispatch={'1':0,'-1':0};for(let k of ['1','-1'])if(!Number.isFinite(a.dispatch[k]))a.dispatch[k]=0;return a}
function units(sim,r,player){let a=(sim.vehicles||[]).filter(v=>!v.done&&v.type!=='car');if(player)a=a.concat([{id:'player',type:r.type,lane:0,dir:1,pos:player.pos,v:player.v,length:length(r.type)}]);return a}
function occupies(v,lo,hi){let a=v.pos,b=a-v.dir*(v.length||length(v.type));return Math.max(a,b)>lo+.03&&Math.min(a,b)<hi-.03}
function occupancy(sim,r,dir,lo,hi,id,player){let lane=dir===1?0:1;return units(sim,r,player).filter(v=>v.id!==id&&v.lane===lane&&v.dir===dir&&occupies(v,lo,hi))}
function signal(sim,r,dir,i,id,player){
 let g=get(r),a=state(sim,r),p=g.cuts[i];if(i<=0||i>=g.cuts.length-1)return {aspect:'Fahrt',pos:p};
 let lo=dir===1?p:g.cuts[i-1],hi=dir===1?g.cuts[i+1]:p,key=dir+':'+i;
 let sw=g.switches.find(w=>w.pos===p);
 if(root.BerlinOps078?.reserved(sim,r,dir,i,id)||a.holds[key]||(sw&&a.switches[sw.id]==='siding')||occupancy(sim,r,dir,lo,hi,id,player).length)return {aspect:'Halt',pos:p};
 let j=i+dir;if(j>0&&j<g.cuts.length-1){let l=dir===1?g.cuts[j]:g.cuts[j-1],h=dir===1?g.cuts[j+1]:g.cuts[j],w=g.switches.find(x=>x.pos===g.cuts[j]);if(a.holds[dir+':'+j]||(w&&a.switches[w.id]==='siding')||occupancy(sim,r,dir,l,h,id,player).length)return {aspect:'Vorsicht',pos:p}}
 return {aspect:'Fahrt',pos:p}
}
function ahead(sim,r,v,player=null){if(!rail(r))return Infinity;let g=get(r),dir=v.dir||1;for(let i of (dir===1?g.cuts.map((_,i)=>i):g.cuts.map((_,i)=>i).reverse())){let p=g.cuts[i],d=dir*(p-v.pos);if(i===0||i===g.cuts.length-1||d<-.03)continue;if(signal(sim,r,dir,i,v.id,player).aspect==='Halt')return Math.max(0,d-5)}return Infinity}
function switches(sim,r){let a=state(sim,r);return get(r).switches.map(w=>({...w,setting:a.switches[w.id]||'main'}))}
function setSwitch(sim,r,id,setting,player=null){if(!rail(r)||!['main','siding'].includes(setting))return {ok:false,why:'Keine gültige Weichenstellung.'};let w=get(r).switches.find(x=>x.id===id);if(!w)return {ok:false,why:'Unbekannte Weiche.'};let a=state(sim,r);if(root.BerlinOps078?.switchLocked(sim,w.pos)&&(a.switches[id]||'main')!==setting)return {ok:false,why:'Weiche durch Fahrstraße verriegelt.'};if((a.switches[id]||'main')===setting)return {ok:true,why:'Weiche steht bereits richtig.'};
 if(units(sim,r,player).some(v=>{let distance=v.dir*(w.pos-v.pos);let rear=v.pos-v.dir*(v.length||length(v.type));return w.pos>=Math.min(v.pos,rear)-2&&w.pos<=Math.max(v.pos,rear)+2||v.v>.05&&distance>=0&&distance<Math.max(150,v.v*v.v/1.3+55)}))return {ok:false,why:'Weiche durch Fahrzeug oder Annäherung verriegelt.'};
 a.switches[id]=setting;return {ok:true,why:setting==='main'?'Hauptgleis eingestellt.':'Nebengleis eingestellt; Hauptfahrstraße gesperrt.'}}
function setHold(sim,r,dir,i,hold){let g=get(r);if(!rail(r)||![-1,1].includes(dir)||!Number.isInteger(i)||i<=0||i>=g.cuts.length-1)return false;let a=state(sim,r);if(hold)a.holds[dir+':'+i]=true;else delete a.holds[dir+':'+i];return true}
function signals(sim,r,pos,player=null,range=600){if(!rail(r))return [];let g=get(r),out=[];for(let i=1;i<g.cuts.length-1;i++){let p=g.cuts[i];if(Math.abs(p-pos)>range)continue;for(let dir of [1,-1])out.push({...signal(sim,r,dir,i,dir===1?'player':'',player),dir,id:'S'+(dir===1?'+':'-')+i,z:p-pos})}return out}
function schedule(sim,r,dir){let a=state(sim,r),key=String(dir);if(!Number.isFinite(a.dispatch[key])||a.dispatch[key]<=0)a.dispatch[key]=sim.elapsed+interval(r)*.5+(dir===-1?30:0);return a.dispatch[key]}
function dispatched(sim,r,dir){let a=state(sim,r);a.dispatch[String(dir)]+=interval(r)}
function scheduleRows(sim,r,index){let p=r.dist[index],t=sim.elapsed,rows=[];for(let a of sim.vehicles){if(!a.serves||a.done)continue;let d=a.dir*(p-a.pos);if(d<-.8)continue;let eta=d<1&&a.dwell>0?0:Math.ceil((d/Math.max(3,r.limit/3.6*.72)+Math.max(0,a.dwell)+Math.max(0,Math.abs(index-a.stop))*20)/60);rows.push({id:a.id,dir:a.dir,eta,at:d<1&&a.dwell>0,state:a.state})}return rows.sort((a,b)=>a.eta-b.eta).slice(0,8)}
function sanitize(raw,r){let g=get(r),a={switches:{},holds:{},dispatch:{'1':0,'-1':0},serial:0};for(let w of g.switches)if(raw?.switches?.[w.id]==='siding')a.switches[w.id]='siding';for(let i=1;i<g.cuts.length-1;i++)for(let d of [1,-1])if(raw?.holds?.[d+':'+i]===true)a.holds[d+':'+i]=true;for(let d of ['1','-1'])a.dispatch[d]=Math.max(0,finite(raw?.dispatch?.[d],0));return a}
root.BerlinOps074={rail,layout:get,state,occupies,occupancy,signal,ahead,switches,setSwitch,setHold,signals,interval,schedule,dispatched,scheduleRows,sanitize};
})(typeof window!=='undefined'?window:globalThis);
