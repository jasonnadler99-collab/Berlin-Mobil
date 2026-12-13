/* 0.7.5: pure visual/interaction helpers; original simplified geometry, not OEM CAD. */
(function(root){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const profiles={
 'S-Bahn':{name:'483/484',width:3,height:3.55,panel:'#485b62',trim:'#75868b',displayX:-.38,leverX:.46,round:false},
 'U-Bahn':{name:'IK',width:2.65,height:3.15,panel:'#4b5255',trim:'#8c9798',displayX:-.33,leverX:.43,round:false},
 'Straßenbahn':{name:'Flexity',width:2.4,height:3.4,panel:'#454d53',trim:'#899397',displayX:.15,leverX:-.47,round:false},
 'Bus':{name:'Solobus',width:2.55,height:3.2,panel:'#394348',trim:'#69777c',displayX:-.62,leverX:.04,round:true},
 Regionalverkehr:{name:'Talent 2',width:3,height:4,panel:'#56636b',trim:'#8b979b',displayX:-.35,leverX:.5,round:false},
 Fernverkehr:{name:'ICE 3',width:3,height:3.8,panel:'#5e6770',trim:'#9fa9ae',displayX:-.35,leverX:.55,round:false}
};
function cab(type,series){let base=profiles[type]||profiles['S-Bahn'],p={...base},model=root.BerlinCity076?.vehicle(type,series);if(model){p.name=model.name;p.panel=model.panel;p.analog076=model.factor<.9;if(p.analog076&&type!=='Bus'){p.leverX=.53;p.displayX=-.48;p.trim='#8d8a79'}}let eye=Math.min(2.65,p.height*.76),low=eye-.65,shift=type==='Bus'?-.45:0;
 let controls=[
 {id:'lights',label:'Licht',short:'LICHT',x:-.64+shift,y:low+.18,z:.03},
 {id:'wipers',label:'Wischer',short:'WISCH',x:-.39+shift,y:low+.18,z:.03},
 {id:'display',label:'Anzeige',short:'DISP',x:-.14+shift,y:low+.18,z:.03},
 {id:'doors',label:'Türen',short:'TUER',x:.11+shift,y:low+.18,z:.03},
 {id:'radio',label:'Funk',short:'FUNK',x:.36+shift,y:low+.18,z:.03},
 {id:'horn',label:'Horn',short:'HORN',x:.61+shift,y:low+.18,z:.03},
 {id:'minus',label:'Hebel zurück',short:'-',x:p.leverX-.14,y:low+.08,z:-.27},
 {id:'plus',label:'Hebel vor',short:'+',x:p.leverX+.14,y:low+.08,z:-.27},
 {id:'neutral',label:'Neutral',short:'0',x:p.leverX,y:low+.08,z:-.32},
 {id:'emergency',label:'Notbremse',short:'NOT',x:.88+shift,y:low+.14,z:.03},
 {id:'cabLight',label:'Pultlicht',short:'PULT',x:-.89+shift,y:low+.18,z:.03}
 ];let base083={...p,eye,low,controls};return root.BerlinVisual083?root.BerlinVisual083.cabin(base083,type,series,arguments[2]):base083
}
function project(matrix,p){let [x,y,z]=p,m=matrix,q=m[3]*x+m[7]*y+m[11]*z+m[15];if(q<=.05)return null;let a=(m[0]*x+m[4]*y+m[8]*z+m[12])/q,b=(m[1]*x+m[5]*y+m[9]*z+m[13])/q;if(Math.abs(a)>1.05||Math.abs(b)>1.05)return null;return {x:(a+1)*.5,y:(1-b)*.5}}
function hit(points,x,y,width,height){let best=null;for(let p of points||[]){let d=Math.hypot((p.x-x)*width,(p.y-y)*height);if(d<=Math.max(14,Math.min(34,p.radius||21))&&(!best||d<best.d))best={...p,d}}return best}
function sun(clock){let t=((clock%1440)+1440)%1440,alt=Math.sin((t-360)/720*Math.PI),a=(t-360)/720*Math.PI;return {dir:[Math.cos(a)*.82,Math.max(.18,alt),-.42],strength:alt>0?clamp(alt*.8+.14,.14,.82):0,alt:Math.max(0,alt)}}
function exchange(old,leave,enter,duration,elapsed){let out=Math.max(0,Math.floor(leave)),inside=Math.max(0,Math.floor(old)),inn=Math.max(0,Math.floor(enter)),t=clamp(elapsed/Math.max(.1,duration),0,1),gone=Math.min(out,Math.floor(out*clamp(t/.40,0,1))),boarded=Math.min(inn,Math.floor(inn*clamp((t-.36)/.58,0,1)));return {gone,boarded,count:Math.max(0,inside-gone+boarded),remaining:out-gone+inn-boarded,progress:t}}
function flow(old,leave,enter,duration,elapsed,type){let x=exchange(old,leave,enter,duration,elapsed),road=['Bus','Straßenbahn'].includes(type),p=profiles[type]||profiles['S-Bahn'],len=({Bus:12,'Straßenbahn':40,'U-Bahn':15,'S-Bahn':20,Regionalverkehr:23,Fernverkehr:26})[type]||20,bays=Math.max(3,Math.round(len/2.3)),doors=[1,Math.max(2,bays-2)].map(i=>-(i+.5)*len/bays),list=[];
 for(let [kind,n,start,end] of [['out',leave,0,.40],['in',enter,.36,.94]]){let max=Math.min(10,n);for(let i=0;i<max;i++){let offset=(i/max)*.65,t=clamp(((x.progress-start)/(end-start)-offset)/.35,0,1);if(t<=0||t>=1)continue;let door=doors[i%doors.length],outer=road?-5.8:-3.3,inner=-p.width*.32;list.push({id:i+(kind==='out'?200:300),x:kind==='out'?inner+(outer-inner)*t:outer+(inner-outer)*t,z:door+(kind==='out'?-1:1)*Math.sin(t*Math.PI)*.65,base:.78+(road?-.4:0)*((kind==='out'?t:1-t)),phase:'walking',age:elapsed+i*.17,yaw:kind==='out'?-Math.PI/2:Math.PI/2,coat:['#637d8b','#a57969','#626d52','#7b6c8c','#ad9c78'][i%5],helped:true})}}
 return list}
root.BerlinVisual075={profiles,cab,project,hit,sun,exchange,flow};
})(typeof window!=='undefined'?window:globalThis);
