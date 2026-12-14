import * as THREE from 'three';
import {rigNPC} from './npc-rig.js?v=4';
import {MOBILITY_AIDS,createMobilityAid} from './npc-aids.js?v=3';
import {NPC_ITEMS,NPC_SEASONS,addNPCItem} from './npc-accessories.js?v=1';
import {batchNPC} from './npc-batch.js?v=1';
import {JOBS} from './world-rules.mjs?v=2';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
// Independent procedural character meshes. No externally licensed meshes or real-person likenesses.
export const NPC_OPTIONS=Object.freeze({
 age:['child','teen','adult','senior'],build:['slim','regular','broad'],skin:['fair','light','olive','tan','brown','deep'],
 hair:['short','waves','long','bun','buzz','bald','curly','parted'],hairColor:['dark','brown','blond','red','grey'],
 top:['jacket','hoodie','shirt','sweater','coat','cardigan'],topColor:['navy','olive','sand','black','red','blue','grey'],
 trousers:['jeans','chinos','cargo','joggers'],shoes:['sneakers','boots','loafers'],bag:['none','backpack','handbag'],glasses:['none','round','square'],beard:['none','stubble','short'],expression:['neutral','smile','tired'],aid:MOBILITY_AIDS,season:NPC_SEASONS,item:NPC_ITEMS,profession:Object.keys(JOBS)
});
const skinColors={fair:0xe9b99c,light:0xd9a181,olive:0xbb8b66,tan:0xa87851,brown:0x855536,deep:0x593a2c};
const hairColors={dark:0x241d19,brown:0x58402c,blond:0xb79a64,red:0x8e482c,grey:0xa8a7a3};
const clothColors={navy:0x344c65,olive:0x5d6651,sand:0xb1a28a,black:0x292d30,red:0x883d42,blue:0x527b9a,grey:0x858889};
export const NPC_PRESETS=Object.freeze([
 {id:'child',name:'Kind · Schulweg',age:'child',height:1.24,build:'regular',skin:'light',hair:'short',hairColor:'brown',top:'hoodie',topColor:'blue',trousers:'jeans',shoes:'sneakers',bag:'backpack',glasses:'none',beard:'none',face:0},
 {id:'teen',name:'Jugendliche Person',age:'teen',height:1.64,build:'slim',skin:'olive',hair:'waves',hairColor:'dark',top:'hoodie',topColor:'grey',trousers:'cargo',shoes:'sneakers',bag:'backpack',glasses:'none',beard:'none',face:1},
 {id:'commuter',name:'Erwachsene Person · Pendler',age:'adult',height:1.80,build:'regular',skin:'fair',hair:'short',hairColor:'brown',top:'jacket',topColor:'navy',trousers:'chinos',shoes:'boots',bag:'backpack',glasses:'square',beard:'stubble',face:2},
 {id:'city',name:'Erwachsene Person · Stadt',age:'adult',height:1.68,build:'slim',skin:'brown',hair:'bun',hairColor:'dark',top:'jacket',topColor:'sand',trousers:'jeans',shoes:'sneakers',bag:'handbag',glasses:'none',beard:'none',face:3},
 {id:'senior',name:'Senior · Unterwegs',age:'senior',height:1.72,build:'regular',skin:'light',hair:'buzz',hairColor:'grey',top:'sweater',topColor:'olive',trousers:'chinos',shoes:'boots',bag:'none',glasses:'round',beard:'short',face:4},
 {id:'senior2',name:'Seniorin · Alltag',age:'senior',height:1.60,build:'broad',skin:'tan',hair:'long',hairColor:'grey',top:'jacket',topColor:'red',trousers:'chinos',shoes:'boots',bag:'handbag',glasses:'round',beard:'none',face:5},
 {id:'worker',name:'Erwachsene Person · Freizeit',age:'adult',height:1.88,build:'broad',skin:'deep',hair:'buzz',hairColor:'dark',top:'shirt',topColor:'blue',trousers:'cargo',shoes:'sneakers',bag:'none',glasses:'none',beard:'short',face:6},
 {id:'teen2',name:'Jugendliche Person · Schule',age:'teen',height:1.56,build:'regular',skin:'fair',hair:'long',hairColor:'blond',top:'sweater',topColor:'red',trousers:'jeans',shoes:'sneakers',bag:'backpack',glasses:'square',beard:'none',face:7}
]);
export const DETAIL_LEVELS=['high','medium','low'];
export function normalizeNPC(input={}){
 const p={...NPC_PRESETS[2],...input};
 for(const [key,allowed] of Object.entries(NPC_OPTIONS))if(!allowed.includes(p[key]))p[key]=NPC_PRESETS[2][key]??allowed[0];
 if(p.profession!=='civilian'){p.age='adult';p.top=p.profession==='bvg_driver'?'sweater':'jacket';p.bag='none';p.aid='none';p.item='none';p.season='everyday';p.shoes='boots';p.trousers='chinos';}
 const range={child:[1.02,1.42],teen:[1.42,1.87],adult:[1.47,2.02],senior:[1.43,1.90]}[p.age];
 p.height=THREE.MathUtils.clamp(Number.isFinite(Number(p.height))?Number(p.height):1.72,...range);
 p.face=Math.max(0,Math.min(11,Math.floor(Number(p.face)||0)));
 if(p.age==='child'||p.age==='teen')p.beard='none';
 return p;
}
export function createNPC(input={},detail='high',withRig=true){
 const p=normalizeNPC(input);if(!DETAIL_LEVELS.includes(detail))throw Error('Unknown detail level');
 const high=detail==='high',medium=detail==='medium',low=detail==='low',segments=high?28:medium?12:7;
 const H=p.height,build={slim:.90,regular:1,broad:1.13}[p.build],child=p.age==='child',senior=p.age==='senior';
 const headH=H*({child:.185,teen:.151,adult:.137,senior:.139}[p.age]),chin=H-headH,shoulder=chin-H*.048,hip=H*(child?.47:.52),waist=H*.615,knee=H*.276;
 const root=new THREE.Group();root.name='NPC '+p.id;root.userData={profile:p,detail,revision:7,staticPose:true};
 const std=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness,metalness:0});
 const job=JOBS[p.profession],uniform=p.profession!=='civilian';
 const skin=std(skinColors[p.skin],.74),lip=std(new THREE.Color(skinColors[p.skin]).lerp(new THREE.Color(0x9e514d),.34),.75),hair=std(hairColors[p.hairColor],.79),cloth=std(uniform?job.top:clothColors[p.topColor],.94),trim=std(uniform?job.accent:new THREE.Color(clothColors[p.topColor]).multiplyScalar(.72),.91),seam=std(new THREE.Color(uniform?job.top:clothColors[p.topColor]).multiplyScalar(.82),.94),pants=std(uniform?job.pants:{jeans:0x344c60,chinos:0x837665,cargo:0x4c5149,joggers:0x53545b}[p.trousers],.94),pantsSeam=std(new THREE.Color(pants.color).multiplyScalar(.73),.92),shoe=std(p.shoes==='boots'?0x3b342e:0x393e43,.86),sole=std(p.shoes==='boots'?0x242323:0xc2c3bd,.93),eyeWhite=std(0xe4e1d8,.45),iris=std(p.face%3===0?0x51402c:p.face%3===1?0x506775:0x5d6750,.41),pupil=std(0x151718,.42),dark=std(0x292b2d,.79),bagMat=std(0x3f454a,.95),metal=new THREE.MeshStandardMaterial({color:0x797d80,roughness:.48,metalness:.55});
 // Original procedural material maps, generated once per character and disposed with it.
 if(high){
  function microTexture(kind){const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d'),img=ctx.createImageData(128,128);let seed=kind==='skin'?193:817;
   for(let y=0;y<128;y++)for(let x=0;x<128;x++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const k=(y*128+x)*4,v=kind==='skin'?125+(seed%19)-9:128+((x%4===0||y%4===0)?-15:9)+(seed%9)-4;img.data[k]=img.data[k+1]=img.data[k+2]=v;img.data[k+3]=255}ctx.putImageData(img,0,0);const t=new THREE.CanvasTexture(canvas);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(kind==='skin'?2:5,kind==='skin'?2:5);return t}
  const fabricMap=microTexture('fabric'),skinMap=microTexture('skin');for(const m of [cloth,trim,seam,pants,pantsSeam,shoe,bagMat]){m.bumpMap=fabricMap;m.bumpScale=.0006}skin.bumpMap=skinMap;skin.bumpScale=.00022;
 }
 const geos=new Map();
 function add(parent,g,mat,x=0,y=0,z=0,name=''){const o=new THREE.Mesh(g,mat);o.position.set(x,y,z);o.name=name;o.castShadow=!low;o.receiveShadow=!low;parent.add(o);return o}
 function ell(parent,mat,x,y,z,rx,ry,rz,name=''){const key='sphere';if(!geos.has(key))geos.set(key,new THREE.SphereGeometry(1,segments,high?18:medium?10:5));const o=add(parent,geos.get(key),mat,x,y,z,name);o.scale.set(rx,ry,rz);return o}
 function box(parent,mat,x,y,z,w,h,d,r,name=''){const key=[w,h,d,r].join('/');if(!geos.has(key))geos.set(key,r&&!low?new RoundedBoxGeometry(w,h,d,high?2:1,Math.min(r,w/2,h/2,d/2)):new THREE.BoxGeometry(w,h,d));return add(parent,geos.get(key),mat,x,y,z,name)}
 // Smooth anatomical cross sections, independently shaped at shoulders, elbow, knee and ankle.
 function loft(parent,mat,rings,name,n=segments){
  const pos=[],ix=[],uv=[];for(let i=0;i<rings.length;i++){const [y,x,z,rx,rz]=rings[i];for(let j=0;j<n;j++){const a=j*Math.PI*2/n;const fold=high&&mat!==skin?1+.018*Math.sin(a*5+i*1.7)+.012*Math.cos(a*9-i*2.1):1;pos.push(x+Math.sin(a)*rx*fold,y,z+Math.cos(a)*rz*fold);uv.push(j/n,i/Math.max(1,rings.length-1))}}
  for(let k=0;k<rings.length-1;k++)for(let j=0;j<n;j++){const a=k*n+j,b=k*n+(j+1)%n,c=(k+1)*n+j,d=(k+1)*n+(j+1)%n;ix.push(a,b,c,b,d,c)}
  for(let j=1;j<n-1;j++){ix.push(0,j+1,j);const a=(rings.length-1)*n;ix.push(a,a+j,a+j+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();return add(parent,g,mat,0,0,0,name)
 }
 function tube(parent,mat,points,r,name=''){const curve=new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v)));return add(parent,new THREE.TubeGeometry(curve,high?Math.max(5,points.length*3):Math.max(3,points.length),r,high?8:5,false),mat,0,0,0,name)}
 const torsoW=H*.116*build*(child?.91:1),hipW=H*.100*build,depth=H*.070*build,shoulderX=torsoW*.91,armLength=(shoulder-hip)*.91;
 const chestY=shoulder-H*.065,topBottom=hip-H*(p.top==='coat'?.11:.035);
 loft(root,pants,[[hip-H*.070,0,0,hipW*.83,depth*.76],[hip-H*.025,0,0,hipW*.98,depth*.83],[hip+H*.025,0,0,hipW*.99,depth*.83]],'Pelvis garment');
 loft(root,cloth,[[topBottom,0,0,hipW*.99,depth*.84],[hip+H*.01,0,0,hipW*1.03,depth*.90],[waist,0,-.005,torsoW*.82,depth*.90],[chestY,0,0,torsoW,depth],[shoulder-H*.018,0,-.005,torsoW*.94,depth*.78],[shoulder+H*.008,0,-.006,H*.048,depth*.63]],'Garment torso');
 loft(root,skin,[[shoulder-H*.013,0,0,H*.040,H*.039],[chin+headH*.07,0,0,H*.032,H*.033]],'Neck');
 const sleeveMat=cloth,short=p.top==='shirt';
 if(p.season==='winter'||p.season==='rain'){loft(root,trim,[[shoulder-H*.012,0,0,H*.060,H*.049],[shoulder+H*.019,0,0,H*.054,H*.046]],p.season==='winter'?'Winter scarf':'Rain collar');if(p.season==='winter')box(root,trim,H*.035,chestY-H*.038,depth*.91,H*.048,H*.16,H*.012,H*.005,'Scarf end');}
 for(const s of [-1,1]){
  const armpit=shoulder-H*.075,elbow=shoulder-armLength*.60,wrist=hip-H*.093;
  const armR=H*.035*build;
  const sleeveEnd=short?armpit-H*.05:wrist+H*.018;
  const armRings=[[wrist,s*shoulderX*1.47,.007,armR*.52,armR*.54],[wrist+H*.045,s*shoulderX*1.44,.004,armR*.77,armR*.72],[elbow,s*shoulderX*1.38,0,armR*.83,armR*.85],[armpit,s*shoulderX*1.20,-.001,armR,armR*.92],[shoulder,s*shoulderX,-.006,armR*.85,armR*.90]];
  if(short){loft(root,skin,armRings,'Arm');loft(root,sleeveMat,[[sleeveEnd,s*shoulderX*1.28,0,armR*.91,armR*.92],...armRings.slice(3).map(([y,x,z,rx,rz])=>[y,x,z,rx*1.13,rz*1.13])],'Short sleeve')}
  else{loft(root,sleeveMat,armRings.map(([y,x,z,rx,rz])=>[y,x,z,rx*1.09,rz*1.08]),'Long sleeve');if(!low)loft(root,trim,[[wrist,s*shoulderX*1.47,.007,armR*.61,armR*.62],[wrist+H*.019,s*shoulderX*1.46,.006,armR*.65,armR*.65]],'Cuff')}
  const hx=s*shoulderX*1.48,hy=wrist-H*.035;
  ell(root,skin,hx,hy,.009,H*.020,H*.044,H*.015,'Hand');
  if(high){for(let j=0;j<4;j++){const x=hx+(j-1.5)*H*.008,len=[.014,.020,.019,.015][j]*H,y=hy-H*.032-len*.4;ell(root,skin,x,y,.011,H*.0044,len*.66,H*.0048,'Finger');ell(root,skin,x,y-len*.52,.012,H*.0039,len*.38,H*.0042,'Finger')}const thumb=ell(root,skin,hx-s*H*.019,hy-H*.005,.019,H*.007,H*.018,H*.008,'Thumb');thumb.rotation.z=s*.32;}
  const legX=hipW*.51,ankle=H*.068,footLength=H*.135;
  loft(root,pants,[[ankle,s*legX*.94,0,H*.034*build,H*.032],[H*.14,s*legX*.97,0,H*.040*build,H*.037],[knee,s*legX,.005,H*.042*build,H*.041],[hip-H*.085,s*legX,0,H*.058*build,H*.055],[hip,s*legX*.84,0,H*.061*build,H*.060]],'Trouser leg');
  box(root,sole,s*legX*.94,H*.016,H*.037,H*.075*build,H*.032,footLength,H*.013,'Shoe sole');
  ell(root,shoe,s*legX*.94,H*.048,H*.041,H*.038*build,H*.037,footLength*.46,'Shoe upper');
  if(p.shoes==='boots')loft(root,shoe,[[H*.03,s*legX*.94,0,H*.037*build,H*.038],[H*.12,s*legX*.96,0,H*.039*build,H*.039]],'Boot shaft');
  if(!low){tube(root,pantsSeam,[[s*(legX+.040*H),ankle,0],[s*(legX+.045*H),knee,0],[s*(legX+.058*H),hip-H*.02,0]],H*.0012,'Trouser seam');if(p.trousers==='cargo')box(root,pantsSeam,s*(legX+.041*H),hip-H*.145,.01,H*.016,H*.065,H*.077,H*.008,'Cargo pocket');for(let j=0;j<3;j++)box(root,sole,s*legX*.94,H*.075-j*H*.003,H*.045+j*H*.013,H*.039,H*.004,H*.004,H*.001,'Shoe lace')}
 }
 // Original stylised occupational clothing: separate company palettes and readable role badges.
 if(uniform){const patch=document.createElement('canvas');patch.width=256;patch.height=96;const ctx=patch.getContext('2d');ctx.fillStyle=p.profession.startsWith('bvg')?'#f0cd30':p.profession.startsWith('sbahn')?'#238345':'#f1f1ec';ctx.fillRect(0,0,256,96);ctx.fillStyle=p.profession.startsWith('sbahn')?'#fff':p.profession.startsWith('db')?'#a12032':'#1c2630';ctx.font='bold 32px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(job.employer,128,34,238);ctx.font='18px sans-serif';ctx.fillText(job.label.split(' · ').at(-1),128,72,238);const tex=new THREE.CanvasTexture(patch);tex.colorSpace=THREE.SRGBColorSpace;add(root,new THREE.PlaneGeometry(H*.075,H*.028),new THREE.MeshBasicMaterial({map:tex}),-torsoW*.53,chestY,depth*.96,'Employer patch');if(['technician','cleaner','rescue','bvg_security','db_security','track_worker'].includes(p.profession))for(const y of [waist+.025,chestY-.065])loft(root,trim,[[y-.009,0,0,torsoW*.85,depth*.93],[y+.009,0,0,torsoW*.85,depth*.93]],'Workwear stripe');}
 // Role-specific garments, not merely recoloured civilian tops.
 if(uniform&&p.profession.startsWith('db')&&p.profession!=='db_security'||p.profession.startsWith('sbahn')){const shirt=std(0xe5e6e3,.91);for(const s of [-1,1]){const lapel=box(root,shirt,s*H*.026,shoulder-H*.038,depth*.85,H*.043,H*.073,H*.008,H*.002,'Uniform shirt collar');lapel.rotation.z=s*.30}box(root,trim,0,chestY+.025,depth*1.01,H*.023,H*.083,H*.010,H*.003,'Uniform tie');}
 if(uniform&&p.profession==='track_worker'){for(const s of [-1,1])box(root,trim,s*torsoW*.55,chestY-.015,depth*.97,H*.025,H*.16,H*.009,H*.002,'Reflective vest strap');}
 // Outerwear seams, collar and pockets.
 if(!low){
  const z=depth*.94;
  if(['jacket','hoodie','coat','cardigan'].includes(p.top)){
   tube(root,trim,[[0,topBottom+.005,z*.84],[0,waist,z*.90],[0,chestY,z],[0,shoulder-H*.017,z*.77]],H*.0026,'Front zipper');
   box(root,metal,0,chestY-H*.016,z+.003,H*.007,H*.013,H*.004,H*.002,'Zipper pull');
   for(const s of [-1,1])tube(root,seam,[[s*torsoW*.55,waist+H*.018,z*.83],[s*torsoW*.44,waist-H*.030,z*.91],[s*torsoW*.23,waist-H*.034,z*.92]],H*.002,'Pocket seam');
  }
  if(p.top==='hoodie'){ell(root,trim,0,shoulder-H*.018,-depth*.70,H*.071,H*.051,H*.042,'Folded hood');for(const s of [-1,1])tube(root,trim,[[s*H*.028,shoulder,z*.74],[s*H*.026,chestY,z],[s*H*.033,chestY-H*.035,z]],H*.0019,'Hood drawstring')}
  else loft(root,trim,[[shoulder-H*.015,0,0,H*.051,H*.041],[shoulder+H*.013,0,0,H*.042,H*.036]],'Collar');
 }
 // Sculpted cranial and facial surface, with individual profile variation.
 const baseRings=[[0,.10,.12,-.015],[.09,.22,.22,.015],[.21,.32,.30,.015],[.39,.355,.35,0],[.55,.365,.36,-.015],[.72,.35,.37,-.028],[.86,.27,.31,-.035],[.96,.14,.19,-.04],[1,.006,.006,-.04]];
 const fw=(.91+(p.face%4)*.052)*(child?1.06:1),fd=.94+((p.face*5)%7)*.021;
 function profile(y){let i=0;while(i<baseRings.length-2&&y>baseRings[i+1][0])i++;const a=baseRings[i],b=baseRings[i+1],f=THREE.MathUtils.clamp((y-a[0])/(b[0]-a[0]),0,1);return [THREE.MathUtils.lerp(a[1],b[1],f)*fw,THREE.MathUtils.lerp(a[2],b[2],f)*fd,THREE.MathUtils.lerp(a[3],b[3],f)]}
 const gauss=(x,y,cx,cy,wx,wy)=>Math.exp(-(((x-cx)/wx)**2+((y-cy)/wy)**2));
 function faceZ(x,y){const [rx,rz,offset]=profile(y),base=offset+rz*Math.sqrt(Math.max(0,1-(x/Math.max(.001,rx))**2));return base+(.058+(p.face%3)*.008)*gauss(x,y,0,.43,.067,.16)+(.075+((p.face+1)%4)*.006)*gauss(x,y,0,.38,.079,.062)+.026*gauss(x,y,0,.26,.12,.064)-.034*(gauss(x,y,.147,.55,.09,.07)+gauss(x,y,-.147,.55,.09,.07))+.023*(gauss(x,y,.24,.43,.09,.10)+gauss(x,y,-.24,.43,.09,.10))}
 const head=new THREE.Group();head.name='Head';head.position.y=chin;root.add(head);
 const headN=high?64:medium?22:10,headR=high?56:medium?18:10,vertices=[],indices=[],colors=[],faceUV=[];
 const baseColor=new THREE.Color(skinColors[p.skin]);
 for(let i=0;i<=headR;i++){const y=i/headR,[rx,rz,off]=profile(y);for(let j=0;j<=headN;j++){const a=j/headN*Math.PI*2,x=Math.sin(a)*rx,z=Math.cos(a)>=0?faceZ(x,y):off+Math.cos(a)*rz;vertices.push(x*headH,y*headH,z*headH);faceUV.push(j/headN,y);const col=baseColor.clone().lerp(new THREE.Color(0xa85c50),Math.cos(a)>0?.09*(gauss(x,y,.24,.43,.10,.10)+gauss(x,y,-.24,.43,.10,.10)):0);if(high){const tone=.99+.018*Math.sin(i*2.7+j*1.17)+.008*Math.sin(i*8.1-j*4.3);col.multiplyScalar(tone)}colors.push(col.r,col.g,col.b)}}
 for(let i=0;i<headR;i++)for(let j=0;j<headN;j++){const a=i*(headN+1)+j,b=a+1,c=a+headN+1,d=c+1;indices.push(a,b,c,b,d,c)}
 const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));hg.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));hg.setIndex(indices);hg.setAttribute('uv',new THREE.Float32BufferAttribute(faceUV,2));hg.computeVertexNormals();const skinV=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.74,bumpMap:skin.bumpMap||null,bumpScale:.00020});add(head,hg,skinV,0,0,0,'Sculpted face');
 const fz=(x,y,delta=0)=>(faceZ(x,y)+delta)*headH;
 for(const s of [-1,1]){
  ell(head,skin,s*.345*fw*headH,.43*headH,-.028*headH,.063*headH,.112*headH,.055*headH,'Ear');if(high)ell(head,lip,s*.374*fw*headH,.43*headH,.007*headH,.026*headH,.064*headH,.020*headH,'Ear concha');
  const ex=s*.145*headH,ey=.548*headH,ez=fz(s*.145,.548,.008);
  if(!low){ell(head,eyeWhite,ex,ey,ez, .066*headH,(p.expression==='tired'?.020:.028)*headH,.019*headH,'Eye');ell(head,iris,ex,ey,ez+.018*headH,.023*headH,.023*headH,.005*headH,'Iris');ell(head,pupil,ex,ey,ez+.022*headH,.010*headH,.013*headH,.003*headH,'Pupil');}
  if(high){for(const k of [-1,1])tube(head,skin,[[ex-.072*headH,ey,ez+.005*headH],[ex,ey+k*.034*headH,ez+.022*headH],[ex+.072*headH,ey,ez+.005*headH]],.008*headH,'Eyelid');tube(head,hair,[[ex-.066*headH,.616*headH,fz(s*.145-.066,.616,.012)],[ex,.629*headH,fz(s*.145,.629,.012)],[ex+.066*headH,.611*headH,fz(s*.145+.066,.611,.012)]],.009*headH,'Eyebrow');ell(head,skin,s*.048*headH,.372*headH,fz(s*.048,.372,.006),.042*headH,.029*headH,.024*headH,'Nose wing');}
 }
 if(!low){const corners=p.expression==='smile'?.276:p.expression==='tired'?.244:.255;const points=[[-.093,corners],[-.045,.249],[0,.253],[.045,.249],[.093,corners]];tube(head,lip,points.map(([x,y])=>[x*headH,y*headH,fz(x,y,.009)]),.006*headH,'Lip line');if(high){for(const k of [-1,1])tube(head,lip,points.map(([x,y])=>[x*headH,(y+k*.012*(1-Math.abs(x)/.10))*headH,fz(x,y,.007)]),.006*headH,'Lip volume');const nostril=std(new THREE.Color(skinColors[p.skin]).multiplyScalar(.48));for(const s of [-1,1])ell(head,nostril,s*.036*headH,.347*headH,fz(s*.036,.347,.005),.015*headH,.007*headH,.004*headH,'Nostril')}}
 if(high&&senior){const wrinkle=std(new THREE.Color(skinColors[p.skin]).multiplyScalar(.87),.86);for(const y of [.686,.711])tube(head,wrinkle,[[-.14*headH,y*headH,fz(-.14,y,.002)],[0,(y+.008)*headH,fz(0,y+.008,.002)],[.14*headH,y*headH,fz(.14,y,.002)]],.0025*headH,'Forehead line');}
 if(p.hair!=='bald'){
  const long=p.hair==='long',fuzz=p.hair==='buzz'?.008:.034;
  const v=[],ix=[],N=high?40:medium?20:10,R=high?16:medium?9:5;
  for(let i=0;i<=R;i++)for(let j=0;j<=N;j++){const a=j/N*2*Math.PI,front=Math.max(0,Math.cos(a)),edge=long?.32+.43*front:.46+.29*front,y=1-(1-edge)*i/R;const [rx,rz,off]=profile(y),wave=['waves','curly'].includes(p.hair)?(.012*Math.sin(a*7+i*.3)+(p.hair==='curly'?.012*Math.cos(a*13+i*2):0)):0;v.push(Math.sin(a)*(rx+fuzz+wave)*headH,(y+fuzz*.5)*headH,(off+Math.cos(a)*(rz+fuzz+wave))*headH)}
  for(let i=0;i<R;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+1,c=a+N+1,d=c+1;ix.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();add(head,g,hair,0,0,0,'Hair cap');
  if(long){for(const s of [-1,1])ell(head,hair,s*.30*headH,.20*headH,-.16*headH,.105*headH,.35*headH,.18*headH,'Long hair section')}
  if(p.hair==='bun')ell(head,hair,0,.82*headH,-.36*headH,.20*headH,.18*headH,.18*headH,'Hair bun');
  if(high&&['short','parted'].includes(p.hair))for(let j=0;j<6;j++){const x=(-.18+j*.065);tube(head,hair,[[x*headH,.78*headH,fz(x,.78,.045)],[(x+.035)*headH,.90*headH,fz(x+.035,.90,.04)],[(x+.025)*headH,.965*headH,.08*headH]],.013*headH,'Hair strand')}
 }
 if(high){for(const s of [-1,1]){const x=s*.145*headH,y=.548*headH,z=fz(s*.145,.548,.008);ell(head,eyeWhite,x-.006*headH,y+.007*headH,z+.024*headH,.004*headH,.004*headH,.002*headH,'Eye catchlight')}}
 if(p.season==='winter'){ell(head,trim,0,.86*headH,-.027*headH,.335*headH,.18*headH,.34*headH,'Knitted winter hat');}
 if(p.beard!=='none'&&!low){const beardMat=std(new THREE.Color(hairColors[p.hairColor]).lerp(baseColor,p.beard==='stubble'?.68:.18),.91);const count=high?19:8;for(let j=0;j<count;j++){const x=-.22+.44*j/(count-1),y=.15+.20*Math.abs(x)/.22;tube(head,beardMat,[[x*headH,y*headH,fz(x,y,.010)],[(x*.93)*headH,(y-.065)*headH,fz(x*.93,y-.065,.009)]],(p.beard==='stubble'?.005:.012)*headH,'Beard texture')}}
 if(p.glasses!=='none'&&!low){for(const s of [-1,1]){const x=s*.148*headH,y=.55*headH,z=fz(s*.148,.55,.048);if(p.glasses==='round'){const o=add(head,new THREE.TorusGeometry(.093*headH,.008*headH,6,high?24:12),dark,x,y,z,'Glasses frame');o.scale.y=.74}else{tube(head,dark,[[x-.10*headH,y-.064*headH,z],[x+.10*headH,y-.064*headH,z],[x+.10*headH,y+.064*headH,z],[x-.10*headH,y+.064*headH,z],[x-.10*headH,y-.064*headH,z]],.008*headH,'Glasses frame')}tube(head,dark,[[x+s*.093*headH,y,z],[s*.33*headH,y,-.015*headH]],.006*headH,'Glasses temple')}tube(head,dark,[[-.055*headH,.56*headH,fz(0,.56,.05)],[0,.575*headH,fz(0,.575,.05)],[.055*headH,.56*headH,fz(0,.56,.05)]],.006*headH,'Glasses bridge')}
 if(p.bag==='backpack'){box(root,bagMat,0,waist+H*.045,-depth-H*.045,H*.19*build,H*.25,H*.10,H*.032,'Backpack');if(!low){box(root,trim,0,waist-H*.015,-depth-H*.096,H*.15,H*.08,H*.012,H*.01,'Backpack pocket');for(const s of [-1,1])tube(root,bagMat,[[s*torsoW*.65,shoulder-H*.02,-depth*.65],[s*torsoW*.74,shoulder-H*.02,depth*.45],[s*torsoW*.76,chestY,depth],[s*torsoW*.72,waist,depth*.82]],H*.008,'Backpack strap')}}
 if(p.bag==='handbag'){box(root,bagMat,torsoW*1.37,hip-H*.045,0,H*.14,H*.15,H*.07,H*.02,'Handbag');if(!low)tube(root,bagMat,[[torsoW*1.42,hip+H*.03,.02],[torsoW*.83,shoulder-H*.01,.03],[torsoW*1.03,waist,-.04],[torsoW*1.42,hip+H*.03,-.02]],H*.006,'Shoulder strap')}
 root.updateMatrixWorld(true);if(withRig){rigNPC(root,{H,hip,shoulder,chin,shoulderX,armLength,hipW,knee});if(p.aid!=='none')root.add(createMobilityAid(p.aid,H,hip,detail));addNPCItem(root,p,detail);const phone=box(root.userData.rig.byName.handR,dark,0,-H*.043,H*.025,H*.037,H*.075,H*.007,H*.003,'Action phone');phone.visible=false;const screen=box(phone,std(0x7d9bad,.35),0,0,H*.004,H*.031,H*.065,.001,0,'Phone screen')}return root;
}
export function randomNPC(seed=1){
 let state=(Number(seed)>>>0)||1;const next=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296},pick=arr=>arr[Math.floor(next()*arr.length)];
 const p={...pick(NPC_PRESETS),id:'random',name:'Zufällige Person'};for(const [k,values] of Object.entries(NPC_OPTIONS))p[k]=pick(values);
 const range={child:[1.08,1.42],teen:[1.45,1.83],adult:[1.48,1.96],senior:[1.45,1.85]}[p.age];p.height=Math.round((range[0]+next()*(range[1]-range[0]))*100)/100;p.face=Math.floor(next()*12);
 p.profession='civilian';if(next()<.88)p.aid='none';if(p.age==='child'&&p.aid==='stroller')p.aid='none';return normalizeNPC(p);
}
export function meshStats(root){let meshes=0,triangles=0;root.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3}});return {meshes,triangles:Math.round(triangles)}}
export function disposeNPC(root){const gs=new Set(),ms=new Set();root.traverse(o=>{if(o.isMesh){gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])ms.add(m)}});root.userData.rig?.skeleton.dispose();for(const g of gs)g.dispose();const textures=new Set();for(const m of ms){for(const key of ['map','bumpMap','normalMap','roughnessMap'])if(m[key])textures.add(m[key]);m.dispose()}for(const t of textures)t.dispose()}
export function createNPCCrowd(count=24){
 count=Math.max(1,Math.min(60,Math.floor(Number(count)||24)));const root=new THREE.Group();root.name='NPC crowd';
 // Templates shared between clones. Every instance uses medium/low LOD; close individual preview uses high.
 const templates=NPC_PRESETS.map((p,i)=>{const q={...(i%2?p:randomNPC(i+193)),aid:'none',item:'none',season:'everyday'};return ['medium','low'].map(level=>batchNPC(createNPC(q,level,false)))});
 for(let i=0;i<count;i++){const lod=new THREE.LOD(),[mid,far]=templates[i%templates.length];lod.addLevel(mid.clone(true),0);lod.addLevel(far.clone(true),5.5,.10);lod.position.set((i%6-2.5)*1.03,0,Math.floor(i/6)*1.22-1.7);lod.rotation.y=((i*137)%360-180)*Math.PI/180;root.add(lod)}
 root.userData={count,templates,detail:'auto',originalMeshes:templates.flat().reduce((n,g)=>n+g.userData.originalMeshes,0),batches:templates.flat().reduce((n,g)=>n+g.userData.batches,0)};root.updateMatrixWorld(true);return root;
}
