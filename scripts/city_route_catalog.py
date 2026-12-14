"""Read route relations in member order; never bridge missing rail segments."""
import math, re, collections
def distance(a,b):
    return math.hypot((a[0]-b[0])*67700,(a[1]-b[1])*111200)
def length(points):
    return sum(distance(a,b) for a,b in zip(points,points[1:]))
def chains(segments):
    result=[]; current=[]
    for segment in segments:
        if not segment or len(segment)<2:
            if current: result.append(current); current=[]
            continue
        p=list(segment)
        if not current: current=p;continue
        if distance(current[-1],p[0])<0.75:current.extend(p[1:])
        elif distance(current[-1],p[-1])<0.75:current.extend(reversed(p[:-1]))
        elif len(current)>1 and distance(current[0],p[0])<0.75:
            current.reverse();current.extend(p[1:])
        elif len(current)>1 and distance(current[0],p[-1])<0.75:
            current.reverse();current.extend(reversed(p[:-1]))
        else:
            result.append(current);current=p
    if current:result.append(current)
    return result
def collect_relations(source):
    import osmium
    relations=[]; way_ids=set();stop_ids=set()
    class Reader(osmium.SimpleHandler):
        def relation(self,r):
            t=dict(r.tags);ref=t.get("ref","").strip().upper();route=t.get("route")
            if t.get("type")!="route":return
            network="sbahn" if route in ("train","light_rail") and re.fullmatch(r"S[0-9]{1,2}",ref) else "ubahn" if route=="subway" and re.fullmatch(r"U[0-9]{1,2}",ref) else "tram" if route=="tram" and re.fullmatch(r"(M)?[0-9]{1,2}",ref) else None
            if not network:return
            members=[];stops=[]
            for m in r.members:
                if m.type=="w" and not m.role.startswith(("platform","stop")):
                    members.append(m.ref);way_ids.add(m.ref)
                elif m.type=="n" and m.role.startswith(("stop","platform")):
                    stops.append(m.ref);stop_ids.add(m.ref)
            if members:relations.append({"id":str(r.id),"network":network,"line":ref,"from":t.get("from",""),"to":t.get("to",""),"members":members,"stops":stops})
    Reader().apply_file(str(source))
    return relations,way_ids,stop_ids
def build_catalog(relations,way_points,stop_points):
    routes=[]
    for r in relations:
        seq=[way_points.get(i) for i in r["members"]];parts=chains(seq)
        if not parts:continue
        best=max(parts,key=length);meters=round(length(best))
        if meters<200:continue
        missing=sum(p is None for p in seq)
        routes.append({"id":r["id"],"network":r["network"],"line":r["line"],"from":r["from"],"to":r["to"],"length":meters,"continuous":len(parts)==1 and missing==0,"missingWays":missing,"fragments":len(parts),"points":best,"stops":[stop_points[i] for i in r["stops"] if i in stop_points]})
    return {"schema":1,"license":"ODbL-1.0","source":"OSM route relations in Berlin Geofabrik extract","routes":sorted(routes,key=lambda r:(r["network"],r["line"],-r["length"]))}
