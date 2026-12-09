# UK aerodrome (TOWER/GROUND) phraseology catalogue, based on CAP 413 Edition 24

**Source used.** I read the full text of **CAP 413 Radiotelephony Manual, Edition 24** (published 30 Apr 2026, **effective 1 July 2026**). It is the CAA PDF at https://www.caa.co.uk/publication/download/18165 (landing page https://www.caa.co.uk/cap413). All wording marked § below is quoted from that text, with paragraph numbers and chapter-relative page numbers.

Some phrases you asked for are **not in CAP 413 Ed 24**. For those I used **UK Reg (EU) 923/2012 AMC1 SERA.14001 Appendix 1**, the UK regulatory phraseology tables (https://regulatorylibrary.caa.co.uk/923-2012/Content/SERA%20AMC%20GM/Appendix%201%20to%20AMC1%20SERA%2014001.htm), marked **SERA**. Common UK practice that neither document contains is marked **PRAC**. Treat PRAC as non-canonical.

**Notes on Ed 24 compared with what you expected:**
- Ed 24 is leaner than Ed 23 on taxi phrases. It has no "push and start", no "face east", no "slow down", no "expect late landing clearance" and no "cleared (for) the option". The option phrase is US FAA only and is not used in the UK.
- I found no group-form exception for airline callsigns in Ed 24 (details in section 1).
- Placeholders used below: `CS` = callsign, `RWY` = runway designator, `HP` = holding point, `QNH`/`QFE` = pressure value, `ddd ss` = wind direction and speed.
- The UK writes "line-up" and "take-off" with hyphens, and says **"take-off" only in the take-off clearance or its cancellation**. Everywhere else the word is **"departure"** (§2.67).

---

## 1. Readback rules, acknowledgement and number pronunciation (Ch 2)

**Callsign placement (§2.48–2.49).** The controller puts the callsign first: "CS, message". The pilot's readback or reply puts it last: "readback, CS". When the pilot starts a new request, the callsign goes first.

**Items that must be read back in full (§2.69, p.2-23):**
1. Taxi and towing instructions
2. Level instructions
3. Heading instructions
4. Speed instructions
5. Airway or route clearances
6. Approach clearances
7. Runway in use
8. Clearance to enter, land on, take off on, backtrack, cross, or hold short of any active runway
9. SSR instructions
10. Altimeter settings, including the units when the value is below 1000 hPa
11. VDF information
12. Frequency changes
13. Type of ATS service
14. Transition levels

**Other readback rules:**
- Readbacks always include the callsign (§2.68).
- Anything else may get an abbreviated readback (§2.70).
- Information such as wind is **not read back**; "Roger" or the callsign is enough (Ch 2 intro, p.2-1).
- Short, unambiguous instructions may be answered "Roger" or "Wilco".
- **Hold, hold position and hold short must be acknowledged with "Holding" or "Holding short".** "Roger" or "Wilco" is insufficient (§2.69 example; Ch 4 vehicle table, p.4-35).
- Wrong readback: the controller says "**Negative**", then the correct version, e.g. "G-CD, Negative, QNH 1003" (§2.71).
- Pilot cannot comply: "**Unable** (reason)" (§2.72).
- Acknowledging information: "Roger CS" or "CS". Never "copy the weather" or "copy the traffic" (§2.56).
- Correction: "CORRECTION", then repeat the last correct group (§2.54). To repeat a whole message: "CORRECTION I SAY AGAIN" (§2.55).
- Repeats: "Say again", "Say again all before / all after …" (Table 11).
- A route clearance and local departure instructions are **never in the same transmission**. No clearance is given while the pilot is lining up or taking off (§2.66).
- The take-off clearance is issued **separately from any other clearance** (§4.29).
- Any instruction to use a runway includes the runway designator, **stated before the clearance**: "CS runway 06, cleared for take-off" (§4.17, §4.35).
- Abbreviated callsigns: the ground station abbreviates first, and only then may the pilot (§2.26). Examples: G-ABCD → G-CD; Speedbird GBGDC → Speedbird DC; N31029 → N029. Type C callsigns such as "Midland 640" (telephony designator + flight number) are **not** abbreviated.
- "Super" or "Heavy" follows the callsign on initial contact (§2.30).
- Solo students use the prefix "STUDENT" on initial contact (§2.35).

**Numbers (§2.12–2.17, Tables 3–7, pp.2-5 to 2-7):**
- Digit words: ZERO, WUN, TOO, TREE, FOWER, FIFE, SIX, SEVEN, AIT, NINER, DAYSEEMAL, HUN-DRED, TOUSAND.
- **Spoken digit by digit:** aircraft callsigns, altimeter settings, flight levels, headings, wind speed and direction, airspeed, frequencies.
  - "BAW 246" = "Speedbird Two Four Six".
  - FL180 = "Flight Level One Eight Zero". Exception: FL100/200/300 = "Flight Level One Hundred".
  - 150° = "One Five Zero Degrees".
  - Wind 18 kt = "One Eight Knots".
  - Squawk 6500 = "Six Five Zero Zero".
- **Whole hundreds and thousands** in altitude, height, cloud height, visibility and RVR (and, per the SERA footnote, pressure settings and transponder codes): 2500 = "Two Thousand Five Hundred"; 11 000 = "One One Thousand"; QNH 1000 = "One Thousand"; squawk 1000 = "One Thousand".
- **Frequencies:** say all six figures (118.125 = "One One Eight Decimal One Two Five"). If the last two digits are zero, four figures are enough (118.000 = "One One Eight Decimal Zero"). Never say "channel" (§2.15).
- **Headings** take "degrees" when they end in zero or could be ambiguous (§3.3).
- **"Hectopascals"** is added when the setting is below 1000, e.g. "QNH 967 hectopascals" (§3.4).
- **Words that may be dropped** when there is no ambiguity: "surface", "knots" and "degrees" in wind; "visibility", "cloud" and "height" in met reports (§3.5). That is why "wind 270 7" is valid.
- **Time:** minutes only unless the hour is needed, e.g. "start up at time 35" (§2.17).
- **Group form for airline callsigns:** CAP 413 Ed 24 contains **no exception**. Table 4 explicitly gives "SPEEDBIRD TOO FOWER SIX". ICAO material and common airline practice allow group form ("Speedbird two forty-six"), but I could not confirm that ICAO text and could not find it in Ed 24. If your simulator supports it, accept it as a tolerated variant and do not make it the controller's canonical form.

**Standard words (Table 8, p.2-8).** These are the CAP 413 definitions:
- ACKNOWLEDGE, AFFIRM, APPROVED, BREAK, BREAK BREAK, CANCEL, CHANGING TO, CHECK, CLEARED, CLIMB, CONFIRM, CONTACT ("your details have been passed").
- CORRECT, CORRECTION, DESCEND, DISREGARD.
- FREECALL ("Call (unit); your details have **not** been passed", mainly military).
- HOLD SHORT ("only in limited circumstances where no defined point exists … or to reinforce a clearance limit").
- HOW DO YOU READ, I SAY AGAIN, MAINTAIN, MONITOR ("Listen out on (frequency)"), NEGATIVE, OUT, OVER, PASS YOUR MESSAGE, READ BACK, RECLEARED (routings only), REPORT, REQUEST, ROGER, SAY AGAIN, SPEAK SLOWER.
- STANDBY ("Wait and I will call you". Not an approval or a denial).
- UNABLE, WILCO, WORDS TWICE.

**Unit suffixes (Table 9):** TOWER, GROUND, DELIVERY, APPROACH, RADAR, DIRECTOR, INFORMATION (FISO), RADIO (AGCS).
- Only ATC may say "cleared", "approved", "hold short" and "report". FISOs ("Information") and AGCS operators ("Radio") may not.
- A Clearance Delivery position never passes start, push, taxi or take-off instructions.

---

## 2. Initial contact, ATIS and departure information

| Controller says | Pilot reply / readback | Notes |
|---|---|---|
| (pilot calls) "Borton Tower, G-ABCD" → "G-ABCD, Borton Tower, pass your message" | "G-ABCD, T67 by the south side hangars, request taxi for VFR flight to Walden, 2 POB" | §2.25, §4.12. Full callsigns both ways on first contact. |
| "Station calling Stourton Ground, say again your callsign" | "Stourton Ground, BIGJET 347" | §2.53 |
| "BIGJET 347, Stourton Ground, departure runway 32, wind 290 4, QNH 1008, temperature minus 2, dewpoint minus 3, RVR 550 550 600 metres" | "Runway 32, QNH 1008, BIGJET 347" | §4.8, p.4-5. Answers "request departure information". Runway and QNH are read back; wind and temperature are not. |
| "BIGJET 347, now information Charlie, new QNH 1021, …" | "QNH 1021, … BIGJET 347" | §4.16. Corrects a stale ATIS letter. |
| "BIGJET 347, monitor ATIS 128.275" | "Monitor ATIS 128.275, BIGJET 347" | §2.61 |
| "All stations, Walden Tower, information Delta now current, QNH 1012" | (no reply unless called) | §2.51. "All stations" calls need no reply. |
| "BIGJET 347, LVPs in force" | "Roger, BIGJET 347" | §3.39 |
| "All stations, LVPs cancelled" | — | §3.39 |
| "G-ABCD, Westbury Tower, pass your message" (after "request join" or "request taxi") | Full details: callsign/type, position, level, intentions | §3.28–3.31 |

## 3. Clearance, start-up and pushback

| Controller says | Pilot reply / readback | Notes |
|---|---|---|
| "BIGJET 347, cleared to Kennington via A1, Wicken 3 Delta departure, squawk 5501" | "Cleared to Kennington via A1, Wicken 3 Delta departure, squawk 5501, BIGJET 347" → ATC: "BIGJET 347, correct" | §2.68. Full readback; ATC confirms with "correct". |
| "G-ABCD, after departure cleared to zone boundary via route Echo, climb to altitude 2000 feet QNH 1008, squawk 6522" | full readback, "G-ABCD" → "G-CD, correct" | §2.68 |
| "BIGJET 347, squawk 6402" | "6402, BIGJET 347" | §2.69, §5.9 |
| "BIGJET 347, Stourton Ground, start up approved" | "Start up approved, BIGJET 347" | §4.10 |
| "BIGJET 347, Stourton Ground, start up at time 35" | "Start up at time 35, BIGJET 347" | §4.9 |
| "BIGJET 347, expect start up at time 35" | "Expect start up time 35, BIGJET 347" (or "Roger") | §4.10 |
| "BIGJET 347, expect departure at time 49, start up at own discretion" | "Start up at own discretion, BIGJET 347" | §4.10 |
| "BIGJET 347, stand 27, pushback approved" | "Pushback approved, BIGJET 347" | §4.11 |
| "BIGJET 347, powerback approved" | "Powerback approved, BIGJET 347" | §4.11 |
| "BIGJET 347, negative. Expect one minute delay due B747 taxiing behind" | "Roger, BIGJET 347" | §4.11. Pattern: "expect (n) minute(s) delay due (reason)". |
| "BIGJET 347, pushback at own discretion" | "Pushback at own discretion, BIGJET 347" | SERA 1.4.4 |
| "BIGJET 347, push and start approved, face east" (or "…facing south", "…tail west") | "Push and start approved, face east, BIGJET 347" | **PRAC** (UK local procedure, e.g. major airports). Not in CAP 413 Ed 24 or SERA. |
| "BIGJET 347, standby" | "BIGJET 347" (or silence) | Table 8. Neither approval nor denial. |
| "G-CD, hold position" | "Holding, G-CD" | §2.69 |

## 4. Taxi

| Controller says | Pilot reply / readback | Notes |
|---|---|---|
| "G-ABCD, taxi holding point G2 runway 24 via taxiway Charlie, QNH 967 hectopascals" | "Taxi holding point G2 runway 24 via taxiway Charlie, QNH 967 hectopascals, G-ABCD" | §4.12. Every taxi clearance has a **clearance limit**. |
| "G-CD, runway 06, QNH 1008, taxi holding point B2 runway 14 via taxiway Alpha" | "Runway 06, QNH 1008, taxi holding point B2 runway 14 via Alpha, G-CD" | §4.12. Runway in use is a mandatory readback item. |
| "G-CD, taxi holding point H1 runway 06 via taxiway Bravo" | "Taxi holding point H1 runway 06 via taxiway Bravo, G-CD" | §4.12 |
| "G-CD, after the Seneca coming from your left, taxi holding point B1 runway 14" | "After the Seneca from my left, taxi holding point B1 runway 14, G-CD" | §4.12. Conditional taxi. |
| "BIGJET 347, after the B747 passing left to right, taxi holding point A1 runway 28" | "After B747 left to right, taxi holding point A1 runway 28, BIGJET 347" | §4.16 |
| "G-CD, taxi to the flying club via A1, cross runway 24, report vacated" | "Taxi to the flying club via A1, cross runway 24, wilco, G-CD" → later "G-CD, runway vacated" → "G-CD" | §4.12. "Report vacated" is mandatory with a runway crossing unless the crossing is continuously visible (§4.15). |
| "G-CD, negative. Hold position" | "Holding, G-CD" | §4.12 |
| "BIGJET 347, behind the landing A320, via Bravo 1 cross runway 26 behind, report vacated" | "Behind the landing A320, via Bravo 1 cross runway 26 behind, wilco, BIGJET 347" | §4.14. Conditional crossing. |
| "G-CD, behind the departing Seneca, via Kilo 4 cross runway 02 behind" | "Behind the departing Seneca, via Kilo 4 cross runway 02 behind, G-CD" | §4.15 |
| "G-CD, stop-bar unserviceable, cross red stop-bar at A1" | "Cross red stop-bar at A1, G-CD" | §4.13. Exceptional cases only. |
| "G-CD, stop-bar unserviceable, cross red stop-bar via A1, line up runway 24" | "Cross red stop-bar, via A1 line up runway 24, G-CD" | §4.13 |
| "G-CD, give way to the Cherokee on taxiway Alpha, taxi to the flying club" | "Give way to the Cherokee on taxiway Alpha, taxi to the flying club, G-CD" | §4.68 |
| "BIGJET 347, follow the B737 (from left to right)" | "Follow the B737, BIGJET 347" | SERA 1.4.7 "FOLLOW (description)". Also in the Ch 4 vehicle table. |
| "BIGJET 347, hold short of taxiway Bravo" | "Holding short of taxiway Bravo, BIGJET 347" | Table 8 / SERA. Limited use. The reply must be "holding short". |
| "BIGJET 347, hold at Bravo 2" | "Hold at Bravo 2, BIGJET 347" | §4.19 |
| "BIGJET 347, hold at Bravo 1, 2 aircraft to depart before you from runway 20" | "Hold at Bravo 1, BIGJET 347" | §4.19. Include the reason. |
| "BIGJET 347, expedite taxi, (reason)" | "Expediting, BIGJET 347" | SERA 1.4.7 "EXPEDITE TAXI [(reason)]" |
| "BIGJET 347, caution, taxi slower, (reason)" | "Taxiing slower, BIGJET 347" | SERA "[CAUTION] TAXI SLOWER [reason]". UK speech often says "slow down" (PRAC). |
| "BIGJET 347, taxi straight ahead" | "Straight ahead, BIGJET 347" | SERA |
| "BIGJET 347, take first left" (or "second right") | "First left, BIGJET 347" | Ch 4 vehicle table (TAKE/TURN FIRST/SECOND LEFT/RIGHT). Also used for aircraft. |
| "G-CD, request taxiway Bravo and backtrack runway 06" (pilot) → "G-CD, taxi holding point H1 runway 06 via taxiway Bravo" | readback | §4.12 |
| "BIGJET 347, runway 26 backtrack approved" | "Backtrack runway 26, BIGJET 347" | §4.41. Backtrack is a mandatory readback. |
| "BIGJET 347, enter runway 26, backtrack, line up and wait" | full readback | SERA "BACKTRACK RUNWAY (number)" |
| "G-CD, taxi to the end, report runway vacated" | "Taxi to the end, wilco, G-CD" | §4.68 |
| "G-CD, caution jet blast" / "caution slipstream" | "Roger, G-CD" | Ch 4 p.4-33/34 |
| "G-ABCD, request surface wind" (pilot) → "G-CD, surface wind 220 6" | "G-CD" | §4.12 |
| "BIGJET 347, contact Tower 118.9" | "Tower 118.9, BIGJET 347" | §4.18 |
| "BIGJET 347, when vacated contact Ground 118.350" | "When vacated Ground 118.350, BIGJET 347" | §4.68 |
| "BIGJET 347, standby for Kennington Tower 118.950" | "Standby for Kennington Tower 118.950, BIGJET 347" | §2.61. The unit will call the aircraft. |
| "G-CD, report holding point Alpha 1" / "report ready for departure" | "Wilco, G-CD" | §4.20 |

## 5. Pre-departure, line-up and take-off

| Controller says | Pilot reply / readback | Notes |
|---|---|---|
| "G-CD, report ready for departure" | "Wilco, G-CD" | §4.20. Uses "departure", never "take-off". |
| (pilot) "G-CD, ready for departure" → "G-CD, runway 28, line up" | "Runway 28 line up, G-CD" | §4.20 |
| "G-CD, via C2 line up runway 28" | "Via C2 line up runway 28, G-CD" | §4.23. The intersection HP is mandatory for a non-full-length departure. |
| "G-CD, advise able to depart from runway 28 intersection C2" | "Able, G-CD" / "Negative, G-CD" | §4.21 |
| (pilot) "G-ABCD, request departure from runway 28, intersection C2" | — | §4.22 |
| "G-CD, TORA runway 28 from intersection C2, 1800 metres" | "Roger, G-CD" | §4.24. Say "TOR-AH". |
| "BIGJET 347, via holding point A1 line up and wait runway 26, one aircraft to depart before you from holding point A2" | "Via holding point A1 line up and wait runway 26, number two for departure, BIGJET 347" | §4.25 |
| "BIGJET 347, line up and wait runway 26, vehicle crossing upwind end of runway" | "Line up and wait runway 26, BIGJET 347" | §4.31 |
| "BIGJET 347, behind the landing DC9, line up runway 26 behind" | "Behind the landing DC9, line up runway 26 behind, BIGJET 347" | §4.33. Order: CS, condition, subject, clearance, condition again. One movement only; for landing traffic it must be the first aircraft on approach; both parties must see the traffic. Military units do not use conditionals. |
| "BIGJET 347, behind the departing DC9, line up runway 26 behind" | "Behind the departing DC9, line up runway 26 behind, BIGJET 347" | §4.33 |
| "BIGJET 347, behind the departing A320, line up and wait runway 26 behind" | same pattern | §4.33 pattern combined with SERA "LINE UP [AND WAIT]" |
| "G-CD, runway 28, cleared for take-off" | "Runway 28 cleared for take-off, G-CD" | §4.27. Wind is added only if significantly different from the wind already passed. |
| "G-CD, runway 28, cleared for take-off, surface wind 240 8 knots" | "Runway 28 cleared for take-off, G-CD" | §4.27 note, §3.46. Wind is not read back. |
| "BIGJET 347, runway 09 left, cleared for take-off" | "Runway 09 left cleared for take-off, BIGJET 347" | §4.35 |
| "BIGJET 347, runway 28, cleared for immediate take-off" | "Runway 28 cleared for immediate take-off, BIGJET 347" | §4.30. Don't stop at the HP. If already lined up, go without delay. |
| "G-CD, Piper Cub 2 miles on final approach, runway 28 cleared for immediate take-off, wind 240 8 knots" | "Runway 28 cleared for immediate take-off, G-CD" | §4.30 |
| "BIGJET 347, runway 28, cleared for take-off, report airborne" | "Runway 28 cleared for take-off, wilco, BIGJET 347" → "BIGJET 347, airborne" | §4.32 (poor visibility) |
| "G-CD, request instant wind" (pilot) → "G-CD, instant wind 270 7" | "G-CD" | §4.28. "Instant" means not the 2-minute average. |
| "BIGJET 347, runway 26, take-off immediately or vacate runway" | "Taking-off, runway 26, BIGJET 347" | §4.39. SERA adds "[(instructions)]". |
| "BIGJET 347, runway 26, take-off immediately or hold short of runway" | "Holding short, BIGJET 347" (or "Taking-off") | §4.39 |
| "G-CD, hold position, cancel take-off, I say again, cancel take-off, acknowledge" | "Holding, G-CD" | §4.40. Before the roll. SERA adds "(reasons)". |
| "BIGJET 347, stop immediately, I say again, BIGJET 347 stop immediately, acknowledge" | "Stopping, BIGJET 347" | §4.40. After the roll has started. |
| (pilot) "BIGJET 347, stopping" | "BIGJET 347" | §4.41. Pilot-initiated reject. |
| (pilot) "BIGJET 347, request backtrack for another departure" → "BIGJET 347, runway 26 backtrack approved" | "Backtrack runway 26, BIGJET 347" | §4.41 |
| "G-BJCD, hold position, (number) minutes delay due to wake turbulence" | "Holding, G-BJCD" | §9.3 |

## 6. After-departure instructions and frequency transfer

| Controller says | Pilot reply / readback | Notes |
|---|---|---|
| "BIGJET 347, after departure track extended centre line" | "After departure track extended centre line, BIGJET 347" | §4.37. Given before the take-off clearance, as a separate transmission. |
| "BIGJET 347, after departure climb straight ahead" | "After departure climb straight ahead, BIGJET 347" | §4.37 |
| "BIGJET 347, after departure fly heading 240 degrees, climb to altitude 6000 feet" | readback in full | §4.37 |
| "G-CD, after departure right hand circuit" | "After departure right hand circuit, G-CD" | §4.37 |
| "G-CD, after departure track 270 degrees from Borton until reaching altitude 3000 feet before setting course" | readback in full | §4.37 |
| "BIGJET 347, hold position, after departure climb straight ahead to altitude 2500 feet QNH 1014 before turning right" | "Holding, after departure climb straight ahead to altitude 2500 feet QNH 1014 before turning right, BIGJET 347" | §4.38. Revised instructions to an aircraft on the runway or at the HP **must be prefixed "hold position"**. |
| (pilot) "G-CD, after departure request right turn" → "G-CD, hold position, right turn approved" | "Holding, right turn approved, G-CD" | §4.38 |
| "BIGJET 347, omnidirectional departure runway 27, on track REVTU, climb Flight Level 80" | readback in full | §4.36 |
| "BIGJET 347, contact Westbury Radar 121.750" | "Westbury Radar 121.750, BIGJET 347" | §4.32, §2.57 |
| "G-CD, at Littletown contact Borton Approach 122.375" | readback | §2.62 |
| "BIGJET 347, when passing FL120 contact Wrayton Control 119.725" | readback | §2.62 |
| "G-CD, freecall Wrayton Information 125.750" | "Freecall Wrayton Information 125.750, G-CD" | Table 8. Freecall means the details have not been passed. |
| "G-CD, monitor Tower 118.9" | "Monitor 118.9, G-CD" | Table 8 |
| (pilot) "Westbury, G-CD, request change to Wrayton Information 125.750" → "G-CD, approved" / "frequency change approved" | "G-CD" | §2.64 |
| "G-CD, report leaving the zone" / "report (point)" | "Wilco, G-CD" | §3.33 pattern |
| "G-CD, squawk 7000" / "reset squawk 6411" / "squawk ident" | "Squawk 7000, G-CD" / "Resetting 6411, BIGJET 347" / "Squawk ident, BIGJET 347" | Ch 5 Table 2 |

## 7. Circuit and VFR join

| Controller says | Pilot reply / readback | Notes |
|---|---|---|
| (pilot) "Walden Tower, G-ABCD, request join" → "G-ABCD, Walden Tower, pass your message" | "G-ABCD, T67, 10 miles south, altitude 2500 feet, Wessex 1008" | §4.42 |
| "G-CD, join righthand downwind runway 27, height 1000 feet, QFE 1006" | "Join righthand downwind runway 27, height 1000 feet, QFE 1006, G-CD" | §4.42. A right-hand circuit must be stated; a left-hand one only when the direction is variable. |
| "G-CD, join overhead runway 20, height 2000 feet, QFE 997 hectopascals, report aerodrome in sight" | "Join overhead runway 20, height 2000 feet, QFE 997 hectopascals, wilco, G-CD" | §4.43. Overhead join at 2000 ft above aerodrome level (aal), descend on the dead side (§4.7). |
| "G-CD, make straight in approach runway 34, wind 260 degrees 5 knots, QFE 1006, report final" | "Make straight in approach runway 34, QFE 1006, wilco, G-CD" | §4.44 |
| "G-CD, join base leg runway 24" / "join long final runway 24" | readback | SERA "JOIN … BASE/LONG FINAL" |
| "G-CD, traffic is a Cherokee upwind and a Tomahawk late downwind" | "Roger, G-CD" / "Traffic in sight, G-CD" | §4.45 |
| "G-CD, you are number 3, number 2 is a Cherokee upwind" | "Roger, G-CD" | §4.45 |
| "G-CD, circuit clear" | "G-CD" | §4.45 |
| (pilot) "G-CD, downwind" → "G-CD, number 2, follow the Cherokee on base" | "Number 2, Cherokee in sight, G-CD" | §4.46 |
| (pilot) "G-CD, base" → "G-CD" | — | §4.46 |
| "G-CD, report overhead" / "report downwind" / "report base" / "report long final" | "Wilco, G-CD" | §4.47 |
| "G-CD, report final" | "Wilco, G-CD" | §4.49 |
| "G-CD, extend downwind, number 2, number 1 is a Cherokee left-hand downwind" | "Extend downwind, number 2, G-CD" | §4.48 |
| "G-CD, number 2, follow the Cherokee ahead" | "Follow Cherokee ahead, G-CD" | §4.48 |
| "G-CD, for spacing orbit right, number 2, number 1 is a Cherokee on final, report again on base" | "Orbit right, wilco, G-CD" | §4.48 |
| (pilot) "G-CD, downwind touch and go" → "G-CD, report final" | "Wilco" | §4.49 |
| (pilot) "G-CD, downwind to land" → "G-CD, report final" | — | §4.50 |
| (pilot) "G-CD, downwind, last circuit" (helpful, per §4.50) | "G-CD" | §4.50 |
| (pilot) "G-CD, late downwind" | "G-CD" | Fig 1. A report point: passed the downwind end of the runway without having reported downwind. |
| "G-CD, make short approach" / "make full stop" | readback | SERA |
| "G-CD, report aerodrome in sight" | "Wilco, G-CD" | §4.43 |

## 8. Final, landing and runway options

| Controller says | Pilot reply / readback | Notes |
|---|---|---|
| (pilot) "G-CD, final" → "G-CD, runway 34, cleared to land, surface wind 270 7" | "Runway 34 cleared to land, G-CD" | §4.51. The clearance includes the runway; wind is not read back. |
| (pilot) "BIGJET 347, long final" → "BIGJET 347, report final, surface wind 260 18" | "Wilco, BIGJET 347" | §4.51. "Long final" is a final turn more than 4 NM out (8–4 NM). |
| "BIGJET 347, runway 28, cleared to land, wind 270 20" | "Runway 28 cleared to land, BIGJET 347" | §4.51 |
| "G-CD, runway 13, cleared to land, instant surface wind 270 15" | "Runway 13 cleared to land, G-CD" | §4.53 |
| "G-CD, continue approach, wind 270 5" | "Continue approach, G-CD" | §4.54. **Not** a landing clearance: wait for one or go around (§4.55). |
| "BIGJET 347, continue approach, prepare for possible go around" | "Continue approach, BIGJET 347" | SERA 1.4.15 |
| "BIGJET 347, expect late landing clearance, (reason, e.g. one departure ahead)" | "Continue approach, BIGJET 347" / "Roger" | **PRAC** only. Not in Ed 24 or SERA. SKYbrary warns it can be mistaken for a landing clearance. |
| "BIGJET 347, continue approach, cancel landing clearance, (reason), acknowledge" | "Landing clearance cancelled, continuing approach, BIGJET 347" | §4.52 |
| "BIGJET 347, runway 28, land after the B737, wind calm" | "Runway 28, land after the B737, BIGJET 347" | §4.56. Conditions: daylight; adequate runway; the preceding aircraft does not backtrack and is continuously visible; braking not affected; the pilot is warned and owns separation. Not used at military units. |
| "G-CD, runway 34, cleared touch and go, surface wind calm" | "Runway 34 cleared touch and go, G-CD" | §4.49 |
| "G-CD, unable to approve due traffic, make full stop landing runway 34, cleared to land, surface wind calm" | "Runway 34 cleared to land, G-CD" | §4.49 |
| "G-CD, runway 34, cleared low approach" | "Runway 34 cleared low approach, G-CD" | §4.60 |
| "BIGJET 347, runway 05, not below altitude (number) feet, vehicle on runway, cleared low approach" | "Runway 05 not below altitude (number) feet, cleared low approach, BIGJET 347" | §4.62 (QNH). Use "height" on QFE (§4.63). |
| "G-CD, runway 34, cleared low pass" | "Runway 34 cleared low pass, G-CD" | §4.58 |
| "G-CD, landing gear appears down" / "right wheel appears up" / "wheels appear up" / "nose wheel does not appear down" | "Roger, G-CD" | §4.59 |
| "Cleared (for) the option" | — | **Not UK.** FAA only; do not implement for UK. |
| "G-BJCD, caution wake turbulence, the recommended distance is (number) miles" | "G-BJCD" | §9.2 |
| "BIGJET 347, caution wake turbulence from departing B747" | "Roger, BIGJET 347" | Ch 4 p.4-33, SERA 1.4.19 |

## 9. Go-around

| Controller says | Pilot reply / readback | Notes |
|---|---|---|
| "BIGJET 347, go around, I say again, go around, acknowledge" | "Going around, BIGJET 347" | §4.64. Keep later calls brief. |
| (pilot) "G-CD, going around" | "G-CD, Roger" | §4.66. Pilot-initiated. |
| "G-CD, go around, (reason), climb to height 1000 feet, report downwind" | "Going around, wilco, G-CD" | §4.64–4.65. A VFR aircraft rejoins the circuit; an IFR aircraft flies the published missed approach unless told otherwise. |
| "BIGJET 347, go around, fly heading 270 degrees, climb altitude 3000 feet" | "Going around, heading 270, altitude 3000 feet, BIGJET 347" | Combines §4.64 with heading/level readbacks (§2.69) |

## 10. Vacating and after landing

| Controller says | Pilot reply / readback | Notes |
|---|---|---|
| "BIGJET 347, vacate left" | "Vacate left, BIGJET 347" | §4.68. Also "vacate right". |
| "BIGJET 347, vacate left via Bravo 3" / "vacate at the end" | readback | §4.68 pattern |
| "BIGJET 347, expedite vacating" (or "expedite vacating runway 26, traffic 2 miles final") | "Expediting, BIGJET 347" | SERA 1.4.20; vehicle table "EXPEDITE [reason]" |
| "G-CD, taxi to the end, report runway vacated" | "Taxi to the end, wilco, G-CD" → "G-CD, runway vacated" | §4.68 |
| "BIGJET 347, when vacated contact Ground 118.350" | "When vacated Ground 118.350, BIGJET 347" | §4.68 |
| (pilot to Ground) "Kennington Ground, BIGJET 347, runway vacated" → "BIGJET 347, Kennington Ground, taxi to stand 27 via taxiway Alpha" | "Taxi to stand 27 via taxiway Alpha, BIGJET 347" | §4.68 |
| "G-CD, give way to the Cherokee on taxiway Alpha, taxi to the flying club" | readback | §4.68 |
| "G-CD, runway vacated" (pilot) → "G-CD" | — | §4.12 |

## 11. Weather and information

| Controller says | Pilot reply / readback | Notes |
|---|---|---|
| "G-CD, surface wind 220 6" / "wind 270 7" | "G-CD" | §3.5. "Surface", "degrees" and "knots" may be dropped. |
| "G-CD, surface wind 280 degrees 37 knots gusting 50" | "G-CD" | §2.77. Gust format. |
| "BIGJET 347, runway 28, land after the B737, wind calm" | — | §4.56. "Calm" (also "surface wind calm", §4.49). |
| "G-CD, wind variable 3 knots" / "wind 240 degrees 10 knots, varying between 200 and 280 degrees" | "G-CD" | **SERA/ICAO** wording (not in Ed 24). The AFIS note says wind is "mean direction and speed and any significant variations". |
| "G-CD, instant wind 270 7" | "G-CD" | §4.28 |
| "G-CD, 0950 weather: surface wind 360 degrees 5 knots, visibility 30 km, nil weather, 2 oktas 2500 feet, temperature plus 10, dew point plus 3, QNH 1010" | "QNH 1010, G-CD" | §4.196. Cloud may also be given as "scattered at five hundred feet … broken at two thousand five hundred feet". |
| "… CAVOK …" | — | p.4-33. Pronounced "CAV-O-KAY". |
| "… cloud no significant cloud …" | — | p.4-33 |
| "BIGJET 347, RVR runway 27, 650 600 600 metres" | "BIGJET 347" | §4.205. Touchdown, mid-point, stop end. |
| "BIGJET 347, RVR runway 27, touchdown not available, mid-point 650, stop end 550 metres" | "BIGJET 347" | §4.205 |
| "BIGJET 347, RVR 400 metres" / "RVR is greater than 1200 metres" / "RVR less than 60 metres" | "BIGJET 347" | §4.200–4.202. Spoken "R-V-R", not phonetics (§4.199). |
| "BIGJET 347, RVR runway 27 not available" / "not reported" | "BIGJET 347" | §4.204 |
| "BIGJET 347, RVR 400 metres, thicker patches observed further along the runway from the control tower" | "BIGJET 347" | §4.203 |
| "G-CD, QNH 1003" | "QNH 1003, G-CD" | §2.69/2.71. Pressure settings are mandatory readbacks. |
| "G-CD, QFE 997 hectopascals" | "QFE 997 hectopascals, G-CD" | §3.4 |
| "BIGJET 347, runway 34 surface condition code 6, 5, 2. Dry; wet; standing water, depth 6 millimetres" | "Roger, BIGJET 347" | §4.209. Thirds are given in the direction of take-off or landing. Never say "contaminated" on RTF. |
| "All stations, Walden Tower, issued at (time). Runway 34 surface condition code 6, 5, 5. Dry; wet; wet" | acknowledge when called | §4.209 |
| "G-CD, runway 34 surface is covered with wet snow on top of compacted snow" | "G-CD" | §4.210. Grass runways get no code. |
| (pilot) "BIGJET 347, braking action medium" | "BIGJET 347" | RCAM pilot terms: GOOD, GOOD TO MEDIUM, MEDIUM, MEDIUM TO POOR, POOR, LESS THAN POOR (Table 8, p.4-76) |
| "G-CD, at 0745 a departing B757 reported windshear at 800 feet, airspeed loss 20 knots, strong right drift" | "Roger, G-CD" | §9.11 |
| "BIGJET 347, caution large flock of birds north of runway 27 near centre taxiway" | "Roger, BIGJET 347" | §4.69 |
| "BIGJET 347, caution construction work at the end of stand 37" | "Roger, BIGJET 347" | §4.69. Essential aerodrome information. |
| "… caution work in progress ahead north side of taxiway Alpha" | "Roger" | §4.69 |
| "… caution centre line taxiway lighting unserviceable" | "Roger" | §4.69 |
| "… caution PAPIs runway 27 unserviceable" | "Roger" | §4.69 |
| "… message from the aerodrome operator, rescue and firefighting reduced to category (number)" | "Roger" | §4.69 |
| "BIGJET 347, delay not determined, runway obstructed" | "BIGJET 347" | §3.42. Format: "delay not determined" plus the reason. |
| "BIGJET 347, expect (number) minutes delay due (reason)" | "Roger, BIGJET 347" | §4.11 pattern |
| "BIGJET 347, runway change in progress, runway 09 now in use, QNH 1012" | "Runway 09, QNH 1012, BIGJET 347" | Runway in use is a mandatory readback (§2.69). The "runway change" wording is PRAC. |
| "G-CD, traffic is a PA28 on left base" | "Traffic in sight, G-CD" / "Looking, G-CD" | §4.45 |
| "G-CD, I am informed that there may be damage to …; it appears that your planned flight is liable to endanger life. Acknowledge" | acknowledgement | §2.77 |
| "BIGJET 347, I am visual with (description) which is approximately at (location)" | — | §9.4. Reporting a drone or small unmanned aircraft (pilot or ATC). |

---

## 12. Vocabulary (about 150 words)

The same list, one word per line, is in `tools/words-uk.txt`.

**Callsigns, procedure words and service suffixes:** acknowledge, affirm, approved, break, cancel, changing, check, cleared, climb, confirm, contact, correct, correction, descend, disregard, freecall, monitor, negative, over, out, pass, message, readback, report, request, roger, say, again, standby, unable, wilco, station, stations, all, tower, ground, delivery, approach, radar, information, radio, heavy, super, student

**Movement and locations:** startup, start, pushback, push, powerback, tow, face, facing, taxi, taxiway, holding, point, hold, short, position, via, cross, crossing, backtrack, give, way, follow, behind, after, expedite, slower, straight, ahead, first, second, left, right, stand, apron, intersection, end, vacate, vacated, vacating, runway, line, up, wait, departure, departing, depart, ready, immediate, immediately, take-off, airborne, stop, stopping, abandon

**Arrival and circuit:** join, joining, overhead, downwind, crosswind, upwind, base, final, long, late, circuit, extend, orbit, number, sequence, straight-in, continue, land, landing, touch, go, around, going, low, full, missed, clear, dead-side, spacing

**Information:** wind, surface, instant, calm, variable, gusting, degrees, knots, visibility, RVR, cloud, CAVOK, scattered, broken, overcast, oktas, temperature, dewpoint, minus, QNH, QFE, hectopascals, altitude, height, feet, flight, level, heading, squawk, ident, ATIS, metres, kilometres, millimetres, condition, code, dry, wet, standing, water, snow, slush, ice, braking, action, good, medium, poor, windshear, birds, caution, wake, turbulence, jet, blast, slipstream, works, construction, unserviceable, PAPIs, delay, expect, determined, obstructed, traffic, sight, LVPs, TORA

**Numbers:** zero, one/wun, two/too, three/tree, four/fower, five/fife, six, seven, eight/ait, niner, decimal/dayseemal, hundred, thousand/tousand

---

## Sources
- CAP 413 Edition 24, effective 1 July 2026 (full text read): https://www.caa.co.uk/publication/download/18165, landing page https://www.caa.co.uk/cap413
- UK Reg 923/2012 AMC1 SERA.14001 Appendix 1, the phraseology tables: https://regulatorylibrary.caa.co.uk/923-2012/Content/SERA%20AMC%20GM/Appendix%201%20to%20AMC1%20SERA%2014001.htm
- SKYbrary bookshelf entry for CAP 413 Ed 24: https://skybrary.aero/bookshelf/radiotelephony-manual-cap-413-edition-24
- On "expect late landing clearance" (practice and the safety concern): https://www.pprune.org/tech-log/575745-expect-late-landing-clearance.html and https://skybrary.aero/index.php/Landing_without_ATC_Clearance
