import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {makeVehicleFinish} from './br481-finish.js';
import {createSBahnPaint} from './sbahn-visual-style.js?v=1';
// Independent H97-inspired reconstruction. Local shape and equipment dimensions estimated.
export const H_DIMENSIONS=Object.freeze({length:98.74,width:2.65,railGauge:1.435,bogieWheelbase:1.8,bogieCenters:9.5,floor:.95,doorWidth:1.6});
export function createH(){
 const finish=makeVehicleFinish(),cache=new Map(),std=(color,roughness=.65,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const m={yellow:createSBahnPaint(0xe9b600),black:std(0x171b1e,.38),roof:std(0x8c9090,.7,.25),rubber:std(0x222525,.88),frame:std(0x414649,.67,.4),steel:std(0xa6acae,.33,.8),wall:std(0xe4e3db,.81),floor:std(0x777772,.94),pole:std(0xeac422,.45,.12),glass:new THREE.MeshPhysicalMaterial({color:0xaac0c9,transparent:true,opacity:.26,depthWrite:false,side:THREE.DoubleSide,roughness:.12,clearcoat:1}),wind:new THREE.MeshPhysicalMaterial({color:0x344c56,transparent:true,opacity:.53,depthWrite:false,side:THREE.DoubleSide,roughness:.1,clearcoat:1}),lamp:new THREE.MeshStandardMaterial({color:0xfff0d7,emissive:0xffe6bc,emissiveIntensity:1.5}),tail:new THREE.MeshStandardMaterial({color:0xd01b27,emissive:0xa91a20,emissiveIntensity:.9}),light:new THREE.MeshStandardMaterial({color:0xfff9ec,emissive:0xfff7e6,emissiveIntensity:.7})};
 for(const k of ['yellow','roof','frame','steel','black'])finish.apply(m[k],{dirt:k==='frame'?.48:.21,micro:.12});
 function add(p,g,mat,x=0,y=0,z=0,name=''){const o=new THREE.Mesh(g,mat);o.position.set(x,y,z);o.name=name;o.castShadow=!mat.transparent;o.receiveShadow=true;p.add(o);return o}
 function box(p,w,h,d,mat,x,y,z,r=0,name=''){const k=[w,h,d,r].join('/');if(!cache.has(k))cache.set(k,r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2,h/2,d/2)):new THREE.BoxGeometry(w,h,d));return add(p,cache.get(k),mat,x,y,z,name)}
 function cyl(p,r,h,mat,x,y,z,axis='y'){const k='c/'+r+'/'+h;if(!cache.has(k))cache.set(k,new THREE.CylinderGeometry(r,r,h,24));const o=add(p,cache.get(k),mat,x,y,z);if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;return o}
 function bar(p,a,b,r,mat){const v=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(v);const o=cyl(p,r,d.length(),mat,...v.addScaledVector(d,.5).toArray());o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o}
 function rect(w,h,r=.05){const s=new THREE.Shape(),x=-w/2,y=-h/2;r=Math.min(r,w/2,h/2);s.moveTo(x+r,y);s.lineTo(-x-r,y);s.quadraticCurveTo(-x,y,-x,y+r);s.lineTo(-x,-y-r);s.quadraticCurveTo(-x,-y,-x-r,-y);s.lineTo(x+r,-y);s.quadraticCurveTo(x,-y,x,-y-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
 function hole(shape,w,h,r,dx=0,dy=0){shape.holes.push(new THREE.Path(rect(w,h,r).getPoints(10).map(v=>new THREE.Vector2(v.x+dx,v.y+dy))));return shape}
 function side(p,s,shape,mat,x,y,z,inside=false,name=''){const o=add(p,new THREE.ShapeGeometry(shape,10),mat,s*x,y,z,name);o.rotation.y=s*Math.PI/2+(inside?Math.PI:0);return o}

 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');ctx.fillStyle='#414447';ctx.fillRect(0,0,256,256);let seed=480;for(let i=0;i<900;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=seed%256;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const y=seed%256;ctx.fillStyle=['#a2a3a1','#777c7d','#d3d0c8'][i%3];ctx.fillRect(x,y,2+i%4,1+i%3)}const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;const fabric=std(0xffffff,.94);fabric.map=tex;
 function display(p,text,w,h,x,y,z,rot=0){const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');g.fillStyle='#141b20';g.fillRect(0,0,512,96);g.fillStyle='#f0e2bc';g.font='bold 54px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,48);const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;const o=add(p,new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map}),x,y,z);o.rotation.y=rot;return o}
 const pitch=16.4,end=7.95;
 const shellPaint=m.yellow.clone();shellPaint.side=THREE.DoubleSide;finish.apply(shellPaint,{dirt:.21,micro:.12});
 function skin(p,a,b,mat,name){const v=[],ix=[];for(let i=0;i<a.length;i++)v.push(...a[i],...b[i]);for(let i=0;i<a.length-1;i++){const j=i*2;ix.push(j,j+1,j+2,j+2,j+1,j+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return add(p,g,mat,0,0,0,name)}
 function front(p,tail){
  const g=new THREE.Group();g.name='Full driver cab';g.position.z=end;p.add(g);
  // H front: broad black three-part mask, center emergency door, yellow tapered cheeks.
  const shape=pts=>new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y)));
  const profile=(x,y)=>.06-.025*(x/1.325)**2-.075*Math.max(0,y-1.6);
  const f=(s,mat,z=.06,name='')=>{const geom=new THREE.ShapeGeometry(s,12),pos=geom.attributes.position;for(let i=0;i<pos.count;i++)pos.setZ(i,profile(pos.getX(i),pos.getY(i))+z-.06);geom.computeVertexNormals();return add(g,geom,mat,0,0,0,name)};
  const outline=shape([[-1.30,.99],[-1.31,2.52],[-1.14,3.04],[-.91,3.12],[.91,3.12],[1.14,3.04],[1.31,2.52],[1.30,.99]]);
  const mask=shape([[-1.12,1.08],[-1.16,2.48],[-.98,2.96],[.98,2.96],[1.16,2.48],[1.12,1.08]]);
  outline.holes.push(new THREE.Path(mask.getPoints()));f(outline,m.yellow,.06,'Yellow cab surround');
  const center=rect(.67,1.06,.045);const centerAt=center.getPoints().map(v=>new THREE.Vector2(v.x,v.y+2.32));mask.holes.push(new THREE.Path(centerAt));
  for(const s of [-1,1]){
   const win=shape([[s*.39,1.67],[s*1.03,1.89],[s*1.04,2.53],[s*.91,2.71],[s*.39,2.71]]);
   mask.holes.push(new THREE.Path(win.getPoints()));f(win,m.wind,.075,'Cab side windscreen');
   const cheek=shape([[s*.39,1.09],[s*1.10,1.09],[s*1.11,1.86],[s*.39,1.56]]);f(cheek,m.yellow,.086,'Yellow lower cheek');
   const light=shape([[s*.52,1.32],[s*.99,1.39],[s*.99,1.69],[s*.52,1.50]]);f(light,tail?m.tail:m.lamp,.097,'End light');
   bar(g,[s*.50,2.10,.10],[s*.84,2.60,.10],.012,m.rubber);
  }
  f(mask,m.black,.071,'Front mask');
  f(new THREE.Shape(centerAt),m.wind,.078,'Central removable windscreen');
  const dest=display(g,tail?'':'U5  Hönow',1.45,.14,0,2.91,profile(0,2.91)+.025);dest.rotation.x=.075;dest.name=tail?'Inactive destination display':'Destination display';
  for(const s of [-1,1]){
   const ys=[.99,1.6,2.52,2.83];const xx=y=>s*(y>2.52?1.31-(y-2.52)*.33:1.30);
   skin(g,ys.map(y=>[s*1.3225,y,-.27]),ys.map(y=>[xx(y),y,profile(xx(y),y)]),shellPaint,'Cab side transition');
  }
  const roof=[[-1.325,2.83],[-1.25,2.98],[-1.03,3.08],[-.60,3.13],[0,3.15],[.60,3.13],[1.03,3.08],[1.25,2.98],[1.325,2.83]];
  skin(g,roof.map(([x,y])=>[x,y,-.27]),roof.map(([x,y])=>[x*.99,y-.03,profile(x*.99,y-.03)]),shellPaint,'Cab roof transition');
  box(g,2.62,.16,.33,m.frame,0,.96,.08,.05);
  box(g,.33,.22,.46,m.steel,0,.65,.19,.04,'Outer coupler');
  cyl(g,.095,.16,m.frame,0,.65,.32,'z');
  // H series glazed partition: open window apertures, not an opaque wall.
  const partition=rect(2.36,1.99,.025);for(const x of [-.78,0,.78])hole(partition,.66,1.04,.04,x,.36);
  const wall=add(g,new THREE.ShapeGeometry(partition,12),m.wall,0,1.95,-1.94,'Glazed cab partition');wall.material.side=THREE.DoubleSide;
  for(const x of [-.78,0,.78])add(g,new THREE.ShapeGeometry(rect(.66,1.04,.04),12),m.glass,x,2.31,-1.94,'Cab partition glazing');
  box(g,2.20,.17,.55,m.frame,0,1.54,-.27,.04);
  box(g,1.94,.30,.10,m.black,0,1.76,-.10,.03);
  for(const x of [-.60,0,.60])box(g,.43,.20,.025,m.steel,x,1.79,-.17,.012);
  const pivot=new THREE.Group();pivot.name='Controller pivot';pivot.position.set(.35,1.63,-.44);pivot.userData.cabDrag='power';g.add(pivot);bar(pivot,[0,0,0],[0,.24,-.10],.02,m.steel).userData.cabDrag='power';box(pivot,.07,.07,.08,m.black,0,.24,-.10,.02,'Controller grip').userData.cabDrag='power';
  cyl(g,.18,.35,m.frame,.20,1.13,-1.15);box(g,.48,.13,.48,m.black,.20,1.37,-1.15,.06);box(g,.47,.56,.14,m.black,.20,1.69,-1.36,.06);
  box(g,2.1,.05,1.72,m.wall,0,2.95,-1.12,.02);
 }
 function car(root,index){
  const cab=index===0||index===5,tail=index===5;
  const p=new THREE.Group();p.name=cab?'H end car':'H intermediate car';p.userData.car=true;p.position.z=(2.5-index)*pitch;p.rotation.y=tail?Math.PI:0;root.add(p);
  const ds=cab?[-5.25,-.65,3.75]:[-5,0,5],lo=-7.90,hi=cab?5.90:7.90;
  box(p,2.57,.14,15.9,m.floor,0,.88,0,.015);
  for(const s of [-1,1]){
   const opens=ds.map(z=>({z,w:1.6,door:true}));const ranges=[];let edge=-end;
   for(const z of ds){ranges.push([edge,z-.8]);edge=z+.8}ranges.push([edge,end]);
   for(const [a,b] of ranges){const stop=cab?Math.min(b,hi):b;const w=Math.min(stop-a-.30,2.30);if(w>.4)opens.push({z:(a+stop)/2,w,door:false})}
   if(cab)opens.push({z:6.93,w:.79,driver:true});
   opens.sort((a,b)=>a.z-b.z);
   const panel=(a,b,y0,y1,mat)=>{if(b-a>.001)box(p,.055,y1-y0,b-a,mat,s*1.295,(y0+y1)/2,(a+b)/2)};
   edge=-end;
   for(const {z,w,door,driver} of opens){const a=z-w/2,b=z+w/2;panel(edge,a,.95,2.83,m.yellow);panel(a,b,2.71,2.83,m.yellow);
    if(driver){
     const q=new THREE.Group();q.position.set(0,0,z);q.name='Driver access door';p.add(q);
     const seal=hole(rect(w,1.76,.025),w-.025,1.735,.02);side(q,s,seal,m.rubber,1.323,1.83,0);
     side(q,s,hole(rect(w-.025,1.735,.02),.51,.85,.025,0,.285),m.yellow,1.321,1.83,0,false,'Driver door exterior panel');
     side(q,s,hole(rect(.55,.89,.025),.51,.85,.022),m.black,1.325,2.115,0,false,'Driver window frame');
     side(q,s,rect(.51,.85,.022),m.wind,1.296,2.115,0,false,'Driver side window');
     side(q,s,hole(rect(w-.025,1.735,.02),.51,.85,.025,0,.285),m.wall,1.264,1.83,0,true);
     box(q,.022,.023,.47,m.black,s*1.323,2.14,0,.004);
     box(q,.028,.12,.025,m.black,s*1.333,1.57,-.29,.004);
     box(q,.035,.025,.085,m.black,s*1.345,1.60,-.26,.004);
     bar(q,[s*1.334,1.40,.30],[s*1.334,1.72,.30],.018,m.black);
     box(q,.020,.20,.030,m.black,s*1.326,1.46,.21,.005);
     // No saloon glazing extends beyond the partition into this cab aperture.
    }else if(door){
     const d=new THREE.Group();d.name='Passenger doorway';d.position.z=z;d.userData={side:s,openingWidth:w};p.add(d);
     for(const k of [-1,1]){
      const start=d.children.length,lw=w/2-.012,z=k*w/4;
      const windowShape=(margin,mirror=1)=>{const a=lw/2-margin,inner=s*k*mirror;const q=new THREE.Shape();q.moveTo(-a,.66);q.lineTo(a,.66);q.lineTo(a,inner===1?-.61:-.36);q.lineTo(-a,inner===-1?-.61:-.36);q.closePath();return q};
      const outer=rect(lw,1.76,.035);outer.holes.push(new THREE.Path(windowShape(.105).getPoints()));
      side(d,s,outer,m.yellow,1.315,1.83,z,false,'H door exterior leaf');
      const lining=rect(lw,1.76,.035);lining.holes.push(new THREE.Path(windowShape(.105,-1).getPoints()));
      side(d,s,lining,m.wall,1.267,1.83,z,true,'H door interior leaf');
      const gasket=windowShape(.105);gasket.holes.push(new THREE.Path(windowShape(.132).getPoints().map(v=>new THREE.Vector2(v.x,v.y*.96))));
      side(d,s,gasket,m.rubber,1.319,1.83,z,false,'H tapered door gasket');
      side(d,s,windowShape(.125),m.glass,1.29,1.83,z,false,'H tapered door glazing');for(const part of d.children.slice(start))part.userData.doorLeaf=k;
     }
     box(d,.02,1.76,.018,m.rubber,s*1.318,1.83,0).userData.doorSeal=true;
     // Visual reference: two circular controls near the meeting edge of a leaf.
     // Upper control's exact function/variant is intentionally not assigned.
     const green=std(0x279d54,.43),yellow=std(0xe9c12b,.45),dark=std(0x25282a,.36),red=std(0xb72328,.59);
     const buttonZ=-s*.18;
     const controls=new THREE.Group();controls.name='H passenger controls';d.add(controls);
     for(const inside of [false,true]){
      const normal=inside?-s:s,x=s*(inside?1.27:1.319),tag=inside?'interior':'exterior';
      const open=cyl(controls,.047,.012,green,x,1.66,buttonZ,'x');open.name='H '+tag+' door button';
      cyl(controls,.030,.009,yellow,x+normal*.010,1.66,buttonZ,'x');
      const upper=cyl(controls,.043,.012,yellow,x,2.24,buttonZ,'x');upper.name='H '+tag+' upper control';
      cyl(controls,.028,.009,dark,x+normal*.010,2.24,buttonZ,'x');
      for(const y of [1.66])for(const k of [-1,1]){
       bar(controls,[x+normal*.016,y+.009,buttonZ+k*.008],[x+normal*.016,y,buttonZ+k*.016],.0025,dark);
       bar(controls,[x+normal*.016,y,buttonZ+k*.016],[x+normal*.016,y-.009,buttonZ+k*.008],.0025,dark);
      }
     }
     box(d,.12,.025,1.58,m.steel,s*1.26,.955,0,.007,'Door threshold');
     // A distinct alarm housing with an integrated rectangular pull loop.
     const alarm=new THREE.Group();alarm.name='BVG alarm handle';alarm.position.set(s*1.23,2.47,-s*.94);d.add(alarm);
     box(alarm,.04,.16,.13,red,0,0,0,.012);
     for(const k of [-1,1])bar(alarm,[-s*.025,-.075,k*.049],[-s*.048,-.139,k*.049],.012,red);
     bar(alarm,[-s*.048,-.139,-.049],[-s*.048,-.139,.049],.012,red);
     const label=document.createElement('canvas');label.width=128;label.height=64;const ac=label.getContext('2d');ac.fillStyle='#b72328';ac.fillRect(0,0,128,64);ac.fillStyle='#fff4e5';ac.font='bold 34px sans-serif';ac.textAlign='center';ac.fillText('Alarm',64,42);const at=new THREE.CanvasTexture(label);at.colorSpace=THREE.SRGBColorSpace;
     const face=add(alarm,new THREE.PlaneGeometry(.112,.056),new THREE.MeshBasicMaterial({map:at}),-s*.021,.035,0,'Alarm label');face.rotation.y=-s*Math.PI/2;
     // Separate communication panel; form and local dimensions are estimated.
     const speaker=new THREE.Group();speaker.name='BVG communication panel';speaker.position.set(s*1.245,1.99,-s*.94);d.add(speaker);
     box(speaker,.022,.18,.10,m.wall,0,0,0,.008);
     for(let k=0;k<5;k++)box(speaker,.006,.008,.063,m.black,-s*.014,.055-k*.016,0,.001);
     // Distinct emergency release cover, visual placeholder only.
     const cover=box(d,.026,.13,.11,red,s*1.245,2.43,s*.94,.008,'BVG emergency release cover');
     box(d,.008,.095,.075,m.wall,s*1.229,2.43,s*.94,.003);
     // No interactive emergency or door functionality during graphics phase.
    }else{
     panel(a,b,.95,1.66,m.yellow);panel(a,b,2.64,2.71,m.yellow);
     side(p,s,hole(rect(w,.98,.02),w-.12,.88,.07),m.black,1.318,2.15,z);
     side(p,s,rect(w-.12,.88,.07),m.glass,1.29,2.15,z,false,'Saloon side glazing');
     if(s===1)box(p,.023,.025,w-.15,m.black,s*1.32,2.38,z,.004,'Saloon hopper window divider');
     side(p,s,hole(rect(w,.98,.02),w-.12,.88,.07),m.wall,1.264,2.15,z,true,'Saloon inner window surround');
    }edge=b;
   }panel(edge,cab?end-.27:end,.95,2.83,m.yellow);
   const seatRanges=[];let start=lo;for(const z of ds){seatRanges.push([start,z-.84]);start=z+.84}seatRanges.push([start,hi]);
   const counts=cab?[3,5,5,3]:[4,5,5,4];
   for(let j=0;j<seatRanges.length;j++){const [a,b]=seatRanges[j],n=counts[j],step=(b-a)/n;for(let k=0;k<n;k++){const q=new THREE.Group();q.name=(j===0||j===3)&&k<(cab?1:2)?'Folding longitudinal seat':'Longitudinal seat';q.position.set(s*1.04,0,a+(k+.5)*step);p.add(q);box(q,.46,.095,Math.min(.45,step-.018),fabric,0,1.36,0,.035);box(q,.10,.53,Math.min(.45,step-.018),fabric,s*.20,1.64,0,.035);box(q,.35,.08,Math.min(.45,step-.018),m.frame,0,1.27,0,.02);if(q.name==='Folding longitudinal seat')box(q,.075,.12,Math.min(.38,step-.03),m.steel,s*.19,1.24,0,.01,'Folding seat hinge');else bar(q,[s*.18,1.26,0],[s*.21,.98,0],.025,m.steel)}}
   // Interior lower wall panels and window ledges are aligned with the actual apertures.
   let sillStart=lo;for(const z of ds){const b=z-.84;if(b>sillStart)box(p,.055,.69,b-sillStart,m.wall,s*1.25,1.30,(sillStart+b)/2,.01);sillStart=z+.84}if(hi>sillStart)box(p,.055,.69,hi-sillStart,m.wall,s*1.25,1.30,(sillStart+hi)/2,.01);
   bar(p,[s*.86,2.60,lo+.18],[s*.86,2.60,hi-.18],.019,m.pole);
   for(const z of ds)for(const dz of [-.85,.85]){const k=z+dz;bar(p,[s*1.11,.96,k],[s*.82,1.15,k],.022,m.pole);bar(p,[s*.82,1.15,k],[s*.82,2.62,k],.022,m.pole);box(p,.35,.85,.025,m.glass,s*1.08,1.91,k,.008)}
   box(p,.10,.025,hi-lo,m.light,s*.99,2.69,(hi+lo)/2,.01);
   for(let z=lo+.6;z<hi-.2;z+=.85){const o=add(p,new THREE.TorusGeometry(.056,.010,8,16),m.rubber,s*.86,2.47,z);o.name='Hand strap';bar(p,[s*.86,2.60,z],[s*.86,2.51,z],.01,m.rubber)}
  }
  box(p,2.45,.06,hi-lo,m.wall,0,2.77,(hi+lo)/2,.015);
  const cross=[[-1.325,2.83],[-1.25,2.98],[-1.03,3.08],[-.60,3.13],[0,3.15],[.60,3.13],[1.03,3.08],[1.25,2.98],[1.325,2.83]],v=[],ix=[];
  for(const z of [-end,cab?end-.27:end])for(const [x,y] of cross)v.push(x,y,z);for(let i=0;i<8;i++)ix.push(i,i+9,i+1,i+1,i+9,i+10);const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.setIndex(ix);geo.computeVertexNormals();m.roof.side=THREE.DoubleSide;add(p,geo,m.roof);
  box(p,2.35,.17,15.6,m.frame,0,.71,0,.035);
  for(const z of [-2.9,0,2.9])box(p,1.55,.37,1.35,m.frame,0,.48,z,.04);
  for(const z of [-4.75,4.75]){const b=new THREE.Group();b.name='Bogie';b.position.z=z;p.add(b);box(b,1.96,.21,2.25,m.frame,0,.54,0,.04);for(const d of [-.9,.9]){cyl(b,.065,1.85,m.steel,0,.36,d,'x');for(const s of [-1,1]){cyl(b,.36,.13,m.frame,s*.78,.36,d,'x');cyl(b,.31,.025,m.steel,s*.85,.36,d,'x');cyl(b,.12,.19,m.rubber,s*.96,.67,d);}}for(const s of [-1,1])box(b,.17,.08,.28,m.frame,s*1.20,.29,0,.02)}
  const open=z=>{for(const s of [-1,1])box(p,.32,1.86,.13,m.wall,s*1.13,1.88,z,.02);box(p,1.94,.20,.14,m.wall,0,2.78,z,.025)};
  open(-end);if(cab)front(p,tail);else open(end);
  // Modern H97 passenger information: paired ceiling monitors and continuous sightline.
  for(const z of [-3.1,3.1]){
   const monitor=new THREE.Group();monitor.name='Twin passenger display';monitor.position.set(0,2.64,z);monitor.rotation.y=z<0?0:Math.PI;p.add(monitor);
   box(monitor,1.08,.29,.12,m.wall,0,0,0,.027);
   box(monitor,1.01,.24,.025,m.black,0,0,.069,.015);
   display(monitor,'U5 Hönow',.47,.195,-.25,0,.086);
   display(monitor,'Berlin Mobil',.47,.195,.25,0,.086);
  }
 }
 const root=new THREE.Group();root.name='BVG H97 six-car unit';
 for(let i=0;i<6;i++)car(root,i);
 for(let i=1;i<6;i++){const g=new THREE.Group();g.name='Open gangway';g.position.z=(3-i)*pitch;root.add(g);box(g,1.98,.09,.56,m.floor,0,.905,0,.015);box(g,1.98,.07,.56,m.wall,0,2.77,0,.012);for(let j=0;j<9;j++){const z=-.24+j*.06;for(const s of [-1,1])box(g,.10,1.84,.055,m.rubber,s*1.04,1.91,z,.012);box(g,2.18,.09,.055,m.rubber,0,2.83,z,.012)}for(const s of [-1,1])box(g,.035,1.75,.54,m.wall,s*.99,1.85,0,.012,'Gangway interior lining')}
 root.userData={cars:6,finish,prototype:true,exteriorRevision:4};root.updateMatrixWorld(true);return root;
}
