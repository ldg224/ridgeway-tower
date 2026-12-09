# Ridgeway Tower phraseology

142 calls: 118 the game acts on, 19 more the pilots understand and answer correctly (the sim doesn't model them yet), and the rest planned. Start every call with the callsign; numbers can be digits or words.

Wording follows ICAO Doc 4444 and Annex 10, UK CAP 413 (Ed 24), FAA JO 7110.65 and the Australian AIP / CASA radiotelephony manual; the Source column says which. The full research notes, with paragraph references, are in [docs/research](research/).

**Understood** means the pilot answers the way a real crew would ("holding", "wilco", a readback or "roger") instead of asking you to say again. Anything that is plainly ATC is handled that way, not only the calls listed here.

This file is generated from `js/phraseology.js` (the same list as the in-game Phraseology page).

## Callsigns and numbers

Say airline flight numbers grouped, the way crews do: QFA614 is "Qantas six fourteen", VOZ1300 is "Velocity thirteen hundred", 702 is "seven zero two". Digit by digit ("Qantas six one four") works too. You can also type the code: QFA614, QF614.

| You say | Meaning | Source | In game |
|---|---|---|---|
| `Qantas six fourteen, …` | QFA614 in group form (preferred in Australia and the US) | AUS FAA | Yes |
| `Qantas six one four, …` | Digit by digit (ICAO and UK default) | ICAO UK | Yes |
| `Velocity thirteen hundred, …` | Round hundreds: VOZ1300 | AUS | Yes |
| `Jetstar twelve thirty four, …` | Four digits as two pairs: JST1234 | FAA AUS | Yes |
| `Rex six zero four, …` | A zero in the middle is said as a digit (also "six oh four") | AUS | Yes |
| `New Zealand one two three / Q Link / Net Link / Speed Bird …` | Multi-word telephony works as spoken |  | Yes |
| `QFA614 / QF614 cleared to land` | Typed ICAO or IATA codes become the callsign |  | Yes |
| `Qantas six fourteen, runway two seven, …` | Numbers straight after the callsign are split correctly against the traffic you have |  | Yes |
| `Runway two seven` | Runways digit by digit | ICAO | Yes |
| `Heading two seven zero / three six zero` | Headings: three digits, north is 360 | ICAO FAA | Yes |
| `Three thousand / three thousand five hundred / one zero thousand` | Altitudes with hundred and thousand | ICAO | Yes |
| `One two four decimal five / one two four point five` | Frequencies (point works too, FAA style) | ICAO FAA | Yes |
| `Squawk four five two one` | Transponder codes digit by digit |  | Yes |
| `Niner / tree / fife / fower` | ICAO number pronunciation is understood | ICAO | Yes |

## Radio basics

The callsign comes first. Pilots read back clearances and end with their callsign. Information like wind is acknowledged, not read back.

| You say | Meaning | Source | In game |
|---|---|---|---|
| `Qantas 614, say again` | The pilot repeats their last transmission |  | Yes |
| `Qantas 614, … I say again, …` | Repeat part of your own call for emphasis | ICAO | Yes |
| `Qantas 614, taxi via B, correction, K` | Fix a mistake mid-call: what follows replaces what came before | ICAO | Yes |
| `Qantas 614, disregard` | Cancel what you just said |  | Yes |
| `Qantas 614, standby` | Wait, I will call you back (no reply expected) |  | Yes |
| `Qantas 614, roger` | Message received (no reply expected) |  | Yes |
| `Qantas 614, readback correct` | Confirms the readback (no reply) | ICAO | Yes |
| `Qantas 614, affirm / negative` | Yes / no (no reply) | ICAO | Yes |
| `Qantas 614, how do you read` | Radio check: "loud and clear" | ICAO | Understood |
| `Qantas 614, confirm squawk 4521` | Check an item: the pilot confirms it | ICAO | Understood |
| `Qantas 614, acknowledge` | Pilot says "wilco" | ICAO | Understood |
| `Qantas 614, remain this frequency` | Stay with tower | ICAO FAA | Understood |
| `Qantas 614, squawk 4521` | Set this transponder code |  | Yes |
| `Qantas 614, squawk ident / reset squawk 4521 / squawk normal` | Other transponder instructions (read back) | ICAO | Understood |
| `Qantas 614, speak slower` | Acknowledged | ICAO | Understood |
| `All stations, Ridgeway Tower, …` | Broadcast to everyone on frequency |  | Planned |

## Information, weather and delays

Anything that is just information gets "Roger": weather, hazards, delays, works, birds. Altimeter settings and the runway in use are read back, as every rulebook requires.

| You say | Meaning | Source | In game |
|---|---|---|---|
| `Qantas 614, wind 270 degrees 8 knots` | Surface wind. Not read back | ICAO | Yes |
| `Qantas 614, winds 340/1` | Shorthand and plural forms work: 340/1, 3401, "340 at 1" |  | Yes |
| `… wind 270 at 12, gusting 22 / gusts 22` | Wind with gusts (the ATIS bar shows the live wind) | ICAO FAA | Yes |
| `… wind variable 3 knots / wind calm` | Light and variable wind | ICAO FAA | Yes |
| `Qantas 614, instant wind 270 7` | Wind right now, not the 2-minute average | UK | Yes |
| `Qantas 614, QNH 1016` | Altimeter setting: read back | ICAO | Yes |
| `Qantas 614, altimeter 2992` | US altimeter setting: read back as 29.92 | FAA | Yes |
| `Qantas 614, runway in use 27, QNH 1008` | Runway in use and QNH are both read back | ICAO UK | Yes |
| `Qantas 614, information Bravo is current` | ATIS letter: read back | ICAO | Yes |
| `Qantas 614, winds 340/1, expect 5 minute delay due to visibility thresholds` | Any mix of information: "Roger" |  | Yes |
| `Qantas 614, expect 2 minutes delay due traffic` | Delay information | ICAO UK | Yes |
| `Qantas 614, delay not determined, runway obstructed` | Delay information | UK | Yes |
| `Qantas 614, visibility 800 metres in fog` | Visibility | ICAO | Yes |
| `Qantas 614, RVR runway 27, 550 550 600 metres` | Runway visual range (touchdown, mid-point, stop end) | ICAO UK | Yes |
| `Qantas 614, cloud broken 800 feet, temperature 12, dewpoint 9` | Weather report | ICAO | Yes |
| `Qantas 614, CAVOK` | Ceiling and visibility OK | ICAO | Yes |
| `Qantas 614, low visibility procedures in force / LVPs in force` | Low visibility procedures | UK | Yes |
| `Qantas 614, caution large flock of birds north of runway 27` | Bird hazard | UK | Yes |
| `Qantas 614, caution works in progress beside taxiway A` | Works on the airfield | ICAO | Yes |
| `Qantas 614, caution PAPIs runway 27 unserviceable` | Equipment out of service | UK | Yes |
| `Qantas 614, runway 27 surface condition code 5 5 5, wet wet wet` | Runway condition | ICAO UK | Yes |
| `Qantas 614, braking action medium, reported by an A320` | Braking action report | ICAO FAA | Yes |
| `Qantas 614, wind shear reported on final, airspeed loss 15 knots` | Wind shear warning | UK FAA | Yes |
| `Qantas 614, caution wake turbulence, departing B752` | Wake turbulence warning | ICAO | Yes |
| `Qantas 614, traffic, A320 crossing left to right` | Traffic information |  | Yes |
| `Qantas 614, caution jet blast` | Jet blast warning | ICAO | Yes |
| `Qantas 614, landing gear appears down` | Gear check from the tower | ICAO | Understood |

## Pushback and start

| You say | Meaning | Source | In game |
|---|---|---|---|
| `Qantas 614, pushback approved` | Push back from the gate onto taxilane B | ICAO | Yes |
| `Qantas 614, pushback approved, tail south` | Australian form: which way the tail ends up | AUS | Yes |
| `Qantas 614, pushback approved, face east` | Push back and end up facing east | UK (local) | Yes |
| `Qantas 614, push and start approved` | Push back and start engines | UK (local) | Yes |
| `Qantas 614, pushback at own discretion` | Push when ready | ICAO | Yes |
| `Qantas 614, start up approved` | Start engines on the gate | ICAO AUS | Yes |
| `Qantas 614, pushback approved, taxi to holding point A5 runway 27 via B L A` | Push and taxi in one call: they taxi as soon as the push is done |  | Yes |
| `Qantas 614, expect pushback in 2 minutes` | Not an approval: "Roger" |  | Yes |
| `Qantas 614, negative, expect 1 minute delay due A320 taxiing behind` | Pushback refused for now | UK | Yes |
| `Qantas 614, pushback not available due flow management, expect pushback at 55` | Australian flow delay | AUS | Yes |
| `Qantas 614, tow approved via B` | Towing | ICAO | Understood |

## Taxi

Every taxi clearance needs a clearance limit (a holding point or a gate). Taxi routes are read back.

| You say | Meaning | Source | In game |
|---|---|---|---|
| `Qantas 614, taxi to holding point A5 runway 27 via B L A` | Taxi to the runway by a given route | ICAO UK | Yes |
| `Qantas 614, runway 27, taxi via B L A, hold short A5` | FAA order: runway first, then route | FAA | Yes |
| `Qantas 614, taxi holding point A4 runway 27` | Intersection departure from A4 | UK | Yes |
| `Qantas 614, taxi to gate 5 via A K B` | Arrival taxi to the gate |  | Yes |
| `Qantas 614, taxi to stand 5` | UK/AUS word for gate | UK AUS | Yes |
| `Qantas 614, hold short of K` | Hold before a taxiway: "holding short" | ICAO | Yes |
| `Qantas 614, hold position` | Stop where you are: "holding" | ICAO | Yes |
| `Qantas 614, continue taxi / resume taxi` | Carry on after a hold |  | Yes |
| `Qantas 614, expedite taxi` | Taxi faster | ICAO | Yes |
| `Qantas 614, taxi slower / taxi slowly` | Taxi slower | ICAO | Yes |
| `Qantas 614, follow company` | Follow the same airline's aircraft nearby |  | Yes |
| `Qantas 614, follow the Jetstar 450` | Follow a named aircraft | ICAO | Yes |
| `Qantas 614, give way to the A320 from the left` | Wait for crossing traffic, then continue | ICAO UK | Yes |
| `Qantas 614, after the B738 passing left to right, taxi holding point A5 runway 27` | Conditional taxi | UK | Yes |
| `Qantas 614, hold at B2` | Hold at a point: "holding" | UK | Understood |
| `Qantas 614, take first left / second right` | Turn directions | ICAO | Understood |
| `Qantas 614, taxi straight ahead` | Straight ahead | ICAO | Understood |
| `Qantas 614, backtrack runway 27` | Taxi back along the runway | ICAO | Understood |
| `Qantas 614, contact tower 118.3` | Hand off to tower |  | Yes |
| `Qantas 614, monitor tower 118.3` | Listen out on tower, don't call | ICAO FAA | Yes |

## Departures

Only the take-off clearance itself uses the word "take-off"; elsewhere say "departure".

| You say | Meaning | Source | In game |
|---|---|---|---|
| `Qantas 614, report ready for departure` | Pilot says "wilco" | UK | Yes |
| `Qantas 614, are you ready for immediate departure` | Pilot answers affirm or negative | ICAO AUS | Yes |
| `Qantas 614, runway 27, line up and wait` | Enter the runway and wait | ICAO FAA | Yes |
| `Qantas 614, line up runway 27` | Line up (AUS: when no delay on the runway) | AUS | Yes |
| `Qantas 614, via A4 line up and wait runway 27` | Line up from an intersection | UK | Yes |
| `Qantas 614, behind the landing Jetstar 450, line up and wait behind` | Conditional line-up behind an arrival | ICAO UK AUS | Yes |
| `Qantas 614, behind the departing A320, line up runway 27 behind` | Conditional line-up behind a departure | UK | Yes |
| `Qantas 614, line up, be ready for immediate departure` | Line up and be ready to go at once | ICAO | Yes |
| `Qantas 614, runway 27, cleared for take-off` | Take-off clearance | ICAO | Yes |
| `Qantas 614, wind 270 at 8, runway 27, cleared for take-off` | With the wind (no "say again" needed) |  | Yes |
| `Qantas 614, runway 27, cleared for immediate take-off` | Go now, no stopping | UK FAA | Yes |
| `Qantas 614, take off immediately or vacate runway` | Go now or get off the runway | ICAO AUS | Yes |
| `Qantas 614, hold position, cancel take-off, I say again, cancel take-off` | Cancel before the roll: "holding" | ICAO | Yes |
| `Qantas 614, stop immediately, I say again, stop immediately` | Reject a take-off already rolling: "stopping" | ICAO | Yes |
| `Qantas 614, runway 27, turn left heading 180, cleared for take-off` | Departure heading with the clearance | FAA | Yes |
| `Qantas 614, fly runway heading, climb 5000 feet` | Departure instructions | FAA | Yes |
| `Qantas 614, after departure turn right heading 040, climb 4000 feet` | After-departure instructions | ICAO | Yes |
| `Qantas 614, assigned heading right 280, climb via SID to 4000` | Australian radar SID departure | AUS | Understood |
| `Qantas 614, after departure track extended centre line` | Fly the runway centre line | ICAO UK | Understood |
| `Qantas 614, after departure climb straight ahead` | Straight ahead after departure | ICAO UK | Understood |
| `Qantas 614, right turn approved` | Approve a requested turn | ICAO | Understood |
| `Qantas 614, report airborne` | Pilot says "wilco" | ICAO | Yes |
| `Qantas 614, contact departure 124.5` | Hand off once airborne |  | Yes |
| `Qantas 614, contact departures, good day` | Hand off without a frequency |  | Yes |
| `Qantas 614, hold position, 2 minutes delay due to wake turbulence` | Wake turbulence spacing | UK | Yes |

## Arrivals

| You say | Meaning | Source | In game |
|---|---|---|---|
| `Jetstar 450, continue approach` | Keep coming, no landing clearance yet | ICAO | Yes |
| `Jetstar 450, number 2, follow the A320 on 3 mile final` | Sequence information | ICAO AUS | Yes |
| `Jetstar 450, expect late landing clearance` | Clearance will come late | UK (practice) | Yes |
| `Jetstar 450, report 4 mile final` | Pilot says "wilco" |  | Yes |
| `Jetstar 450, runway 27, cleared to land` | Landing clearance (before the red line at 0.5 NM) | ICAO | Yes |
| `Jetstar 450, wind 270 at 12, runway 27, cleared to land` | Landing clearance with the wind |  | Yes |
| `Jetstar 450, QNH 1013, runway 27, cleared to land` | QNH is read back with the clearance |  | Yes |
| `Jetstar 450, land after the Qantas 614, runway 27, cleared to land` | UK-style: the aircraft ahead may still be on the runway | UK | Yes |
| `Jetstar 450, continue approach, cancel landing clearance` | Take back a landing clearance | UK | Yes |
| `Jetstar 450, reduce speed to 160 knots until 4 mile final` | Speed control for spacing | ICAO | Yes |
| `Jetstar 450, maintain 180 knots` | Keep a speed (they slow down at 4 NM unless you say until) | ICAO | Yes |
| `Jetstar 450, reduce to minimum approach speed` | Slow to landing speed now | ICAO | Yes |
| `Jetstar 450, resume normal speed / no speed restrictions` | Cancel speed control | ICAO | Yes |
| `Jetstar 450, make a left 360 / orbit right for spacing` | Two-minute orbit on final (not inside 2.5 NM) | ICAO FAA | Yes |
| `Jetstar 450, go around, I say again, go around` | Send them around | ICAO | Yes |
| `Jetstar 450, go around, fly runway heading, climb 3000 feet` | Go-around with instructions | ICAO | Yes |
| `Jetstar 450, vacate when able` | Leave the runway at the first suitable exit |  | Yes |
| `Jetstar 450, expedite vacating` | Brake harder and turn off faster | ICAO | Yes |
| `Jetstar 450, vacate via A2 / exit A2` | Use a specific exit |  | Yes |
| `Jetstar 450, vacate next right / take first right` | Next exit (all of Ridgeway's are on the right) | ICAO | Yes |
| `Jetstar 450, roll to the end, vacate A1` | Use the full runway |  | Yes |
| `Jetstar 450, when vacated contact ground 121.9` | Frequency change after landing | ICAO UK | Yes |
| `Jetstar 450, make short approach / extend downwind` | Circuit adjustments | ICAO | Understood |
| `Jetstar 450, cleared touch and go / cleared low approach` | Training approaches | ICAO | Understood |
| `Jetstar 450, join right downwind runway 27` | Circuit joining | ICAO UK | Understood |

## Not at Ridgeway yet

Phraseology for things the airport or sim does not have yet.

| You say | Meaning | Source | In game |
|---|---|---|---|
| `Qantas 614, runway 09 in use` | Runway change with the wind |  | Planned |
| `Qantas 614, cross runway 27 at A3, report vacated` | Runway crossings (needs a taxiway on the south side) | ICAO UK | Planned |
| `Qantas 614, roger mayday / pan, …` | Emergencies |  | Planned |
| `Qantas 614, cleared to Sydney via …, squawk 4521` | Clearance delivery | ICAO | Planned |
