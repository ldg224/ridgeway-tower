// Pilot voices: the browser's free text-to-speech, one transmission at a time,
// with a squelch click either side so it sounds like a radio.

import { toSpeech } from './data.js';

export class Radio {
  constructor({ onStart = () => {}, onEnd = () => {}, blocked = () => false } = {}) {
    this.queue = [];
    this.busy = false;
    this.voicesOn = true;
    this.onStart = onStart;
    this.onEnd = onEnd;
    this.blocked = blocked;
    this.voices = [];
    this.ctx = null;
    const load = () => {
      const all = speechSynthesis.getVoices();
      const en = all.filter((v) => /^en/i.test(v.lang));
      this.voices = en.length ? en : all;
    };
    if ('speechSynthesis' in window) {
      load();
      speechSynthesis.addEventListener('voiceschanged', load);
    }
  }

  unlock() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.ctx.resume();
  }

  push(msg) {
    if (msg.kind === 'readback') {
      const i = this.queue.findIndex((m) => m.kind !== 'readback');
      if (i < 0) this.queue.push(msg); else this.queue.splice(i, 0, msg);
    } else this.queue.push(msg);
    this.pump();
  }

  clear() {
    this.queue = [];
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }

  pump() {
    if (this.busy || !this.queue.length) return;
    if (this.blocked()) { setTimeout(() => this.pump(), 200); return; }
    const msg = this.queue.shift();
    // Drop stale calls from aircraft that have left
    if (msg.ac && msg.ac.state === 'GONE' && msg.kind !== 'readback') { this.pump(); return; }
    this.busy = true;
    this.onStart(msg);
    const done = () => {
      this.squelch(0.06);
      this.onEnd(msg);
      setTimeout(() => { this.busy = false; this.pump(); }, 450);
    };
    if (!this.voicesOn || !('speechSynthesis' in window)) { setTimeout(done, 900 + msg.text.length * 25); return; }
    this.squelch(0.04);
    // Say the callsign the way crews do ("Qantas six fourteen"), then the rest
    const text = msg.ac ? msg.text.split(msg.ac.cs).join(msg.ac.csSay) : msg.text;
    const u = new SpeechSynthesisUtterance(toSpeech(text));
    const v = msg.ac && this.voices.length ? this.voices[msg.ac.voice.idx % this.voices.length] : null;
    if (v) u.voice = v;
    u.pitch = msg.ac ? msg.ac.voice.pitch : 1;
    u.rate = msg.ac ? msg.ac.voice.rate : 1.1;
    let finished = false;
    const end = () => { if (!finished) { finished = true; clearTimeout(guard); done(); } };
    const guard = setTimeout(end, 3000 + msg.text.length * 110);
    u.onend = end;
    u.onerror = end;
    setTimeout(() => speechSynthesis.speak(u), 120);
  }

  // Short burst of filtered noise
  squelch(len) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1800;
    f.Q.value = 0.8;
    const g = ctx.createGain();
    g.gain.value = 0.12;
    src.connect(f).connect(g).connect(ctx.destination);
    src.start();
  }
}
