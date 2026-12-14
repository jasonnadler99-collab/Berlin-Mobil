import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {makeVehicleFinish} from './br481-finish.js';
import {createSBahnPaint} from './sbahn-visual-style.js?v=2';
// Berlin GN18 Citaro G-inspired static reconstruction; local equipment dimensions estimated.
export const CITARO_DIMENSIONS=Object.freeze({length:18.125,width:2.55,height:3.12,wheelbase:5.90,secondWheelbase:5.99,frontOverhang:2.805,rearOverhang:3.430,floor:.37,entry:.32,doorWidth:1.25,mirrorWidth:2.95,doors:3,axles:3});
export function createCitaro(){
 const finish=makeVehicleFinish(),cache=new Map(),std=(color,roughness=.65,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const m={yellow:createSBahnPaint(0xf0bc00),white:createSBahnPaint(0xe4e4df),black:std(0x161b1f,.40),rubber:std(0x232527,.9),frame:std(0x394147,.62,.3),steel:std(0xa6acaf,.33,.82),tire:std(0x222324,.95),wall:std(0xdcdedb,.82),floor:std(0x676c6b,.94),pole:std(0xe5b921,.44),glass:new THREE.MeshPhysicalMaterial({color:0x9eb7c0,transparent:true,opacity:.27,depthWrite:false,side:THREE.DoubleSide,roughness:.09,clearcoat:1}),wind:new THREE.MeshPhysicalMaterial({color:0x6a8b98,transparent:true,opacity:.36,depthWrite:false,side:THREE.DoubleSide,roughness:.08,clearcoat:1}),light:new THREE.MeshStandardMaterial({color:0xfff9ee,emissive:0xfff5e6,emissiveIntensity:.75}),head:new THREE.MeshStandardMaterial({color:0xfff6d8,emissive:0xffecc8,emissiveIntensity:1.55}),tail:new THREE.MeshStandardMaterial({color:0xb51b28,emissive:0xb51b28,emissiveIntensity:.75}),amber:std(0xe8a329,.35),green:std(0x328c49,.48),red:std(0xbe252e,.52),blue:std(0x2977b2,.48)};
 for(const k of ['yellow','white','frame','steel','black'])finish.apply(m[k],{dirt:k==='frame'?.48:.23,micro:.12});
 function add(p,g,mat,x=0,y=0,z=0,name=''){const o=new THREE.Mesh(g,mat);o.position.set(x,y,z);o.name=name;o.castShadow=!mat.transparent;o.receiveShadow=true;p.add(o);return o}
 function box(p,w,h,d,mat,x,y,z,r=0,name=''){const k=[w,h,d,r].join('/');if(!cache.has(k))cache.set(k,r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2,h/2,d/2)):new THREE.BoxGeometry(w,h,d));return add(p,cache.get(k),mat,x,y,z,name)}
 function cyl(p,r,h,mat,x,y,z,axis='y'){const k='c/'+r+'/'+h;if(!cache.has(k))cache.set(k,new THREE.CylinderGeometry(r,r,h,24));const o=add(p,cache.get(k),mat,x,y,z);if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;return o}
 function bar(p,a,b,r,mat){const v=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(v);const o=cyl(p,r,d.length(),mat,...v.addScaledVector(d,.5).toArray());o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o}
 function rect(w,h,r=.05){const s=new THREE.Shape(),x=-w/2,y=-h/2;r=Math.min(r,w/2,h/2);s.moveTo(x+r,y);s.lineTo(-x-r,y);s.quadraticCurveTo(-x,y,-x,y+r);s.lineTo(-x,-y-r);s.quadraticCurveTo(-x,-y,-x-r,-y);s.lineTo(x+r,-y);s.quadraticCurveTo(x,-y,x,-y-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
 function hole(shape,w,h,r,dx=0,dy=0){shape.holes.push(new THREE.Path(rect(w,h,r).getPoints(10).map(v=>new THREE.Vector2(v.x+dx,v.y+dy))));return shape}
 function side(p,s,shape,mat,x,y,z,inside=false,name=''){const o=add(p,new THREE.ShapeGeometry(shape,10),mat,s*x,y,z,name);o.rotation.y=s*Math.PI/2+(inside?Math.PI:0);return o}



 const root=new THREE.Group();root.name='BVG Mercedes-Benz Citaro C2 G';
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');ctx.fillStyle='#35383b';ctx.fillRect(0,0,256,256);let seed=735;for(let i=0;i<800;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=seed%256;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const y=seed%256;ctx.fillStyle=['#b43845','#a6b0c1','#525a72','#dad6cd'][i%4];ctx.fillRect(x,y,2+i%4,1+i%3)}const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;const fabric=std(0xffffff,.94);fabric.map=tex;
 const labels=new Map();
 function label(p,text,w,h,x,y,z,rot=0,bg='#141b20',fg='#f9e1a1',name='Label'){const key=[text,bg,fg].join('|');if(!labels.has(key)){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');if(bg){g.fillStyle=bg;g.fillRect(0,0,512,128)}g.fillStyle=fg;g.font='bold 70px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,64,495);const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;labels.set(key,new THREE.MeshBasicMaterial({map,transparent:!bg,depthWrite:!!bg}))}const o=add(p,new THREE.PlaneGeometry(w,h),labels.get(key),x,y,z,name);o.rotation.y=rot;return o}
 const front=9.0625,rear=-9.0625,articulation=-2.05,gap=.82,frontRange=[articulation+gap/2,front],rearRange=[rear,articulation-gap/2],axles=[front-2.805,front-2.805-5.90,front-2.805-5.90-5.99],doorZ=[7.76,2.78,-7.60],right=-1;
 const wheelR=.49,half=1.275,glassX=1.258;
 const shell=m.yellow.clone();shell.side=THREE.DoubleSide;const blackShell=m.black.clone();blackShell.side=THREE.DoubleSide;
 function skin(p,a,b,mat,name){const v=[],ix=[];for(let i=0;i<a.length;i++)v.push(...a[i],...b[i]);for(let i=0;i<a.length-1;i++){const j=i*2;ix.push(j,j+1,j+2,j+2,j+1,j+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return add(p,g,mat,0,0,0,name)}
 function wheelArchShape(w,h,local){const q=new THREE.Shape();q.moveTo(-w/2,-h/2);q.lineTo(local-.58,-h/2);q.lineTo(local-.58,-h/2+.39);q.quadraticCurveTo(local-.58,-h/2+.82,local,-h/2+.82);q.quadraticCurveTo(local+.58,-h/2+.82,local+.58,-h/2+.39);q.lineTo(local+.58,-h/2);q.lineTo(w/2,-h/2);q.lineTo(w/2,h/2);q.lineTo(-w/2,h/2);q.closePath();return q}
 function lowerPanel(p,s,a,b){if(b-a<.02)return;const localAxles=axles.filter(z=>z>a+.57&&z<b-.57);let start=a;for(const z of localAxles){const l=z-.66,h=z+.66;if(l>start)box(p,.055,.78,l-start,m.yellow,s*1.235,.76,(start+l)/2,.01);side(p,s,wheelArchShape(1.32,.90,0),m.yellow,1.265,.79,z,false,'Wheel arch bodywork');start=h}if(b>start)box(p,.055,.78,b-start,m.yellow,s*1.235,.76,(start+b)/2,.01)}
 function seat(p,x,z,y=.87,rot=0,fold=false){const q=new THREE.Group();q.name='Passenger seat';q.userData.folding=fold;q.position.set(x,0,z);q.rotation.y=rot;p.add(q);box(q,.435,.085,.425,fabric,0,y,0,.045);box(q,.43,.51,.115,fabric,0,y+.28,-.20,.045);box(q,.44,.49,.044,m.frame,0,y+.28,-.255,.03);if(!fold)box(q,.27,.39,.27,m.wall,0,y-.245,0,.025);else box(q,.32,.10,.08,m.steel,0,y-.13,-.23,.01);for(const x of [-.14,.14])bar(q,[x,y+.46,-.20],[x,y+.60,-.20],.021,m.pole);bar(q,[-.14,y+.60,-.20],[.14,y+.60,-.20],.021,m.pole);return q}
 function door(p,z,index){const d=new THREE.Group();d.name='Passenger doorway';d.position.z=z;d.userData={side:right,index,componentId:'citaro-door-'+index,openingWidth:1.25};p.add(d);
  for(const k of [-1,1]){const start=d.children.length,w=.636,q=k*.325;side(d,right,hole(rect(w,2.00,.035),w-.13,1.70,.065,0,.055),m.black,1.263,1.34,q,false,'Door exterior leaf');side(d,right,hole(rect(w,2.00,.035),w-.13,1.70,.065,0,.055),m.frame,1.219,1.34,q,true,'Door interior leaf');side(d,right,rect(w-.13,1.70,.065),m.glass,1.243,1.395,q,false,'Door glazing');for(const part of d.children.slice(start))part.userData.doorLeaf=k;}
  box(d,.02,2,.022,m.rubber,-1.265,1.34,0).userData.doorSeal=true;box(d,.22,.035,1.30,m.steel,-1.145,.3025,0,.006,'Entry sill');
  for(const k of [-1,1]){bar(d,[-.94,.39,k*.77],[-.94,2.54,k*.77],.023,m.pole);for(let n=0;n<9;n++)cyl(d,.027,.014,m.pole,-.94,1.05+n*.027,k*.77).name='Tactile grip rib'}
  box(d,.032,.035,1.29,m.red,-1.218,2.38,0,.005,'Door closing warning LED');
  const keepClear=label(d,'TÜRRAUM FREIHALTEN',.74,.19,-.64,.373,0,0,null,'#f3d54b','Door clearance floor marking');keepClear.rotation.x=-Math.PI/2;keepClear.rotation.z=Math.PI/2;
  if(index===2){const ramp=box(d,.38,.012,1.16,m.frame,-.995,.350,0,.004,'Folded wheelchair ramp');ramp.rotation.z=Math.atan2(.05,.4);box(d,.025,.018,1.12,m.pole,-.82,.375,0,.003,'Ramp edge');}
  // Passenger controls separated from the driver. Front entrance request stays driver-operated.
  if(index!==1){const ex=cyl(d,.035,.02,m.green,-1.283,1.23,.57,'x');ex.name='Exterior door request';ex.userData.control='entry-request'}
  const stop=new THREE.Group();stop.name='Passenger stop request';stop.userData.control=index===1?'stop-request':'stop-and-door-request';stop.position.set(-.94,1.25,-.78);d.add(stop);box(stop,.08,.105,.09,m.green,0,0,0,.015);cyl(stop,.029,.016,m.green,.046,0,0,'x');label(stop,'STOP',.056,.024,.057,0,0,Math.PI/2,null,'#fff');
  if(index===2){const q=new THREE.Group();q.name='Accessibility request';q.userData.control='accessibility-request';q.position.set(-.94,1.03,.78);d.add(q);box(q,.08,.11,.09,m.blue,0,0,0,.015);label(q,'♿',.065,.07,.046,0,0,Math.PI/2,null,'#fff');const ex=cyl(d,.033,.02,m.blue,-1.282,1.05,.57,'x');ex.name='Exterior accessibility request';ex.userData.control='accessibility-request';}
  box(d,.036,.16,.12,m.red,-1.18,2.19,-.78,.01,'Door emergency release visual');label(d,'NOT',.09,.043,-1.155,2.20,-.78,Math.PI/2,null,'#fff');
 }
 function body(name,a,b,isFront){const p=new THREE.Group();p.name=name;p.userData.section=true;p.userData.range=[a,b];root.add(p);
  // The central and left aisle stay at 370 mm; the right doorway has a separate shallow approach.
  const entries=doorZ.filter(z=>z>a&&z<b).sort((a,b)=>a-b);
  box(p,1.99,.12,b-a,m.floor,.20,.31,(a+b)/2,.012,'Low floor');
  let edgeFloor=a;
  for(const z of entries){
   if(z-.65>edgeFloor)box(p,.40,.12,z-.65-edgeFloor,m.floor,-.995,.31,(edgeFloor+z-.65)/2,.008,'Side floor');
   const v=[-.795,.37,z-.65,-1.195,.32,z-.65,-.795,.37,z+.65,-1.195,.32,z+.65],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex([0,1,2,1,3,2]);g.computeVertexNormals();add(p,g,m.floor,0,0,0,'Entry transition slope');
   edgeFloor=z+.65;
  }
  if(b>edgeFloor)box(p,.40,.12,b-edgeFloor,m.floor,-.995,.31,(b+edgeFloor)/2,.008,'Side floor');
  const endA=a+(isFront?0:.16),endB=b-(isFront?.28:0),len=endB-endA;
  box(p,2.49,.18,len,m.yellow,0,2.89,(endA+endB)/2,.09,'Roof side band');
  box(p,2.46,.17,len,m.white,0,3.010,(endA+endB)/2,.08,'Roof skin');
  for(const s of [-1,1]){
   const doors=s===right?doorZ.filter(z=>z>a&&z<b):[];
   const intervals=[];let edge=endA;for(const z of doors.slice().sort((x,y)=>x-y)){intervals.push([edge,z-.65]);edge=z+.65}intervals.push([edge,endB]);
   for(const [lo,hi] of intervals){const l=hi-lo;if(l<.01)continue;lowerPanel(p,s,lo,hi);const n=Math.max(1,Math.round(l/1.52)),step=l/n;for(let j=0;j<n;j++){const z=lo+(j+.5)*step,w=step-.035;if(w<.05)continue;const cab=isFront&&s===1&&z>6.85;box(p,.034,1.37,.036,m.black,s*1.24,1.955,lo+j*step,.004,'Window pillar');side(p,s,hole(rect(w,1.37,.028),Math.max(.02,w-.095),1.25,.04),m.black,glassX,1.955,z,false,'Window frame');side(p,s,rect(Math.max(.02,w-.095),1.25,.04),cab?m.wind:m.glass,1.239,1.955,z,false,cab?'Driver side glazing':'Saloon glazing');side(p,s,hole(rect(w,1.37,.028),Math.max(.02,w-.095),1.25,.04),m.wall,1.204,1.955,z,true,'Inner window surround');}box(p,.037,.24,l,m.black,s*1.237,2.755,(lo+hi)/2,.01,'Black upper window band');box(p,.045,.15,l,m.yellow,s*1.23,1.21,(lo+hi)/2,.01);box(p,.018,.025,l,m.black,s*1.269,1.292,(lo+hi)/2,.004,'Window sill gasket');for(const q of axles.filter(q=>q>lo+.66&&q<hi-.66)){side(p,s,hole(rect(1.28,.17,.025),1.22,.11,.015),m.rubber,1.264,1.18,q,false,'Wheel arch upper seam')}}
   for(const z of doors){door(p,z,doorZ.indexOf(z)+1);box(p,.05,.39,1.30,m.black,-1.235,2.55,z,.01);box(p,.025,.025,1.29,m.amber,-1.264,2.365,z,.004,'Door warning strip')}
   for(const [lo,hi] of intervals)if(hi-lo>.03){{let q=lo;for(const z of axles.filter(z=>z>lo+.57&&z<hi-.57)){if(z-.60>q)box(p,.04,.64,z-.60-q,m.wall,s*1.186,.68,(q+z-.60)/2,.01);q=z+.60}if(hi>q)box(p,.04,.64,hi-q,m.wall,s*1.186,.68,(q+hi)/2,.01);}if(hi-lo>.70){const zz=(lo+hi)/2;for(const z of [lo+.08,hi-.08]){if(axles.every(a=>Math.abs(a-z)>.75))box(p,.012,.39,.015,m.frame,s*1.264,.76,z,.003,'Vertical service seam')}if(axles.every(a=>Math.abs(a-zz)>1.0)){box(p,.014,.018,Math.max(.35,hi-lo-.16),m.frame,s*1.265,.55,zz,.003,'Side service panel seam');box(p,.022,.035,.15,m.black,s*1.269,.96,zz,.004,'Service hatch handle')}}}
   bar(p,[s*.83,2.48,a+.12],[s*.83,2.48,b-.25],.02,m.pole);
   for(let z=a+.45;z<b-.6;z+=.91){if(isFront&&z>6.85)continue;const o=add(p,new THREE.TorusGeometry(.056,.010,8,14),m.rubber,s*.83,2.31,z);o.name='Hand strap';bar(p,[s*.83,2.48,z],[s*.83,2.38,z],.01,m.rubber);}
   label(p,'BVG',.30,.13,s*1.27,1.04,isFront?5.0:-4.3,s*Math.PI/2,null,'#26282a','Vehicle marking');if(isFront){label(p,'4801',.25,.105,s*1.27,.90,8.52,s*Math.PI/2,null,'#26282a','Fleet number');label(p,'M27  Pankow',.98,.17,s*1.265,2.69,5.06,s*Math.PI/2,'#141b20','#f7f5de','Side destination display')}
  }
  box(p,2.29,.055,b-a-.08,m.wall,0,2.68,(a+b)/2,.02,'Ceiling');
  for(const s of [-1,1])box(p,.14,.025,b-a-.2,m.light,s*.67,2.64,(a+b)/2,.01,'Interior light strip');
  // 48 seat opportunities per Berlin 2018 press release; individual positions estimated.
  const layout=isFront?[[1,[6.45,5.50,4.55,3.60,2.65,1.70,.75,-.25]],[-1,[5.50,.55,-.45]]]:[[1,[-3.13,-4.08,-5.03,-5.98,-6.93,-7.88]],[-1,[-3.13,-4.08,-5.03,-5.98]]];
  for(const [s,rows] of layout)for(const z of rows)for(const x of [.55,.99]){
   const overWheel=axles.some(a=>Math.abs(a-z)<.88);
   seat(p,s*x,z,overWheel?1.26:isFront?.89:1.01,0,false);
  }
  if(!isFront)for(const x of [-.78,-.26,.26,.78])seat(p,x,-8.60,1.16,0,false);
  for(const z of axles.filter(z=>z>a&&z<b))for(const s of [-1,1])box(p,.59,.65,1.18,m.frame,s*.87,.695,z,.12,'Interior wheel housing');
  if(!isFront){const stepFront=doorZ[2]-.65-.08,stepRear=rear+.05;box(p,1.99,.15,stepFront-stepRear,m.floor,0,.415,(stepFront+stepRear)/2,.025,'Rear raised floor');box(p,1.99,.035,.045,m.pole,0,.49,stepFront-.025,.005,'Rear step edge')}
  if(isFront){for(const z of [1.60,1.08])seat(p,-.90,z,.84,Math.PI/2,true);const mark=label(p,'♿',.57,.57,-.61,.375,3.80,0,null,'#f3d54b','Accessible bay marking');mark.rotation.x=-Math.PI/2;const direction=label(p,'↑',.20,.32,-.61,.376,4.25,0,null,'#f3d54b','Wheelchair direction marking');direction.rotation.x=-Math.PI/2;bar(p,[-1.11,.75,3.7],[-1.11,.75,4.45],.027,m.pole);box(p,.14,.59,.78,m.wall,-1.11,.69,4.15,.06,'Wheelchair backrest');box(p,.72,.18,.075,m.black,-.42,2.39,3.30,.025,'Accessible passenger monitor');label(p,'M27  Pankow',.66,.14,-.42,2.39,3.345,0,'#10181d','#e9d694','Accessible passenger information');}
  for(const z of (isFront?[5.9,1.7,-.8]:[-3.3,-5.5,-8.4]))for(const s of [-1,1]){bar(p,[s*.68,.36,z],[s*.68,2.55,z],.022,m.pole);const q=new THREE.Group();q.name='Saloon stop request';q.position.set(s*.68,1.27,z);q.userData.control='stop-request';p.add(q);box(q,.065,.105,.085,m.green,0,0,0,.012);cyl(q,.028,.018,m.green,-s*.038,0,0,'x');label(q,'STOP',.055,.028,-s*.05,0,0,-s*Math.PI/2,null,'#fff');}
  for(const s of [-1,1])box(p,.32,.18,b-a-.1,m.wall,s*.98,2.56,(a+b)/2,.065,'Ceiling air duct');
  for(const z of (isFront?[5.5,.55]:[-4.08,-5.98]))for(const s of [-1,1]){box(p,.033,.075,.09,m.frame,s*1.14,1.09,z,.01,'USB charging socket');box(p,.009,.012,.046,m.black,s*1.119,1.09,z,.003);}
  for(const z of (isFront?[5.2,.3]:[-3.8,-7.0])){box(p,.83,.20,.09,m.black,0,2.49,z,.016);label(p,'M 27  Pankow',.77,.15,0,2.49,z-.05,Math.PI,'#10181d','#e9d694','Passenger information display')}
  return p;
 }
 const f=body('Front body section',...frontRange,true),b=body('Rear body section',...rearRange,false);
 // Curved front mask and windshield; no rail vehicle parts.
 function frontFace(){
  const g=new THREE.Group();g.name='Citaro front';g.position.z=front;root.add(g);
  const profile=(x,y)=>-.22*(x/1.275)**2-.035*Math.max(0,y-1.10)-.09*Math.max(0,.70-y);
  function face(shape,mat,y,d,name){
   const flat=new THREE.ShapeGeometry(shape,14),a=flat.attributes.position,idx=flat.index,v=[],n=[],uv=[];flat.computeBoundingBox();const bounds=flat.boundingBox;
   const at=i=>[a.getX(i),a.getY(i)+y],mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
   const push=([xx,yy])=>{v.push(xx,yy,profile(xx,yy)+d);uv.push((xx-bounds.min.x)/Math.max(.001,bounds.max.x-bounds.min.x),(yy-y-bounds.min.y)/Math.max(.001,bounds.max.y-bounds.min.y));n.push(...new THREE.Vector3(.44*xx/(1.275**2),yy>1.10?.035:yy<.70?-.09:0,1).normalize().toArray())};
   function split(a,b,c,k){if(!k){push(a);push(b);push(c);return}const ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);split(a,ab,ca,k-1);split(ab,b,bc,k-1);split(ca,bc,c,k-1);split(ab,bc,ca,k-1)}
   for(let i=0;i<idx.count;i+=3)split(at(idx.getX(i)),at(idx.getX(i+1)),at(idx.getX(i+2)),2);
   flat.dispose();const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));return add(g,geo,mat,0,0,0,name);
  }
  // Actual GN18 visual references: broad black front band, separate destination above windshield,
  // rounded yellow bumper and swept lamp housings. Local curvature is estimated.
  face(hole(rect(2.51,2.76,.14),2.29,1.94,.075,0,.37),m.yellow,1.60,0,'Yellow front surround');
  face(hole(rect(2.29,1.94,.075),2.16,1.37,.055,0,-.17),m.black,1.97,.012,'Black windshield mask');
  face(rect(2.16,1.37,.055),m.wind,1.80,.019,'Windscreen');
  const dest=label(g,'M27  Pankow',1.91,.20,0,2.68,0,0,'#141b20','#fffdf1','Front destination display');const destMat=dest.material;g.remove(dest);dest.geometry.dispose();face(rect(1.91,.20,.02),destMat,2.68,.016,'Front destination display');
  face(rect(2.48,.20,.08),m.yellow,.34,.012,'Yellow front bumper');
  face(rect(1.68,.085,.025),m.black,.30,.029,'Lower intake');
  const poly=pts=>new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y)));
  for(const s of [-1,1]){
   const light=poly([[s*.76,.49],[s*1.12,.62],[s*1.20,.88],[s*.96,.91],[s*.80,.78],[s*.69,.60]]);
   face(light,m.black,0,.026,'Swept headlamp surround');
   face(poly([[s*.79,.58],[s*1.08,.67],[s*1.14,.84],[s*.96,.86],[s*.83,.75]]),m.steel,0,.032,'Headlamp reflector');
   // Two actual lens centers, not a floating light bar.
   for(const [x,y] of [[.99,.765],[.86,.685]]){const lens=add(g,new THREE.SphereGeometry(.065,20,12),m.head,s*x,y,profile(s*x,y)+.043,'Citaro headlamp lens');lens.scale.set(1,.70,.18)}
   const fog=add(g,new THREE.SphereGeometry(.055,16,10),m.black,s*1.05,.48,profile(s*1.05,.48)+.031,'Fog lamp recess');fog.scale.set(1,.75,.22);
   const ys=[.34,.48,1.11,1.30,2.57,2.77,2.91];
   for(let j=0;j<ys.length-1;j++){const v=ys.slice(j,j+2);skin(g,v.map(y=>[s*1.257,y,-.28]),v.map(y=>[s*1.25,y,profile(s*1.25,y)]),j===3?m.wind:j===2||j===4?blackShell:shell,'Front corner transition')}
   bar(g,[s*1.16,2.53,-.21],[s*1.40,2.58,-.16],.028,m.black).name='Mirror support';box(g,.15,.39,.14,m.black,s*1.40,2.38,-.12,.04,'Exterior mirror');
   bar(g,[s*.14,1.22,profile(s*.14,1.22)+.04],[s*.93,1.44,profile(s*.93,1.44)+.04],.012,m.black);
  }
  const cap=[[-1.24,2.89],[-1.12,3.035],[-.65,3.075],[0,3.095],[.65,3.075],[1.12,3.035],[1.24,2.89]];
  skin(g,cap.map(([x,y])=>[x,y,-.28]),cap.map(([x,y])=>[x,y,profile(x,y)]),shell,'Front roof blend');const fascia=new THREE.Shape([...cap.map(([x,y])=>new THREE.Vector2(x,y)),new THREE.Vector2(1.24,2.88),new THREE.Vector2(-1.24,2.88)]);face(fascia,m.yellow,0,.002,'Front roof fascia');
  const badge=add(g,new THREE.TorusGeometry(.085,.009,8,32),m.steel,0,.78,profile(0,.78)+.032,'Mercedes star rim');
  for(let i=0;i<3;i++){const a=i*2*Math.PI/3;bar(g,[0,.78,profile(0,.78)+.035],[Math.sin(a)*.075,.78+Math.cos(a)*.075,profile(0,.78)+.035],.007,m.steel)}
  label(g,'CITARO',.29,.073,.40,.73,profile(.40,.73)+.038,0,null,'#24292c');
  label(g,'4801',.25,.10,.95,1.00,profile(.95,1.00)+.038,0,null,'#24292c');
  label(g,'B  V  4801',.37,.10,0,.43,profile(0,.43)+.038,0,'#eaeae7','#25282a');
 }
 frontFace();
 const back=new THREE.Group();back.name='Citaro rear';back.position.z=rear;root.add(back);
 const rearShell=add(back,new THREE.ShapeGeometry(hole(rect(2.53,2.72,.12),2.16,.89,.075,0,.69),14),shell,0,1.55,0,'Rear body with open window aperture');rearShell.rotation.y=Math.PI;
 const rearMask=add(back,new THREE.ShapeGeometry(hole(rect(2.16,.89,.075),2.02,.75,.055),12),blackShell,0,2.24,-.012,'Rear window mask');rearMask.rotation.y=Math.PI;
 const rearGlass=add(back,new THREE.ShapeGeometry(rect(2.02,.75,.055),12),m.wind,0,2.24,-.020,'Rear glazing');rearGlass.rotation.y=Math.PI;
 for(const s of [-1,1])skin(back,[[s*1.257,.34,.16],[s*1.257,2.91,.16]],[[s*1.263,.34,0],[s*1.263,2.91,0]],shell,'Rear corner closure');
 const rearCap=[[-1.24,2.89],[-1.12,3.035],[-.65,3.075],[0,3.095],[.65,3.075],[1.12,3.035],[1.24,2.89]];skin(back,rearCap.map(([x,y])=>[x,y,.16]),rearCap.map(([x,y])=>[x,y,0]),shell,'Rear roof blend');const topShape=new THREE.Shape([...rearCap.map(([x,y])=>new THREE.Vector2(x,y)),new THREE.Vector2(1.24,2.89),new THREE.Vector2(-1.24,2.89)]);const rearTop=add(back,new THREE.ShapeGeometry(topShape),shell,0,0,.001,'Rear roof fascia');rearTop.rotation.y=Math.PI;
 label(back,'M27',.60,.19,0,2.24,-.071,Math.PI,'#141b20','#fffdf1','Rear destination display');
 for(const s of [-1,1]){box(back,.22,.65,.065,m.black,s*1.09,1.01,-.02,.04);for(let i=0;i<3;i++)box(back,.13,.14,.02,i===1?m.amber:m.tail,s*1.09,.79+i*.18,-.062,.025,'Rear lamp');}
 box(back,1.02,.62,.025,m.frame,.56,.81,-.025,.035,'Engine hatch');for(let i=0;i<11;i++)box(back,.92,.020,.025,m.black,.56,.57+i*.048,-.045,.004,'Engine ventilation grille');
 label(back,'CITARO',.33,.10,-.62,.70,-.06,Math.PI,null,'#22282a');label(back,'B  V  4801',.37,.10,0,.46,-.07,Math.PI,'#eaeae7','#25282a');
 // Three road axles, realistic sidewall and recessed hubs; no rail bogies.
 for(const [index,z] of axles.entries()){const g=new THREE.Group();g.name='Road axle';g.userData.axle=index+1;g.userData.componentId='citaro-axle-'+(index+1);g.position.z=z;root.add(g);cyl(g,.085,1.96,m.frame,0,.49,0,'x');
  for(const s of [-1,1]){const tire=cyl(g,wheelR,.29,m.tire,s*1.04,.49,0,'x');tire.name='Road tire';const ring=add(g,new THREE.TorusGeometry(.435,.052,12,40),m.tire,s*1.185,.49,0);ring.rotation.y=Math.PI/2;cyl(g,.295,.052,m.steel,s*1.187,.49,0,'x');cyl(g,.185,.045,m.frame,s*1.222,.49,0,'x');cyl(g,.115,.045,m.steel,s*1.242,.49,0,'x');for(let k=0;k<8;k++){const a=k*Math.PI/4;cyl(g,.018,.025,m.steel,s*1.249,.49+Math.cos(a)*.22,Math.sin(a)*.22,'x')}if(index>0)cyl(g,wheelR,.24,m.tire,s*.76,.49,0,'x');}
 }
 const joint=new THREE.Group();joint.name='Articulation gangway';joint.userData.componentId='citaro-articulation';joint.position.z=articulation;root.add(joint);
 box(joint,2.14,.10,.86,m.floor,0,.32,0,.018,'Articulation floor');add(joint,new THREE.CylinderGeometry(.87,.87,.012,48),m.floor,0,.376,0,'Turntable');
 for(let i=0;i<13;i++){const z=-.39+i*.065;for(const s of [-1,1]){box(joint,.09,2.52,.058,m.rubber,s*1.17,1.59,z,.016,'Outer bellows rib');box(joint,.055,2.25,.055,m.frame,s*1.04,1.49,z,.015,'Inner bellows rib')}box(joint,2.42,.09,.058,m.rubber,0,2.86,z,.014)}
 box(joint,2.12,.065,.84,m.wall,0,2.67,0,.02);
 // Left-hand driver desk facing front, separated from passenger area.
 const cab=new THREE.Group();cab.name='Driver workplace';cab.userData.componentId='citaro-driver';root.add(cab);
 box(cab,.75,.30,.62,m.frame,.65,1.05,8.48,.07,'Dashboard base');
 const dash=new THREE.Group();dash.name='Inclined instrument panel';dash.position.set(.66,1.28,8.42);dash.rotation.x=-.45;cab.add(dash);
 box(dash,.78,.34,.10,m.black,0,0,0,.04);
 const instrument=document.createElement('canvas');instrument.width=512;instrument.height=256;const gc=instrument.getContext('2d');gc.fillStyle='#182328';gc.fillRect(0,0,512,256);
 for(const x of [115,397]){gc.strokeStyle='#c2d7d7';gc.lineWidth=4;gc.beginPath();gc.arc(x,128,88,.75*Math.PI,2.25*Math.PI);gc.stroke();for(let i=0;i<=12;i++){const a=(.75+i/8)*Math.PI;gc.beginPath();gc.moveTo(x+Math.cos(a)*73,128+Math.sin(a)*73);gc.lineTo(x+Math.cos(a)*86,128+Math.sin(a)*86);gc.stroke()}gc.strokeStyle='#f0a35f';gc.beginPath();gc.moveTo(x,128);gc.lineTo(x-54,168);gc.stroke()}
 gc.fillStyle='#2d5054';gc.fillRect(207,75,98,112);gc.fillStyle='#e2f0ef';gc.font='40px sans-serif';gc.fillText('0',243,128);gc.font='17px sans-serif';gc.fillText('km/h',232,155);
 const it=new THREE.CanvasTexture(instrument);it.colorSpace=THREE.SRGBColorSpace;const gauges=add(dash,new THREE.PlaneGeometry(.61,.26),new THREE.MeshBasicMaterial({map:it}),0,0,-.061,'Instrument display');gauges.rotation.y=Math.PI;
 const consoleGroup=new THREE.Group();consoleGroup.name='Driver side switch panel';consoleGroup.position.set(.04,1.14,8.23);consoleGroup.rotation.x=-.68;cab.add(consoleGroup);box(consoleGroup,.48,.54,.10,m.frame,0,0,0,.05);
 for(let row=0;row<3;row++)for(let col=0;col<5;col++)box(consoleGroup,.067,.067,.024,m.black,(col-2)*.079,.17-row*.092,-.063,.008,'Rocker switch');
 for(let i=0;i<3;i++){const key=cyl(consoleGroup,.033,.025,m.red,(i-1)*.115,-.165,-.077,'z');key.name='Driver door control';key.userData={control:'driver-door-command',target:'citaro-door-'+(i+1)};label(consoleGroup,String(i+1),.033,.031,(i-1)*.115,-.165,-.092,Math.PI,null,'#fff').userData={control:'driver-door-command',target:'citaro-door-'+(i+1)};}
 box(cab,.29,.19,.075,m.frame,.35,1.57,8.44,.02,'Driver terminal housing');label(cab,'BVG  IBIS',.25,.15,.35,1.57,8.395,Math.PI,'#20343d','#dce9e8','Driver information terminal');
 bar(cab,[.66,.94,8.27],[.66,1.40,8.08],.035,m.frame);const wheel=new THREE.Group();wheel.name='Steering pivot';wheel.position.set(.66,1.40,8.08);wheel.rotation.x=-.85;wheel.userData.cabDrag='steering';cab.add(wheel);const steering=add(wheel,new THREE.TorusGeometry(.225,.026,12,40),m.black,0,0,0,'Steering wheel');steering.userData.cabDrag='steering';box(wheel,.16,.085,.12,m.black,0,0,0,.035).userData.cabDrag='steering';for(const s of [-1,1])bar(wheel,[0,0,0],[s*.20,0,0],.025,m.black).userData.cabDrag='steering';bar(wheel,[0,0,0],[0,-.19,0],.026,m.black).userData.cabDrag='steering';
 const driver=seat(cab,.66,7.65,.91,0);driver.name='Driver seat';box(driver,.29,.16,.13,fabric,0,1.53,-.21,.04);
 box(cab,.045,1.42,.85,m.frame,.12,1.04,7.57,.02,'Driver protective partition');box(cab,.025,.66,.85,m.glass,.12,2.04,7.57,.015,'Driver protective glazing');
 box(cab,.81,1.22,.075,m.wall,.65,.96,7.13,.015,'Rear driver partition');box(cab,.81,.81,.045,m.glass,.65,1.98,7.13,.015,'Rear driver glazing');
 box(cab,.30,.14,.28,m.frame,.20,1.12,8.05,.025,'Ticket terminal');box(cab,.29,.19,.075,m.frame,.98,1.72,8.37,.024,'Door surveillance monitor');label(cab,'TÜR 2 | TÜR 3',.25,.14,.98,1.72,8.326,Math.PI,'#182529','#c9dad6','Driver door camera display');label(cab,'BVG',.23,.12,.20,1.24,7.92,Math.PI,'#162226','#d9e7db','Driver terminal');
 for(const z of [3.7,-5.0]){box(root,1.64,.10,2.22,m.white,0,3.063,z,.045,'Roof air conditioning');for(let j=0;j<10;j++)box(root,.94,.012,.025,m.frame,0,3.114,z-.90+j*.20);for(const s of [-1,1])box(root,.02,.065,1.61,m.frame,s*.82,3.06,z,.005,'HVAC side grille');}
 root.userData={finish,revision:5,prototype:true,dimensions:CITARO_DIMENSIONS,doorZ,axles};root.updateMatrixWorld(true);return root;
}
