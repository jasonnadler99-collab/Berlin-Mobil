/* 0.7.5: local recorded clips and position-dependent traffic audio.
   Clips are edited general transport recordings, not exact Berlin vehicle sound sets. */
(function(root){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const clips={bus:'bus-departure.wav',oldbus:'bus-old-departure.wav',rail:'rail-passby.wav',wind:'wind-recording.wav'};
function acoustics(x,z,v=0,own=0,yaw=0){let d=Math.hypot(x,z),dx=x*Math.cos(yaw)-z*Math.sin(yaw),front=x*Math.sin(yaw)+z*Math.cos(yaw),closing=clamp((own-v)*Math.sign(z||1),-45,45);return {distance:d,gain:1/(1+(d/14)**2),pan:clamp(-dx/(Math.abs(dx)+Math.abs(front)*.42+4),-1,1),rate:clamp(343/(343-closing),.88,1.15)}}
class Spatial{
 constructor(engine){this.engine=engine;this.ctx=null;this.master=null;this.buffers={};this.loading={};this.nodes=new Map();this.seen=new Set();this.old=null;this.wind=null;this.sources=new Set();this.error={};this.berlin=null}
 ensure(){let c=this.engine.ctx;if(!c)return false;if(c===this.ctx&&this.master)return true;this.ctx=c;this.buffers={};this.loading={};this.nodes=new Map();this.seen=new Set();this.sources=new Set();this.old=null;this.wind=null;this.master=c.createGain();this.master.gain.value=0;let comp=c.createDynamicsCompressor();this.master.connect(comp);comp.connect(c.destination);for(let k of Object.keys(clips))this.load(k);return true}
 async load(k){if(this.buffers[k]||this.loading[k]||!this.ctx)return;this.loading[k]=true;try{let c=this.ctx,r=await fetch('assets/audio/'+clips[k]);if(!r.ok)throw Error(r.status);let a=await c.decodeAudioData(await r.arrayBuffer());if(this.ctx===c)this.buffers[k]=a}catch(e){this.error[k]=String(e.message||e)}}
 target(p,v,t=.12){if(p&&this.ctx)p.setTargetAtTime(v,this.ctx.currentTime,t)}
 panNode(){let c=this.ctx;if(c.createStereoPanner){let p=c.createStereoPanner();return {node:p,set:x=>this.target(p.pan,x)}}if(c.createPanner){let p=c.createPanner();p.panningModel='equalpower';p.rolloffFactor=0;return {node:p,set:x=>{if(p.positionX){this.target(p.positionX,x);this.target(p.positionZ,-1)}else p.setPosition(x,0,-1)}}}let p=c.createGain();return {node:p,set:()=>{}}}
 play(key,volume=.25,pan=0,rate=1){let c=this.ctx,b=this.buffers[key];if(!c||!b||!this.master)return false;try{let a=c.createBufferSource(),g=c.createGain(),p=this.panNode();a.buffer=b;a.playbackRate.value=rate;g.gain.value=volume;a.connect(g);g.connect(p.node);p.node.connect(this.master);p.set(pan);this.sources.add(a);a.onended=()=>{this.sources.delete(a);try{a.disconnect();g.disconnect();p.node.disconnect()}catch{}};a.start();return true}catch{return false}}
 vehicle(id){if(this.nodes.has(id))return this.nodes.get(id);let c=this.ctx,o=c.createOscillator(),g=c.createGain(),p=this.panNode();o.type='triangle';g.gain.value=0;o.connect(g);g.connect(p.node);p.node.connect(this.master);o.start();let a={o,g,p};this.nodes.set(id,a);return a}
 stopVehicle(id){let a=this.nodes.get(id);if(!a)return;this.target(a.g.gain,0,.03);try{a.o.stop(this.ctx.currentTime+.14);a.o.onended=()=>{a.o.disconnect();a.g.disconnect();a.p.node.disconnect()}}catch{}this.nodes.delete(id)}
 step(state,cfg){if(!this.ensure())return;let on=!!state&&cfg.sound!==false,volume=clamp(Number(cfg.volume)||0,0,1),enabled=on&&cfg.spatial!==false;this.target(this.master.gain,on?volume:0,.08);
 if(!on){for(let id of [...this.nodes.keys()])this.stopVehicle(id);if(this.wind)this.target(this.wind.g.gain,0);if(this.berlin&&!this.berlin.paused){try{this.berlin.pause()}catch{}}this.old=null;return}
 let candidates=enabled?(state.traffic||[]).map(v=>({...v,a:acoustics(v.x,v.z,v.v*v.dir,state.v,state.yaw||0)})).filter(v=>v.a.distance<100).sort((a,b)=>a.a.distance-b.a.distance).slice(0,5):[],active=new Set(candidates.map(a=>a.id));
 for(let id of [...this.nodes.keys()])if(!active.has(id))this.stopVehicle(id);
 for(let v of candidates){let n=this.vehicle(v.id),frequency=(v.type==='car'?33:v.type==='Bus'?38:60)+v.v*(v.type==='car'?5:8);this.target(n.o.frequency,frequency*v.a.rate);this.target(n.g.gain,(.008+Math.min(.045,v.v*.003))*v.a.gain*(state.inside?.55:1));n.p.set(v.a.pan);
  let k=state.key+'|'+v.id;if(cfg.recordings!==false&&v.type!=='car'&&v.a.distance<24&&v.v>3&&!this.seen.has(k)){if(this.play(v.type==='Bus'?'bus':'rail',.22*v.a.gain,v.a.pan,v.a.rate))this.seen.add(k)}}
 if(this.seen.size>256)this.seen.clear();
 if(cfg.recordings!==false&&this.old&&state.key===this.old.key&&state.type==='Bus'&&this.old.v<.35&&state.v>=.35&&state.power>10)this.play(state.historic?'oldbus':'bus',.23,0,1);
 if(cfg.recordings!==false&&this.buffers.wind&&!this.wind){let c=this.ctx,o=c.createBufferSource(),g=c.createGain();o.buffer=this.buffers.wind;o.loop=true;g.gain.value=0;o.connect(g);g.connect(this.master);o.start();this.wind={o,g}}
 if(this.wind)this.target(this.wind.g.gain,cfg.recordings!==false?Math.min(.10,Math.max(0,state.v-6)*.003)+(state.weather==='Regen'?.018:0):0);
 this.old={key:state.key,v:state.v};
 }
 historicAnnouncement(volume,onError){if(typeof root.Audio!=='function')return false;try{if(this.berlin){this.berlin.pause();this.berlin.currentTime=0}else this.berlin=new root.Audio('assets/audio/berlin/ubahn-door-2004.ogg');this.berlin.volume=clamp(volume,0,1);let p=this.berlin.play();if(p?.catch)p.catch(()=>{try{this.berlin=new root.Audio('https://upload.wikimedia.org/wikipedia/commons/transcoded/5/5d/U-Bahn_Berlin_Zurueckbleiben_bitte.ogg/U-Bahn_Berlin_Zurueckbleiben_bitte.ogg.mp3');this.berlin.volume=clamp(volume,0,1);this.berlin.play().catch(()=>{this.error.berlin='Historische Ansage nicht abrufbar';if(typeof onError==='function')onError()})}catch{if(typeof onError==='function')onError()}});return true}catch{return false}}
}
root.BerlinSpatial075={Spatial,acoustics,clips};
})(typeof window!=='undefined'?window:globalThis);
