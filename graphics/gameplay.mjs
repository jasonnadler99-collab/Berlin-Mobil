// Shared deterministic gameplay rules. All schedules and duty assignments are simulation data.
export function planTrip(graph,from,to){if(!graph[from]||!graph[to])return null;const q=[{node:from,legs:[],cost:0}],best=new Map();while(q.length){q.sort((a,b)=>a.cost-b.cost);const n=q.shift(),last=n.legs.at(-1)?.line||'',key=n.node+'|'+last;if(best.has(key)&&best.get(key)<=n.cost)continue;best.set(key,n.cost);if(n.node===to)return n;for(const e of graph[n.node]){const cost=n.cost+e.seconds+(last&&last!==e.line?90:0);q.push({node:e.to,cost,legs:[...n.legs,{from:n.node,...e}]})}}return null}
export const TRAINING_GRAPH=Object.freeze({Startbahnhof:[{to:'Stadtpark',line:'Training',seconds:50}],Stadtpark:[{to:'Umsteigepunkt',line:'Training',seconds:50}],Umsteigepunkt:[{to:'Endstelle',line:'Training',seconds:50},{to:'Anschluss',line:'Anschluss',seconds:120}],Endstelle:[],Anschluss:[]});
export function createDuty(type,profession){return {type,profession,active:false,started:0,ends:0,completed:0,lastStop:-1,relief:false}}
export function dutyAction(d,s,action){if(action==='start'){if(d.active||s.speed>.035||!s.atStop)return false;Object.assign(d,{active:true,started:s.time,ends:s.time+1800,completed:0,lastStop:-1,relief:false});return true}if(action==='end'){if(!d.active||s.speed>.035||!s.atStop||!s.parking||s.release!==0)return false;d.active=false;d.relief=true;return true}return false}
export function updateDuty(d,s){if(d.active&&s.atStop&&s.release&&s.stop!==d.lastStop){d.lastStop=s.stop;d.completed++}return d}
export function crossingAllowed(s,d){return !!d&&s.atStop&&s.speed<=.035&&d.progress>=.98&&s.release===d.side&&['open','opening'].includes(d.state)}
export function trainingSchedule(length,start,end){const out=[];for(let p=start+Math.max(180,length+65),i=1;p<end-40;p+=Math.max(300,length+120),i++)out.push({position:p,name:'Betriebshalt '+i,dwell:14,arrival:i*65});out.push({position:end,name:'Abschnittsende',dwell:20,arrival:(out.length+1)*65});return out}
export function blockAspect(position,leader,length){return leader!=null&&leader-position<length+90?'halt':'fahrt'}
export function canSwitchRoute(stopped,route,requested){return stopped&&route===requested}

// Optional generic training supervision, not a reconstruction of actual train protection equipment.
export function supervision(s,enabled,redAt){if(!enabled||!s.profile.rail||!Number.isFinite(redAt))return false;const remaining=redAt-s.z,required=s.speed*s.speed/(2*Math.max(.2,s.profile.brake*.8))+s.speed*.35+2;return remaining>=0&&remaining<=required&&s.speed>.035}

// Fixed simulation block markers; distances are anchored to the route, not the train.
// These are provisional game positions, not surveyed signal locations.
export function fixedSignalPositions(routeLength,spacing=300){
 if(!Number.isFinite(routeLength)||routeLength<=0||!Number.isFinite(spacing)||spacing<=0)return [];
 const end=Math.max(0,routeLength-3),out=[];
 for(let d=spacing;d<end-20;d+=spacing)out.push(d);
 out.push(end);return out;
}
export function fixedSignalAspect(at,next,leader,length){
 if(next==null)return 'halt';
 return Number.isFinite(leader)&&leader+length/2>=at&&leader-length/2<next?'halt':'fahrt';
}
