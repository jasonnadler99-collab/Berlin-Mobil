import assert from 'node:assert/strict';
import { NETWORK_SCHEMA, CORE_LINES, INFRASTRUCTURE_PROFILES, validateRouteRecord, projectStationSequence, simplifyPolyline, buildTrackLods, buildTrackGraph, extractOperationalFeatures, buildNetworkModel } from '../graphics/berlin-network.mjs';

assert.equal(NETWORK_SCHEMA, 2);
assert.deepEqual(CORE_LINES.map(x => x.id), ['S41', 'S42', 'S7', 'U8', 'M5', 'M27']);
assert.equal(INFRASTRUCTURE_PROFILES.sbahn.power.system, '750V-DC');
assert.equal(INFRASTRUCTURE_PROFILES.ubahn.power.pickup, 'side-contact-conductor-rail');
assert.equal(INFRASTRUCTURE_PROFILES.tram.power.pickup, 'overhead-catenary');
assert.equal(INFRASTRUCTURE_PROFILES.bus.mode, 'road');
const route = { id: '1001', network: 'sbahn', line: 'S41', length: 1200, points: [[13.4,52.5],[13.405,52.5],[13.41,52.501]], stops: [{name:'Start',point:[13.4,52.5]},{name:'Mitte',point:[13.405,52.5]},{name:'Ende',point:[13.41,52.501]}] };
assert.equal(validateRouteRecord(route), true);
assert.equal(validateRouteRecord({...route, points:[[13,52]]}), false);
const stations = projectStationSequence(route.points, route.stops);
assert.equal(stations.length, 3);
assert.equal(stations[0].name, 'Start');
assert(stations[2].position > stations[1].position);
const detailed = Array.from({length:101}, (_,i)=>[13.4+i*0.00001,52.5+Math.sin(i/10)*0.00001]);
const lod = buildTrackLods(detailed);
assert(lod.high.length >= lod.medium.length && lod.medium.length >= lod.low.length);
assert.deepEqual(lod.high[0], detailed[0]);
assert.deepEqual(lod.low.at(-1), detailed.at(-1));
assert(simplifyPolyline(detailed, 1000).length === 2);
const graph = buildTrackGraph([
 {id:'A',points:[[13.4,52.5],[13.401,52.5],[13.402,52.5]]},
 {id:'B',points:[[13.401,52.499],[13.401,52.5],[13.401,52.501]]},
 {id:'C',points:[[13.401,52.5],[13.402,52.501]]}
]);
assert(graph.nodes.length >= 5);
assert(graph.edges.length >= 5);
assert(graph.junctions.some(j => j.lines.length >= 3));
const features = {features:[
 {id:1,properties:{railway:'signal',signal:'main'},geometry:{type:'Point',coordinates:[13.4,52.5]}},
 {id:2,properties:{railway:'switch','railway:switch':'default'},geometry:{type:'Point',coordinates:[13.401,52.5]}}
]};
const ops = extractOperationalFeatures(features);
assert.equal(ops.signals.length,1);
assert.equal(ops.switches.length,1);
const model = buildNetworkModel({schema:1,license:'ODbL-1.0',routes:[route]});
assert.equal(model.schema,2);
assert.equal(model.stats.availableLines,1);
assert.equal(model.stats.unavailableLines,5);
assert.equal(model.lines.find(x=>x.id==='S41').stationSequence.length,3);
assert.equal(model.lines.find(x=>x.id==='U8').geometry,null);
console.log('Berlin network schema, line catalog, station projection, LOD, graph topology and OSM feature extraction passed.');

// The runtime resolver must preserve the existing S41 detail asset and return
// a network-profile binding without requiring real files in this code-only ZIP.
const { resolveLineGeometry } = await import('../graphics/berlin-network.mjs');
const detail = { id: 'local-s41-gesundbrunnen', network: 'sbahn', line: 'S41', length: 1400, points: [[13.4,52.5],[13.405,52.5],[13.41,52.5]], stops: [{name:'Gesundbrunnen',point:[13.4,52.5]},{name:'Wedding',point:[13.405,52.5]}] };
const mockFetch = async url => ({ ok: true, json: async () => String(url).includes('routes.json') ? {schema:1,license:'ODbL-1.0',routes:[{...detail,id:'1001'}]} : detail });
const resolved = await resolveLineGeometry('br483', null, mockFetch, '/osm/');
assert.equal(resolved.line, 'S41');
assert.equal(resolved.network, 'sbahn');
assert.equal(resolved.source, 'osm-s41-detail');
assert.equal(resolved.infrastructure.power.system, '750V-DC');
assert.equal(resolved.networkModel.stats.availableLines, 1);
console.log('Runtime OSM resolver and existing S41 asset integration passed.');
