# ICAO tower and ground phraseology catalogue

## Sources and tags

| Tag | Document | How it was checked |
|---|---|---|
| **P** | ICAO Doc 4444 PANS-ATM, 16th ed. (2016) incl. Amdt 11 (Nov 2022). Ch 12 (12.3.1 general, 12.3.4 aerodrome, 12.4 surveillance/SSR), 4.5.7.5 readback, Ch 7 | Full text read from the PDF hosted by the Swiss FOCA (bazl.admin.ch) |
| **A10** | ICAO Annex 10 Vol II, 7th ed. (2016, to Amdt 93), Ch 5: numbers, procedure words, call signs, corrections | Full text read from the bazl.admin.ch PDF |
| **UK** | UK CAA CAP 413 Radiotelephony Manual, Ed 24 (effective 1 Jul 2026). ICAO-based, with UK additions. Main source for **pilot readback examples** | Full text read from caa.co.uk |
| **FAA** | FAA JO 7110.65 / 7110.10 (US) | Search-result excerpts only |
| **Common** | Widely used, but not found in the texts above | Not verified against a standard |

**Doc 9432** (Manual of Radiotelephony, 4th ed. 2007): no working free copy was found. The Thai-government link is dead, anyflip returns 403, and studfile only has the table of contents. ICAO sells it. Doc 4444 §12.2.10 describes it as a book of *examples* of the Doc 4444 and Annex 10 phrases, so the wording below comes from those primary texts. The worked readbacks come from CAP 413, which follows the same style.

**Conventions.** (x) = insert a value. [x] = optional. Doc 4444 leaves call signs out of its phrases (§12.2.2), but every real transmission starts with **(callsign)**. In a pilot readback the call sign goes **at the end** (A10 5.2.1.9.2.2). For a vehicle, "PROCEED" replaces "TAXI" (P 12.2.6). A runway instruction always includes the runway designator, stated before the clearance (UK 4.17/4.35).

## 1. Readback rules (P 4.5.7.5, A10 5.2.1.9)

**Must always be read back (P 4.5.7.5.1):**
- a) ATC route clearances.
- b) Clearances and instructions to **enter, land on, take off from, hold short of, cross, taxi and backtrack on** any runway.
- c) **Runway in use, altimeter settings, SSR codes, level instructions, heading and speed instructions, transition levels** (whether given by the controller or contained in ATIS).

**Other rules:**
- Other clearances or instructions, **including conditional clearances**, are read back or acknowledged so that they are clearly understood and will be complied with (4.5.7.5.1.1). In practice taxi routes are read back in full (UK).
- **HOLD, HOLD POSITION and HOLD SHORT OF:** "ROGER" or "WILCO" is not enough. The pilot must say **"HOLDING"** or **"HOLDING SHORT"** (P 12.3.4.8 ‡).
- **Cancel take-off** gets "HOLDING". **Stop immediately** gets "STOPPING". **Go around** gets "GOING AROUND" (P 12.3.4.11, 12.3.4.18).
- The controller listens to every readback and corrects errors immediately (4.5.7.5.2), with "NEGATIVE, I SAY AGAIN (correct items)" (A10 5.2.1.9.4.7).
- Information-only messages (traffic, weather, wake warnings) need **no readback**: the pilot acknowledges with the call sign, "ROGER" or a short response. **QNH and runway are always read back**, even inside an information package (UK 4.8 example).
- ROGER is never an answer to a question that needs a readback, AFFIRM or NEGATIVE (A10 5.2.1.5.8).

## 2. Procedure words and general RT (A10 5.2.1.5.8, 5.2.1.9.4; P 12.3.1)

| Controller says | Pilot reply / readback | Notes (source, variants) |
|---|---|---|
| (callsign), ACKNOWLEDGE | (callsign) | "Let me know you have received and understood." A10 |
| AFFIRM | – | "Yes". Never "affirmative". A10 |
| NEGATIVE | – | "No / permission not granted / not correct / not capable". A10 |
| (action) APPROVED | (action) approved, (callsign) | "Permission for proposed action granted", e.g. PUSHBACK APPROVED. A10 |
| BREAK | – | Separates parts of one message. A10 |
| BREAK BREAK | – | Separates messages to different aircraft when busy. A10 |
| CANCEL (clearance) | Readback of the cancellation | "Annul the previously transmitted clearance." A10 |
| CHECK (system) | normally none | e.g. CHECK ALTIMETER SETTING AND CONFIRM (level). A10; P 12.4.3.12 |
| CLEARED (…) | full readback | "Authorized to proceed under the conditions specified." A10 |
| CONFIRM (item) | AFFIRM / NEGATIVE / the item | "I request verification of…" A10 |
| CONTACT (unit) (frequency) | (unit) (frequency), (callsign) | A10; P 12.3.1.4 |
| [THAT IS] CORRECT | – | Confirms a readback. A10; P 12.3.4.10 k |
| …CORRECTION… (last correct phrase) (correct version) | readback of the corrected version | A10 5.2.1.9.4.1. Whole message: "CORRECTION, I SAY AGAIN…" |
| DISREGARD | (callsign) | "Ignore." A10 |
| HOW DO YOU READ | READ YOU (1-5) | A10 5.2.1.8 |
| I SAY AGAIN (…) | per content | "I repeat for clarity or emphasis." A10 |
| MAINTAIN (…) | readback | A10; P 12.3.2.3 |
| MONITOR (unit) (frequency) | monitoring (frequency), (callsign) | "Listen out on…". P 12.3.1.4 g/h |
| NEGATIVE, I SAY AGAIN (correct item) | corrected readback | Wrong readback. A10 5.2.1.9.4.7 |
| READ BACK | full readback | A10 |
| RECLEARED (…) [REST OF CLEARANCE UNCHANGED] | full readback | A10; P 12.3.2.1 c |
| REPORT (item) | WILCO, (callsign) | e.g. REPORT FINAL. A10; UK 4.47 |
| ROGER | – | "I have received all of your last transmission." A10 |
| SAY AGAIN [ALL BEFORE… / ALL AFTER… / (word) TO (word) / ALTIMETER / WIND] | repeats | A10 5.2.1.9.4.5-6 |
| SPEAK SLOWER | – | A10 |
| STANDBY | (callsign) or silence | "Wait and I will call you." Not an approval or denial. A10 |
| UNABLE (reason) | – | Mostly a pilot word. Controller form: UNABLE TO ISSUE… A10 |
| WILCO | – | Pilot: "I understand your message and will comply." A10 |
| WORDS TWICE | – | Communication is difficult. A10 |
| STATION CALLING (station), SAY AGAIN YOUR CALL SIGN | (station), (full callsign) | A10 5.2.1.7.3.2.4 |
| ALL STATIONS, (station) (message) | no reply unless asked | A10 5.2.1.7.3.2.2 |
| (callsign), (station), PASS YOUR MESSAGE | pilot gives details | UK 4.42 |
| CHANGE YOUR CALL SIGN TO (new) [UNTIL FURTHER ADVISED] | readback | P 12.3.1.6 a |
| REVERT TO FLIGHT PLAN CALL SIGN (callsign) | readback | P 12.3.1.6 b |

## 3. Clearance delivery, start-up, pushback, towing

| Controller says | Pilot reply / readback | Notes (source, variants) |
|---|---|---|
| (callsign) CLEARED TO (destination) VIA (route/SID) [CLIMB TO / AT] (level), SQUAWK (code) | Cleared to (dest) via (route) (level), squawk (code), (callsign) | Route clearance: full readback required. P 12.3.2.1 b, 12.3.2.2. UK Ch 11: "cleared to Kennington via A1 at FL60, squawk 5501" |
| … (SID designator) DEPARTURE … | readback | P 12.3.3.1 d; "CLEARED (designation) DEPARTURE" 12.3.3.1 f |
| (callsign), READBACK CORRECT / CORRECT | – | P 12.3.4.10 k; UK Ch 11 |
| EXPECT CLEARANCE AT (time) | (callsign) | P 12.3.2.6 |
| (route) NOT AVAILABLE DUE (reason), ALTERNATIVE[S] IS/ARE (routes), ADVISE | pilot decides | P 12.3.2.2 c |
| FOR DEPARTURE SQUAWK (code) | squawk (code), (callsign) | SSR code: readback. P 12.4.3.3 a |
| TIME (time) | (callsign) | Reply to "request time check". P 12.3.4.6 b |
| [DEPARTURE] RUNWAY (number), WIND (dir) (speed) (units), QNH (number), TEMPERATURE [MINUS] (n), [VISIBILITY / RVR (dist)] [TIME (t)] | Runway (n), QNH (n), (callsign) | Departure info when no ATIS. P 12.3.4.6 d; UK 4.8 |
| START UP APPROVED | Start up approved, (callsign) | P 12.3.4.3 c |
| START UP AT (time) | Start up at (time), (callsign) | P 12.3.4.3 d |
| EXPECT START UP AT (time) | Expect start up at (time), (callsign) | P 12.3.4.3 e |
| START UP AT OWN DISCRETION | (callsign) | P 12.3.4.3 f |
| EXPECT DEPARTURE (time), START UP AT OWN DISCRETION | readback time, (callsign) | P 12.3.4.3 g |
| PUSHBACK APPROVED | Pushback approved, (callsign) | P 12.3.4.4 b. UK: "stand 27 pushback/powerback approved". "APPROVED", not "cleared" (UK Ch 11) |
| STAND BY | (callsign) | P 12.3.4.4 c |
| PUSHBACK AT OWN DISCRETION | (callsign) | P 12.3.4.4 d |
| [NEGATIVE,] EXPECT (number) MINUTES DELAY DUE (reason) | (callsign) | P 12.3.4.4 e. UK 4.11: "negative, expect one minute delay due B747 taxiing behind" |
| TOW APPROVED VIA (routing) | readback route | Tug/aircraft combination. P 12.3.4.5 |
| NOW INFORMATION (letter), NEW QNH (number) | QNH (number), (callsign) | ATIS updated. UK 4.16 |

## 4. Taxi and ground movement

| Controller says | Pilot reply / readback | Notes (source, variants) |
|---|---|---|
| TAXI TO HOLDING POINT [(designator)] [RUNWAY (n)] [HOLD SHORT OF RUNWAY (n) / CROSS RUNWAY (n)] [TIME (t)] | Taxi holding point (x) runway (n) [hold short…], (callsign) | P 12.3.4.7 c. UK 4.12: "taxi holding point G2 runway 24 via taxiway Charlie, QNH 967 hectopascals" |
| TAXI TO HOLDING POINT (x) [RUNWAY (n)] VIA (route) [HOLD SHORT OF RUNWAY (n) / CROSS RUNWAY (n)] | full readback | P 12.3.4.7 e, 12.3.4.9 d |
| TAXI TO HOLDING POINT (x) (followed by aerodrome information) | runway, QNH and route readback | No ATIS. P 12.3.4.7 f; UK 4.12: "runway 06, QNH 1008, taxi holding point B2…" |
| TAKE (or TURN) FIRST (or SECOND) LEFT (or RIGHT) | readback | P 12.3.4.7 g |
| TAXI VIA (taxiway) | readback | P 12.3.4.7 h |
| TAXI VIA RUNWAY (n) | readback (runway item) | P 12.3.4.7 i |
| TAXI TO TERMINAL (or other location) [STAND (n)] | readback | P 12.3.4.7 j; UK: "taxi to stand 27 via taxiway Alpha" |
| TAXI STRAIGHT AHEAD | readback | P 12.3.4.7 r |
| TAXI WITH CAUTION | (callsign) / readback | P 12.3.4.7 s |
| GIVE WAY TO (description and position of other aircraft) | Giving way to (traffic), (callsign) | P 12.3.4.7 t/u. Pilot may add "TRAFFIC IN SIGHT" (v) |
| FOLLOW (description of other aircraft or vehicle) | Follow (x), (callsign) | P 12.3.4.7 x; UK "follow the Cherokee ahead" |
| TAXI INTO HOLDING BAY | readback | P 12.3.4.7 w |
| EXPEDITE TAXI [(reason)] | EXPEDITING, (callsign) | P 12.3.4.7 aa/bb |
| [CAUTION] TAXI SLOWER [(reason)] | SLOWING DOWN, (callsign) | P 12.3.4.7 cc/dd |
| HOLD (direction) OF (position / runway) | HOLDING (…), (callsign) | ‡ requires specific acknowledgement. P 12.3.4.8 a |
| HOLD POSITION | HOLDING, (callsign) | P 12.3.4.8 b |
| HOLD (distance) FROM (position) | HOLDING, (callsign) | P 12.3.4.8 c |
| HOLD SHORT OF (position / RUNWAY n) | HOLDING SHORT [runway n], (callsign) | P 12.3.4.8 d/f |
| HOLD AT (holding point) [(reason, e.g. 2 aircraft to depart before you)] | Hold at (x), (callsign) | UK 4.19 |
| CROSS RUNWAY (n) [REPORT VACATED] | Cross runway (n) [wilco], (callsign) → later "RUNWAY VACATED" | Report-vacated request is required when the tower cannot see the aircraft. P 12.3.4.9 b; UK 4.15 |
| EXPEDITE CROSSING RUNWAY (n), TRAFFIC (type) (dist) MILES FINAL | Expediting, crossing runway (n), (callsign) | P 12.3.4.9 c |
| BEHIND THE LANDING (type), [VIA (x)] CROSS RUNWAY (n) BEHIND [REPORT VACATED] | Behind the landing (type), cross runway (n) behind, (callsign) | Conditional: callsign, condition, clearance, condition repeated. P 12.2.7; UK 4.14 |
| AFTER THE (type) [COMING FROM YOUR LEFT / PASSING LEFT TO RIGHT], TAXI HOLDING POINT (x) RUNWAY (n) | After the (type) (from my left), taxi holding point (x) runway (n), (callsign) | Conditional taxi. UK 4.12/4.16 |
| BACKTRACK APPROVED / BACKTRACK RUNWAY (n) | Backtrack runway (n), (callsign) | Runway-backtrack readback required. P 12.3.4.7 o/p |
| [STOP-BAR UNSERVICEABLE,] CROSS RED STOP-BAR AT (x) | readback | Exceptional cases only. UK 4.13 |
| CAUTION JET BLAST | (callsign) | P 12.3.4.19 f |
| CAUTION SLIPSTREAM | (callsign) | P 12.3.4.19 g |
| AIR-TAXI TO (or VIA) (location) [CAUTION (dust, etc.)] | readback | Helicopters. P 12.3.4.7 l |
| CONTACT TOWER (frequency) | Tower (frequency), (callsign) | At or near the holding point. P 12.3.4.20 a pattern; UK 4.18 |

## 5. Departure (line-up, take-off, after take-off)

| Controller says | Pilot reply / readback | Notes (source, variants) |
|---|---|---|
| REPORT WHEN READY [FOR DEPARTURE] | WILCO, (callsign) → later "READY [FOR DEPARTURE]" | P 12.3.4.10 b/e |
| ARE YOU READY [FOR DEPARTURE]? | READY / NEGATIVE, (callsign) | P 12.3.4.10 c |
| ARE YOU READY FOR IMMEDIATE DEPARTURE? | AFFIRM / NEGATIVE | P 12.3.4.10 d |
| UNABLE TO ISSUE (designator) DEPARTURE (reasons) | (callsign) | P 12.3.4.10 a |
| [RUNWAY (n)] LINE UP [AND WAIT] | Line up [and wait] runway (n), (callsign) | Runway entry: readback. P 12.3.4.10 f. "LINE UP RUNWAY (n)" when parallel runways could be confused (g) |
| LINE UP. BE READY FOR IMMEDIATE DEPARTURE | Lining up, ready immediate, (callsign) | P 12.3.4.10 h |
| VIA (intersection) LINE UP [AND WAIT] RUNWAY (n) | Via (x) line up runway (n), (callsign) | Intersection departure. UK 4.23/4.25 |
| LINE UP AND WAIT RUNWAY (n), ONE AIRCRAFT TO DEPART BEFORE YOU [FROM (x)] | Line up and wait runway (n), number two for departure, (callsign) | UK 4.25 |
| BEHIND (type) ON SHORT FINAL, LINE UP [RUNWAY (n)] BEHIND | Behind (type) on short final, lining up [runway n] behind, (callsign) | Conditional. Only if both see the traffic, and it must be the first to pass. P 12.2.7 (example "SAS 941, BEHIND DC9 ON SHORT FINAL, LINE UP BEHIND"), 12.3.4.10 i/j |
| BEHIND THE DEPARTING (type), LINE UP RUNWAY (n) BEHIND | Behind the departing (type), line up runway (n) behind, (callsign) | UK 4.33 |
| ADVISE ABLE TO DEPART FROM RUNWAY (n) INTERSECTION (x) | AFFIRM / NEGATIVE | UK 4.21 |
| TORA RUNWAY (n) FROM INTERSECTION (x) (dist) METRES | (callsign) | UK 4.24 ("TOR-AH") |
| RUNWAY (n) CLEARED FOR TAKE-OFF [REPORT AIRBORNE] | Runway (n) cleared for take-off [wilco], (callsign) | P 12.3.4.11 a. Must be a separate message (UK 4.29). Wind is added when changed (UK 4.27) |
| [WIND (dir) (spd)] RUNWAY (n) CLEARED FOR TAKE-OFF | Runway (n) cleared for take-off, (callsign) | Common order: wind first, clearance last |
| (traffic information) RUNWAY (n) CLEARED FOR TAKE-OFF | readback | Reduced runway separation. P 12.3.4.11 b |
| RUNWAY (n) CLEARED FOR IMMEDIATE TAKE-OFF | Runway (n) cleared for immediate take-off, (callsign) | Enter and roll without stopping. UK 4.30 (not in Doc 4444) |
| [RUNWAY (n)] TAKE OFF IMMEDIATELY OR VACATE RUNWAY [(instructions)] | "Taking off, runway (n), (callsign)" or "Vacating" | P 12.3.4.11 c; UK 4.39 |
| TAKE OFF IMMEDIATELY OR HOLD SHORT OF RUNWAY | Taking off / HOLDING SHORT, (callsign) | P 12.3.4.11 d |
| HOLD POSITION, CANCEL TAKE-OFF, I SAY AGAIN CANCEL TAKE-OFF (reasons) [ACKNOWLEDGE] | HOLDING, (callsign) | Before the roll. P 12.3.4.11 e/f; UK 4.40 |
| STOP IMMEDIATELY [(callsign) STOP IMMEDIATELY] [ACKNOWLEDGE] | STOPPING, (callsign) | Roll already started. P 12.3.4.11 g/h |
| (callsign) [STOPPING] → ROGER / (instructions) | – | Pilot-initiated rejected take-off. UK 4.41 |
| AFTER DEPARTURE TURN RIGHT (or LEFT) HEADING (three digits) [CLIMB TO (level)] | After departure right heading (xxx), (level), (callsign) | Heading and level: readback. P 12.3.3.1 a, 12.3.4.11 k; UK 4.37 |
| AFTER DEPARTURE CONTINUE RUNWAY HEADING (instructions) | readback | P 12.3.4.12 g |
| AFTER DEPARTURE TRACK EXTENDED CENTRE LINE | readback | P 12.3.4.12 h; UK 4.37 |
| AFTER DEPARTURE CLIMB STRAIGHT AHEAD [TO (level)] | readback | P 12.3.4.12 i |
| AFTER PASSING (level) (instructions) | readback | P 12.3.4.12 f |
| AFTER DEPARTURE RIGHT-HAND CIRCUIT | After departure right-hand circuit, (callsign) | VFR. UK 4.37 |
| RIGHT (or LEFT) TURN APPROVED | readback | Reply to "request right turn". P 12.3.4.12 b |
| WILL ADVISE LATER FOR RIGHT (or LEFT) TURN | (callsign) | P 12.3.4.12 c |
| HOLD POSITION, (revised / after-departure instructions) | HOLDING, (readback), (callsign) | Changes given to an aircraft on the runway are prefixed "hold position". UK 4.38 |
| HOLD POSITION, (n) MINUTES DELAY DUE TO WAKE TURBULENCE | HOLDING, (callsign) | UK 9.3 |
| REPORT AIRBORNE | WILCO → "(callsign) AIRBORNE" | P 12.3.4.12 d |
| AIRBORNE (time) | (callsign) | P 12.3.4.12 e |
| CONTACT (departure/radar) (frequency) [NOW] | (unit) (frequency), (callsign) | P 12.3.1.4 a; UK 4.32 |
| WHEN AIRBORNE CONTACT (unit) (frequency) | readback | P 12.3.1.4 b pattern ("AT/WHEN…CONTACT") |

## 6. Arrival, circuit and landing

| Controller says | Pilot reply / readback | Notes (source, variants) |
|---|---|---|
| JOIN [(direction)] (position in circuit) RUNWAY (n) [SURFACE] WIND (dir) (spd) [TEMPERATURE (n)] QNH (or QFE) (n) [TRAFFIC (detail)] | Join (…) runway (n), QNH (n), (callsign) | P 12.3.4.13 b; UK 4.42: "join right-hand downwind runway 27 height 1000 feet QFE 1006" |
| JOIN (position in circuit) [RUNWAY (n)] QNH (n) [TRAFFIC (detail)] | readback | Pilot has the ATIS. P 12.3.4.13 e |
| JOIN OVERHEAD RUNWAY (n) HEIGHT (n) FEET QFE (n), REPORT AERODROME IN SIGHT | readback, WILCO | UK 4.43 |
| MAKE STRAIGHT-IN APPROACH RUNWAY (n) WIND (…) QNH (n) [REPORT FINAL] | Straight-in runway (n), QNH (n), wilco, (callsign) | P 12.3.4.13 c; UK 4.44 |
| NUMBER (n), FOLLOW (type and position) | Number (n), follow (type), [traffic in sight], (callsign) | P 12.3.4.14 b; UK 4.48 |
| YOU ARE NUMBER (n), NUMBER (n-1) IS A (type) (position) | Roger, (callsign) | UK 4.45 |
| REPORT DOWNWIND / BASE / FINAL / LONG FINAL / OVERHEAD | WILCO, (callsign) | P 12.3.4.15 c; UK 4.47. Long final = turn-on > 4 NM, or straight-in at 8 NM |
| MAKE SHORT APPROACH | readback | P 12.3.4.15 a |
| MAKE LONG APPROACH / EXTEND DOWNWIND | Extend downwind, (callsign) | P 12.3.4.15 b |
| CONTINUE APPROACH [PREPARE FOR POSSIBLE GO AROUND] [WIND (…)] | Continue approach, (callsign) | Not a landing clearance. P 12.3.4.15 d; UK 4.54-55 |
| CONTINUE APPROACH, CANCEL LANDING CLEARANCE (reason) ACKNOWLEDGE | Landing clearance cancelled, continuing approach, (callsign) | UK 4.52 |
| RUNWAY (n) CLEARED TO LAND [WIND (dir) (spd)] | Runway (n) cleared to land, (callsign) | P 12.3.4.16 a; UK 4.51. Pilot does not read back the wind |
| (traffic information) RUNWAY (n) CLEARED TO LAND | readback | Reduced runway separation, e.g. "B737 vacating". P 12.3.4.16 b |
| RUNWAY (n) LAND AFTER THE (type) [WIND (…)] | Runway (n) land after the (type), (callsign) | **UK only** (4.56): daylight, preceding aircraft in sight. Not in Doc 4444 |
| [RUNWAY (n)] CLEARED TOUCH AND GO | Runway (n) cleared touch and go, (callsign) | P 12.3.4.16 c; UK 4.49 |
| MAKE FULL STOP [RUNWAY (n) CLEARED TO LAND] | readback | P 12.3.4.16 d; UK "unable to approve due traffic, make full stop landing" |
| CLEARED LOW APPROACH [RUNWAY (n)] [NOT BELOW (alt/height)] [(go-around instructions)] | readback incl. limit | P 12.3.4.16 f; UK 4.62: "runway 05, not below altitude (n) feet, vehicle on runway, cleared low approach" |
| [RUNWAY (n)] CLEARED LOW PASS | readback | P 12.3.4.16 h |
| CIRCLE THE AERODROME | readback | P 12.3.4.17 a |
| ORBIT RIGHT (or LEFT) [FROM PRESENT POSITION] [(reason: FOR SPACING)] | Orbit right, (callsign) | P 12.3.4.17 b; UK 4.48 |
| MAKE ANOTHER CIRCUIT | readback | P 12.3.4.17 c |
| GO AROUND [I SAY AGAIN GO AROUND] [ACKNOWLEDGE] | GOING AROUND, (callsign) | P 12.3.4.18; UK 4.64. Keep the transmission short |
| GO AROUND, (reason); (missed-approach instructions e.g. CLIMB TO (alt), TURN …) | Going around, (readback level/heading), (callsign) | Level and heading must be read back. P 4.5.7.5 |
| (pilot) "GOING AROUND" → ROGER [(instructions)] | – | Pilot-initiated. UK 4.66 |
| LANDING GEAR APPEARS DOWN / (RIGHT/LEFT/NOSE) WHEEL APPEARS UP / DOES NOT APPEAR DOWN / WHEELS APPEAR UP | (callsign) | P 12.3.4.19 a-d |
| VACATE RUNWAY / VACATE LEFT (or RIGHT) | Vacate left, (callsign) | P 12.3.4.7 y; UK 4.68 |
| TAKE (or TURN) FIRST (SECOND, CONVENIENT) LEFT (RIGHT) AND CONTACT GROUND (frequency) | readback | P 12.3.4.20 e |
| EXPEDITE VACATING [(reason)] | EXPEDITING, (callsign) | P 12.3.4.20 c |
| WHEN VACATED CONTACT GROUND (frequency) | When vacated Ground (freq), (callsign) | P 12.3.4.20 b; UK 4.68 |
| CONTACT GROUND (frequency) | Ground (frequency), (callsign) | P 12.3.4.20 a |
| TAXI TO THE END, REPORT RUNWAY VACATED | Taxi to the end, wilco, (callsign) → "RUNWAY VACATED" | UK 4.68. "Vacated" = whole aircraft past the holding position (P 12.3.4.9 note) |
| YOUR STAND (or GATE) (designation) | (callsign) | P 12.3.4.20 d |

## 7. Information and advisory phrases

| Controller says | Pilot reply / readback | Notes (source, variants) |
|---|---|---|
| [SURFACE] WIND (dir) DEGREES (spd) KNOTS | none, or "(callsign)" | P 12.3.1.8 a. Mean direction and speed plus significant variations. Often shortened to "wind 270 7" (UK) |
| WIND (dir) DEGREES (spd) KNOTS GUSTING (spd) KNOTS | none | A10 5.2.1.4.1.1 example: "wind one six zero degrees one eight knots gusting three zero knots" |
| WIND CALM / SURFACE WIND CALM | none | UK 4.49/4.56. FAA: 00000KT spoken "wind calm" |
| WIND VARIABLE (spd) KNOTS | none | VRB. FAA form "wind variable at four". Not quoted in ICAO texts checked |
| WIND (dir) (spd) VARYING BETWEEN (dir) AND (dir) | none | Significant variation (P 12.3.1.8 note). FAA: "VARIABLE BETWEEN 260 AND 320". Wording varies by State |
| INSTANT [SURFACE] WIND (dir) (spd) | none | UK 4.28/4.53: not the 2-minute mean |
| (pilot "request wind check") → WIND (dir) (spd) | none | "Wind check": Common, not in ICAO texts |
| WIND AT (level) (dir) DEGREES (spd) KNOTS | none | P 12.3.1.8 b |
| VISIBILITY (distance) (units) [direction] | none / (callsign) | P 12.3.1.8 c |
| RVR [RUNWAY (n)] (distance) METRES | (callsign) | P 12.3.1.8 d; UK 4.199 |
| RVR [RUNWAY (n)] (TDZ) (MID) (END) METRES | (callsign) | Three values in TDZ, mid, stop-end order. P 12.3.1.8 f; UK "650 600 600 metres" |
| RVR RUNWAY (n) TOUCHDOWN NOT AVAILABLE, MID-POINT (x), STOP END (y) METRES | (callsign) | P 12.3.1.8 g; UK 4.205 |
| RVR RUNWAY (n) NOT AVAILABLE (or NOT REPORTED) | (callsign) | P 12.3.1.8 e |
| RVR [IS] GREATER THAN (n) / LESS THAN (n) METRES | (callsign) | UK 4.201-202 |
| PRESENT WEATHER (details) e.g. LIGHT RAIN / FOG / THUNDERSTORM OVERHEAD | (callsign) | P 12.3.1.8 h |
| CLOUD (amount) [(type)] (height) FEET (or SKY CLEAR / NO SIGNIFICANT CLOUD) | (callsign) | P 12.3.1.8 i; UK "scattered cumulonimbus at one thousand feet", "2 oktas 2500 feet" |
| CAVOK ("CAV-O-KAY") | (callsign) | P 12.3.1.8 j |
| TEMPERATURE [MINUS] (n) [DEWPOINT [MINUS] (n)] | (callsign) | P 12.3.1.8 k |
| QNH (number) [HECTOPASCALS] | QNH (number), (callsign) | **Readback required.** P 12.3.1.8 l. UK: "hectopascals" added below 1000 |
| QFE (number) [HECTOPASCALS] | QFE (number), (callsign) | Readback. P 12.3.1.8 m |
| (time) WEATHER: SURFACE WIND…, VISIBILITY…, (weather), (cloud), TEMPERATURE…, DEWPOINT…, QNH… | QNH (n), (callsign) | UK 4.196 |
| INFORMATION (letter) [IS] NOW CURRENT, [NEW] QNH (n) | QNH (n), [information (letter)], (callsign) | UK 4.16. Pilots report the ATIS letter in the first call (P 12.3.4.3 b, 12.3.4.13 d) |
| [(location)] RUNWAY (n) SURFACE CONDITION CODE (3 digits) [ISSUED AT (time)] (DRY / WET / STANDING WATER / SLUSH / ICE / COMPACTED SNOW / FROST…) [DEPTH (n) MILLIMETRES] [COVERAGE (n) PER CENT] [ESTIMATED SURFACE FRICTION GOOD/MEDIUM/POOR] | (callsign) | GRF format, by runway thirds. P 12.3.1.11 a |
| RUNWAY SURFACE CONDITION RUNWAY (n) NOT CURRENT | (callsign) | P 12.3.1.11 b |
| LANDING SURFACE (condition) | (callsign) | P 12.3.1.11 c |
| BRAKING ACTION REPORTED BY (type) AT (time) GOOD / GOOD TO MEDIUM / MEDIUM / MEDIUM TO POOR / POOR | (callsign) | P 12.3.1.11 g |
| TAXIWAY (x) WET / SNOW REMOVED / CHEMICALLY TREATED / POOR | (callsign) | P 12.3.1.11 h, a14 |
| CAUTION CONSTRUCTION WORK (location) | (callsign) | P 12.3.1.11 d; UK 4.69 |
| CAUTION WORK IN PROGRESS (or OBSTRUCTION) (position, advice) | (callsign) | P 12.3.1.11 f; UK "caution work in progress ahead north side of taxiway Alpha" |
| CAUTION (reason) RIGHT (or LEFT, or BOTH SIDES) OF RUNWAY (n) | (callsign) | P 12.3.1.11 e |
| CAUTION LARGE FLOCK OF BIRDS (position) | (callsign) | Bird activity. UK 4.69 |
| CAUTION (aid) UNSERVICEABLE e.g. PAPIS RUNWAY (n) / CENTRE LINE TAXIWAY LIGHTING | (callsign) | Essential aerodrome info. UK 4.69 |
| MESSAGE FROM THE AERODROME OPERATOR, RESCUE AND FIREFIGHTING REDUCED TO CATEGORY (n) | (callsign) | UK 4.69 |
| TOWER OBSERVES (weather) | (callsign) | P 12.3.1.11 i |
| PILOT REPORTS (weather) | (callsign) | P 12.3.1.11 j |
| (type) REPORTED (MODERATE/SEVERE) ICING (or TURBULENCE) [IN CLOUD] (area) (time) | (callsign) | P 12.3.1.8 n |
| AT (time) A DEPARTING/ARRIVING (type) REPORTED WINDSHEAR AT (altitude), AIRSPEED LOSS/GAIN (n) KNOTS, STRONG LEFT/RIGHT DRIFT | (callsign) / roger | UK Table 1 & 9.11 (critical information, UK 2.75). Doc 4444 requires the information but gives no phrase (7.4.1.2.2) |
| CAUTION WAKE TURBULENCE [FROM ARRIVING (or DEPARTING) (type)] [(info)] | (callsign) | P 12.3.4.19 e |
| CAUTION WAKE TURBULENCE, THE RECOMMENDED DISTANCE IS (n) MILES | (callsign) | VFR or visual arrivals. UK 9.2 |
| TRAFFIC (information) e.g. TRAFFIC IS A (type) (position) | TRAFFIC IN SIGHT / LOOKING OUT / NEGATIVE CONTACT, (callsign) | P 12.3.1.7 a, c-e; UK 4.45 |
| NO REPORTED TRAFFIC | (callsign) | P 12.3.1.7 b |
| TRAFFIC (n) O'CLOCK (dist) MILES (direction) (type) (level) | as above | Clock: TEN/ELEVEN/TWELVE O'CLOCK (A10 5.2.1.4.1.6). P 12.4.1.8 |
| EXPECT (n) MINUTES DELAY DUE (reason) | (callsign) | P 12.3.4.4 e |
| EXPECT DEPARTURE (time) | (callsign) | P 12.3.4.3 g |
| NO DELAY EXPECTED / DELAY NOT DETERMINED (reasons) | (callsign) | P 12.3.3.4 a/d |
| EXPECTED APPROACH TIME (time) / REVISED EXPECTED APPROACH TIME (time) | readback time | P 12.3.3.4 b/c |
| RUNWAY IN USE (n) / RUNWAY CHANGED TO (n) [DUE (reason)] | Runway (n), (callsign) | Runway in use **must be read back** (P 4.5.7.5.1 c). The wording is plain language (Common); no fixed ICAO phrase |
| LOW VISIBILITY PROCEDURES IN FORCE | (callsign) | Critical info (UK 2.75). Wording: Common |
| RUNWAY (n) TRANSITION LEVEL (FL n) | Transition level (n), (callsign) | Readback required (P 4.5.7.5.1 c) |
| ROGER [NO DELAY EXPECTED / EXPECT (delay)] | – | Reply to a "MINIMUM FUEL" call. P 12.3.1.3 |

## 8. SSR, frequency, level, heading and speed (as used by tower and ground)

| Controller says | Pilot reply / readback | Notes (source, variants) |
|---|---|---|
| SQUAWK (code) | Squawk (code), (callsign) | Readback required. P 12.4.3.3 b |
| RESET SQUAWK [(mode)] (code) | RESETTING (mode) (code) | P 12.4.3.4 |
| CONFIRM SQUAWK (code) | SQUAWKING (code) | P 12.4.3.6 |
| SQUAWK [(code)] [AND] IDENT | readback | P 12.4.3.7 a |
| SQUAWK STANDBY / SQUAWK NORMAL / SQUAWK LOW | readback | P 12.4.3.7-8 |
| SQUAWK CHARLIE / STOP SQUAWK CHARLIE WRONG INDICATION | readback | P 12.4.3.11/13 |
| SQUAWK MAYDAY [CODE SEVEN-SEVEN-ZERO-ZERO] | readback | P 12.4.3.9 |
| CHECK ALTIMETER SETTING AND CONFIRM (level) | (level), QNH (n), (callsign) | P 12.4.3.12 |
| AT (or OVER) (time/place) [WHEN PASSING/LEAVING/REACHING (level)] CONTACT (unit) (freq) | readback | P 12.3.1.4 b |
| STAND BY FOR (unit) (frequency) | readback | P 12.3.1.4 d |
| MONITOR (unit) (frequency) | MONITORING (frequency) | P 12.3.1.4 g/h |
| FREQUENCY CHANGE APPROVED | (callsign) | P 12.3.1.4 f |
| WHEN READY CONTACT (unit) (freq) / REMAIN THIS FREQUENCY | readback | P 12.3.1.4 i/j |
| CLIMB (or DESCEND) TO (level) [REPORT REACHING (level)] | Climb (level), (callsign) | Level: readback. P 12.3.1.2 a |
| STOP CLIMB AT (level) / EXPEDITE CLIMB [UNTIL PASSING (level)] | readback | P 12.3.1.2 d, f |
| CLIMB VIA SID TO (level) | readback | P 12.3.1.2 z |
| TURN LEFT (or RIGHT) HEADING (three digits) [reason] / FLY HEADING (xxx) / CONTINUE PRESENT HEADING | Left heading (xxx), (callsign) | Heading: readback. P 12.4.1.3. Reasons: DUE TRAFFIC / FOR SPACING / FOR DELAY (P 12.4.1.5 note). UK: "for wake turbulence separation turn left heading 270" |
| MAINTAIN (n) KNOTS [OR GREATER/LESS] / REDUCE (INCREASE) SPEED TO (n) KNOTS / NO SPEED RESTRICTIONS | readback | Speed: readback. P 12.4.1.6 |

## Number and call-sign conventions (A10 5.2.1.4, 5.2.1.7; P 4.5.7.5 note)

- **Digits:** ZE-RO, WUN, TOO, TREE, FOW-er, FIFE, SIX, SEV-en, AIT, NIN-er, DAY-SEE-MAL, HUN-dred, TOU-SAND. Text form: zero one two three four five six seven eight nine (niner), decimal, hundred, thousand.
- **Digit by digit:** call-sign numbers, headings, runways, wind direction and speed. "heading zero eight zero"; "runway two seven"; "wind two zero zero degrees seven zero knots"; "…gusting three zero knots". Runway suffixes are LEFT, RIGHT and CENTRE ("runway zero nine left").
- **Flight levels:** digit by digit, except whole hundreds. FL180 = "flight level one eight zero"; FL200 = "flight level two hundred". A level referenced to 1013.2 hPa is always prefixed "FLIGHT LEVEL". A QNH/QFE level ends in "FEET" or "METRES".
- **Altitude, cloud height, visibility, RVR:** whole hundreds and thousands use HUNDRED and THOUSAND. 800 = "eight hundred"; 3 400 = "three thousand four hundred"; 12 000 = "one two thousand"; cloud 2 200 = "two thousand two hundred"; "visibility seven hundred"; "RVR one thousand seven hundred".
- **Altimeter:** digit by digit, except 1000 hPa = "QNH one thousand". 1009 = "QNH one zero zero nine"; 993 = "QNH nine nine three". UK adds "hectopascals" below 1000.
- **SSR codes:** digit by digit, except whole thousands. 2400 = "squawk two four zero zero"; 1000 = "squawk one thousand"; 7700 = "seven seven zero zero".
- **Frequencies:** all six digits with DECIMAL, but when digits 5 and 6 are both zero, only the first four are used. 118.000 = "one one eight decimal zero"; 118.100 = "one one eight decimal one"; 118.025 = "one one eight decimal zero two five". In 25 kHz airspace only five digits are used: 118.025 = "…decimal zero two".
- **Time:** minutes only, digit by digit, unless the hour is needed. 0920 = "two zero" or "zero nine two zero". UK: "start up at time three five".
- **Clock bearings:** "ten / eleven / twelve o'clock".
- **Temperature:** "temperature minus two, dewpoint minus three".
- **Call signs (A10 5.2.1.7.2):**
  - Type a) is the registration, spelled phonetically: G-ABCD = "golf alfa bravo charlie delta", abbreviated "G-CD".
  - Type b) is the operator designator plus the last four characters of the registration.
  - Type c) is the telephony designator plus the flight number: CCA238 = "Air China two three eight"; OAL242 = "Olympic two four two".
  - **Type c has no abbreviated form.**
  - Abbreviate only after the ATC unit has done so first.
  - When issuing clearances or reading them back, always include the call sign.
  - SUPER/HEAVY is added on the first call to tower (P 7.3).
- **Group form:** ICAO examples speak flight-number digits singly ("two three eight"). The FAA allows group form for US air carriers ("United two thirty-eight"), or separate digits if the pilot uses them. UK CAP 413 writes numbers as figures ("BIGJET 347"). **A simulator should accept both forms.**

## Vocabulary (single words in the phrases above)

Saved to `tools/words-icao.txt`, one lowercase word per line (390 words, including the phonetic alphabet and number words; hyphenated and alternate spellings kept: niner, centre/center, take-off/takeoff).
