/* Berlin Mobil 0.9.4. Independent metallic/roughness materials and local scenery geometry.
   Values are artistic approximations; no measured Berlin terrain or OEM model data. */
(function(root){'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const materials=Object.freeze({
 matte:{id:0,roughness:.72,metalness:0},asphalt:{id:1,roughness:.89,metalness:0},
 brick:{id:2,roughness:.94,metalness:0},concrete:{id:3,roughness:.86,metalness:0},
 steel:{id:4,roughness:.36,metalness:.78},glass:{id:5,roughness:.16,metalness:0},
 paint:{id:6,roughness:.29,metalness:.08},ballast:{id:7,roughness:.97,metalness:0},
 foliage:{id:8,roughness:.91,metalness:0},rubber:{id:9,roughness:.92,metalness:0},
 emission:{id:10,roughness:.65,metalness:0}
});
function material(id){return Object.values(materials).find(m=>m.id===id)||materials.matte}
function hash(n){let a=Math.sin(n*127.1+311.7)*43758.5453;return a-Math.floor(a)}
function groundHeight(x,z,seed=0){let a=Math.abs(x),f=clamp((a-10)/20,0,1);return -.047+f*(.14+.15*Math.sin(z*.067+seed)+.09*Math.sin(x*.31+z*.035))}
function terrain(m,pos,range,rear,quality){if(quality==='Niedrig')return 0;let step=quality==='Hoch'?8:12,lim=Math.min(range,quality==='Hoch'?200:136),back=Math.min(rear,96),seed=Math.floor(pos/600)*.73,n=0,old=m.mat;m.mat=8;for(let s of [-1,1])for(let x=10;x<66;x+=step)for(let k=Math.floor((pos-back)/step);k<Math.ceil((pos+lim)/step);k++){let z=k*step-pos,x2=Math.min(70,x+step),z2=z+step,p=(a,b)=>[s*a,groundHeight(s*a,b+pos,seed),b],c=['#687952','#73805c','#66744e','#778465','#6d7e58'][Math.floor(hash(k*37+x*13+s)*5)];m.quad(p(x,z),p(x2,z),p(x2,z2),p(x,z2),c);n++}m.mat=old;return n}
function ballast(m,x,start,end,quality){let old=m.mat;m.mat=7;let step=quality==='Niedrig'?8:4;for(let z=start;z<end;z+=step){let q=Math.min(z+step,end);m.quad([x-1.42,.105,z],[x+1.42,.105,z],[x+1.42,.105,q],[x-1.42,.105,q],'#81796e');for(let s of [-1,1])m.quad([x+s*1.42,.105,z],[x+s*2.00,-.035,z],[x+s*2.00,-.035,q],[x+s*1.42,.105,q],'#777266')}m.mat=old}
function railFasteners(m,x,z,quality){if(quality==='Niedrig'||Math.abs(z)>75)return;let old=m.mat;m.mat=4;for(let s of [-1,1]){m.box(x+s*.74,.185,z,.29,.035,.23,'#515a59');for(let d of [-1,1])m.box(x+s*.74+d*.10,.213,z,.065,.044,.085,'#655f56')}m.mat=old}
function plants(m,x,z,n,quality){if(quality==='Niedrig'||Math.hypot(x,z)>82)return;let old=m.mat;m.mat=8;let count=quality==='Hoch'?16:7;for(let i=0;i<count;i++){let t=hash(n*13+i*11)*6.283,r=.6+hash(n*17+i*3)*2.1,a=x+Math.sin(t)*r,b=z+Math.cos(t)*r,h=.17+hash(n+i*17)*.43,c=['#51693d','#687e49','#778a57'][i%3];for(let j of [-1,1])m.tri([a+j*.09,.015,b-.05],[a-j*.04,.015,b+.055],[a+j*.14,h,b+.10],c)}m.mat=old}
function platformSurface(m,x,z,len,quality){if(quality==='Niedrig')return;let begin=z-len*.86,end=z+len*.14,old=m.mat;m.mat=3;for(let t=Math.max(begin,-85);t<Math.min(end,150);t+=1.2){let q=Math.min(t+.018,end);m.quad([x-1.4,.781,t],[x+.95,.781,t],[x+.95,.781,q],[x-1.4,.781,q],'#747d7d')}m.mat=0;for(let t=Math.max(begin,-85);t<Math.min(end,150);t+=.42)m.box(x+1.12,.796,t,.14,.012,.22,'#d7c58c');m.mat=old}
function bogie(m,x,z,w,detail){if(!detail)return;let old=m.mat;m.mat=4;for(let s of [-1,1]){let xx=x+s*w*.33;m.box(xx,.55,z,.15,.25,1.64,'#3f494b');m.box(xx,.70,z,.20,.12,.87,'#596467');for(let d of [-1,1]){m.box(xx,.69,z+d*.58,.22,.21,.23,'#545d60');for(let i=0;i<4;i++)m.box(xx,.64+i*.045,z+d*.58,.25,.018,.25,'#9b9d91')}}m.mat=old}
root.Berlin094={materials,material,groundHeight,terrain,ballast,railFasteners,plants,platformSurface,bogie};
})(typeof window!=='undefined'?window:globalThis);
