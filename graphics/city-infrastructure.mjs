// Estimated elevations and traffic logic for mapped infrastructure, not surveyed operating data.
export function elevation(tags={}){
 const layer=Math.max(-3,Math.min(3,Number(tags.layer)||0));
 const tunnel=(!!tags.tunnel&&tags.tunnel!=='no'&&tags.tunnel!=='building_passage')||tags.location==='underground';
 const bridge=!!tags.bridge&&tags.bridge!=='no';
 // OSM layer specifies stacking order, not absolute height or even a bridge.
 const height=tunnel?-5*Math.max(1,Math.abs(Math.min(0,layer))):bridge?5:0;
 return {level:layer||(tunnel?-1:bridge?1:0),height,tunnel,bridge};
}
export function signalPhase(clock,axis,offset=0){
 const t=((clock+offset)%40+40)%40,phase=axis===1?(t+20)%40:t;return phase<15?'green':phase<18?'amber':'red';
}
export const axisFor=(a,b)=>Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1])?0:1;
const key=(p,level=0)=>Math.round(p[0]*2)+':'+Math.round(p[1]*2)+':'+level;
// Relative bridge approaches inferred from connected OSM road nodes; not terrain survey.
// Heights taper along connected surface roads only, never across geometric crossings.
export function roadGradeProfiles(ways,grade=.08){
 const nodes=new Map(),profiles=new Map(),queue=[];
 const node=p=>{const k=p[0].toFixed(5)+':'+p[1].toFixed(5);if(!nodes.has(k))nodes.set(k,{h:0,edges:[]});return nodes.get(k)};
 for(const w of ways){const e=elevation(w.tags);if(e.tunnel||w.points.length<2)continue;const vertices=w.points.map(node);profiles.set(w.id,{vertices,bridge:e.bridge});for(let i=1;i<vertices.length;i++){const len=Math.hypot(w.points[i][0]-w.points[i-1][0],w.points[i][1]-w.points[i-1][1]);if(len<.001)continue;vertices[i-1].edges.push([vertices[i],len]);vertices[i].edges.push([vertices[i-1],len]);}if(e.bridge)for(const v of vertices){v.h=Math.max(v.h,e.height);queue.push(v);}}
 for(let i=0;i<queue.length;i++){const v=queue[i];for(const [n,len] of v.edges){const h=Math.max(0,v.h-grade*len);if(h>n.h+.001){n.h=h;queue.push(n)}}}
 return new Map([...profiles].map(([id,{vertices}])=>[id,vertices.map(v=>v.h)]));
}
export function gradeHeight(a,b,t){return a+(b-a)*Math.max(0,Math.min(1,t));}

export function roadNetwork(roads,signals){
 const outgoing=new Map(),byId=new Map(),signalIndex=new Map();
 for(const s of signals)signalIndex.set(key([s.x,s.z]),s);
 const add=(a,b,lane,reverse=false)=>{const yA=reverse?lane.yB:lane.yA,yB=reverse?lane.yA:lane.yB,graded=Number.isFinite(yA)&&Number.isFinite(yB),startKey=graded?key(a,'h'+Math.round(yA*10)):key(a,lane.level||0),endKey=graded?key(b,'h'+Math.round(yB*10)):key(b,lane.level||0);const e={id:byId.size,a,b,len:lane.len,width:lane.width,limit:lane.limit,level:lane.level||0,y:lane.y||0,yA,yB,startKey,endKey,cycle:lane.cycle,axis:axisFor(a,b),signal:(!graded||Math.abs(yB)<.1)?signalIndex.get(key(b,lane.level||0))||null:null};byId.set(e.id,e);const k=startKey;if(!outgoing.has(k))outgoing.set(k,[]);outgoing.get(k).push(e);};
 for(const lane of roads){if(lane.oneway!=='-1')add(lane.a,lane.b,lane);if(!['yes','1','true','-1'].includes(lane.oneway))add(lane.b,lane.a,lane,true);else if(lane.oneway==='-1')add(lane.b,lane.a,lane,true);}
 return {edges:[...byId.values()],next(e,seed=0){const items=(outgoing.get(e.endKey)||[]).filter(n=>n.cycle===e.cycle&&n.endKey!==e.startKey);return items.length?items[Math.abs(seed)%items.length]:null;}};
}
export function advanceTraffic(agent,network,dt,clock,leaderGap=Infinity){
 const e=agent.edge,remaining=e.len-agent.distance,red=e.signal&&signalPhase(clock,e.axis,e.signal.offset)!=='green';
 const next=network.next(e,agent.seed),stop=red||!next;
 const target=Math.min(e.limit,agent.cycle?4:9,Math.sqrt(Math.max(0,2*2.7*(Math.min(leaderGap-4,stop?remaining-2:Infinity)))));
 agent.speed=Math.max(0,agent.speed+Math.max(-3.5*dt,Math.min(1.7*dt,target-agent.speed)));
 agent.distance=Math.min(stop?Math.max(agent.distance,e.len-2):e.len,agent.distance+agent.speed*dt);
 if(agent.distance>=e.len-.001&&next&&!red){agent.edge=next;agent.distance=0;agent.seed=(agent.seed+1)%997;}
 return agent;
}
export function stationType(tags={}){return tags.railway==='platform'||tags.public_transport==='platform'?'platform':tags.railway==='station'||tags.railway==='halt'||tags.public_transport==='station'?'station':null}
export function nearEntrance(entries,x,z,max=5){let best=null,min=max;for(const e of entries){const d=Math.hypot(e.x-x,e.z-z);if(d<min){min=d;best=e}}return best;}
