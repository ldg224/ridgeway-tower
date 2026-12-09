# Ridgeway Tower

A free, voice-controlled air traffic control tower simulator that runs in the browser.

You work the tower at Ridgeway (XRDG), a fictional single-runway airport. Push departures back, taxi them out, line them up and clear them for takeoff; clear arrivals to land and taxi them to their gates. Hold **Space** and talk to them on the radio, and the pilots read back out loud.

**Play:** https://ldg224.github.io/ridgeway-tower/

**What to say:** [docs/PHRASEOLOGY.md](docs/PHRASEOLOGY.md) lists every call the game understands (conditional line-ups, immediate departures, follow company, vacate when able, full handoffs, winds, go-around instructions and more), and what's planned.

## How it works

- **Speech recognition** runs offline in the browser with [vosk-browser](https://github.com/ccoreilly/vosk-browser) and the small English Vosk model. The recogniser only listens for ATC words (callsigns, numbers, phonetic letters, phraseology), which is what makes it accurate, the same trick tower sims use with grammar-based recognition. Nothing is sent anywhere. Chrome/Edge's built-in speech recognition is available as an alternative, and everything can be typed or clicked.
- **Parsing** turns what was heard into a callsign and commands, forgiving the usual mishearings ("to"/"two", "niner", grouped numbers, near-miss callsigns).
- **Pilot voices** use the browser's built-in text-to-speech, with radio squelch.
- **The sim** is a taxiway graph with route finding, aircraft state machines (pushback → taxi → hold → line up → takeoff; final → rollout → exit → taxi in), traffic spacing on the ground, go-arounds and runway incursion detection.

No server, no build step, no paid APIs: plain HTML, CSS and JavaScript modules.

## Run locally

Any static file server works, for example:

```
python -m http.server 8000
```

then open http://localhost:8000. Microphone access needs `localhost` or HTTPS.

Tests (parser, every catalogue phrase, and full simulated flights): `node test/run.mjs`

The phraseology list lives in `js/phraseology.js`; regenerate the doc with `node tools/gen-phraseology.mjs`.

## Credits

- [vosk-browser](https://github.com/ccoreilly/vosk-browser) (Apache-2.0), `vendor/vosk.js`
- [Vosk](https://alphacephei.com/vosk/) small US English model 0.15 (Apache-2.0), `model/`
- IBM Plex fonts (SIL Open Font License) via Google Fonts

Airlines, airport and callsigns are fictional.
