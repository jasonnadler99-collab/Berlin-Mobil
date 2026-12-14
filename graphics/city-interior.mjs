// Explicitly generic playable interiors, not actual private or station floor plans.
export function interiorPlan(type){
 const room=type==='station'?{width:16,depth:22,height:5,label:'Bahnhofshalle'}:type==='shop'?{width:10,depth:14,height:3.4,label:'Geschäft'}:{width:9,depth:10,height:2.8,label:'Musterwohnung'};
 const rect=(x,z,w,d,height,kind)=>({x,z,w,d,height,kind});
 const objects=type==='station'?[rect(-5,-4,2,1.1,1,'counter'),rect(5,-4,1.5,1.2,1.6,'ticket'),rect(-4,3,2.4,.65,.5,'bench'),rect(4,3,2.4,.65,.5,'bench'),rect(0,7,5,.3,1.1,'rail')]:type==='shop'?[rect(-3,-3,1,6,1.6,'shelf'),rect(3,-3,1,6,1.6,'shelf'),rect(0,-3,1,5,1.3,'shelf'),rect(-3,4,2,1,1,'counter')]:[rect(-2.8,-3,1.4,2,1,'bed'),rect(2.5,-3,2.4,.65,.95,'kitchen'),rect(2.5,2,2,.85,.85,'sofa'),rect(.8,0,1.2,.7,.75,'table'),rect(-3,2,1.2,.55,2,'cabinet')];
 return {...room,type,objects,spawn:{x:0,z:room.depth/2-1.1,y:0,yaw:Math.PI,pitch:0}};
}
export function interiorCan(plan,x,z,r=.25){if(Math.abs(x)>plan.width/2-r||Math.abs(z)>plan.depth/2-r)return false;return !plan.objects.some(o=>Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r);}
