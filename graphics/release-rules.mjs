import {STOPS,locked,parking,setLever,releaseDoors,requestDoor,centralClose,safeSide,steer} from './operation.mjs?v=5';
// Training service only. Never labels the synthetic corridor as an actual BVG line.
export function createAutoService(s){return {target:s.atStop?s.stop:Math.min(STOPS.length-1,STOPS.findIndex(x=>x.z>s.z)),phase:s.atStop?'arrive':'drive',since:s.time,done:false}}
export function advanceAutoService(s,a){
 if(a.done)return;
 steer(s,0);
 const last=STOPS.length-1;
 if(a.phase==='arrive'){
  if(!s.atStop||s.stop!==a.target){a.phase='drive';return}
  if(!releaseDoors(s,safeSide(s)))return;
  for(const d of s.doors)if(d.side===s.release)requestDoor(s,d.id);
  a.phase='dwell';a.since=s.time;s.notice='KI · Fahrgastwechsel';return;
 }
 if(a.phase==='dwell'){
  const pending=s.passengers.some(p=>p.state==='boarding'||p.state==='alighting'||p.state==='waiting'&&p.origin===s.stop||['standing','seated'].includes(p.state)&&p.destination===s.stop);
  if(s.time-a.since<9||pending&&s.time-a.since<30)return;
  centralClose(s);a.phase='close';return;
 }
 if(a.phase==='close'){
  if(!locked(s))return;
  if(a.target===last){parking(s,true);setLever(s,0);a.done=true;a.phase='done';s.notice='KI · Endstelle erreicht';return}
  a.target++;parking(s,false);a.phase='drive';return;
 }
 const remaining=STOPS[a.target].z-s.z;
 if(s.atStop&&s.stop===a.target&&remaining<3.9){setLever(s,0);parking(s,true);a.phase='arrive';return}
 if(s.parking&&!parking(s,false))return;
 // A conservative braking envelope with a slow final approach.
 const target=Math.min(8.5,Math.sqrt(Math.max(0,2*.52*(remaining-1.6))));
 if(remaining<1.6||s.speed>target+.25)setLever(s,-Math.min(1,.28+(s.speed-target)*.8));
 else if(s.speed<target-.20)setLever(s,Math.min(.78,.28+(target-s.speed)*.28));
 else setLever(s,0);
 s.notice='KI · Nächster Halt: '+STOPS[a.target].name;
}
export function createMission(){return {served:[],completed:false,elapsed:0}}
export function advanceMission(m,s){if(m.completed)return false;m.elapsed=s.time;if(s.atStop&&s.doors.some(d=>d.state==='open')&&!m.served.includes(s.stop)){if(s.stop===m.served.length)m.served.push(s.stop)}if(m.served.length===STOPS.length&&s.atStop&&s.stop===STOPS.length-1&&locked(s)&&s.parking){m.completed=true;return true}return false}
