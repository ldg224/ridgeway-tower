// Turns a controller transmission (from speech or typing) into a callsign and commands.
// Speech engines mishear, so this is forgiving: digits or words, "to"/"two", "niner",
// "push back"/"pushback", fuzzy airline names, "correction", "I say again".

import { AIRLINES } from './data.js';
import { VOCAB } from './vocab.js';

const UNITS = { zero: 0, oh: 0, one: 1, won: 1, wun: 1, two: 2, too: 2, three: 3, tree: 3, four: 4, fower: 4, five: 5, fife: 5, six: 6, seven: 7, eight: 8, ait: 8, nine: 9, niner: 9 };
const TEENS = { ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const TENS = { twenty: 2, thirty: 3, forty: 4, fifty: 5, sixty: 6, seventy: 7, eighty: 8, ninety: 9 };
// Taxiway letters at Ridgeway (Delta is left out: it is an airline callsign here)
const LETTERS = { alpha: 'A', alfa: 'A', bravo: 'B', kilo: 'K', lima: 'L', charlie: 'C', echo: 'E' };
const DIG = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const AIR = AIRLINES.map((a) => a.key);
// Typed codes: "QFA614", "QF614", "qfa 614"
const CODES = new Map();
for (const a of AIRLINES) { CODES.set(a.code.toLowerCase(), a.key); if (!CODES.has(a.iata.toLowerCase())) CODES.set(a.iata.toLowerCase(), a.key); }
// Spoken variants and common mishearings of telephony
const AIR_ALIASES = { quantas: 'qantas', kantas: 'qantas', virgin: 'virgin', velocities: 'velocity', jetstars: 'jetstar', jet: null, qlink: 'qlink', speedbird: 'speedbird', emirate: 'emirates', qatar: 'qatari', cathy: 'cathay' };
// Information words: when a call carries only these, the pilot acknowledges instead of asking to say again
const INFO_WORDS = new Set(('visibility vis rvr range cloud clouds ceiling cavok fog mist haze smoke rain drizzle showers shower thunderstorm thunderstorms storm storms ' +
  'lightning snow hail ice icing freezing temperature dewpoint dew degrees celsius shear microburst turbulence wake birds bird flock hazard wildlife kangaroos animals ' +
  'works work workers progress construction maintenance men equipment vehicle vehicles braking action surface wet damp dry contaminated water standing slippery ' +
  'grooved closed unserviceable inoperative lights lighting papi vasis ils localizer localiser glidepath glideslope notam information atis delay delays ' +
  'expect due flow traffic minima minimum minimums threshold thresholds alternate below above sequence slot programme program metering congestion ' +
  'crosswind tailwind headwind gusts gusting variable calm kilometres kilometers metres meters few scattered broken overcast altimeter hectopascals ' +
  'inches transition forecast trend tempo becoming improving deteriorating caution advise advised attention notice note current ' +
  'military parachute drone drones balloon helicopter glider gliders circuit inbound outbound vicinity reported reports pilot pilots arrivals departures')
  .split(' '));
const UNIT_WORDS = { departure: 'departure', radar: 'departure', control: 'departure', approach: 'approach', director: 'approach', ground: 'ground', tower: 'tower' };
const DIRS = { north: 0, east: 90, south: 180, west: 270 };

const isNum = (w) => w in UNITS || w in TEENS || w in TENS;

export function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

export function airlineOf(w) {
  if (!w) return null;
  if (AIR.includes(w)) return w;
  if (AIR_ALIASES[w]) return AIR_ALIASES[w];
  if (w.endsWith('s') && AIR.includes(w.slice(0, -1))) return w.slice(0, -1);
  if (w.length >= 5) for (const a of AIR) if (lev(w, a) <= 1) return a;
  return null;
}

// Keywords that can follow "correction" to restate a part of the call
const RESTATE = new Set(['gate', 'stand', 'runway', 'heading', 'taxi', 'holding', 'line', 'cleared', 'wind', 'climb', 'contact', 'via', 'follow', 'behind', 'exit', 'vacate', 'squawk', 'number']);

export function tokenize(text) {
  const raw = text.toLowerCase().replace(/(\d)\.(\d)/g, '$1 decimal $2').replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  let t = [];
  for (const w of raw) {
    if (/^\d+$/.test(w)) for (const d of w) t.push(DIG[d]);
    else if (/^[abkl]\d+$/.test(w)) {
      t.push({ a: 'alpha', b: 'bravo', k: 'kilo', l: 'lima' }[w[0]]);
      for (const d of w.slice(1)) t.push(DIG[d]);
    } else if (/^[a-z]{2,3}\d+$/.test(w) && CODES.has(w.match(/^[a-z]+/)[0])) {
      t.push(CODES.get(w.match(/^[a-z]+/)[0]));
      for (const d of w.match(/\d+$/)[0]) t.push(DIG[d]);
    } else if (/^\d+[a-z]+$/.test(w)) for (const d of w.match(/^\d+/)[0]) t.push(DIG[d]);
    else t.push(w);
  }
  // A typed three-letter code on its own before a number: "qfa 614"
  for (let i = 0; i < t.length - 1; i++) if (t[i].length === 3 && CODES.has(t[i]) && DIG.includes(t[i + 1]) && !AIR.includes(t[i])) t[i] = CODES.get(t[i]);
  let s = ' ' + t.join(' ') + ' ';
  // Multi-word telephony becomes one token ("new zealand" -> "newzealand")
  for (const a of AIRLINES) if (a.say.includes(' ')) s = s.split(` ${a.say} `).join(` ${a.key} `);
  s = s
    .replace(/ dayseemal /g, ' decimal ')
    .replace(/ tousand /g, ' thousand ')
    .replace(/ dew (?!point)/g, ' due ')
    .replace(/ delay do /g, ' delay due ')
    .replace(/ q link /g, ' qlink ')
    .replace(/ net link /g, ' netlink ')
    .replace(/ r v r /g, ' rvr ')
    .replace(/ (c a v o k|cav ok) /g, ' cavok ')
    .replace(/ glide (slope|path) /g, ' glideslope ')
    .replace(/ dew point /g, ' dewpoint ')
    .replace(/ speed bird /g, ' speedbird ')
    .replace(/ winds /g, ' wind ')
    .replace(/ knot /g, ' knots ')
    .replace(/ push back /g, ' pushback ')
    .replace(/ take off /g, ' takeoff ')
    .replace(/ line and wait /g, ' line up and wait ')
    .replace(/ lineup /g, ' line up ')
    .replace(/ go round /g, ' go around ')
    .replace(/ clear /g, ' cleared ')
    .replace(/ gait /g, ' gate ')
    .replace(/ run way /g, ' runway ')
    .replace(/ stand by /g, ' standby ')
    .replace(/ i say again /g, ' ')
    .replace(/ q n h /g, ' qnh ');
  t = s.trim().split(' ').filter(Boolean);
  // "make a left three sixty" is an orbit; "heading three six zero" is not
  for (let i = 0; i < t.length - 1; i++) if (t[i] === 'three' && t[i + 1] === 'sixty' && t[i - 1] !== 'heading') t.splice(i, 2, 'threesixty');
  // "one two four point five": point is a decimal unless it follows "holding"
  for (let i = 1; i < t.length; i++) if (t[i] === 'point' && t[i - 1] !== 'holding' && t[i + 1] in UNITS && t[i - 1] in UNITS) t[i] = 'decimal';

  // "to"/"for" heard in place of "two"/"four" when they sit among numbers
  const ctx = (w) => isNum(w) || airlineOf(w) || ['runway', 'gate', 'stand', 'alpha', 'bravo', 'kilo', 'lima', 'heading', 'wind', 'squawk', 'decimal'].includes(w);
  const keepWord = new Set(['holding', 'hold', 'gate', 'runway', 'the', 'land', 'takeoff', 'departure', 'stand', 'four', 'mile']);
  for (let i = 1; i < t.length; i++) {
    if ((t[i] === 'to' || t[i] === 'too') && ctx(t[i - 1]) && !keepWord.has(t[i + 1])) t[i] = 'two';
    if ((t[i] === 'for' || t[i] === 'fore') && ctx(t[i - 1]) && !keepWord.has(t[i + 1])) t[i] = 'four';
    // "due"/"do"/"dew" between two numbers is "two" ("one due three")
    if (['due', 'do', 'dew'].includes(t[i]) && isNum(t[i - 1]) && isNum(t[i + 1])) t[i] = 'two';
  }

  // "correction": drop what it replaces
  for (let i = t.indexOf('correction'); i >= 0; i = t.indexOf('correction')) {
    const next = t[i + 1];
    let from = i;
    if (RESTATE.has(next)) {
      const k = t.lastIndexOf(next, i - 1);
      if (k >= 0) from = k;
    } else if (LETTERS[next]) {
      from = i - 1;
      if (from > 0 && t[from] in UNITS && LETTERS[t[from - 1]]) from--;
      if (!LETTERS[t[from]] && !(t[from] in UNITS)) from = i;
    } else if (isNum(next)) {
      from = i;
      while (from > 0 && isNum(t[from - 1])) from--;
    }
    t.splice(from, i - from + 1);
  }
  return t;
}

function readSmall(t, j) {
  const w = t[j];
  if (w in TEENS) return { v: TEENS[w], end: j + 1 };
  if (w in TENS) {
    if (t[j + 1] in UNITS && UNITS[t[j + 1]] > 0) return { v: TENS[w] * 10 + UNITS[t[j + 1]], end: j + 2 };
    return { v: TENS[w] * 10, end: j + 1 };
  }
  if (w in UNITS) return { v: UNITS[w], end: j + 1 };
  return null;
}

export function readNumber(t, i) {
  let d = '';
  let j = i;
  while (j < t.length) {
    const w = t[j];
    if (w in UNITS) { d += UNITS[w]; j++; }
    else if (w in TEENS) { d += TEENS[w]; j++; }
    else if (w in TENS) {
      if (t[j + 1] in UNITS && UNITS[t[j + 1]] > 0) { d += String(TENS[w] * 10 + UNITS[t[j + 1]]); j += 2; }
      else { d += TENS[w] + '0'; j++; }
    } else if (w === 'thousand' && d) { d += '000'; j++; }
    else if (w === 'hundred' && d) {
      const s = readSmall(t, j + 1);
      if (s) { d += String(s.v).padStart(2, '0'); j = s.end; } else { d += '00'; j++; }
    } else break;
  }
  return { digits: d, end: j };
}

function readFreq(t, i) {
  const a = readNumber(t, i);
  if (!a.digits) return null;
  let f = a.digits;
  let end = a.end;
  if (t[end] === 'decimal') {
    const b = readNumber(t, end + 1);
    if (b.digits) { f += '.' + b.digits; end = b.end; }
  } else if (f.length > 3) f = f.slice(0, 3) + '.' + f.slice(3);
  return { freq: f, end };
}

// "five thousand", "three thousand five hundred", "five zero zero zero", "flight level seven zero"
function readAltitude(t, i) {
  while (t[i] === 'and' || t[i] === 'maintain' || t[i] === 'to') i++;
  if (t[i] === 'flight' && t[i + 1] === 'level') {
    const n = readNumber(t, i + 2);
    return n.digits ? { ft: +n.digits * 100, fl: +n.digits, end: n.end } : null;
  }
  let j = i;
  let total = 0;
  let any = false;
  for (;;) {
    const s = readSmall(t, j);
    if (!s) break;
    if (t[s.end] === 'thousand') { total += s.v * 1000; j = s.end + 1; any = true; }
    else if (t[s.end] === 'hundred') { total += s.v * 100; j = s.end + 1; any = true; }
    else break;
  }
  if (any) return { ft: total, end: t[j] === 'feet' ? j + 1 : j };
  const n = readNumber(t, i);
  if (n.digits.length >= 3) return { ft: +n.digits, end: t[n.end] === 'feet' ? n.end + 1 : n.end };
  return null;
}

// Taxiway designators from t[k]: "bravo lima alpha five" -> ['B', 'L', 'A5']
function readTaxiways(t, k) {
  const out = [];
  while (k < t.length) {
    const w = t[k];
    if (w === 'and' || w === 'then' || w === 'on' || w === 'via') { k++; continue; }
    const L = LETTERS[w];
    if (!L) break;
    k++;
    if (L === 'A' && t[k] in UNITS && UNITS[t[k]] >= 1 && UNITS[t[k]] <= 5) { out.push('A' + UNITS[t[k]]); k++; }
    else out.push(L);
  }
  return out;
}

// Who an instruction refers to: "company", "the landing Jetstar 450", "the departing traffic"
function readTarget(t, k) {
  const tg = { company: false, kind: null, airline: null, digits: '' };
  for (let j = k; j < Math.min(t.length, k + 7); j++) {
    const w = t[j];
    if (w === 'company') tg.company = true;
    else if (w === 'landing' || w === 'arriving') tg.kind = 'landing';
    else if (w === 'departing') tg.kind = 'departing';
    else if (airlineOf(w)) {
      tg.airline = airlineOf(w);
      tg.digits = readNumber(t, j + 1).digits;
      break;
    } else if (!['the', 'a', 'to', 'traffic', 'aircraft', 'on', 'short', 'final', 'passing', 'left', 'right', 'number', 'one', 'two'].includes(w)) break;
  }
  return tg;
}

// Remove spans (wind, QNH) so their numbers don't confuse other commands
function blank(t, from, to) { for (let k = from; k < to; k++) t[k] = '_'; }

const STOP = new Set(['line', 'cleared', 'takeoff', 'contact', 'pushback', 'push', 'continue', 'follow', 'give', 'behind', 'wind', 'expedite']);

function parseCommands(t) {
  t = t.slice();
  const cmds = [];
  const seq = (...ws) => {
    for (let i = 0; i < t.length; i++) if (ws.every((w, k) => t[i + k] === w)) return i;
    return -1;
  };
  const at = (w) => t.indexOf(w);
  const has = (...ws) => ws.some((w) => t.includes(w));

  if (has('disregard')) return [{ type: 'DISREGARD', at: 0 }];

  // Wind: "wind two seven zero (degrees) (at) eight (knots) (gusting one eight)"
  let i = at('wind');
  if (i >= 0) {
    let j = i + 1;
    let dir = null;
    if (t[j] === 'variable' || t[j] === 'calm') { dir = t[j]; j++; }
    else { const n = readNumber(t, j); dir = n.digits; j = n.end; }
    if (t[j] === 'degrees') j++;
    if (t[j] === 'at') j++;
    const k = readNumber(t, j);
    j = k.end;
    // "two seven zero eight" said as one run: direction is the first three digits
    if (dir && dir.length > 3 && !k.digits) { k.digits = dir.slice(3); dir = dir.slice(0, 3); }
    if (t[j] === 'knots') j++;
    let gust = null;
    if (t[j] === 'gusting' || t[j] === 'gusts') {
      const gg = readNumber(t, j + 1);
      gust = gg.digits;
      j = gg.end;
      if (t[j] === 'knots') j++;
    }
    cmds.push({ type: 'WIND', at: i, dir, kts: k.digits, gust });
    blank(t, i, j);
  }
  i = at('qnh');
  if (i >= 0) {
    const n = readNumber(t, i + 1);
    cmds.push({ type: 'INFO', at: i, qnh: n.digits ? `QNH ${n.digits}` : null });
    blank(t, i, n.end);
  }

  // Runway number check: only 27 is in use
  for (let k = 0; k < t.length; k++) {
    if (t[k] !== 'runway') continue;
    const n = readNumber(t, k + 1).digits.slice(0, 2); // a designator is two digits; more is the next number
    if (n && n !== '27') cmds.push({ type: 'BADRWY', rwy: n, at: k });
  }

  if (seq('say', 'again') >= 0) cmds.push({ type: 'SAYAGAIN', at: seq('say', 'again') });

  // Pushback and start
  i = at('pushback');
  if (i < 0) i = at('push');
  if (i > 0 && t[i - 1] === 'expect') i = -1; // "expect pushback in 2 minutes" is information
  if (i >= 0) {
    const c = { type: 'PUSH', at: i, face: null };
    const f = Math.max(at('face'), at('facing'));
    const tl = at('tail');
    if (f >= 0 && t[f + 1] in DIRS) c.face = DIRS[t[f + 1]];
    else if (tl >= 0 && t[tl + 1] in DIRS) { c.face = (DIRS[t[tl + 1]] + 180) % 360; c.tail = true; }
    cmds.push(c);
  } else if ((i = at('start')) >= 0) cmds.push({ type: 'START', at: i });

  // Taxi
  i = at('taxi');
  // "expedite taxi", "continue taxi" are not new taxi clearances unless a route or destination follows
  const noRoute = !t.slice(i + 1).some((w) => ['to', 'via', 'gate', 'stand', 'holding'].includes(w));
  if (i >= 0 && noRoute && (['expedite', 'continue', 'resume'].includes(t[i - 1]) || ['slowly', 'slow'].includes(t[i + 1]))) i = -1;
  if (i >= 0) {
    let end = t.length;
    for (let k = i + 1; k < t.length; k++) if (STOP.has(t[k])) { end = k; break; }
    const seg = t.slice(i + 1, end);
    const cmd = { type: 'TAXI', at: i, via: [], entry: null, gate: null, dest: null };
    const gi = seg.findIndex((w) => w === 'gate' || w === 'stand');
    if (gi >= 0) {
      const n = readNumber(seg, gi + 1).digits;
      cmd.dest = 'gate';
      if (n) cmd.gate = parseInt(n, 10);
    }
    const vi = seg.indexOf('via');
    if (vi >= 0) cmd.via = readTaxiways(seg, vi + 1);
    for (let k = 0; k < seg.length; k++) {
      if (LETTERS[seg[k]] === 'A' && seg[k + 1] in UNITS) {
        const v = UNITS[seg[k + 1]];
        if (v >= 1 && v <= 5) cmd.entry = 'A' + v;
      }
    }
    if (!cmd.dest && (seg.includes('runway') || seg.includes('holding') || cmd.entry)) cmd.dest = 'rwy';
    cmds.push(cmd);
  } else if ((i = seq('hold', 'short')) >= 0) cmds.push({ type: 'HOLD_SHORT', at: i });

  i = at('follow');
  if (i >= 0) cmds.push({ type: 'FOLLOW', at: i, target: readTarget(t, i + 1) });
  i = seq('give', 'way');
  if (i >= 0) cmds.push({ type: 'GIVEWAY', at: i, target: readTarget(t, i + 2) });

  const takeoffAt = at('takeoff');
  const vacateAt = Math.max(at('vacate'), at('exit'));
  const expediteAt = at('expedite');
  if (expediteAt >= 0 && !(vacateAt >= 0 || t[expediteAt + 1] === 'vacating')) cmds.push({ type: 'TAXISPEED', at: expediteAt, mul: 1.5 });
  i = Math.max(at('slowly'), at('slow'));
  if (i >= 0) cmds.push({ type: 'TAXISPEED', at: i, mul: 0.6 });

  // Hold position / stop / cancel takeoff clearance
  const cancel = has('cancel', 'abort', 'reject');
  i = seq('hold', 'position');
  if (i < 0) i = at('stop');
  const cancelLanding = cancel && seq('landing', 'clearance') >= 0;
  if (i < 0 && cancel && !cancelLanding) i = Math.max(at('cancel'), at('abort'), at('reject'));
  if (i >= 0) cmds.push({ type: 'HOLD', at: i });

  i = at('continue');
  if (i < 0) i = at('resume');
  if (i >= 0 && ['normal', 'speed', 'own'].includes(t[i + 1])) i = -1; // "resume normal speed" is speed control
  if (cancelLanding) cmds.push({ type: 'CONT_APPROACH', at: at('cancel'), cancelLand: true });
  else if (i >= 0) cmds.push({ type: t[i + 1] === 'approach' || has('approach') ? 'CONT_APPROACH' : 'CONTINUE', at: i });

  const immediate = has('immediate', 'immediately') && !has('stop');

  // Line up (and wait), conditional "behind ..."
  i = seq('line', 'up');
  if (i >= 0) {
    const b = at('behind');
    cmds.push({ type: 'LINEUP', at: i, immediate, cond: b >= 0 ? readTarget(t, b + 1) : null });
  }

  if (takeoffAt >= 0 && !cancel) cmds.push({ type: 'TAKEOFF', at: takeoffAt, immediate });
  if (has('ready') && has('immediate') && has('are', 'you') && takeoffAt < 0 && seq('line', 'up') < 0) cmds.push({ type: 'QUERY_READY', at: at('ready') });

  // Landing
  i = at('land');
  if (i < 0 && at('cleared') >= 0) i = at('landing');
  if (i >= 0 && !(t[i] === 'landing' && t[i - 1] === 'the')) {
    const a = at('after');
    cmds.push({ type: 'LAND', at: i, after: a >= 0 ? readTarget(t, a + 1) : null });
  }

  i = seq('go', 'around');
  if (i < 0) i = at('goaround');
  if (i >= 0) cmds.push({ type: 'GOAROUND', at: i });

  // Vacating
  const rollEnd = seq('roll', 'to', 'the', 'end') >= 0 || seq('roll', 'through') >= 0 || (vacateAt >= 0 && has('end'));
  if ((vacateAt >= 0 || rollEnd || (expediteAt >= 0 && t[expediteAt + 1] === 'vacating')) && takeoffAt < 0) {
    const from = vacateAt >= 0 ? vacateAt : expediteAt >= 0 ? expediteAt : 0;
    let twy = null;
    for (let k = from + 1; k < Math.min(t.length, from + 6) && !twy; k++) twy = readTaxiways(t, k).find((n) => /^A[1-5]$/.test(n)) || null;
    cmds.push({
      type: 'EXIT', at: from, twy: rollEnd ? 'A1' : twy,
      able: has('able'), expedite: expediteAt >= 0, next: has('next'),
      side: has('left') ? 'left' : has('right') ? 'right' : null, end: rollEnd,
    });
  }

  // Frequency changes
  i = at('contact');
  if (i < 0) i = at('monitor');
  if (i >= 0) {
    let unit = null;
    let j = i + 1;
    for (let k = i + 1; k < Math.min(t.length, i + 4); k++) if (UNIT_WORDS[t[k]]) { unit = UNIT_WORDS[t[k]]; j = k + 1; break; }
    if (t[j] === 'on') j++;
    const f = readFreq(t, j);
    cmds.push({ type: 'HANDOFF', at: i, unit, freq: f ? f.freq : null, monitor: t[i] === 'monitor', whenVacated: seq('when', 'vacated') >= 0 });
  } else if ((i = seq('frequency', 'change')) >= 0) cmds.push({ type: 'HANDOFF', at: i, unit: null, freq: null });

  // Departure / go-around instructions
  i = at('heading');
  if (i >= 0) {
    const n = readNumber(t, i + 1).digits;
    const turn = t.slice(Math.max(0, i - 3), i).find((w) => w === 'left' || w === 'right') || null;
    if (t[i - 1] === 'runway') cmds.push({ type: 'HEADING', at: i, hdg: 270, runway: true, turn: null });
    else if (n) cmds.push({ type: 'HEADING', at: i, hdg: parseInt(n, 10) % 360, turn });
  }
  i = at('climb');
  if (i < 0 && at('maintain') >= 0 && !has('knots')) i = at('maintain');
  if (i >= 0) {
    const a = readAltitude(t, i + 1);
    if (a) cmds.push({ type: 'CLIMB', at: i, ft: a.ft, fl: a.fl || null });
  }

  i = at('number');
  if (i >= 0) {
    const n = readNumber(t, i + 1).digits;
    if (n) cmds.push({ type: 'NUMBER', at: i, n: parseInt(n, 10) });
  }
  i = at('squawk');
  if (i >= 0) {
    const n = readNumber(t, i + 1).digits;
    if (n) cmds.push({ type: 'SQUAWK', at: i, code: n });
  }
  // Speed control: "reduce speed (to) 160 knots (until 4 mile final)", "minimum approach speed", "resume normal speed"
  const kn = at('knots');
  if (has('minimum') && has('speed')) cmds.push({ type: 'SPEED', at: at('minimum'), min: true });
  else if ((has('resume') && has('speed')) || seq('no', 'speed') >= 0 || (has('cancel') && has('speed'))) cmds.push({ type: 'SPEED', at: Math.max(at('resume'), at('no'), at('cancel')), cancel: true });
  else if (kn >= 0) {
    let j = kn;
    while (j > 0 && (isNum(t[j - 1]) || t[j - 1] === 'hundred')) j--;
    const v = readNumber(t, j).digits;
    if (v) {
      const u = at('until');
      const until = u >= 0 ? readNumber(t, u + 1).digits : '';
      const verb = has('reduce') ? 'reduce' : has('increase') ? 'increase' : 'maintain';
      cmds.push({ type: 'SPEED', at: j, kts: +v, verb, until: until ? +until : null });
    }
  }
  // Orbit: "make a left three sixty", "orbit right"
  i = Math.max(at('threesixty'), at('orbit'));
  if (i >= 0) {
    const dir = t.slice(Math.max(0, i - 3), i + 3).find((w) => w === 'left' || w === 'right') || 'left';
    cmds.push({ type: 'ORBIT', at: i, dir });
  }
  // QNH / altimeter must be read back; other information is acknowledged
  i = at('altimeter');
  if (i >= 0) {
    const n = readNumber(t, i + 1).digits;
    if (n) { cmds.push({ type: 'INFO', at: i, qnh: n.length === 4 && n[0] === '2' ? `altimeter ${n.slice(0, 2)}.${n.slice(2)}` : `altimeter ${n}` }); blank(t, i, readNumber(t, i + 1).end); }
  }
  i = seq('runway', 'two', 'seven', 'in', 'use');
  if (i >= 0) cmds.push({ type: 'INFO', at: i, rb: 'runway 27' });
  i = seq('information');
  if (i >= 0 && t[i + 1] && /^[a-z]+$/.test(t[i + 1]) && !['is', 'the'].includes(t[i + 1])) cmds.push({ type: 'INFO', at: i, rb: `information ${t[i + 1][0].toUpperCase()}${t[i + 1].slice(1)}` });
  const infoHits = t.filter((w) => INFO_WORDS.has(w)).length;
  // Only information in the call (weather, delays, hazards...): the pilot acknowledges it
  if (infoHits && !cmds.length && !has('expect', 'caution', 'report', 'traffic')) cmds.push({ type: 'INFO', at: t.findIndex((w) => INFO_WORDS.has(w)) });
  if (has('expect', 'caution', 'report', 'traffic') && !cmds.some((c) => ['LINEUP', 'FOLLOW', 'GIVEWAY', 'LAND', 'TAKEOFF', 'TAXI'].includes(c.type))) {
    cmds.push({ type: 'ACK', at: Math.max(at('expect'), at('caution'), at('report'), at('traffic')), wilco: has('report') });
  }
  if (!cmds.length && has('standby', 'roger', 'good')) cmds.push({ type: 'SILENT', at: 0 });
  i = seq('runway', 'in', 'use');
  if (i >= 0 && !cmds.some((c) => c.rb)) cmds.push({ type: 'INFO', at: i, rb: 'runway 27' });
  if (!cmds.length) { const e = echo(t); if (e) cmds.push(e); }

  return cmds.sort((a, b) => a.at - b.at);
}

// Anything else that is plainly ATC (circuits, backtracks, gear checks, "squawk ident"...): the sim
// doesn't model it, but the pilot answers the way a real crew would instead of asking to say again.
const LEX = new Set([...VOCAB, 'lvps', 'lvp', 'powerback', 'edct', 'observed', 'suggested', 'verify', 'elevation', 'field', 'readback', 'rvr', 'qfe', 'tora', 'papi', 'papis', 'notam', 'atis']);
const ECHO_VERBS = new Set(('backtrack cross join squawk climb descend track turn take tow extend make cleared approved remain monitor ' +
  'contact maintain fly enter proceed circle show check reset recycle stop cancel vacate continue expedite follow give line taxi push ' +
  'start startup orbit reduce increase resume land depart route recleared freecall change hold').split(' '));
const FILLER = new Set(['the', 'a', 'and', 'to', 'of', 'at', 'for', 'on', 'in', 'is', 'your', 'you', 'be', 'it', 'by', 'from', 'with', 'now', 'please']);
function spoken(t) {
  // number words back to figures for the log ("two seven" -> 27)
  const out = [];
  for (let i = 0; i < t.length;) {
    if (isNum(t[i])) { const n = readNumber(t, i); if (n.end > i) { out.push(n.digits); i = n.end; continue; } }
    out.push(t[i] === 'decimal' ? '.' : t[i]);
    i++;
  }
  return out.join(' ').replace(/ \. /g, '.');
}
function echo(t) {
  const w = t.filter((x) => x && x !== '_' && !FILLER.has(x));
  if (!w.length) return null;
  const known = w.filter((x) => LEX.has(x) || isNum(x));
  const words = known.filter((x) => !isNum(x));
  if (!words.length || known.length / w.length < 0.6) return null;
  if (w.some((x) => ['affirm', 'affirmative', 'negative', 'correct'].includes(x)) && w.length <= 3) return { type: 'SILENT', at: 0 };
  if (w.includes('readback') && w.includes('correct')) return { type: 'SILENT', at: 0 };
  if (w.includes('how') && w.includes('read')) return { type: 'ACK', at: 0, word: 'loud and clear' };
  if (w[0] === 'confirm' || w[0] === 'verify') return { type: 'ACK', at: 0, word: 'affirm' };
  if (w.includes('hold') && !w.includes('holding')) return { type: 'ACK', at: 0, word: w.includes('short') ? 'holding short' : 'holding' };
  if (w.some((x) => ['report', 'acknowledge', 'advise'].includes(x))) return { type: 'ACK', at: 0, word: 'wilco' };
  if (w.some((x) => ECHO_VERBS.has(x))) return { type: 'ACK', at: 0, word: spoken(t.filter((x) => x && x !== '_')) };
  return { type: 'ACK', at: 0, word: 'roger' };
}

// Words before a callsign that make it the subject of an instruction, not the addressee
const TARGET_LEAD = new Set(['behind', 'follow', 'after', 'to', 'landing', 'departing', 'the']);

// Read the flight number after an airline at t[i]. With the aircraft on frequency known, take the
// longest run of number words that is a real flight number, so "Qantas six fourteen two seven..."
// stops after 614 and leaves the rest for the instruction.
function callsignNumber(t, i, airline, list) {
  const greedy = readNumber(t, i + 1);
  if (!list) return greedy;
  const nums = new Set(list.filter((a) => a.state !== 'GONE' && (!airline || a.airline === airline)).map((a) => a.num));
  if (nums.has(greedy.digits)) return greedy;
  for (let e = greedy.end - 1; e > i + 1; e--) {
    const n = readNumber(t.slice(0, e), i + 1);
    if (n.end === e && nums.has(n.digits)) return n;
  }
  return greedy;
}

export function parse(text, list = null) {
  const t = tokenize(text);
  let callsign = null;
  let cs0 = -1;
  let cs1 = -1;
  for (let i = 0; i < t.length; i++) {
    const a = airlineOf(t[i]);
    if (!a) continue;
    if (i > 0 && TARGET_LEAD.has(t[i - 1]) && t.slice(i + 1).some((w) => airlineOf(w))) continue;
    const n = callsignNumber(t, i, a, list);
    callsign = { airline: a, digits: n.digits };
    cs0 = i;
    cs1 = n.end;
    break;
  }
  if (!callsign) {
    const n = callsignNumber(t, -1, null, list);
    if (n.digits.length >= 2) { callsign = { airline: null, digits: n.digits }; cs0 = 0; cs1 = n.end; }
  }
  const rest = cs0 >= 0 ? [...t.slice(0, cs0), ...t.slice(cs1)] : t;
  return { tokens: t, callsign, cmds: parseCommands(rest) };
}

// Find the aircraft a parsed callsign refers to. Falls back to near matches when the
// engine got one digit wrong, as long as only one aircraft fits.
export function matchCallsign(cs, list) {
  if (!cs) return null;
  const live = list.filter((a) => a.state !== 'GONE');
  if (cs.airline) {
    const same = live.filter((a) => a.airline === cs.airline);
    if (cs.digits) {
      const exact = same.find((a) => a.num === cs.digits);
      if (exact) return exact;
      const near = same.filter((a) => lev(a.num, cs.digits) <= 1);
      if (near.length === 1) return near[0];
      const other = live.filter((a) => a.num === cs.digits);
      if (other.length === 1) return other[0];
      return null;
    }
    return same.length === 1 ? same[0] : null;
  }
  const byNum = live.filter((a) => a.num === cs.digits);
  return byNum.length === 1 ? byNum[0] : null;
}
