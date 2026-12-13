/* ODbL line centerlines, matched to game stop order. Original data: assets/osm. */
(function(root){
'use strict';
const X=67700,Y=111200,dist=(a,b)=>Math.hypot((a[0]-b[0])*X,(a[1]-b[1])*Y);
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function graph(lines){let nodes=[],edges=[],bins=new Map(),cell=20,key=(x,y)=>x+','+y;
function add(p,endpoint){let x=Math.floor(p[0]*X/cell),y=Math.floor(p[1]*Y/cell),nearest=-1,bd=endpoint?12:.6;
for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let n of bins.get(key(x+i,y+j))||[]){let d=dist(nodes[n],p);if(d<bd){bd=d;nearest=n}}if(nearest>=0)return nearest;let id=nodes.length;nodes.push(p);edges.push([]);let k=key(x,y);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(id);return id}
for(let line of lines){let last=-1;for(let i=0;i<line.length;i++){let p=line[i];if(i){let a=line[i-1],len=dist(a,p),steps=Math.ceil(len/18);for(let k=1;k<steps;k++){let id=add(mix(a,p,k/steps),false);link(last,id);last=id}}let id=add(p,i===0||i===line.length-1);if(last>=0)link(last,id);last=id}}
function link(a,b){if(a===b||a<0||b<0)return;let d=dist(nodes[a],nodes[b]);edges[a].push([b,d]);edges[b].push([a,d])}
return {nodes,edges}}
function nearest(g,p){let id=-1,best=Infinity;g.nodes.forEach((v,i)=>{let d=dist(v,p);if(d<best){best=d;id=i}});return {id,d:best}}
function shortest(g,start,end){if(start<0||end<0||start===end)return null;let n=g.nodes.length,ds=new Float64Array(n).fill(Infinity),prev=new Int32Array(n).fill(-1),q=[[0,start]];ds[start]=0;
while(q.length){q.sort((a,b)=>b[0]-a[0]);let [d,i]=q.pop();if(d!==ds[i])continue;if(i===end){let a=[];while(i>=0){a.push(g.nodes[i]);i=prev[i]}return {points:a.reverse(),meters:d}}for(let [j,w] of g.edges[i])if(d+w<ds[j]){ds[j]=d+w;prev[j]=i;q.push([d+w,j])}}return null}
function fit(route,features,ref){if(!route.geo)return null;let g=graph(features.filter(f=>f.properties.refs?.includes(ref)&&f.geometry.type==='LineString').map(f=>f.geometry.coordinates));if(!g.nodes.length)return null;let snaps=route.geo.map(p=>nearest(g,p)),segments=[],matched=0;
for(let i=0;i<snaps.length-1;i++){let a=snaps[i],b=snaps[i+1],straight=dist(route.geo[i],route.geo[i+1]),expected=route.dist[i+1]-route.dist[i],path=a.d<220&&b.d<220?shortest(g,a.id,b.id):null;
if(path&&path.meters>=Math.max(60,straight*.50)&&path.meters<Math.max(straight*2.7,expected*2.1,350)){segments.push({points:path.points,actual:true});matched++}else segments.push({points:[route.geo[i],route.geo[i+1]],actual:false})}
if(!matched)return null;
// Use consistent station endpoints for adjoining fallback sections; no teleport at boundaries.
for(let i=0;i<segments.length;i++)if(!segments[i].actual){let a=segments[i-1]?.actual?segments[i-1].points.at(-1):route.geo[i],b=segments[i+1]?.actual?segments[i+1].points[0]:route.geo[i+1];segments[i].points=[a,b]}
return {matched,segments:segments.map(a=>{let cum=[0];for(let i=1;i<a.points.length;i++)cum.push(cum.at(-1)+dist(a.points[i-1],a.points[i]));return {...a,cum,length:cum.at(-1)}})}}
function sample(route,p){let a=route.osm073;if(!a)return null;let i=0;while(i<route.dist.length-2&&p>=route.dist[i+1])i++;let z=a.segments[i];if(!z)return null;let d=Math.max(0,Math.min(1,(p-route.dist[i])/(route.dist[i+1]-route.dist[i])))*z.length,j=0;while(j<z.cum.length-2&&d>z.cum[j+1])j++;return mix(z.points[j],z.points[j+1],(d-z.cum[j])/Math.max(.0001,z.cum[j+1]-z.cum[j]))}
function heading(route,p){let a=sample(route,Math.max(0,p-22)),b=sample(route,Math.min(route.dist.at(-1),p+22));return a&&b?Math.atan2((b[0]-a[0])*X,(b[1]-a[1])*Y):0}
function apply(routes,sets){let stats={};for(let [k,r] of Object.entries(routes)){let group={'S-Bahn':'sbahn','U-Bahn':'ubahn','Straßenbahn':'tram'}[r.type],ref=k.split('-')[0];if(!group||!sets[group])continue;let a=fit(r,sets[group].features,ref);if(a){r.osm073=a;r.expanded=true;stats[k]=[a.matched,r.stops.length-1]}}return stats}
root.BerlinGeo073={graph,fit,sample,heading,apply,dist};
})(typeof window!=='undefined'?window:globalThis);
