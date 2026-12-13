/* Berlin Mobil 0.7.2 — glazing, independent cab, continuous rail geometry. Procedural test geometry. */
(function(root){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const norm=a=>{let l=Math.hypot(...a)||1;return a.map(x=>x/l)};
function perspective(fov,aspect,n,f){let q=1/Math.tan(fov/2);return new Float32Array([q/aspect,0,0,0,0,q,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
function lookAt(eye,target){let z=norm(sub(eye,target)),x=norm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1])}
function multiply(a,b){let m=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)m[c*4+r]+=a[k*4+r]*b[c*4+k];return m}
function color(c){if(Array.isArray(c))return c;let v=parseInt(c.replace('#',''),16);return [(v>>16&255)/255,(v>>8&255)/255,(v&255)/255]}
function hash(n){let a=Math.sin(n*127.1+311.7)*43758.5453;return a-Math.floor(a)}
const FACES=[[0,1,2,3,.68],[4,7,6,5,.9],[0,4,5,1,.75],[3,2,6,7,1],[0,3,7,4,.85],[1,5,6,2,.61]];
class Mesh{
 constructor(){this.data=new Float32Array(6*65536);this.n=0;this.tint=1;this.glass=[];this.matData=new Float32Array(65536);this.mat=0;this.cabPoints075=[]}
 reset(){this.n=0;this.glass.length=0;this.mat=0;this.cabPoints075=[]}
 glassQuad(a,b,c,d,col){let start=this.n,old=this.mat;this.mat=5;this.quad(a,b,c,d,col,1);this.mat=old;this.glass.push([start,this.n]);}
 vertex(p,c){if(this.n+6>this.data.length){let d=new Float32Array(this.data.length*2);d.set(this.data);this.data=d;let a=new Float32Array(d.length/6);a.set(this.matData);this.matData=a}this.matData[this.n/6]=this.mat;let i=this.n;this.data[i++]=p[0];this.data[i++]=p[1];this.data[i++]=p[2];this.data[i++]=c[0];this.data[i++]=c[1];this.data[i++]=c[2];this.n=i}
 tri(a,b,c,col,light=1){let cc=color(col).map(x=>clamp(x*light*this.tint,0,1)),old=this.mat;this.mat=old||material073[col]||0;this.vertex(a,cc);this.vertex(b,cc);this.vertex(c,cc);this.mat=old}
 quad(a,b,c,d,col,light=1){this.tri(a,b,c,col,light);this.tri(a,c,d,col,light)}
 box(x,y,z,w,h,d,c){if(d>6&&h<1.1){let n=Math.ceil(d/4);for(let i=0;i<n;i++)this.box(x,y,z-d/2+(i+.5)*d/n,w,h,d/n,c);return}let a=x-w/2,b=x+w/2,l=y-h/2,t=y+h/2,p=z-d/2,q=z+d/2;let v=[[a,l,p],[b,l,p],[b,t,p],[a,t,p],[a,l,q],[b,l,q],[b,t,q],[a,t,q]];for(let [i,j,k,m,s] of FACES)this.quad(v[i],v[j],v[k],v[m],c,s)}
 wheel(x,y,z,r,thick,c){let a=x-thick/2,b=x+thick/2;for(let i=0;i<10;i++){let p=i*Math.PI/5,q=(i+1)*Math.PI/5,ap=[a,y+Math.cos(p)*r,z+Math.sin(p)*r],aq=[a,y+Math.cos(q)*r,z+Math.sin(q)*r],bp=[b,ap[1],ap[2]],bq=[b,aq[1],aq[2]];this.quad(ap,bp,bq,aq,c,.75);this.tri([a,y,z],aq,ap,c,.9);this.tri([b,y,z],bp,bq,c,.9)}}
}
const material073={'#77716b':3,'#c4c8ca':4,'#bac2c2':4,'#c7caca':4,'#aeb9ba':4,'#929b9d':3,'#c2b9a6':2,'#51565a':1,'#4e555d':1,'#767f7c':1,'#a78775':2,'#b5a28d':2,'#9c674b':2,'#a6a7a4':3,'#a8a39b':3,'#b4b1a6':3,'#a5a39a':3,'#838888':3,'#b3b0a7':3,'#9b9d91':3};
const palettes={'S-Bahn':['#d8b15c','#9c3538',3,20,3.55],'U-Bahn':['#edc338','#333b43',2.65,15,3.15],'Straßenbahn':['#eac144','#40464b',2.4,40,3.4],'Bus':['#e8c43c','#383d43',2.55,12,3.2],'Regionalverkehr':['#b62d3e','#d7dbe0',3,23,4.0],'Fernverkehr':['#e7e9eb','#bf303b',3,26,3.8]};

/* Shaped vehicle bodies, inset glazing, articulated sections and equipment. */
function shell07(m,x,z,w,len,h,base,body,type){let nose=type==='Fernverkehr'?3.0:type==='Regionalverkehr'?1.1:type==='Straßenbahn'?1.0:.42;let bevel=.14;
 let crossSection=(zz,scale,low=0)=>{let a=w*.5*scale,b=base+low,t=base+h;return [[x-a+bevel,b,zz],[x+a-bevel,b,zz],[x+a,b+.20,zz],[x+a,t-.40,zz],[x+a-.20,t-.10,zz],[x+a-.39,t,zz],[x-a+.39,t,zz],[x-a+.20,t-.10,zz],[x-a,t-.40,zz],[x-a,b+.20,zz]]};
 let sections=[crossSection(z,.80,type==='Fernverkehr'?.2:0),crossSection(z-nose,1),crossSection(z-len+.35,1),crossSection(z-len,.88)];
 for(let j=0;j<sections.length-1;j++)for(let i=0;i<10;i++){let k=(i+1)%10;m.quad(sections[j][i],sections[j][k],sections[j+1][k],sections[j+1][i],body,[.58,.70,.90,.96,1,1,.95,.9,.82,.65][i])}
 for(let k of [0,sections.length-1]){let a=sections[k];for(let i=1;i<9;i++)m.tri(a[0],a[i],a[i+1],body,.86)}
}
function lettering07(m,text,x,y,z,scale,col){const glyph={
'A':['01110','10001','10001','11111','10001','10001','10001'],'B':['11110','10001','10001','11110','10001','10001','11110'],'C':['01111','10000','10000','10000','10000','10000','01111'],'D':['11110','10001','10001','10001','10001','10001','11110'],'E':['11111','10000','10000','11110','10000','10000','11111'],'F':['11111','10000','10000','11110','10000','10000','10000'],'G':['01111','10000','10000','10111','10001','10001','01111'],'H':['10001','10001','10001','11111','10001','10001','10001'],'I':['111','010','010','010','010','010','111'],'J':['00111','00010','00010','00010','10010','10010','01100'],'K':['10001','10010','10100','11000','10100','10010','10001'],'L':['10000','10000','10000','10000','10000','10000','11111'],'M':['10001','11011','10101','10101','10001','10001','10001'],'N':['10001','11001','10101','10011','10001','10001','10001'],'O':['01110','10001','10001','10001','10001','10001','01110'],'P':['11110','10001','10001','11110','10000','10000','10000'],'Q':['01110','10001','10001','10001','10101','10010','01101'],'R':['11110','10001','10001','11110','10100','10010','10001'],'S':['01111','10000','10000','01110','00001','00001','11110'],'T':['11111','00100','00100','00100','00100','00100','00100'],'U':['10001','10001','10001','10001','10001','10001','01110'],'V':['10001','10001','10001','10001','01010','01010','00100'],'W':['10001','10001','10001','10101','10101','11011','10001'],'X':['10001','10001','01010','00100','01010','10001','10001'],'Y':['10001','10001','01010','00100','00100','00100','00100'],'Z':['11111','00001','00010','00100','01000','10000','11111'],'0':['01110','10001','10011','10101','11001','10001','01110'],'1':['010','110','010','010','010','010','111'],'2':['01110','10001','00001','00010','00100','01000','11111'],'3':['11110','00001','00001','01110','00001','00001','11110'],'4':['00010','00110','01010','10010','11111','00010','00010'],'5':['11111','10000','10000','11110','00001','00001','11110'],'6':['01110','10000','10000','11110','10001','10001','01110'],'7':['11111','00001','00010','00100','01000','01000','01000'],'8':['01110','10001','10001','01110','10001','10001','01110'],'9':['01110','10001','10001','01111','00001','00001','01110'],'-':['000','000','000','111','000','000','000'],'/':['00001','00001','00010','00100','01000','10000','10000']};
 let s=String(text).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').slice(0,30),width=s.length*6*scale;for(let i=0;i<s.length;i++){let rows=glyph[s[i]];if(!rows)continue;for(let r=0;r<7;r++)for(let k=0;k<rows[r].length;k++)if(rows[r][k]==='1'){let xx=x+width/2-(i*6+k)*scale,yy=y+(3-r)*scale;m.quad([xx-scale*.45,yy-scale*.45,z],[xx+scale*.45,yy-scale*.45,z],[xx+scale*.45,yy+scale*.45,z],[xx-scale*.45,yy+scale*.45,z],col)}}
}

/* Open shell with separately rendered, two-sided glazing. All dimensions are simulation approximations. */
function vehicle(m,type,x,z,style,doors,detail=true,cab=null){
 let [body,band,w,len,h]=palettes[type]||palettes['S-Bahn'];if(type==='Bus'&&root.Berlin087){let b=root.Berlin087.busProfile(cab?.series076);w=b.width;len=b.length;h=b.height-.55}let d083=root.BerlinVisual083?.dimension(cab?.series076,cab?.line);if(d083){w=d083.width;if(d083.height)h=d083.height}if(m.models081&&root.Berlin081&&style==='Aktuell'&&detail&&(!cab?.series076||root.Berlin081.profiles[cab.series076])){root.Berlin081.model(m,type,cab?.series076,x,z,w,len,h,doors,cab||{},true);root.Berlin085?.vehicleDetails(m,type,x,z,w,len,h,cab?.series076);return}if(style!=='Historisch'&&style!=='Individuell'&&!doors&&!(cab?.doorAmount075>.015)&&cab?.lights!==false&&cab?.display!==false&&root.BerlinModels073&&m.models073!==false&&(!cab||m.external073)){root.BerlinModels073.load(type,cab?.series076);if(root.BerlinModels073.draw(m,type,x,z,len,cab?.series076)){if(detail&&root.Berlin079)root.Berlin079.details(m,type,x,z,w,len,.55,.55+h,false);return}}if(style==='Historisch'){body='#a99a66';band='#65413b'}if(style==='Individuell'){body='#397c91';band='#edb94e'}
 let base=.55, top=base+h, sill=base+h*.53, header=base+h*.84, side=w/2, glass='#7c9ca8', frame='#303b40';if(detail&&root.Berlin079)root.Berlin079.details(m,type,x,z,w,len,base,top,true);
 m.box(x,base+.10,z-len/2,w,.20,len,band);
 m.box(x,base-.12,z-len/2,w*.78,.30,len-.8,'#30363a');
 m.box(x,top-.12,z-len/2,w*.94,.24,len,'#59636a');
 m.box(x,top+.08,z-len*.48,w*.62,.18,len*.72,'#788187');
 for(let sign of [-1,1]){
   let xx=x+sign*side;
   let bays=Math.max(3,Math.round(len/2.3)),step=len/bays,doorAmount=clamp(Number(cab?.doorAmount075??(doors?1:0)),0,1),doorOpen=(doors||doorAmount>.015)&&sign===(cab?.doorSide079==='rechts'?1:-1);for(let j=0;j<bays;j++){let opening=doorOpen&&(j===1||j===Math.max(2,bays-2));if(!opening)m.box(xx,(base+sill)/2,z-(j+.5)*step,.085,sill-base,step,body);else{let zz=z-j*step,leaf=Math.max(.10,step*.5*(1-doorAmount));m.box(xx-sign*.035,(base+sill)/2,zz-leaf*.5,.09,sill-base,leaf,body);m.box(xx-sign*.035,(base+sill)/2,zz-step+leaf*.5,.09,sill-base,leaf,body)}}
   m.box(xx,(header+top)/2,z-len/2,.085,top-header,len,body);
   
   for(let j=0;j<=bays;j++)m.box(xx,(sill+header)/2,z-j*step,.10,header-sill,.16,frame);
   for(let j=0;j<bays;j++){
     let a=z-j*step-.10,b=z-(j+1)*step+.10;
     let opening=doorOpen&&(j===1||j===Math.max(2,bays-2));if(!opening)m.glassQuad([xx,sill,a],[xx,sill,b],[xx,header,b],[xx,header,a],glass);else{m.box(xx-sign*.04,(sill+header)/2,a,.10,header-sill,.11,frame);m.box(xx-sign*.04,(sill+header)/2,b,.10,header-sill,.11,frame);let leaf=Math.max(0,(a-b)*.5*(1-doorAmount));if(leaf>.05){m.glassQuad([xx,sill,a],[xx,sill,a-leaf],[xx,header,a-leaf],[xx,header,a],glass);m.glassQuad([xx,sill,b+leaf],[xx,sill,b],[xx,header,b],[xx,header,b+leaf],glass)}m.box(x+sign*w*.25,base-.035,(a+b)/2,w*.48,.08,step-.16,'#747f83')}
     if(detail&&!opening&&j>0&&j<bays-1){
       let zz=(a+b)/2; m.box(x+sign*w*.31,base+.55,zz,.56,.12,.67,'#425d6a');
       m.box(x+sign*w*.31,base+.91,zz-.30,.56,.70,.13,'#425d6a');
     }
   }
   for(let zz of [z-2.1,z-len+2.1]){m.box(x+sign*w*.28,.43,zz,.48,.35,1.7,'#404a4e');m.wheel(x+sign*w*.38,.48,zz,type==='Bus'?.49:.43,.28,'#24292d');if(type!=='Bus')m.wheel(x+sign*w*.38,.48,zz-.9,.43,.28,'#353a3d')}
   m.box(x+sign*w*.35,base+.65,z+.055,.26,.19,.10,cab?.lights===false?'#737c80':'#fff1c8');
   m.box(x+sign*w*.35,base+.65,z-len-.055,.23,.17,.10,'#ad3033');
 }
 for(let zz of [z,z-len]){
   m.box(x,(base+sill)/2,zz,w,sill-base,.10,body);
   m.box(x,(header+top)/2,zz,w,top-header,.10,body);
   for(let sign of [-1,1])m.box(x+sign*w*.455,(sill+header)/2,zz,w*.09,header-sill,.13,frame);
   m.glassQuad([x-w*.405,sill,zz],[x+w*.405,sill,zz],[x+w*.405,header,zz],[x-w*.405,header,zz],glass);
 }
 // Cab interior visible from outside; no solid box behind the glazing.
 m.box(x,base+.90,z-.52,w*.82,.26,.58,'#343e45');
 m.box(x-w*.18,base+.54,z-1.45,.42,.15,.48,'#49555c');
 m.box(x-w*.18,base+.91,z-1.65,.42,.65,.12,'#49555c');
 m.box(x,base+h*.92,z+.07,w*.62,.22,.09,'#20282b');
 if(cab?.display!==false)lettering07(m,cab?.line||({Bus:'200','Straßenbahn':'M10','S-Bahn':'S41','U-Bahn':'U2',Regionalverkehr:'RE',Fernverkehr:'ICE'}[type]||'BM'),x,base+h*.92,z+.125,.012,'#e1b54a');
 if(['Straßenbahn','Regionalverkehr','Fernverkehr'].includes(type)){m.box(x,top+.20,z-len*.64,.20,.23,1.7,'#47545a');m.box(x,top+.55,z-len*.64,.12,.62,.12,'#8b9293');m.box(x,top+.88,z-len*.64,1.0,.09,.13,'#939c9c')}
 // Door outlines are not claimed to be a full physical door animation.
 for(let sign of [-1,1])for(let j=1;j<=2;j++){let zz=z-len*j/3;m.box(x+sign*(side+.05),base+.18,zz,.07,.08,1.1,doors?'#d7bc64':'#5d6265');m.box(x+sign*(side+.06),base+.9,zz,.06,1.15,.04,'#4b5053');}
 if(detail&&cab?.passengers075>0){let count=Math.min(8,Math.ceil(cab.passengers075/12));for(let i=0;i<count;i++){let sign=i%2?1:-1,zz=z-3-Math.floor(i/2)*Math.min(3.2,(len-5)/4),xx=x+sign*w*.31;let co=['#657b8c','#9c7866','#667b58','#796b88'][i%4];ellipsoid063(m,xx,base+1.10,zz,.17,.27,.12,co);ellipsoid063(m,xx,base+1.48,zz,.12,.15,.115,['#c7a58d','#9d7964','#d6b69b'][i%3]);m.box(xx,base+.65,zz+.14,.26,.12,.35,'#41474c')}}return {w,len,h,base};
}

function limb075(m,a,b,r1,r2,col,n=7){let v=norm(sub(b,a)),q=Math.abs(v[1])>.9?[1,0,0]:[0,1,0],u=norm(cross(v,q)),w=cross(v,u),pt=(p,r,t)=>p.map((x,i)=>x+r*(u[i]*Math.cos(t)+w[i]*Math.sin(t)));for(let i=0;i<n;i++){let x=i*Math.PI*2/n,y=(i+1)*Math.PI*2/n;m.quad(pt(a,r1,x),pt(a,r1,y),pt(b,r2,y),pt(b,r2,x),col,.83+.17*Math.sin(x+.8)**2)}}
function tree075(m,x,z,n,night,road){let h=3.0+hash(n+12)*3.2,trunk='#65594c',leaf=m.season082==='Herbst'?['#9b6b3f','#b18a46','#95593e','#8b7745']:m.season082==='Winter'?['#7f8e83','#a6b0a7','#889787','#9ca9a2']:['#465c43','#526c45','#647a4a','#385b43'];limb075(m,[x,0,z],[x+.12,h*.76,z-.12],.19,.075,trunk,7);for(let j=0;j<4;j++){let a=j*Math.PI/2+hash(n+j),dx=Math.cos(a),dz=Math.sin(a),yy=h*.55+j*.14;limb075(m,[x,yy,z],[x+dx*.92,h*.85,z+dz*.92],.07,.025,trunk,5);ellipsoid063(m,x+dx*.77,h*.85+hash(n+j+11)*.4,z+dz*.77,1.12+hash(n+j+5)*.5,1.0,1.10,leaf[(j+Math.abs(n))%4])}ellipsoid063(m,x+.08,h+.07,z,1.0,1.15,1.1,leaf[Math.abs(n)%4]);root.BerlinVisual083?.foliage(m,x,z,n,h,m.season082,m.quality083);root.Berlin086?.foliage(m,x,z,n,h,m.season082,m.quality083);if(!road){for(let j=0;j<5;j++){let a=hash(n*7+j)*6.28,xx=x+Math.sin(a)*1.9,zz=z+Math.cos(a)*1.7;m.tri([xx-.08,.005,zz],[xx+.1,.005,zz+.05],[xx+.04,.25+hash(n+j)*.35,zz],'#526944')}}}
function panel075(m,type,state){let V=root.BerlinVisual075;if(!V)return;let p=V.cab(type,state.cab?.series076,state.line075||state.cab?.line),low=p.low,w=p.width,c=state.cab||{},powered=c.display!==false,lever=clamp(Number(state.lever075)||0,-100,100)/100;
 m.box(0,low+.02,.17,w*.94,.16,.63,p.panel);m.box(0,low+.105,-.095,w*.94,.08,.15,p.trim);
 m.box(p.displayX,low+.31,.22,.59,.35,.15,'#232e35');if(p.analog076){let x=p.displayX+.42,y=low+.31,z=.105,r=.09;for(let i=0;i<12;i++){let a=i*Math.PI/6,b=(i+1)*Math.PI/6;m.tri([x,y,z],[x+Math.cos(a)*r,y+Math.sin(a)*r,z],[x+Math.cos(b)*r,y+Math.sin(b)*r,z],'#242b2c')}let a=-Math.PI*.75+clamp((state.speed075||0)/100,0,1)*Math.PI*1.5;m.tri([x-.008,y,z-.015],[x+.008,y,z-.015],[x+Math.sin(a)*r*.85,y+Math.cos(a)*r*.85,z-.015],'#e9c88c')}m.box(p.displayX,low+.31,.136,.53,.30,.015,powered?(c.dim084?'#172932':'#294a59'):'#18242b');
 if(root.BerlinVisual083&&powered){root.BerlinVisual083.gauge(m,p.gaugeX,low+.48,.095,.105,Number(state.speed075||0)/Math.max(1,state.limit075||100));if(type!=='Bus')root.BerlinVisual083.gauge(m,p.gaugeX+.22,low+.48,.095,.087,Number(state.pressure083??5)/5,'#c7e3e3')}if(powered){lettering07(m,String(Math.round(Number(state.speed075)||0)).padStart(2,'0'),p.displayX-.065,low+.35,.122,.025,'#e1eadc');lettering07(m,'KM/H',p.displayX+.15,low+.27,.12,.011,'#aec7d2');lettering07(m,'L '+Math.round(Number(state.limit075)||0),p.displayX,low+.205,.12,.012,'#dec68d')}
 if(powered){let dx=p.displayX,yy=low+.145;for(let i=0;i<10;i++)m.box(dx-.22+i*.044,yy,.12,.034,.022,.012,i<Math.round(Math.abs(lever)*10)?lever<0?'#d68a74':'#82b99a':'#3e4d53');lettering07(m,c.vent084?'LUFT AN':'LUFT AUS',dx,low+.105,.121,.009,'#b8c5c7')}let sx=type==='Bus'?.0:p.displayX+.65;m.box(sx,low+.32,.37,.45,.28,.10,'#222d33');m.box(sx,low+.32,.312,.40,.23,.012,powered?'#274853':'#19282c');if(powered){lettering07(m,String(state.line075||c.line||'BM').slice(0,8),sx,low+.35,.302,.015,'#e5d19b');lettering07(m,state.signal075==='Halt'?'HALT':state.signal075==='Vorsicht'?'VORSICHT':'FAHRT',sx,low+.26,.302,.011,state.signal075==='Halt'?'#ff8b79':'#b4d7bd')}
 // Vertical fascia faces seated player; its clickable centres project through same view matrix.
 for(let o of p.controls){let k=o.id,on=k==='park087'?c.park087===true:k==='hazard087'?c.hazard087===true:k==='dim084'?c.dim084===true:k==='vent084'?c.vent084===true:k==='doors'?state.doors:k==='emergency'?state.emergency075:k==='cabLight'?c.cabLight:k==='lights'?c.lights!==false:k==='wipers'?c.wipers:k==='display'?powered:false,red=k==='emergency';m.box(o.x,o.y,o.z+.04,.20,.12,.10,'#26333b');m.box(o.x,o.y,o.z-.02,.167,.085,.025,red?'#ad3833':on?'#76ae84':'#68777e');lettering07(m,o.short,o.x,o.y,o.z-.039,Math.min(.011,.14/(6*Math.max(1,o.short.length))),'#f4f2df');m.cabPoints075.push({id:k,label:o.label,point:[o.x,o.y,o.z-.04]})}
 let lx=p.leverX,zz=-.13,y=low+.13; m.box(lx,y-.08,zz,.21,.17,.27,'#27353e');limb075(m,[lx,y,zz],[lx,y+.21,zz+lever*.18],.035,.035,'#9babad',7);m.box(lx,y+.22,zz+lever*.18,.18,.065,.09,'#26343a');
 if(p.round){let x=-.63,cy=low+.35,z=-.14,r=.24;for(let i=0;i<20;i++){let a=i*Math.PI/10,b=(i+1)*Math.PI/10;limb075(m,[x+Math.sin(a)*r,cy+Math.cos(a)*r,z],[x+Math.sin(b)*r,cy+Math.cos(b)*r,z],.024,.024,'#242b30',5)}m.box(x,cy,z,.13,.10,.055,'#3c4548');for(let i=0;i<3;i++){let a=i*Math.PI*2/3;limb075(m,[x,cy,z],[x+Math.sin(a)*r,cy+Math.cos(a)*r,z],.024,.023,'#39444b',5)}}
}

function cockpit072(m,type,state,night){
 let [body,band,w,len,h]=palettes[type]||palettes['S-Bahn'],p083=root.BerlinVisual075?.cab(type,state.cab?.series076,state.line075||state.cab?.line);if(p083){w=p083.width;h=p083.height}let eye=Math.min(2.65,h*.76), low=eye-.65, high=eye+.91, front=.62, side=w*.49;
 m.tint=night&&!state.cab?.cabLight? .78:1;
 m.box(0,low-.29,.04,w*.96,.52,1.12,'#354147');
 m.box(0,low-.015,.19,w*.91,.08,.66,state.cab?.series076&&root.BerlinCity076?root.BerlinCity076.vehicle(type,state.cab.series076).panel:'#566065');m.box(0,low-.34,-.34,w*.57,.34,.10,'#303a3d');for(let i=0;i<6;i++)m.box(-w*.24+i*w*.095,low-.30,-.40,w*.07,.016,.018,'#78858a');
 if(!root.BerlinVisual075){m.box(-w*.25,low+.09,.14,.49,.14,.30,'#202b31');
 m.box(-w*.25,low+.17,.14,.42,.018,.24,state.cab?.display===false?'#20262a':'#729ba5');
 m.box(w*.24,low+.10,.17,.42,.15,.28,'#242c30');
 m.box(w*.30,low+.22,-.01,.075,.32,.075,'#30363a');
 m.box(w*.30,low+.39,-.01,.20,.08,.13,'#777f82');
 for(let j=0;j<7;j++)m.box(-w*.31+j*.105,low+.05,.40,.065,.04,.075,['#c44b40','#d7bb65','#75818a'][j%3]);}else panel075(m,type,state);
 if(root.Berlin081){let pp=root.Berlin081.profile(type,state.cab?.series076);m.box(-side*.91,low-.14,-.65,.095,.16,.9,pp.panel);m.box(side*.91,low-.14,-.65,.095,.16,.9,pp.panel);m.box(0,high+.025,-.55,w*.55,.035,.68,'#b8c2bb');for(let i=0;i<5;i++)m.box(-w*.26+i*w*.13,low-.17,-.37,w*.08,.025,.02,'#9babae');m.box(-w*.31,low-.43,-.88,.45,.10,.46,pp.seat);m.box(-w*.31,low-.17,-1.13,.45,.52,.11,pp.seat)}
 for(let sign of [-1,1]){
  let xx=sign*side;
  m.box(xx,(low+high)/2,front,.10,high-low,.13,'#333d42');
  m.box(xx,low-.20,-.65,.09,.40,2.4,'#555e61');
  m.box(xx,(low+high)/2,-1.83,.11,high-low,.12,'#333d42');
  m.glassQuad([xx,low,front],[xx,low,-1.83],[xx,high,-1.83],[xx,high,front],'#96b0bc');
 }
 m.box(0,high,front,w,.10,.19,'#414b50');
 m.box(0,high+.10,-.66,w,.16,2.55,'#505a5f');
 m.glassQuad([-side+.055,low+.10,front],[side-.055,low+.10,front],[side-.055,high-.055,front],[-side+.055,high-.055,front],'#9bb4bf');
 if(state.cab?.wipers){let a=Math.sin(state.clock*60*3.1)*.65,x=-w*.23,y=low+.16,ex=x+Math.sin(a)*.9,ey=y+Math.cos(a)*.9;m.quad([x-.015,y,front-.015],[x+.015,y,front-.015],[ex+.015,ey,front-.015],[ex-.015,ey,front-.015],'#293236')}
}

function driveStation074(m,route,i,z,length,cfg){
 let P=root.BerlinPlaces074;if(!P||!route.stops?.[i])return;let a=P.station(route.stops[i],route.type),road=['Bus','Straßenbahn'].includes(route.type),x=road?-6.6:-3.0;
 m.box(x,2.52,z+2,2.8,.55,.13,'#233f55');lettering07(m,a.name.toUpperCase(),x,2.52,z+1.92,Math.min(.044,2.5/(6*Math.max(1,a.name.length))),'#f0efdc');
 if(cfg.quality==='Niedrig'||road)return;
 if(['arch','shed','brick'].includes(a.roof)){
  let span=a.span,center=1.5,base=4.8,peak=a.roof==='arch'?4.5:a.roof==='shed'?2.8:3.3,segments=8,start=z-Math.min(length*.65,75),end=z+Math.min(length*.28,32);
  let pt=(i,zz)=>{let t=i/segments;return [center-span/2+span*t,base+peak*(a.roof==='arch'?Math.sin(t*Math.PI):1-Math.abs(2*t-1)),zz]};
  for(let zz=start;zz<end-.1;zz+=7){let next=Math.min(zz+7,end);for(let j=0;j<segments;j++){let p=pt(j,zz),q=pt(j+1,zz),r=pt(j+1,next),s=pt(j,next);if(a.roof==='brick')m.quad(p,q,r,s,'#6a7475');else m.glassQuad(p,q,r,s,'#aec7d2');m.box(p[0],p[1],(zz+next)/2,.12,.12,next-zz,'#586c75');m.quad([p[0],p[1]-.12,zz],[q[0],q[1]-.12,zz],q,p,a.trim)}
   for(let sign of [-1,1])m.box(center+sign*span/2,2.55,zz,.23,5.1,.23,a.trim)}
  if(a.cross){let zz=z-20;m.box(-5.3,6.1,zz,17,.22,4.2,a.trim);m.glassQuad([-13.8,6.24,zz-2],[3.2,6.24,zz-2],[3.2,8.35,zz-2],[-13.8,8.35,zz-2],'#a0bbc5');m.box(-5.3,8.4,zz,17,.14,4.2,a.trim)}
 }
 if(a.roof==='metro'){for(let zz=z-Math.min(length*.5,55);zz<z+12;zz+=3){m.box(5.56,2.45,zz,.05,2.9,2.95,a.tile);for(let y=1.2;y<3.8;y+=.32)m.box(5.52,y,zz,.025,.02,2.95,a.trim)}}
 // Platform access, placed outside the running clearance.
 if(a.levels>1){let xx=-5.0,zz=z-15;m.box(xx,2.3,zz,1.8,3.8,2.0,a.trim);m.glassQuad([xx-.9,.45,zz-1.02],[xx+.9,.45,zz-1.02],[xx+.9,4.1,zz-1.02],[xx-.9,4.1,zz-1.02],'#a1bdc6');m.box(xx,4.2,zz,2.1,.16,2.2,a.trim)}
}


function aiPeople075(m,a,x,state){let q=a.exchange075,V=root.BerlinVisual075;if(!V||!q||a.dwell<=0||a.dir!==1||a.lane!==0||Math.abs(a.z)>65)return;for(let p of V.flow(q.old,q.out,q.in,q.duration,q.elapsed,a.type)){p.x+=x;p.z+=a.z;p.id+=1000;person063(m,p,state.clock)}}
function aiCab075(a){let q=a.exchange075,door=a.dwell>0?(q?clamp(Math.min(q.elapsed*1.65,a.dwell*1.65),0,1):1):0;return {doorAmount075:door,passengers075:a.passengers||0}}

function buildScene(m,state,route,cfg,view){m.reset();m.quality083=cfg.quality;m.season082=cfg.season082==='Automatisch'||!cfg.season082?root.Berlin082?.season(new Date().getMonth()+1):cfg.season082;m.models081=cfg.models081!==false&&cfg.quality!=='Niedrig';m.models073=cfg.models073!==false;m.external073=cfg.models073!==false;let p=Number(state.pos)||0,night=(state.clock%1440<360||state.clock%1440>1140),type=route.type,tunnel=type==='U-Bahn',road=type==='Bus'||type==='Straßenbahn',range=cfg.quality==='Niedrig'?220:cfg.quality==='Mittel'?380:560;
 m.tint=night?.65:1;
 m.box(0,-.55,range/2-55,150,1,range+110,tunnel?'#53535a':night?'#35463a':'#718167');if(!tunnel&&!road){for(let i=-3;i<Math.ceil(range/13);i++){let z=i*13-p%13;for(let side of [-1,1]){m.box(side*5.8,.025,z,1.3,.07,12.8,'#9b978c');if(i%3===0){m.box(side*7.2,.65,z,.07,1.3,.07,'#626b69');m.box(side*7.2,1.25,z,.045,.045,12.8,'#777e77')}}}}
 if(road){m.box(0,.01,range/2-50,10,.08,range+100,'#51565a');for(let z=-50;z<range;z+=12){m.box(1.55,.065,z-p%12,.10,.015,4.5,'#dedfd8');m.box(-1.55,.065,z-p%12,.10,.015,4.5,'#e6e3d8')}for(let side of [-1,1]){m.box(side*5.0,.07,range/2-50,.10,.025,range+100,'#d7d9d4');m.box(side*5.9,.13,range/2-50,1.8,.23,range+100,'#a8a39b');m.box(side*5.0,.15,range/2-50,.15,.25,range+100,'#979891')}}
 if(type!=='Bus'){for(let track of (road?[0,-3.1]:[0,4.2])){if(!road)m.box(track,.035,range/2-50,3.2,.15,range+100,'#77716b');for(let side of [-1,1]){m.box(track+side*.74,.12,range/2-50,.055,.12,range+100,'#71777a');m.box(track+side*.74,.195,range/2-50,.095,.045,range+100,'#c4c8ca');m.box(track+side*.74,.055,range/2-50,.15,.035,range+100,'#73797c')}if(!road)for(let z=-45;z<range;z+=cfg.quality==='Niedrig'?1.8:1.05)m.box(track,.11,z-p%(cfg.quality==='Niedrig'?1.8:1.05),2.3,.12,.19,'#4c4540')}}
 if(tunnel){let sides=view===0?[-1,1]:[-1];for(let side of sides)m.box(side*5.8,2.4,range/2-50,.4,5,range+100,'#6b6d72');if(view===0)m.box(0,5.1,range/2-50,12,.3,range+100,'#575b60');for(let z=-40;z<range;z+=16){if(view===0)m.box(0,4.88,z-p%16,3,.08,.28,'#e9e5c7');for(let side of sides)m.box(side*5.45,2.3,z-p%16,.18,4.6,.24,'#434951')}}else{
 let city076=cfg.city076!==false&&root.BerlinCity076?.area(route,p);let start=Math.floor((p-65)/24),end=Math.ceil((p+range)/24);
 for(let i=start;i<=end;i++){let z=i*24-p;for(let side of [-1,1]){let n=i*2+side,hh=5+hash(n)*22,ww=7+hash(n+12)*7,dd=10+hash(n+7)*8,x=side*(road?14:13)+side*hash(n+3)*5;let facade=['#b5a28d','#929b9d','#c2b9a6','#a78775'][Math.floor(hash(n+19)*4)];if(!city076){m.box(x,hh/2,z,ww,hh,dd,facade);m.box(x,hh+.14,z,ww+.35,.28,dd+.35,'#53595a');if(hh<19){let roof=1.6+hash(n+71)*1.5,a=x-ww/2,b=x+ww/2,f=z-dd/2,k=z+dd/2; m.quad([a,hh,f],[x,hh+roof,f],[x,hh+roof,k],[a,hh,k],'#735c51');m.quad([x,hh+roof,f],[b,hh,f],[b,hh,k],[x,hh+roof,k],'#8b6a58');m.tri([a,hh,f],[b,hh,f],[x,hh+roof,f],facade);m.tri([a,hh,k],[x,hh+roof,k],[b,hh,k],facade)}if(cfg.quality!=='Niedrig'&&z<110&&z>-45){for(let y=2;y<hh-.5;y+=3.2)for(let f=-1;f<=1;f++){m.box(x+f*ww*.26,y,z-dd/2-.025,ww*.18,1.25,.06,'#d2c8b7');m.box(x+f*ww*.26,y,z-dd/2-.07,ww*.135,1.02,.04,night&&hash(n+y+f)>.5?'#e7bc70':'#395262');m.box(x-side*(ww/2+.025),y,z+f*dd*.27,.06,1.22,dd*.19,'#c7c0b5');m.box(x-side*(ww/2+.07),y,z+f*dd*.27,.035,1.02,dd*.145,night&&hash(n+y+f)>.5?'#ddbb78':'#4a626b')}}}if(i%3===0&&cfg.quality!=='Niedrig'&&z<160&&z>-55){tree075(m,side*(road?8.7:8.1),z,n,night,road)}if(i%2===0){m.box(side*(road?5.8:5.7),2.7,z,.12,5.4,.12,'#666e74');m.box(side*(road?5.3:5.2),5.4,z,1.2,.13,.32,'#d7d1b3')}}}
 }
 // Simulated road junctions, signal masts and overhead infrastructure.
 for(const j of state.junctions||[]){let z=j.z;if(z<-80||z>range)continue;if(j.kind==='crossing'){for(let x=-4.5;x<5;x+=1)m.box(x,.085,z,.55,.018,2.1,'#e6e5df')}else m.box(0,.045,z,32,.08,9,'#51565a');if(j.actors&&cfg.quality!=='Niedrig')for(let a of j.actors){if(a.cycle){m.box(a.x,.65,z,.85,.085,.12,'#40565b');m.wheel(a.x-.37,.32,z,.29,.07,'#262b2c');m.wheel(a.x+.37,.32,z,.29,.07,'#262b2c');m.box(a.x,.97,z,.23,.69,.27,'#667d87')}else{m.box(a.x,.65,z,.25,1.1,.22,'#69838d');m.box(a.x,1.4,z,.22,.24,.22,'#c7aa91')}}for(let x of [-3.1,0,3.1])m.box(x,.10,z-5,2.7,.025,.22,'#ece8da');for(let side of [-1,1]){let x=side*5.25;m.box(x,1.9,z-2,.12,3.8,.12,'#666f74');m.box(x,3.55,z-2,.26,.68,.25,'#232a2f');m.tint=1;m.box(x,3.75,z-2.14,.16,.16,.04,j.red?'#ff3e37':'#4c2929');m.box(x,3.35,z-2.14,.16,.16,.04,j.red?'#21432f':'#65ec8b');m.tint=night?.65:1}}
 if(['Straßenbahn','Regionalverkehr','Fernverkehr'].includes(type)){for(let i=-1;i<=Math.ceil(range/40);i++){let z=i*40-p%40;m.box(-4.4,3.1,z,.19,6.2,.19,'#777e7a');m.box(-1.9,6,z,5,.12,.12,'#7c847f');m.box(0,5.55,z,.025,.025,40,'#747f7c');m.box(road?-3.1:4.2,5.55,z,.025,.025,40,'#747f7c')}}
 // Station platforms and signal markers tied to actual simulation positions.
 for(let i=0;i<route.dist.length;i++){let z=route.dist[i]-p;if(z<-95||z>range+45)continue;let side=-1,x=side*(road?6.6:3.0),length=road?24:Math.min(120,(route.dist[i+1]||route.dist[i]+150)-route.dist[i]);m.box(x,road?.19:.39,z-length*.32,road?2.3:2.9,road?.36:.75,length,'#a6a7a4');m.box(x+1.15,road?.38:.78,z-length*.32,.13,.035,length,'#e7c651');m.box(x,3.5,z-8,road?2:3,.15,road?8:18,'#596a72');for(let k of [-1,1])m.box(x+.7,1.95,z-8+k*3,.12,3.1,.12,'#646d75');m.box(x,2.5,z+2,1.65,.48,.12,'#1b3850');m.box(x,2.5,z+2.07,1.35,.075,.025,'#e7e8e4');for(let k=0;k<3;k++){let zz=z-3-k*8;m.box(x-.4,1.03,zz,.52,.11,1.5,'#54636a');m.box(x-.65,1.29,zz,.10,.55,1.5,'#54636a');m.box(x-.4,.89,zz-.48,.08,.28,.08,'#41474c');m.box(x-.4,.89,zz+.48,.08,.28,.08,'#41474c')}if(!road){m.box(x,3.8,z-25,2.6,.18,25,'#53636c');for(let k=0;k<3;k++)m.box(x-.7,2.23,z-15-k*8,.15,3,.15,'#59646b')}
 if(Math.abs(z)<95){let demand=root.BerlinCity076?.demand(state.clock,state.event)||1,count=cfg.quality==='Niedrig'?Math.min(4,Math.max(1,Math.round(2*demand))):Math.min(14,Math.max(2,Math.round((Math.floor((state.passengers||0)/16)+4)*demand)));for(let j=0;j<count;j++){let zz=z-3-(j%8)*(road?1.7:2.7),xx=x-.3+hash(i*15+j)*.4-(j>=8?.5:0);person063(m,{id:i*20+j+1,x:xx,z:zz,base:road?.38:.77,phase:j%3===0?'walking':'waiting',lod:cfg.quality==='Niedrig'||Math.abs(zz)>48,age:(state.animation075||state.clock*60)+j*.17,yaw:j%3===0?0:Math.PI/2,coat:['#647b91','#9c6856','#75698a','#566b52'][j%4],helped:true},state.clock)}}
 driveStation074(m,route,i,z,length,cfg);if(!road&&i>0&&!state.signals074){let sz=z-65;m.box(1.95,1.55,sz,.13,3.1,.13,'#6d7476');m.box(1.95,3.08,sz,.42,.8,.32,'#20292e');m.tint=1;m.box(1.95,3.18,sz-.18,.23,.23,.04,(state.event==='Signalstörung'||state.blocked)&&i===state.next?'#ff3030':'#58f38a');m.tint=night?.65:1}}

 if(!road){for(let a of state.signals074||[]){if(a.z<-110||a.z>range+10)continue;let x=a.dir===1?1.95:6.25,z=a.z;m.box(x,1.55,z,.13,3.1,.13,'#6d7476');m.box(x,3.08,z,.42,.8,.32,'#20292e');m.tint=1;m.box(x,3.18,z-a.dir*.18,.23,.23,.04,a.aspect==='Halt'?'#ff3030':a.aspect==='Vorsicht'?'#ffcb42':'#58f38a');m.tint=night?.65:1}for(let a of state.switches074||[]){if(a.z<-110||a.z>range)continue;for(let i=0;i<12;i++){let d=i*2,t=i/11,x=-3.6*t*t;for(let s of [-.74,.74])m.box(x+s,.195,a.z+d,.095,.045,2.06,'#c4c8ca');m.box(x,.11,a.z+d,2.3,.10,.19,'#4c4540')}m.box(-1.7,.35,a.z,.36,.44,.55,a.setting==='siding'?'#d4ad58':'#6d837b')}}
 // Contact shadows beside running surfaces; rails remain visible.
 if(!night&&!tunnel&&cfg.quality!=='Niedrig'){for(let a of state.traffic||[]){if(a.z<-110||a.z>range)continue;let x=road?(a.lane===0?0:a.lane===1?3.1:-3.1):a.lane===0?0:4.2;let l=a.type==='car'?4.5:(palettes[a.type]||palettes['S-Bahn'])[3];m.box(x+1.6,.062,a.z-l*.48,1.05,.006,l*.85,road?'#42474a':'#5d5c56')}}
 // Render independent vehicles in route coordinates, including those behind the player.
 for(const a of state.traffic||[]){let z=a.z;if(z<-110||z>range)continue;let x=road?(a.lane===0?0:a.lane===1?3.1:-3.1):a.lane===0?0:4.2,start=m.n;
 if(a.type==='car'){let col=['#657b8c','#bac0c2','#853e38','#414c52'][Math.abs(String(a.id).split('').reduce((v,k)=>v+k.charCodeAt(0),0))%4];
 m.box(x,.65,z-2.25,1.78,1.02,4.5,col);m.box(x,1.23,z-2.45,1.58,.48,2.1,'#344b58');m.box(x,1.50,z-2.55,1.42,.09,1.2,col);for(let side of [-1,1]){m.wheel(x+side*.85,.35,z-.9,.32,.18,'#25282a');m.wheel(x+side*.85,.35,z-3.6,.32,.18,'#25282a');m.box(x+side*.62,.66,z+.025,.30,.15,.055,'#fff0c1');m.box(x+side*.62,.65,z-4.53,.32,.16,.055,a.state==='Bremst'?'#ff3b32':'#a93332')}}
 else{vehicle(m,a.type,x,z,'Aktuell',a.dwell>0,Math.abs(z)<140,aiCab075(a));if(!road){let len=(palettes[a.type]||palettes['S-Bahn'])[3];vehicle(m,a.type,x,z-len-.65,'Aktuell',a.dwell>0,Math.abs(z)<100)}}
 if(a.dir===-1)for(let j=start;j<m.n;j+=6){m.data[j]=2*x-m.data[j];m.data[j+2]=2*z-m.data[j+2]}aiPeople075(m,a,x,state);
 }
 if(view!==0||!state.driving){vehicle(m,type,0,0,state.vehicle,state.doors,true,{...state.cab,passengers075:state.passengers});if(type!=='Bus'&&type!=='Straßenbahn'&&view!==0){let len=(palettes[type]||palettes['S-Bahn'])[3];vehicle(m,type,0,-len-.65,state.vehicle,false,false)}}

 if(!tunnel&&root.Berlin082)root.Berlin082.sky(m,state.clock,cfg.weather,cfg.quality);if(!tunnel&&root.Berlin081){m.tint=1;root.Berlin081.weather(m,cfg.weather,p,state.clock,cfg.quality);if(!road)root.Berlin081.grass(m,p,range,cfg.quality)}
 for(let a of state.people075||[])person063(m,a,state.clock);
 if(!tunnel&&cfg.wet078!==false&&cfg.weather==='Regen'&&cfg.quality!=='Niedrig'){for(let i=0;i<24;i++){let z=i*7-20,x=(hash(i+Math.floor(p/35)*31)-.5)*(road?7:4);m.box(x,.018,z,.35+hash(i+9)*.8,.008,1.3+hash(i+5)*3,night?'#53616a':'#74848a');if(night&&i%3===0)m.box(x,.028,z,.16,.008,1.1,'#a79c76')}} if(route.osm073){deformOSM073(m,p,route,range)}else if(route.geo&&route.expanded){deformGeo07(m,p,route,range)}else if(!tunnel&&route.profile){deformTrack(m,p,route.profile)}if(!tunnel&&cfg.city076!==false)root.BerlinCity076?.scenery(m,route,p,range,cfg);if(state.exploreGraph080&&root.Berlin080)root.Berlin080.branchGeometry(m,state.exploreGraph080,state.exploreVehicle080,root.BerlinGeo073.heading(route,p),cfg.quality==='Niedrig'?50:100,type==='Bus');if(view===0&&state.driving)cockpit072(m,type,state,night);return {night,tunnel,range}
}


/* Build a smoothed centerline from approximate geographic station bearings.
   Uses real route distances, not exact surveyed curves. */

function deformOSM073(m,p,r,range){let G=root.BerlinGeo073,origin=G.sample(r,p),h=G.heading(r,p),lo=-190,step=3,n=Math.ceil((range+370)/step)+1,table=[],limit=r.dist.at(-1),sh=Math.sin(h),ch=Math.cos(h);
 for(let i=0;i<n;i++){let z=lo+i*step,at=p+z,cl=clamp(at,0,limit),q=G.sample(r,cl),heading=G.heading(r,cl),d=at-cl,dx=(q[0]-origin[0])*67700+Math.sin(heading)*d,dz=(q[1]-origin[1])*111200+Math.cos(heading)*d;table.push({x:dx*ch-dz*sh,z:dx*sh+dz*ch,a:Math.atan2(Math.sin(heading-h),Math.cos(heading-h))})}
 for(let i=0;i<m.n;i+=6){let x=m.data[i],z=m.data[i+2],f=clamp((z-lo)/step,0,n-1.00001),k=Math.floor(f),t=f-k,a=table[k],b=table[k+1],angle=a.a+Math.atan2(Math.sin(b.a-a.a),Math.cos(b.a-a.a))*t;m.data[i]=a.x+(b.x-a.x)*t+Math.cos(angle)*x;m.data[i+2]=a.z+(b.z-a.z)*t-Math.sin(angle)*x}
}

function deformGeo07(m,p,r,range){let N=root.BerlinNetwork;if(!N?.heading)return;let h=N.heading(r,p),lo=-140,hi=range+150,step=4,table=[],center=Math.round(-lo/step);let entries=Math.ceil((hi-lo)/step)+1;
 for(let i=0;i<entries;i++){let z=lo+i*step,hh=N.heading(r,clamp(p+z,0,r.dist.at(-1)))-h;hh=Math.atan2(Math.sin(hh),Math.cos(hh));table.push({a:clamp(hh,-1.2,1.2),x:0,z:0})}
 for(let i=center+1;i<entries;i++){let a=(table[i].a+table[i-1].a)/2;table[i].x=table[i-1].x+Math.sin(a)*step;table[i].z=table[i-1].z+Math.cos(a)*step}
 for(let i=center-1;i>=0;i--){let a=(table[i].a+table[i+1].a)/2;table[i].x=table[i+1].x-Math.sin(a)*step;table[i].z=table[i+1].z-Math.cos(a)*step}
 for(let i=0;i<m.n;i+=6){let x=m.data[i],z=m.data[i+2],f=clamp((z-lo)/step,0,entries-1.001),k=Math.floor(f),t=f-k,a=table[k],b=table[k+1],angle=a.a+(b.a-a.a)*t;m.data[i]=a.x+(b.x-a.x)*t+Math.cos(angle)*x;m.data[i+2]=a.z+(b.z-a.z)*t-Math.sin(angle)*x}
}

function trackOffset(p,z,profile){let a=Number(profile?.curve)||0,b=Number(profile?.grade)||0,period=Number(profile?.period)||650;period=clamp(period,300,2000);let k=2*Math.PI/period,phase=p*k;let x=a*(Math.sin(phase+z*k)-Math.sin(phase)-z*k*Math.cos(phase));let y=b*(Math.sin((p+z)*k*.5)-Math.sin(p*k*.5)-z*k*.5*Math.cos(p*k*.5));return [x,y]}
function deformTrack(m,p,profile){for(let i=0;i<m.n;i+=6){let z=m.data[i+2];let [x,y]=trackOffset(p,z,profile);m.data[i]+=x;m.data[i+1]+=y}}


function workplaceScene(m,state,route,cfg){
 m.reset();m.models081=cfg.models081!==false&&cfg.quality!=='Niedrig';m.models073=cfg.models073!==false;m.external073=false;let w=state.workScene,role=w.role,platform=role==='Bahnhofsmitarbeiter',workshop=role==='Werkstattmitarbeiter',train=role==='Zugbegleiter';
 m.tint=1;
 if(platform){
  m.box(0,-.35,0,55,.6,100,'#727771');
  for(let track of [0,4.2]){m.box(track,.035,0,3.2,.15,100,'#797571');for(let x of [-.74,.74])m.box(track+x,.16,0,.085,.17,100,'#bfc4c6');for(let z=-49;z<50;z+=1.2)m.box(track,.10,z,2.4,.09,.19,'#514a44')}
  m.box(-6.5,.38,0,6.7,.76,75,'#a6a7a4');m.box(-3.3,.79,0,.13,.025,75,'#e7cc76');
  for(let z=-34;z<=34;z+=8){m.box(-6.4,3.0,z,.20,4.5,.2,'#465961');m.box(-6.4,5.3,z,6.5,.17,8.0,'#67757a');m.box(-6.4,5.18,z,3,.08,.23,'#e7d9bb')}
  for(let z=-35;z<36;z+=5){m.box(-9.85,1.4,z,.10,1.3,4.5,'#54646c');m.box(-9.85,2.15,z,.14,.12,4.6,'#a1a7a7')}
  for(let z=-30;z<=30;z+=15){m.box(-8.8,1.24,z,.54,.11,2.1,'#667579');m.box(-9.08,1.51,z,.11,.5,2.1,'#52656e');m.box(-8.8,.99,z,.11,.4,.15,'#41494b')}
  for(const a of state.traffic||[]){if(a.type==='car'||Math.abs(a.z)>80)continue;let x=a.lane===0?0:4.2,idx=m.n;vehicle(m,a.type,x,a.z,'Aktuell',a.dwell>0,true,aiCab075(a));let l=(palettes[a.type]||palettes['S-Bahn'])[3];if(!['Bus','Straßenbahn'].includes(a.type))vehicle(m,a.type,x,a.z-l-.65,'Aktuell',a.dwell>0,true);if(a.dir===-1)for(let k=idx;k<m.n;k+=6){m.data[k]=2*x-m.data[k];m.data[k+2]=2*a.z-m.data[k+2]}aiPeople075(m,a,x,state)}
 }else{
 let wid=workshop?18:train?3.0:14,len=workshop?48:train?21:27,hh=workshop?8:train?3:4.2;
 m.box(0,-.18,0,wid,.35,len,workshop?'#737b7f':train?'#6b7779':'#7c8689');
 for(let z=-len/2+.5;z<len/2;z+=2)m.box(0,.01,z,wid,.018,.025,'#535e61');
 for(let side of [-1,1]){m.box(side*wid/2,hh/2,0,.18,hh,len,workshop?'#96a1a4':'#a7b3b5');for(let z=-len/2+2;z<len/2;z+=4)m.box(side*(wid/2-.11),hh*.67,z,.04,hh*.24,1.8,'#385767')}
 for(let side of [-1,1])m.box(0,hh/2,side*len/2,wid,hh,.18,'#8e9da2');
 m.box(0,hh,0,wid,.18,len,'#75868a');for(let z=-len/2+2;z<len/2;z+=4)m.box(0,hh-.16,z,wid*.42,.10,.26,'#e7e6d9');
 if(workshop){for(let x of [3.1-.74,3.1+.74])m.box(x,.07,0,.09,.14,46,'#bbc3c3');vehicle(m,route.type,3.1,13,'Aktuell',false,true);for(let z=-17;z<=17;z+=8){m.box(-6.8,.85,z,1.4,1.7,1.2,'#495f68');m.box(-6.8,1.75,z,1.45,.12,1.25,'#8e989a')}}
 if(train){let seat=root.Berlin081?.profile(route.type,state.cab?.series076).seat||'#526d67';for(let z=-8;z<=8;z+=2){for(let x of [-.98,.98]){m.box(x,.47,z,.70,.18,.65,seat);m.box(x,.87,z-.27,.7,.85,.13,seat);m.box(x,.22,z,.07,.35,.08,'#a3afb0');m.box(x,.68,z+.24,.63,.045,.08,'#aeb5b7');m.box(x,.95,z-.36,.52,.36,.025,'#33464c')}if(z%4===0)for(let side of [-1,1]){m.box(side*.48,1.48,z,.04,2.7,.04,'#b3b0a7');m.box(side*.48,2.62,z+.35,.06,.06,.65,'#b3b0a7');m.box(side*.48,2.37,z+.58,.045,.40,.045,'#c7c3b4')}}m.box(0,.02,0,.85,.03,20,'#9b9e99');m.box(0,2.66,-9.6,1.05,.26,.04,'#243138');m.box(0,2.66,-9.57,.82,.11,.015,'#c3a95f')}
 if(!train&&!workshop){for(let z of [-8,-2,4,10]){m.box(-4,.88,z,2.3,.13,1.3,'#9ca8a9');m.box(-4,1.45,z+.3,1.6,.65,.13,'#253841');m.box(-4,1.45,z+.22,1.44,.48,.04,'#648794');m.box(-4,.4,z,.14,.7,.14,'#525e63');m.box(-2.2,.55,z,.65,.1,.65,'#465961')}}
 }
 if(train)for(const a of w.people||[])person063(m,{...a,base:0,phase:'waiting',helped:true,age:0,yaw:a.x<0?Math.PI/2:-Math.PI/2},state.clock);
 for(const t of w.targets||[]){let active=t.id===w.target;let x=t.x,z=t.z;if(platform){m.box(x,.97,z,.75,.35,.62,'#576d76');m.box(x,1.55,z,.72,.72,.43,'#3b535d');m.box(x,1.65,z-.24,.55,.31,.06,active?'#e7c879':'#83a6ac')}else if(!train){m.box(x,.52,z,.65,1.04,.65,'#4e646e');m.box(x,1.08,z,.74,.15,.74,active?'#e0c47d':'#7f969c')}m.box(x,platform?.81:.035,z,1.02,.022,1.02,active?'#d8b15c':'#627f87')}
 return {night:false,tunnel:!platform,range:105};
}
function walkCamera084(a){let x=a.room?a.x:0,z=a.room?a.z:0;return {eye:[x,1.67,z],target:[x+Math.sin(a.yaw)*12,1.67,z+Math.cos(a.yaw)*12]}}
function walkScene084(m,state,route,cfg){m.reset();m.tint=1;let a=state.walkWorld084,p=state.walkPoint084;if(a.room){root.Berlin084.room(m,a);return {range:80,night:false,tunnel:false}}m.box(0,-.15,0,240,.3,240,'#777d70');let xy=q=>[(q[0]-p[0])*67700,(q[1]-p[1])*111200],seen=new Set();for(let i of root.Berlin080.nearbyNodes(a.g,p,100))for(let e of a.g.edges[i]){let key=[i,e.to].sort().join(':');if(seen.has(key)||seen.size>=220)continue;seen.add(key);let [x,z]=xy(a.g.nodes[i]),[u,v]=xy(a.g.nodes[e.to]),d=Math.hypot(u-x,v-z);if(d<.02)continue;let dx=(v-z)/d*.9,dz=-(u-x)/d*.9;m.quad([x+dx,.015,z+dz],[u+dx,.015,v+dz],[u-dx,.015,v-dz],[x-dx,.015,z-dz],'#9da19b')}for(let b of root.BerlinCity076.nearby(p,110).slice(0,80)){for(let poly of b.p){let pts=poly[0];for(let i=1;i<pts.length;i++){let [x,z]=xy(pts[i-1]),[u,v]=xy(pts[i]);m.quad([x,0,z],[u,0,v],[u,Math.min(50,b.h||12),v],[x,Math.min(50,b.h||12),z],'#a4a19a')}}}return {range:110,night:state.clock<360||state.clock>1140,tunnel:false}}
function workplaceCamera(w){let eye=[w.x,w.role==='Bahnhofsmitarbeiter'?2.37:1.67,w.z];return {eye,target:[eye[0]+Math.sin(w.yaw)*Math.cos(w.pitch||0)*12,eye[1]+Math.sin(w.pitch||0)*12,eye[2]+Math.cos(w.yaw)*Math.cos(w.pitch||0)*12]}}


/* Station environment, world-space furniture and walking people. */
function ellipsoid063(m,x,y,z,rx,ry,rz,col){for(let j=0;j<5;j++){let a=-Math.PI/2+j*Math.PI/5,b=a+Math.PI/5;for(let i=0;i<8;i++){let p=i*Math.PI/4,q=p+Math.PI/4;let v=(u,t)=>[x+rx*Math.cos(u)*Math.cos(t),y+ry*Math.sin(u),z+rz*Math.cos(u)*Math.sin(t)];m.quad(v(a,p),v(a,q),v(b,q),v(b,p),col,.78+.20*Math.sin((a+b)/2+1.1))}}}
function person063(m,a,clock){let id=Math.abs(Math.floor(Number(a.id)||0)),x=a.x,z=a.z,b=a.base??.78,walk=['walking','leaving','escort'].includes(a.phase),phase=(Number(a.age)||0)*8+id,swing=walk?Math.sin(phase):0,lift=walk?Math.abs(swing)*.025:0,idx=m.n,col=a.coat||'#607888',skin=['#d4ae91','#b98b6f','#876451','#e3bda1'][id%4],h=.88+hash(id+73)*.21,body=.92+hash(id+19)*.22;
 if(a.lod){m.box(x,b+.96*h,z,.35,.55*h,.23,col);ellipsoid063(m,x,b+1.41*h,z,.12,.15*h,.115,skin);for(let side of [-1,1]){m.box(x+side*.095,b+.37*h,z+side*swing*.16,.13,.67*h,.15,'#343c43');m.box(x+side*.235,b+.91*h,z-side*swing*.1,.11,.52*h,.12,col)}let yaw=a.yaw||0,co=Math.cos(yaw),si=Math.sin(yaw);for(let i=idx;i<m.n;i+=6){let dx=m.data[i]-x,dz=m.data[i+2]-z;m.data[i]=x+dx*co+dz*si;m.data[i+2]=z-dx*si+dz*co}return}
 let p=(xx,yy,zz)=>[x+xx*body,b+yy*h+lift,z+zz],hair=['#483a30','#b49a72','#302d29','#685346'][id%4],pants=['#343c43','#4f5355','#5f5c52'][id%3];
 limb075(m,p(0,.69,0),p(0,1.16,0),.18*body,.205*body,col,8);ellipsoid063(m,x,b+1.12*h+lift,z,.207*body,.14,.126,col);
 limb075(m,p(0,1.18,0),p(0,1.28,0),.062,.065,skin,7);ellipsoid063(m,x,b+1.41*h+lift,z,.121,.155*h,.116,skin);ellipsoid063(m,x,b+1.48*h+lift,z-.025,.126,.09*h,.12,hair);
 for(let side of [-1,1]){let s=side*swing,front=s*.22,knee=s*.10,foot=.055+Math.max(0,-s)*.085;
  limb075(m,p(side*.102,.72,0),p(side*.102,.40,knee),.088,.071,pants);limb075(m,p(side*.102,.40,knee),p(side*.102,foot,front),.071,.055,pants);ellipsoid063(m,x+side*.102*body,b+foot*h+lift,z+front+.045,.074,.058,.132,'#252b30');
  let shoulder=p(side*.205,1.12,0),elbow=p(side*.245,.91,-s*.105),hand=p(side*.235,.68,-s*.20);limb075(m,shoulder,elbow,.073,.059,col);limb075(m,elbow,hand,.060,.045,col);ellipsoid063(m,hand[0],hand[1],hand[2],.047,.07,.044,skin);
  ellipsoid063(m,x+side*.048,b+1.425*h+lift,z+.108,.017,.011,.012,'#34302c');
 }
 ellipsoid063(m,x,b+1.397*h+lift,z+.12,.025,.038,.025,skin);
 if(id%3===0){ellipsoid063(m,x,b+.99*h+lift,z-.152,.155,.205,.10,'#41494d');for(let side of [-1,1])limb075(m,p(side*.12,1.13,.08),p(side*.12,.82,.08),.018,.018,'#41494d',5)}
 if(id%4===0){let s=.32*body;m.box(x+s,b+.24,z,.19,.39,.30,'#61574c');limb075(m,[x+s,b+.45,z],[x+s,b+.66,z],.015,.015,'#4c4540',5)}
 let yaw=a.yaw||0,cs=Math.cos(yaw),sn=Math.sin(yaw);for(let i=idx;i<m.n;i+=6){let dx=m.data[i]-x,dz=m.data[i+2]-z;m.data[i]=x+dx*cs+dz*sn;m.data[i+2]=z-dx*sn+dz*cs}
 if(a.phase==='waiting'&&!a.helped){m.tint=1;m.box(x,b+1.77*h,z,.055,.055,.055,'#f3c96b')}
}

function stationDetails074(m,w,route){
 let P=root.BerlinPlaces074;if(!P)return;let a=P.station(w.stationName,route.type);m.tint=1;
 // Distinct roofs and structural silhouettes, using compact game dimensions.
 if(a.roof==='arch'||a.roof==='shed'||a.roof==='brick'){
  let center=-1,span=a.span,n=12,base=4.8,peak=a.roof==='arch'?5.0:a.roof==='shed'?2.8:3.3;
  let pt=(i,z)=>{let t=i/n,x=center-span/2+span*t,y=base+peak*(a.roof==='arch'?Math.sin(t*Math.PI):1-Math.abs(2*t-1));return [x,y,z]};
  for(let z=-36;z<36;z+=6){for(let i=0;i<n;i++){let p=pt(i,z),q=pt(i+1,z),u=pt(i+1,z+6),v=pt(i,z+6);if(a.roof==='brick')m.quad(p,q,u,v,'#646b6b');else m.glassQuad(p,q,u,v,'#b0c9d2');m.box(p[0],p[1],z+3,.11,.13,6,'#50656e');m.quad([p[0],p[1]-.12,z],[q[0],q[1]-.12,z],q,p,a.trim)}
   for(let sign of [-1,1]){let x=center+sign*span/2;m.box(x,2.8,z,.27,5.6,.27,a.trim)}
  }
  if(a.cross){for(let z of [-11,11]){m.box(-16,7.3,z,12,.22,.28,a.trim);m.glassQuad([-22,4.2,z],[-10,4.2,z],[-10,7.25,z],[-22,7.25,z],'#8aaebd')}}
 }
 if(a.roof==='metro'){for(let z=-34;z<35;z+=2.2){m.box(7.43,2.1,z,.055,2.15,2.14,a.tile);for(let y=1.2;y<3.2;y+=.28)m.box(7.39,y,z,.025,.018,2.14,'#5e7776');m.box(7.37,3.55,z,.04,.32,2.14,a.trim)}}
 // Retail counters with merchandise and open approaches, generic businesses.
 for(let o of P.shops.slice(0,2)){let x=o.x,z=o.z+2.1; m.box(x,2.20,z+1.15,3.8,2.8,.18,a.facade);m.box(x-1.85,2.20,z,.14,2.8,2.4,a.facade);m.box(x+1.85,2.20,z,.14,2.8,2.4,a.facade);m.box(x,3.63,z,3.8,.18,2.6,a.trim);m.box(x,1.31,z-.75,3.5,1.06,.65,'#8e8270');m.box(x,2.98,z-1.23,3.7,.45,.12,'#233f55');lettering07(m,o.name.toUpperCase(),x,2.98,z-1.31,.043,'#f2eee0');
  for(let y=1.35;y<2.8;y+=.45){m.box(x,y,z+.98,3.2,.06,.42,'#9b9686');for(let i=0;i<8;i++)m.box(x-1.4+i*.40,y+.13,z+.94,.23,.22,.27,['#bd8b52','#73896d','#d5ba77','#a3614d'][i%4])}
 }
 if(a.levels>1){
  for(let i=0;i<20;i++){let z=14+(i+.5)*.5,h=(i+1)*.16;m.box(-23.5,.78+h/2,z,4.25,h,.50,'#a5a39a');m.box(-23.5,.79+h,z-.245,4.25,.025,.025,'#d7c78e')}
  m.box(-18.5,3.88,29.5,15,.20,11,'#a5a39a');for(let x of [-25.8,-11.2]){for(let z=25;z<=34;z+=3)m.box(x,4.50,z,.12,1.05,.12,a.trim);m.box(x,5.02,29.5,.10,.10,11,a.trim)}
  for(let x of [-25.7,-21.3])for(let i=0;i<10;i++){let z=14+i+.5,y=1.9+(i+.5)*.32;m.box(x,y-.5,z,.10,1,.10,a.trim);m.box(x,y,z,.11,.11,1.05,a.trim)}
  m.box(-18.5,5.02,34.9,15,.10,.10,a.trim);for(let x of [-25.8,-11.2])m.box(x,2.25,34,.24,3.5,.24,a.trim);
  // Lift shaft adjacent to landing; actual cabin follows player journey.
  let lx=-13.5,lz=30,h=P.height(w);for(let x of [lx-1,lx+1])for(let z of [lz-1,lz+1])m.box(x,3.4,z,.15,5.3,.15,a.trim);
  m.glassQuad([lx-1,.8,lz+1],[lx+1,.8,lz+1],[lx+1,6,lz+1],[lx-1,6,lz+1],'#a0bbc2');m.glassQuad([lx+1,.8,lz-1],[lx+1,.8,lz+1],[lx+1,6,lz+1],[lx+1,6,lz-1],'#a0bbc2');m.box(lx,.84+(w.lift074?h:(w.level074===1?3.2:0)),lz,1.85,.08,1.85,'#61757a');
  m.box(-18.5,5.65,33.8,6,.45,.12,'#233f55');lettering07(m,'VERTEILEREBENE',-18.5,5.65,33.71,.045,'#f2eee0');
 }
}

function stationScene063(m,state,route,cfg){
 m.reset();m.models073=cfg.models073!==false;m.external073=false;let w=state.stationWorld;let sun=Math.max(.68,Math.min(1,.68+(Math.sin((state.clock%1440-360)/720*Math.PI)+.3)*.25));m.tint=sun;
 m.box(-15,-.30,0,65,.60,100,'#777c74');
 // Track, sleepers, platform and tactile paving.
 for(let track of [0,4.2]){m.box(track,.035,0,3.3,.14,100,'#6f6b64');for(let z=-49;z<50;z+=.95)m.box(track,.10,z,2.4,.11,.21,'#514942');for(let x of [-.74,.74]){m.box(track+x,.14,0,.06,.12,100,'#7b8182');m.box(track+x,.205,0,.095,.045,100,'#c7caca')}}
 m.box(-16.65,.38,0,26.7,.76,77,'#a5a39a');m.box(-3.45,.78,0,.25,.04,77,'#dfd0a4');
 for(let z=-37;z<38;z+=.65)m.box(-3.45,.81,z,.20,.025,.075,'#e6d8b7');
 for(let z=-37;z<38;z+=2)m.box(-7.3,.765,z,7.2,.012,.018,'#8e928b');
 for(let z=-35;z<36;z+=10){m.box(-9.5,2.75,z,.20,4,.20,'#56656a');if(!root.BerlinPlaces074||!['arch','shed','brick'].includes(root.BerlinPlaces074.station(w.stationName,route.type).roof))m.box(-6.5,4.75,z,6.6,.15,9.95,'#758183');m.box(-6.5,4.63,z,3.5,.07,.17,'#ded9bf');m.box(-8.8,1.22,z,.58,.11,2.1,'#697d83');m.box(-9.03,1.50,z,.12,.53,2.1,'#596b70');for(let d of [-.8,.8])m.box(-8.8,.96,z+d,.12,.42,.13,'#475359')}
 // Station hall and staff office walls use the same coordinates as the walking collision model.
 m.box(-14.5,.775,0,8.9,.024,23.9,'#b3b0a7');m.box(-24.5,.775,-7.5,10.8,.024,8.8,'#898f8d');
 for(let wall of w.walls||[]){let [x1,z1,x2,z2]=wall,dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz);if(len<.1)continue;let x=(x1+x2)/2,z=(z1+z2)/2,alongX=Math.abs(dx)>Math.abs(dz);m.box(x,2.32,z,alongX?len:.16,3.12,alongX?.16:len,'#b4b1a6');m.box(x,.92,z,alongX?len+.02:.19,.26,alongX?.19:len+.02,'#59676c');if(len>3){for(let k=1.5;k<len-1;k+=3){let xx=x1+dx*k/len,zz=z1+dz*k/len;for(let side of [-1,1]){m.box(xx+(alongX?0:side*.09),2.85,zz+(alongX?side*.09:0),alongX?1.48:.035,1.03,alongX?.035:1.48,'#465e69');m.box(xx+(alongX?0:side*.12),2.86,zz+(alongX?side*.12:0),alongX?.06:.025,1.05,alongX?.025:.06,'#a3b0af')}}}}
 m.box(-14.5,3.94,0,9.3,.18,24.3,'#75858a');m.box(-24.5,3.94,-7.5,11.3,.18,9.3,'#788488');
 for(let z=-10;z<11;z+=5)m.box(-14.5,3.82,z,5.9,.08,.20,'#eee8d2');m.box(-24.5,3.82,-7,7,.08,.24,'#ede7d4');
 // Office desk, terminal, chair, filing cabinets. Keep the aisle clear.
 m.box(-24,1.53,-10.65,2.6,.13,.85,'#a59d89');for(let x of [-25.0,-23])m.box(x,1.13,-10.65,.13,.75,.13,'#566269');m.box(-24,1.97,-10.92,.75,.48,.12,'#273b46');m.box(-24,1.97,-10.84,.68,.40,.03,'#7698a2');m.box(-24,1.62,-10.42,.51,.035,.20,'#454e52');m.box(-24,1.23,-9.6,.57,.11,.56,'#546b75');m.box(-24,1.55,-9.35,.57,.58,.13,'#546b75');m.box(-28.9,1.65,-7.8,.65,1.7,2.8,'#777f7e');for(let z=-8.8;z<=-6.8;z+=1)m.box(-28.54,1.65,z,.05,.06,.2,'#ced0c6');
 // Hall: ticket machines, information board, waiting seats, doors.
 for(let x of [-16.7,-15.5]){m.box(x,1.74,7.0,.73,1.88,.55,'#8e9897');m.box(x,2.19,6.70,.57,.55,.055,'#365b6e');m.box(x,1.72,6.68,.49,.21,.05,'#36424a');m.box(x,1.22,6.68,.32,.13,.04,'#27353e')}
 m.box(-14.0,2.95,-2.5,2.9,.85,.18,'#243b4c');m.box(-14.0,3.03,-2.39,2.65,.11,.03,'#d7c58c');for(let j=0;j<3;j++)m.box(-14.0,2.87-j*.15,-2.39,2.62,.05,.025,'#a4b8c2');
 for(let z of [8.8,10.2]){m.box(-11.1,1.22,z,.60,.12,1.15,'#6d8188');m.box(-10.82,1.49,z,.12,.52,1.15,'#6d8188')}
 // Open forecourt with paving, shelters, planters and trees.
 m.box(-20.0,.78,25,18.5,.04,24.5,'#9b9d91');for(let z=14;z<37;z+=2)m.box(-20,.81,z,18,.012,.026,'#777f76');for(let x=-28;x<-11;x+=2)m.box(x,.81,25,.026,.012,24,'#777f76');
 for(let z of [16,34]){m.box(-28.0,1.06,z,2.3,.57,2.3,'#777b72');m.box(-28.0,2.6,z,.24,2.8,.24,'#635949');ellipsoid063(m,-28,4.4,z,1.5,1.7,1.4,'#627a50')}
 m.box(-23,3.55,35.8,8,.17,2.5,'#778989');for(let x of [-26.6,-19.4])m.box(x,2.13,35.8,.13,2.7,.13,'#586b71');
 for(let x of [-33,14])for(let z=-39;z<=39;z+=16){let h=9+hash(z+x)*10;m.box(x,h/2,z,7,h,13,'#a49d90');for(let y=2;y<h-1;y+=3)m.box(x+(x<0?3.53:-3.53),y,z,.055,1.3,8.5,'#526773')}
 for(let a of state.traffic||[]){if(a.type==='car'||Math.abs(a.z)>85)continue;let x=a.lane===0?0:4.2,idx=m.n;vehicle(m,a.type,x,a.z,'Aktuell',a.dwell>0,true);let l=(palettes[a.type]||palettes['S-Bahn'])[3];vehicle(m,a.type,x,a.z-l-.65,'Aktuell',a.dwell>0,true);if(a.dir===-1)for(let k=idx;k<m.n;k+=6){m.data[k]=2*x-m.data[k];m.data[k+2]=2*a.z-m.data[k+2]}}
 for(let a of w.npcs||[])if(Math.hypot(a.x-w.x,a.z-w.z)<65)person063(m,{...a,lod:cfg.quality==='Niedrig'||Math.hypot(a.x-w.x,a.z-w.z)>28},state.clock);
 for(let o of w.objects||[]){m.tint=1;m.box(o.x,.81,o.z,.74,.025,.74,'#c5ad70')}
 let name=String(w.stationName||'BERLIN');let kind=w.architecture||'surface';let color=kind==='brick'?'#9c674b':kind==='metro'?'#708d96':'#a7b2b1';
 for(let z of [-20,20]){m.box(-6.5,2.95,z,4.0,.62,.12,'#233f55');lettering07(m,name,-6.5,2.95,z-.07,Math.min(.045,3.55/(6*Math.max(1,name.length))),'#f0efdc')}
 if(kind==='glass'&&!root.BerlinPlaces074){for(let z=-35;z<36;z+=7){m.box(-6.5,5.75,z,6.6,.15,6.9,'#7c9ba6');m.box(-3.4,3.1,z,.16,4.9,.16,'#536c75');m.box(-9.7,3.1,z,.16,4.9,.16,'#536c75')}}
 if(kind==='brick'){for(let z=-11;z<=11;z+=1){m.box(-19.1,1.12,z,.035,.16,.92,color)}for(let i=0;i<9;i++)m.box(-19.12,1.0+i*.31,-11.9,.04,.025,5.0,'#705345')}
 if(kind==='metro'){m.box(0,5.1,0,23,.4,100,'#697d82');m.box(8.0,2.4,0,.4,4.8,100,'#718289');for(let z=-35;z<36;z+=7){m.box(-9.5,3.1,z,.35,4.8,.35,'#52717b');m.box(-7,4.9,z,5.8,.22,6.9,'#5e6c6d');m.box(7.7,2.8,z,.04,1.3,5.5,'#566e76');m.box(1.5,4.85,z,4.2,.10,.25,'#ede7d6')}}
 if(root.BerlinPlaces074)w.multi074=root.BerlinPlaces074.station(w.stationName,route.type).levels>1;stationDetails074(m,w,route);return {night:false,tunnel:kind==='metro',range:105};
}
function stationCamera063(w){let e=[w.x,2.42+(root.BerlinPlaces074&&w.multi074!==false?root.BerlinPlaces074.height(w):0),w.z];return {eye:e,target:[e[0]+Math.sin(w.yaw)*Math.cos(w.pitch||0)*12,e[1]+Math.sin(w.pitch||0)*12,e[2]+Math.cos(w.yaw)*Math.cos(w.pitch||0)*12]}}



function yardDetails074(m,w,route,state,cfg){
 let P=root.BerlinPlaces074;if(!P)return;let q=w.shunt074,bus=route.type==='Bus',setting=q?.setting||'hold';
  
 // Workshop inspection lane, tool carts, diagnostic bench and warning markings.
 if(route.type!=='Bus'){m.box(0,.026,10,1.22,.025,20,'#343c40');for(let z=1;z<20;z+=.55)m.box(0,.049,z,1.12,.025,.085,'#697579')}
 for(let side of [-1,1]){m.box(side*1.95,.031,10,.12,.028,21,'#e1bd70');m.box(side*2.35,.95,-2,.42,1.9,.45,'#657780');m.box(side*2.35,1.8,-2,.62,.18,.62,'#d4ad58')}
 m.box(-5.4,.62,11,.83,1.24,1.8,'#586e79');for(let i=0;i<4;i++)m.box(-4.97,.28+i*.23,11,.045,.06,1.55,'#acb8b9');m.box(-5.4,1.29,11,.94,.13,1.9,'#35454d');m.box(-5.4,1.68,11.45,.82,.59,.13,'#273b46');m.box(-5.4,1.68,11.36,.74,.50,.035,w.work?.kind==='repair'?'#d8bd66':'#7fa6a9');
 for(let z of [4,16]){m.box(-7.3,.5,z,1.0,1.0,1.35,'#994b40');m.box(-7.3,1.04,z,1.08,.12,1.44,'#36444b');for(let y=.20;y<.95;y+=.17)m.box(-6.78,y,z,.04,.055,1.18,'#c7c9c4')}

 m.box(6,-.26,107,43,.5,106,'#838888');
 for(let z=59;z<164;z+=2){let x=P.yardX(z,'exit');if(!bus){for(let side of [-.74,.74]){let xa=P.yardX(z-1,'exit')+side,xb=P.yardX(z+1,'exit')+side; m.quad([xa-.046,.165,z-1],[xa+.046,.165,z-1],[xb+.046,.165,z+1],[xb-.046,.165,z+1],'#c4c8ca');m.quad([xa-.035,.055,z-1],[xa-.035,.165,z-1],[xb-.035,.165,z+1],[xb-.035,.055,z+1],'#787e80');if(z>=100)m.box(side,.10,z,.08,.11,2.03,'#8b9596')}m.box(x,.035,z,2.4,.07,.22,'#615a53');if(z>=100)m.box(0,.035,z,2.4,.07,.22,'#615a53')}else{m.box(x,.015,z,4.7,.035,2.05,'#51565a');for(let d of [-2.2,2.2])m.box(x+d,.045,z,.07,.02,2,'#d8d1b3')}}
 for(let x of [-3.1,3.1]){m.box(x,2.7,66,.3,5.4,6.8,'#748487');m.box(x,2.7,66,.45,4.5,.45,'#4e727b')}
 m.box(0,5.35,66,6.5,.25,7,'#53666f');m.box(0,4.9,61.8,5.7,.58,.14,'#233f55');lettering07(m,'WASCHANLAGE',0,4.9,61.7,.055,'#f4eedc');
 for(let z of [64,68])for(let side of [-1,1]){let x=side*2.35;for(let i=0;i<12;i++){let yy=.3+i*.33;let swing=q?.washing?Math.sin(q.wash*8+i)*.15:0;m.box(x+swing,yy,z,1.05,.18,1.04,'#47798c')}}
 if(q?.washing){for(let i=0;i<55;i++){let z=62+hash(i+10)*8,x=(hash(i+500)-.5)*5,y=hash(i+Math.floor(q.wash*10))*4.8;m.box(x,y,z,.025,.22,.025,'#a6d2e0')}}
 m.box(-8,.12,70,6,.24,20,'#a8a39b');m.box(-9.8,1.1,70,.85,1.8,3.0,'#67767b');m.box(-9.26,1.45,70,.06,.34,1.2,'#8eafb9');
 m.box(-1.35,.34,100,.42,.55,.68,setting==='exit'?'#5c9b73':'#d7a45d');
 for(let z of [98,150]){let x=P.yardX(z,'exit')+2.2;m.box(x,1.55,z,.14,3.1,.14,'#737e80');m.box(x,2.86,z,.45,.62,.34,'#253038');m.box(x,2.96,z-.19,.25,.25,.04,q?.exitGranted&&q?.clear074?'#61e38c':'#f4493e')}
 for(let z=65;z<155;z+=15){m.box(-5.3,2.7,z,.14,5.4,.14,'#667579');m.box(-3.9,5.4,z,2.8,.12,.12,'#667579');if(!bus)m.box(P.yardX(z,'exit'),5.3,z,.028,.028,15,'#737f7f')}
 if(q){let x=P.yardX(q.z,setting),z=q.z;if(q.view===1||q.dir===-1)vehicle(m,route.type,x,z,'Aktuell',false,true,{line:w.fleet[w.selected]?.id,lights:true,display:true});else{let start=m.n;cockpit072(m,route.type,{...state,cab:state.cab||w.cab075,speed075:q.v*3.6,lever075:q.lever,limit075:q.z>=45&&q.z<=93?5:15,signal075:q.exitGranted&&q.clear074?'Fahrt':'Halt',line075:w.fleet[w.selected]?.id,emergency075:q.emergency},false);let h=P.yardHeading(z,setting),co=Math.cos(h),si=Math.sin(h);for(let i=start;i<m.n;i+=6){let a=m.data[i],b=m.data[i+2];m.data[i]=x+a*co+b*si;m.data[i+2]=z+b*co-a*si}for(let o of m.cabPoints075){let [a,y,b]=o.point;o.point=[x+a*co+b*si,y,z+b*co-a*si]}}}
}
function yardCamera074(w,type){let q=w.shunt074,P=root.BerlinPlaces074,h=P.yardHeading(q.z,q.setting),x=P.yardX(q.z,q.setting),z=q.z;if(q.view===1||q.dir===-1)return {eye:[x+8,7,z-16],target:[x,1.6,z+(q.dir===1?7:-8)]};let height=Math.min(2.65,(palettes[type]||palettes['S-Bahn'])[4]*.76),a=h+(q.yaw||0),pitch=q.pitch||0;return {eye:[x-Math.sin(h),height,z-Math.cos(h)],target:[x+Math.sin(a)*Math.cos(pitch)*35,height+Math.sin(pitch)*35,z+Math.cos(a)*Math.cos(pitch)*35]}}

function depotScene07(m,state,route,cfg){
 m.reset();m.models073=cfg.models073!==false;m.external073=false;m.tint=1;let w=state.depotWorld,road=['Bus','Straßenbahn'].includes(route.type),bus=route.type==='Bus';
 m.box(6,-.25,0,43,.5,68,'#838888');m.box(6,-.25,46,43,.5,26,'#767f7c');m.box(6,7.8,0,43,.2,68,'#929d9e');for(let z=35;z<59;z+=5){m.box(-11,.02,z,7,.035,.08,'#9b9d92');m.box(-14,1.9,z,.12,3.8,.12,'#637379');m.box(-13.5,3.8,z,1.0,.10,.24,'#e1ddc6')}
 for(let x of [-15,27]){m.box(x,3.8,0,.2,7.6,68,'#a3aaa7');for(let z=-29;z<33;z+=7){m.box(x+(x<0?.12:-.12),5.6,z,.04,2.1,4.7,'#7294a3');m.box(x+(x<0?.15:-.15),5.6,z,.04,.07,4.7,'#c7cecb')}}
 for(let z of [-33,33]){m.box(-10,3.8,z,10,7.6,.2,'#9aa4a2');for(let i=0;i<5;i++){let x=i*6; m.box(x,6.6,z,5.4,1.9,.2,'#667b83');if(z<0)m.box(x,2.8,z,5.4,5.6,.2,'#56656d');for(let y=1;y<5;y+=.6)if(z<0)m.box(x,y,z+.12,5.25,.04,.04,'#829195')}}
 for(let z=-28;z<=28;z+=8){m.box(6,7.45,z,42,.35,.3,'#536369');for(let x of [-8,3,14,24]){m.box(x,7.2,z,3.2,.09,.19,'#f1ecd9');m.box(x,3.6,z,.18,7.2,.24,'#66767c')}}
 m.box(-10.8,.12,0,6,.22,58,'#b3b0a2');m.box(-7.3,.24,0,.09,.03,58,'#d7bd75');
 let ordered=[w.fleet[w.selected],...w.fleet.filter((a,i)=>i!==w.selected)].filter(Boolean);for(let i=0;i<ordered.length;i++){let x=i*6.0;for(let z=-30;z<30;z+=6)m.box(x,.018,z,4.8,.02,.025,'#707878');if(!bus){for(let d of [-.74,.74])m.box(x+d,.09,0,.09,.13,68,'#bac2c2');for(let z=-30;z<31;z+=1.2)m.box(x,.025,z,2.3,.07,.19,'#63645f')}else{for(let side of [-1,1])m.box(x+side*2.35,.025,0,.08,.025,60,'#d5ca99')}
 if(!bus){for(let d of [-.74,.74])m.box(x+d,.09,46,.09,.13,26,'#bac2c2');for(let z=34;z<59;z+=1.2)m.box(x,.025,z,2.3,.07,.19,'#63645f')}else for(let d of [-2.35,2.35])m.box(x+d,.025,46,.08,.025,26,'#d5ca99');let a=ordered[i],detail=i<2;if(i!==0||!w.shunt074)vehicle(m,route.type,x,22,'Aktuell',false,detail,{line:a.id,lights:false,display:true});if(!road&&detail&&(i!==0||!w.shunt074)){let len=(palettes[route.type]||palettes['S-Bahn'])[3];vehicle(m,route.type,x,22-len-.65,'Aktuell',false,false)}if(i===0){m.box(x-2.2,.035,0,.14,.035,47,'#e1bd70');m.box(x+2.2,.035,0,.14,.035,47,'#e1bd70')}}
 for(let t of w.targets){m.box(t.x,.025,t.z,1.1,.035,1.1,'#d6b46b');if(t.id==='desk'){m.box(t.x,.80,t.z,.9,.13,1.5,'#938c7b');m.box(t.x,.42,t.z,.72,.75,1.3,'#657578');m.box(t.x,1.25,t.z+.3,.74,.45,.13,'#324b56');m.box(t.x,1.25,t.z+.23,.62,.34,.03,'#8eacb4')}else{m.box(t.x,1.0,t.z,.45,1.9,.46,'#596c73');m.box(t.x,1.77,t.z-.27,.43,.30,.06,'#91aeb4')}}
 for(let z of [-8,6,16]){m.box(-13.1,.75,z,1.2,1.5,2.4,'#586b73');for(let j=0;j<4;j++)m.box(-12.48,.3+j*.32,z,.04,.055,2.0,'#aab3b3')}
 yardDetails074(m,w,route,state,cfg);root.Berlin086?.depotMesh(m,w.anchor084,route.type,cfg.quality);if(w.anchor084){let d=root.Berlin084?.depots.find(x=>x.id===w.anchor084);if(d){for(let z of [38,83,121]){m.box(13,.07,z,3.8,.12,18,'#5d6368');for(let i=0;i<4;i++){m.box(11.25,.13,z-8+i*5,.08,.04,4.2,'#d7c36e');m.box(14.75,.13,z-8+i*5,.08,.04,4.2,'#d7c36e')}}for(let z of [43,54,86]){m.box(18,1.4,z,1.4,2.8,1.8,'#556773');m.box(18,2.8,z,1.55,.14,1.95,'#d0b672')}m.box(-9,2.2,-26,5,.9,.13,'#30434e');lettering07(m,d.id.toUpperCase(),-9,2.2,-26.08,.055,'#e9dfc2')}}return {night:false,tunnel:!w.shunt074||w.shunt074.z<30,range:w.shunt074?185:105};
}
function depotCamera07(w){let e=[w.x,1.68,w.z];return {eye:e,target:[e[0]+Math.sin(w.yaw)*Math.cos(w.pitch||0)*12,e[1]+Math.sin(w.pitch||0)*12,e[2]+Math.cos(w.yaw)*Math.cos(w.pitch||0)*12]}}

const vertex="attribute vec3 aPos;attribute vec3 aCol;attribute float aMat;uniform mat4 uMatrix;uniform vec3 uEye;varying vec3 vCol;varying vec3 vPos;varying float vDist;varying float vMat;void main(){gl_Position=uMatrix*vec4(aPos,1.0);vCol=aCol;vPos=aPos;vMat=aMat;vDist=distance(aPos,uEye);}";
const fragment="precision mediump float;varying vec3 vCol;varying vec3 vPos;varying float vDist;varying float vMat;uniform vec3 uFog;uniform vec2 uFogRange;uniform float uAlpha;uniform float uTextures;uniform float uDay;uniform sampler2D uAsphalt;uniform sampler2D uBrick;uniform sampler2D uConcrete;void main(){float f=smoothstep(uFogRange.x,uFogRange.y,vDist);vec3 material=vCol;float fade=(1.0-smoothstep(35.0,125.0,vDist))*uTextures; if(vMat>0.5&&uAlpha>0.9){vec3 tex;if(vMat<1.5){tex=texture2D(uAsphalt,fract(vPos.xz/3.5)).rgb;}else if(vMat<2.5){tex=texture2D(uBrick,fract(vec2(vPos.x+vPos.z,vPos.y)/2.0)).rgb;}else{tex=texture2D(uConcrete,fract(vec2(vPos.x+vPos.z,vPos.y+vPos.z*0.25)/3.0)).rgb;}material=mix(vCol,vCol*(0.62+tex*0.9),fade*0.85);}float light=mix(0.90,1.04,uDay);material=clamp(material*light,0.0,1.0);gl_FragColor=vec4(mix(material,uFog,f),uAlpha);}";
function shader(gl,t,src){let s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){let e=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(e)}return s}
function cameraFor(view,type,yaw=0,pitch=0,zoom=1,series,line){let h=root.BerlinVisual083?.dimension(series,line)?.height||(palettes[type]||palettes['S-Bahn'])[4];let eye,target;if(view===0){eye=[type==='Bus'?-0.63:0,Math.min(2.65,h*.76),-1.0];target=[eye[0]+Math.sin(yaw)*Math.cos(pitch)*50,eye[1]+Math.sin(pitch)*50,eye[2]+Math.cos(yaw)*Math.cos(pitch)*50]}else{let a=(view===1?.18:.45)+yaw,d=(view===1?25:42)*zoom,up=(view===1?6:23)*zoom+pitch*12;eye=[Math.sin(a)*d,Math.max(3,up),-Math.cos(a)*d];target=[0,1.5,-4]}return {eye,target}}

function texture073(gl,path){let t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,128,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);let item={t,ready:false};if(typeof Image!=='undefined'){let im=new Image();im.onload=()=>{try{gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);if((im.width&(im.width-1))===0&&(im.height&(im.height-1))===0){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}let ext=gl.getExtension('EXT_texture_filter_anisotropic')||gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)||1));item.ready=true}catch{}};im.onerror=()=>{item.ready=false};im.src=path}return item}

class Renderer{
 constructor(canvas){this.canvas=canvas;this.mesh=new Mesh();this.yaw=0;this.pitch=0;this.zoom=1;this.ready=false;this.error='';this.frames=0;this.fps=0;this.lastFps=0;this.lastView=-1;this.drag=null;this.setup();canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.ready=false;this.error='WebGL-Kontext verloren'});canvas.addEventListener('webglcontextrestored',()=>this.setup());canvas.addEventListener('pointerdown',e=>{this.drag={x:e.clientX,y:e.clientY};try{canvas.setPointerCapture(e.pointerId)}catch{}});canvas.addEventListener('pointermove',e=>{if(!this.drag)return;this.yaw=clamp(this.yaw+(e.clientX-this.drag.x)*.006,-1.45,1.45);this.pitch=clamp(this.pitch+(e.clientY-this.drag.y)*.005,-.55,.65);this.drag={x:e.clientX,y:e.clientY}});for(let t of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(t,()=>this.drag=null);canvas.addEventListener('wheel',e=>{if(this.lastView===0)return;e.preventDefault();this.zoom=clamp(this.zoom+e.deltaY*.001,.55,2.2)},{passive:false})}
 setup(){try{const gl=this.canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:false,powerPreference:'high-performance'});if(!gl)throw Error('WebGL nicht verfügbar');this.gl=gl;let L=root.BerlinLighting075,p,high=!!gl.getShaderPrecisionFormat?.(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision,deriv=!!gl.getExtension?.('OES_standard_derivatives');this.advanced075=false;this.shadow075=null;if(L)try{p=L.program(gl,L.vertex,L.fragment(deriv,high));this.advanced075=true}catch(e){this.visualError075=String(e.message||e)}if(!p){p=gl.createProgram();let vs=shader(gl,gl.VERTEX_SHADER,vertex),fs=shader(gl,gl.FRAGMENT_SHADER,fragment);gl.attachShader(p,vs);gl.attachShader(p,fs);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.deleteShader(vs);gl.deleteShader(fs)}this.program=p;if(this.advanced075)try{this.shadow075=L.init(gl,high)}catch(e){this.shadowError075=String(e.message||e)}this.buffer=gl.createBuffer();this.matBuffer=gl.createBuffer();this.textures073=['asphalt_02','brick_wall_001','concrete_wall_008'].map(x=>texture073(gl,'assets/textures/'+x+'.jpg'));this.hdTextures080=null;this.ultraTextures081=null;this.normalTextures075=this.advanced075?['asphalt_02','brick_wall_001','concrete_wall_008'].map(x=>texture073(gl,'assets/textures/'+x+'_normal.jpg')):[];this.loc={pos:gl.getAttribLocation(p,'aPos'),col:gl.getAttribLocation(p,'aCol'),mat:gl.getUniformLocation(p,'uMatrix'),eye:gl.getUniformLocation(p,'uEye'),fog:gl.getUniformLocation(p,'uFog'),range:gl.getUniformLocation(p,'uFogRange'),alpha:gl.getUniformLocation(p,'uAlpha'),material:gl.getAttribLocation(p,'aMat'),textures:gl.getUniformLocation(p,'uTextures'),day:gl.getUniformLocation(p,'uDay'),samplers:['uAsphalt','uBrick','uConcrete'].map(n=>gl.getUniformLocation(p,n))};if(this.advanced075)this.loc075=Object.fromEntries(['uLightMatrix','uSun','uWet','uReflect','uNormals','uShadowStrength','uShadowTexel','uHead','uNormalA','uNormalB','uNormalC','uShadow'].map(n=>[n,gl.getUniformLocation(p,n)]));gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);this.ready=true;this.error=''}catch(e){this.ready=false;this.error=String(e.message||e)}}
 resetCamera(){this.yaw=0;this.pitch=0;this.zoom=1}
 render(state,route,cfg,view){if(!this.ready)return false;try{let gl=this.gl,c=this.canvas,scale=cfg.scale080??((root.navigator?.maxTouchPoints||0)>0?(cfg.quality==='Niedrig'?.7:cfg.quality==='Mittel'?.9:1.05):(cfg.quality==='Niedrig'?.7:cfg.quality==='Mittel'?1:1.4)),[w,h]=root.Berlin080?root.Berlin080.resolution(c.clientWidth,c.clientHeight,scale):[960,540];if(c.width!==w||c.height!==h){c.width=w;c.height=h}let sceneKey=state.walkWorld084?'walk':state.depotWorld?'depot':state.stationWorld?'station':state.workScene?'work':'drive';if(view!==this.lastView||sceneKey!==this.lastScene){this.resetCamera();this.lastView=view;this.lastScene=sceneKey}let actualView=state.driving?view:(view===0?2:view),cam=state.walkWorld084?walkCamera084(state.walkWorld084):state.depotWorld?.shunt074?yardCamera074(state.depotWorld,route.type):state.depotWorld?depotCamera07(state.depotWorld):state.stationWorld?stationCamera063({...state.stationWorld,multi074:!root.BerlinPlaces074||root.BerlinPlaces074.station(state.stationWorld.stationName,route.type).levels>1}):state.workScene?workplaceCamera(state.workScene):cameraFor(actualView,route.type,this.yaw,this.pitch,this.zoom,state.cab?.series076,state.line075||state.cab?.line),env=state.walkWorld084?walkScene084(this.mesh,state,route,cfg):state.depotWorld?depotScene07(this.mesh,state,route,cfg):state.stationWorld?stationScene063(this.mesh,state,route,cfg):state.workScene?workplaceScene(this.mesh,state,route,cfg):buildScene(this.mesh,state,route,cfg,actualView);let at083=root.BerlinVisual083?.atmosphere(state.clock,cfg.weather),fog=env.tunnel?[.16,.18,.21]:at083?at083.fog:env.night?[.11,.16,.23]:cfg.weather==='Nebel'?[.68,.73,.77]:cfg.weather==='Regen'?[.43,.5,.56]:[.53,.67,.78];let end=cfg.weather==='Nebel'?115:env.range*.96,start=cfg.weather==='Nebel'?18:env.range*.35;let shadow075=root.BerlinLighting075?.pass(this,cam,state,cfg,env);gl.viewport(0,0,w,h);gl.clearColor(...fog,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.program);gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);if(!this.mesh.glass.length)gl.bufferData(gl.ARRAY_BUFFER,this.mesh.data.subarray(0,this.mesh.n),gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(this.loc.pos);gl.enableVertexAttribArray(this.loc.col);gl.vertexAttribPointer(this.loc.pos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(this.loc.col,3,gl.FLOAT,false,24,12);let viewMatrix075=multiply(perspective(Math.PI/3,w/h,.12,env.range+150),lookAt(cam.eye,cam.target));this.cabHits075=root.BerlinVisual075?this.mesh.cabPoints075.map(a=>{let p=root.BerlinVisual075.project(viewMatrix075,a.point);return p?{...p,id:a.id,label:a.label,radius:22}:null}).filter(Boolean):[];gl.uniformMatrix4fv(this.loc.mat,false,viewMatrix075);gl.uniform3fv(this.loc.eye,cam.eye);gl.uniform3fv(this.loc.fog,fog);gl.uniform2f(this.loc.range,start,end);gl.uniform1f(this.loc.alpha,1);gl.uniform1f(this.loc.day,env.tunnel?0:at083?at083.day*at083.factor:env.night?0:Math.max(.15,Math.sin((state.clock%1440-360)/720*Math.PI)));gl.uniform1f(this.loc.textures,cfg.quality==='Niedrig'||cfg.textures073===false?0:1);let touch=(root.navigator?.maxTouchPoints||0)>0,texBudget=root.Berlin085?.textureBudget(touch,cfg.quality,cfg.ultra081===true,gl.getParameter(gl.MAX_TEXTURE_SIZE))||1024;let hd=cfg.quality==='Hoch'&&cfg.textures073!==false&&texBudget>=2048;if(hd&&!this.hdTextures080){let names=['asphalt_02','brick_wall_001','concrete_wall_008'];this.hdTextures080={diff:names.map(x=>texture073(gl,'assets/textures/hd/'+x+'.jpg')),normal:this.advanced075?names.map(x=>texture073(gl,'assets/textures/hd/'+x+'_normal.jpg')):[]}}let ultra=hd&&cfg.ultra081===true&&texBudget>=4096;if(ultra&&!this.ultraTextures081){let names=['asphalt_02','brick_wall_001','concrete_wall_008'];this.ultraTextures081=names.map(x=>texture073(gl,'assets/textures/ultra/'+x+'.jpg'))}for(let i=0;i<3;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,(ultra&&this.ultraTextures081?.[i]?.ready?this.ultraTextures081[i]:hd&&this.hdTextures080?.diff[i]?.ready?this.hdTextures080.diff[i]:this.textures073[i]).t);gl.uniform1i(this.loc.samplers[i],i)}if(this.advanced075){let l=this.loc075;gl.uniformMatrix4fv(l.uLightMatrix,false,shadow075.matrix);gl.uniform3fv(l.uSun,shadow075.sun);gl.uniform1f(l.uWet,cfg.wet078===false?0:cfg.weather==='Regen'?1:cfg.weather==='Schnee'?.35:0);gl.uniform1f(l.uReflect,cfg.reflections075===false||cfg.quality==='Niedrig'?0:1);gl.uniform1f(l.uNormals,cfg.quality==='Niedrig'?0:1);gl.uniform1f(l.uShadowStrength,shadow075.strength);gl.uniform1f(l.uShadowTexel,1/(this.shadow075?.size||1024));gl.uniform1f(l.uHead,state.driving&&(env.night||env.tunnel)&&state.cab?.lights!==false?1:0);for(let i=0;i<3;i++){gl.activeTexture(gl.TEXTURE0+3+i);gl.bindTexture(gl.TEXTURE_2D,(hd&&this.hdTextures080?.normal[i]?.ready?this.hdTextures080.normal[i]:this.normalTextures075[i]).t);gl.uniform1i(l[['uNormalA','uNormalB','uNormalC'][i]],3+i)}gl.activeTexture(gl.TEXTURE0+6);gl.bindTexture(gl.TEXTURE_2D,this.shadow075?.tex||this.textures073[0].t);gl.uniform1i(l.uShadow,6)}gl.depthMask(true);gl.disable(gl.BLEND);
 // Batch all opaque triangles first, then depth-sort and batch glass: two draws on mobile.
 if(!this.mesh.glass.length){gl.bindBuffer(gl.ARRAY_BUFFER,this.matBuffer);gl.bufferData(gl.ARRAY_BUFFER,this.mesh.matData.subarray(0,this.mesh.n/6),gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(this.loc.material);gl.vertexAttribPointer(this.loc.material,1,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,this.mesh.n/6)}else{
  let data=this.mesh.data,n=this.mesh.n,eye=cam.eye;if(!this.batch||this.batch.length<n){this.batch=new Float32Array(data.length);this.matBatch073=new Float32Array(data.length/6)}let copyMat=(a,b,out)=>this.matBatch073.set(this.mesh.matData.subarray(a/6,b/6),out/6);
  let out=0,cursor=0;for(let [a,b] of this.mesh.glass){if(a>cursor){this.batch.set(data.subarray(cursor,a),out);copyMat(cursor,a,out);out+=a-cursor}cursor=b}if(cursor<n){this.batch.set(data.subarray(cursor,n),out);copyMat(cursor,n,out);out+=n-cursor}
  let opaque=out,dist=([a,b])=>{let x=0,y=0,z=0,c=0;for(let k=a;k<b;k+=6){x+=data[k];y+=data[k+1];z+=data[k+2];c++}return (x/c-eye[0])**2+(y/c-eye[1])**2+(z/c-eye[2])**2};
  for(let [a,b] of this.mesh.glass.slice().sort((a,b)=>dist(b)-dist(a))){this.batch.set(data.subarray(a,b),out);copyMat(a,b,out);out+=b-a}
  gl.bufferData(gl.ARRAY_BUFFER,this.batch.subarray(0,out),gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,this.matBuffer);gl.bufferData(gl.ARRAY_BUFFER,this.matBatch073.subarray(0,out/6),gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(this.loc.material);gl.vertexAttribPointer(this.loc.material,1,gl.FLOAT,false,0,0);if(opaque)gl.drawArrays(gl.TRIANGLES,0,opaque/6);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1f(this.loc.alpha,.16);gl.drawArrays(gl.TRIANGLES,opaque/6,(out-opaque)/6);gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform1f(this.loc.alpha,1);
 }
 let now=Date.now();if(!this.lastFps)this.lastFps=now;this.frames++;if(now-this.lastFps>=1000){this.fps=Math.round(this.frames*1000/(now-this.lastFps));this.frames=0;this.lastFps=now;if(root.Berlin086){let m=this.mesh,cap=root.Berlin086.trimTarget(m.data.length,m.n);cap=Math.ceil(cap/6)*6;if(cap<m.data.length){m.data=m.data.slice(0,cap);m.matData=m.matData.slice(0,cap/6);this.batch=null;this.matBatch073=null;this.shadowBatch075=null}}}return true}catch(e){this.ready=false;this.error=String(e.message||e);return false}}
}
root.Berlin3D={Renderer,Mesh,buildScene,walkScene084,walkCamera084,perspective,lookAt,multiply,cameraFor,palettes,trackOffset,workplaceScene,workplaceCamera,stationScene063,stationCamera063,depotScene07,depotCamera07,deformOSM073,stationDetails074,yardDetails074,yardCamera074,person063,panel075,tree075};
})(typeof window!=='undefined'?window:globalThis);
