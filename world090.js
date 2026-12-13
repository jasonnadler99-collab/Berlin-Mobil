(function(root){'use strict';
function models(type,line){let C=root.BerlinCity076;return (C.fleet[type]||[]).filter(v=>C.compatible(type,line,v[0]))}
function formation(id){let n=id==='ice-4'?12:8,total=id==='ice-4'?346:200,gap=.45,len=(total-(n-1)*gap)/n;return Array.from({length:n},(_,i)=>({offset:-i*(len+gap),len,head:i===0?1:i===n-1?-1:0}))}
function performanceBudget(touch,fps,quality){let weak=touch&&fps>0&&fps<23;return {range:weak?240:touch?350:560,facades:weak?40:touch?90:160,shadows:!weak,detail:!weak}}
function dash(id){let electric=id.includes('electric'),double=id.includes('double'),historic=id.includes('heritage');return {name:historic?'Historisches Cockpit':electric?'Elektrobus-Display':double?'Doppeldecker-Fahrerdisplay':'Stadtbus-Fahrerdisplay',electric,double,historic}}
root.Berlin090={models,formation,performanceBudget,dash};})(typeof window!=='undefined'?window:globalThis);
