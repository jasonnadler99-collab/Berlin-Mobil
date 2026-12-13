/* Web Audio: vehicle-dependent dynamic sound. Synthetic profiles, not Berlin field recordings. */
(function(root){
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const profiles={'S-Bahn':[48,7.8,1.0,1.0],'U-Bahn':[63,8.8,.85,1.1],'Straßenbahn':[72,11.0,.95,.8],Bus:[32,3.8,1.35,.65],Regionalverkehr:[40,6.1,1.1,1],Fernverkehr:[52,5.6,.9,1.2]};
function parameters(type,v,power,brake,weather){let k=profiles[type]||profiles['S-Bahn'],speed=clamp(Number(v)||0,0,85),a=clamp(power/100||0,0,1),b=clamp(brake/100||0,0,1),r=clamp(speed/17,0,1);return {motorHz:k[0]+speed*k[1]+a*35,motorGain:(.012+a*.05+r*.014)*k[2],rollGain:Math.min(.11,speed*.004)*k[3],rollHz:110+speed*24,brakeGain:b*Math.min(.10,speed*.015)*(type==='Bus'?.45:1),brakeHz:840+speed*24,windGain:clamp((speed-8)*.0018,0,.09),weatherGain:weather==='Regen'?.025:0}}
class Engine{
constructor(){this.ctx=null;this.nodes={};this.old=null;this.horn=null;this.hornPending=false;this.clack=0}
boot(){if(!this.ctx){let C=root.AudioContext||root.webkitAudioContext;if(!C)return false;try{let c=this.ctx=new C(),master=this.master=c.createGain();master.gain.value=0;let comp=c.createDynamicsCompressor();master.connect(comp);comp.connect(c.destination);
let o=(name,type)=>{let osc=c.createOscillator(),gain=c.createGain();osc.type=type;gain.gain.value=0;osc.connect(gain);gain.connect(master);osc.start();this.nodes[name]={source:osc,gain}};
o('motor','triangle');o('harmonic','sine');o('brakeTone','sine');
let buffer=c.createBuffer(1,c.sampleRate*2,c.sampleRate),a=buffer.getChannelData(0),seed=71,prev=0;for(let i=0;i<a.length;i++){seed=(Math.imul(seed,1664525)+1013904223)|0;let n=(seed>>>0)/2147483648-1;prev=.72*prev+.28*n;a[i]=.6*n+.4*prev}
for(let [name,kind,f] of [['roll','lowpass',220],['wind','lowpass',950],['brakeNoise','bandpass',1300],['rain','highpass',2100]]){let source=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain();source.buffer=buffer;source.loop=true;filter.type=kind;filter.frequency.value=f;filter.Q.value=name==='brakeNoise'?2:.7;gain.gain.value=0;source.connect(filter);filter.connect(gain);gain.connect(master);source.start();this.nodes[name]={source,filter,gain}}
}catch(e){this.ctx=null;return false}}try{if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})}catch{}return true}
set(param,value,t=.12){if(param&&this.ctx)param.setTargetAtTime(value,this.ctx.currentTime,t)}
step(state,settings,dt){if(!this.ctx)return;let enabled=!!state&&settings.sound!==false,volume=clamp(Number(settings.volume??.75),0,1);this.set(this.master.gain,enabled?volume:0,.08);if(!enabled){this.old=null;return}
let p=parameters(state.type,state.v,state.power,state.brake,state.weather),N=this.nodes;
this.set(N.motor.source.frequency,p.motorHz);this.set(N.motor.gain.gain,p.motorGain);
this.set(N.harmonic.source.frequency,p.motorHz*2.7);this.set(N.harmonic.gain.gain,p.motorGain*.25);
this.set(N.roll.filter.frequency,p.rollHz);this.set(N.roll.gain.gain,p.rollGain);
this.set(N.brakeNoise.filter.frequency,p.brakeHz);this.set(N.brakeNoise.gain.gain,p.brakeGain*.8);
this.set(N.brakeTone.source.frequency,p.brakeHz*1.35);this.set(N.brakeTone.gain.gain,p.brakeGain*.23);
this.set(N.wind.gain.gain,p.windGain);this.set(N.rain.gain.gain,p.weatherGain);
if(this.old&&this.old.key===state.key){if(state.doors!==this.old.doors)this.door(state.doors,state.type);if(state.v<.08&&this.old.v>.15&&state.brake>20)this.burst(.45,850,.065);if(state.v>.3&&state.type!=='Bus'){this.clack+=state.v*Math.max(0,dt);if(this.clack>12){this.clack%=12;this.burst(.075,280,.038)}}}else this.clack=0;this.old={...state}}
tone(f1,f2,d,amp,type='sine',delay=0){if(!this.ctx)return;let c=this.ctx,t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(1,f2),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+Math.min(.025,d/4));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(this.master);o.start(t);o.stop(t+d+.02)}
burst(d,f,amp,delay=0){if(!this.ctx)return;let c=this.ctx,t=c.currentTime+delay,o=c.createBufferSource(),filt=c.createBiquadFilter(),g=c.createGain();o.buffer=this.nodes.roll.source.buffer;filt.type='bandpass';filt.frequency.value=f;filt.Q.value=.8;g.gain.setValueAtTime(amp,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(filt);filt.connect(g);g.connect(this.master);o.start(t);o.stop(t+d+.01)}
door(open,type){if(open){this.burst(.65,type==='Bus'?620:900,.085);this.tone(140,90,.5,.035,'triangle')}else{for(let i=0;i<3;i++)this.tone(790,780,.14,.065,'sine',i*.24);this.burst(.65,500,.085,.65);this.tone(120,74,.38,.045,'triangle',.75);this.burst(.12,210,.08,1.12)}}
async loadHorn(){if(this.hornPending||this.horn||!this.ctx)return;this.hornPending=true;try{let r=await fetch('assets/audio/train-horn.wav');if(!r.ok)throw Error(r.status);this.horn=await this.ctx.decodeAudioData(await r.arrayBuffer())}catch{}}
playHorn(type){if(!this.ctx)return;if(this.horn&&!['Bus','Straßenbahn'].includes(type)){let s=this.ctx.createBufferSource(),g=this.ctx.createGain();s.buffer=this.horn;g.gain.value=.45;s.connect(g);g.connect(this.master);s.start()}else{this.tone(type==='Straßenbahn'?650:330,type==='Straßenbahn'?650:330,.38,.13,'triangle');this.tone(type==='Straßenbahn'?940:415,type==='Straßenbahn'?940:415,.38,.08,'sine')}}
speak(text,volume,radio=false){if(!root.speechSynthesis||!root.SpeechSynthesisUtterance)return false;try{let u=new root.SpeechSynthesisUtterance(String(text));u.lang='de-DE';u.rate=radio?1.06:.92;u.volume=clamp(volume,0,1);root.speechSynthesis.speak(u);return true}catch{return false}}
}
root.BerlinSound073={Engine,parameters,profiles};
})(typeof window!=='undefined'?window:globalThis);
