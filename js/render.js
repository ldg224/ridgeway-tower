// Ground radar (ASDE-style) view of Ridgeway, plus a final-approach strip along the top.

import { AIRPORT, NODES, EDGES, CONNECTORS, GATES, AY, BY, GY, HY, findPath } from './airport.js';
import { NM, statusText } from './sim.js';

const STRIP_H = 64;
const C = {
  bg: '#0a0f14',
  grass: '#0d141a',
  apron: '#151e27',
  twy: '#26313d',
  twyEdge: '#33414f',
  rwy: '#1b232c',
  rwyEdge: '#4a5868',
  mark: '#d8dee6',
  yellow: '#d6a92b',
  label: '#e9c45a',
  text: '#9fb0c2',
  dep: '#53c8f0',
  arr: '#f2a944',
  clr: '#5fd88a',
  warn: '#ff6b5b',
  sel: '#ffffff',
};

export class Scope {
  constructor(canvas, game) {
    this.cv = canvas;
    this.g = canvas.getContext('2d');
    this.game = game;
    this.selected = null;
    this.onSelect = () => {};
    this.cam = { x: 1500, y: -220, s: 0.3 };
    this.dragging = null;
    // Data tags can be dragged anywhere around their aircraft; offsets are in screen pixels
    this.tagOff = new Map(); // aircraft id -> [dx, dy]
    this.tagRects = []; // [ac, x, y, w, h] from the last frame, topmost last
    this.resize();
    this.fit();
    new ResizeObserver(() => { this.resize(); this.fit(); }).observe(canvas.parentElement);

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const [wx, wy] = this.s2w(e.offsetX, e.offsetY);
      const k = Math.exp(-e.deltaY * 0.0015);
      this.cam.s = Math.min(3, Math.max(0.08, this.cam.s * k));
      const [sx, sy] = this.w2s(wx, wy);
      this.cam.x += (sx - e.offsetX) / this.cam.s;
      this.cam.y += (sy - e.offsetY) / this.cam.s;
    }, { passive: false });
    canvas.addEventListener('pointerdown', (e) => {
      const tag = this.tagAt(e.offsetX, e.offsetY);
      this.dragging = { x: e.offsetX, y: e.offsetY, cx: this.cam.x, cy: this.cam.y, moved: false, tag };
      if (tag) this.dragging.off = this.offsetOf(tag);
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      const d = this.dragging;
      if (!d) {
        canvas.style.cursor = this.tagAt(e.offsetX, e.offsetY) ? 'grab' : '';
        return;
      }
      if (Math.abs(e.offsetX - d.x) + Math.abs(e.offsetY - d.y) > 4) d.moved = true;
      if (!d.moved) return;
      if (d.tag) {
        // keep the tag within reach of its aircraft
        const lim = 180;
        const dx = Math.max(-lim, Math.min(lim, d.off[0] + e.offsetX - d.x));
        const dy = Math.max(-lim, Math.min(lim, d.off[1] + e.offsetY - d.y));
        this.tagOff.set(d.tag.id, [dx, dy]);
        canvas.style.cursor = 'grabbing';
      } else {
        this.cam.x = d.cx - (e.offsetX - d.x) / this.cam.s;
        this.cam.y = d.cy - (e.offsetY - d.y) / this.cam.s;
      }
    });
    canvas.addEventListener('pointerup', (e) => {
      const d = this.dragging;
      this.dragging = null;
      canvas.style.cursor = '';
      if (d && !d.moved) this.onSelect(d.tag || this.hit(e.offsetX, e.offsetY));
    });
    canvas.addEventListener('dblclick', () => this.fit());
  }

  resize() {
    const r = this.cv.parentElement.getBoundingClientRect();
    this.dpr = window.devicePixelRatio || 1;
    this.W = Math.max(200, r.width);
    this.H = Math.max(200, r.height);
    this.cv.width = this.W * this.dpr;
    this.cv.height = this.H * this.dpr;
    this.cv.style.width = this.W + 'px';
    this.cv.style.height = this.H + 'px';
  }

  fit() {
    const w = this.W - 40;
    const h = this.H - STRIP_H - 40;
    this.cam.s = Math.min(w / 3600, h / 720);
    this.cam.x = 1500;
    this.cam.y = -230;
  }

  w2s(x, y) {
    return [(x - this.cam.x) * this.cam.s + this.W / 2, (y - this.cam.y) * this.cam.s + (this.H + STRIP_H) / 2];
  }
  s2w(sx, sy) {
    return [(sx - this.W / 2) / this.cam.s + this.cam.x, (sy - (this.H + STRIP_H) / 2) / this.cam.s + this.cam.y];
  }

  approachX(dist) {
    const x0 = 92;
    const x1 = this.W - 24;
    return x0 + (Math.max(0, Math.min(8 * NM, dist)) / (8 * NM)) * (x1 - x0);
  }

  offsetOf(ac) { return this.tagOff.get(ac.id) || [16, -26]; }

  tagAt(sx, sy) {
    for (let i = this.tagRects.length - 1; i >= 0; i--) {
      const [ac, x, y, w, h] = this.tagRects[i];
      if (sx >= x && sx <= x + w && sy >= y && sy <= y + h && ac.state !== 'GONE') return ac;
    }
    return null;
  }

  hit(sx, sy) {
    let best = null;
    let bd = 22;
    for (const ac of this.game.aircraft) {
      let p;
      if (sy < STRIP_H) {
        if (ac.state !== 'FINAL') continue;
        p = [this.approachX(ac.dist), STRIP_H / 2 + 6];
      } else p = this.w2s(ac.x, ac.y);
      const d = Math.hypot(p[0] - sx, p[1] - sy);
      if (d < bd) { bd = d; best = ac; }
    }
    return best;
  }

  draw() {
    const g = this.g;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.fillStyle = C.bg;
    g.fillRect(0, 0, this.W, this.H);
    this.drawAirport();
    this.drawRoute();
    const live = this.game.aircraft;
    for (const ac of live) if (ac.state !== 'FINAL' || ac.x < AIRPORT.rwy.x1 + 2500) this.drawAircraft(ac);
    this.tagRects = [];
    for (const ac of live) if (ac.state !== 'FINAL' || ac.x < AIRPORT.rwy.x1 + 2500) this.drawTag(ac);
    this.drawApproach();
    this.drawScale();
  }

  line(pts, w, color, dash) {
    const g = this.g;
    g.beginPath();
    pts.forEach(([x, y], i) => {
      const [sx, sy] = this.w2s(x, y);
      if (i) g.lineTo(sx, sy); else g.moveTo(sx, sy);
    });
    g.lineWidth = w;
    g.strokeStyle = color;
    g.setLineDash(dash || []);
    g.stroke();
    g.setLineDash([]);
  }

  rect(x0, y0, x1, y1, fill, stroke) {
    const [a, b] = this.w2s(x0, y0);
    const [c, d] = this.w2s(x1, y1);
    const g = this.g;
    if (fill) { g.fillStyle = fill; g.fillRect(a, b, c - a, d - b); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1; g.strokeRect(a + 0.5, b + 0.5, c - a, d - b); }
  }

  label(text, x, y, opts = {}) {
    const g = this.g;
    const [sx, sy] = this.w2s(x, y);
    g.font = `600 ${opts.size || 11}px "IBM Plex Mono", ui-monospace, monospace`;
    const w = g.measureText(text).width + 8;
    const h = (opts.size || 11) + 6;
    if (opts.box !== false) {
      g.fillStyle = opts.bg || '#000';
      g.fillRect(sx - w / 2, sy - h / 2, w, h);
      g.strokeStyle = opts.color || C.label;
      g.lineWidth = 1;
      g.strokeRect(sx - w / 2 + 0.5, sy - h / 2 + 0.5, w - 1, h - 1);
    }
    g.fillStyle = opts.color || C.label;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, sx, sy + 0.5);
  }

  drawAirport() {
    const s = this.cam.s;
    const R = AIRPORT.rwy;
    const g = this.g;
    // extended centreline to the east
    this.line([[R.x1 + 60, 0], [R.x1 + 8 * NM, 0]], 1, '#24303c', [6, 8]);
    for (let n = 1; n <= 8; n++) {
      const [sx, sy] = this.w2s(R.x1 + n * NM, 0);
      g.strokeStyle = '#33414f';
      g.beginPath(); g.moveTo(sx, sy - 5); g.lineTo(sx, sy + 5); g.stroke();
    }
    // apron and terminal
    this.rect(900, -545, 2100, -345, C.apron);
    this.rect(1010, -600, 2060, -540, '#1c2833', '#2c3a48');
    this.label('TERMINAL', 1535, -570, { box: false, color: '#5d7185', size: 10 });

    // taxiways
    const tw = Math.max(3, 23 * s);
    for (const e of EDGES) {
      if (e.name === 'RWY') continue;
      const a = NODES.get(e.a);
      const b = NODES.get(e.b);
      if (e.name === 'GATE') continue;
      this.line([[a.x, a.y], [b.x, b.y]], tw + 2, C.twyEdge);
    }
    for (const e of EDGES) {
      if (e.name === 'RWY' || e.name === 'GATE') continue;
      const a = NODES.get(e.a);
      const b = NODES.get(e.b);
      g.lineCap = 'round';
      this.line([[a.x, a.y], [b.x, b.y]], tw, C.twy);
      g.lineCap = 'butt';
    }

    // runway
    this.rect(R.x0, -R.width / 2, R.x1, R.width / 2, C.rwy, C.rwyEdge);
    if (s > 0.12) {
      for (let x = 120; x < R.x1 - 120; x += 60) this.line([[x, 0], [x + 30, 0]], Math.max(1, 0.9 * s), '#8a96a3');
      for (const [x0, dir] of [[R.x0 + 6, 1], [R.x1 - 6, -1]]) {
        for (let k = -3; k <= 3; k++) {
          if (!k) continue;
          const y = k * 5.5;
          this.line([[x0, y], [x0 + dir * 40, y]], Math.max(1, 2.5 * s), C.mark);
        }
      }
    }
    this.label(R.recip, R.x0 - 50, 0, { box: false, color: C.mark, size: 13 });
    this.label(R.name, R.x1 + 50, 0, { box: false, color: C.mark, size: 13 });

    // centrelines
    for (const e of EDGES) {
      if (e.name === 'RWY') continue;
      const a = NODES.get(e.a);
      const b = NODES.get(e.b);
      this.line([[a.x, a.y], [b.x, b.y]], 1, e.name === 'GATE' ? '#8c7424' : C.yellow, e.name === 'GATE' ? [4, 4] : null);
    }
    // holding points
    for (const c of CONNECTORS) {
      const w = 16;
      this.line([[c.x - w, HY - 3], [c.x + w, HY - 3]], Math.max(1.5, 1.5 * s * 2), C.yellow);
      this.line([[c.x - w, HY + 3], [c.x + w, HY + 3]], Math.max(1.5, 1.5 * s * 2), C.yellow, [3, 3]);
    }
    // gates
    for (const gt of GATES) {
      const [sx, sy] = this.w2s(gt.x, GY - 34);
      g.fillStyle = '#7f93a8';
      g.font = '600 10px "IBM Plex Mono", ui-monospace, monospace';
      g.textAlign = 'center';
      g.fillText(String(gt.n), sx, sy);
      this.line([[gt.x - 16, GY + 22], [gt.x + 16, GY + 22]], 1, '#53616f');
    }
    // labels
    for (const [t, x, y] of [['A', 380, AY], ['A', 1220, AY], ['A', 2600, AY], ['B', 2000, BY], ['B', 1000, BY], ['K', 950, -280], ['L', 2050, -280]]) this.label(t, x, y);
    for (const c of CONNECTORS) this.label(c.name, c.x + (c.x === 0 ? 28 : c.x === 3000 ? -28 : 28), -135);
  }

  drawRoute() {
    const ac = this.selected;
    if (!ac || !ac.path || ac.pi >= ac.path.length) return;
    if (!['TAXI', 'TAXI_IN', 'PUSHING', 'LINEUP', 'EXITING'].includes(ac.state)) return;
    const pts = [[ac.x, ac.y], ...ac.path.slice(ac.pi).map((p) => [p.x, p.y])];
    this.line(pts, 2, ac.kind === 'dep' ? C.dep : C.arr, [2, 5]);
  }

  color(ac) {
    if (ac.state === 'GOAROUND') return C.warn;
    if (ac.kind === 'dep') return ac.state === 'AIRBORNE' && ac.handedOff ? '#3b7390' : C.dep;
    return C.arr;
  }

  drawAircraft(ac) {
    const g = this.g;
    const [sx, sy] = this.w2s(ac.x, ac.y);
    if (sx < -50 || sy < -50 || sx > this.W + 50 || sy > this.H + 50) return;
    const L = ac.type.len;
    const S = ac.type.span;
    const k = Math.max(this.cam.s, 18 / L);
    g.save();
    g.translate(sx, sy);
    g.rotate((ac.hdg * Math.PI) / 180);
    g.scale(k, k);
    const shadow = ac.alt > 1 ? Math.min(1, ac.alt / 300) : 0;
    g.beginPath();
    const h = L / 2;
    const pts = [[0, -h], [2, -h + 5], [2, -3], [S / 2, 4], [S / 2, 7], [2, 4], [2, h - 6], [S * 0.18, h - 1], [S * 0.18, h + 1], [0, h], [-S * 0.18, h + 1], [-S * 0.18, h - 1], [-2, h - 6], [-2, 4], [-S / 2, 7], [-S / 2, 4], [-2, -3], [-2, -h + 5]];
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.globalAlpha = 1 - shadow * 0.35;
    g.fillStyle = this.color(ac);
    g.fill();
    g.lineWidth = 1 / k;
    g.strokeStyle = '#05080b';
    g.stroke();
    g.restore();
    g.globalAlpha = 1;
    if (ac === this.selected) {
      g.strokeStyle = C.sel;
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(sx, sy, Math.max(14, (L * k) / 2 + 6), 0, Math.PI * 2);
      g.stroke();
    }
  }

  drawTag(ac) {
    const g = this.g;
    const [sx, sy] = this.w2s(ac.x, ac.y);
    if (sx < -50 || sy < -50 || sx > this.W + 50 || sy > this.H + 50) return;
    const [ox, oy] = this.offsetOf(ac);
    const tx = sx + ox;
    const ty = sy + oy;
    const line1 = ac.cs.toUpperCase();
    let line2 = `${ac.type.t} ${statusText(ac)}`;
    if (ac.alt > 5) line2 += ` ${Math.round(ac.alt * 3.28 / 100) * 100}FT`;
    g.font = '600 11px "IBM Plex Mono", ui-monospace, monospace';
    g.textAlign = 'left';
    g.textBaseline = 'top';
    g.font = '500 10px "IBM Plex Mono", ui-monospace, monospace';
    const w2 = g.measureText(line2).width;
    g.font = '600 11px "IBM Plex Mono", ui-monospace, monospace';
    const w = Math.max(g.measureText(line1).width, w2) + 8;
    // leader line from the aircraft to the nearest point of the tag box
    const bx = Math.max(tx - 4, Math.min(tx - 4 + w, sx));
    const by = Math.max(ty - 2, Math.min(ty + 26, sy));
    const len = Math.hypot(bx - sx, by - sy);
    if (len > 8) {
      g.strokeStyle = '#4b5a69';
      g.lineWidth = 1;
      g.beginPath(); g.moveTo(sx + ((bx - sx) / len) * 7, sy + ((by - sy) / len) * 7); g.lineTo(bx, by); g.stroke();
    }
    this.tagRects.push([ac, tx - 4, ty - 2, w, 28]);
    g.fillStyle = 'rgba(6,10,14,0.78)';
    g.fillRect(tx - 4, ty - 2, w, 28);
    if (ac.req) {
      const blink = Math.floor(performance.now() / 500) % 2;
      g.strokeStyle = blink ? '#ffffff' : this.color(ac);
      g.strokeRect(tx - 3.5, ty - 1.5, w - 1, 27);
    }
    g.fillStyle = this.color(ac);
    g.fillText(line1, tx, ty);
    g.fillStyle = C.text;
    g.font = '500 10px "IBM Plex Mono", ui-monospace, monospace';
    g.fillText(line2, tx, ty + 13);
  }

  drawApproach() {
    const g = this.g;
    g.fillStyle = '#0c1319';
    g.fillRect(0, 0, this.W, STRIP_H);
    g.strokeStyle = '#1f2a36';
    g.beginPath(); g.moveTo(0, STRIP_H + 0.5); g.lineTo(this.W, STRIP_H + 0.5); g.stroke();
    g.font = '600 10px "IBM Plex Mono", ui-monospace, monospace';
    g.fillStyle = '#6f8396';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText('FINAL 27', 12, 20);
    g.fillText('NM', 12, 44);
    const y = STRIP_H / 2 + 6;
    g.strokeStyle = '#2b3846';
    g.beginPath(); g.moveTo(this.approachX(0), y); g.lineTo(this.approachX(8 * NM), y); g.stroke();
    for (let n = 0; n <= 8; n++) {
      const x = this.approachX(n * NM);
      g.strokeStyle = n === 0 ? C.mark : '#3a4a5a';
      g.beginPath(); g.moveTo(x, y - (n === 0 ? 10 : 4)); g.lineTo(x, y + 4); g.stroke();
      g.fillStyle = '#5b6d80';
      g.textAlign = 'center';
      g.fillText(n === 0 ? 'THR' : String(n), x, y + 14);
    }
    // landing clearance limit
    const lim = this.approachX(900);
    g.strokeStyle = 'rgba(255,107,91,0.5)';
    g.setLineDash([2, 3]);
    g.beginPath(); g.moveTo(lim, 8); g.lineTo(lim, y + 4); g.stroke();
    g.setLineDash([]);
    for (const ac of this.game.aircraft) {
      if (ac.state !== 'FINAL') continue;
      const x = this.approachX(ac.dist);
      const col = ac.landClear ? C.clr : ac.dist < 2 * NM ? C.warn : C.arr;
      g.fillStyle = col;
      g.beginPath(); g.moveTo(x - 7, y); g.lineTo(x + 5, y - 5); g.lineTo(x + 5, y + 5); g.closePath(); g.fill();
      if (ac === this.selected) { g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, 10, 0, Math.PI * 2); g.stroke(); }
      g.font = '600 10px "IBM Plex Mono", ui-monospace, monospace';
      g.textAlign = 'center';
      g.fillText(`${ac.cs.toUpperCase()}${ac.landClear ? ' ✓' : ''}`, x, 12);
    }
  }

  drawScale() {
    const g = this.g;
    const m = 500;
    const px = m * this.cam.s;
    const x = 14;
    const y = this.H - 16;
    g.strokeStyle = '#4b5a69';
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x, y); g.lineTo(x + px, y); g.lineTo(x + px, y - 4); g.stroke();
    g.fillStyle = '#5b6d80';
    g.font = '500 10px "IBM Plex Mono", ui-monospace, monospace';
    g.textAlign = 'left';
    g.fillText('500 m', x + px + 6, y - 2);
  }
}
