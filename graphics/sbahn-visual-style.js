import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

// Shared visual baseline, taken from BR483/484 revision 6.
// Vehicle-specific geometry, trim, upholstery patterns and lighting remain independent.
export const SBAHN_STYLE=Object.freeze({
 version:'sbahn-483-v1',yellow:0xd5ad65,red:0xa81832,
 exposure:.92,background:0x67717a,ground:0x343b40,
 sunColor:0xfff5e8,sunIntensity:2.4,hemisphereIntensity:.65,environmentIntensity:.85,
 paintRoughness:.31,paintMetalness:.08,clearcoat:.76,clearcoatRoughness:.22,
 glassColor:0xb0c3cb,glassOpacity:.26,glassRoughness:.09,windColor:0x263e48,windOpacity:.68,
 pixelRatioCap:2,pixelBudget:3000000
});
export function createSBahnPaint(color){
 return new THREE.MeshPhysicalMaterial({color,roughness:SBAHN_STYLE.paintRoughness,metalness:SBAHN_STYLE.paintMetalness,clearcoat:SBAHN_STYLE.clearcoat,clearcoatRoughness:SBAHN_STYLE.clearcoatRoughness});
}
export function displayPixelRatio(stage){
 return Math.min(window.devicePixelRatio||1,SBAHN_STYLE.pixelRatioCap,Math.sqrt(SBAHN_STYLE.pixelBudget/Math.max(1,stage.clientWidth*stage.clientHeight)));
}
export function createSBahnStudio(stage,{railLength=110}={}){
 const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 renderer.setPixelRatio(displayPixelRatio(stage));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=SBAHN_STYLE.exposure;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;stage.append(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color(SBAHN_STYLE.background);scene.fog=null;
 const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.05);scene.environment=env.texture;scene.environmentIntensity=SBAHN_STYLE.environmentIntensity;room.dispose();pmrem.dispose();
 const sun=new THREE.DirectionalLight(SBAHN_STYLE.sunColor,SBAHN_STYLE.sunIntensity);sun.position.set(13,25,19);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-Math.max(55,railLength/2),right:Math.max(55,railLength/2),top:Math.max(55,railLength/2),bottom:-Math.max(55,railLength/2),near:.5,far:Math.max(90,railLength)});sun.shadow.normalBias=.035;scene.add(sun,new THREE.HemisphereLight(0xd5e6f4,0x55504b,SBAHN_STYLE.hemisphereIntensity));
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(250,250),new THREE.MeshStandardMaterial({color:SBAHN_STYLE.ground,roughness:.96}));ground.rotation.x=-Math.PI/2;ground.position.y=-.09;ground.receiveShadow=true;scene.add(ground);
 const railmat=new THREE.MeshStandardMaterial({color:0x888d90,metalness:.85,roughness:.32});for(const x of [-.718,.718]){const r=new THREE.Mesh(new THREE.BoxGeometry(.075,.08,railLength),railmat);r.position.set(x,-.04,0);r.receiveShadow=true;scene.add(r)}
 function styleInfo(){return {version:SBAHN_STYLE.version,exposure:renderer.toneMappingExposure,background:scene.background.getHex(),ground:ground.material.color.getHex(),sun:sun.intensity,environment:scene.environmentIntensity,hemisphere:scene.children.find(o=>o.isHemisphereLight).intensity}}
 return {renderer,scene,styleInfo};
}
