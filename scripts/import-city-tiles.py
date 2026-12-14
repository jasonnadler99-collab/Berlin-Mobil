#!/usr/bin/env python3
"""Convert the official public Geofabrik Berlin extract into static metric OSM tiles."""
import argparse, collections, json, math, pathlib, hashlib, os
GRID, X, Z = 1000, 67700, 111320
SOURCE = "https://download.geofabrik.de/europe/germany/berlin/"
LICENSE = "ODbL-1.0"
def keys(points):
    xs=[math.floor((p[0]-13.4)*X/GRID) for p in points]
    zs=[math.floor((p[1]-52.52)*Z/GRID) for p in points]
    if (max(xs)-min(xs)+1)*(max(zs)-min(zs)+1)>2500: return []
    return [f"{x}_{z}" for x in range(min(xs),max(xs)+1) for z in range(min(zs),max(zs)+1)]
def output(data):
    return json.dumps(data,ensure_ascii=False,separators=(",",":"))
def generate(source,dest):
    import osmium
    tiles=collections.defaultdict(lambda: collections.defaultdict(list))
    counts=collections.Counter()
    def add(kind,item,points):
        for k in keys(points): tiles[k][kind].append(item)
        counts[kind]+=1
    def coords(nodes):
        return [[round(n.lon,7),round(n.lat,7)] for n in nodes if n.location.valid()]
    tags_to_keep=set("highway railway name oneway junction layer bridge tunnel service access motor_vehicle motorcar foot ref lanes maxspeed building building:levels height public_transport amenity shop leisure natural landuse".split())
    class Handler(osmium.SimpleHandler):
        def way(self,w):
            t=dict(w.tags)
            road=t.get("highway")
            rail=t.get("railway") in ("rail","subway","tram","light_rail","narrow_gauge")
            building=t.get("building") not in (None,"no")
            land=t.get("natural")=="water" or t.get("leisure")=="park" or t.get("landuse") in ("forest","grass","recreation_ground")
            if not (road or rail or building or land):return
            p=coords(w.nodes)
            if len(p)<2 or len(p)!=len(w.nodes):return
            tags={k:v for k,v in t.items() if k in tags_to_keep}
            way={"id":w.id,"tags":tags,"points":p}
            if road:add("roads",way,p)
            if rail:add("rail",way,p)
            if len(p)>=4 and p[0]==p[-1]:
                if building:
                    try:h=float(t.get("height","0").replace(" m",""))
                    except ValueError:h=0
                    if h<=0:
                        try:h=float(t.get("building:levels","3"))*3
                        except ValueError:h=9
                    if not math.isfinite(h):h=9
                    add("buildings",{"id":"osm-way"+str(w.id),"n":t.get("name",t.get("building",""))[:100],"h":max(2,min(150,h)),"osm":True,"p":[[p]]},p)
                if land:add("land",{"id":w.id,"kind":"water" if t.get("natural")=="water" else "green","p":p},p)
        def node(self,node):
            t=dict(node.tags)
            kind="signal" if t.get("highway")=="traffic_signals" else "station" if t.get("railway") in ("station","halt","tram_stop","subway_entrance") or t.get("highway")=="bus_stop" or t.get("public_transport") in ("station","stop_position") else None
            if not kind or not node.location.valid():return
            p=[round(node.lon,7),round(node.lat,7)]
            add("places",{"id":node.id,"kind":kind,"name":t.get("name",""),"point":p},[p])
    Handler().apply_file(str(source),locations=True,idx="flex_mem")
    if len(tiles)<200 or counts["buildings"]<50000 or counts["roads"]<20000:raise RuntimeError(f"Incomplete Berlin extract: {counts}, {len(tiles)} tiles")
    dest.mkdir(parents=True,exist_ok=True)
    total=0
    for key,part in sorted(tiles.items()):
        s=output({"license":LICENSE,"tile":key,**part});total+=len(s.encode())
        if len(s.encode())>30_000_000:raise RuntimeError("Oversized tile "+key)
        (dest/(key+".json")).write_text(s,encoding="utf-8")
    if total>650_000_000:raise RuntimeError("Static data exceeds repository budget")
    digest=hashlib.sha256()
    with source.open("rb") as stream:
        for chunk in iter(lambda:stream.read(1024*1024),b""):digest.update(chunk)
    manifest={"schema":1,"grid":GRID,"license":LICENSE,"source":SOURCE,"attribution":"© OpenStreetMap contributors; extract by Geofabrik","revision":digest.hexdigest()[:16],"tiles":sorted(tiles),"counts":dict(counts),"bytes":total}
    (dest/"manifest.json").write_text(output(manifest),encoding="utf-8")
    print(output(manifest))
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("source",type=pathlib.Path);p.add_argument("dest",type=pathlib.Path);a=p.parse_args();generate(a.source,a.dest)
