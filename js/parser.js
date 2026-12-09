// Turns a controller transmission (from speech or typing) into a callsign and commands.
// Speech engines mishear, so this is forgiving: digits or words, "to"/"two", "niner",
// "push back"/"pushback", fuzzy airline names, "correction", "I say again".

import { AIRLINES } from './data.js';

const UNITS = { zero: 0, oh: 0, one: 1, won: 1, two: 2, three: 3, tree: 3, four: 4, fower: 4, five: 5, fife: 5, six: 6, seven: 7, eight: 8, nine: 9, niner: 9 };
const TEENS = { ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const TENS = { twenty: 2, thirty: 3, forty: 4, fifty: 5, sixty: 6, seventy: 7, eighty: 8, ninety: 9 };
const LETTERS = { alpha: 'A', alfa: 'A', bravo: 'B', kilo: 'K', lima: 'L', charlie: 'C', delta: 'D', echo: 'E' };
const DIG = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const AIR = AIRLINES.map((a) => a.tel.toLowerCase());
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
    } else if (/^\d+[a-z]+$/.test(w)) for (const d of w.match(/^\d+/)[0]) t.push(DIG[d]);
    else t.push(w);
  }
  let s = ' ' + t.join(' ') + ' ';
  s = s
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
  // "one two four point five": point is a decimal unless it follows "holding"
  for (let i = 1; i < t.length; i++) if (t[i] === 'point' && t[i - 1] !== 'holding' && t[i + 1] in UNITS && t[i - 1] in UNITS) t[i] = 'decimal';

  // "to"/"for" heard in place of "two"/"four" when they sit among numbers
  const ctx = (w) => isNum(w) || airlineOf(w) || ['runway', 'gate', 'stand', 'alpha', 'bravo', 'kilo', 'lima', 'heading', 'wind', 'squawk', 'decimal'].includes(w);
  const keepWord = new Set(['holding', 'hold', 'gate', 'runway', 'the', 'land', 'takeoff', 'departure', 'stand', 'four', 'mile']);
  for (let i = 1; i < t.length; i++) {
    if ((t[i] === 'to' || t[i] === 'too') && ctx(t[i - 1]) && !keepWord.has(t[i + 1])) t[i] = 'two';
    if ((t[i] === 'for' || t[i] === 'fore') && ctx(t[i - 1]) && !keepWord.has(t[i + 1])) t[i] = 'four';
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
    } else if (w === 'hundred' && d) {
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

// Who an instruction refers to: "company", "the landing Comet 45", "the departing traffic"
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
    cmds.push({ type: 'INFO', at: i });
    blank(t, i, n.end);
  }

  // Runway number check: only 27 is in use
  for (let k = 0; k < t.length; k++) {
    if (t[k] !== 'runway') continue;
    const n = readNumber(t, k + 1).digits;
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
    else if (tl >= 0 && t[tl + 1] in DIRS) c.face = (DIRS[t[tl + 1]] + 180) % 360;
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
  if (i < 0 && cancel) i = Math.max(at('cancel'), at('abort'), at('reject'));
  if (i >= 0) cmds.push({ type: 'HOLD', at: i });

  i = at('continue');
  if (i < 0) i = at('resume');
  if (i >= 0) cmds.push({ type: t[i + 1] === 'approach' || has('approach') ? 'CONT_APPROACH' : 'CONTINUE', at: i });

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
  if (has('expect', 'caution', 'report', 'traffic') && !cmds.some((c) => ['LINEUP', 'FOLLOW', 'GIVEWAY', 'LAND', 'TAKEOFF', 'TAXI'].includes(c.type))) {
    cmds.push({ type: 'ACK', at: Math.max(at('expect'), at('caution'), at('report'), at('traffic')), wilco: has('report') });
  }
  if (!cmds.length && has('standby', 'roger', 'good')) cmds.push({ type: 'SILENT', at: 0 });

  return cmds.sort((a, b) => a.at - b.at);
}

// Words before a callsign that make it the subject of an instruction, not the addressee
const TARGET_LEAD = new Set(['behind', 'follow', 'after', 'to', 'landing', 'departing', 'the']);

export function parse(text) {
  const t = tokenize(text);
  let callsign = null;
  let cs0 = -1;
  let cs1 = -1;
  for (let i = 0; i < t.length; i++) {
    const a = airlineOf(t[i]);
    if (!a) continue;
    if (i > 0 && TARGET_LEAD.has(t[i - 1]) && t.slice(i + 1).some((w) => airlineOf(w))) continue;
    const n = readNumber(t, i + 1);
    callsign = { airline: a, digits: n.digits };
    cs0 = i;
    cs1 = n.end;
    break;
  }
  if (!callsign) {
    const n = readNumber(t, 0);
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
