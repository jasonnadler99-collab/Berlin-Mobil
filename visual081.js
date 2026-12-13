(function core(root){
"use strict";
const profiles={
"sbahn-483":[.15,3,"#e4b83a","#9f3036","#343f46","#586c63"],"sbahn-480":[.07,3,"#e2b341","#a63037","#6f715b","#51645b"],"sbahn-481":[.20,3,"#e7bc49","#b63738","#425b65","#556e70"],
"ubahn-ik":[.15,3,"#ebbc36","#d6a52b","#4b5255","#63727f"],"ubahn-a3":[.04,3,"#e7b73c","#cf9e2d","#716c5c","#71584c"],"ubahn-f":[.05,3,"#e6b936","#bca52e","#65635b","#6c6260"],"ubahn-h":[.13,3,"#e9b936","#bd982a","#59616b","#566b78"],
"tram-flexity-long":[.22,4,"#e8bc31","#3d4850","#454d53","#546276"],"tram-gt6n":[.10,3,"#e6ba35","#565b59","#74736b","#576a79"],
"bus-bvg-solo":[.12,3,"#e8bb39","#41474a","#394348","#506878"],"bus-bvg-double-deck":[.08,3,"#e8bb39","#464b4f","#5e6462","#516875"],"bus-heritage-double-deck":[.05,2,"#d4b562","#665b4b","#827661","#79665c"],
"db-talent2":[.24,2,"#b83236","#a7a9a7","#56636b","#58647c"],"ice-3":[.34,2,"#e8e7e1","#b02e35","#5e6770","#5a697d"]};
Object.assign(profiles,{"ubahn-gi":[0.08,3,"#e8b83a","#ca9e36","#736d58","#756b61"],"ubahn-hk":[0.12,3,"#e7b733","#d6a52b","#55636a","#627582"],"ubahn-j":[0.18,3,"#edbd37","#d5a92c","#394a56","#697c89"],"ubahn-jk":[0.16,3,"#edbd37","#d5a92c","#394a56","#697c89"],"tram-gt6z":[0.11,3,"#e6ba35","#565b59","#74736b","#576a79"],"tram-flexity-short":[0.22,3,"#e8bc31","#3d4850","#47565c","#546276"],"bus-bvg-articulated":[0.12,4,"#e8bb39","#41474a","#4d565b","#506878"],"bus-bvg-electric":[0.15,3,"#e8bb39","#41474a","#465860","#506878"],"bus-bvg-electric-articulated":[0.15,4,"#e8bb39","#41474a","#48565d","#506878"],"odeg-desiro-hc":[0.22,2,"#f1d34c","#6b9b68","#4f5f66","#657b6a"],"db-regio-dosto":[0.09,2,"#b83236","#a7a9a7","#5f686a","#58647c"],"ice-4":[0.3,2,"#e8e7e1","#b02e35","#54646c","#5a697d"]});
const defaults={'S-Bahn':'sbahn-483','U-Bahn':'ubahn-ik','Straßenbahn':'tram-flexity-long',Bus:'bus-bvg-solo',Regionalverkehr:'db-talent2',Fernverkehr:'ice-3'};
function profile(type,id){let key=profiles[id]?id:defaults[type]||defaults['S-Bahn'],p=profiles[key];return {id:key,nose:p[0],doors:p[1],body:p[2],band:p[3],panel:p[4],seat:p[5],double:key.includes('double-deck')||['db-regio-dosto','odeg-desiro-hc'].includes(key),long:key==='tram-flexity-long'}}
function leaf(m,x,y,z,w,h,d,c,mat=0){let a=m.mat;m.mat=mat;m.box(x,y,z,w,h,d,c);m.mat=a}
function model(m,type,id,x,z,w,len,h,doors,cab={},detail=true){
let p=profile(type,id),base=.55,top=base+h,wa=w*.5,amount=Math.max(0,Math.min(1,Number(cab.doorAmount075??(doors?1:0))||0)),sideOpen=cab.doorSide079==='rechts'?1:-1,low=base+h*.39,high=base+h*.79,front=z,back=z-len,trim='#3d464a';
let roof=[[-wa*.92,top-.12],[-wa*.76,top+.035],[wa*.76,top+.035],[wa*.92,top-.12]];
for(let j=0;j<roof.length-1;j++){let a=roof[j],b=roof[j+1];m.quad([x+a[0],a[1],front-.25],[x+b[0],b[1],front-.25],[x+b[0],b[1],back+.25],[x+a[0],a[1],back+.25],'#707b80')}
leaf(m,x,base+.04,z-len/2,w*.94,.18,len-.4,p.band);leaf(m,x,base-.17,z-len/2,w*.78,.26,len-.8,trim,4);
const bays=Math.max(p.doors*2+1,Math.round(len/2.5)),step=len/bays;
for(let side of [-1,1]){let xx=x+side*wa;
for(let i=0;i<bays;i++){let zz=z-(i+.5)*step,isDoor=i%2===1&&i<=p.doors*2-1,open=isDoor&&side===sideOpen?amount:0,leafWidth=step*.5*(1-open);leaf(m,xx,(high+top)/2,zz,.07,top-high,step-.015,p.body);
if(isDoor){let doorH=high-base;for(let d of [-1,1])if(leafWidth>.02){let dz=zz+d*(step*.5-leafWidth*.5);leaf(m,xx,(base+low)/2,dz,.085,low-base,leafWidth-.008,p.body);m.glassQuad([xx,low,dz-leafWidth*.45],[xx,low,dz+leafWidth*.45],[xx,high-.09,dz+leafWidth*.45],[xx,high-.09,dz-leafWidth*.45],'#829fae');leaf(m,xx,high-.035,dz,.09,.07,leafWidth,trim,4)}if(detail){leaf(m,xx+side*.025,base+h*.26,zz-step*.43,.035,.075,.09,'#cfd7ce',4);leaf(m,x+side*wa*.76,base-.025,zz,w*.23,.09,step-.08,'#7c8484',4)}}else{leaf(m,xx,(base+low)/2,zz,.07,low-base,step-.015,p.body);m.glassQuad([xx,low+.025,zz-step*.43],[xx,low+.025,zz+step*.43],[xx,high-.055,zz+step*.43],[xx,high-.055,zz-step*.43],'#87a6b0');if(detail){leaf(m,x+side*wa*.64,base+.49,zz,.53,.12,.58,p.seat);leaf(m,x+side*wa*.64,base+.81,zz-.24,.53,.59,.12,p.seat);leaf(m,x+side*wa*.43,base+1.15,zz,.04,1.8,.04,'#b7b9b3',4)}}
leaf(m,xx,(low+high)/2,zz+step*.49,.085,high-low,.075,trim,4)}
for(let zz of [z-1.6,z-len+1.6]){leaf(m,x+side*w*.28,.43,zz,.42,.3,1.25,trim,4);m.wheel(x+side*w*.38,.44,zz,.42,.26,'#24292c');if(type!=='Bus')m.wheel(x+side*w*.38,.44,zz-.75,.42,.26,'#343c40')}
}
for(let s of [1,-1]){let zz=s===1?front:back,bevel=Math.min(w*p.nose,.55),inset=wa*(1-p.nose*.7),zf=zz-s*bevel;
leaf(m,x,(base+low)/2,zf,w-2*bevel*.35,low-base,.10,p.body);leaf(m,x,(high+top)/2,zf,w-2*bevel*.35,top-high,.10,p.body);
m.glassQuad([x-inset,low,zf],[x+inset,low,zf],[x+inset*.91,high,zf-s*.18],[x-inset*.91,high,zf-s*.18],'#7596a6');
for(let d of [-1,1]){let xx=x+d*inset; m.quad([xx,base,zf],[x+d*wa,base,zz-s*.55],[x+d*wa,top-.12,zz-s*.55],[xx,top-.12,zf],p.body);leaf(m,x+d*wa*.63,base+.27,zf+s*.064,.24,.14,.08,s===1?(cab.lights===false?'#6a7479':'#fff2c7'):'#b33b39',4)}
leaf(m,x,base-.05,zf+s*.16,.28,.18,.36,trim,4);leaf(m,x,high+.11,zf+s*.06,w*.52,.17,.08,'#222b31');}
if(detail){leaf(m,x,base+.08,z-len/2,w*.86,.10,len-.55,'#737d80');if(m.quality083==='Hoch'){for(let zz=z-3;zz>back+2;zz-=4){for(let side of [-1,1]){leaf(m,x+side*wa*.72,base+.34,zz,.42,.12,.46,'#596970');leaf(m,x+side*wa*.62,base+1.25,zz,.045,.58,.045,'#bac2c2')}}}for(let zz=z-3;zz>back+2;zz-=3){leaf(m,x,top+.07,zz,w*.49,.12,1.15,'#737c80',4);for(let n=0;n<5;n++)leaf(m,x,top+.145,zz-.44+n*.22,w*.43,.015,.045,'#343d40',4)}if(p.double){leaf(m,x,base+h*.51,z-len/2,w*.91,.10,len-.6,'#858d90');for(let s of [-1,1])for(let i=0;i<bays;i++){let zz=z-(i+.5)*step;leaf(m,x+s*wa,base+h*.87,zz,.08,h*.12,step*.83,'#678490',5)}}}
root.Berlin086?.details(m,{...p,side:sideOpen},x,z,w,len,h,base,amount,m.quality083);return p;
}
function weather(m,kind,p,clock,quality){if(kind!=='Regen'&&kind!=='Schnee')return 0;let count=quality==='Hoch'?100:quality==='Mittel'?55:24,rand=i=>{let x=Math.sin(i*12.9898)*43758.5453;return x-Math.floor(x)};for(let i=0;i<count;i++){let x=(rand(i+9)-.5)*36,z=3+rand(i+17)*75,y=((rand(i+57)*10-clock* (kind==='Regen'?90:18))%10+10)%10+.1;let d=kind==='Regen'?.42:.065;m.quad([x,y,z],[x+.035,y,z],[x+.035+d*.16,y+d,z],[x+d*.16,y+d,z],kind==='Regen'?'#afc4ce':'#f0f3f5')}return count}
function grass(m,p,range,quality){let n=quality==='Hoch'?72:quality==='Mittel'?32:0;for(let i=0;i<n;i++){let z=Math.floor(p/8)*8-p+((i*37)%Math.min(120,range)),x=(i%2?1:-1)*(8+(i*13%9)*.35),h=.14+(i*17%7)*.047;for(let a of [-.12,.08])m.tri([x+a,.025,z],[x+a+.10,.025,z+.06],[x+a+.04,h,z-.04],i%3?'#677c4b':'#8c925a')}return n}
root.Berlin081={profile,profiles,model,weather,grass};
})(typeof window!=='undefined'?window:globalThis);
