import * as THREE from 'three';
import {buildingTone} from './city-detail.mjs';
// Generic Berlin-inspired facade material, not photographs of individual buildings.
export function facadeTexture(){
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;const ctx=canvas.getContext('2d');
 ctx.fillStyle='#dedbd2';ctx.fillRect(0,0,128,128);ctx.fillStyle='#b8b2a7';ctx.fillRect(0,0,128,4);ctx.fillRect(0,120,128,8);
 ctx.fillStyle='#eee9dc';ctx.fillRect(28,16,72,88);ctx.fillStyle='#969187';ctx.fillRect(32,19,64,78);ctx.fillStyle='#34444d';ctx.fillRect(37,23,54,70);
 const g=ctx.createLinearGradient(37,23,91,93);g.addColorStop(0,'#778e9c');g.addColorStop(.45,'#4e646f');g.addColorStop(1,'#24343d');ctx.fillStyle=g;ctx.fillRect(40,26,48,64);
 ctx.fillStyle='#d5d4cb';ctx.fillRect(62,23,4,70);ctx.fillRect(37,55,54,4);ctx.fillStyle='#a5a097';ctx.fillRect(25,99,78,5);
 const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}
const tones=[0xffffff,0xdfc9b0,0xd5d4c8,0xc3b3a5,0xe4cabb,0xe8e5d6];
export function separateBuilding(geometry,id){
 const out={walls:null,roof:null};for(const [kind,materialIndex] of [['roof',0],['walls',1]]){
  const groups=geometry.groups.filter(g=>g.materialIndex===materialIndex);if(!groups.length)continue;
  const g=new THREE.BufferGeometry();for(const name of ['position','normal','uv']){const source=geometry.getAttribute(name),a=[];for(const group of groups){const start=group.start*source.itemSize,end=(group.start+group.count)*source.itemSize;for(let i=start;i<end;i++)a.push(source.array[i]);}g.setAttribute(name,new THREE.Float32BufferAttribute(a,source.itemSize));}
  const pos=g.getAttribute('position'),uv=g.getAttribute('uv'),colors=[],color=new THREE.Color(kind==='roof'?0x77736c:tones[buildingTone(id)]);
  for(let i=0;i<pos.count;i++){if(kind==='walls')uv.setXY(i,uv.getX(i)/3.2,uv.getY(i)/3.1);colors.push(color.r,color.g,color.b)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));out[kind]=g;
 }geometry.dispose();return out;
}
