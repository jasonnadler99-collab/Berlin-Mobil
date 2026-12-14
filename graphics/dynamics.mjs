// Bounded, deterministic game dynamics. Parameters are illustrative, not certified vehicle data.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const DYNAMICS=Object.freeze({
 br481:{mass:57000,frequency:1.55,damping:.78,roll:.024,pitch:.016,adhesion:.20},
 br483:{mass:59000,frequency:1.45,damping:.82,roll:.023,pitch:.015,adhesion:.21},
 h:{mass:30000,frequency:1.65,damping:.80,roll:.021,pitch:.014,adhesion:.20},
 flexity:{mass:8000,frequency:1.8,damping:.82,roll:.030,pitch:.018,adhesion:.19},
 citaro:{mass:13000,frequency:1.25,damping:.80,roll:.045,pitch:.030,adhesion:.67}
});
export const SURFACES=Object.freeze({dry:1,wet:.56,leaves:.27,ice:.15});
export function createSpring(){return {value:0,velocity:0}}
export function spring(s,target,hz,damping,dt,limit){dt=clamp(Number(dt)||0,0,.1);const omega=2*Math.PI*hz,n=Math.max(1,Math.ceil(dt*120)),h=dt/n;for(let i=0;i<n;i++){s.velocity+=(omega*omega*(target-s.value)-2*damping*omega*s.velocity)*h;s.value+=s.velocity*h;if(Math.abs(s.value)>limit){s.value=clamp(s.value,-limit,limit);s.velocity=0}}return s.value}
export function createDynamics(){return {roll:createSpring(),pitch:createSpring(),heave:createSpring(),slack:createSpring(),sway:createSpring(),lean:createSpring()}}
export function adhesion(type,surface='dry',requested=0,lateral=0,sanding=false){const p=DYNAMICS[type],base=p.adhesion*(SURFACES[surface]??1),mu=Math.min(p.adhesion,base+(sanding&&type!=='citaro'?.045:0)),available=mu*9.81,limit=Math.sqrt(Math.max(0,available*available-lateral*lateral));const actual=clamp(requested,-limit,limit);return {actual,limit,slip:Math.abs(requested)>limit+1e-5?clamp((requested-actual)/Math.max(.05,Math.abs(requested)),-.8,.8):0,mu}}
export function trackBank(k,speedDesign=9){return clamp(-Math.atan2(speedDesign*speedDesign*k,9.81),-.09,.09)}
export function bodyDynamics(d,type,{accel=0,lateral=0,bank=0,distance=0,speed=0,dt=0}={}){const p=DYNAMICS[type],unbalanced=lateral+9.81*Math.sin(bank);return {roll:bank+spring(d.roll,clamp(unbalanced*p.roll,-.10,.10),p.frequency,p.damping,dt,.12),pitch:spring(d.pitch,clamp(-accel*p.pitch,-.06,.06),p.frequency,p.damping,dt,.07),heave:spring(d.heave,Math.min(1,speed/8)*(.012*Math.sin(distance*1.6)+.006*Math.sin(distance*4.2)),p.frequency,p.damping,dt,.045),sway:spring(d.sway,clamp(-unbalanced*.035,-.09,.09),1.25,.85,dt,.12),lean:spring(d.lean,clamp(-accel*.06,-.12,.12),1.3,.85,dt,.14)}}
export function coupling(d,type,accel,following,dt){const mass=DYNAMICS[type].mass*Math.max(1,following),stiffness=mass*75,damping=mass*12,force=mass*accel;const offset=spring(d.slack,clamp(force/stiffness,-.045,.045),1.38,.86,dt,.045);return {offset,force:stiffness*offset+damping*d.slack.velocity}}
export function roadGrip(speed,angle,surface){const max=DYNAMICS.citaro.adhesion*(SURFACES[surface]??1)*9.81*.8,requested=speed*speed*Math.tan(angle)/5.9;return {lateral:clamp(requested,-max,max),angle:speed>.1?Math.atan(clamp(requested,-max,max)*5.9/(speed*speed)):angle}}
export function gapPassable(angle,span,width,step,overlap){return Number.isFinite(angle)&&Math.abs(angle)<.8&&span>=.12&&width>=.38&&Math.abs(step)<=.20&&overlap>=.36}
