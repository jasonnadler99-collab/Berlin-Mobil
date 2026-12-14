// Frame-rate independent first-person locomotion, metres and seconds.
export function createMotion(){return {vx:0,vz:0,eye:null,distance:0,speed:0}}
export function resetMotion(m){Object.assign(m,createMotion())}
export function movePlayer(m,state,input,dt,move){
 if(!state||!Number.isFinite(dt)||dt<=0)return state;
 dt=Math.min(.1,dt);let f=Math.max(-1,Math.min(1,Number(input.forward)||0)),s=Math.max(-1,Math.min(1,Number(input.side)||0));const norm=Math.max(1,Math.hypot(f,s));f/=norm;s/=norm;
 const limit=input.run?3.2:1.55,yaw=Number(state.yaw)||0,tx=(Math.sin(yaw)*f-Math.cos(yaw)*s)*limit,tz=(Math.cos(yaw)*f+Math.sin(yaw)*s)*limit;
 const count=Math.ceil(dt/(1/60)),step=dt/count;
 for(let i=0;i<count;i++){
  const deltaX=tx-m.vx,deltaZ=tz-m.vz,d=Math.hypot(deltaX,deltaZ),amount=(f||s?8:14)*step,k=d?Math.min(1,amount/d):0;m.vx+=deltaX*k;m.vz+=deltaZ*k;
  const x=state.x,z=state.z,dx=m.vx*step,dz=m.vz*step;move(dx,dz);const ax=state.x-x,az=state.z-z;
  if(Math.abs(ax-dx)>.0001)m.vx=ax/step;if(Math.abs(az-dz)>.0001)m.vz=az/step;m.distance+=Math.hypot(ax,az);
  if(m.eye===null||Math.abs(m.eye-state.y)>.28)m.eye=state.y;else m.eye+=(state.y-m.eye)*(1-Math.exp(-step*17));
 }
 m.speed=Math.hypot(m.vx,m.vz);return state;
}
export function analogStick(x,y){const len=Math.hypot(x,y);if(!Number.isFinite(len)||len<.13)return {side:0,forward:0};const scale=(Math.min(1,len)-.13)/(.87*len);return {side:x*scale,forward:-y*scale}}
