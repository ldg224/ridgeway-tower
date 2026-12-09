// The tower simulation: aircraft, their states, ground movement, clearances, incidents, score.
// No DOM here, so it runs in Node for tests.

import { AIRPORT, NODES, CONNECTORS, GATES, connector, gateByNum, findPath, nearestNode } from './airport.js';
import { AIRLINES, TYPES, groupNumber } from './data.js';
import { parse, matchCallsign } from './parser.js';

export const NM = 1852;
const TAXI_V = 15;
const PUSH_V = 2.5;
const LINEUP_V = 5;
const LINEUP_V_IMMEDIATE = 9;
const EXIT_V = 11;
const TOUCHDOWN_X = 2700;
const VREF = 70;
const VR = 75;
const SPAWN_NM = 7;
const GLIDE = Math.tan((3 * Math.PI) / 180);
const MIN_TAKEOFF_RUNWAY = 1250;
const FT = 3.28084;
const KT = 0.5144;
const APPROACH_V = 160 * KT; // speed on final until about 4 NM

export const FREQS = { departure: '124.5', approach: '124.5', ground: '121.9', tower: '118.3' };
export const TRAFFIC = { light: 130, medium: 85, heavy: 55 };

const GROUND_STATES = new Set(['AT_GATE', 'PUSHING', 'READY_TAXI', 'TAXI', 'HOLDING', 'LINEUP', 'LINED_UP', 'REJECT', 'EXITING', 'VACATED', 'TAXI_IN', 'PARKED']);
const MOVING_STATES = new Set(['PUSHING', 'TAXI', 'TAXI_IN', 'LINEUP', 'EXITING']);
const DIR_NAME = { 0: 'north', 90: 'east', 180: 'south', 270: 'west' };

export const REQ_LABEL = {
  push: 'REQ PUSH',
  taxi: 'REQ TAXI',
  departure: 'READY',
  landing: 'REQ LAND',
  taxiIn: 'REQ TAXI',
  handoff: 'HANDOFF',
};

const pad3 = (h) => String(h).padStart(3, '0');
function altText(ft, fl) {
  if (fl) return `flight level ${fl}`;
  const th = Math.floor(ft / 1000);
  const hu = Math.round((ft % 1000) / 100);
  return `${th ? th + ' thousand' : ''}${th && hu ? ' ' : ''}${hu ? hu + ' hundred' : ''} feet`;
}
function turnToward(h, target, maxStep, dir) {
  let diff = ((target - h + 540) % 360) - 180;
  if (dir === 'left' && diff > 0) diff -= 360;
  if (dir === 'right' && diff < 0) diff += 360;
  const step = Math.max(-maxStep, Math.min(maxStep, diff));
  return (h + step + 360) % 360;
}
function segDist(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const L = dx * dx + dy * dy;
  const u = L ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L)) : 0;
  return Math.hypot(a.x + u * dx - p.x, a.y + u * dy - p.y);
}
// Distance from p to a polyline, and the segment it is nearest
function polyDist(p, pts) {
  if (pts.length === 1) return { d: Math.hypot(p.x - pts[0].x, p.y - pts[0].y), seg: 0 };
  let best = { d: Infinity, seg: 0 };
  for (let i = 1; i < pts.length; i++) {
    const d = segDist(p, pts[i - 1], pts[i]);
    if (d < best.d) best = { d, seg: i - 1 };
  }
  return best;
}

export function statusText(ac) {
  let s;
  switch (ac.state) {
    case 'AT_GATE': s = `GATE ${ac.gate}`; break;
    case 'PUSHING': s = 'PUSHBACK'; break;
    case 'READY_TAXI': s = 'PUSHED'; break;
    case 'TAXI': s = `TAXI ${ac.entry}`; break;
    case 'HOLDING': s = ac.condLineup ? 'HOLD BEHIND' : `HOLD ${ac.entry}`; break;
    case 'LINEUP': s = ac.toAfterLineup ? 'CLR T/O' : 'LINE UP'; break;
    case 'LINED_UP': s = 'LINED UP'; break;
    case 'TAKEOFF': s = 'T/O ROLL'; break;
    case 'REJECT': s = 'REJECTING'; break;
    case 'AIRBORNE': s = ac.handedOff ? 'DEPARTED' : 'AIRBORNE'; break;
    case 'FINAL': s = ac.orbitT > 0 ? `ORBIT ${ac.orbitDir === 'right' ? 'R' : 'L'}` : `${(ac.dist / NM).toFixed(1)}NM ${Math.round(ac.spd / KT)}KT${ac.landClear ? ' CLR' : ''}`; break;
    case 'LANDING': s = 'ROLLOUT'; break;
    case 'EXITING': s = `EXIT ${ac.exit}`; break;
    case 'VACATED': s = `ON ${ac.exit}`; break;
    case 'TAXI_IN': s = `TAXI G${ac.gate}`; break;
    case 'PARKED': s = `GATE ${ac.gate}`; break;
    case 'GOAROUND': s = 'GO AROUND'; break;
    default: s = ac.state;
  }
  if (ac.waitFor && GROUND_STATES.has(ac.state)) s += ac.waitFor.mode === 'follow' ? ' FLW' : ' GIVE WAY';
  return s;
}

export class Game {
  constructor({ traffic = 'medium', rng = Math.random } = {}) {
    this.t = 0;
    this.rng = rng;
    this.traffic = traffic;
    this.aircraft = [];
    this.score = 0;
    this.stats = { dep: 0, arr: 0, ga: 0, inc: 0 };
    this.pending = [];
    this.rejoins = [];
    this.listeners = {};
    this.nextSpawn = 60;
    this.gateOwner = new Map();
    this.flagged = new Set();
    this.idSeq = 0;
    this.wind = { dir: 270, kts: 8, gust: null };
    this.nextWind = 45;
  }

  on(ev, fn) { (this.listeners[ev] ||= []).push(fn); }
  emit(ev, data) { (this.listeners[ev] || []).forEach((f) => f(data)); }
  event(kind, text, points = 0) {
    this.score += points;
    this.emit('event', { kind, text, points });
  }

  start() {
    this.spawnDeparture();
    this.spawnDeparture();
    this.spawnArrival();
  }

  windText() {
    const w = this.wind;
    return `${pad3(w.dir)}/${String(w.kts).padStart(2, '0')}${w.gust ? 'G' + w.gust : ''}`;
  }

  updateWind() {
    const w = this.wind;
    w.dir = Math.max(240, Math.min(300, w.dir + Math.round((this.rng() - 0.5) * 2) * 10));
    w.kts = Math.max(3, Math.min(16, w.kts + Math.round((this.rng() - 0.5) * 6)));
    w.gust = w.kts >= 8 && this.rng() < 0.3 ? w.kts + 8 + Math.floor(this.rng() * 5) : null;
    this.emit('wind', w);
  }

  // ---------- spawning ----------

  freeGates() { return GATES.filter((g) => !this.gateOwner.has(g.n)); }
  pick(arr) { return arr[Math.floor(this.rng() * arr.length)]; }

  pickAirline() {
    const total = AIRLINES.reduce((n, a) => n + a.w, 0);
    let r = this.rng() * total;
    for (const a of AIRLINES) if ((r -= a.w) < 0) return a;
    return AIRLINES[0];
  }

  // Flight numbers like real schedules: mostly three digits, some two or four
  flightNumber() {
    const r = this.rng();
    if (r < 0.15) return String(10 + Math.floor(this.rng() * 90));
    if (r < 0.85) return String(100 + Math.floor(this.rng() * 900));
    return String(1000 + Math.floor(this.rng() * 1000));
  }

  makeAc(kind, from) {
    const al = from ? AIRLINES.find((a) => a.key === from.airline) : this.pickAirline();
    let num = from?.num;
    while (!num) {
      const n = this.flightNumber();
      if (!this.aircraft.some((a) => a.num === n && a.state !== 'GONE')) num = n;
    }
    const type = from?.type || this.pick(TYPES);
    const ac = {
      id: ++this.idSeq,
      kind,
      airline: al.key,
      tel: al.tel,
      code: al.code,
      num,
      cs: `${al.tel} ${num}`,
      csSay: `${al.say} ${groupNumber(num)}`,
      icao: al.code + num,
      type,
      state: null,
      x: 0, y: 0, hdg: 0, spd: 0, alt: 0,
      path: [], pi: 0,
      gate: null, entry: null, exit: null, exitReq: null,
      landClear: false, holdPos: false, handedOff: false,
      toAfterLineup: false, afterPush: null,
      req: null, reqT: 0, reminders: 0, delayPen: 0,
      taxiMul: 1, waitFor: null, condLineup: null, immediate: false,
      asgHdg: null, asgTurn: null, clearedAlt: null, landAfter: null, expediteExit: false,
      lastMsg: null,
      voice: { idx: Math.floor(this.rng() * 1000), pitch: 0.85 + this.rng() * 0.3, rate: 1.05 + this.rng() * 0.15 },
      born: this.t,
    };
    this.aircraft.push(ac);
    return ac;
  }

  spawnDeparture() {
    const free = this.freeGates();
    if (!free.length) return false;
    const g = this.pick(free);
    const ac = this.makeAc('dep');
    const n = NODES.get(g.node);
    Object.assign(ac, { x: n.x, y: n.y, hdg: 0, gate: g.n, state: 'AT_GATE' });
    this.gateOwner.set(g.n, ac.id);
    this.request(ac, 'push', `${AIRPORT.ground}, ${ac.cs}, gate ${g.n}, request pushback.`, 2 + this.rng() * 3);
    return true;
  }

  spawnArrival(from) {
    const free = this.freeGates();
    if (!free.length) return false;
    const minDist = (SPAWN_NM - 4) * NM;
    if (this.aircraft.some((a) => a.state === 'FINAL' && a.dist > minDist)) return false;
    const g = this.pick(free);
    const ac = this.makeAc('arr', from);
    ac.dist = SPAWN_NM * NM;
    Object.assign(ac, { x: AIRPORT.rwy.x1 + ac.dist, y: 0, hdg: 270, spd: APPROACH_V, gate: g.n, state: 'FINAL' });
    ac.alt = (ac.x - TOUCHDOWN_X) * GLIDE;
    this.gateOwner.set(g.n, ac.id);
    this.request(ac, 'landing', `${AIRPORT.tower}, ${ac.cs}, ${SPAWN_NM} mile final runway 27.`, 1 + this.rng() * 2);
    return true;
  }

  spawnTick() {
    for (const r of this.rejoins) if (!r.done && this.t >= r.at && this.spawnArrival(r)) r.done = true;
    this.rejoins = this.rejoins.filter((r) => !r.done);
    if (this.t < this.nextSpawn) return;
    const waitingDeps = this.aircraft.filter((a) => ['AT_GATE', 'PUSHING', 'READY_TAXI'].includes(a.state)).length;
    const finals = this.aircraft.filter((a) => a.state === 'FINAL').length;
    let wantArr = this.rng() < 0.5;
    if (waitingDeps >= 3) wantArr = true;
    if (finals >= 2) wantArr = false;
    const ok = wantArr ? this.spawnArrival() || this.spawnDeparture() : this.spawnDeparture() || this.spawnArrival();
    const base = TRAFFIC[this.traffic] || TRAFFIC.medium;
    this.nextSpawn = this.t + (ok ? base * (0.7 + this.rng() * 0.6) : 10);
  }

  // ---------- radio ----------

  say(ac, text, delay = 0, kind = 'call') {
    this.pending.push({ at: this.t + delay, ac, text, kind });
  }
  request(ac, req, text, delay = 0) {
    ac.req = req;
    ac.reqT = this.t + delay;
    ac.reminders = 0;
    ac.delayPen = 0;
    if (text) {
      this.say(ac, text, delay);
      ac.reqMsg = this.pending[this.pending.length - 1];
    }
  }
  clearReq(ac) {
    ac.req = null;
    // A request the pilot has not voiced yet is no longer needed
    if (ac.reqMsg) this.pending = this.pending.filter((p) => p !== ac.reqMsg);
    ac.reqMsg = null;
  }

  // Controller transmission. Returns what happened, for the log.
  transmit(text, selected = null) {
    const p = parse(text, this.aircraft);
    let ac = matchCallsign(p.callsign, this.aircraft);
    if (!ac && !p.callsign && selected && selected.state !== 'GONE') ac = selected;
    const out = { heard: text, ac, cmds: p.cmds, callsign: p.callsign };
    if (!ac) {
      out.error = p.callsign ? 'nomatch' : 'nocallsign';
      return out;
    }
    const reply = (msg) => this.say(ac, msg.charAt(0).toUpperCase() + msg.slice(1), 0.8, 'readback');
    if (!p.cmds.length) {
      reply(`Say again for ${ac.cs}?`);
      out.error = 'nocommand';
      return out;
    }
    const types = p.cmds.map((c) => c.type);
    if (types.includes('DISREGARD')) { reply(`Roger, ${ac.cs}.`); return out; }
    if (types.every((t) => t === 'SILENT')) return out;
    if (types.every((t) => t === 'SAYAGAIN' || t === 'SILENT')) {
      reply(ac.lastMsg || `${ac.cs}, nothing further.`);
      return out;
    }

    const parts = [];
    let unable = null;
    const cmds = p.cmds.filter((c) => c.type !== 'SAYAGAIN' && c.type !== 'SILENT');
    // "pushback approved, taxi to..." in one call: taxi after the push
    const pushI = cmds.findIndex((c) => c.type === 'PUSH');
    const taxiI = cmds.findIndex((c) => c.type === 'TAXI');
    if (pushI >= 0 && taxiI >= 0 && ac.state === 'AT_GATE') {
      ac.afterPush = cmds[taxiI];
      cmds.splice(taxiI, 1);
    }
    for (const c of cmds) {
      const r = this.apply(ac, c);
      if (r.unable) { unable = r.unable; break; }
      if (r.rb) parts.push(r.rb);
    }
    if (ac.afterPush && pushI >= 0 && !unable) parts.push(this.taxiReadback(ac.afterPush, ac.afterPush.entry || 'A5'));
    reply(unable ? `${unable}, ${ac.cs}.` : parts.length ? `${parts.join(', ')}, ${ac.cs}.` : `Roger, ${ac.cs}.`);
    out.ok = !unable;
    return out;
  }

  taxiReadback(cmd, entry) {
    const via = cmd.via && cmd.via.length ? ` via ${cmd.via.join(' ')}` : '';
    return `taxi to holding point ${entry} runway 27${via}`;
  }

  // Which aircraft "company", "the landing traffic" or "Jetstar 450" means
  resolveTarget(ac, tg, purpose) {
    const others = this.aircraft.filter((a) => a !== ac && a.state !== 'GONE');
    const near = (list) => list.sort((a, b) => Math.hypot(a.x - ac.x, a.y - ac.y) - Math.hypot(b.x - ac.x, b.y - ac.y))[0] || null;
    if (tg && tg.airline) {
      if (tg.digits) return matchCallsign({ airline: tg.airline, digits: tg.digits }, others);
      return near(others.filter((a) => a.airline === tg.airline));
    }
    let pool = tg && tg.company ? others.filter((a) => a.airline === ac.airline) : others;
    if (purpose === 'ground') {
      pool = pool.filter((a) => GROUND_STATES.has(a.state) && a.state !== 'PARKED' && !this.onRunway(a));
      const moving = pool.filter((a) => MOVING_STATES.has(a.state));
      return near(moving.length ? moving : pool);
    }
    if (purpose === 'lineup') {
      const cx = ac.entry ? connector(ac.entry).x : AIRPORT.rwy.x1;
      const landing = pool.filter((a) => (a.state === 'FINAL' || a.state === 'LANDING') && a.x > cx - 150).sort((a, b) => a.x - b.x);
      const departing = pool.filter((a) => ['LINEUP', 'LINED_UP', 'TAKEOFF'].includes(a.state));
      if (tg && tg.kind === 'landing') return landing[0] || null;
      if (tg && tg.kind === 'departing') return near(departing);
      return landing[0] || near(departing);
    }
    if (purpose === 'after') {
      const ahead = pool.filter((a) => (a.state === 'FINAL' && a.x < ac.x) || ['LANDING', 'EXITING'].includes(a.state) || (a.kind === 'dep' && ['LINEUP', 'LINED_UP', 'TAKEOFF'].includes(a.state)));
      return ahead.sort((a, b) => b.x - a.x)[0] || null;
    }
    return near(pool);
  }

  // ---------- commands ----------

  apply(ac, c) {
    const s = ac.state;
    switch (c.type) {
      case 'BADRWY':
        return { unable: `Confirm runway ${c.rwy}? Runway 27 in use` };

      case 'WIND':
        return {};
      case 'INFO':
        // Altimeter settings and the runway in use are read back; the rest is just heard
        return { rb: c.qnh || c.rb || null };

      case 'SPEED':
        if (s === 'FINAL') {
          if (c.min) { ac.spdKts = VREF / KT; ac.spdUntil = 0; return { rb: 'minimum approach speed' }; }
          if (c.cancel) { ac.spdKts = null; return { rb: 'resume normal speed' }; }
          if (c.kts < 120 || c.kts > 250) return { unable: `Unable ${c.kts} knots` };
          ac.spdKts = c.kts;
          ac.spdUntil = c.until ?? 4;
          return { rb: `${c.verb === 'maintain' ? 'maintain' : c.verb + ' speed'} ${c.kts} knots${c.until ? ` until ${c.until} mile final` : ''}` };
        }
        if (s === 'AIRBORNE' || s === 'GOAROUND') return { rb: c.min ? 'minimum speed' : c.cancel ? 'resume normal speed' : `${c.kts} knots` };
        return { unable: 'Unable' };

      case 'ORBIT':
        if (s !== 'FINAL') return { unable: 'Unable' };
        if (ac.dist < 2.5 * NM) return { unable: 'Unable, too close in' };
        ac.orbitT = 120;
        ac.orbitDir = c.dir;
        return { rb: `${c.dir} 360` };

      case 'PUSH':
        if (s === 'AT_GATE') {
          const g = gateByNum(ac.gate);
          this.setPath(ac, [g.push]);
          ac.state = 'PUSHING';
          ac.pushFace = c.face;
          this.clearReq(ac);
          return { rb: 'pushback approved' + (c.face == null ? '' : c.tail ? `, tail ${DIR_NAME[(c.face + 180) % 360]}` : `, facing ${DIR_NAME[c.face]}`) };
        }
        if (s === 'PUSHING') return { rb: 'pushing back' };
        return { unable: 'Unable, already pushed back' };

      case 'START':
        if (['AT_GATE', 'PUSHING', 'READY_TAXI'].includes(s)) return { rb: 'start up approved' };
        return { unable: 'Unable, engines already running' };

      case 'TAXI':
        if (ac.kind === 'dep') return this.taxiDeparture(ac, c);
        return this.taxiArrival(ac, c);

      case 'TAXISPEED':
        if (!['PUSHING', 'READY_TAXI', 'TAXI', 'TAXI_IN', 'EXITING', 'VACATED'].includes(s)) return { unable: 'Unable' };
        ac.taxiMul = c.mul;
        return { rb: 'wilco' };

      case 'HOLD_SHORT':
        if (s === 'HOLDING') return { rb: 'holding short runway 27' };
        if (s === 'TAXI' || s === 'READY_TAXI') return { rb: 'hold short runway 27' };
        return { rb: 'holding short' };

      case 'FOLLOW':
      case 'GIVEWAY': {
        if (!GROUND_STATES.has(s) || this.onRunway(ac)) return { unable: 'Unable' };
        const t = this.resolveTarget(ac, c.target, 'ground');
        if (!t) return { unable: 'Unable, traffic not in sight' };
        ac.waitFor = { id: t.id, mode: c.type === 'FOLLOW' ? 'follow' : 'giveway' };
        const who = c.target.company && !c.target.airline ? 'company' : t.cs;
        return { rb: c.type === 'FOLLOW' ? `follow ${who}` : `give way to ${who}` };
      }

      case 'HOLD':
        if (s === 'TAKEOFF') {
          ac.state = 'REJECT';
          return { rb: 'stopping' };
        }
        if (s === 'HOLDING' && ac.condLineup) { ac.condLineup = null; return { rb: 'holding position' }; }
        if (MOVING_STATES.has(s) || s === 'READY_TAXI' || s === 'HOLDING' || s === 'VACATED') {
          ac.holdPos = true;
          return { rb: 'holding position' };
        }
        if (s === 'LINED_UP') { ac.toAfterLineup = false; return { rb: 'holding position, takeoff clearance cancelled' }; }
        return { unable: 'Unable' };

      case 'CONTINUE':
        if (ac.holdPos) { ac.holdPos = false; return { rb: 'continue taxi' }; }
        return { rb: 'continuing' };

      case 'LINEUP': {
        if (ac.kind !== 'dep') return { unable: 'Unable' };
        if (c.cond) {
          if (s !== 'HOLDING' && s !== 'TAXI') return { unable: 'Unable, not approaching the holding point' };
          const t = this.resolveTarget(ac, c.cond, 'lineup');
          if (!t) return { unable: 'Unable, no traffic in sight' };
          ac.condLineup = t.id;
          ac.immediate = c.immediate;
          if (s === 'HOLDING') this.clearReq(ac);
          const kind = t.state === 'FINAL' || t.state === 'LANDING' ? 'landing' : 'departing';
          const who = c.cond.company && !c.cond.airline ? 'company' : t.cs;
          return { rb: `behind the ${kind} ${who}, line up and wait runway 27, behind` };
        }
        if (s === 'HOLDING') {
          ac.immediate = c.immediate;
          this.lineUp(ac);
          return { rb: c.immediate ? 'lining up, ready for immediate departure' : 'line up and wait runway 27' };
        }
        if (s === 'LINEUP' || s === 'LINED_UP') return { rb: 'lining up runway 27' };
        return { unable: 'Unable, not at the holding point yet' };
      }

      case 'TAKEOFF': {
        if (ac.kind !== 'dep') return { unable: 'Unable' };
        const rb = c.immediate ? 'cleared for immediate takeoff runway 27' : 'cleared for takeoff runway 27';
        if (c.immediate) ac.immediate = true;
        if (s === 'HOLDING') {
          ac.condLineup = null;
          this.lineUp(ac);
          ac.toAfterLineup = true;
          return { rb };
        }
        if (s === 'LINEUP') {
          ac.toAfterLineup = true;
          ac.holdPos = false;
          return { rb };
        }
        if (s === 'LINED_UP') {
          if (ac.x < MIN_TAKEOFF_RUNWAY) return { unable: 'Unable, not enough runway left. Request taxi back' };
          this.startTakeoff(ac);
          return { rb };
        }
        if (s === 'TAKEOFF') return { rb: 'rolling' };
        return { unable: 'Unable, not at the holding point yet' };
      }

      case 'QUERY_READY': {
        const nearHold = s === 'TAXI' && this.remaining(ac) < 400;
        return { rb: ['HOLDING', 'LINEUP', 'LINED_UP'].includes(s) || nearHold ? 'affirm' : 'negative' };
      }

      case 'LAND':
        if (s !== 'FINAL') return { unable: 'Unable' };
        if (c.after) {
          const t = this.resolveTarget(ac, c.after, 'after');
          if (!t) return { unable: 'Unable, no traffic ahead' };
          ac.landAfter = t.id;
          ac.landClear = true;
          this.clearReq(ac);
          return { rb: `land after ${c.after.company && !c.after.airline ? 'company' : t.cs}, cleared to land runway 27` };
        }
        ac.landClear = true;
        this.clearReq(ac);
        return { rb: 'cleared to land runway 27' };

      case 'CONT_APPROACH':
        if (s === 'FINAL' && c.cancelLand) {
          ac.landClear = false;
          ac.landAfter = null;
          return { rb: 'landing clearance cancelled, continuing approach' };
        }
        if (s === 'FINAL') return { rb: 'continue approach' };
        return { unable: 'Unable' };

      case 'GOAROUND':
        if (s === 'FINAL' || (s === 'LANDING' && ac.spd > 50)) {
          this.goAround(ac, null);
          return { rb: 'going around' };
        }
        if (s === 'GOAROUND') return { rb: 'going around' };
        return { unable: 'Unable, already on the ground' };

      case 'HEADING':
        ac.asgHdg = c.hdg;
        ac.asgTurn = c.turn;
        return { rb: c.runway ? 'fly runway heading' : `${c.turn ? `turn ${c.turn} ` : ''}heading ${pad3(c.hdg)}` };

      case 'CLIMB':
        ac.clearedAlt = c.ft;
        return { rb: `climb ${altText(c.ft, c.fl)}` };

      case 'HANDOFF': {
        const unit = c.unit || (s === 'AIRBORNE' || s === 'TAKEOFF' ? 'departure' : null);
        const name = unit ? unit[0].toUpperCase() + unit.slice(1) : '';
        const freq = c.freq || (unit ? FREQS[unit] : '');
        const said = `${name} ${freq}`.trim();
        if (c.whenVacated && ['FINAL', 'LANDING', 'EXITING'].includes(s)) return { rb: `${said || 'ground ' + FREQS.ground} when vacated` };
        if (s === 'AIRBORNE') {
          if (unit === 'ground' || unit === 'tower') return { unable: `Confirm ${unit}? We are airborne` };
          if (ac.handedOff) return { rb: 'good day' };
          ac.handedOff = true;
          this.clearReq(ac);
          if (c.freq && parseFloat(c.freq) !== parseFloat(FREQS[unit])) {
            this.event('bad', `${ac.cs} went to ${c.freq}, but departure is on ${FREQS.departure}`, -3);
          } else this.event('good', `${ac.cs} handed off to departure`, 5);
          return { rb: `${said}, good day` };
        }
        if (unit === 'departure' && GROUND_STATES.has(s)) return { unable: 'Confirm departure? We are still on the ground' };
        return { rb: `${c.monitor ? 'monitor ' : ''}${said || 'roger'}` };
      }

      case 'EXIT': {
        if (ac.kind !== 'arr' || !(s === 'FINAL' || s === 'LANDING')) return { unable: 'Unable' };
        if (c.side === 'left') return { unable: 'Unable, the exits are all on the right' };
        const rb = [];
        if (c.expedite) {
          ac.expediteExit = true;
          if (s === 'LANDING') this.chooseExit(ac);
          rb.push('expedite vacating');
        }
        if (c.twy) {
          const cn = connector(c.twy);
          if (s === 'LANDING' && cn.x > ac.x - this.stopDist(ac)) return { unable: `Unable ${c.twy}, too fast` };
          ac.exitReq = c.twy;
          if (s === 'LANDING') ac.exit = c.twy;
          rb.push(c.end ? 'roll to the end, vacate A1' : `vacate via ${c.twy}`);
        } else if (c.able) rb.push('vacate when able');
        else if (c.next) rb.push('vacate next right');
        else if (!c.expedite) rb.push('wilco');
        return { rb: rb.join(', ') };
      }

      case 'NUMBER': return { rb: `number ${c.n}` };
      case 'SQUAWK': return { rb: `squawk ${c.code}` };
      case 'ACK': return { rb: c.word || (c.wilco ? 'wilco' : 'roger') };
      default:
        return { unable: 'Say again' };
    }
  }

  taxiDeparture(ac, c) {
    const s = ac.state;
    if (c.dest === 'gate') return { unable: 'Unable, we are a departure' };
    const entry = c.entry || ac.entry || 'A5';
    const cn = connector(entry);
    if (cn.x < MIN_TAKEOFF_RUNWAY) return { unable: `Unable ${entry}, need more runway` };
    if (s === 'AT_GATE') return { unable: 'Request pushback first' };
    if (s === 'PUSHING') { ac.afterPush = c; return { rb: this.taxiReadback(c, entry) }; }
    if (!['READY_TAXI', 'TAXI', 'HOLDING', 'LINED_UP', 'REJECT'].includes(s) || (s === 'REJECT' && ac.spd > 0)) return { unable: 'Unable' };
    if (s === 'HOLDING' && ac.entry === entry) return { rb: `holding point ${entry}` };
    const path = findPath(this.currentNode(ac), cn.hold, c.via);
    if (!path) return { unable: 'Unable, no route' };
    this.setPath(ac, path);
    ac.entry = entry;
    ac.state = 'TAXI';
    ac.holdPos = false;
    this.clearReq(ac);
    return { rb: this.taxiReadback(c, entry) };
  }

  taxiArrival(ac, c) {
    const s = ac.state;
    if (!['VACATED', 'TAXI_IN'].includes(s)) return { unable: s === 'FINAL' || s === 'LANDING' ? 'Unable, not vacated yet' : 'Unable' };
    if (c.dest === 'rwy') return { unable: 'Unable, we are an arrival. Request taxi to the gate' };
    let g = gateByNum(ac.gate);
    if (c.gate && c.gate !== ac.gate) {
      const want = gateByNum(c.gate);
      if (!want) return { unable: `Unable, there is no gate ${c.gate}` };
      if (this.gateOwner.has(want.n)) return { unable: `Unable, gate ${c.gate} is occupied` };
      this.gateOwner.delete(ac.gate);
      this.gateOwner.set(want.n, ac.id);
      ac.gate = want.n;
      g = want;
    }
    const path = findPath(this.currentNode(ac), g.node, c.via);
    if (!path) return { unable: 'Unable, no route' };
    this.setPath(ac, path);
    ac.state = 'TAXI_IN';
    ac.holdPos = false;
    this.clearReq(ac);
    const via = c.via && c.via.length ? ` via ${c.via.join(' ')}` : '';
    return { rb: `taxi to gate ${g.n}${via}` };
  }

  lineUp(ac) {
    const cn = connector(ac.entry);
    const r = NODES.get(cn.rwy);
    this.setPath(ac, [cn.rwy]);
    ac.path.push({ x: r.x - 60, y: 0, id: null });
    ac.state = 'LINEUP';
    ac.holdPos = false;
    ac.condLineup = null;
    this.clearReq(ac);
  }

  startTakeoff(ac) {
    ac.state = 'TAKEOFF';
    ac.hdg = 270;
    ac.toAfterLineup = false;
    this.clearReq(ac);
  }

  goAround(ac, reason) {
    ac.state = 'GOAROUND';
    ac.landClear = false;
    ac.landAfter = null;
    this.clearReq(ac);
    this.gateOwner.delete(ac.gate);
    this.stats.ga++;
    this.say(ac, `${ac.cs}, going around.`, reason ? 0.5 : 2);
    if (reason) this.event('bad', `${ac.cs} went around: ${reason}`, -15);
    else this.event('info', `${ac.cs} sent around`, -5);
  }

  // ---------- movement ----------

  setPath(ac, ids) {
    const pts = ids.map((id) => ({ x: NODES.get(id).x, y: NODES.get(id).y, id }));
    while (pts.length && Math.hypot(pts[0].x - ac.x, pts[0].y - ac.y) < 1) pts.shift();
    ac.path = pts;
    ac.pi = 0;
  }

  remaining(ac) {
    if (ac.pi >= ac.path.length) return 0;
    let rem = Math.hypot(ac.path[ac.pi].x - ac.x, ac.path[ac.pi].y - ac.y);
    for (let k = ac.pi + 1; k < ac.path.length; k++) rem += Math.hypot(ac.path[k].x - ac.path[k - 1].x, ac.path[k].y - ac.path[k - 1].y);
    return rem;
  }

  currentNode(ac) {
    if (MOVING_STATES.has(ac.state) && ac.pi < ac.path.length && ac.path[ac.pi].id) return ac.path[ac.pi].id;
    return nearestNode(ac.x, ac.y, (n) => n.kind !== 'gate' || n.id === `G${ac.gate}`).id;
  }

  // Expedite vacating: brake harder and turn off faster
  decel(ac) { return ac.expediteExit ? 3.2 : 2.2; }
  exitSpeed(ac) { return ac.expediteExit ? 16 : EXIT_V; }
  stopDist(ac) { return Math.max(0, (ac.spd * ac.spd - this.exitSpeed(ac) ** 2) / (2 * this.decel(ac))); }

  // Pick the first exit the arrival can make (or the one asked for, if it can make it)
  chooseExit(ac) {
    const stopX = ac.x - this.stopDist(ac);
    const want = ac.exitReq && connector(ac.exitReq).x <= stopX ? connector(ac.exitReq) : null;
    const auto = CONNECTORS.filter((c) => c.x <= stopX).sort((a, b) => b.x - a.x)[0] || CONNECTORS[0];
    ac.exit = (want || auto).name;
  }

  blocker(ac) {
    if (ac.ghostUntil && this.t < ac.ghostUntil) return null;
    const p = ac.path[ac.pi];
    if (!p) return null;
    let mx = p.x - ac.x;
    let my = p.y - ac.y;
    const m = Math.hypot(mx, my);
    if (m < 0.01) return null;
    mx /= m; my /= m;
    for (const o of this.aircraft) {
      if (o === ac || !GROUND_STATES.has(o.state)) continue;
      const dx = o.x - ac.x;
      const dy = o.y - ac.y;
      const d = Math.hypot(dx, dy);
      if (d > 80 || d < 0.01) continue;
      const along = dx * mx + dy * my;
      const lat = Math.abs(dx * my - dy * mx);
      if (along > 5 && lat < 28) return o;
    }
    return null;
  }

  // "Follow" / "give way to": wait while the other aircraft still has to pass across our route
  waiting(ac) {
    const w = ac.waitFor;
    if (!w) return false;
    const t = this.aircraft.find((a) => a.id === w.id);
    if (!t || !GROUND_STATES.has(t.state) || t.state === 'PARKED' || t.blockedBy === ac.id) { ac.waitFor = null; return false; }
    const mine = [{ x: ac.x, y: ac.y }, ...ac.path.slice(ac.pi)];
    const onMine = polyDist(t, mine);
    const tNext = t.path && t.pi < t.path.length ? t.path[t.pi] : null;
    const tMoving = MOVING_STATES.has(t.state) && tNext && !t.holdPos;
    if (onMine.d < 30) {
      if (!tMoving) return false; // stopped ahead: carry on and queue behind it
      const a = mine[onMine.seg];
      const b = mine[onMine.seg + 1] || a;
      const sx = b.x - a.x;
      const sy = b.y - a.y;
      const tx = tNext.x - t.x;
      const ty = tNext.y - t.y;
      const dot = (sx * tx + sy * ty) / ((Math.hypot(sx, sy) * Math.hypot(tx, ty)) || 1);
      if (dot > 0.3 && onMine.seg + 1 < mine.length) {
        if (w.mode === 'giveway') ac.waitFor = null;
        return false; // it's ahead, going our way: follow it
      }
      return true;
    }
    if (tMoving) {
      const theirs = [{ x: t.x, y: t.y }, ...t.path.slice(t.pi)];
      for (const q of mine) if (polyDist(q, theirs).d < 30) return true;
      for (const q of theirs) if (polyDist(q, mine).d < 30) return true;
    }
    ac.waitFor = null;
    return false;
  }

  // Move along ac.path. Returns true on arrival at the end.
  move(ac, dt, vmax, reverse = false) {
    if (ac.pi >= ac.path.length) { ac.spd = 0; return true; }
    const rem = this.remaining(ac);
    let target = Math.min(vmax, Math.max(Math.sqrt(2 * 1.2 * rem), 1));
    const b = this.blocker(ac);
    ac.blockedBy = b ? b.id : null;
    if (ac.holdPos || b || this.waiting(ac)) target = 0;
    if (ac.spd < target) ac.spd = Math.min(target, ac.spd + 1.5 * dt);
    else ac.spd = Math.max(target, ac.spd - 3 * dt);
    let step = ac.spd * dt;
    while (step > 0 && ac.pi < ac.path.length) {
      const p = ac.path[ac.pi];
      const dx = p.x - ac.x;
      const dy = p.y - ac.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.01) {
        const h = (Math.atan2(dx, -dy) * 180) / Math.PI;
        ac.hdg = (reverse ? h + 180 : h + 360) % 360;
      }
      if (d <= step) { ac.x = p.x; ac.y = p.y; step -= d; ac.pi++; }
      else { ac.x += (dx / d) * step; ac.y += (dy / d) * step; step = 0; }
    }
    if (ac.pi >= ac.path.length) { ac.spd = 0; return true; }
    return false;
  }

  fly(ac, dt) {
    const h = (ac.hdg * Math.PI) / 180;
    ac.x += Math.sin(h) * ac.spd * dt;
    ac.y -= Math.cos(h) * ac.spd * dt;
  }

  // Climbing out: turn to any assigned heading once safely airborne, stop at the cleared altitude
  climbOut(ac, dt, vmax, rate) {
    ac.spd = Math.min(vmax, ac.spd + 1.5 * dt);
    const cap = ac.clearedAlt ? ac.clearedAlt / FT : Infinity;
    ac.alt = Math.min(Math.max(cap, ac.alt), ac.alt + rate * dt);
    if (ac.alt > 120 && ac.asgHdg != null) ac.hdg = turnToward(ac.hdg, ac.asgHdg, 3 * dt, ac.asgTurn);
    this.fly(ac, dt);
  }

  onRunway(ac) {
    if (ac.state === 'TAKEOFF' || ac.state === 'LANDING') return true;
    return GROUND_STATES.has(ac.state) && Math.abs(ac.y) < 40 && ac.x > -60 && ac.x < AIRPORT.rwy.x1 + 60;
  }
  runwayOccupied(except) {
    return this.aircraft.some((o) => {
      if (o === except || !this.onRunway(o)) return false;
      // "Land after": the aircraft ahead may still be on the runway if it is well down it or turning off
      if (except && except.landAfter === o.id && (o.state === 'EXITING' || o.x < TOUCHDOWN_X - 900)) return false;
      return true;
    });
  }

  // ---------- update ----------

  update(dt) {
    this.t += dt;
    if (this.t >= this.nextWind) { this.nextWind = this.t + 40 + this.rng() * 30; this.updateWind(); }
    this.spawnTick();
    for (const ac of this.aircraft) this.step(ac, dt);
    this.checkRunway();
    this.checkFinalSpacing();
    this.checkGridlock(dt);
    this.checkDelays();
    const due = this.pending.filter((p) => p.at <= this.t);
    if (due.length) {
      this.pending = this.pending.filter((p) => p.at > this.t);
      due.sort((a, b) => (a.kind === 'readback' ? -1 : 0) - (b.kind === 'readback' ? -1 : 0));
      for (const p of due) {
        p.ac.lastMsg = p.text;
        this.emit('pilot', p);
      }
    }
    this.aircraft = this.aircraft.filter((a) => a.state !== 'GONE');
  }

  condMet(ac) {
    const t = this.aircraft.find((a) => a.id === ac.condLineup);
    if (!t) return true;
    if (t.state === 'FINAL') return false;
    if (!this.onRunway(t)) return true;
    return t.x < connector(ac.entry).x - 150;
  }

  step(ac, dt) {
    switch (ac.state) {
      case 'PUSHING':
        if (this.move(ac, dt, PUSH_V * Math.min(ac.taxiMul, 1.2), true)) {
          ac.state = 'READY_TAXI';
          ac.holdPos = false;
          if (ac.pushFace != null) ac.hdg = ac.pushFace;
          this.gateOwner.delete(ac.gate);
          if (ac.afterPush) {
            const c = ac.afterPush;
            ac.afterPush = null;
            const r = this.taxiDeparture(ac, c);
            if (r.unable) this.request(ac, 'taxi', `${ac.cs}, ready to taxi.`, 3);
          } else this.request(ac, 'taxi', `${ac.cs}, ready to taxi.`, 3 + this.rng() * 4);
        }
        break;
      case 'TAXI':
        if (this.move(ac, dt, TAXI_V * ac.taxiMul)) {
          ac.state = 'HOLDING';
          ac.taxiMul = 1;
          ac.waitFor = null;
          if (!ac.condLineup) this.request(ac, 'departure', `${AIRPORT.tower}, ${ac.cs}, holding point ${ac.entry} runway 27, ready for departure.`, 1.5);
        }
        break;
      case 'HOLDING':
        if (ac.condLineup && !ac.holdPos && this.condMet(ac)) this.lineUp(ac);
        break;
      case 'LINEUP':
        if (this.move(ac, dt, ac.immediate ? LINEUP_V_IMMEDIATE : LINEUP_V)) {
          ac.hdg = 270;
          if (ac.toAfterLineup) this.startTakeoff(ac);
          else ac.state = 'LINED_UP';
        }
        break;
      case 'TAKEOFF':
        ac.spd += 2.3 * dt;
        ac.x -= ac.spd * dt;
        if (ac.spd >= VR) {
          ac.state = 'AIRBORNE';
          this.stats.dep++;
          this.event('good', `${ac.cs} airborne`, 10);
        }
        break;
      case 'REJECT':
        ac.spd = Math.max(0, ac.spd - 3.5 * dt);
        ac.x -= ac.spd * dt;
        if (ac.spd === 0) {
          ac.state = 'LINED_UP';
          this.request(ac, 'departure', `${ac.cs}, stopped on the runway.`, 1);
        }
        break;
      case 'AIRBORNE':
        this.climbOut(ac, dt, 90, 9);
        if (!ac.handedOff && !ac.req && ac.alt > 150) { ac.req = 'handoff'; ac.reqT = this.t; }
        if (Math.hypot(ac.x - 1500, ac.y) > 10500) {
          if (!ac.handedOff) this.event('bad', `${ac.cs} left without a handoff`, -5);
          ac.state = 'GONE';
        }
        break;
      case 'FINAL': {
        // A 360 on final: hold position on the approach for two minutes
        if (ac.orbitT > 0) {
          ac.orbitT -= dt;
          if (ac.orbitT <= 0 && ac.state === 'FINAL') this.say(ac, `${ac.cs}, 360 complete, ${(ac.dist / NM).toFixed(0)} mile final.`, 0.5);
          break;
        }
        // Speed: assigned speed until its limit, then slow to the landing speed from about 4 NM
        const assigned = ac.spdKts && ac.dist > ac.spdUntil * NM ? ac.spdKts * KT : null;
        const vt = assigned ?? (ac.dist > 4 * NM ? APPROACH_V : VREF);
        ac.spd += Math.max(-0.6 * dt, Math.min(0.6 * dt, vt - ac.spd));
        ac.x -= ac.spd * dt;
        ac.dist = ac.x - AIRPORT.rwy.x1;
        ac.alt = Math.max(0, (ac.x - TOUCHDOWN_X) * GLIDE);
        if (ac.dist <= 3 * NM && !ac.landClear && !ac.reminded) {
          ac.reminded = true;
          this.say(ac, `${ac.cs}, 3 mile final, request landing clearance.`, 0.5);
        }
        if (ac.dist <= 900) {
          if (!ac.landClear) { this.goAround(ac, 'no landing clearance'); break; }
          if (this.runwayOccupied(ac)) { this.goAround(ac, 'runway not clear'); break; }
        }
        if (ac.x <= TOUCHDOWN_X) {
          ac.state = 'LANDING';
          ac.alt = 0;
          this.chooseExit(ac);
        }
        break;
      }
      case 'LANDING': {
        ac.spd = Math.max(this.exitSpeed(ac), ac.spd - this.decel(ac) * dt);
        const cn = connector(ac.exit);
        ac.x -= ac.spd * dt;
        if (ac.x <= cn.x) {
          ac.x = cn.x;
          ac.path = [{ x: cn.x, y: NODES.get(cn.hold).y, id: cn.hold }];
          ac.pi = 0;
          ac.state = 'EXITING';
        }
        break;
      }
      case 'EXITING':
        if (this.move(ac, dt, ac.expediteExit ? 14 : EXIT_V)) {
          ac.state = 'VACATED';
          this.request(ac, 'taxiIn', `${AIRPORT.ground}, ${ac.cs}, runway vacated via ${ac.exit}, request taxi to gate ${ac.gate}.`, 1.5);
        }
        break;
      case 'TAXI_IN':
        if (this.move(ac, dt, TAXI_V * ac.taxiMul)) {
          ac.state = 'PARKED';
          ac.hdg = 0;
          ac.parkT = this.t;
          ac.waitFor = null;
          this.stats.arr++;
          this.event('good', `${ac.cs} on gate ${ac.gate}`, 10);
        }
        break;
      case 'PARKED':
        if (this.t - ac.parkT > 40) {
          ac.state = 'GONE';
          if (this.gateOwner.get(ac.gate) === ac.id) this.gateOwner.delete(ac.gate);
        }
        break;
      case 'GOAROUND':
        this.climbOut(ac, dt, 80, 10);
        if (Math.hypot(ac.x - 1500, ac.y) > 9000) {
          ac.state = 'GONE';
          this.rejoins.push({ at: this.t + 30, airline: ac.airline, num: ac.num, type: ac.type });
        }
        break;
      default:
        break;
    }
  }

  checkRunway() {
    for (const m of this.aircraft) {
      if (!((m.state === 'TAKEOFF' || m.state === 'LANDING') && m.spd > 20)) continue;
      for (const o of this.aircraft) {
        // Anything on the runway ahead (west) of an aircraft at speed is an incursion
        if (o === m || !this.onRunway(o)) continue;
        if (o.x >= m.x || m.x - o.x > 2500) continue;
        if (m.landAfter === o.id && m.x - o.x > 600) continue;
        const key = `${m.id}-${o.id}`;
        if (this.flagged.has(key)) continue;
        this.flagged.add(key);
        this.stats.inc++;
        this.event('bad', `RUNWAY INCURSION: ${o.cs} on the runway ahead of ${m.cs}`, -50);
        if (m.state === 'TAKEOFF') {
          m.state = 'REJECT';
          this.say(m, `${m.cs}, rejecting takeoff!`, 0.3, 'readback');
        }
      }
    }
  }

  // Two arrivals closer than 2 NM on final is a loss of separation
  checkFinalSpacing() {
    const finals = this.aircraft.filter((a) => a.state === 'FINAL').sort((a, b) => a.dist - b.dist);
    for (let i = 1; i < finals.length; i++) {
      const a = finals[i - 1];
      const b = finals[i];
      const key = `sep-${a.id}-${b.id}`;
      if (b.dist - a.dist < 2 * NM && !this.flagged.has(key)) {
        this.flagged.add(key);
        this.stats.inc++;
        this.event('bad', `Separation lost on final: ${b.cs} is under 2 NM behind ${a.cs}`, -20);
      }
    }
  }

  checkGridlock(dt) {
    for (const ac of this.aircraft) {
      const o = ac.blockedBy && this.aircraft.find((a) => a.id === ac.blockedBy);
      if (o && o.blockedBy === ac.id && !ac.holdPos && !o.holdPos) {
        ac.gridT = (ac.gridT || 0) + dt;
        if (ac.gridT > 6 && ac.id < o.id) {
          ac.ghostUntil = this.t + 12;
          ac.gridT = 0;
          this.event('bad', `Gridlock: ${ac.cs} and ${o.cs} nose to nose. A tug sorts it out`, -20);
        }
      } else ac.gridT = 0;
    }
  }

  checkDelays() {
    for (const ac of this.aircraft) {
      if (!ac.req || ac.req === 'landing' || ac.req === 'handoff' || this.t < ac.reqT) continue;
      const wait = this.t - ac.reqT;
      if (wait > 70 * (ac.reminders + 1) && ac.reminders < 3) {
        ac.reminders++;
        const what = { push: 'pushback', taxi: 'taxi', departure: 'departure', taxiIn: 'taxi to the gate' }[ac.req];
        this.say(ac, `${AIRPORT.tower}, ${ac.cs}, still waiting for ${what}.`, 0);
      }
      // Keeping a pilot waiting more than two minutes costs a point every 30 seconds
      if (wait > 120 + 30 * ac.delayPen) {
        ac.delayPen++;
        this.score -= 1;
      }
    }
  }
}
