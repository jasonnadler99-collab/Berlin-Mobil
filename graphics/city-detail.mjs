// Spatial lookups and visual parameters independent of the renderer.
export function spatialIndex(items,size=32){
 const bins=new Map(),large=[];
 for(const item of items){const a=Math.floor(item.minX/size),b=Math.floor(item.maxX/size),c=Math.floor(item.minZ/size),d=Math.floor(item.maxZ/size);if((b-a+1)*(d-c+1)>256){large.push(item);continue}for(let x=a;x<=b;x++)for(let z=c;z<=d;z++){const k=x+':'+z;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(item)}}
 return (x,z,r=.3)=>{const found=new Set(large);for(let i=Math.floor((x-r)/size);i<=Math.floor((x+r)/size);i++)for(let j=Math.floor((z-r)/size);j<=Math.floor((z+r)/size);j++)for(const p of bins.get(i+':'+j)||[])found.add(p);return [...found]};
}
export function footprint(rings){const p=rings[0];return {rings,minX:Math.min(...p.map(v=>v[0])),maxX:Math.max(...p.map(v=>v[0])),minZ:Math.min(...p.map(v=>v[1])),maxZ:Math.max(...p.map(v=>v[1]))}}
export function roadStyle(tags={}){
 const kind=tags.highway||'',motor=/^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|living_street|service)(_link)?$/.test(kind),cycle=kind==='cycleway';
 const lanes=Math.max(1,Math.min(8,parseInt(tags.lanes)||(/motorway|trunk/.test(kind)?3:kind==='service'||tags.oneway==='yes'?1:2)));
 const widthTag=parseFloat(tags.width),width=Number.isFinite(widthTag)&&widthTag>=.7&&widthTag<=35?widthTag:motor?lanes*3.1:cycle?1.8:1.6;
 const speed=parseInt(tags.maxspeed)||(/motorway|trunk/.test(kind)?80:kind==='living_street'?10:kind==='residential'||kind==='service'?30:50);
 return {motor,cycle,width,lanes,limit:Math.min(100,speed)/3.6,sidewalk:motor&&!/motorway|trunk|service/.test(kind)&&tags.sidewalk!=='no',mark:motor&&lanes>=2&&kind!=='living_street'};
}
export function nearestPlace(points,x,z,max=250){let best=null,dist=max;for(const p of points){const d=Math.hypot(p.x-x,p.z-z);if(p.name&&d<dist){best=p;dist=d}}return best?{name:best.name,distance:Math.round(dist)}:null;}
export function buildingTone(id){let h=2166136261;for(const c of String(id))h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)%6}

 // Heights from explicit tags first; use type-specific estimates only when metadata is missing.
 export function buildingHeight(b){
 const t=b.tags||{},h=parseFloat(String(t.height||'').replace(',','.')),levels=parseFloat(t['building:levels']);
 if(Number.isFinite(h)&&h>0)return Math.max(2,Math.min(150,h));
 if(Number.isFinite(levels)&&levels>0)return Math.max(2,Math.min(150,levels*3));
 const kind=t.building||'',estimated=/^(garage|garages|shed|hut|carport|roof|service)$/.test(kind)?3:/^(house|detached|semidetached_house|bungalow)$/.test(kind)?6:/^(apartments|residential|office|hotel)$/.test(kind)?12:9;
 const stored=Number(b.h);
 return Math.max(2,Math.min(150,Number.isFinite(stored)&&stored>0&&stored!==9?stored:estimated));
 }

export function buildingVertical(b){const t=b.tags||{},kind=t.building||b.n||'',h=buildingHeight(b),min=parseFloat(t.min_height);if(kind==='roof'||kind==='carport'){const base=Number.isFinite(min)&&min>=0?min:4.5;return {base,top:Math.max(base+.3,Number.isFinite(parseFloat(t.height))?h:base+.3)};}const base=Number.isFinite(min)&&min>=0?Math.min(min,h-.2):0;return {base,top:h};}
