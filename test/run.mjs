// Headless tests: node test/run.mjs
import { parse, tokenize } from '../js/parser.js';
import { Game, NM } from '../js/sim.js';
import { toSpeech } from '../js/data.js';
import { PHRASEOLOGY } from '../js/phraseology.js';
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
// ---- extended phraseology ----
const T = (s) => P(s).cmds.map((c) => c.type);
eq(P('falcon 123 wind two seven zero degrees eight knots runway two seven cleared for takeoff').cmds.find((c) => c.type === 'WIND'), { type: 'WIND', at: 0, dir: '270', kts: '8', gust: null }, 'wind group');
eq(T('falcon 123 wind 270 at 12 gusting 22 runway 27 cleared to land'), ['WIND', 'LAND'], 'wind with landing clearance');
eq(T('falcon 123 wind two seven zero one two runway two seven cleared for takeoff'), ['WIND', 'TAKEOFF'], 'run-on wind does not break');
eq(P('falcon 123 runway 27 cleared for immediate takeoff').cmds[0].immediate, true, 'immediate takeoff');
eq(T('falcon 123 are you ready for immediate departure'), ['QUERY_READY'], 'ready for immediate?');
eq(P('falcon 123 line up and be ready for immediate departure').cmds[0], { type: 'LINEUP', at: 0, immediate: true, cond: null }, 'line up, be ready immediate');
eq(P('falcon 123 take off immediately or vacate the runway').cmds.map((c) => [c.type, c.immediate]), [['TAKEOFF', true]], 'take off immediately or vacate');
eq(P('falcon 123 behind the landing comet 45 line up and wait runway 27 behind').callsign.airline, 'falcon', 'addressee not the target');
eq(P('falcon 123 behind the landing comet 45 line up and wait runway 27 behind').cmds[0].cond, { company: false, kind: 'landing', airline: 'comet', digits: '45' }, 'conditional line up target');
eq(P('falcon 123 behind the landing traffic on short final line up and wait behind').cmds[0].cond.kind, 'landing', 'behind landing traffic');
eq(T('falcon 123 follow company taxi to holding point alpha five'), ['FOLLOW', 'TAXI'], 'follow company + taxi');
eq(P('falcon 123 follow company').cmds[0].target.company, true, 'company target');
eq(P('falcon 123 give way to the comet 45 passing left to right').cmds[0].target.airline, 'comet', 'give way target');
eq(P('comet 45 vacate when able').cmds[0].able, true, 'vacate when able');
eq(P('comet 45 expedite vacating').cmds.map((c) => [c.type, c.expedite]), [['EXIT', true]], 'expedite vacating');
eq(P('comet 45 roll to the end').cmds[0].twy, 'A1', 'roll to the end');
eq(P('comet 45 vacate next right alpha three').cmds[0].twy, 'A3', 'vacate next right A3');
eq(P('falcon 123 contact departure one two four decimal five good day').cmds[0], { type: 'HANDOFF', at: 0, unit: 'departure', freq: '124.5', monitor: false, whenVacated: false }, 'full handoff');
eq(P('falcon 123 contact departure 124.5').cmds[0].freq, '124.5', 'handoff digits');
eq(P('falcon 123 contact radar one two four point five').cmds[0].freq, '124.5', 'point as decimal');
eq(P('comet 45 contact ground one two one decimal nine when vacated').cmds.find((c) => c.type === 'HANDOFF').whenVacated, true, 'ground when vacated');
eq(P('falcon 123 monitor tower one one eight decimal three').cmds[0].unit, 'tower', 'monitor tower');
eq(P('falcon 123 after departure turn left heading one eight zero climb five thousand feet cleared for takeoff').cmds.map((c) => c.type), ['HEADING', 'CLIMB', 'TAKEOFF'], 'after departure heading + climb');
eq(P('falcon 123 climb and maintain three thousand five hundred feet').cmds[0].ft, 3500, 'altitude words');
eq(P('falcon 123 climb flight level seven zero').cmds[0].fl, 70, 'flight level');
eq(P('falcon 123 fly runway heading').cmds[0].hdg, 270, 'runway heading');
eq(T('falcon 123 go around i say again go around fly runway heading climb three thousand'), ['GOAROUND', 'HEADING', 'CLIMB'], 'go around with instructions');
eq(T('falcon 123 hold position cancel takeoff clearance i say again cancel takeoff clearance'), ['HOLD'], 'cancel takeoff clearance');
eq(P('falcon 123 taxi to gate four correction gate five').cmds[0].gate, 5, 'correction gate');
eq(P('falcon 123 taxi to holding point alpha five via bravo correction kilo alpha').cmds[0].via, ['K', 'A'], 'correction taxiway');
eq(T('falcon 123 disregard'), ['DISREGARD'], 'disregard');
eq(T('falcon 123 say again'), ['SAYAGAIN'], 'say again');
eq(P('falcon 123 number two for departure').cmds[0], { type: 'NUMBER', at: 0, n: 2 }, 'number two for departure');
eq(T('comet 45 continue approach number two'), ['CONT_APPROACH', 'NUMBER'], 'continue approach number 2');
eq(T('comet 45 expect late landing clearance'), ['ACK'], 'expect');
eq(T('comet 45 report four mile final'), ['ACK'], 'report');
eq(P('comet 45 land after the falcon 123 runway 27 cleared to land').cmds[0].after.airline, 'falcon', 'land after');
eq(P('comet 45 land after the falcon 123 runway 27 cleared to land').callsign.airline, 'comet', 'land after addressee');
eq(P('falcon 123 pushback approved face east').cmds[0].face, 90, 'push facing east');
eq(P('falcon 123 push back approved tail west').cmds[0].face, 90, 'tail west = facing east');
eq(T('falcon 123 start up approved'), ['START'], 'start up');
eq(T('falcon 123 expedite taxi'), ['TAXISPEED'], 'expedite taxi');
eq(T('falcon 123 continue taxi'), ['CONTINUE'], 'continue taxi is not a new clearance');
eq(T('falcon 123 squawk four five two one'), ['SQUAWK'], 'squawk');
eq(T('falcon 123 caution wake turbulence'), ['ACK'], 'caution wake');
eq(T('falcon 123 standby'), ['SILENT'], 'standby gets no reply');
eq(T('falcon 123 hold short runway 27'), ['HOLD_SHORT'], 'hold short alone');
// every phrase marked live in the catalogue must parse to something
for (const sec of PHRASEOLOGY) for (const it of sec.items) {
  if (!it.live || it.say.includes('I say again, …')) continue;
  const text = it.say.split(' / ')[0].replace(/…/g, ' ').replace(/^\s*,/, 'Falcon 123,');
  const p = P(/^(Falcon|Comet|All)/.test(text.trim()) ? text : `Falcon 123 ${text}`);
  ok(p.callsign && p.cmds.length && !p.cmds.some((c) => c.type === 'BADRWY'), `catalogue: "${it.say}" -> ${p.cmds.map((c) => c.type).join(',')}`);
}
eq(T('falcon 123 expect pushback in two minutes'), ['ACK'], 'expect pushback is not a pushback');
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


// ---- scenarios for extended phraseology ----
function toHold(g, d, entry = 'A5') {
  g.transmit(`${d.cs} pushback approved`);
  run(g, 120, () => d.state === 'READY_TAXI');
  g.transmit(`${d.cs} taxi to holding point ${entry}`);
  return run(g, 600, () => d.state === 'HOLDING');
}
{
  // line up and wait behind the landing traffic
  const g = sim(21);
  g.spawnDeparture();
  const d = g.aircraft[0];
  toHold(g, d);
  g.spawnArrival();
  const a = g.aircraft[1];
  g.transmit(`${a.cs} wind 270 at 8 runway 27 cleared to land`);
  ok(a.landClear, 'land clearance with wind');
  g.transmit(`${d.cs} behind the landing ${a.cs} line up and wait runway 27 behind`);
  ok(d.state === 'HOLDING' && d.condLineup === a.id, 'conditional lineup armed');
  ok(g.log.length >= 0 && run(g, 400, () => d.state === 'LINEUP'), `lines up after arrival passes (arrival ${a.state} x=${a.x.toFixed(0)})`);
  ok(a.state !== 'GOAROUND' && a.state !== 'FINAL', 'arrival was not sent around');
  run(g, 120, () => d.state === 'LINED_UP');
  run(g, 200, () => a.state === 'VACATED');
  g.transmit(`${d.cs} wind 260 degrees 10 knots runway 27 cleared for takeoff`);
  ok(run(g, 120, () => d.state === 'AIRBORNE'), 'takes off');
  ok(g.stats.inc === 0 && g.stats.ga === 0, `clean (inc ${g.stats.inc}, ga ${g.stats.ga})`);
  console.log(g.log.filter((l) => l.startsWith(d.cs)).join('\n'));
}
{
  // immediate takeoff from the holding point
  const g = sim(22);
  g.spawnDeparture();
  const d = g.aircraft[0];
  toHold(g, d);
  g.transmit(`${d.cs} are you ready for immediate departure`);
  run(g, 2);
  ok(g.log.some((l) => l.includes('Affirm')), 'affirms ready immediate');
  g.transmit(`${d.cs} runway 27 cleared for immediate takeoff`);
  const t0 = g.t;
  ok(run(g, 120, () => d.state === 'AIRBORNE'), `airborne ${(g.t - t0).toFixed(0)}s after immediate clearance`);
  g.transmit(`${d.cs} turn right heading 360 climb 4000 feet`);
  run(g, 60);
  ok(Math.abs(((d.hdg - 360) % 360 + 360) % 360) < 5, `turned to heading 360 (${d.hdg.toFixed(0)})`);
  ok(d.alt * 3.28084 <= 4001, 'stops at cleared altitude');
  g.transmit(`${d.cs} contact departure one two three decimal four`);
  ok(g.score === 10 - 3, `wrong frequency costs points (${g.score})`);
}
{
  // follow company
  const g = sim(23);
  g.spawnDeparture();
  g.spawnDeparture();
  // leader is the one nearer taxiway L
  const [d1, d2] = g.aircraft.slice().sort((a, b) => b.x - a.x);
  d2.airline = d1.airline; d2.tel = d1.tel; d2.cs = `${d1.tel} ${d2.num}`;
  g.transmit(`${d1.cs} pushback approved`);
  g.transmit(`${d2.cs} pushback approved`);
  run(g, 120, () => d1.state === 'READY_TAXI' && d2.state === 'READY_TAXI');
  g.transmit(`${d1.cs} taxi to holding point A5 via B L A`);
  g.transmit(`${d2.cs} follow company taxi to holding point A5 via B L A`);
  ok(d2.waitFor && d2.waitFor.id === d1.id, 'follow target set');
  ok(run(g, 600, () => d1.state === 'HOLDING'), 'leader reaches the holding point');
  run(g, 120);
  const gap = Math.hypot(d1.x - d2.x, d1.y - d2.y);
  ok(gap > 40 && gap < 120, `follower queued behind (${gap.toFixed(0)} m)`);
  ok(g.stats.inc === 0, 'no incidents');
}
{
  // vacate when able, expedite, handoff when vacated, say again
  const g = sim(24);
  g.spawnArrival();
  const a = g.aircraft[0];
  g.transmit(`${a.cs} runway 27 cleared to land, expedite vacating, contact ground 121.9 when vacated`);
  run(g, 3);
  ok(g.log.some((l) => /Cleared to land runway 27, expedite vacating, Ground 121.9 when vacated/.test(l)), 'combined readback');
  g.transmit(`${a.cs} say again`);
  run(g, 3);
  const last = g.log.filter((l) => l.startsWith(a.cs));
  ok(last[last.length - 1] === last[last.length - 2], 'say again repeats last transmission');
  ok(run(g, 400, () => a.state === 'VACATED'), `expedited exit at ${a.exit}`);
  ok(a.exit === 'A3' && a.expediteExit, 'expedited via A3');
}
{
  // land after
  const g = sim(25);
  g.spawnArrival();
  const a1 = g.aircraft[0];
  g.transmit(`${a1.cs} cleared to land`);
  run(g, 85);
  g.rejoins = []; g.aircraft = g.aircraft.filter((x) => x === a1);
  // second arrival 3 NM behind
  const a2 = g.makeAc('arr');
  Object.assign(a2, { dist: 2.2 * 1852, x: 3000 + 2.2 * 1852, y: 0, hdg: 270, spd: 70, gate: 8, state: 'FINAL' });
  g.transmit(`${a2.cs} land after the ${a1.cs} runway 27 cleared to land`);
  ok(a2.landAfter === a1.id && a2.landClear, 'land after armed');
  run(g, 120, () => a2.state === 'LANDING' || a2.state === 'GOAROUND');
  ok(a2.state === 'LANDING', `second arrival landed (${a2.state})`);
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
