// The tower simulation: aircraft, their states, ground movement, clearances, incidents, score.
// No DOM here, so it runs in Node for tests.

import { AIRPORT, NODES, CONNECTORS, GATES, connector, gateByNum, findPath, nearestNode } from './airport.js';
import { AIRLINES, TYPES } from './data.js';
import { parse, matchCallsign } from './parser.js';

export const NM = 1852;
const TAXI_V = 15;
const PUSH_V = 2.5;
const LINEUP_V = 5;
const EXIT_V = 11;
const TOUCHDOWN_X = 2700;
const VREF = 70;
const VR = 75;
const SPAWN_NM = 7;
const GLIDE = Math.tan((3 * Math.PI) / 180);
const MIN_TAKEOFF_RUNWAY = 1250;

export const TRAFFIC = { light: 130, medium: 85, heavy: 55 };

const GROUND_STATES = new Set(['AT_GATE', 'PUSHING', 'READY_TAXI', 'TAXI', 'HOLDING', 'LINEUP', 'LINED_UP', 'REJECT', 'EXITING', 'VACATED', 'TAXI_IN', 'PARKED']);
const MOVING_STATES = new Set(['PUSHING', 'TAXI', 'TAXI_IN', 'LINEUP', 'EXITING']);

export const REQ_LABEL = {
  push: 'REQ PUSH',
  taxi: 'REQ TAXI',
  departure: 'READY',
  landing: 'REQ LAND',
  taxiIn: 'REQ TAXI',
  handoff: 'HANDOFF',
};

export function statusText(ac) {
  switch (ac.state) {
    case 'AT_GATE': return `GATE ${ac.gate}`;
    case 'PUSHING': return 'PUSHBACK';
    case 'READY_TAXI': return 'PUSHED';
    case 'TAXI': return `TAXI ${ac.entry}`;
    case 'HOLDING': return `HOLD ${ac.entry}`;
    case 'LINEUP': return ac.toAfterLineup ? 'CLR T/O' : 'LINE UP';
    case 'LINED_UP': return 'LINED UP';
    case 'TAKEOFF': return 'T/O ROLL';
    case 'REJECT': return 'REJECTING';
    case 'AIRBORNE': return ac.handedOff ? 'DEPARTED' : 'AIRBORNE';
    case 'FINAL': return `${(ac.dist / NM).toFixed(1)}NM${ac.landClear ? ' CLR' : ''}`;
    case 'LANDING': return 'ROLLOUT';
    case 'EXITING': return `EXIT ${ac.exit}`;
    case 'VACATED': return `ON ${ac.exit}`;
    case 'TAXI_IN': return `TAXI G${ac.gate}`;
    case 'PARKED': return `GATE ${ac.gate}`;
    case 'GOAROUND': return 'GO AROUND';
    default: return ac.state;
  }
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

  // ---------- spawning ----------

  freeGates() { return GATES.filter((g) => !this.gateOwner.has(g.n)); }
  pick(arr) { return arr[Math.floor(this.rng() * arr.length)]; }

  makeAc(kind, from) {
    const al = from ? AIRLINES.find((a) => a.tel.toLowerCase() === from.airline) : this.pick(AIRLINES);
    let num = from?.num;
    while (!num) {
      const n = String(Math.floor(10 + this.rng() * (this.rng() < 0.5 ? 90 : 990)));
      if (!this.aircraft.some((a) => a.num === n && a.state !== 'GONE')) num = n;
    }
    const type = from?.type || this.pick(TYPES);
    const ac = {
      id: ++this.idSeq,
      kind,
      airline: al.tel.toLowerCase(),
      tel: al.tel,
      code: al.code,
      num,
      cs: `${al.tel} ${num}`,
      icao: al.code + num,
      type,
      state: null,
      x: 0, y: 0, hdg: 0, spd: 0, alt: 0,
      path: [], pi: 0,
      gate: null, entry: null, exit: null, exitReq: null,
      landClear: false, holdPos: false, handedOff: false,
      toAfterLineup: false, afterPush: null,
      req: null, reqT: 0, reminders: 0, delayPen: 0,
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
    Object.assign(ac, { x: AIRPORT.rwy.x1 + ac.dist, y: 0, hdg: 270, spd: VREF, gate: g.n, state: 'FINAL' });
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
    const p = parse(text);
    let ac = matchCallsign(p.callsign, this.aircraft);
    if (!ac && !p.callsign && selected && selected.state !== 'GONE') ac = selected;
    const out = { heard: text, ac, cmds: p.cmds, callsign: p.callsign };
    if (!ac) {
      out.error = p.callsign ? 'nomatch' : 'nocallsign';
      return out;
    }
    if (!p.cmds.length) {
      this.say(ac, `Say again for ${ac.cs}?`, 0.8, 'readback');
      out.error = 'nocommand';
      return out;
    }
    const parts = [];
    let unable = null;
    const cmds = p.cmds.slice();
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
    if (ac.afterPush && pushI >= 0 && !unable) parts.push(this.taxiReadback(ac, ac.afterPush, ac.afterPush.entry || 'A5'));
    const msg = unable ? `${unable}, ${ac.cs}.` : `${parts.join(', ')}, ${ac.cs}.`;
    this.say(ac, msg.charAt(0).toUpperCase() + msg.slice(1), 0.8, 'readback');
    out.ok = !unable;
    return out;
  }

  taxiReadback(ac, cmd, entry) {
    const via = cmd.via && cmd.via.length ? ` via ${cmd.via.join(' ')}` : '';
    return `taxi to holding point ${entry} runway 27${via}`;
  }

  // ---------- commands ----------

  apply(ac, c) {
    const s = ac.state;
    switch (c.type) {
      case 'BADRWY':
        return { unable: `Confirm runway ${c.rwy}? Runway 27 in use` };

      case 'PUSH':
        if (s === 'AT_GATE') {
          const g = gateByNum(ac.gate);
          this.setPath(ac, [g.push]);
          ac.state = 'PUSHING';
          this.clearReq(ac);
          return { rb: 'pushback approved' };
        }
        if (s === 'PUSHING') return { rb: 'pushing back' };
        return { unable: 'Unable, already pushed back' };

      case 'TAXI':
        if (ac.kind === 'dep') return this.taxiDeparture(ac, c);
        return this.taxiArrival(ac, c);

      case 'HOLD':
        if (s === 'TAKEOFF') {
          ac.state = 'REJECT';
          return { rb: 'stopping' };
        }
        if (MOVING_STATES.has(s) || s === 'READY_TAXI' || s === 'HOLDING' || s === 'VACATED') {
          ac.holdPos = true;
          return { rb: 'holding position' };
        }
        if (s === 'LINEUP' || s === 'LINED_UP') { ac.toAfterLineup = false; ac.holdPos = s === 'LINEUP'; return { rb: 'holding position' }; }
        return { unable: 'Unable' };

      case 'CONTINUE':
        if (ac.holdPos) { ac.holdPos = false; return { rb: 'continue taxi' }; }
        return { rb: 'continuing' };

      case 'LINEUP':
        if (ac.kind !== 'dep') return { unable: 'Unable' };
        if (s === 'HOLDING') {
          this.lineUp(ac);
          return { rb: 'line up and wait runway 27' };
        }
        if (s === 'LINEUP' || s === 'LINED_UP') return { rb: 'lining up runway 27' };
        return { unable: 'Unable, not at the holding point yet' };

      case 'TAKEOFF':
        if (ac.kind !== 'dep') return { unable: 'Unable' };
        if (s === 'HOLDING') {
          this.lineUp(ac);
          ac.toAfterLineup = true;
          return { rb: 'cleared for takeoff runway 27' };
        }
        if (s === 'LINEUP') {
          ac.toAfterLineup = true;
          ac.holdPos = false;
          return { rb: 'cleared for takeoff runway 27' };
        }
        if (s === 'LINED_UP') {
          if (ac.x < MIN_TAKEOFF_RUNWAY) return { unable: 'Unable, not enough runway left. Request taxi back' };
          this.startTakeoff(ac);
          return { rb: 'cleared for takeoff runway 27' };
        }
        if (s === 'TAKEOFF') return { rb: 'rolling' };
        return { unable: 'Unable, not at the holding point yet' };

      case 'LAND':
        if (s === 'FINAL') {
          ac.landClear = true;
          this.clearReq(ac);
          return { rb: 'cleared to land runway 27' };
        }
        return { unable: 'Unable' };

      case 'CONT_APPROACH':
        if (s === 'FINAL') return { rb: 'continue approach' };
        return { unable: 'Unable' };

      case 'GOAROUND':
        if (s === 'FINAL' || (s === 'LANDING' && ac.spd > 50)) {
          this.goAround(ac, null);
          return { rb: 'going around' };
        }
        return { unable: 'Unable, already on the ground' };

      case 'HANDOFF':
        if (s === 'AIRBORNE' && !ac.handedOff) {
          ac.handedOff = true;
          this.clearReq(ac);
          this.event('good', `${ac.cs} handed off to departure`, 5);
          return { rb: `departure ${AIRPORT.depFreq}, good day` };
        }
        if (s === 'AIRBORNE') return { rb: 'good day' };
        return { unable: 'Unable, not airborne' };

      case 'EXIT': {
        if (ac.kind !== 'arr' || !(s === 'FINAL' || s === 'LANDING')) return { unable: 'Unable' };
        const cn = connector(c.twy);
        if (s === 'LANDING' && cn.x > ac.x - this.stopDist(ac)) return { unable: `Unable ${c.twy}, too fast` };
        ac.exitReq = c.twy;
        if (s === 'LANDING') ac.exit = c.twy;
        return { rb: `exit ${c.twy}` };
      }
      default:
        return { unable: 'Say again' };
    }
  }

  taxiDeparture(ac, c) {
    const s = ac.state;
    if (c.dest === 'gate') return { unable: 'Unable, we are a departure' };
    const entry = c.entry || 'A5';
    const cn = connector(entry);
    if (cn.x < MIN_TAKEOFF_RUNWAY) return { unable: `Unable ${entry}, need more runway` };
    if (s === 'AT_GATE') return { unable: 'Request pushback first' };
    if (s === 'PUSHING') { ac.afterPush = c; return { rb: this.taxiReadback(ac, c, entry) }; }
    if (!['READY_TAXI', 'TAXI', 'HOLDING', 'LINED_UP', 'REJECT'].includes(s) || (s === 'REJECT' && ac.spd > 0)) return { unable: 'Unable' };
    if (s === 'HOLDING' && ac.entry === entry) return { rb: `holding point ${entry}` };
    const from = this.currentNode(ac);
    const path = findPath(from, cn.hold, c.via);
    if (!path) return { unable: 'Unable, no route' };
    this.setPath(ac, path);
    ac.entry = entry;
    ac.state = 'TAXI';
    ac.holdPos = false;
    this.clearReq(ac);
    return { rb: this.taxiReadback(ac, c, entry) };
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

  currentNode(ac) {
    if (MOVING_STATES.has(ac.state) && ac.pi < ac.path.length && ac.path[ac.pi].id) return ac.path[ac.pi].id;
    return nearestNode(ac.x, ac.y, (n) => n.kind !== 'gate' || n.id === `G${ac.gate}`).id;
  }

  stopDist(ac) { return Math.max(0, (ac.spd * ac.spd - EXIT_V * EXIT_V) / (2 * 2.2)); }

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

  // Move along ac.path. Returns true on arrival at the end.
  move(ac, dt, vmax, reverse = false) {
    if (ac.pi >= ac.path.length) { ac.spd = 0; return true; }
    let rem = Math.hypot(ac.path[ac.pi].x - ac.x, ac.path[ac.pi].y - ac.y);
    for (let k = ac.pi + 1; k < ac.path.length; k++) rem += Math.hypot(ac.path[k].x - ac.path[k - 1].x, ac.path[k].y - ac.path[k - 1].y);
    let target = Math.min(vmax, Math.max(Math.sqrt(2 * 1.2 * rem), 1));
    const b = this.blocker(ac);
    ac.blockedBy = b ? b.id : null;
    if (ac.holdPos || b) target = 0;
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

  onRunway(ac) {
    if (ac.state === 'TAKEOFF' || ac.state === 'LANDING') return true;
    return GROUND_STATES.has(ac.state) && Math.abs(ac.y) < 40 && ac.x > -60 && ac.x < AIRPORT.rwy.x1 + 60;
  }
  runwayOccupied(except) {
    return this.aircraft.some((o) => o !== except && this.onRunway(o));
  }

  // ---------- update ----------

  update(dt) {
    this.t += dt;
    this.spawnTick();
    for (const ac of this.aircraft) this.step(ac, dt);
    this.checkRunway();
    this.checkGridlock(dt);
    this.checkDelays();
    const due = this.pending.filter((p) => p.at <= this.t);
    if (due.length) {
      this.pending = this.pending.filter((p) => p.at > this.t);
      due.sort((a, b) => (a.kind === 'readback' ? -1 : 0) - (b.kind === 'readback' ? -1 : 0));
      for (const p of due) this.emit('pilot', p);
    }
    this.aircraft = this.aircraft.filter((a) => a.state !== 'GONE');
  }

  step(ac, dt) {
    switch (ac.state) {
      case 'PUSHING':
        if (this.move(ac, dt, PUSH_V, true)) {
          ac.state = 'READY_TAXI';
          ac.holdPos = false;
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
        if (this.move(ac, dt, TAXI_V)) {
          ac.state = 'HOLDING';
          this.request(ac, 'departure', `${AIRPORT.tower}, ${ac.cs}, holding point ${ac.entry} runway 27, ready for departure.`, 1.5);
        }
        break;
      case 'LINEUP':
        if (this.move(ac, dt, LINEUP_V)) {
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
        ac.spd = Math.min(90, ac.spd + 1.5 * dt);
        ac.alt += 9 * dt;
        ac.x -= ac.spd * dt;
        if (!ac.handedOff && !ac.req && ac.alt > 150) { ac.req = 'handoff'; ac.reqT = this.t; }
        if (ac.x < -9000) {
          if (!ac.handedOff) this.event('bad', `${ac.cs} left without a handoff`, -5);
          ac.state = 'GONE';
        }
        break;
      case 'FINAL':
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
          const stopX = ac.x - this.stopDist(ac);
          const want = ac.exitReq && connector(ac.exitReq).x <= stopX ? connector(ac.exitReq) : null;
          const auto = CONNECTORS.filter((c) => c.x <= stopX).sort((a, b) => b.x - a.x)[0] || CONNECTORS[0];
          ac.exit = (want || auto).name;
        }
        break;
      case 'LANDING': {
        ac.spd = Math.max(EXIT_V, ac.spd - 2.2 * dt);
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
        if (this.move(ac, dt, EXIT_V)) {
          ac.state = 'VACATED';
          this.request(ac, 'taxiIn', `${AIRPORT.ground}, ${ac.cs}, runway vacated via ${ac.exit}, request taxi to gate ${ac.gate}.`, 1.5);
        }
        break;
      case 'TAXI_IN':
        if (this.move(ac, dt, TAXI_V)) {
          ac.state = 'PARKED';
          ac.hdg = 0;
          ac.parkT = this.t;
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
        ac.spd = Math.min(80, ac.spd + 2 * dt);
        ac.alt += 10 * dt;
        ac.x -= ac.spd * dt;
        if (ac.x < -8000) {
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
