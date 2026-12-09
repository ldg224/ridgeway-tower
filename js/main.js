import { Game, statusText, REQ_LABEL } from './sim.js';
import { Scope } from './render.js';
import { Radio } from './radio.js';
import { VoiceInput } from './voice.js';
import { PHRASEOLOGY } from './phraseology.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let game = null;
let scope = null;
let radio = null;
let voice = null;
let paused = false;
let speed = 1;
let traffic = 'medium';
let selected = null;
let transmitting = false;

// ---------- radio log ----------
function logMsg(cls, who, text) {
  const el = document.createElement('div');
  el.className = `msg ${cls}`;
  el.innerHTML = who ? `<span class="who">${esc(who)}</span>${esc(text)}` : esc(text);
  const log = $('log');
  const stick = log.scrollTop + log.clientHeight >= log.scrollHeight - 30;
  log.appendChild(el);
  while (log.children.length > 200) log.firstChild.remove();
  if (stick) log.scrollTop = log.scrollHeight;
  return el;
}

function toast(kind, text) {
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.textContent = text;
  $('toasts').appendChild(el);
  setTimeout(() => el.remove(), kind === 'bad' ? 7000 : 4000);
  while ($('toasts').children.length > 5) $('toasts').firstChild.remove();
}

// ---------- transmitting ----------
function transmit(text) {
  text = text.trim();
  if (!text) return;
  logMsg('atc', 'TWR', text);
  const r = game.transmit(text, selected);
  if (r.error === 'nocallsign') {
    logMsg('sys', '', 'No reply. Start with a callsign (or select an aircraft first).');
  } else if (r.error === 'nomatch') {
    const cs = r.callsign;
    logMsg('sys', '', `No reply. Nobody on frequency is "${[cs.airline, cs.digits].filter(Boolean).join(' ')}".`);
  } else if (r.ac) {
    select(r.ac);
  }
}

function setPartial(text, idle) {
  const p = $('partial');
  p.textContent = text;
  p.classList.toggle('idle', !!idle);
}

function pttDown() {
  if (!voice || !voice.ready || transmitting) return;
  if (voice.pttDown()) {
    transmitting = true;
    $('ptt').classList.add('live');
    setPartial('…');
  }
}
function pttUp() {
  if (!transmitting) return;
  transmitting = false;
  $('ptt').classList.remove('live');
  voice.pttUp();
}

// ---------- strips ----------
function windPhrase() {
  const w = game.wind;
  if (w.kts <= 2) return 'wind calm';
  return `wind ${String(w.dir).padStart(3, '0')} degrees ${w.kts} knots${w.gust ? ` gusting ${w.gust}` : ''}`;
}

function actionsFor(ac) {
  const cs = ac.cs;
  const w = windPhrase();
  const toff = ['Cleared takeoff', `${cs} ${w}, runway 27, cleared for takeoff`];
  const landing = game.aircraft.find((a) => a.state === 'FINAL' && a.dist < 4 * 1852);
  switch (ac.state) {
    case 'AT_GATE': return [['Pushback', `${cs} pushback approved`]];
    case 'READY_TAXI': return [['Taxi A5', `${cs} taxi to holding point A5 runway 27`], ['Taxi A4', `${cs} taxi to holding point A4 runway 27`]];
    case 'PUSHING':
    case 'TAXI':
    case 'TAXI_IN':
      return ac.holdPos ? [['Continue', `${cs} continue taxi`]] : [['Hold position', `${cs} hold position`]];
    case 'HOLDING': {
      if (ac.condLineup) return [['Hold position', `${cs} hold position`]];
      const acts = [['Line up', `${cs} line up and wait runway 27`], toff, ['Immediate', `${cs} ${w}, runway 27, cleared for immediate takeoff`]];
      if (landing) acts.push([`Behind ${landing.cs}`, `${cs} behind the landing ${landing.cs}, line up and wait runway 27, behind`]);
      return acts;
    }
    case 'LINEUP':
    case 'LINED_UP': return [toff];
    case 'TAKEOFF': return [['Stop immediately', `${cs} stop immediately, I say again, stop immediately`]];
    case 'AIRBORNE': return ac.handedOff ? [] : [['Contact departure', `${cs} contact departure 124.5, good day`]];
    case 'FINAL': return ac.landClear
      ? [['Vacate when able', `${cs} vacate when able`], ['Go around', `${cs} go around, I say again, go around`]]
      : [['Cleared to land', `${cs} ${w}, runway 27, cleared to land`], ['Continue approach', `${cs} continue approach`], ['Go around', `${cs} go around, I say again, go around`]];
    case 'LANDING': return [['Vacate when able', `${cs} vacate when able`], ['Expedite vacating', `${cs} expedite vacating`]];
    case 'VACATED': return [[`Taxi gate ${ac.gate}`, `${cs} taxi to gate ${ac.gate}`]];
    default: return [];
  }
}

// ---------- phraseology page ----------
function renderPhraseology(q = '') {
  q = q.trim().toLowerCase();
  const html = PHRASEOLOGY.map((sec) => {
    const items = sec.items.filter((it) => !q || (it.say + ' ' + it.means + ' ' + sec.section).toLowerCase().includes(q));
    if (!items.length) return '';
    return `<div class="phr-sec"><h2>${esc(sec.section)}</h2>${sec.note ? `<p class="note">${esc(sec.note)}</p>` : ''}${items
      .map((it) => {
        const [cls, label] = it.live === true ? ['live', 'In game'] : it.live === 'heard' ? ['heard', 'Understood'] : ['soon', 'Planned'];
        return `<div class="phr${it.live ? '' : ' off'}"><code>${esc(it.say)}</code><span class="means">${esc(it.means)}${it.src ? ` <span class="src">${esc(it.src)}</span>` : ''}</span><span class="tag ${cls}">${label}</span></div>`;
      })
      .join('')}</div>`;
  }).join('');
  $('phraseList').innerHTML = html || '<p class="phr-empty">Nothing matches that.</p>';
}

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function stripHTML(ac) {
  const wait = game.t - ac.reqT;
  let req = '';
  if (ac.req && wait >= 0) {
    const cls = ac.req === 'handoff' ? 'calm' : wait > 120 ? 'late' : '';
    req = `<span class="req ${cls}">${REQ_LABEL[ac.req]} ${ac.req === 'handoff' ? '' : fmt(wait)}</span>`;
  }
  const sub = ac.kind === 'dep'
    ? `${ac.icao} · ${ac.type.t} · G${ac.gate}${ac.entry ? ' → ' + ac.entry : ''}`
    : `${ac.icao} · ${ac.type.t} · → G${ac.gate}${ac.exit ? ' · ' + ac.exit : ''}`;
  const acts = ac === selected ? actionsFor(ac) : [];
  return `<div class="strip ${ac.kind}${ac === selected ? ' sel' : ''}" data-id="${ac.id}">
    <div class="bar"></div>
    <div class="main"><div class="cs">${esc(ac.cs)}</div><div class="sub">${esc(sub)}</div></div>
    <div class="stat"><span class="state">${esc(statusText(ac))}${ac.holdPos ? ' · HOLD' : ''}</span>${req}</div>
    ${acts.length ? `<div class="acts">${acts.map(([l, c]) => `<button type="button" data-cmd="${esc(c)}">${esc(l)}</button>`).join('')}</div>` : ''}
  </div>`;
}

let lastStrips = '';
function renderStrips() {
  const order = (a, b) => (b.req ? 1 : 0) - (a.req ? 1 : 0) || a.id - b.id;
  const deps = game.aircraft.filter((a) => a.kind === 'dep').sort(order);
  const arrs = game.aircraft.filter((a) => a.kind === 'arr').sort(order);
  const d = deps.map(stripHTML).join('') || '<div class="empty">No departures</div>';
  const a = arrs.map(stripHTML).join('') || '<div class="empty">No arrivals</div>';
  if (d + a !== lastStrips) {
    $('depStrips').innerHTML = d;
    $('arrStrips').innerHTML = a;
    lastStrips = d + a;
  }
  $('depCount').textContent = deps.length || '';
  $('arrCount').textContent = arrs.length || '';
}

function select(ac) {
  selected = ac;
  scope.selected = ac;
  renderStrips();
}

function stripClick(e) {
  const btn = e.target.closest('button[data-cmd]');
  if (btn) { transmit(btn.dataset.cmd); return; }
  const s = e.target.closest('.strip');
  if (s) {
    const ac = game.aircraft.find((a) => a.id === +s.dataset.id);
    select(ac === selected ? null : ac);
  }
}

function renderHud() {
  $('clock').textContent = fmt(game.t);
  $('score').textContent = game.score;
  $('score').classList.toggle('neg', game.score < 0);
  $('sDep').textContent = game.stats.dep;
  $('sArr').textContent = game.stats.arr;
  $('sGa').textContent = game.stats.ga;
  $('sInc').textContent = game.stats.inc;
}

// ---------- loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.25, (now - last) / 1000);
  last = now;
  if (!paused) {
    let left = dt * speed;
    while (left > 1e-6) {
      const step = Math.min(0.1, left);
      game.update(step);
      left -= step;
    }
    if (selected && !game.aircraft.includes(selected)) select(null);
  }
  scope.draw();
  requestAnimationFrame(frame);
}

function setPaused(p) {
  paused = p;
  $('pauseBtn').textContent = p ? 'Resume' : 'Pause';
  $('pauseBtn').classList.toggle('paused', p);
}

// ---------- start ----------
async function start() {
  const engine = document.querySelector('input[name=engine]:checked').value;
  const btn = $('startBtn');
  btn.disabled = true;
  $('startErr').hidden = true;

  radio = new Radio({
    blocked: () => transmitting,
    onStart: (m) => {
      m.el = logMsg(`pilot ${m.ac.kind} live`, m.ac.cs.toUpperCase(), m.text);
    },
    onEnd: (m) => m.el && m.el.classList.remove('live'),
  });
  radio.voicesOn = $('voicesOn').checked;
  radio.unlock();

  voice = new VoiceInput({
    onPartial: (t) => setPartial(t || '…'),
    onFinal: (t) => {
      if (t) { setPartial(t); transmit(t); }
      else setPartial('Nothing heard. Hold SPACE and speak', true);
    },
    onStatus: (t, cls) => { $('voiceStatus').textContent = t; $('voiceStatus').className = cls || ''; },
  });

  try {
    await voice.init(engine);
  } catch (err) {
    console.error(err);
    const msg = err && err.name === 'NotAllowedError' ? 'Microphone permission was refused.' : (err.message || String(err));
    $('startErr').textContent = `Voice didn't start: ${msg} You can still play with Keyboard only.`;
    $('startErr').hidden = false;
    btn.disabled = false;
    return;
  }
  $('ptt').classList.toggle('off', !voice.ready);
  setPartial(voice.ready ? 'Hold SPACE to transmit' : 'Voice off. Type below or use the strip buttons', true);

  game = new Game({ traffic });
  scope = new Scope($('scope'), game);
  scope.onSelect = (ac) => select(ac);
  game.on('pilot', (m) => radio.push(m));
  game.on('event', (e) => {
    toast(e.kind, e.points ? `${e.text}  ${e.points > 0 ? '+' : ''}${e.points}` : e.text);
    if (e.kind === 'bad') logMsg('sys bad', '', e.text);
  });
  game.on('wind', () => { $('atisWind').textContent = game.windText(); });
  game.start();
  $('startOverlay').classList.add('hidden');
  logMsg('sys', '', 'Ridgeway Tower open. Runway 27 in use.');
  setInterval(() => { renderStrips(); renderHud(); }, 250);
  requestAnimationFrame((t) => { last = t; frame(t); });
}

// ---------- wiring ----------
$('startBtn').addEventListener('click', start);
$('trafficSeg').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  traffic = b.dataset.traffic;
  $('trafficSeg').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
});
$('speedSeg').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  speed = +b.dataset.speed;
  $('speedSeg').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
});
$('pauseBtn').addEventListener('click', () => setPaused(!paused));
const help = (show) => $('helpOverlay').classList.toggle('hidden', !show);
$('helpBtn').addEventListener('click', () => help(true));
$('phraseSearch').addEventListener('input', (e) => renderPhraseology(e.target.value));
renderPhraseology();
$('startHelp').addEventListener('click', () => help(true));
$('helpClose').addEventListener('click', () => help(false));
$('helpOverlay').addEventListener('click', (e) => { if (e.target === $('helpOverlay')) help(false); });
$('depStrips').addEventListener('pointerdown', stripClick);
$('arrStrips').addEventListener('pointerdown', stripClick);
$('cmdForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!game) return;
  transmit($('cmdInput').value);
  $('cmdInput').value = '';
});

const ptt = $('ptt');
ptt.addEventListener('pointerdown', (e) => { e.preventDefault(); pttDown(); });
ptt.addEventListener('pointerup', pttUp);
ptt.addEventListener('pointerleave', pttUp);

const typing = () => document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { help(false); if (typing()) document.activeElement.blur(); return; }
  if (typing() || !game) return;
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) pttDown(); }
  else if (e.key === '/') { e.preventDefault(); $('cmdInput').focus(); }
  else if (e.key === 'p' || e.key === 'P') setPaused(!paused);
  else if (e.key === '?') help(true);
});
window.addEventListener('keyup', (e) => { if (e.code === 'Space') pttUp(); });
window.addEventListener('blur', pttUp);
