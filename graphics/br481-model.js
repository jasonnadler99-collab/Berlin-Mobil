import * as THREE from 'three';
import {makeVehicleFinish} from './br481-finish.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Independent visual reconstruction. Published overall dimensions only; detail geometry estimated.
// Source: https://sbahn.berlin/das-unternehmen/fahrzeugpark/baureihe-481/
export const BR481_DIMENSIONS=Object.freeze({length:36.8,width:3.14,height:3.585,railGauge:1.435,wheelDiameter:.82,bogieWheelbase:2.2});
export function createBR481(){
 const root=new THREE.Group();root.name='BR 481/482 – own reconstruction';
 const standard=(color,roughness=.6,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const lacquer=(color)=>new THREE.MeshPhysicalMaterial({color,roughness:.36,metalness:.18,clearcoat:.65,clearcoatRoughness:.27});
 const m={yellow:lacquer(0xdcc080),red:lacquer(0xb51d32),roof:standard(0x686b69,.73,.45),black:standard(0x1d2325,.43,.12),rubber:standard(0x171b1b,.94),metal:standard(0x92999b,.32,.82),wheel:standard(0x424749,.48,.75),frame:standard(0x363a39,.73,.45),floor:standard(0x777e81,.92),wall:standard(0xc3c6c3,.84),seat:standard(0x22456b,.94),glass:new THREE.MeshPhysicalMaterial({color:0x9ab3bb,roughness:.1,metalness:0,transparent:true,opacity:.32,depthWrite:false,side:THREE.DoubleSide,clearcoat:1}),wind:new THREE.MeshPhysicalMaterial({color:0x263e48,roughness:.12,metalness:.25,transparent:true,opacity:.76,depthWrite:false,side:THREE.DoubleSide,clearcoat:1}),lamp:new THREE.MeshStandardMaterial({color:0xfff1d4,emissive:0xffe6bc,emissiveIntensity:1.7,roughness:.23}),tail:new THREE.MeshStandardMaterial({color:0x9d1618,emissive:0x8c1010,emissiveIntensity:.3}),screen:standard(0x151f20,.3),led:new THREE.MeshBasicMaterial({color:0xe9aa36})};
 const finish=makeVehicleFinish();
 for(const [id,options] of Object.entries({
  yellow:{dirt:.26,micro:.12,low:1.0},red:{dirt:.48,micro:.13,low:1.1},
  black:{dirt:.34,micro:.17,low:.9},roof:{dirt:.52,micro:.23,low:.1,roof:1.25},
  frame:{dirt:.60,micro:.26,low:1.1},wheel:{dirt:.54,micro:.25,low:1.0},
  metal:{dirt:.24,micro:.19,low:.8},rubber:{dirt:.34,micro:.22,low:.85},
  glass:{dirt:.18,micro:.035,low:.45,glass:1},wind:{dirt:.16,micro:.025,low:.3,glass:1}
 }))finish.apply(m[id],options);
 // Layered automotive-style coatings; preserve the real transparent openings.
 m.yellow.roughness=.29;m.red.roughness=.30;
 for(const mat of [m.yellow,m.red]){mat.metalness=.07;mat.clearcoat=.8;mat.clearcoatRoughness=.19;mat.ior=1.48}
 for(const mat of [m.glass,m.wind]){mat.ior=1.5;mat.clearcoat=.95;mat.clearcoatRoughness=.08;mat.roughness=.075;mat.metalness=0}
 const cache=new Map();
 function add(p,g,mat,x=0,y=0,z=0){const o=new THREE.Mesh(g,mat);o.position.set(x,y,z);o.castShadow=!mat.transparent;o.receiveShadow=true;p.add(o);return o}
 function box(p,w,h,d,mat,x,y,z,r=0){const k=[w,h,d,r].join('/');if(!cache.has(k))cache.set(k,r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2,h/2,d/2)):new THREE.BoxGeometry(w,h,d));return add(p,cache.get(k),mat,x,y,z)}
 function cylinder(p,r1,r2,h,mat,x,y,z,axis='y',segments=24){const k=['c',r1,r2,h,segments].join('/');if(!cache.has(k))cache.set(k,new THREE.CylinderGeometry(r1,r2,h,segments));const o=add(p,cache.get(k),mat,x,y,z);if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;return o}
 function bar(p,a,b,r,mat){const v=new THREE.Vector3(...a),w=new THREE.Vector3(...b),d=w.clone().sub(v);const o=cylinder(p,r,r,d.length(),mat,...v.add(w).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o}
 function shell(p,rings,mat){const a=[],ix=[];for(const ring of rings)for(const v of ring)a.push(...v);const n=rings[0].length;for(let i=0;i<rings.length-1;i++)for(let j=0;j<n-1;j++){let k=i*n+j;ix.push(k,k+1,k+n,k+1,k+n+1,k+n)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.setIndex(ix);g.computeVertexNormals();return add(p,g,mat)}
 // Open side apertures: the interior is visible through separate glazing, no opaque box behind it.
 // Shape-defined recessed glazing and doors, with full-height cutouts in the side skin.
 function roundedPath(w,h,r){const p=new THREE.Shape(),x=-w/2,y=-h/2;p.moveTo(x+r,y);p.lineTo(x+w-r,y);p.quadraticCurveTo(x+w,y,x+w,y+r);p.lineTo(x+w,y+h-r);p.quadraticCurveTo(x+w,y+h,x+w-r,y+h);p.lineTo(x+r,y+h);p.quadraticCurveTo(x,y+h,x,y+h-r);p.lineTo(x,y+r);p.quadraticCurveTo(x,y,x+r,y);p.closePath();return p}
 function sideShape(p,sign,shape,mat,x,y,z){const g=new THREE.ShapeGeometry(shape,12);const o=add(p,g,mat,sign*x,y,z);o.rotation.y=sign*Math.PI/2;return o}
 function side(p,sign,z0,z1,dir){
  const outer=1.568,inner=1.546,doors=[-5.8,0,5.8],openings=[];
  for(const z of doors)openings.push({z,w:1.42,door:true});
  for(const z of [-7.65,-3.88,-1.98,1.98,3.88,7.65]){
   if(z-.77>z0&&z+.77<z1)openings.push({z,w:1.54,door:false});
  }
  openings.sort((a,b)=>a.z-b.z);
  function panel(l,r,lo,hi,mat){if(r-l>.001)box(p,.055,hi-lo,r-l,mat,sign*1.537,(lo+hi)/2,(l+r)/2)}
  let edge=z0;
  for(const o of openings){const l=o.z-o.w/2,r=o.z+o.w/2;if(l<edge||r>z1)continue;
   panel(edge,l,1.02,1.61,m.red);panel(edge,l,1.61,3.12,m.yellow);
   panel(l,r,2.99,3.12,m.yellow);
   if(o.door){
    const leafW=o.w/2-.012;
    for(const d of [-1,1]){
     const z=o.z+d*o.w/4,w=leafW-(d===dir?.045:0);
     const outerDoor=roundedPath(leafW,1.96,.025),window=roundedPath(w-.20,1.03,.095);
     const hole=new THREE.Path(window.getPoints(12).map(v=>new THREE.Vector2(v.x,v.y+.19)));
     outerDoor.holes.push(hole);
     sideShape(p,sign,outerDoor,m.black,outer-.009,2.0,z);
     const seal=roundedPath(w-.20,1.03,.095);seal.holes.push(new THREE.Path(roundedPath(w-.27,.96,.08).getPoints(12)));
     sideShape(p,sign,seal,m.rubber,outer-.006,2.19,z);
     sideShape(p,sign,roundedPath(w-.27,.96,.08),m.glass,inner,2.19,z);
    }
    box(p,.022,1.96,.018,m.rubber,sign*outer,2.0,o.z);
    cylinder(p,.034,.034,.018,m.metal,sign*outer,1.69,o.z+.54,'x',20);
    cylinder(p,.022,.022,.019,m.led,sign*(outer+.008),1.69,o.z+.54,'x',20);
    box(p,.10,.032,o.w,m.metal,sign*1.51,1.01,o.z);
   }else{
    panel(l,r,1.02,1.61,m.red);
    const skin=new THREE.Shape([new THREE.Vector2(-o.w/2,-.69),new THREE.Vector2(o.w/2,-.69),new THREE.Vector2(o.w/2,.69),new THREE.Vector2(-o.w/2,.69)]);
    skin.holes.push(new THREE.Path(roundedPath(o.w-.06,1.12,.12).getPoints(12)));
    sideShape(p,sign,skin,m.yellow,outer,2.30,o.z);
    const seal=roundedPath(o.w-.06,1.12,.12);seal.holes.push(new THREE.Path(roundedPath(o.w-.17,1.01,.087).getPoints(12)));
    sideShape(p,sign,seal,m.rubber,outer+.001,2.30,o.z);
    sideShape(p,sign,roundedPath(o.w-.17,1.01,.087),m.glass,inner,2.30,o.z);
   }
   edge=r;
  }
  panel(edge,z1,1.02,1.61,m.red);panel(edge,z1,1.61,3.12,m.yellow);
  box(p,.025,.032,z1-z0,m.rubber,sign*1.555,3.10,(z0+z1)/2);
  box(p,.045,.045,z1-z0,m.red,sign*1.53,1.00,(z0+z1)/2,.01);
 }
 function cab(p,z,dir,main){
  const front=new THREE.Group();front.position.z=z;front.rotation.y=dir===1?0:Math.PI;p.add(front);
  // Curved front plane: side corners and upper screen slope backwards, not a flat cube.
  const profile=(x,y)=>main?.70-.23*Math.pow(Math.abs(x)/1.50,2)-.22*Math.max(0,y-2.13)-.08*Math.max(0,1.3-y):.64-.075*Math.pow(Math.abs(x)/1.50,4)-.055*Math.max(0,y-2.9);
  // Rounded outlines and tessellated surfaces: curved glass and lacquer use the same analytic profile.
  function path(points){const q=new THREE.Shape();const n=points.length;for(let i=0;i<n;i++){const a=points[(i+n-1)%n],b=points[i],c=points[(i+1)%n];const p=[b[0]+(a[0]-b[0])*.20,b[1]+(a[1]-b[1])*.20],r=[b[0]+(c[0]-b[0])*.20,b[1]+(c[1]-b[1])*.20];if(i===0)q.moveTo(...p);else q.lineTo(...p);q.quadraticCurveTo(...b,...r)}q.closePath();return q}
  function face(points,mat,offset=0,holes=[]){
   const shape=path(points);for(const h of holes)shape.holes.push(new THREE.Path(path(h).getPoints(12)));
   const flat=new THREE.ShapeGeometry(shape,12),pos=flat.attributes.position,idx=flat.index,vertices=[],normals=[];
   const push=(x,y)=>{vertices.push(x,y,profile(x,y)+offset);const dx=main?-.46*x/(1.50*1.50):-.30*x*x*x/Math.pow(1.50,4),dy=main?(y>2.13?-.22:y<1.3?.08:0):(y>2.9?-.055:0);normals.push(...new THREE.Vector3(-dx,-dy,1).normalize().toArray())};
   function split(a,b,c,depth){if(!depth){push(...a);push(...b);push(...c);return}const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);split(a,ab,ca,depth-1);split(ab,b,bc,depth-1);split(ca,bc,c,depth-1);split(ab,bc,ca,depth-1)}
   const at=i=>[pos.getX(i),pos.getY(i)];for(let i=0;i<idx.count;i+=3)split(at(idx.getX(i)),at(idx.getX(i+1)),at(idx.getX(i+2)),3);
   flat.dispose();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));return add(front,g,mat)
  }
  const outline=[[-1.42,1.59],[-1.53,1.86],[-1.49,2.90],[-1.33,3.17],[-1.06,3.31],[1.06,3.31],[1.33,3.17],[1.49,2.90],[1.53,1.86],[1.42,1.59],[.47,1.53],[0,1.66],[-.47,1.53]];
  const mask=[[-1.30,1.81],[-1.38,1.99],[-1.34,2.94],[-1.20,3.13],[1.20,3.13],[1.34,2.94],[1.38,1.99],[1.30,1.81],[.47,1.73],[0,1.86],[-.47,1.73]];
  const glass=[[-1.24,1.88],[-1.30,2.00],[-1.27,2.90],[-1.15,3.06],[1.15,3.06],[1.27,2.90],[1.30,2.00],[1.24,1.88],[.47,1.80],[0,1.93],[-.47,1.80]];
  if(main){
   face(outline,m.yellow,0,[mask]);face(mask,m.rubber,.008,[glass]);face(glass,m.wind,.014);
   for(const x of [-1.12,1.12]){
    cylinder(front,.116,.116,.025,m.black,x,2.01,profile(x,2.01)+.026,'z');
    cylinder(front,.086,.086,.032,m.lamp,x,2.01,profile(x,2.01)+.042,'z');
   }
  }else{
   // BR 482 has a small auxiliary cab rather than the full driver's windscreen.
   // Flat B-car end, central auxiliary window, separate seals and tail-light clusters.
   const endOutline=[[-1.42,1.53],[-1.53,1.80],[-1.53,2.89],[-1.37,3.16],[-1.08,3.31],[1.08,3.31],[1.37,3.16],[1.53,2.89],[1.53,1.80],[1.42,1.53]];
   const aux=[[-.48,1.96],[-.48,2.87],[.48,2.87],[.48,1.96]],seal=[[-.55,1.89],[-.55,2.94],[.55,2.94],[.55,1.89]];
   face(endOutline,m.yellow,0,[seal]).name='BR482 end skin';face(seal,m.rubber,.008,[aux]);face(aux,m.wind,.014).name='BR482 auxiliary window';
   for(const x of [-1.17,1.17]){
    cylinder(front,.105,.105,.025,m.black,x,1.87,profile(x,1.87)+.023,'z');
    cylinder(front,.066,.066,.028,m.tail,x,1.87,profile(x,1.87)+.039,'z');
   }
   for(const x of [-.79,.79]){
    const trim=box(front,.018,1.16,.014,m.rubber,x,2.35,profile(x,2.35)+.013,.003);trim.rotation.y=Math.atan(.30*x*x*x/Math.pow(1.50,4));
    box(front,.13,.025,.025,m.metal,x,1.79,profile(x,1.79)+.021,.008);
   }
  }
  const redOutline=[[-1.40,1.02],[-1.52,1.28],[-1.42,1.59],[-.47,1.53],[0,1.66],[.47,1.53],[1.42,1.59],[1.52,1.28],[1.40,1.02],[.57,1.02],[.57,1.38],[-.57,1.38],[-.57,1.02]];
  face(main?redOutline:[[-1.42,1.02],[-1.53,1.30],[-1.42,1.59],[1.42,1.59],[1.53,1.30],[1.42,1.02],[.57,1.02],[.57,1.38],[-.57,1.38],[-.57,1.02]],m.red);
  // Close the notch above the coupling. Only the small mechanical aperture remains below.
  const couplingCover=face([[-.62,1.05],[-.62,1.46],[.62,1.46],[.62,1.05],[.23,1.05],[.23,1.13],[-.23,1.13],[-.23,1.05]],m.red,.008);
  couplingCover.name=main?'BR481 coupler upper cover':'BR482 coupler upper cover';
  box(front,.55,.17,.13,m.frame,0,.98,.46,.025);
  face([[-1.40,1.02],[-1.21,.66],[-.56,.60],[-.56,1.02]],m.frame);
  face([[1.40,1.02],[1.21,.66],[.56,.60],[.56,1.02]],m.frame);
  box(front,1.05,.34,.18,m.frame,0,.98,.44,.03);
  for(const x of [-1.04,1.04]){
   box(front,.48,.21,.17,m.rubber,x,1.19,profile(x,1.19)+.035,.10);
   for(let i=0;i<7;i++)box(front,.38,.012,.023,m.metal,x,1.10+i*.025,profile(x,1.19)+.123,.005);
  }
  box(front,.37,.22,.30,m.metal,0,.81,.70,.055);
  cylinder(front,.082,.082,.18,m.frame,.075,.82,.76,'z',24);
  if(main)box(front,1.10,.17,.025,m.screen,0,2.99,profile(0,2.99)+.028,.02);
  // Procedural destination display, original text, no copied photo or logos.
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;const ctx=canvas.getContext('2d');ctx.fillStyle='#111b1b';ctx.fillRect(0,0,512,96);ctx.font='bold 64px sans-serif';ctx.fillStyle='#ffb43e';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('S5  Westkreuz',256,50);const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  if(main)add(front,new THREE.PlaneGeometry(1.02,.15),new THREE.MeshBasicMaterial({map:tex}),0,2.99,profile(0,2.99)+.046);else tex.dispose();
  if(main){bar(front,[0,1.88,profile(0,1.88)+.055],[-.72,2.45,profile(-.72,2.45)+.055],.014,m.rubber);bar(front,[-.72,2.09,profile(-.72,2.09)+.055],[-.72,2.76,profile(-.72,2.76)+.055],.010,m.rubber)}
  box(front,2.55,.18,.38,m.frame,0,.85,.39,.07);
  // Interior built into the same vehicle, not a separate fake background.
  const inside=new THREE.Group();inside.name=main?'BR481 driver cab':'BR482 auxiliary station';front.add(inside);
  const blue=standard(0x235786,.53,.08),teal=standard(0x33827e,.50,.05),gray=standard(0xb4bdc2,.72),black=standard(0x202527,.65),white=standard(0xe4e7e2,.75);
  const lit=new THREE.MeshBasicMaterial({color:0xb8d3bc}),dial=new THREE.MeshBasicMaterial({color:0x101819});
  const meshPart=(name,obj)=>{obj.name=name;return obj};
  const ceiling=new THREE.MeshStandardMaterial({color:0xe6e7dc,emissive:0xd9e4e6,emissiveIntensity:.3});
  box(inside,2.72,.13,main?2.36:.73,m.floor,0,1.055,main?-.70:.12,.02);
  if(main){
   // Rear wall with closed cab door, side jambs and roof lining.
   box(inside,2.82,2.02,.08,gray,0,2.07,-1.89,.025);
   meshPart('Cab access door',box(inside,.66,1.88,.085,m.red,-.76,2.06,-1.83,.025));
   box(inside,.48,.54,.018,m.wind,-.76,2.57,-1.78,.035);
   box(inside,.095,.028,.075,m.metal,-.51,1.99,-1.75,.008);
   for(const x of [-1.36,1.36]){
    box(inside,.075,.94,1.65,gray,x,1.57,-.66,.025);
    box(inside,.08,.23,1.68,gray,x,2.98,-.66,.025);
   }
   box(inside,2.60,.07,2.2,gray,0,3.09,-.59,.025);
   box(inside,.7,.035,.16,ceiling,0,3.04,-.65,.015);
   // Continuous blue dashboard, inclined instrument fascia, rounded console wings.
   meshPart('Blue dashboard',box(inside,2.62,.21,.65,blue,0,1.65,.075,.08));
   box(inside,2.58,.075,.62,gray,0,1.58,.075,.035);
   const fascia=box(inside,2.51,.46,.085,blue,0,1.91,.37,.025);fascia.rotation.x=-.40;
   for(const x of [-1.03,1.03])box(inside,.45,.53,.57,blue,x,1.38,.03,.055);
   // Gauges and original, non-operational display graphics facing the driver.
   for(const [x,r] of [[-.28,.115],[-.53,.061]]){
    cylinder(inside,r+.012,r+.012,.018,m.metal,x,1.92,.293,'z',40);
    meshPart('Analog gauge',cylinder(inside,r,r,.021,dial,x,1.92,.278,'z',40));
    for(let i=0;i<11;i++){const a=-Math.PI*.78+i*Math.PI*1.56/10;const mark=box(inside,.008,.017,.007,white,x+Math.sin(a)*r*.77,1.92+Math.cos(a)*r*.77,.262);mark.rotation.z=-a}
    bar(inside,[x,1.92,.256],[x-r*.48,1.92+r*.41,.256],.004,white);
   }
   meshPart('MAZ monitor',box(inside,.43,.33,.105,teal,.88,2.20,.31,.025));
   box(inside,.35,.25,.012,black,.88,2.20,.249,.012);
   box(inside,.25,.15,.008,lit,.88,2.21,.239,.006);
   for(let i=0;i<4;i++)box(inside,.19,.008,.004,black,.88,2.16+i*.029,.233);
   for(let i=0;i<5;i++)box(inside,.031,.023,.009,gray,.72+i*.078,2.086,.238,.003);
   box(inside,.37,.16,.045,black,.64,1.93,.273,.018);
   for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(inside,.048,.025,.009,gray,.52+i*.075,1.89+j*.036,.245,.003);
   for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const x=-1.05+i*.13,y=1.84+j*.10;
    cylinder(inside,.030,.030,.022,m.metal,x,y,.285,'z',20);
    cylinder(inside,.022,.022,.025,j===0?teal:black,x,y,.27,'z',20);
   }
   // Controls rendered as physical objects only; no driving simulation.
   box(inside,.48,.035,.32,teal,.48,1.78,-.04,.045);
   for(const x of [.33,.60]){
    const lever=bar(inside,[x,1.80,-.04],[x,2.04,-.19],.018,m.metal);lever.name='Controller lever';
    box(inside,.056,.12,.068,black,x,2.04,-.19,.025);
   }
   for(const x of [-.86,-.65,-.44,.91]){cylinder(inside,.033,.033,.019,m.metal,x,1.78,-.19,'y',24);cylinder(inside,.024,.024,.022,teal,x,1.79,-.19,'y',24)}
   cylinder(inside,.05,.05,.02,m.tail,-.96,2.02,.26,'z',24);
   // Adjustable-looking seat pedestal, cushion, back, headrest and armrests.
   cylinder(inside,.24,.29,.12,m.frame,.27,1.16,-1.06);
   cylinder(inside,.08,.08,.39,m.metal,.27,1.37,-1.06);
   meshPart('Driver seat cushion',box(inside,.54,.15,.53,black,.27,1.62,-1.06,.075));
   const back=box(inside,.52,.62,.16,black,.27,1.96,-1.33,.07);back.rotation.x=.10;
   box(inside,.37,.19,.15,black,.27,2.34,-1.35,.055);
   for(const x of [-.035,.575])box(inside,.07,.07,.38,black,x,1.83,-1.04,.03);
  }else{
   // B-car has a compact covered auxiliary console and equipment cabinets.
   for(const x of [-.98,.98]){box(inside,.73,1.83,.38,gray,x,2.03,.22,.025);box(inside,.54,.025,.025,black,x,2.12,.017,.005)}
   meshPart('Covered auxiliary console',box(inside,.85,.19,.36,gray,0,1.64,.18,.035));
   box(inside,.68,.03,.22,blue,0,1.74,.16,.025);
  }
  // Connect tapered front to the side and roof, using open side glass strips.
  for(const side of [-1,1]){
   const section=(y,x)=>[side*x,y,profile(side*x,y)];
   for(const [lo,hi,mat] of [[1.03,1.61,m.red],[1.61,2.04,m.yellow],[2.04,2.77,main?m.wind:m.yellow],[2.77,3.12,m.yellow]]){
    shell(front,[[[side*1.52,lo,-.01],[side*1.52,hi,-.01]],[section(lo,1.47),section(hi,1.46)]],mat).material.side=THREE.DoubleSide;
   }
  }
  shell(front,[[[-1.52,3.12,0],[-1.20,3.42,0],[0,3.54,0],[1.20,3.42,0],[1.52,3.12,0]],[[-1.29,3.13,.53],[-.91,3.31,.53],[0,3.37,.54],[.91,3.31,.53],[1.29,3.13,.53]]],m.roof).material.side=THREE.DoubleSide;
 }
 function car(center,dir,main){
  const p=new THREE.Group();p.position.z=center;root.add(p);
  const outer=8.40,inner=-8.60,z0=dir===1?inner:-outer,z1=dir===1?outer:-inner;
  box(p,2.94,.18,z1-z0,m.floor,0,.99,(z0+z1)/2,.035);
  for(const sideSign of [-1,1])side(p,sideSign,z0,z1,dir);
  // Crowned roof, continuous curved sections and equipment housings.
  const cross=[[-1.57,3.13],[-1.48,3.26],[-1.27,3.40],[-.85,3.50],[0,3.54],[.85,3.50],[1.27,3.40],[1.48,3.26],[1.57,3.13]];
  shell(p,[z0,z1].map(z=>cross.map(([x,y])=>[x,y,z])),m.roof).material.side=THREE.DoubleSide;
  for(const z of [-4.5,4.5]){box(p,1.35,.10,1.3,m.roof,0,3.535,z,.045);for(let i=0;i<12;i++)box(p,1.15,.016,.026,m.frame,0,3.58,z-.48+i*.083)}
  box(p,2.70,.22,16.9,m.frame,0,.78,0,.045);
  for(const z of [-3.8,0,3.6]){box(p,1.55,.39,1.44,m.frame,0,.53,z,.075);for(const s of [-1,1])for(let i=0;i<8;i++)box(p,.025,.028,1.06,m.metal,s*.79,.39+i*.038,z)}
  for(const bz of [-6.0,6.0]){
   box(p,2.12,.25,2.65,m.frame,0,.63,bz,.045);
   for(const dz of [-1.1,1.1]){
    cylinder(p,.075,.075,2.05,m.metal,0,.41,bz+dz,'x');
    for(const x of [-.78,.78]){
     cylinder(p,.41,.41,.125,m.wheel,x,.41,bz+dz,'x',40);
     cylinder(p,.375,.375,.014,m.metal,x+Math.sign(x)*.069,.41,bz+dz,'x',40);
     cylinder(p,.14,.14,.07,m.frame,x+Math.sign(x)*.10,.41,bz+dz,'x');
     box(p,.23,.22,.35,m.frame,x+Math.sign(x)*.19,.47,bz+dz,.04);
    }
   }
   for(const x of [-.99,.99]){for(const z of [bz-.74,bz+.74]){cylinder(p,.145,.145,.28,m.rubber,x,.79,z,'y',18);for(let k=0;k<4;k++)cylinder(p,.154,.154,.018,m.metal,x,.68+k*.063,z,'y',18)}bar(p,[x,.42,bz-.95],[x,.75,bz-.38],.035,m.metal)}
  }
  // Passenger seating and poles visible through the glazing. Approximate, not measured layout.
  for(const z of [-7.8,-3.7,-2.2,2.2,3.7,7.8].filter(z=>!main||z<6.4))for(const x of [-.94,.94]){
   box(p,.83,.11,.56,m.seat,x,1.47,z,.07);box(p,.83,.64,.105,m.seat,x,1.81,z+.24,.055);box(p,.07,.45,.32,m.metal,x,1.22,z);
  }
  for(const z of [-5.8,0,5.8])for(const x of [-.52,.52])cylinder(p,.023,.023,1.91,m.metal,x,2.10,z);
  box(p,2.30,.045,15.8,m.wall,0,3.08,0,.018);
  const light=new THREE.MeshStandardMaterial({color:0xf7f5e5,emissive:0xf4f3e8,emissiveIntensity:.45});
  for(const x of [-.54,.54])box(p,.065,.022,15.5,light,x,3.045,0);
  cab(p,dir*outer,dir,main);
  box(p,2.7,2.30,.11,m.yellow,0,2.16,-dir*8.6,.12);
  box(p,1.64,2.20,.42,m.rubber,0,2.1,-dir*8.78,.10);
  box(p,.5,.21,.76,m.frame,0,.60,dir*8.88,.055);
  return p;
 }
 car(9.08,1,true);car(-9.08,-1,false);
 // Flexible inter-car passage with folds, and physical couplers.
 for(let i=0;i<11;i++){const z=-.32+i*.064;box(root,1.76,.10,.055,m.rubber,0,3.10,z,.018);for(const x of [-.85,.85])box(root,.10,2.0,.055,m.rubber,x,2.10,z,.018)}
 for(const dir of [-1,1])box(root,.34,.23,.38,m.frame,0,.60,dir*18.21,.04);
 root.userData={...BR481_DIMENSIONS,prototype:true,exteriorRevision:3,finish,source:'S-Bahn Berlin official fleet specifications; independently estimated details'};
 return root;
}
