import * as THREE from 'three';
import {SBAHN_STYLE,createSBahnPaint} from './sbahn-visual-style.js?v=1';
import {makeVehicleFinish} from './br481-finish.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Independent visual reconstruction. Published overall dimensions only; detail geometry estimated.
// Source: https://sbahn.berlin/das-unternehmen/fahrzeugpark/baureihe-481/
export const BR481_DIMENSIONS=Object.freeze({length:36.8,width:3.14,height:3.585,railGauge:1.435,wheelDiameter:.82,bogieWheelbase:2.2});
export function createBR481(){
 const root=new THREE.Group();root.name='BR 481/482 – own reconstruction';
 const standard=(color,roughness=.6,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const lacquer=createSBahnPaint;
 const m={yellow:lacquer(SBAHN_STYLE.yellow),red:lacquer(SBAHN_STYLE.red),roof:standard(0x686b69,.73,.45),black:standard(0x1d2325,.43,.12),rubber:standard(0x171b1b,.94),metal:standard(0x92999b,.32,.82),wheel:standard(0x424749,.48,.75),frame:standard(0x363a39,.73,.45),floor:standard(0x777e81,.92),wall:standard(0xc3c6c3,.84),seat:standard(0x22456b,.94),glass:new THREE.MeshPhysicalMaterial({color:SBAHN_STYLE.glassColor,roughness:SBAHN_STYLE.glassRoughness,metalness:0,transparent:true,opacity:SBAHN_STYLE.glassOpacity,depthWrite:false,side:THREE.DoubleSide,clearcoat:1}),wind:new THREE.MeshPhysicalMaterial({color:SBAHN_STYLE.windColor,roughness:SBAHN_STYLE.glassRoughness,metalness:0,transparent:true,opacity:SBAHN_STYLE.windOpacity,depthWrite:false,side:THREE.DoubleSide,clearcoat:1}),lamp:new THREE.MeshStandardMaterial({color:0xfff1d4,emissive:0xffe6bc,emissiveIntensity:1.7,roughness:.23}),tail:new THREE.MeshStandardMaterial({color:0x9d1618,emissive:0x8c1010,emissiveIntensity:.3}),screen:standard(0x151f20,.3),led:new THREE.MeshBasicMaterial({color:0xe9aa36})};
 const finish=makeVehicleFinish();
 for(const [id,options] of Object.entries({
  yellow:{dirt:.24,micro:.12},red:{dirt:.42,micro:.12},
  black:{dirt:.25,micro:.12},roof:{dirt:.45,micro:.12,roof:.9},
  frame:{dirt:.60,micro:.26,low:1.1},wheel:{dirt:.54,micro:.25,low:1.0},
  metal:{dirt:.24,micro:.19,low:.8},rubber:{dirt:.34,micro:.22,low:.85},
  glass:{dirt:.18,micro:.035,low:.45,glass:1},wind:{dirt:.16,micro:.025,low:.3,glass:1}
 }))finish.apply(m[id],options);
 // Layered automotive-style coatings; preserve the real transparent openings.
 // Paint response is shared with the BR483/484; keep the original roof and trim colors.
 for(const mat of [m.glass,m.wind]){mat.ior=1.5;mat.clearcoat=.95;mat.clearcoatRoughness=.08;mat.roughness=SBAHN_STYLE.glassRoughness;mat.metalness=0}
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
   if(dir===1&&z===7.65){openings.push({z:7.54,w:.82,driver:true});continue}if(z-.77>z0&&z+.77<z1)openings.push({z,w:1.54,door:false});
  }
  openings.sort((a,b)=>a.z-b.z);
  function panel(l,r,lo,hi,mat){if(r-l>.001)box(p,.055,hi-lo,r-l,mat,sign*1.537,(lo+hi)/2,(l+r)/2)}
  let edge=z0;
  for(const o of openings){const l=o.z-o.w/2,r=o.z+o.w/2;if(l<edge||r>z1)continue;
   panel(edge,l,1.02,1.61,m.red);panel(edge,l,1.61,3.12,m.yellow);
   panel(l,r,2.99,3.12,m.yellow);
   if(o.driver){
    const border=roundedPath(o.w,1.96,.034);border.holes.push(new THREE.Path(roundedPath(o.w-.055,1.90,.025).getPoints(12)));sideShape(p,sign,border,m.rubber,outer,2.0,o.z).name='Driver access door outline';
    sideShape(p,sign,roundedPath(o.w-.055,.56,.018),m.red,outer-.004,1.32,o.z);
    const top=roundedPath(o.w-.055,1.34,.025),win=roundedPath(o.w-.29,.84,.105);top.holes.push(new THREE.Path(win.getPoints(12).map(v=>new THREE.Vector2(v.x,v.y+.06))));sideShape(p,sign,top,m.yellow,outer-.004,2.27,o.z);
    const seal=roundedPath(o.w-.29,.84,.105);seal.holes.push(new THREE.Path(roundedPath(o.w-.37,.76,.08).getPoints(12)));sideShape(p,sign,seal,m.rubber,outer,2.33,o.z);
    sideShape(p,sign,roundedPath(o.w-.37,.76,.08),m.glass,inner,2.33,o.z).name='Driver access door glazing';
    box(p,.034,.25,.045,m.metal,sign*(outer+.012),1.83,o.z-.29,.012);
   }else if(o.door){
    const firstDoorPart=p.children.length,leafW=o.w/2-.012;
    for(const d of [-1,1]){
     const partStart=p.children.length,z=o.z+d*o.w/4,w=leafW-(d===dir?.045:0);
     const outerDoor=roundedPath(leafW,1.96,.025),window=roundedPath(w-.20,1.03,.095);
     const hole=new THREE.Path(window.getPoints(12).map(v=>new THREE.Vector2(v.x,v.y+.19)));
     outerDoor.holes.push(hole);
     sideShape(p,sign,outerDoor,m.black,outer-.009,2.0,z);
     const insideDoor=roundedPath(leafW,1.96,.025);insideDoor.holes.push(new THREE.Path(window.getPoints(12).map(v=>new THREE.Vector2(v.x,v.y+.19))));const lining=sideShape(p,sign,insideDoor,m.red,inner-.010,2.0,z);lining.rotation.y+=Math.PI;lining.name='Red inner door leaf';
     const insideSeal=roundedPath(w-.20,1.03,.095);insideSeal.holes.push(new THREE.Path(roundedPath(w-.27,.96,.08).getPoints(12)));const gasket=sideShape(p,sign,insideSeal,m.rubber,inner-.013,2.19,z);gasket.rotation.y+=Math.PI;gasket.name='Interior door window seal';
     const seal=roundedPath(w-.20,1.03,.095);seal.holes.push(new THREE.Path(roundedPath(w-.27,.96,.08).getPoints(12)));
     sideShape(p,sign,seal,m.rubber,outer-.006,2.19,z);
     sideShape(p,sign,roundedPath(w-.27,.96,.08),m.glass,inner,2.19,z);
     for(const part of p.children.slice(partStart))part.userData.doorLeaf=d;
    }
    box(p,.022,1.96,.018,m.rubber,sign*outer,2.0,o.z).userData.doorSeal=true;
    cylinder(p,.034,.034,.018,m.metal,sign*outer,1.69,o.z+.54,'x',20);
    const request=cylinder(p,.024,.024,.019,standard(0x35a54c,.4),sign*(outer+.008),1.69,o.z+.54,'x',20);request.name='Exterior door button';request.userData.control='entry-request';const close=cylinder(p,.021,.021,.020,standard(0x4c5560,.5),sign*(inner-.018),1.69,o.z-.54,'x',20);close.name='Passenger close button';close.userData.control='local-close';
    box(p,.10,.032,o.w,m.metal,sign*1.51,1.01,o.z);const doorway=new THREE.Group();doorway.name='Passenger doorway';doorway.userData={side:sign,center:o.z,openingWidth:o.w};const parts=p.children.slice(firstDoorPart);p.add(doorway);for(const part of parts)doorway.add(part);
   }else{
    panel(l,r,1.02,1.61,m.red);
    const skin=new THREE.Shape([new THREE.Vector2(-o.w/2,-.69),new THREE.Vector2(o.w/2,-.69),new THREE.Vector2(o.w/2,.69),new THREE.Vector2(-o.w/2,.69)]);
    skin.holes.push(new THREE.Path(roundedPath(o.w-.06,1.12,.12).getPoints(12)));
    sideShape(p,sign,skin,m.yellow,outer,2.30,o.z);
    const seal=roundedPath(o.w-.06,1.12,.12);seal.holes.push(new THREE.Path(roundedPath(o.w-.17,1.01,.087).getPoints(12)));
    sideShape(p,sign,seal,m.rubber,outer+.001,2.30,o.z);
    sideShape(p,sign,roundedPath(o.w-.17,1.01,.087),m.glass,inner,2.30,o.z);
    const lining=roundedPath(o.w,1.38,.025);lining.holes.push(new THREE.Path(roundedPath(o.w-.17,1.01,.087).getPoints(12)));
    const surround=sideShape(p,sign,lining,m.wall,inner-.018,2.30,o.z);surround.rotation.y+=Math.PI;surround.name='Interior window surround';
    const sill=box(p,.12,.038,o.w-.12,m.wall,sign*1.49,1.755,o.z,.014);sill.name='Interior window sill';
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
   const upperGlass=[[-1.27,2.30],[-1.28,2.90],[-1.15,3.06],[1.15,3.06],[1.28,2.90],[1.26,2.20]];
   face(outline,m.yellow,0,[mask]);face(mask,m.black,.008,[upperGlass]);face(upperGlass,m.wind,.014).name='BR481 upper windscreen';
   for(const x of [-1.12,1.12]){
    cylinder(front,.116,.116,.025,m.black,x,2.01,profile(x,2.01)+.026,'z');
    const lamp=cylinder(front,.086,.086,.032,m.lamp,x,2.01,profile(x,2.01)+.042,'z');lamp.name='Main cab lamp';
   }
  }else{
   // BR 482 has a small auxiliary cab rather than the full driver's windscreen.
   // Flat B-car end, central auxiliary window, separate seals and tail-light clusters.
   const endOutline=[[-1.42,1.53],[-1.53,1.80],[-1.53,2.89],[-1.37,3.16],[-1.08,3.31],[1.08,3.31],[1.37,3.16],[1.53,2.89],[1.53,1.80],[1.42,1.53]];
   const aux=[[-.48,1.96],[-.48,2.87],[.48,2.87],[.48,1.96]],seal=[[-.55,1.89],[-.55,2.94],[.55,2.94],[.55,1.89]];
   face(endOutline,m.yellow,0,[seal]).name='BR482 end skin';face(seal,m.rubber,.008,[aux]);face(aux,m.wind,.014).name='BR482 auxiliary window';
   for(const x of [-1.17,1.17]){
    cylinder(front,.105,.105,.025,m.black,x,1.87,profile(x,1.87)+.023,'z');
    const lamp=cylinder(front,.066,.066,.028,m.tail,x,1.87,profile(x,1.87)+.039,'z');lamp.name='Auxiliary cab lamp';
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
  if(main){const display=add(front,new THREE.PlaneGeometry(1.02,.15),new THREE.MeshBasicMaterial({map:tex}),0,2.99,profile(0,2.99)+.046);display.name='Destination display'}else tex.dispose();
  if(main){
   const pivot=[-.20,2.34,profile(-.20,2.34)+.046],tip=[-.77,2.66,profile(-.77,2.66)+.046];
   bar(front,pivot,tip,.014,m.rubber).name='Windscreen wiper arm';
   const blade=[[-.80,2.42],[-.77,2.66],[-.74,2.90]];
   for(let i=1;i<blade.length;i++){const a=blade[i-1],b=blade[i];bar(front,[...a,profile(...a)+.045],[...b,profile(...b)+.045],.010,m.rubber).name='Windscreen wiper blade'}
  }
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
   const fascia=new THREE.Group();fascia.name='Inclined instrument panel';fascia.position.set(0,1.91,.37);fascia.rotation.x=-.40;inside.add(fascia);box(fascia,2.51,.46,.085,blue,0,0,0,.025);
   for(const x of [-1.03,1.03])box(inside,.45,.53,.57,blue,x,1.38,.03,.055);
   // Gauges and original, non-operational display graphics facing the driver.
   for(const [x,r] of [[-.28,.115],[-.53,.061]]){
    cylinder(fascia,r+.012,r+.012,.018,m.metal,x,.01,-.051,'z',40);
    meshPart('Analog gauge',cylinder(fascia,r,r,.021,dial,x,.01,-.063,'z',40));
    for(let i=0;i<11;i++){const a=-Math.PI*.78+i*Math.PI*1.56/10;const mark=box(fascia,.008,.017,.007,white,x+Math.sin(a)*r*.77,.01+Math.cos(a)*r*.77,-.077);mark.rotation.z=-a}
    bar(fascia,[x,.01,-.082],[x-r*.48,.01+r*.41,-.082],.004,white);
   }
   meshPart('MAZ monitor',box(inside,.43,.33,.105,teal,.88,2.20,.31,.025));
   box(inside,.35,.25,.012,black,.88,2.20,.249,.012);
   box(inside,.25,.15,.008,lit,.88,2.21,.239,.006);
   for(let i=0;i<4;i++)box(inside,.19,.008,.004,black,.88,2.16+i*.029,.233);
   for(let i=0;i<5;i++)box(inside,.031,.023,.009,gray,.72+i*.078,2.086,.238,.003);
   box(fascia,.37,.16,.045,black,.64,.02,-.054,.018);
   for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(fascia,.048,.025,.009,gray,.52+i*.075,-.02+j*.036,-.080,.003);
   for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const x=-1.05+i*.13,y=-.07+j*.10;
    cylinder(fascia,.030,.030,.022,m.metal,x,y,-.051,'z',20);
    cylinder(fascia,.022,.022,.025,j===0?teal:black,x,y,-.066,'z',20);
   }
   // Controls rendered as physical objects only; no driving simulation.
   box(inside,.48,.035,.32,teal,.48,1.78,-.04,.045);
   for(const x of [.33,.60]){
    const pivot=new THREE.Group();pivot.name='Controller pivot';pivot.position.set(x,1.80,-.04);pivot.userData.cabDrag='power';inside.add(pivot);const lever=bar(pivot,[0,0,0],[0,.24,-.15],.018,m.metal);lever.name='Controller lever';lever.userData.cabDrag='power';const grip=box(pivot,.056,.12,.068,black,0,.24,-.15,.025);grip.name='Controller grip';grip.userData.cabDrag='power';
   }
   for(const x of [-.86,-.65,-.44,.91]){cylinder(inside,.033,.033,.019,m.metal,x,1.78,-.19,'y',24);cylinder(inside,.024,.024,.022,teal,x,1.79,-.19,'y',24)}
   cylinder(fascia,.05,.05,.02,m.tail,-1.16,.145,-.057,'z',24);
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
  const p=new THREE.Group();p.name=main?'Wagen BR 481':'Wagen BR 482';p.userData.carClass=main?481:482;p.position.z=center;root.add(p);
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
   const start=p.children.length;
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
   const parts=p.children.slice(start),bogie=new THREE.Group();bogie.name='Bogie';bogie.position.z=bz;p.add(bogie);for(const part of parts){part.position.z-=bz;bogie.add(part)}
  }
  // Modernised passenger saloon: independent reconstruction based on official photographs.
  const lining=standard(0xd8d9d4,.82),skirting=standard(0x838a8b,.76),rail=standard(0xb9c0c3,.31,.72),yellow=standard(0xe4c934,.65),seatBack=standard(0x777e84,.72);
  const seatCanvas=document.createElement('canvas');seatCanvas.width=256;seatCanvas.height=256;const sx=seatCanvas.getContext('2d');sx.fillStyle='#31578e';sx.fillRect(0,0,256,256);
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){sx.fillStyle=(i+j)%2?'#284673':'#3e6296';sx.fillRect(i*16+1,j*16+1,13,13)}
  const seatTex=new THREE.CanvasTexture(seatCanvas);seatTex.colorSpace=THREE.SRGBColorSpace;seatTex.wrapS=seatTex.wrapT=THREE.RepeatWrapping;seatTex.repeat.set(2,2);
  const upholstery=standard(0xffffff,.94);upholstery.map=seatTex;
  const passenger=new THREE.Group();passenger.name=main?'BR481 passenger saloon':'BR482 passenger saloon';p.add(passenger);
  function seat(x,z,facing,fold=false){
   const q=new THREE.Group();q.position.set(x,0,z);q.rotation.y=facing===1?0:Math.PI;passenger.add(q);q.name=fold?'Fold-up seat':'Passenger seat';
   box(q,.45,.095,.43,upholstery,0,1.48,0,.045);let back=box(q,.45,.62,.085,upholstery,0,1.83,-.20,.04);back.rotation.x=-.07;
   box(q,.46,.60,.065,seatBack,0,1.82,-.25,.04);box(q,.38,.07,.35,seatBack,0,1.405,0,.025);
   if(!fold){for(const x of [-.16,.16])bar(q,[x,1.40,0],[x,1.09,-.13],.023,rail)}
   else box(q,.39,.08,.075,rail,0,1.43,-.26,.012);
  }
  // Opposing pairs in longitudinal bays; multipurpose zone intentionally open.
  const bays=[[-7.64,-6.87],[-4.30,-3.34],[-2.28,-1.32],[1.32,2.28],[3.34,4.30],[6.91,7.87]];
  for(const [lo,hi] of bays){
   if(main&&(hi>6.2||lo>0&&hi<5.0))continue;
   for(const sign of [-1,1])for(const x of [.73,1.19]){seat(sign*x,lo,1);seat(sign*x,hi,-1)}
  }
  // Official 2025 ground plan: multipurpose area is in the A-car between the leading and middle doors.
  if(main)for(const side of [-1,1])for(const z of [1.32,1.82,2.32,2.82,3.32,3.82]){
   const q=new THREE.Group();q.position.set(side*1.20,0,z);q.rotation.y=-side*Math.PI/2;passenger.add(q);q.name='Multipurpose fold-up seat';
   box(q,.45,.09,.39,upholstery,0,1.48,0,.04);box(q,.45,.53,.08,upholstery,0,1.77,-.20,.04);box(q,.36,.065,.09,rail,0,1.41,-.22,.01);
  }
  const saloonLo=main?-8.55:-7.9,saloonHi=main?6.35:8.55;
  for(const side of [-1,1]){
   // Interior sill panels are segmented so that doors stay physically open behind their glazing.
   let start=saloonLo;
   for(const dz of [-5.8,0,5.8]){
    const end=Math.min(dz-.74,saloonHi);
    if(end>start){box(passenger,.055,.60,end-start,lining,side*1.49,1.32,(start+end)/2,.012);box(passenger,.06,.07,end-start,skirting,side*1.47,1.045,(start+end)/2,.008)}
    start=Math.max(start,dz+.74);
   }
   if(saloonHi>start){box(passenger,.055,.60,saloonHi-start,lining,side*1.49,1.32,(start+saloonHi)/2,.012);box(passenger,.06,.07,saloonHi-start,skirting,side*1.47,1.045,(start+saloonHi)/2,.008)}
   box(passenger,.09,.17,saloonHi-saloonLo,lining,side*1.43,2.93,(saloonHi+saloonLo)/2,.025);
   bar(passenger,[side*.92,2.76,saloonLo+.2],[side*.92,2.76,saloonHi-.2],.019,rail);
   for(const dz of [-5.8,0,5.8])if(dz>saloonLo&&dz<saloonHi){
    for(const z of [dz-.79,dz+.79]){
     bar(passenger,[side*.57,1.08,z],[side*.57,2.80,z],.024,rail);
     box(passenger,.58,.92,.027,m.glass,side*1.18,2.04,z,.008).name='Vestibule partition glass';
     box(passenger,.58,.055,.04,rail,side*1.18,1.56,z,.012);
     bar(passenger,[side*.89,1.56,z],[side*.89,2.51,z],.015,rail);
    }
    box(passenger,.025,.13,.11,yellow,side*1.47,1.81,dz+.64,.012);
    box(passenger,.026,.13,.10,m.red,side*1.46,2.02,dz+.64,.01);
    box(passenger,.035,.15,.035,rail,side*1.35,2.94,dz,.01);
   }
  }
  box(passenger,2.30,.045,saloonHi-saloonLo,lining,0,3.08,(saloonHi+saloonLo)/2,.018);
  const light=new THREE.MeshStandardMaterial({color:0xf7f5e5,emissive:0xf4f3e8,emissiveIntensity:.75});
  for(const x of [-.54,.54])box(passenger,.065,.022,saloonHi-saloonLo-.15,light,x,3.045,(saloonHi+saloonLo)/2);
  for(const z of [saloonLo+1,(saloonLo+saloonHi)/2,saloonHi-1]){const camera=add(passenger,new THREE.SphereGeometry(.068,20,12,0,Math.PI*2,0,Math.PI/2),m.black,0,3.00,z);camera.rotation.x=Math.PI;camera.name='CCTV camera dome';box(passenger,.18,.04,.18,lining,0,3.06,z,.02)}
  // High-contrast wheelchair marking drawn locally, not a copied photographic asset.
  if(main){
   const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;const ctx=canvas.getContext('2d');ctx.fillStyle='#e7d331';ctx.fillRect(0,0,256,256);ctx.strokeStyle='#263039';ctx.lineWidth=13;ctx.lineCap='round';ctx.beginPath();ctx.arc(116,155,55,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#263039';ctx.beginPath();ctx.arc(114,45,17,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(114,73);ctx.lineTo(120,126);ctx.lineTo(174,126);ctx.lineTo(203,191);ctx.stroke();const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
   const sign=add(passenger,new THREE.PlaneGeometry(.72,.72),new THREE.MeshBasicMaterial({map:tex}),.72,1.083,4.48);sign.rotation.x=-Math.PI/2;sign.name='Wheelchair floor marking';
  }
  cab(p,dir*outer,dir,main);
  // Open gangway: surround geometry instead of a solid plate across the passage.
  const end=-dir*8.60;
  for(const x of [-1.035,1.035])box(p,.73,2.30,.11,m.wall,x,2.16,end,.025);
  box(p,1.34,.32,.11,m.wall,0,3.15,end,.025);
  for(const x of [-.74,.74])box(p,.15,2.10,.42,m.rubber,x,2.10,-dir*8.78,.04);
  box(p,1.63,.18,.42,m.rubber,0,3.15,-dir*8.78,.04);
  box(p,1.35,.09,.44,m.floor,0,1.035,-dir*8.78,.012);
  box(p,.5,.21,.76,m.frame,0,.60,dir*8.88,.055);
  return p;
 }
 car(9.08,1,true);car(-9.08,-1,false);
 // Flexible inter-car passage with folds, and physical couplers.
 const passage=new THREE.Group();passage.name='Open gangway';root.add(passage);
 box(passage,1.40,.10,.96,m.floor,0,1.03,0,.012).name='Open gangway floor';
 box(passage,1.44,.07,.86,m.wall,0,3.04,0,.012);
 for(let i=0;i<11;i++){const z=-.32+i*.064;box(passage,1.76,.10,.055,m.rubber,0,3.10,z,.018);for(const x of [-.85,.85])box(passage,.10,2.0,.055,m.rubber,x,2.10,z,.018)}
 for(const dir of [-1,1])box(root,.34,.23,.38,m.frame,0,.60,dir*18.21,.04);
 root.userData={...BR481_DIMENSIONS,prototype:true,exteriorRevision:4,interiorRevision:5,finish,source:'S-Bahn Berlin official fleet specifications; independently estimated details'};
 return root;
}

// Standard quarter trains: 481 full cab + 482 auxiliary cab.
// Standard half train: 481–482 | 482–481. The three exceptional walk-through
// half trains of series 481.5/482.5 are not represented by this variant.
export function createConsist(cars=2,template=createBR481()){
 if(![2,4,8].includes(cars))throw new RangeError('Nur 2, 4 oder 8 Wagen werden unterstützt.');
 const root=new THREE.Group();root.name=cars===2?'Viertelzug BR 481/482':cars===4?'Halbzug BR 481/482':'Vollzug BR 481/482';
 const unitLength=BR481_DIMENSIONS.length;
 function unit(z,reversed,index){
  const u=new THREE.Group();u.name='Viertelzug';u.userData={quarter:true,reversed};
  // Clone object transforms only; reuse geometry, textures and material finish.
  for(const child of template.children)u.add(child.clone(true));
  u.position.z=z;u.rotation.y=reversed?Math.PI:0;
  u.traverse(o=>{
   if(o.name==='Main cab lamp'||o.name==='Auxiliary cab lamp'){
    const main=o.name==='Main cab lamp';
    o.material=o.material.clone();
    const mode=main?(index===0?'head':index===cars/2-1?'tail':'off'):(cars===2?'tail':'off');
    o.userData.lampMode=mode;
    o.material.color.setHex(mode==='head'?0xfff1d4:mode==='tail'?0x9d1618:0x432829);
    o.material.emissive.setHex(mode==='head'?0xffe6bc:mode==='tail'?0xc11920:0x000000);
    o.material.emissiveIntensity=mode==='head'?1.7:mode==='tail'?.75:0;
   }
   if(index!==0&&o.name==='Destination display'){o.material=o.material.clone();o.material.map=null;o.material.color.setHex(0x111b1b);}
  });
  root.add(u);return u;
 }
 const n=cars/2;
 for(let i=0;i<n;i++)unit((n/2-.5-i)*unitLength,i%2===1,i);
 for(let i=1;i<n;i++){
  const joint=new THREE.Group();joint.name='Scharfenberg-Mittelkupplung';joint.position.z=(n/2-i)*unitLength;
  const steel=new THREE.MeshStandardMaterial({color:0x66696b,metalness:.78,roughness:.48});
  const dark=new THREE.MeshStandardMaterial({color:0x252a2c,metalness:.35,roughness:.8});
  const add=(g,mat,x,y,z)=>{const o=new THREE.Mesh(g,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;joint.add(o);return o};
  // Estimated detail dimensions; center-to-center pitch follows length over couplings.
  add(new THREE.BoxGeometry(.37,.23,.22),steel,0,.60,0);
  for(const sign of [-1,1]){
   const shaft=add(new THREE.CylinderGeometry(.075,.075,.36,20),steel,0,.60,sign*.23);shaft.rotation.x=Math.PI/2;
   add(new THREE.BoxGeometry(.16,.095,.15),dark,.22,.59,sign*.10);
  }
  root.add(joint);
 }
 root.userData={...template.userData,cars,units:cars/2,nominalLength:unitLength*cars/2,interUnitCouplings:cars/2-1};
 root.updateMatrixWorld(true);return root;
}
