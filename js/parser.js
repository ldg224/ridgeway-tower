// Turns a controller transmission (from speech or typing) into a callsign and commands.
// Speech engines mishear, so this is forgiving: digits or words, "to"/"two", "niner",
// "push back"/"pushback", fuzzy airline names.

import { AIRLINES } from './data.js';

const UNITS = { zero: 0, oh: 0, one: 1, won: 1, two: 2, three: 3, tree: 3, four: 4, fower: 4, five: 5, fife: 5, six: 6, seven: 7, eight: 8, nine: 9, niner: 9 };
const TEENS = { ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const TENS = { twenty: 2, thirty: 3, forty: 4, fifty: 5, sixty: 6, seventy: 7, eighty: 8, ninety: 9 };
const LETTERS = { alpha: 'A', alfa: 'A', bravo: 'B', kilo: 'K', lima: 'L', charlie: 'C', delta: 'D', echo: 'E' };
const DIG = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const AIR = AIRLINES.map((a) => a.tel.toLowerCase());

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

export function tokenize(text) {
  const raw = text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  let t = [];
  for (const w of raw) {
    if (/^\d+$/.test(w)) for (const d of w) t.push(DIG[d]);
    else if (/^[abkl]\d+$/.test(w)) {
      t.push({ a: 'alpha', b: 'bravo', k: 'kilo', l: 'lima' }[w[0]]);
      for (const d of w.slice(1)) t.push(DIG[d]);
    } else if (/^\d+[a-z]+$/.test(w)) for (const d of w.match(/^\d+/)[0]) t.push(DIG[d]);
    else t.push(w);
  }
  // Phrase fixes before number context
  let s = ' ' + t.join(' ') + ' ';
  s = s
    .replace(/ push back /g, ' pushback ')
    .replace(/ take off /g, ' takeoff ')
    .replace(/ line and wait /g, ' line up and wait ')
    .replace(/ lineup /g, ' line up ')
    .replace(/ go round /g, ' go around ')
    .replace(/ clear /g, ' cleared ')
    .replace(/ gait /g, ' gate ')
    .replace(/ run way /g, ' runway ');
  t = s.trim().split(' ').filter(Boolean);

  // "to"/"for" heard in place of "two"/"four" when they sit among numbers
  const ctx = (w) => isNum(w) || airlineOf(w) || ['runway', 'gate', 'stand', 'alpha', 'bravo', 'kilo', 'lima'].includes(w);
  const keepWord = new Set(['holding', 'hold', 'gate', 'runway', 'the', 'land', 'takeoff', 'departure', 'stand']);
  for (let i = 1; i < t.length; i++) {
    if ((t[i] === 'to' || t[i] === 'too') && ctx(t[i - 1]) && !keepWord.has(t[i + 1])) t[i] = 'two';
    if ((t[i] === 'for' || t[i] === 'fore') && ctx(t[i - 1]) && !keepWord.has(t[i + 1])) t[i] = 'four';
  }
  return t;
}

function readSmall(t, j) {
  // A number below 100 starting at t[j]: returns { v, end } or null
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

const STOP = new Set(['line', 'cleared', 'takeoff', 'contact', 'pushback', 'push', 'continue']);

function parseCommands(t) {
  const cmds = [];
  const seq = (...ws) => {
    for (let i = 0; i < t.length; i++) if (ws.every((w, k) => t[i + k] === w)) return i;
    return -1;
  };
  const at = (w) => t.indexOf(w);

  // Runway number check: only 27 is in use
  for (let i = 0; i < t.length; i++) {
    if (t[i] !== 'runway') continue;
    const n = readNumber(t, i + 1).digits;
    if (n && n !== '27') cmds.push({ type: 'BADRWY', rwy: n, at: i });
  }

  let i = at('pushback');
  if (i < 0) i = at('push');
  if (i >= 0) cmds.push({ type: 'PUSH', at: i });

  i = at('taxi');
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
    // Entry point: the last A1-A5 mentioned anywhere ("holding point alpha four")
    for (let k = 0; k < seg.length; k++) {
      if (LETTERS[seg[k]] === 'A' && seg[k + 1] in UNITS) {
        const v = UNITS[seg[k + 1]];
        if (v >= 1 && v <= 5) cmd.entry = 'A' + v;
      }
    }
    if (!cmd.dest && (seg.includes('runway') || seg.includes('holding') || cmd.entry)) cmd.dest = 'rwy';
    cmds.push(cmd);
  }

  const cancel = at('cancel') >= 0 || at('abort') >= 0 || at('reject') >= 0;
  i = seq('hold', 'position');
  if (i < 0) i = at('stop');
  if (i < 0 && cancel) i = Math.max(at('cancel'), at('abort'), at('reject'));
  if (i >= 0) cmds.push({ type: 'HOLD', at: i });

  i = at('continue');
  if (i < 0) i = at('resume');
  if (i >= 0) cmds.push({ type: t[i + 1] === 'approach' ? 'CONT_APPROACH' : 'CONTINUE', at: i });

  i = seq('line', 'up');
  if (i >= 0) cmds.push({ type: 'LINEUP', at: i });

  i = at('takeoff');
  if (i >= 0 && !cancel) cmds.push({ type: 'TAKEOFF', at: i });

  i = at('land');
  if (i < 0 && at('cleared') >= 0) i = at('landing');
  if (i >= 0) cmds.push({ type: 'LAND', at: i });

  i = seq('go', 'around');
  if (i < 0) i = at('goaround');
  if (i >= 0) cmds.push({ type: 'GOAROUND', at: i });

  i = at('contact');
  if (i < 0) i = at('monitor');
  if (i >= 0) cmds.push({ type: 'HANDOFF', at: i });

  i = at('exit');
  if (i < 0) i = at('vacate');
  if (i >= 0) {
    const tw = readTaxiways(t, i + 1).find((n) => /^A[1-5]$/.test(n));
    if (tw) cmds.push({ type: 'EXIT', at: i, twy: tw });
  }

  return cmds.sort((a, b) => a.at - b.at);
}

export function parse(text) {
  const t = tokenize(text);
  let callsign = null;
  let cs0 = -1;
  let cs1 = -1;
  for (let i = 0; i < t.length; i++) {
    const a = airlineOf(t[i]);
    if (a) {
      const n = readNumber(t, i + 1);
      callsign = { airline: a, digits: n.digits };
      cs0 = i;
      cs1 = n.end;
      break;
    }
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
