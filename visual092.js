/* Original procedural geometry. Reference-informed approximations, not OEM CAD or TSW assets. */
(function(root){'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* [desk colour, trim, instrument style, display positions, driver x, combined lever x, nose depth, windshield split] */
const cabs={
'sbahn-480':['#8b8064','#ac9b79','analog',[-.38],-.05,.46,.43,2],
'sbahn-481':['#526b80','#8194a3','hybrid',[-.40,.44],-.04,.48,.78,1],
'sbahn-483':['#445964','#83969d','digital',[-.47,0,.49],0,.43,.85,1],
'ubahn-a3':['#857e6b','#b3ac95','analog',[-.43],-.10,.43,.20,2],
'ubahn-gi':['#776d58','#a69b7e','analog',[-.26],-.05,.48,.28,2],
'ubahn-f':['#686c63','#a0a397','analog',[-.42,.37],0,.50,.26,2],
'ubahn-h':['#59696e','#9aa8a6','hybrid',[-.34,.40],0,.47,.62,1],
'ubahn-hk':['#5b6d74','#8d9da2','hybrid',[-.42,.30],-.03,.46,.49,1],
'ubahn-ik':['#435863','#8098a1','digital',[-.40,.36],0,.45,.65,1],
'ubahn-j':['#354a58','#849ca6','digital',[-.48,0,.48],0,.47,.74,1],
'ubahn-jk':['#3e5360','#91a3a8','digital',[-.39,.38],0,.43,.68,1],
'tram-gt6n':['#696e69','#90948b','analog',[.15],.05,-.46,.60,1],
'tram-gt6z':['#626b69','#9ba59c','hybrid',[.12,.54],.05,-.43,.68,1],
'tram-flexity-long':['#485960','#8b9da3','digital',[-.15,.42],.03,-.52,.98,1],
'tram-flexity-short':['#516369','#92a2a3','digital',[-.17,.43],.04,-.48,.91,1],
'db-talent2':['#546771','#8d9da6','digital',[-.44,.40],0,.52,1.58,1],
'odeg-desiro-hc':['#4c646a','#9ba9a4','digital',[-.48,0,.48],0,.53,1.30,1],
'db-regio-dosto':['#68747b','#a1afb1','hybrid',[-.44,.42],0,.50,.56,2],
'ice-3':['#77888f','#b7c1c3','ice',[-.58,0,.58],0,-.56,3.8,1],
'ice-4':['#566873','#a3b2b9','ice',[-.57,0,.57],0,-.55,2.7,1]};
function cabProfile(id){let a=cabs[id];return a?{id,desk:a[0],trim:a[1],kind:a[2],screens:a[3].slice(),driver:a[4],lever:a[5],nose:a[6],split:a[7],reference:['sbahn-480','sbahn-481','sbahn-483','ice-3','ice-4'].includes(id)?'reference-informed':'approximation'}:null}
function cabin(p,id){let a=cabProfile(id);if(!a)return p;let q={...p,layout092:a,panel:a.desk,trim:a.trim,leverX:a.lever,analog076:a.kind==='analog'||a.kind==='hybrid'},controls=p.controls.filter(o=>!['plus','minus','neutral'].includes(o.id)),w=Math.min(p.width*.78,1.85),per=7;
if(a.kind==='ice')controls.push({id:'tractionDown092',label:'Zugkraft reduzieren',short:'ZK -'},{id:'tractionUp092',label:'Zugkraft erhöhen',short:'ZK +'},{id:'brakeUp092',label:'Betriebsbremse verstärken',short:'BR +'},{id:'brakeDown092',label:'Betriebsbremse lösen',short:'BR -'},{id:'neutral',label:'Fahr-/Bremssteller neutral',short:'0'});
else controls.push({id:'minus',label:'Fahr-/Bremssteller zurück',short:'-'},{id:'neutral',label:'Neutral',short:'0'},{id:'plus',label:'Fahr-/Bremssteller vor',short:'+'});
q.controls=controls.map((o,i)=>({...o,x:(i%per/(per-1)-.5)*w,y:p.low+.07+Math.floor(i/per)*.10,z:.08-Math.floor(i/per)*.18}));return q}
function panel(m,p,state,letter,limb){let a=p.layout092;if(!a)return false;let y=p.low,w=p.width,c=state.cab||{},powered=c.display!==false,v=Math.max(0,Number(state.speed075)||0),lever=clamp(Number(state.lever075)||0,-100,100)/100;
m.box(0,y-.16,.02,w*.94,.30,.87,a.desk);m.quad([-w*.46,y-.01,-.55],[w*.46,y-.01,-.55],[w*.46,y+.10,.44],[-w*.46,y+.10,.44],a.desk);m.box(0,y-.035,-.55,w*.94,.10,.08,a.trim);
for(let s of [-1,1]){m.box(s*w*.43,y+.035,-.27,.23,.14,.71,a.trim);m.box(s*w*.43,y-.30,-.37,.21,.45,.64,'#3b4548')}
const count=a.screens.length,sw=count===3?.46:count===2?.52:.55;
for(let i=0;i<count;i++){let x=a.screens[i],yy=y+.45,z=.34;let analog=a.kind==='analog'||a.kind==='hybrid'&&i===0;m.box(x,yy,z,sw+.055,.40,.16,'#222b31');m.box(x,yy,z-.09,sw,.34,.018,powered?'#182d38':'#11191e');
if(!powered)continue;
if(analog){root.BerlinVisual083.gauge(m,x-.095,yy,z-.106,.12,i===0?v/Math.max(1,state.limit075||100):Math.abs(lever),'#f2df9e');root.BerlinVisual083.gauge(m,x+.13,yy-.045,z-.106,.07,Number(state.pressure083??5)/5,'#c9e6d9');letter(m,'KM/H',x-.09,yy-.10,z-.12,.009,'#d7e5df')}
else if(i===Math.floor(count/2)){root.BerlinVisual083.gauge(m,x-.095,yy+.005,z-.106,.118,v/Math.max(1,state.limit075||100),'#dfefdc');letter(m,String(Math.round(v)).padStart(2,'0'),x+.12,yy+.02,z-.12,.024,'#d8ecd9');letter(m,'KM/H',x+.12,yy-.07,z-.12,.009,'#b4cbd0');letter(m,String(Math.round(state.limit075||0)),x+.12,yy-.115,z-.12,.012,'#e6c46b')}
else if(i===0){letter(m,'ZUGKRAFT',x,yy+.115,z-.12,.009,'#c4d2d7');for(let j=0;j<8;j++)m.box(x-.17+j*.049,yy-.035,z-.111,.03,.14,.012,j<Math.round(Math.abs(lever)*8)?lever<0?'#d18470':'#71ba92':'#314650');letter(m,lever<0?'BREMSEN':'FAHREN',x,yy-.125,z-.12,.008,'#d7ddc6')}
else{letter(m,String(state.line075||c.line||'BM').slice(0,7),x,yy+.105,z-.12,.016,'#e9d39b');letter(m,state.doors?'TUER OFFEN':'TUER ZU',x,yy-.005,z-.12,.009,state.doors?'#e7a36f':'#9ed0af');letter(m,state.signal075==='Halt'?'HALT':state.signal075==='Vorsicht'?'VORSICHT':'FAHRT',x,yy-.105,z-.12,.01,state.signal075==='Halt'?'#ff8b79':'#a9d8b8')}
for(let j=0;j<5;j++)m.box(x-sw*.39+j*sw*.195,yy-.187,z-.075,.047,.03,.018,'#74858a')}
for(let o of p.controls){let k=o.id,on=k==='doors'?state.doors:k==='emergency'?state.emergency075:k==='lights'?c.lights!==false:k==='wipers'?c.wipers:k==='display'?powered:k==='cabLight'?c.cabLight:k==='dim084'?c.dim084:k==='vent084'?c.vent084:false,red=k==='emergency';m.box(o.x,o.y,o.z+.04,.185,.092,.08,'#26333a');m.box(o.x,o.y,o.z-.012,.15,.063,.024,red?'#ae4136':on?'#76ae84':'#718189');letter(m,o.short,o.x,o.y,o.z-.031,Math.min(.009,.12/(6*Math.max(1,o.short.length))),'#f1efe4');m.cabPoints075.push({id:k,label:o.label,point:[o.x,o.y,o.z-.035]})}
function handle(x,value,colour){let z=-.43,b=y+.02,t=clamp(value,-1,1)*.16;m.box(x,b-.045,z,.20,.12,.27,'#27353e');limb(m,[x,b,z],[x,b+.20,z+t],.029,.026,'#8e9ba1',8);m.box(x,b+.20,z+t,.16,.075,.09,colour)}
if(a.kind==='ice'){handle(-.55,Math.max(0,lever),'#343b42');handle(.55,Math.max(0,-lever),'#663e39');m.box(-.25,y+.05,-.42,.10,.07,.17,'#243239');m.box(.25,y+.06,-.42,.10,.09,.13,'#68797e')}
else handle(a.lever,lever,'#29343b');
return true}
function noseDepth(id,head){return head?cabProfile(id)?.nose||0:0}
function end(m,p,x,tip,s,w,h,base,depth,lights){let a=cabProfile(p.id);if(!a||depth<=0)return false;let half=w/2,ice=p.id.startsWith('ice-'),scales=ice?[.50,.72,.92,1]:[.86,.94,1],zs=ice?[0,.30,.68,1]:[0,.48,1],rings=scales.map((f,i)=>{let b=base+(ice?.21*(1-zs[i]):.04*(1-zs[i])),top=base+h*(ice?.53+.47*zs[i]:.94+.06*zs[i]),q=half*f;return [[x-q*.89,b,tip-s*depth*zs[i]],[x-q,b+.14,tip-s*depth*zs[i]],[x-q,base+h*.39,tip-s*depth*zs[i]],[x-q*.91,top-.10,tip-s*depth*zs[i]],[x+q*.91,top-.10,tip-s*depth*zs[i]],[x+q,base+h*.39,tip-s*depth*zs[i]],[x+q,b+.14,tip-s*depth*zs[i]],[x+q*.89,b,tip-s*depth*zs[i]]]}),lower=p.id.startsWith('sbahn')?p.band:p.body;
for(let i=0;i<rings.length-1;i++){let A=rings[i],B=rings[i+1];for(let j=0;j<8;j++){let k=(j+1)%8;m.quad(A[j],A[k],B[k],B[j],j===3?'#7b898d':j===1||j===5?lower:p.body)}}
let r=rings[0];m.quad(r[0],r[7],r[6],r[1],lower);m.quad(r[1],r[6],r[5],r[2],lower);
if(ice){let A=rings[1],B=rings[2];m.glassQuad([A[2][0]*.99+x*.01,A[2][1]+.05,A[2][2]+s*.012],[A[5][0]*.99+x*.01,A[5][1]+.05,A[5][2]+s*.012],[B[4][0],B[4][1]-.12,B[4][2]+s*.012],[B[3][0],B[3][1]-.12,B[3][2]+s*.012],'#46616f');m.quad(r[2],r[5],r[4],r[3],p.body)}
else {let z=tip+s*.013,y0=base+h*.43,y1=base+h*.79,ww=half*scales[0]*.86;m.quad(r[2],r[5],r[4],r[3],p.body);if(a.split===2){for(let t of [-1,1])m.glassQuad([x+t*.035,y0,z],[x+t*ww,y0,z],[x+t*ww*.93,y1,z],[x+t*.035,y1,z],'#577787');m.box(x,(y0+y1)/2,z+s*.012,.065,y1-y0,.035,'#353f46')}else m.glassQuad([x-ww,y0,z],[x+ww,y0,z],[x+ww*.93,y1,z],[x-ww*.93,y1,z],'#577787')}
for(let t of [-1,1]){m.box(x+t*half*scales[0]*.64,base+.30,tip+s*.026,.19,.12,.045,lights===false?'#6a7479':s===1?'#fff0c1':'#c44c46')}
if(ice)m.box(x,base+.26,tip+s*.035,.35,.075,.04,p.band);return true}
function formation(type,id,line){if(type==='Fernverkehr')return root.Berlin090.formation(id);if(['Bus','Straßenbahn'].includes(type))return null;let n=type==='S-Bahn'?4:type==='U-Bahn'?(['ubahn-h','ubahn-f','ubahn-j','ubahn-a3'].includes(id)?6:4):4,d=root.Berlin091.dimensions(type,id,line),gap=.38,len=d.length;if(type==='S-Bahn')len=(root.BerlinVisual083?.dimension(id,line)?.formation||36.8)/2-gap/2;return Array.from({length:n},(_,i)=>({offset:-i*(len+gap),len,head:i===0?1:i===n-1?-1:0}))}
function length(a){return a?.length?-a.at(-1).offset+a.at(-1).len:0}
function lowerStation(route,p){if(route.type!=='Fernverkehr')return false;let i=route.stops?.findIndex(x=>String(x).replace(/^Berlin /,'')==='Hauptbahnhof');return i>=0&&Number.isFinite(route.dist[i])&&p>=route.dist[i]-350&&p<=route.dist[i]+180}
function platformLength(type,d){return type==='Fernverkehr'?410:type==='Regionalverkehr'?205:type==='S-Bahn'?160:type==='U-Bahn'?115:Math.min(24,d)}
function station(m,name,type,z,len,quality,letter){if(quality==='Niedrig'||type==='Bus'||type==='Straßenbahn')return;let a=root.BerlinPlaces074?.station(name,type);if(!a)return;let start=z-len*.85,end=z+len*.12,x=-4.15,step=type==='Fernverkehr'?24:16;
for(let t=start+4;t<end-3;t+=step){m.box(x,1.35,t,.09,1.10,.09,'#52636d');m.box(x,1.90,t,1.65,.43,.09,'#203c55');letter(m,a.name.toUpperCase().slice(0,22),x,1.9,t-.055,Math.min(.019,1.4/(6*Math.max(1,a.name.length))),'#f1f0e2');m.box(x-.35,1.22,t+3,.52,.11,1.4,'#75868c');m.box(x-.56,1.48,t+3,.09,.48,1.4,'#526b75')}
for(let t=start;t<end;t+=4){m.box(-1.75,.78,t,.13,.025,.75,'#e6d9b0')}
if(type==='Fernverkehr'&&a.id==='hbf'){for(let t=start;t<end;t+=9){m.box(-5.3,3.0,t,.40,6.0,.40,'#b4b9b8');m.box(7.7,3.0,t,.40,6.0,.40,'#b4b9b8');m.box(1.2,5.90,t,13,.22,.35,'#9aa7ad');m.box(1.2,5.78,t,6,.06,.20,'#e8e4d6')}for(let s of [-1,1])m.box(s*6.4+1.2,5.3,(start+end)/2,.22,.16,end-start,'#c4ced0')}
}
root.Berlin092={cabs,cabProfile,cabin,panel,noseDepth,end,formation,length,lowerStation,platformLength,station};
})(typeof window!=='undefined'?window:globalThis);
