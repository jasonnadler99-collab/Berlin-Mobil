(function core(root){
"use strict";
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const tasks={
Triebfahrzeugführer:[['check',3,'Fahrzeug und Bremsen prüfen'],['stops',3,'Drei Halte bedienen'],['runs',1,'Dienstfahrt abschließen']],
Busfahrer:[['check',3,'Abfahrtskontrolle durchführen'],['stops',3,'Drei Bushaltestellen bedienen'],['runs',1,'Endhaltestelle erreichen']],
Straßenbahnfahrer:[['check',3,'Fahrzeug und Türen prüfen'],['stops',3,'Drei Haltestellen bedienen'],['runs',1,'Umlauf abschließen']],
Zugbegleiter:[['board',1,'Zug übernehmen'],['tickets',2,'Zwei Fahrkarten kontrollieren'],['help',1,'Reiseauskunft geben']],
Bahnhofsmitarbeiter:[['duty',1,'Dienst anmelden'],['help',4,'Vier Reisenden helfen'],['rounds',1,'Bahnhofsdienst abschließen']],
Werkstattmitarbeiter:[['tasks',1,'Diagnose durchführen'],['tasks',2,'Wartungsauftrag bearbeiten'],['tasks',3,'Drei Werkstattaufgaben abschließen']],
Fahrgast:[['board',1,'Mit Fahrkarte einsteigen'],['rounds',1,'Eine Mitfahrt abschließen']],
Leitstellenmitarbeiter:[['dispatch',2,'Zwei gültige Dispositionen'],['message',1,'Betriebsmeldung veröffentlichen']]};
function shift(role,line,clock,m){return {role,line,start:clock,base:{...m},peak:{},paid:false}}
function progress(a,m){if(!a||!tasks[a.role])return [];return tasks[a.role].map(([key,target,name])=>({key,target,name,value:Math.min(target,Math.max(a.peak?.[key]||0,(m[key]||0)-(a.base[key]||0),0))}))}
function update(a,m){for(let q of progress(a,m))a.peak[q.key]=Math.max(a.peak[q.key]||0,q.value);return progress(a,m)}
function restore(raw,role,line){if(!raw||raw.role!==role||raw.line!==line||!tasks[role]||!Number.isFinite(raw.start))return null;let base={},peak={};for(let [k,n] of tasks[role]){base[k]=clamp(Number(raw.base?.[k])||0,0,1e9);peak[k]=clamp(Number(raw.peak?.[k])||0,0,Math.max(peak[k]||0,n))}return {role,line,start:raw.start,base,peak,paid:raw.paid===true}}
function techProfile(id,type){if(type==='Bus')return {name:'Türfreigabe / Betriebsbremse',interval:0,limit:0};if(type==='Straßenbahn')return {name:'Totmann / Fahrfreigabe (Spielmodell)',interval:25,limit:3};if(type==='U-Bahn')return {name:['ubahn-a3','ubahn-gi','ubahn-f'].includes(id)?'Mechanische Fahrsperre (Spielmodell)':'Elektronische Überwachung (Spielmodell)',interval:['ubahn-a3','ubahn-gi','ubahn-f'].includes(id)?30:35,limit:2};if(type==='S-Bahn')return {name:id==='sbahn-480'?'ZBS / Bestandsfahrzeug (Spielmodell)':'ZBS-orientiert (Spielmodell)',interval:id==='sbahn-480'?30:35,limit:2};return {name:type==='Fernverkehr'?'PZB / LZB-orientiert (Spielmodell)':'PZB-orientiert (Spielmodell)',interval:35,limit:3}}
function techStep(a,{dt,v,throttle,doors,limit,condition,profile}){let t=clamp(Number(dt)||0,0,.1);a.heat=clamp((a.heat||0)+t*(throttle>70?.10:-.065),0,100);if(condition<25)a.fault='Antrieb eingeschränkt';else if(a.heat>90)a.fault='Antrieb überhitzt';else if(a.heat<65&&a.fault==='Antrieb überhitzt')a.fault=null;a.elapsed=v>.5&&profile.interval?(Number(a.elapsed)||0)+t:0;if(profile.interval&&a.elapsed>=profile.interval)a.trip=true;if(profile.limit&&v*3.6>limit+profile.limit)a.over=(a.over||0)+t;else a.over=0;if(a.over>=2)a.trip=true;return {warning:profile.interval>0&&a.elapsed>=profile.interval-5,trip:!!a.trip,traction:!doors&&!a.trip&&!a.fault,cap:doors||a.trip?0:a.fault?30:100}}
function personality(id,clock=480){let n=Math.abs(Math.trunc(Number(id)||0)),types=['eilig','ruhig','neugierig','hilfsbedürftig'],purpose=clock%1440<600?'Arbeit / Schule':clock%1440<960?'Besorgung':clock%1440<1260?'Heimweg':'Freizeit';return {name:['Mara','Thomas','Leyla','Jonas','Aylin','Robert','Nina','Emil'][n%8],temperament:types[n%4],purpose,patience:[30,100,75,120][n%4],pace:[1.25,1,.95,.8][n%4]}}
function positionKey(p){return p.map(x=>Math.round(x*1e6)).join(':')}
function snapshot(a,B){let p=B.position(a.g,a.v),edge=a.v.edge;return {type:a.type,series:a.series,point:p.slice(),from:a.g.nodes[a.v.node].slice(),to:edge?a.g.nodes[edge.to].slice():null}}
function resumeEdge(g,s,B){if(!Array.isArray(s?.point)||s.point.length!==2||!s.point.every(Number.isFinite)||!Array.isArray(s.from)||s.from.length!==2||!s.from.every(Number.isFinite)||s.to&&(!Array.isArray(s.to)||s.to.length!==2||!s.to.every(Number.isFinite)))return null;let key=positionKey(s.from),i=g.nodes.findIndex(p=>positionKey(p)===key);if(i<0)return null;let v=B.start(i);if(s.to){let e=g.edges[i].find(e=>positionKey(g.nodes[e.to])===positionKey(s.to));if(!e)return null;v.edge=e;v.offset=clamp(B.meters(g.nodes[i],s.point),0,e.d)}return v}
function season(month){return month===12||month<=2?'Winter':month<=5?'Frühling':month<=8?'Sommer':'Herbst'}
function sky(m,clock,weather,quality){if(quality==='Niedrig')return 0;let night=clock%1440<360||clock%1440>1140,n=quality==='Hoch'?12:5;for(let i=0;i<n;i++){let x=(i*83%230)-115,z=70+i*21,y=35+i%3*8;if(night){m.box(x,y+15,z,.14,.14,.14,'#e1e9e9')}else if(weather!=='Nebel'){for(let j=0;j<3;j++)m.box(x+j*5,y+j%2*.8,z,7,1.8,4,weather==='Regen'?'#89959d':'#dce4e4')}}return n}
root.Berlin082={tasks,shift,progress,update,restore,techProfile,techStep,personality,snapshot,resumeEdge,season,sky};
})(typeof window!=='undefined'?window:globalThis);
