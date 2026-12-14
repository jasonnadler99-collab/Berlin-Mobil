import * as THREE from 'three';

// Original, deterministic procedural texture, not a photograph. R=grime, G=fine roughness.
export function makeVehicleFinish(){
 const size=2048,data=new Uint8Array(size*size*4),tau=Math.PI*2;
 let seed=0x481482;
 const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296};
 const columns=Array.from({length:size},()=>rand()),rows=Array.from({length:size},()=>rand());
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,i=4*(y*size+x);
  const a=.5+.16*Math.sin(tau*(u*7+v*2))+.12*Math.cos(tau*(u*19-v*3))+.09*Math.sin(tau*(u*31+v*11));
  const streak=.23*columns[x]*(.55+.45*Math.sin(tau*(v*2+u*5)));
  data[i]=Math.round(255*THREE.MathUtils.clamp(a+streak+(rand()-.5)*.11,0,1));
  data[i+1]=Math.round(255*THREE.MathUtils.clamp(.50+.23*(rand()-.5)+.12*(rows[y]-.5)+.08*Math.sin(tau*(u*79+v*87)),0,1));
  data[i+2]=0;data[i+3]=255;
 }
 const map=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);map.name='BR481 procedural grime and micro-roughness (2048 px)';map.wrapS=map.wrapT=THREE.RepeatWrapping;map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;map.generateMipmaps=true;map.colorSpace=THREE.NoColorSpace;map.needsUpdate=true;
 const level={value:.65};let treated=0;
 function apply(material,{dirt=.3,micro=.09,low=.8,roof=0,glass=0}={}){
  // World-meter mapping keeps the same material scale across custom front meshes, doors and box parts.
  const key=[dirt,micro,low,roof,glass].join('/');
  material.customProgramCacheKey=()=> 'br481-finish-v1/'+key;
  material.onBeforeCompile=shader=>{
   shader.uniforms.bmSurface={value:map};shader.uniforms.bmWeathering=level;
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vBmWorld;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBmWorld=(modelMatrix*vec4(transformed,1.0)).xyz;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vBmWorld;
uniform sampler2D bmSurface;
uniform float bmWeathering;
vec2 bmSample(vec3 p,float scale){
 vec3 n=abs(normalize(cross(dFdx(p),dFdy(p))));n=pow(n,vec3(3.0));n/=max(dot(n,vec3(1.0)),0.000001);
 return texture2D(bmSurface,p.zy*scale).rg*n.x+texture2D(bmSurface,p.xz*scale).rg*n.y+texture2D(bmSurface,p.xy*scale).rg*n.z;
}`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
vec2 bmCoarse=bmSample(vBmWorld,0.65);
float bmMicro=bmSample(vBmWorld,9.0).g-0.5;
float bmLower=1.0-smoothstep(0.65,2.1,vBmWorld.y);
float bmGrime=clamp(bmWeathering*${dirt.toFixed(3)}*(0.14+${low.toFixed(3)}*bmLower+${roof.toFixed(3)}*smoothstep(2.9,3.55,vBmWorld.y))*bmCoarse.r,0.0,0.65);
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(0.54,0.48,0.40),bmGrime);
diffuseColor.rgb*=1.0+bmMicro*${micro.toFixed(3)};
diffuseColor.a=mix(diffuseColor.a,min(1.0,diffuseColor.a+0.12),bmGrime*${glass.toFixed(3)});`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
roughnessFactor=clamp(roughnessFactor+bmMicro*${micro.toFixed(3)}+bmGrime*0.42,0.04,1.0);`);
  };
  material.needsUpdate=true;treated++;
 }
 return {map,apply,setWeathering(v){if(!Number.isFinite(v))throw Error('Invalid weathering');level.value=THREE.MathUtils.clamp(v,0,1)},get weathering(){return level.value},get materialCount(){return treated}};
}
