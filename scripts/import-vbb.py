#!/usr/bin/env python3
"""Generate compact, dated VBB scheduled services for Berlin Mobil. Standard library only."""
import argparse,csv,datetime,json,zipfile,io,urllib.request,pathlib
URL="https://unternehmen.vbb.de/gtfs"
LINES={"S7","S41","U8","M5","M27"}
def build(archive,day):
    def rows(name,optional=False):
        if optional and name not in archive.namelist(): return []
        with archive.open(name) as raw:
            return list(csv.DictReader(io.TextIOWrapper(raw,encoding="utf-8-sig",newline="")))
    stamp=day.strftime("%Y%m%d")
    active={r["service_id"] for r in rows("calendar.txt",True) if r["start_date"]<=stamp<=r["end_date"] and r[day.strftime("%A").lower()]=="1"}
    for r in rows("calendar_dates.txt",True):
        if r["date"]==stamp:
            if r["exception_type"]=="1": active.add(r["service_id"])
            elif r["exception_type"]=="2": active.discard(r["service_id"])
    routes={r["route_id"]:r for r in rows("routes.txt") if r["route_short_name"] in LINES}
    trips={r["trip_id"]:r for r in rows("trips.txt") if r["route_id"] in routes and r["service_id"] in active}
    times={k:[] for k in trips}
    with archive.open("stop_times.txt") as raw:
        for r in csv.DictReader(io.TextIOWrapper(raw,encoding="utf-8-sig",newline="")):
            if r["trip_id"] in times:
                times[r["trip_id"]].append([int(r["stop_sequence"]),r["stop_id"],r["arrival_time"],r["departure_time"]])
    ids={v[1] for vals in times.values() for v in vals}
    stops={r["stop_id"]:{"name":r["stop_name"],"lat":float(r["stop_lat"]),"lon":float(r["stop_lon"]),"parent":r.get("parent_station","")} for r in rows("stops.txt") if r["stop_id"] in ids}
    services=[]
    for k,t in trips.items():
        vals=sorted(times[k])
        if len(vals)<2 or any(v[1] not in stops for v in vals): continue
        services.append({"id":k,"line":routes[t["route_id"]]["route_short_name"],"headsign":t.get("trip_headsign",""),"block":t.get("block_id") or None,"stops":[v[1:] for v in vals]})
    if not services: raise ValueError("No matching services for "+stamp)
    return {"date":day.isoformat(),"source":URL,"attribution":"VBB Verkehrsverbund Berlin-Brandenburg GmbH, CC BY 4.0, filtered","stops":stops,"trips":services}
def main():
    p=argparse.ArgumentParser();p.add_argument("--date",default=datetime.date.today().isoformat());p.add_argument("--zip");p.add_argument("--out",default="assets/vbb/schedule.json");args=p.parse_args()
    if args.zip: source=zipfile.ZipFile(args.zip)
    else:
        with urllib.request.urlopen(URL,timeout=120) as response:
            data=response.read(250_000_001)
        if len(data)>250_000_000: raise ValueError("Feed exceeds size limit")
        source=zipfile.ZipFile(io.BytesIO(data))
    with source: result=build(source,datetime.date.fromisoformat(args.date))
    path=pathlib.Path(args.out);path.parent.mkdir(parents=True,exist_ok=True)
    tmp=path.with_suffix(".tmp");tmp.write_text(json.dumps(result,ensure_ascii=False,separators=(",",":")),encoding="utf-8");tmp.replace(path)
    print(len(result["trips"]),"scheduled trips",len(result["stops"]),"stops",result["date"])
if __name__=="__main__": main()
