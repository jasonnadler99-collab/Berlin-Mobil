// Conservative deployment allowlist. No fallback to a different transport network.
// Route files are existing OSM-derived data. A line segment is not a full timetable.
export const SERVICE=Object.freeze({
 br481:{network:'sbahn',line:'S7',operator:'sbahn',profession:'sbahn_driver'},
 br483:{network:'sbahn',line:'S41',operator:'sbahn',profession:'sbahn_driver'},
 h:{network:'ubahn',line:'U8',operator:'bvg',profession:'bvg_driver'},
 flexity:{network:'tram',line:'M5',operator:'bvg',profession:'bvg_driver'},
 citaro:{network:'bus',line:'M27',operator:'bvg',profession:'bvg_driver'}
});
export const JOBS=Object.freeze({
 civilian:{label:'Alltag',employer:'',top:0x344c65,accent:0x344c65,pants:0x344c60},
 bvg_driver:{label:'BVG · Fahrdienst',employer:'BVG',top:0x233d60,accent:0xf0cd30,pants:0x243650},
 bvg_service:{label:'BVG · Kundenservice',employer:'BVG',top:0x314b6b,accent:0xf0cd30,pants:0x26374a},
 bvg_security:{label:'BVG · Sicherheit',employer:'BVG',top:0x182b42,accent:0xe5cc39,pants:0x26313b},
 sbahn_driver:{label:'S-Bahn Berlin · Fahrdienst',employer:'S-Bahn',top:0x263b58,accent:0x793746,pants:0x2b3546},
 db_driver:{label:'DB · Fernverkehr Fahrdienst',employer:'DB',top:0x25354b,accent:0x833343,pants:0x202c40},
 db_service:{label:'DB · Zugbegleitung',employer:'DB',top:0x64313d,accent:0x283b53,pants:0x25364e},
 sbahn_service:{label:'S-Bahn Berlin · Kundenservice',employer:'S-Bahn',top:0x293d55,accent:0x793746,pants:0x25364e},
 db_security:{label:'DB · Sicherheit',employer:'DB Sicherheit',top:0x242c37,accent:0x9a9da0,pants:0x222a31},
 station_staff:{label:'Bahnhof · Aufsicht',employer:'Bahnhof',top:0x263b58,accent:0x793746,pants:0x26364b},
 track_worker:{label:'Gleisbau · Warnkleidung',employer:'Gleisbau',top:0xd77920,accent:0xdedfd5,pants:0x42484b},
 technician:{label:'Werkstatt · Technik',employer:'Technik',top:0x3c474f,accent:0xe6a43b,pants:0x3a424a},
 cleaner:{label:'Reinigung',employer:'Service',top:0x427c77,accent:0xc2ded5,pants:0x3b4149},
 police:{label:'Polizei (Spielmodell)',employer:'Polizei',top:0x24374a,accent:0x82a1b3,pants:0x263745},
 rescue:{label:'Rettungsdienst (Spielmodell)',employer:'Rettung',top:0xb83f32,accent:0xe7dcd1,pants:0x303743}
});
export function permits(type,network,line){const s=SERVICE[type];return !!s&&s.network===network&&s.line===line}
const distance=(a,b)=>Math.hypot((a[0]-b[0])*67700,(a[1]-b[1])*111200);
export function linePath(collection,type,network,line){
 if(!permits(type,network,line)||network==='bus')throw Error('Kein freigegebener Linienpfad');
 const segments=collection.features.filter(f=>f.geometry?.type==='LineString'&&(f.properties?.refs||String(f.properties?.ref||'').split('/')).includes(line)).map(f=>f.geometry.coordinates.filter(p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1]))).filter(a=>a.length>1);
 // Join only touching endpoints; never bridge missing sections or cross into another line.
 const chains=[];while(segments.length){let chain=segments.pop().slice(),changed=true;while(changed){changed=false;for(let i=0;i<segments.length;i++){let p=segments[i],a=chain[0],b=chain.at(-1),first=p[0],last=p.at(-1);if(distance(b,first)<.75){chain.push(...p.slice(1));}else if(distance(b,last)<.75){chain.push(...p.slice(0,-1).reverse());}else if(distance(a,last)<.75){chain.unshift(...p.slice(0,-1));}else if(distance(a,first)<.75){chain.unshift(...p.slice(1).reverse());}else continue;segments.splice(i,1);changed=true;break}}chains.push(chain)}
 const length=a=>a.slice(1).reduce((n,p,i)=>n+distance(a[i],p),0);
 const chain=chains.sort((a,b)=>length(b)-length(a))[0];if(!chain||length(chain)<200)throw Error('Kein ausreichend langer, verbundener Linienabschnitt');
 const origin=chain[0],points=chain.map(p=>[(p[0]-origin[0])*67700,(p[1]-origin[1])*111200]);let dist=[0];for(let i=1;i<points.length;i++)dist.push(dist.at(-1)+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
 return {network,line,points,dist,length:dist.at(-1),origin};
}
export function samplePath(path,d){d=Math.max(0,Math.min(path.length,d));let lo=0,hi=path.dist.length-1;while(hi-lo>1){let m=(lo+hi)>>1;if(path.dist[m]<=d)lo=m;else hi=m}const a=path.points[lo],b=path.points[hi],t=(d-path.dist[lo])/Math.max(.0001,path.dist[hi]-path.dist[lo]);return {x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,yaw:Math.atan2(b[0]-a[0],b[1]-a[1])}}
export function advanceWalker(state,dx,dz,canOccupy){if(!Number.isFinite(dx)||!Number.isFinite(dz))return state;const length=Math.hypot(dx,dz);if(length>150){dx*=150/length;dz*=150/length}const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.05));for(let i=0;i<steps;i++){const x=state.x+dx/steps,z=state.z+dz/steps;if(canOccupy(x,state.z))state.x=x;if(canOccupy(state.x,z))state.z=z}return state}
