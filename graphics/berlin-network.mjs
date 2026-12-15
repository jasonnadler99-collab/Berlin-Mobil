/**
 * Berlin Mobil 2.0 – gemeinsames Strecken- und Infrastrukturmodell.
 * Geometrie wird ausschließlich aus vorhandenen OSM-Projektdateien übernommen.
 * Nicht gelieferte Höhen, Signale oder Weichen werden ausdrücklich nicht erfunden.
 */
import { SERVICE, linePath } from './world-rules.mjs?v=2';
import { fetchCatalog, catalogRoutes, routePath } from './route-catalog.mjs';

export const NETWORK_SCHEMA = 2;
export const NETWORK_SOURCE = Object.freeze({ provider: 'OpenStreetMap', license: 'ODbL-1.0' });

export const INFRASTRUCTURE_PROFILES = Object.freeze({
  sbahn: Object.freeze({
    mode: 'rail', gaugeMm: 1435, trackForm: 'ballasted-double-rail',
    power: Object.freeze({ system: '750V-DC', pickup: 'side-contact-conductor-rail', visual: 'conductor-rail' }),
    environment: Object.freeze(['open-air', 'cutting', 'bridge', 'tunnel']),
    signalData: 'osm-when-available; simulation-signals-are-separate',
    switchData: 'osm-when-available; junction-candidates-are-not-confirmed-switches'
  }),
  ubahn: Object.freeze({
    mode: 'rail', gaugeMm: 1435, trackForm: 'ballasted-or-fixed-track',
    power: Object.freeze({ system: '750V-DC', pickup: 'side-contact-conductor-rail', visual: 'conductor-rail' }),
    environment: Object.freeze(['tunnel', 'elevated', 'surface']),
    signalData: 'osm-when-available; simulation-signals-are-separate',
    switchData: 'osm-when-available; junction-candidates-are-not-confirmed-switches'
  }),
  tram: Object.freeze({
    mode: 'rail', gaugeMm: 1435, trackForm: 'embedded-or-ballasted-track',
    power: Object.freeze({ system: '600V-DC', pickup: 'overhead-catenary', visual: 'catenary' }),
    environment: Object.freeze(['street-running', 'reserved-track', 'bridge']),
    signalData: 'road-signals-and-transit-priority-when-available',
    switchData: 'osm-when-available; junction-candidates-are-not-confirmed-switches'
  }),
  bus: Object.freeze({
    mode: 'road', gaugeMm: null, trackForm: 'road-lanes',
    power: Object.freeze({ system: 'vehicle-specific', pickup: 'vehicle', visual: 'none' }),
    environment: Object.freeze(['street', 'bus-lane', 'bridge', 'tunnel']),
    signalData: 'road-traffic-signals-when-available',
    switchData: 'road-junctions-and-turn-restrictions-when-available'
  })
});

// Kernkorridore für den schrittweisen Ausbau. Verfügbarkeit entsteht erst,
// wenn die passende, lizenzierte Geometrie im bestehenden Repository liegt.
export const CORE_LINES = Object.freeze([
  Object.freeze({ id: 'S41', network: 'sbahn', serviceTypes: ['br483'], priority: 1, environment: ['open-air', 'bridge', 'tunnel'], geometry: ['assets/osm/city-tiles/routes.json', 'assets/osm/s41-gesundbrunnen.json', 'assets/osm/sbahn.geojson'] }),
  Object.freeze({ id: 'S42', network: 'sbahn', serviceTypes: ['br483'], priority: 2, environment: ['open-air', 'bridge', 'tunnel'], geometry: ['assets/osm/city-tiles/routes.json', 'assets/osm/sbahn.geojson'] }),
  Object.freeze({ id: 'S7', network: 'sbahn', serviceTypes: ['br481'], priority: 3, environment: ['open-air', 'bridge', 'tunnel'], geometry: ['assets/osm/city-tiles/routes.json', 'assets/osm/sbahn.geojson'] }),
  Object.freeze({ id: 'U8', network: 'ubahn', serviceTypes: ['h'], priority: 4, environment: ['tunnel'], geometry: ['assets/osm/city-tiles/routes.json', 'assets/osm/ubahn.geojson'] }),
  Object.freeze({ id: 'M5', network: 'tram', serviceTypes: ['flexity'], priority: 5, environment: ['street-running', 'reserved-track'], geometry: ['assets/osm/city-tiles/routes.json', 'assets/osm/tram.geojson'] }),
  Object.freeze({ id: 'M27', network: 'bus', serviceTypes: ['citaro'], priority: 6, environment: ['street', 'bus-lane'], geometry: ['assets/osm/city-tiles/routes.json', 'assets/osm/bus.geojson'] })
]);

const finitePoint = p => Array.isArray(p) && p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]);
const meters = (a, b) => Math.hypot((a[0] - b[0]) * 67700, (a[1] - b[1]) * 111200);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function distanceToLine(point, points) {
  let best = Infinity;
  for (let i = 1; i < (points || []).length; i++) {
    const a = points[i - 1], b = points[i], ax = a[0] * 67700, ay = a[1] * 111200;
    const dx = (b[0] - a[0]) * 67700, dy = (b[1] - a[1]) * 111200;
    const px = point[0] * 67700 - ax, py = point[1] * 111200 - ay;
    const t = clamp((px * dx + py * dy) / Math.max(1e-8, dx * dx + dy * dy), 0, 1);
    best = Math.min(best, Math.hypot(px - dx * t, py - dy * t));
  }
  return best;
}

export function validateRouteRecord(route) {
  return !!route && typeof route.id === 'string' && /^\d+$/.test(route.id) &&
    typeof route.line === 'string' && typeof route.network === 'string' &&
    Array.isArray(route.points) && route.points.length >= 2 && route.points.every(finitePoint) &&
    Number.isFinite(route.length) && route.length > 200;
}

export function projectStationSequence(points, stops = [], maxDistance = 100) {
  if (!Array.isArray(points) || points.length < 2) return [];
  const cumulative = [0];
  for (let i = 1; i < points.length; i++) cumulative.push(cumulative[i - 1] + meters(points[i - 1], points[i]));
  const projected = [];
  for (const stop of stops) {
    if (!stop || typeof stop.name !== 'string' || !finitePoint(stop.point)) continue;
    let best = null;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const ax = a[0] * 67700, ay = a[1] * 111200, dx = (b[0] - a[0]) * 67700, dy = (b[1] - a[1]) * 111200;
      const px = stop.point[0] * 67700 - ax, py = stop.point[1] * 111200 - ay;
      const t = clamp((px * dx + py * dy) / Math.max(1e-8, dx * dx + dy * dy), 0, 1);
      const distance = Math.hypot(px - dx * t, py - dy * t);
      if (!best || distance < best.distance) best = { distance, position: cumulative[i - 1] + t * (cumulative[i] - cumulative[i - 1]) };
    }
    if (best && best.distance <= maxDistance) projected.push({ id: stop.id || `${stop.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, name: stop.name, position: best.position, offsetMeters: best.distance });
  }
  projected.sort((a, b) => a.position - b.position);
  return projected.filter((s, i, a) => !i || s.position - a[i - 1].position > 12);
}

/** Ramer-Douglas-Peucker LODs in metres; endpoints are always preserved. */
export function simplifyPolyline(points, toleranceMeters = 1) {
  if (!Array.isArray(points) || points.length <= 2) return (points || []).map(p => [...p]);
  const origin = points[0], xy = points.map(p => [(p[0] - origin[0]) * 67700, (p[1] - origin[1]) * 111200]);
  const keep = new Uint8Array(points.length); keep[0] = 1; keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]], tol2 = toleranceMeters * toleranceMeters;
  while (stack.length) {
    const [start, end] = stack.pop(), a = xy[start], b = xy[end], dx = b[0] - a[0], dy = b[1] - a[1];
    let max = tol2, index = -1;
    for (let i = start + 1; i < end; i++) {
      const p = xy[i], t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / Math.max(1e-8, dx * dx + dy * dy), 0, 1);
      const ex = p[0] - a[0] - dx * t, ey = p[1] - a[1] - dy * t, d2 = ex * ex + ey * ey;
      if (d2 > max) { max = d2; index = i; }
    }
    if (index >= 0) { keep[index] = 1; stack.push([start, index], [index, end]); }
  }
  return points.filter((_, i) => keep[i]).map(p => [...p]);
}

export function buildTrackLods(points) {
  return Object.freeze({ high: simplifyPolyline(points, 0.75), medium: simplifyPolyline(points, 2.5), low: simplifyPolyline(points, 8) });
}

/** Build a shared topology graph. Crossings without shared OSM nodes are not joined. */
export function buildTrackGraph(lines, toleranceMeters = 1.5) {
  const nodes = [], edges = [], bins = new Map(), cell = Math.max(2, toleranceMeters * 2);
  const key = (x, y) => `${x}:${y}`;
  const addNode = (p, lineId) => {
    const x = p[0] * 67700, y = p[1] * 111200, gx = Math.floor(x / cell), gy = Math.floor(y / cell);
    for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) for (const index of bins.get(key(gx + ox, gy + oy)) || []) {
      const n = nodes[index]; if (Math.hypot(n.x - x, n.y - y) <= toleranceMeters) { n.lines.add(lineId); return index; }
    }
    const index = nodes.length; nodes.push({ id: `n${index}`, point: [...p], x, y, lines: new Set([lineId]), degree: 0 });
    const k = key(gx, gy); if (!bins.has(k)) bins.set(k, []); bins.get(k).push(index); return index;
  };
  for (const line of lines || []) {
    if (!Array.isArray(line.points) || line.points.length < 2) continue;
    let previous = -1;
    for (const p of line.points) {
      if (!finitePoint(p)) continue;
      const current = addNode(p, line.id);
      if (previous >= 0 && current !== previous) {
        const a = nodes[previous], b = nodes[current], lengthMeters = Math.hypot(a.x - b.x, a.y - b.y);
        if (lengthMeters > 0.2) { edges.push({ id: `e${edges.length}`, from: a.id, to: b.id, line: line.id, lengthMeters }); a.degree++; b.degree++; }
      }
      previous = current;
    }
  }
  const junctions = nodes.filter(n => n.degree >= 3).map(n => ({ id: `junction-${n.id}`, node: n.id, point: [...n.point], degree: n.degree, lines: [...n.lines].sort(), kind: 'topology-junction-candidate', confirmedSwitch: false }));
  return { nodes: nodes.map(n => ({ ...n, lines: [...n.lines].sort() })), edges, junctions };
}

export function extractOperationalFeatures(featureCollection) {
  const signals = [], switches = [];
  for (const feature of featureCollection?.features || []) {
    const tags = feature.properties || {}, coords = feature.geometry?.coordinates;
    if (!finitePoint(coords)) continue;
    if (tags.railway === 'signal') signals.push({ id: String(feature.id || `signal-${signals.length}`), point: [...coords], kind: tags.signal || tags['railway:signal'] || 'unspecified', source: 'OpenStreetMap' });
    if (tags.railway === 'switch') switches.push({ id: String(feature.id || `switch-${switches.length}`), point: [...coords], kind: tags['railway:switch'] || 'unspecified', source: 'OpenStreetMap', confirmed: true });
  }
  return { signals, switches };
}

export function buildNetworkModel(routeCatalog, { operationalFeatures = null } = {}) {
  const valid = routeCatalog?.schema === 1 && routeCatalog?.license === 'ODbL-1.0' && Array.isArray(routeCatalog.routes) ? routeCatalog.routes.filter(validateRouteRecord) : [];
  const lines = [];
  for (const descriptor of CORE_LINES) {
    const candidates = valid.filter(r => r.network === descriptor.network && r.line === descriptor.id).sort((a, b) => b.length - a.length);
    const chosen = candidates[0] || null;
    const stations = chosen ? projectStationSequence(chosen.points, chosen.stops || []) : [];
    lines.push({
      id: descriptor.id, network: descriptor.network, priority: descriptor.priority, environment: [...descriptor.environment],
      serviceTypes: [...descriptor.serviceTypes], status: chosen ? 'geometry-available' : 'geometry-not-in-repository',
      infrastructure: INFRASTRUCTURE_PROFILES[descriptor.network],
      geometry: chosen ? { relationId: chosen.id, source: 'assets/osm/city-tiles/routes.json', points: chosen.points.map(p => [...p]), lod: buildTrackLods(chosen.points), lengthMeters: chosen.length } : null,
      stationSequence: stations,
      elevationProfile: chosen?.points?.some(p => Number.isFinite(p[2])) ? chosen.points.map(p => Number.isFinite(p[2]) ? p[2] : null) : [],
      elevationSource: chosen?.points?.some(p => Number.isFinite(p[2])) ? 'OSM-geometry-z' : null,
      switches: [], signals: []
    });
  }
  const graphLines = lines.filter(l => l.geometry).map(l => ({ id: l.id, points: l.geometry.points }));
  const topology = buildTrackGraph(graphLines);
  const operational = extractOperationalFeatures(operationalFeatures);
  for (const line of lines) {
    const points = line.geometry?.points || [];
    line.switches = operational.switches.filter(s => points.length > 1 && distanceToLine(s.point, points) <= 25);
    line.signals = operational.signals.filter(s => points.length > 1 && distanceToLine(s.point, points) <= 25);
  }
  return { schema: NETWORK_SCHEMA, city: 'Berlin', expansion: 'incremental-citywide', source: NETWORK_SOURCE, lines, topology, operationalFeatures: operational, stats: { availableLines: lines.filter(l => l.geometry).length, unavailableLines: lines.filter(l => !l.geometry).length, stations: lines.reduce((n, l) => n + l.stationSequence.length, 0), trackEdges: topology.edges.length, junctionCandidates: topology.junctions.length } };
}

let networkLoad = null;
export async function loadNetworkCatalog(baseUrl = 'assets/osm/city-tiles/routes.json', fetcher = fetch) {
  if (!networkLoad) networkLoad = fetchCatalog(baseUrl, fetcher).then(buildNetworkModel).catch(() => null);
  const result = await networkLoad;
  return result || buildNetworkModel(null);
}

/** Resolve a line using the same OSM files already used by the simulator. */
export async function resolveLineGeometry(type, relation = null, fetcher = fetch, base = '../assets/osm/') {
  const service = SERVICE[type];
  if (!service) throw new Error(`Unbekannter Fahrzeugtyp: ${type}`);
  if (service.network === 'bus') throw new Error('Für diese Buslinie ist noch kein verifizierter, zusammenhängender Linienpfad im Fahrbetrieb hinterlegt.');
  let path, line = service.line, source;
  if (relation) {
    const raw = await fetchCatalog(`${base}city-tiles/routes.json`, fetcher);
    const selected = catalogRoutes(raw, type).find(r => r.id === String(relation));
    if (!selected) throw new Error('Gewählte OSM-Linienrelation ist nicht verfügbar.');
    path = routePath(selected); line = selected.line; source = 'osm-route-catalog';
  } else if (service.line === 'S41') {
    const response = await fetcher(`${base}s41-gesundbrunnen.json`);
    if (!response.ok) throw new Error('Detaillierte S41-Gleisdaten fehlen.');
    path = routePath(await response.json()); source = 'osm-s41-detail';
  } else {
    const response = await fetcher(`${base}${service.network}.geojson`);
    if (!response.ok) throw new Error(`Liniengeodaten für ${service.line} fehlen.`);
    path = linePath(await response.json(), type, service.network, service.line); source = 'osm-line-geojson';
  }
  const descriptor = CORE_LINES.find(x => x.id === line && x.network === service.network);
  let networkModel = null;
  try { networkModel = await loadNetworkCatalog(`${base}city-tiles/routes.json`, fetcher); } catch {}
  return { path, line, network: service.network, source, infrastructure: INFRASTRUCTURE_PROFILES[service.network], environment: descriptor?.environment || (service.network === 'ubahn' ? ['unspecified'] : INFRASTRUCTURE_PROFILES[service.network].environment), priority: descriptor?.priority ?? 99, networkModel };
}
