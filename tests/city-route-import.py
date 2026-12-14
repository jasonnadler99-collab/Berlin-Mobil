import sys
sys.path.insert(0,'scripts')
from city_route_catalog import chains,build_catalog
a=[13.4,52.5];b=[13.4,52.51];c=[13.4,52.52];d=[13.6,52.52]
assert chains([[a,b],[c,b]])==[[a,b,c]]
assert len(chains([[a,b],None,[c,d]]))==2
r={'id':'1','network':'sbahn','line':'S7','from':'A','to':'B','members':[1,2],'stops':[]}
v=build_catalog([r],{1:[a,b],2:[c,b]}, {})['routes'][0]
assert v['continuous'] and v['length']>2000
assert not build_catalog([r],{1:[a,b]}, {})['routes'][0]['continuous']
print('Route relation continuity and missing member checks passed')
