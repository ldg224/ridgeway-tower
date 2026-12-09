// Ridgeway (XRDG): a fictional single-runway airport.
// World units are metres. +x is east, +y is south (so north is up on screen).
// Runway 27 runs from x=3000 (threshold 27, east end) to x=0 (threshold 09, west end).

export const AIRPORT = {
  name: 'Ridgeway',
  icao: 'XRDG',
  tower: 'Ridgeway Tower',
  ground: 'Ridgeway Ground',
  freq: '118.300',
  depFreq: '124.5',
  wind: '270/08',
  qnh: 1016,
  rwy: { name: '27', recip: '09', x0: 0, x1: 3000, y: 0, width: 45, heading: 270 },
};

export const AY = -180; // taxiway A
export const HY = -90; // holding points
export const BY = -380; // apron taxilane B
export const GY = -470; // gate stands

export const NODES = new Map();
export const EDGES = [];
const ADJ = new Map();

function addNode(id, x, y, kind = 'twy') {
  NODES.set(id, { id, x, y, kind });
  ADJ.set(id, []);
}
function addEdge(a, b, name) {
  const A = NODES.get(a);
  const B = NODES.get(b);
  const e = { a, b, name, len: Math.hypot(A.x - B.x, A.y - B.y) };
  EDGES.push(e);
  ADJ.get(a).push({ to: b, e });
  ADJ.get(b).push({ to: a, e });
}

export const CONNECTORS = [1, 2, 3, 4, 5].map((n, i) => ({
  name: 'A' + n,
  x: i * 750,
  hold: 'A' + n + 'H',
  rwy: 'R' + n,
  junction: 'A@' + i * 750,
}));

export const GATES = Array.from({ length: 8 }, (_, i) => {
  const x = 1080 + i * 130;
  return { n: i + 1, x, node: 'G' + (i + 1), push: 'B@' + x };
});

// Taxiway A, parallel to the runway
const A_XS = [0, 750, 950, 1500, 2050, 2250, 3000];
A_XS.forEach((x) => addNode('A@' + x, x, AY));
for (let i = 1; i < A_XS.length; i++) addEdge('A@' + A_XS[i - 1], 'A@' + A_XS[i], 'A');

// Connectors A1-A5: taxiway A -> holding point -> runway
for (const c of CONNECTORS) {
  addNode(c.hold, c.x, HY, 'hold');
  addNode(c.rwy, c.x, 0, 'rwy');
  addEdge(c.junction, c.hold, c.name);
  addEdge(c.hold, c.rwy, c.name);
}
for (let i = 1; i < CONNECTORS.length; i++) addEdge(CONNECTORS[i - 1].rwy, CONNECTORS[i].rwy, 'RWY');

// Apron taxilane B, joined to A by K (west) and L (east)
const B_XS = [950, ...GATES.map((g) => g.x), 2050];
B_XS.forEach((x) => addNode('B@' + x, x, BY, 'apron'));
for (let i = 1; i < B_XS.length; i++) addEdge('B@' + B_XS[i - 1], 'B@' + B_XS[i], 'B');
addEdge('A@950', 'B@950', 'K');
addEdge('A@2050', 'B@2050', 'L');

for (const g of GATES) {
  addNode(g.node, g.x, GY, 'gate');
  addEdge(g.push, g.node, 'GATE');
}

export const TAXIWAYS = new Set(['A', 'B', 'K', 'L', ...CONNECTORS.map((c) => c.name)]);

export const connector = (name) => CONNECTORS.find((c) => c.name === name);
export const gateByNum = (n) => GATES.find((g) => g.n === n);

// Shortest taxi route between two nodes. Never uses the runway itself, and only enters
// a runway or gate node when that node is the start or the end. Taxiways not named in
// `via` cost far more, so a route the controller gives is followed whenever it exists.
export function findPath(from, to, via = []) {
  if (from === to) return [from];
  const viaSet = new Set(via);
  const dist = new Map([[from, 0]]);
  const prev = new Map();
  const done = new Set();
  for (;;) {
    let u = null;
    let best = Infinity;
    for (const [k, v] of dist) if (!done.has(k) && v < best) { best = v; u = k; }
    if (u === null) return null;
    if (u === to) break;
    done.add(u);
    for (const { to: v, e } of ADJ.get(u)) {
      if (e.name === 'RWY') continue;
      const kind = NODES.get(v).kind;
      if ((kind === 'rwy' || kind === 'gate') && v !== to) continue;
      // First and last segments (gate lead-in, connector to the holding point) never need naming
      const free = e.name === 'GATE' || u === from || v === to;
      const w = e.len * (viaSet.size && !free && !viaSet.has(e.name) ? 40 : 1);
      if (best + w < (dist.get(v) ?? Infinity)) {
        dist.set(v, best + w);
        prev.set(v, u);
      }
    }
  }
  const path = [to];
  while (path[0] !== from) path.unshift(prev.get(path[0]));
  return path;
}

// Taxiway names along a route, without repeats ("B, L, A, A5").
export function routeNames(path) {
  const names = [];
  for (let i = 1; i < path.length; i++) {
    const e = ADJ.get(path[i - 1]).find((n) => n.to === path[i]).e;
    if (e.name !== 'GATE' && names[names.length - 1] !== e.name) names.push(e.name);
  }
  return names;
}

export function nearestNode(x, y, filter = () => true) {
  let best = null;
  let bd = Infinity;
  for (const n of NODES.values()) {
    if (!filter(n)) continue;
    const d = Math.hypot(n.x - x, n.y - y);
    if (d < bd) { bd = d; best = n; }
  }
  return best;
}
