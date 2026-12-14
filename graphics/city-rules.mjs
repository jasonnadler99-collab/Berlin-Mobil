// Entry points for one connected Berlin world. Districts are navigation groups, not map boundaries.
export const DISTRICTS={
  "Mitte": {
    "Gesundbrunnen": [
      13.388,
      52.549
    ],
    "Alexanderplatz": [
      13.413,
      52.522
    ],
    "Brandenburger Tor": [
      13.378,
      52.5163
    ],
    "Hauptbahnhof": [
      13.369,
      52.525
    ],
    "Moabit": [
      13.345,
      52.526
    ],
    "Wedding": [
      13.355,
      52.546
    ]
  },
  "Friedrichshain-Kreuzberg": {
    "Friedrichshain": [
      13.455,
      52.512
    ],
    "Kreuzberg": [
      13.405,
      52.499
    ],
    "Ostkreuz": [
      13.469,
      52.503
    ],
    "Warschauer Straße": [
      13.449,
      52.506
    ]
  },
  "Pankow": {
    "Pankow": [
      13.405,
      52.568
    ],
    "Prenzlauer Berg": [
      13.422,
      52.542
    ],
    "Weißensee": [
      13.46,
      52.555
    ],
    "Buch": [
      13.491,
      52.636
    ],
    "Karow": [
      13.469,
      52.615
    ],
    "Blankenburg": [
      13.446,
      52.592
    ]
  },
  "Charlottenburg-Wilmersdorf": {
    "Charlottenburg": [
      13.304,
      52.512
    ],
    "Wilmersdorf": [
      13.321,
      52.486
    ],
    "Zoologischer Garten": [
      13.332,
      52.507
    ],
    "Grunewald": [
      13.264,
      52.49
    ]
  },
  "Spandau": {
    "Spandau": [
      13.201,
      52.536
    ],
    "Staaken": [
      13.128,
      52.537
    ],
    "Siemensstadt": [
      13.266,
      52.536
    ],
    "Kladow": [
      13.145,
      52.454
    ]
  },
  "Steglitz-Zehlendorf": {
    "Steglitz": [
      13.329,
      52.458
    ],
    "Zehlendorf": [
      13.259,
      52.431
    ],
    "Wannsee": [
      13.179,
      52.421
    ],
    "Lichterfelde": [
      13.327,
      52.429
    ]
  },
  "Tempelhof-Schöneberg": {
    "Tempelhof": [
      13.385,
      52.465
    ],
    "Schöneberg": [
      13.349,
      52.486
    ],
    "Südkreuz": [
      13.365,
      52.475
    ],
    "Mariendorf": [
      13.387,
      52.439
    ],
    "Lichtenrade": [
      13.397,
      52.387
    ]
  },
  "Neukölln": {
    "Neukölln": [
      13.431,
      52.483
    ],
    "Britz": [
      13.424,
      52.453
    ],
    "Rudow": [
      13.496,
      52.416
    ],
    "Buckow": [
      13.433,
      52.417
    ]
  },
  "Treptow-Köpenick": {
    "Köpenick": [
      13.578,
      52.453
    ],
    "Adlershof": [
      13.541,
      52.435
    ],
    "Schöneweide": [
      13.51,
      52.455
    ],
    "Friedrichshagen": [
      13.624,
      52.45
    ],
    "Alt-Treptow": [
      13.466,
      52.49
    ],
    "Rahnsdorf": [
      13.693,
      52.452
    ]
  },
  "Marzahn-Hellersdorf": {
    "Marzahn": [
      13.568,
      52.544
    ],
    "Hellersdorf": [
      13.606,
      52.536
    ],
    "Biesdorf": [
      13.555,
      52.509
    ],
    "Kaulsdorf": [
      13.592,
      52.513
    ],
    "Mahlsdorf": [
      13.613,
      52.512
    ]
  },
  "Lichtenberg": {
    "Lichtenberg": [
      13.492,
      52.509
    ],
    "Hohenschönhausen": [
      13.509,
      52.557
    ],
    "Karlshorst": [
      13.525,
      52.481
    ],
    "Falkenberg": [
      13.543,
      52.582
    ]
  },
  "Reinickendorf": {
    "Reinickendorf": [
      13.336,
      52.573
    ],
    "Tegel": [
      13.282,
      52.587
    ],
    "Wittenau": [
      13.334,
      52.597
    ],
    "Frohnau": [
      13.29,
      52.633
    ],
    "Heiligensee": [
      13.229,
      52.615
    ],
    "Hermsdorf": [
      13.307,
      52.618
    ]
  }
};
export const REGIONS=Object.fromEntries(Object.entries(DISTRICTS).flatMap(([district,places])=>Object.entries(places).map(([name,origin])=>[name,{district,origin}])));
export function fillRegionSelect(select){const old=select.value;select.replaceChildren();for(const [district,places] of Object.entries(DISTRICTS)){const group=document.createElement('optgroup');group.label=district;for(const name of Object.keys(places)){const o=document.createElement('option');o.value=o.textContent=name;group.append(o)}select.append(group)}if(Object.hasOwn(REGIONS,old))select.value=old;else select.value='Gesundbrunnen';}
export function project(p,origin){return [(p[0]-origin[0])*111320*Math.cos(origin[1]*Math.PI/180),(p[1]-origin[1])*111320]}
export function contains(p,ring){let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside}return inside}
export function blocked(p,polygons,r=.22){for(const poly of polygons){if(p[0]+r<poly.minX||p[0]-r>poly.maxX||p[1]+r<poly.minZ||p[1]-r>poly.maxZ)continue;for(const [dx,dz] of [[0,0],[r,0],[-r,0],[0,r],[0,-r],[r*.707,r*.707],[-r*.707,r*.707],[r*.707,-r*.707],[-r*.707,-r*.707]]){const q=[p[0]+dx,p[1]+dz];if(contains(q,poly.rings[0])&&!poly.rings.slice(1).some(h=>contains(q,h)))return true}}return false}
export function railGraph(ways){const nodes=new Map(),edges=[];for(const w of ways){if(!['rail','light_rail','subway','tram'].includes(w.tags?.railway))continue;const layer=w.tags.layer||'0',kind=w.tags.railway;for(let i=1;i<w.points.length;i++){const keys=[w.points[i-1],w.points[i]].map(p=>kind+'|'+layer+'|'+p.map(v=>v.toFixed(7)).join(','));if(keys[0]===keys[1])continue;for(const k of keys)if(!nodes.has(k))nodes.set(k,new Set());nodes.get(keys[0]).add(keys[1]);nodes.get(keys[1]).add(keys[0]);edges.push({from:keys[0],to:keys[1],way:w.id,service:w.tags.service||null})}}return {nodes:nodes.size,edges:edges.length,junctions:[...nodes].filter(([k,v])=>v.size>2).length,serviceEdges:edges.filter(e=>e.service).length}}
export const DEFAULT_SETTINGS={quality:'balanced',control:'tsw',forward:'w',back:'s',left:'a',right:'d',run:'shift'};
export function validateSettings(input){const s={...DEFAULT_SETTINGS};if(['low','balanced','high'].includes(input?.quality))s.quality=input.quality;if(['tsw','classic'].includes(input?.control))s.control=input.control;const keys=['forward','back','left','right','run'];const v=keys.map(k=>String(input?.[k]||s[k]).toLowerCase());if(v.every(k=>/^[a-z]$|^shift$|^arrow(up|down|left|right)$/.test(k))&&new Set(v).size===v.length)keys.forEach((k,i)=>s[k]=v[i]);return s}
export function validateSave(v){if(v?.version!==1||!['br481','br483','h','flexity','citaro'].includes(v.vehicle)||!Number.isFinite(v.z)||v.z<0||v.z>565||!Number.isFinite(v.x)||Math.abs(v.x)>3.8)return null;return {version:1,vehicle:v.vehicle,z:v.z,x:v.x,time:Number.isFinite(v.time)?Math.max(0,v.time):0,settings:validateSettings(v.settings)}}
