// Headless tests: node test/run.mjs
import { parse, tokenize } from '../js/parser.js';
import { Game, NM } from '../js/sim.js';
import { toSpeech } from '../js/data.js';
import { findPath, routeNames, CONNECTORS } from '../js/airport.js';

let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails++; console.log('FAIL', msg); } else console.log('ok  ', msg); };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg} -> ${JSON.stringify(a)}`);

// ---- parser ----
const P = (s) => parse(s);
eq(P('Falcon 123 pushback approved').callsign, { airline: 'falcon', digits: '123' }, 'digits callsign');
eq(P('falcon one two three push back approved').cmds.map((c) => c.type), ['PUSH'], 'push back words');
eq(P('summit niner four taxi to holding point alpha four runway two seven via bravo lima alpha').cmds[0], { type: 'TAXI', at: 0, via: ['B', 'L', 'A'], entry: 'A4', gate: null, dest: 'rwy' }, 'taxi with via + entry');
eq(P('comet forty five taxi to gate six via alpha kilo bravo').cmds[0].gate, 6, 'taxi to gate');
eq(P('comet forty five').callsign.digits, '45', 'group form number');
eq(P('harbour 12 runway 27 cleared to land').cmds.map((c) => c.type), ['LAND'], 'fuzzy airline + land');
eq(P('harbour 12 runway 27 cleared to land').callsign, { airline: 'harbor', digits: '12' }, 'harbour -> harbor');
eq(P('orbit to one line up and wait runway two seven').callsign.digits, '21', '"to" as two in callsign');
eq(P('orbit 21 runway 27 cleared for takeoff').cmds.map((c) => c.type), ['TAKEOFF'], 'takeoff');
eq(P('orbit 21 runway two seven cleared for take off').cmds.map((c) => c.type), ['TAKEOFF'], 'take off words');
eq(P('cedar 301 runway 09 cleared for takeoff').cmds.map((c) => c.type), ['BADRWY', 'TAKEOFF'], 'wrong runway flagged');
eq(P('falcon 88 contact departure 124.5 good day').cmds.map((c) => c.type), ['HANDOFF'], 'handoff');
eq(P('falcon 88 go around').cmds.map((c) => c.type), ['GOAROUND'], 'go around');
eq(P('falcon 88 hold position').cmds.map((c) => c.type), ['HOLD'], 'hold position');
eq(P('falcon 88 taxi to runway 27 via alpha hold short runway 27').cmds.map((c) => c.type), ['TAXI'], 'hold short is not hold position');
eq(P('falcon 88 exit alpha two').cmds[0].twy, 'A2', 'exit');
eq(P('falcon one hundred twenty three').callsign.digits, '123', 'hundred form');
eq(P('Falcon 123 taxi to runway 27 via A5').cmds[0].entry, 'A5', 'A5 token');
eq(P('falcon 123 taxi via alpha to holding point alpha five').cmds[0].via, ['A'], 'alpha to holding stays "to"');
eq(toSpeech('Falcon 123, holding point A5 runway 27, via B L A, departure 124.5'), 'Falcon one two three, holding point alpha five runway two seven, via bravo lima alpha, departure one two four decimal five', 'toSpeech');

// ---- routes ----
eq(routeNames(findPath('B@1340', 'A5H')), ['B', 'L', 'A', 'A5'], 'gate 3 push spot to A5');
eq(routeNames(findPath('A3H', 'G2')), ['A3', 'A', 'K', 'B'], 'A3 exit to gate 2');
ok(findPath('A3H', 'G2').every((n) => !n.startsWith('R')), 'routes never use the runway');

// ---- full departure ----
function sim(seed = 1) {
  let s = seed;
  const rng = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const g = new Game({ rng });
  g.nextSpawn = 1e9; // no random traffic
  g.log = [];
  g.on('pilot', (p) => g.log.push(`${p.ac.cs}: ${p.text}`));
  g.on('event', (e) => g.log.push(`EVENT ${e.text} (${e.points})`));
  return g;
}
const run = (g, secs, until) => { for (let i = 0; i < secs * 10; i++) { g.update(0.1); if (until && until()) return true; } return !until; };

{
  const g = sim();
  g.spawnDeparture();
  const ac = g.aircraft[0];
  run(g, 6);
  ok(ac.req === 'push', 'departure requests push');
  g.transmit(`${ac.cs} pushback approved`);
  ok(ac.state === 'PUSHING', 'pushing');
  ok(run(g, 120, () => ac.state === 'READY_TAXI'), 'push completes');
  g.transmit(`${ac.tel} ${ac.num.split('').join(' ')} taxi to holding point alpha five runway two seven via bravo lima alpha`);
  ok(ac.state === 'TAXI', 'taxiing');
  ok(run(g, 600, () => ac.state === 'HOLDING'), `reaches holding point (t=${g.t.toFixed(0)})`);
  g.transmit(`${ac.cs} line up and wait runway 27`);
  ok(run(g, 120, () => ac.state === 'LINED_UP'), 'lined up');
  g.transmit(`${ac.cs} runway 27 cleared for takeoff`);
  ok(ac.state === 'TAKEOFF', 'takeoff roll');
  ok(run(g, 120, () => ac.state === 'AIRBORNE'), `airborne at x=${ac.x.toFixed(0)}`);
  run(g, 20);
  g.transmit(`${ac.cs} contact departure 124.5 good day`);
  ok(ac.handedOff, 'handed off');
  ok(run(g, 300, () => !g.aircraft.includes(ac)), 'departure leaves');
  ok(g.score === 15, `score 15 (${g.score})`);
  console.log(g.log.join('\n'));
}

// ---- full arrival ----
{
  const g = sim(7);
  g.spawnArrival();
  const ac = g.aircraft[0];
  run(g, 5);
  g.transmit(`${ac.cs} runway 27 cleared to land`);
  ok(ac.landClear, 'cleared to land');
  ok(run(g, 400, () => ac.state === 'VACATED'), `vacated via ${ac.exit} (t=${g.t.toFixed(0)})`);
  g.transmit(`${ac.cs} taxi to gate ${ac.gate}`);
  ok(ac.state === 'TAXI_IN', 'taxi in');
  ok(run(g, 600, () => ac.state === 'PARKED'), `parked (t=${g.t.toFixed(0)})`);
  ok(g.score === 10, `score 10 (${g.score})`);
  console.log(g.log.join('\n'));
}

// ---- go-around when not cleared ----
{
  const g = sim(3);
  g.spawnArrival();
  const ac = g.aircraft[0];
  ok(run(g, 400, () => ac.state === 'GOAROUND'), 'go-around without clearance');
  ok(g.stats.ga === 1, 'go-around counted');
}

// ---- incursion: takeoff from A5 while another departure is lined up at A4 ----
{
  const g = sim(5);
  g.spawnDeparture();
  g.spawnDeparture();
  const [d1, d2] = g.aircraft;
  for (const d of [d1, d2]) g.transmit(`${d.cs} pushback approved`);
  run(g, 120, () => d1.state === 'READY_TAXI' && d2.state === 'READY_TAXI');
  g.transmit(`${d1.cs} taxi to holding point A4 runway 27`);
  g.transmit(`${d2.cs} taxi to holding point A5 runway 27`);
  run(g, 600, () => d1.state === 'HOLDING' && d2.state === 'HOLDING');
  g.transmit(`${d1.cs} line up and wait runway 27`);
  run(g, 120, () => d1.state === 'LINED_UP');
  g.transmit(`${d2.cs} cleared for takeoff runway 27`);
  run(g, 90);
  ok(g.stats.inc === 1, `incursion detected (${g.stats.inc})`);
  ok(d2.state === 'LINED_UP' || d2.state === 'REJECT', `departure rejected takeoff (${d2.state})`);
}

// ---- arrival goes around when a departure sits on the runway ----
{
  const g = sim(9);
  g.spawnDeparture();
  const d = g.aircraft[0];
  g.transmit(`${d.cs} pushback approved`);
  run(g, 120, () => d.state === 'READY_TAXI');
  g.transmit(`${d.cs} taxi to holding point A5`);
  run(g, 600, () => d.state === 'HOLDING');
  g.transmit(`${d.cs} line up and wait`);
  g.spawnArrival();
  const a = g.aircraft[1];
  g.transmit(`${a.cs} cleared to land`);
  ok(run(g, 400, () => a.state === 'GOAROUND'), 'go-around for occupied runway');
}

// ---- random traffic soak: nothing throws, aircraft keep flowing ----
{
  const g = sim(11);
  g.nextSpawn = 5;
  g.start();
  for (let i = 0; i < 20 * 60 * 10; i++) g.update(0.1);
  ok(g.aircraft.length > 0 && g.aircraft.length < 30, `soak: ${g.aircraft.length} aircraft after 20 min, ${g.stats.ga} go-arounds`);
}

console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);
