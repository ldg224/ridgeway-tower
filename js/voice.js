// Push-to-talk speech input. Two free engines:
//  - 'vosk': offline recognition in the browser (vosk-browser, Apache-2.0), limited to ATC words.
//    Nothing leaves the computer. Needs a 40 MB model download on first use.
//  - 'web':  the browser's own SpeechRecognition (Chrome, Edge). No download; Chrome sends audio
//    to Google's free service.

import { AIRLINES } from './data.js';

// Every word the controller can use. Vosk only listens for these, which is what makes it accurate.
export const VOCAB = [
  ...AIRLINES.map((a) => a.tel.toLowerCase()),
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'niner',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen',
  'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety', 'hundred', 'decimal',
  'alpha', 'bravo', 'kilo', 'lima',
  'ridgeway', 'tower', 'ground', 'runway', 'gate', 'stand', 'holding', 'point', 'via', 'to', 'and', 'at', 'for',
  'taxi', 'pushback', 'push', 'back', 'approved', 'hold', 'short', 'position', 'continue', 'approach', 'stop', 'immediately',
  'line', 'up', 'wait', 'cleared', 'takeoff', 'take', 'off', 'land', 'go', 'around', 'cancel', 'abort',
  'contact', 'departure', 'good', 'day', 'exit', 'vacate', 'then', 'expect', 'behind', 'monitor', 'frequency',
  // extended phraseology
  'wind', 'degrees', 'knots', 'gusting', 'variable', 'calm', 'immediate', 'follow', 'company', 'give', 'way',
  'landing', 'departing', 'traffic', 'final', 'mile', 'when', 'able', 'expedite', 'vacating', 'vacated', 'next',
  'left', 'right', 'end', 'roll', 'number', 'after', 'report', 'ready', 'roger', 'standby', 'minutes',
  'heading', 'climb', 'maintain', 'feet', 'thousand', 'flight', 'level', 'turn', 'fly', 'say', 'again', 'i',
  'correction', 'disregard', 'squawk', 'face', 'tail', 'east', 'west', 'north', 'south', 'slowly', 'cancel', 'clearance',
  'or', 'the', 'are', 'you', 'radar', 'caution', 'wake', 'turbulence', 'start', 'on', 'of', 'be', 'late', 'passing',
  'change', 'radar', 'point', 'decimal', 'short', 'q', 'n', 'h',
];

export class VoiceInput {
  constructor({ onPartial = () => {}, onFinal = () => {}, onStatus = () => {} } = {}) {
    this.onPartial = onPartial;
    this.onFinal = onFinal;
    this.onStatus = onStatus;
    this.engine = null;
    this.ready = false;
    this.active = false;
    this.texts = [];
  }

  async init(engine) {
    this.engine = engine;
    if (engine === 'vosk') return this.initVosk();
    if (engine === 'web') return this.initWeb();
    this.onStatus('Voice off: type your commands', 'off');
  }

  async initVosk() {
    if (!window.Vosk) throw new Error('Speech engine script did not load');
    this.onStatus('Downloading speech model (40 MB, first time only)…', 'busy');
    const url = new URL('model/vosk-model-small-en-us-0.15.tar.gz', location.href).href;
    const model = await window.Vosk.createModel(url);
    model.setLogLevel(-1);
    this.onStatus('Asking for the microphone…', 'busy');
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 },
      video: false,
    });
    const ctx = new AudioContext();
    const rec = new model.KaldiRecognizer(ctx.sampleRate, JSON.stringify([...new Set(VOCAB), '[unk]']));
    rec.on('result', (m) => this.result(m.result.text));
    rec.on('partialresult', (m) => {
      if (this.active && m.result.partial) this.onPartial([...this.texts, m.result.partial].join(' '));
    });
    const src = ctx.createMediaStreamSource(stream);
    const proc = ctx.createScriptProcessor(4096, 1, 1);
    proc.onaudioprocess = (e) => {
      if (this.active || this.flushing) {
        try { rec.acceptWaveform(e.inputBuffer); } catch (err) { /* dropped chunk */ }
      }
    };
    const mute = ctx.createGain();
    mute.gain.value = 0;
    src.connect(proc);
    proc.connect(mute);
    mute.connect(ctx.destination);
    Object.assign(this, { model, rec, ctx, stream });
    this.ready = true;
    this.onStatus('Voice ready (offline). Hold SPACE to talk', 'ok');
  }

  initWeb() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) throw new Error('This browser has no built-in speech recognition. Use Chrome or Edge, or pick the offline engine');
    const rec = new SR();
    rec.lang = 'en-US';
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) this.texts.push(r[0].transcript);
        else interim += r[0].transcript;
      }
      this.onPartial([...this.texts, interim].join(' '));
    };
    rec.onerror = (e) => {
      if (e.error === 'not-allowed') this.onStatus('Microphone blocked. Allow it in the address bar', 'err');
    };
    rec.onend = () => { if (this.flushing) this.finish(); };
    this.rec = rec;
    this.ready = true;
    this.onStatus('Voice ready (browser). Hold SPACE to talk', 'ok');
  }

  pttDown() {
    if (!this.ready || this.active) return false;
    clearTimeout(this.finTimer);
    this.active = true;
    this.flushing = false;
    this.texts = [];
    if (this.engine === 'vosk') this.ctx.resume();
    if (this.engine === 'web') { try { this.rec.start(); } catch (e) { /* already running */ } }
    return true;
  }

  pttUp() {
    if (!this.active) return;
    // Keep listening a moment so the last word isn't cut off
    setTimeout(() => {
      this.active = false;
      this.flushing = true;
      if (this.engine === 'vosk') this.rec.retrieveFinalResult();
      else this.rec.stop();
      this.finTimer = setTimeout(() => this.finish(), 2000);
    }, 350);
  }

  result(text) {
    if (text) this.texts.push(text);
    if (this.flushing) {
      clearTimeout(this.finTimer);
      this.finTimer = setTimeout(() => this.finish(), 150);
    }
  }

  finish() {
    if (!this.flushing) return;
    this.flushing = false;
    clearTimeout(this.finTimer);
    this.onFinal(this.texts.join(' ').replace(/\[unk\]/g, '').replace(/\s+/g, ' ').trim());
  }
}
