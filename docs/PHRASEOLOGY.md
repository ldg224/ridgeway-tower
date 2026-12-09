# Ridgeway Tower phraseology

Every call the game understands (67 of 82 below), plus what's planned. Mostly ICAO / UK CAP 413 wording. Start every call with the callsign; numbers can be digits or words.

This file is generated from `js/phraseology.js` (the same list as the in-game Phraseology page).

## Radio basics

Every call starts with the callsign. The pilot reads back clearances and ends with their callsign.

| You say | Meaning | In game |
|---|---|---|
| `Falcon 123, say again` | The pilot repeats their last transmission | Yes |
| `Falcon 123, … I say again, …` | Repeat part of your own call for emphasis | Yes |
| `Falcon 123, taxi via B, correction, K` | Fix a mistake mid-call: what follows replaces what came before | Yes |
| `Falcon 123, disregard` | Cancel what you just said | Yes |
| `Falcon 123, standby` | Wait, I will call you back (no reply expected) | Yes |
| `Falcon 123, roger` | Message received (no reply expected) | Yes |
| `Falcon 123, squawk 4521` | Set this transponder code | Yes |
| `Falcon 123, readback correct` | Confirms the pilot read back properly | Planned |
| `All stations, Ridgeway Tower, …` | Broadcast to everyone on frequency | Planned |

## Information

| You say | Meaning | In game |
|---|---|---|
| `Falcon 123, wind 270 degrees 8 knots` | Current surface wind. Pilots do not read it back | Yes |
| `… wind 270 at 12, gusting 22` | Wind with gusts (the ATIS bar shows the live wind) | Yes |
| `… wind variable 3 knots / wind calm` | Light and variable wind | Yes |
| `Falcon 123, QNH 1016` | Altimeter setting | Yes |
| `Falcon 123, caution wake turbulence, departing B752` | Wake turbulence warning | Yes |
| `Falcon 123, traffic, A320 crossing left to right` | Traffic information | Yes |
| `Falcon 123, information Bravo is current` | ATIS letter | Planned |

## Pushback and start

| You say | Meaning | In game |
|---|---|---|
| `Falcon 123, pushback approved` | Push back from the gate onto taxilane B | Yes |
| `Falcon 123, push and start approved` | Push back and start engines | Yes |
| `Falcon 123, pushback approved, face east` | Push back and end up facing east (or "tail west") | Yes |
| `Falcon 123, start up approved` | Start engines on the gate | Yes |
| `Falcon 123, pushback approved, taxi to holding point A5 runway 27 via B L A` | Push and taxi in one call: they taxi as soon as the push is done | Yes |
| `Falcon 123, expect pushback in 2 minutes` | Delay information (pilot says "roger") | Yes |
| `Falcon 123, hold position` | Stop the pushback | Yes |

## Taxi

| You say | Meaning | In game |
|---|---|---|
| `Falcon 123, taxi to holding point A5 runway 27 via B L A` | Full-length departure route | Yes |
| `Falcon 123, taxi to holding point A4 runway 27` | Intersection departure (A3, A4 and A5 have enough runway) | Yes |
| `Comet 45, taxi to gate 6 via A K B` | Arrival to the gate ("stand" works too) | Yes |
| `Falcon 123, follow company` | Fall in behind the same airline's aircraft | Yes |
| `Falcon 123, follow Comet 45` | Fall in behind that aircraft | Yes |
| `Falcon 123, give way to the Comet 45 passing left to right` | Wait for that aircraft to go past, then carry on | Yes |
| `Falcon 123, hold position` | Stop now | Yes |
| `Falcon 123, continue taxi` | Carry on after holding | Yes |
| `Falcon 123, expedite taxi` | Taxi faster | Yes |
| `Falcon 123, taxi slowly` | Taxi slower | Yes |
| `Falcon 123, hold short runway 27` | Confirms they stop at the holding point | Yes |
| `Falcon 123, report holding point` | Call when you get there (pilot says "wilco") | Yes |
| `Falcon 123, monitor tower 118.3` | Ground to tower frequency change, listen only | Yes |
| `Falcon 123, contact tower 118.3` | Ground to tower frequency change | Yes |
| `Falcon 123, hold short of taxiway A` | Stop before a taxiway junction | Planned |
| `Falcon 123, cross runway 27 at A3` | Runway crossing (Ridgeway has none yet) | Planned |
| `Falcon 123, backtrack runway 27` | Taxi the wrong way down the runway | Planned |
| `Falcon 123, follow the A320` | Follow by aircraft type | Planned |

## Departures

| You say | Meaning | In game |
|---|---|---|
| `Falcon 123, line up and wait runway 27` | Enter the runway and stop | Yes |
| `Falcon 123, behind the landing Comet 45, line up and wait runway 27, behind` | Conditional line-up: waits until the arrival has passed, then lines up on its own. Readback must include "behind" | Yes |
| `Falcon 123, behind the landing traffic on short final, line up and wait, behind` | Same, without naming the arrival | Yes |
| `Falcon 123, behind the departing Summit 52, line up and wait, behind` | Line up once the departure ahead has rolled past | Yes |
| `Falcon 123, are you ready for immediate departure?` | Pilot answers "affirm" or "negative" | Yes |
| `Falcon 123, line up and be ready for immediate departure` | Line up briskly, ready to roll straight away | Yes |
| `Falcon 123, runway 27, cleared for takeoff` | Takeoff clearance | Yes |
| `Falcon 123, wind 270 degrees 8 knots, runway 27, cleared for takeoff` | Takeoff clearance with the wind | Yes |
| `Falcon 123, runway 27, cleared for immediate takeoff` | Rolling takeoff: no stopping on the runway | Yes |
| `Falcon 123, take off immediately or vacate the runway` | Go now | Yes |
| `Falcon 123, number 2 for departure` | Sequence information | Yes |
| `Falcon 123, expect departure in 3 minutes` | Delay information | Yes |
| `Falcon 123, after departure turn left heading 180, climb 5000 feet` | Departure instructions with the takeoff clearance | Yes |
| `Falcon 123, fly runway heading, climb flight level 70` | Straight out | Yes |
| `Falcon 123, hold position, cancel takeoff clearance, I say again, cancel takeoff clearance` | Cancel before the roll | Yes |
| `Falcon 123, stop immediately, I say again, stop immediately` | Abort a takeoff roll | Yes |
| `Falcon 123, contact departure 124.5, good day` | Full handoff once airborne (+5). A wrong frequency costs points | Yes |
| `Falcon 123, frequency change approved` | Release from frequency | Yes |
| `Falcon 123, report airborne` | Ask for an airborne call | Planned |

## Arrivals

| You say | Meaning | In game |
|---|---|---|
| `Comet 45, continue approach` | Not cleared yet, keep coming | Yes |
| `Comet 45, number 2, continue approach` | Sequence information | Yes |
| `Comet 45, expect late landing clearance` | Clearance will come late | Yes |
| `Comet 45, report 4 mile final` | Pilot says "wilco" | Yes |
| `Comet 45, runway 27, cleared to land` | Landing clearance (before the red line at 0.5 NM) | Yes |
| `Comet 45, wind 270 at 12, runway 27, cleared to land` | Landing clearance with the wind | Yes |
| `Comet 45, land after the Falcon 123, runway 27, cleared to land` | UK-style: the aircraft ahead may still be well down the runway or turning off | Yes |
| `Comet 45, go around, I say again, go around` | Send them around | Yes |
| `Comet 45, go around, fly runway heading, climb 3000 feet` | Go-around with instructions | Yes |
| `Comet 45, vacate when able` | Leave the runway at the first suitable exit | Yes |
| `Comet 45, expedite vacating` | Brake harder and turn off faster | Yes |
| `Comet 45, vacate via A2 / exit A2` | Use a specific exit | Yes |
| `Comet 45, vacate next right` | Next exit (all of Ridgeway's are on the right) | Yes |
| `Comet 45, roll to the end, vacate A1` | Use the full runway | Yes |
| `Comet 45, contact ground 121.9 when vacated` | Frequency change after landing | Yes |
| `Comet 45, reduce speed 160 knots until 4 mile final` | Speed control for spacing | Planned |
| `Comet 45, cleared touch and go / low approach` | Training approaches | Planned |

## Not at Ridgeway yet

Phraseology for things the airport or sim does not have yet.

| You say | Meaning | In game |
|---|---|---|
| `Falcon 123, runway 09 in use` | Runway change with the wind | Planned |
| `Falcon 123, cleared to cross runway 27` | Runway crossings (needs a taxiway on the south side) | Planned |
| `Falcon 123, join downwind runway 27, report final` | VFR circuit traffic | Planned |
| `Falcon 123, roger mayday / pan, …` | Emergencies | Planned |
| `Falcon 123, 2 minutes wake turbulence spacing` | Wake separation timing | Planned |
