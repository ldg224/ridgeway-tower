// Headless tests: node test/run.mjs
import { parse, tokenize } from '../js/parser.js';
import { Game, NM } from '../js/sim.js';
import { toSpeech, groupNumber } from '../js/data.js';
import { PHRASEOLOGY } from '../js/phraseology.js';
import { findPath, routeNames, CONNECTORS } from '../js/airport.js';

let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails++; console.log('FAIL', msg); } else console.log('ok  ', msg); };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg} -> ${JSON.stringify(a)}`);

// ---- parser ----
const P = (s) => parse(s);
eq(P('Qantas 123 pushback approved').callsign, { airline: 'qantas', digits: '123' }, 'digits callsign');
eq(P('qantas one two three push back approved').cmds.map((c) => c.type), ['PUSH'], 'push back words');
eq(P('velocity niner four taxi to holding point alpha four runway two seven via bravo lima alpha').cmds[0], { type: 'TAXI', at: 0, via: ['B', 'L', 'A'], entry: 'A4', gate: null, dest: 'rwy' }, 'taxi with via + entry');
eq(P('jetstar forty five taxi to gate six via alpha kilo bravo').cmds[0].gate, 6, 'taxi to gate');
eq(P('jetstar forty five').callsign.digits, '45', 'group form number');
eq(P('quantas 12 runway 27 cleared to land').cmds.map((c) => c.type), ['LAND'], 'fuzzy airline + land');
eq(P('quantas 12 runway 27 cleared to land').callsign, { airline: 'qantas', digits: '12' }, 'quantas -> qantas');
eq(P('emirates to one line up and wait runway two seven').callsign.digits, '21', '"to" as two in callsign');
eq(P('emirates 21 runway 27 cleared for takeoff').cmds.map((c) => c.type), ['TAKEOFF'], 'takeoff');
eq(P('emirates 21 runway two seven cleared for take off').cmds.map((c) => c.type), ['TAKEOFF'], 'take off words');
eq(P('cathay 301 runway 09 cleared for takeoff').cmds.map((c) => c.type), ['BADRWY', 'TAKEOFF'], 'wrong runway flagged');
eq(P('qantas 88 contact departure 124.5 good day').cmds.map((c) => c.type), ['HANDOFF'], 'handoff');
eq(P('qantas 88 go around').cmds.map((c) => c.type), ['GOAROUND'], 'go around');
eq(P('qantas 88 hold position').cmds.map((c) => c.type), ['HOLD'], 'hold position');
eq(P('qantas 88 taxi to runway 27 via alpha hold short runway 27').cmds.map((c) => c.type), ['TAXI'], 'hold short is not hold position');
eq(P('qantas 88 exit alpha two').cmds[0].twy, 'A2', 'exit');
eq(P('qantas one hundred twenty three').callsign.digits, '123', 'hundred form');
eq(P('Qantas 123 taxi to runway 27 via A5').cmds[0].entry, 'A5', 'A5 token');
eq(P('qantas 123 taxi via alpha to holding point alpha five').cmds[0].via, ['A'], 'alpha to holding stays "to"');
// ---- extended phraseology ----
const T = (s) => P(s).cmds.map((c) => c.type);
eq(P('qantas 123 wind two seven zero degrees eight knots runway two seven cleared for takeoff').cmds.find((c) => c.type === 'WIND'), { type: 'WIND', at: 0, dir: '270', kts: '8', gust: null }, 'wind group');
eq(T('qantas 123 wind 270 at 12 gusting 22 runway 27 cleared to land'), ['WIND', 'LAND'], 'wind with landing clearance');
eq(T('qantas 123 wind two seven zero one two runway two seven cleared for takeoff'), ['WIND', 'TAKEOFF'], 'run-on wind does not break');
eq(P('qantas 123 runway 27 cleared for immediate takeoff').cmds[0].immediate, true, 'immediate takeoff');
eq(T('qantas 123 are you ready for immediate departure'), ['QUERY_READY'], 'ready for immediate?');
eq(P('qantas 123 line up and be ready for immediate departure').cmds[0], { type: 'LINEUP', at: 0, immediate: true, cond: null }, 'line up, be ready immediate');
eq(P('qantas 123 take off immediately or vacate the runway').cmds.map((c) => [c.type, c.immediate]), [['TAKEOFF', true]], 'take off immediately or vacate');
eq(P('qantas 123 behind the landing jetstar 45 line up and wait runway 27 behind').callsign.airline, 'qantas', 'addressee not the target');
eq(P('qantas 123 behind the landing jetstar 45 line up and wait runway 27 behind').cmds[0].cond, { company: false, kind: 'landing', airline: 'jetstar', digits: '45' }, 'conditional line up target');
eq(P('qantas 123 behind the landing traffic on short final line up and wait behind').cmds[0].cond.kind, 'landing', 'behind landing traffic');
eq(T('qantas 123 follow company taxi to holding point alpha five'), ['FOLLOW', 'TAXI'], 'follow company + taxi');
eq(P('qantas 123 follow company').cmds[0].target.company, true, 'company target');
eq(P('qantas 123 give way to the jetstar 45 passing left to right').cmds[0].target.airline, 'jetstar', 'give way target');
eq(P('jetstar 45 vacate when able').cmds[0].able, true, 'vacate when able');
eq(P('jetstar 45 expedite vacating').cmds.map((c) => [c.type, c.expedite]), [['EXIT', true]], 'expedite vacating');
eq(P('jetstar 45 roll to the end').cmds[0].twy, 'A1', 'roll to the end');
eq(P('jetstar 45 vacate next right alpha three').cmds[0].twy, 'A3', 'vacate next right A3');
eq(P('qantas 123 contact departure one two four decimal five good day').cmds[0], { type: 'HANDOFF', at: 0, unit: 'departure', freq: '124.5', monitor: false, whenVacated: false }, 'full handoff');
eq(P('qantas 123 contact departure 124.5').cmds[0].freq, '124.5', 'handoff digits');
eq(P('qantas 123 contact radar one two four point five').cmds[0].freq, '124.5', 'point as decimal');
eq(P('jetstar 45 contact ground one two one decimal nine when vacated').cmds.find((c) => c.type === 'HANDOFF').whenVacated, true, 'ground when vacated');
eq(P('qantas 123 monitor tower one one eight decimal three').cmds[0].unit, 'tower', 'monitor tower');
eq(P('qantas 123 after departure turn left heading one eight zero climb five thousand feet cleared for takeoff').cmds.map((c) => c.type), ['HEADING', 'CLIMB', 'TAKEOFF'], 'after departure heading + climb');
eq(P('qantas 123 climb and maintain three thousand five hundred feet').cmds[0].ft, 3500, 'altitude words');
eq(P('qantas 123 climb flight level seven zero').cmds[0].fl, 70, 'flight level');
eq(P('qantas 123 fly runway heading').cmds[0].hdg, 270, 'runway heading');
eq(T('qantas 123 go around i say again go around fly runway heading climb three thousand'), ['GOAROUND', 'HEADING', 'CLIMB'], 'go around with instructions');
eq(T('qantas 123 hold position cancel takeoff clearance i say again cancel takeoff clearance'), ['HOLD'], 'cancel takeoff clearance');
eq(P('qantas 123 taxi to gate four correction gate five').cmds[0].gate, 5, 'correction gate');
eq(P('qantas 123 taxi to holding point alpha five via bravo correction kilo alpha').cmds[0].via, ['K', 'A'], 'correction taxiway');
eq(T('qantas 123 disregard'), ['DISREGARD'], 'disregard');
eq(T('qantas 123 say again'), ['SAYAGAIN'], 'say again');
eq(P('qantas 123 number two for departure').cmds[0], { type: 'NUMBER', at: 0, n: 2 }, 'number two for departure');
eq(T('jetstar 45 continue approach number two'), ['CONT_APPROACH', 'NUMBER'], 'continue approach number 2');
eq(T('jetstar 45 expect late landing clearance'), ['ACK'], 'expect');
eq(T('jetstar 45 report four mile final'), ['ACK'], 'report');
eq(P('jetstar 45 land after the qantas 123 runway 27 cleared to land').cmds[0].after.airline, 'qantas', 'land after');
eq(P('jetstar 45 land after the qantas 123 runway 27 cleared to land').callsign.airline, 'jetstar', 'land after addressee');
eq(P('qantas 123 pushback approved face east').cmds[0].face, 90, 'push facing east');
eq(P('qantas 123 push back approved tail west').cmds[0].face, 90, 'tail west = facing east');
eq(T('qantas 123 start up approved'), ['START'], 'start up');
eq(T('qantas 123 expedite taxi'), ['TAXISPEED'], 'expedite taxi');
eq(T('qantas 123 continue taxi'), ['CONTINUE'], 'continue taxi is not a new clearance');
eq(T('qantas 123 squawk four five two one'), ['SQUAWK'], 'squawk');
eq(T('qantas 123 caution wake turbulence'), ['ACK'], 'caution wake');
eq(T('qantas 123 standby'), ['SILENT'], 'standby gets no reply');
eq(T('qantas 123 hold short runway 27'), ['HOLD_SHORT'], 'hold short alone');
// ---- callsigns: grouped numbers, codes, resolution against traffic ----
eq(P('qantas six fourteen cleared to land').callsign.digits, '614', 'six fourteen = 614');
eq(P('qantas six one four cleared to land').callsign.digits, '614', 'six one four = 614');
eq(P('velocity eight seventy two cleared to land').callsign.digits, '872', 'eight seventy two');
eq(P('jetstar twelve thirty four cleared to land').callsign.digits, '1234', 'twelve thirty four');
eq(P('rex six oh four cleared to land').callsign.digits, '604', 'six oh four');
eq(P('qantas six hundred cleared to land').callsign.digits, '600', 'six hundred');
eq(P('qantas eleven hundred cleared to land').callsign.digits, '1100', 'eleven hundred');
eq(P('qantas one thousand cleared to land').callsign.digits, '1000', 'one thousand');
eq(P('QFA614 cleared to land').callsign, { airline: 'qantas', digits: '614' }, 'typed QFA614');
eq(P('QF614 cleared to land').callsign, { airline: 'qantas', digits: '614' }, 'typed QF614');
eq(P('vozz 1 cleared to land').callsign, null, 'unknown code ignored');
eq(P('new zealand one two three cleared to land').callsign, { airline: 'newzealand', digits: '123' }, 'multi-word telephony');
eq(P('speed bird nine cleared to land').callsign, { airline: 'speedbird', digits: '9' }, 'speed bird');
eq(P('q link two two cleared to land').callsign.airline, 'qlink', 'q link');
{
  const list = [{ airline: 'qantas', num: '614', state: 'FINAL' }, { airline: 'jetstar', num: '27', state: 'FINAL' }];
  eq(parse('qantas six fourteen two seven cleared to land', list).callsign.digits, '614', 'resolution stops at the real flight number');
  eq(parse('qantas six fourteen two seven cleared to land', list).cmds.map((c) => c.type), ['LAND'], 'leftover digits do not break the call');
}
for (const [n, w] of [['614', 'six fourteen'], ['1234', 'twelve thirty four'], ['604', 'six zero four'], ['600', 'six hundred'], ['45', 'forty five'], ['7', 'seven'], ['1100', 'eleven hundred'], ['2000', 'two thousand'], ['10', 'ten'], ['1015', 'ten fifteen']]) eq(groupNumber(n), w, `say ${n}`);

eq(P('new zealand one due three make left three sixty for spacing').callsign.digits, '123', 'due between numbers is two');
eq(P('qantas six fourteen winds three four zero at wun expect five minute delay dew two visibility thresholds').cmds.map((c) => c.type), ['WIND', 'ACK'], 'recogniser text of the absurd call');
eq(P('velocity eight seventy two reduce speed wun six zero knots').cmds[0].kts, 160, 'wun = one');

// ---- information, absurd calls, speed, orbit ----
eq(T('qantas 614 winds 340/1 expect 5 minute delay due to visibility thresholds'), ['WIND', 'ACK'], 'the absurd one');
eq(P('qantas 614 winds 340/1').cmds[0], { type: 'WIND', at: 0, dir: '340', kts: '1', gust: null }, 'winds 340/1');
eq(P('qantas 614 wind three four zero degrees one knot').cmds[0].kts, '1', 'one knot');
eq(T('qantas 614 visibility 800 metres in fog'), ['INFO'], 'visibility info');
eq(T('qantas 614 bird activity reported on the threshold of runway 27'), ['INFO'], 'bird hazard');
eq(T('qantas 614 caution works in progress beside taxiway alpha'), ['ACK'], 'works in progress');
eq(P('qantas 614 qnh one zero one three').cmds[0].qnh, 'QNH 1013', 'QNH read back');
eq(P('qantas 614 altimeter two niner niner two').cmds[0].qnh, 'altimeter 29.92', 'altimeter');
eq(P('qantas 614 information bravo is current').cmds[0].rb, 'information Bravo', 'ATIS letter');
eq(P('qantas 614 reduce speed to one six zero knots until four mile final').cmds[0], { type: 'SPEED', at: 3, kts: 160, verb: 'reduce', until: 4 }, 'speed until');
eq(P('qantas 614 maintain one hundred sixty knots').cmds.map((c) => [c.type, c.kts]), [['SPEED', 160]], 'maintain 160 knots is not a climb');
eq(T('qantas 614 reduce to minimum approach speed'), ['SPEED'], 'minimum approach speed');
eq(T('qantas 614 resume normal speed'), ['SPEED'], 'resume normal speed');
eq(P('qantas 614 make a left three sixty').cmds[0], { type: 'ORBIT', at: 3, dir: 'left' }, 'left 360');
eq(T('qantas 614 turn left heading three sixty'), ['HEADING'], 'heading 360 is not an orbit');

// every phrase the catalogue says is understood must parse to something, in every variant
for (const sec of PHRASEOLOGY) for (const it of sec.items) {
  if (!it.live || it.say.includes('I say again, …') || sec.section === 'Callsigns and numbers') continue;
  for (const variant of it.say.split(' / ')) {
    const text = variant.replace(/…/g, ' ').replace(/^\s*,/, '').trim();
    if (!/[a-z]{3}/i.test(text.replace(/^(Qantas|Jetstar)\b.*?,/, ''))) continue; // a bare callsign line
    const p = P(/^(Qantas|Jetstar|Velocity|Rex|New Zealand|QFA|QF\d|All)/.test(text) ? text : `Qantas 123 ${text}`);
    ok(p.callsign && p.cmds.length && !p.cmds.some((c) => c.type === 'BADRWY'), `catalogue: "${variant}" -> ${p.cmds.map((c) => c.type).join(',')}`);
  }
}
eq(T('qantas 123 expect pushback in two minutes'), ['ACK'], 'expect pushback is not a pushback');
eq(toSpeech('Qantas 123, holding point A5 runway 27, via B L A, departure 124.5'), 'Qantas one two three, holding point alpha five runway two seven, via bravo lima alpha, departure one two four decimal five', 'toSpeech');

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


{
  // speed control and an orbit on final, with spacing
  const g = sim(31);
  g.spawnArrival();
  const a1 = g.aircraft[0];
  run(g, 40);
  g.nextSpawn = 1e9;
  const a2 = g.makeAc('arr');
  Object.assign(a2, { dist: a1.dist + 3.2 * 1852, x: a1.x + 3.2 * 1852, y: 0, hdg: 270, spd: 82, gate: 7, state: 'FINAL' });
  g.transmit(`${a2.cs} reduce speed 130 knots`);
  ok(a2.spdKts === 130, 'speed assigned');
  run(g, 60);
  ok(Math.abs(a2.spd / 0.5144 - 130) < 3, `slowed to ${Math.round(a2.spd / 0.5144)} kt`);
  g.transmit(`${a1.cs} make a right three sixty`);
  ok(a1.orbitT > 0, 'orbiting');
  run(g, 100);
  ok(g.stats.inc >= 1, 'orbit with traffic behind loses separation');
  console.log(g.log.slice(-4).join('\n'));
}
{
  // the absurd call gets a sensible reply, QNH gets read back
  const g = sim(32);
  g.spawnArrival();
  const a = g.aircraft[0];
  g.transmit(`${a.code}${a.num} winds 340/1 expect 5 minute delay due to visibility thresholds`);
  g.transmit(`${a.cs} QNH 1013, runway 27 cleared to land`);
  run(g, 3);
  ok(g.log.some((l) => l.endsWith(`Roger, ${a.cs}.`)), 'absurd call: roger');
  ok(g.log.some((l) => l.includes(`QNH 1013, cleared to land runway 27, ${a.cs}.`)), 'QNH read back with landing clearance');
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
