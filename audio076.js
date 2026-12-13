/* Audio sources for Berlin recordings and optional personal, rights-cleared series samples. */
(function(root){
'use strict';
const sources=[
{id:'official-sbahn',name:'S-Bahn: Türton älterer Baureihen (offizieller Downloadhinweis)',author:'S-Bahn Berlin',license:'Keine freie Weiterverwendung bestätigt; nur Quellenlink',page:'https://sbahn.berlin/das-unternehmen/fahrzeugpark/#der-unverwechselbare-klang-der-s-bahn',type:'S-Bahn'},
{id:'s485door',name:'S-Bahn BR 485: Türschließsignal (2008)',author:'Mopshase12',license:'Public domain (Freigabe durch Urheber)',page:'https://commons.wikimedia.org/wiki/File:S-Bahn_Berlin_-_T%C3%BCr_schlie%C3%9Fen.ogg',url:'https://upload.wikimedia.org/wikipedia/commons/transcoded/5/53/S-Bahn_Berlin_-_T%C3%BCr_schlie%C3%9Fen.ogg/S-Bahn_Berlin_-_T%C3%BCr_schlie%C3%9Fen.ogg.mp3',type:'S-Bahn',series:'BR 485 (historische Aufnahme; nicht 480/481/483)'},
{id:'u2004',name:'U-Bahn: historische Türansage (2004)',author:'Nicklas Meyer',license:'CC BY-SA 2.0 DE',page:'https://commons.wikimedia.org/wiki/File:U-Bahn_Berlin_Zurueckbleiben_bitte.ogg',url:'https://upload.wikimedia.org/wikipedia/commons/transcoded/5/5d/U-Bahn_Berlin_Zurueckbleiben_bitte.ogg/U-Bahn_Berlin_Zurueckbleiben_bitte.ogg.mp3',type:'U-Bahn'},
{id:'re2007',name:'RE1: Berlin Hauptbahnhof (2007)',author:'Patrick Dankwart',license:'Public domain laut Commons',page:'https://commons.wikimedia.org/wiki/File:Berlin_Hbf.ogg',url:'https://commons.wikimedia.org/wiki/Special:FilePath/Berlin_Hbf.ogg',type:'Regionalverkehr'},
{id:'sfield',name:'S-Bahn Einfahrt/Abfahrt, Straßenperspektive',author:'Pfannkuchn',license:'CC BY 4.0',page:'https://freesound.org/people/Pfannkuchn/sounds/560911/',type:'S-Bahn'},
{id:'ufield',name:'U-Bahn Innenraum (Berlin, 2023)',author:'vinyldistortion',license:'CC0',page:'https://freesound.org/people/vinyldistortion/sounds/688110/',type:'U-Bahn'}
];
const slots=['departure','door','motor','announcement'];
class Library{
 constructor(){this.db=null;this.records=new Map();this.active=new Map();this.error='';this.ready=false;this.loading=null}
 init(){if(this.ready)return Promise.resolve(true);if(this.loading)return this.loading;if(!root.indexedDB){this.ready=true;return Promise.resolve(false)}this.loading=new Promise(resolve=>{let q=root.indexedDB.open('berlin-mobil-audio076',1);q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains('samples'))q.result.createObjectStore('samples',{keyPath:'key'})};q.onerror=()=>{this.ready=true;resolve(false)};q.onsuccess=()=>{this.db=q.result;let t=this.db.transaction('samples','readonly').objectStore('samples').getAll();t.onsuccess=()=>{for(let a of t.result)this.records.set(a.key,a);this.ready=true;resolve(true)};t.onerror=()=>{this.ready=true;resolve(false)}}});return this.loading}
 key(id,slot){return id+'|'+slot}
 async set(id,slot,file,credit){if(!slots.includes(slot)||!file||!(/^(audio\/)/.test(file.type||'')||/\.(wav|mp3|ogg|m4a|aac|flac|opus)$/i.test(file.name||''))||file.size>40*1024*1024||file.size<32||!String(credit).trim())return false;await this.init();let key=this.key(id,slot),entry={key,id,slot,blob:file,credit:String(credit).slice(0,200),name:String(file.name||'Audio').slice(0,100)};if(this.db)await new Promise((ok,no)=>{let t=this.db.transaction('samples','readwrite');t.objectStore('samples').put(entry);t.oncomplete=ok;t.onerror=()=>no(t.error)});this.records.set(key,entry);return true}
 async remove(id,slot){await this.init();let k=this.key(id,slot);this.stop(k);if(this.db)await new Promise((ok,no)=>{let t=this.db.transaction('samples','readwrite');t.objectStore('samples').delete(k);t.oncomplete=ok;t.onerror=()=>no(t.error)});this.records.delete(k)}
 stop(key){let a=this.active.get(key);if(!a)return;try{a.audio.pause();if(a.object)root.URL.revokeObjectURL(a.object)}catch{}this.active.delete(key)}
 stopAll(){for(let k of [...this.active.keys()])this.stop(k)}
 async play(key,url,vol,loop=false,object=null){if(!root.Audio)return false;this.stop(key);let audio=new root.Audio(url);audio.volume=Math.max(0,Math.min(1,vol));audio.loop=loop;let a={audio,object};this.active.set(key,a);audio.onended=()=>{if(this.active.get(key)===a)this.stop(key)};audio.onerror=()=>{if(this.active.get(key)===a){this.error='Audio nicht abrufbar oder nicht unterstützt';this.stop(key)}};try{await audio.play();return true}catch(e){this.error=String(e.message||e);if(this.active.get(key)===a)this.stop(key);return false}}
 playSource(id,vol){let s=sources.find(x=>x.id===id);return s?.url?this.play('source:'+id,s.url,vol):Promise.resolve(false)}
 sample(id,slot,vol,loop=false){let key=this.key(id,slot),a=this.records.get(key);if(!a||!root.URL?.createObjectURL)return Promise.resolve(false);if(loop&&this.active.has(key)){this.active.get(key).audio.volume=Math.max(0,Math.min(1,vol));return Promise.resolve(true)}let url=root.URL.createObjectURL(a.blob);return this.play(key,url,vol,loop,url)}
}
root.BerlinAudio076={Library,sources,slots};
})(typeof window!=='undefined'?window:globalThis);
