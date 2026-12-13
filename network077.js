/* Berlin Mobil 0.7.7: simplified operational network and vehicle protection. */
(function core(root){
"use strict";
const key=s=>String(s).trim().toLowerCase().replace(/^berlin\s+/,"").replace(/\s+/g," ");
const rail=t=>["S-Bahn","U-Bahn","Regionalverkehr","Fernverkehr"].includes(t);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const meters=(a,b)=>a&&b?Math.hypot((a[0]-b[0])*67700,(a[1]-b[1])*111200):Infinity;
function section(r,p){let i=0;while(i<r.dist.length-2&&p>=r.dist[i+1])i++;return i}
function point(r,i){return r.geo?.[i]}
function match(a,i,b,j,rev=false){let k=rev?j+1:j,l=rev?j:j+1;return a.type===b.type&&key(a.stops[i])===key(b.stops[k])&&key(a.stops[i+1])===key(b.stops[l])&&meters(point(a,i),point(b,k))<100&&meters(point(a,i+1),point(b,l))<100}
function links(routes,line){let a=routes[line];if(!a)return [];return Object.keys(routes).filter(k=>k!==line&&routes[k].type===a.type&&key(a.stops.at(-1))===key(routes[k].stops[0])&&meters(a.geo?.at(-1),routes[k].geo?.[0])<100)}
function corridor(a,b){let out=[];for(let i=0;i<a.stops.length-1;i++)for(let j=0;j<b.stops.length-1;j++){if(match(a,i,b,j))out.push({i,j,rev:false});else if(match(a,i,b,j,true))out.push({i,j,rev:true})}return out}
function project(a,b,v,segments){if(v.done||!v.serves||!Number.isFinite(v.pos))return null;let j=section(b,v.pos),x=segments.find(x=>x.j===j);if(!x)return null;let f=clamp((v.pos-b.dist[j])/(b.dist[j+1]-b.dist[j]),0,1);if(x.rev)f=1-f;return {...v,pos:a.dist[x.i]+f*(a.dist[x.i+1]-a.dist[x.i]),dir:v.dir*(x.rev?-1:1)}}
function createTech(raw){return {enabled:raw?.enabled===true,elapsed:0,trip:raw?.trip===true,pressure:5}}
function techStep(t,{dt,speed,brake,emergency,limit,nextLimit=Infinity,distance=Infinity,service=.7,grip=1,railVehicle=true}){dt=clamp(Number(dt)||0,0,.1);if(!t.enabled||!railVehicle){t.elapsed=0;return {warning:false,trip:false,brake:false,traction:false}};t.elapsed=speed>.5?t.elapsed+dt:0;if(t.elapsed>=35)t.trip=true;let target=emergency||t.trip?0:5-1.5*clamp(brake/100,0,1);t.pressure+=(target-t.pressure)*Math.min(1,dt/(target<t.pressure?1.8:3));let curve=Math.sqrt((nextLimit/3.6)**2+2*Math.max(.2,service*grip)*Math.max(0,distance-15))*3.6;let allowed=Math.min(limit,curve);return {warning:t.elapsed>=30,trip:t.trip,brake:speed*3.6>allowed+2,traction:t.pressure<3.2,allowed}}
function ack(t){if(!t.trip)t.elapsed=0}
function reset(t,speed){if(speed>.05)return false;t.trip=false;t.elapsed=0;return true}
root.BerlinNetwork077={key,rail,section,links,corridor,project,createTech,techStep,ack,reset};
})(typeof window!=='undefined'?window:globalThis);
