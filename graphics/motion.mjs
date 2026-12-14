import {roadGrip} from './dynamics.mjs';
// Kinematic transport motion. Distances are metres, angles radians and time seconds.
// The geographic path is not a surveyed railhead alignment; never extrapolate past its endpoints.
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const angleDelta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export function approach(n,target,rate,dt){return n+clamp(target-n,-rate*dt,rate*dt)}
export function pointAt(path,d){
 d=clamp(d,0,path.length);let lo=0,hi=path.dist.length-1;
 while(hi-lo>1){const m=(lo+hi)>>1;if(path.dist[m]<=d)lo=m;else hi=m}
 const a=path.points[lo],b=path.points[hi],t=(d-path.dist[lo])/Math.max(1e-8,path.dist[hi]-path.dist[lo]);
 return {x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,y:(a[2]||0)+((b[2]||0)-(a[2]||0))*t};
}
export function chord(path,d,half=1){
 const a=pointAt(path,d-half),b=pointAt(path,d+half);
 return {x:(a.x+b.x)/2,z:(a.z+b.z)/2,y:(a.y+b.y)/2,pitch:-Math.atan2(b.y-a.y,Math.hypot(b.x-a.x,b.z-a.z)),yaw:Math.atan2(b.x-a.x,b.z-a.z),length:Math.hypot(b.x-a.x,b.z-a.z)};
}
// Solve arc span for a fixed physical pivot spacing rather than stretching the wagon in a bend.
// On unusably tight geometry the error is surfaced and the best finite fit is returned.
export function fitChord(path,d,spacing){
 if(!(spacing>0))throw Error('Invalid pivot spacing');
 const max=Math.min(d,path.length-d),min=Math.min(spacing/2,max);
 let low=min,high=Math.min(max,Math.max(min,spacing*.85));
 while(high<max&&chord(path,d,high).length<spacing)high=Math.min(max,high*1.3+.1);
 for(let i=0;i<12;i++){const mid=(low+high)/2;if(chord(path,d,mid).length<spacing)low=mid;else high=mid}
 const span=(low+high)/2,p=chord(path,d,span);
 return {...p,span,error:Math.abs(p.length-spacing)};
}
export function curvature(path,d,half=4){const a=chord(path,d-half,half*.5),b=chord(path,d+half,half*.5);return angleDelta(b.yaw,a.yaw)/(2*half)}
export function curveSpeed(path,d,max=9){let k=0;for(const ahead of [0,5,12,22,35])k=Math.max(k,Math.abs(curvature(path,d+ahead)));return Math.min(max,Math.sqrt(.72/Math.max(.00001,k)))}
export function roadMotion(s,dt,speed){
 // Middle axle is the tractor reference; front wheels steer separately. Rear section follows the hinge.
 const requested=clamp(s.steer||0,-1,1)*(.48/(1+speed*.11));
 s.steerAngle=approach(s.steerAngle||0,requested,1.25,dt);
 const grip=roadGrip(speed,s.steerAngle,s.surface);s.lateral=grip.lateral;const old=s.yaw||0,rate=speed*Math.tan(grip.angle)/5.90;
 const next=clamp(old+rate*dt,-.45,.45),mid=old+angleDelta(next,old)/2,pivot=.3575;
 s.x=clamp(s.x+Math.sin(mid)*speed*dt+pivot*(Math.sin(old)-Math.sin(next)),-3.8,3.8);
 s.z+=Math.cos(mid)*speed*dt+pivot*(Math.cos(old)-Math.cos(next));s.yaw=next;
 const actualRate=angleDelta(next,old)/Math.max(dt,1e-6);s.lateral=actualRate*speed;
 // Trailer yaw from no-slip rear axle approximation. Joint is 2.4075m behind middle axle.
 const a=s.articulation||0,L=3.5825,hinge=2.4075;
 const rearRate=(-speed*Math.sin(a)-hinge*actualRate*Math.cos(a))/L;
 s.articulation=clamp(a+(rearRate-actualRate)*dt,-.65,.65);
 return s;
}
