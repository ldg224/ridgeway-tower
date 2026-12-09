# Ridgeway Tower

A free, voice-controlled air traffic control tower simulator that runs in the browser.

You work the tower at Ridgeway (XRDG), a fictional single-runway airport. Push departures back, taxi them out, line them up and clear them for takeoff; clear arrivals to land and taxi them to their gates. Hold **Space** and talk to them on the radio, and the pilots read back out loud.

**Play:** https://ldg224.github.io/ridgeway-tower/

**What to say:** [docs/PHRASEOLOGY.md](docs/PHRASEOLOGY.md) lists every call the game understands (conditional line-ups, immediate departures, follow company, vacate when able, full handoffs, winds, go-around instructions and more), and what's planned.

## How it works

- **Speech recognition** runs offline in the browser with [vosk-browser](https://github.com/ccoreilly/vosk-browser) and the small English Vosk model. The recogniser only listens for ATC words (callsigns, numbers, phonetic letters, phraseology), which is what makes it accurate, the same trick tower sims use with grammar-based recognition. Nothing is sent anywhere. Chrome/Edge's built-in speech recognition is available as an alternative, and everything can be typed or clicked.
- **Parsing** turns what was heard into a callsign and commands, forgiving the usual mishearings ("to"/"two", "niner", near-miss callsigns). Callsigns work the way crews say them: QFA614 is "Qantas six fourteen" (or "six one four", or typed as QFA614 / QF614), and the flight number is split from what follows by checking it against the traffic you actually have. Anything that is plainly ATC gets a proper answer: information (weather, delays, hazards, "winds 340/1, expect 5 minute delay due to visibility thresholds") gets "Roger", QNH and the runway in use are read back, holds get "Holding", and instructions the sim doesn't model yet are read back rather than met with "say again".
- **Phraseology research:** the wording follows ICAO Doc 4444 / Annex 10, UK CAP 413 (Ed 24), FAA JO 7110.65 / AIM and the Australian AIP / CASA radiotelephony manual. The notes, with paragraph references, are in [docs/research](docs/research/). The recogniser's word list (`js/vocab.js`, about 790 words) is built from them by `python tools/gen-vocab.py`, keeping only words the Vosk model knows.
- **Pilot voices** use the browser's built-in text-to-speech, with radio squelch.
- **The sim** is a taxiway graph with route finding, aircraft state machines (pushback → taxi → hold → line up → takeoff; final → rollout → exit → taxi in), traffic spacing on the ground, speed control and orbits on final, 2 NM separation on final, go-arounds and runway incursion detection.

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

The airport is fictional. Airline radio callsigns (Qantas, Velocity, Jetstar and others) are the real telephony designators, used only so the radio sounds right; the game has no connection with any airline.
