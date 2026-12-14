import {approach,curveSpeed,curvature} from './motion.mjs';
import {adhesion} from './dynamics.mjs';
// Simulation envelope, not official speed limits or operating instructions.
export function manualStep(v,dt,{path,type,profile,end,leadLimit,lever,parking,emergency,surface}){
 const limit=Math.max(v.position,Math.min(end,leadLimit??end));
 const max=Math.min(profile.max/3.6,curveSpeed(path,v.position+profile.length/2,profile.max/3.6)),safe=Math.min(max,Math.sqrt(Math.max(0,2*.50*(limit-v.position))));
 const intervention=v.speed>safe+.15,brake=parking||emergency||intervention;
 const requested=brake?-profile.brake*(emergency?1.5:1):lever<0?lever*profile.brake:lever*profile.accel*(1-.45*v.speed/(profile.max/3.6))-.045-.0018*v.speed*v.speed;
 const old=v.speed,accel=approach(v.accel||0,adhesion(type,surface,requested,old*old*curvature(path,v.position)).actual,1.55,dt);
 let speed=Math.max(0,Math.min(profile.max/3.6,old+accel*dt)),position=Math.min(limit,v.position+(old+speed)*.5*dt);
 if(position>=limit||parking&&old<.035){speed=0;if(parking&&old<.035)position=v.position;}
 return {position,speed,accel:speed===0&&requested<0?0:accel,safe,intervention};
}
export function lineGeo(path,x,z){return [path.origin[0]+x/67700,path.origin[1]+z/111200]}
export function lineProject(path,p){return [(p[0]-path.origin[0])*67700,(p[1]-path.origin[1])*111200]}
