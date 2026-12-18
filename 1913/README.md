# 1913: Kamerlingh Onnes, liquid helium and superconductivity

Five devices. The page order is `mercury` (the default: the resistance that vanishes), then `liquefier`, `coil`, `ring`, `pendulum`.
From the film: `mercury` is C18 and C20–C22 (with C16, C28), `liquefier` C09–C14 (with C01, C02, C13, C39), `coil` C27–C29 (with C36),
`ring` C30 and C33 (with C31, C32, C41), `pendulum` C04. All numbers are in `physics.json`; `verify_lab.py` recomputes every derived
value from it and fails on a mismatch (see Checks).

Status words used below and in `physics.json`:
**checked** = read on the page image of the printed source in the film's or the post's source check (`PAGE` in `physics.json`);
**text layer** = read in the OCR text or an official web text, the page image not read (`TEXT`);
**modern value** = today's constant or a modern laboratory measurement;
**INFERRED** = worked back from other printed numbers, not printed itself;
**UNVERIFIED** = not traced to a checked document;
**drawn** = a picture, not a number.

Ratios: every substance here is pure, so no share of a mixture appears. A resistance ratio is one specimen's resistance against its own
value at 0 °C. Liquid helium's 0.15 is its density against water (by mass, for equal volumes).

"Proc." below is *Proceedings of the Royal Netherlands Academy of Arts and Sciences* (KNAW).

## Device `mercury`: a metal in liquid helium (`index.html?d=mercury`)

A U of metal in a flask of liquid helium, four leads to a meter, and a chart of resistance against temperature. The reader picks the
metal and sets the temperature of the bath.

Controls: metal (mercury 1911, tin 1912, lead 1912); temperature 1.15–8 K.
Readouts: the resistance (there, falling very fast, gone); its ratio to the value at 0 °C as printed; where it vanishes, then and
today; the helium bath at this temperature.

Model: none. The page shows what the papers printed at that temperature. Where they print no number, the page shows none.

| on the page | kind | value and source |
|---|---|---|
| 0.0013 at 4.3 K; below 0.0001 at 3 K (against solid mercury extrapolated to 0 °C) | **checked** | Comm. 120b, Proc. 13 (1911) p. 1275 |
| below 3 × 10⁻⁶ Ω at 3 K, "one ten-millionth" | **checked** | Comm. 122b, Proc. 14 (1911) p. 114 |
| 39.7 Ω at 0 °C (solid, extrapolated) | **checked** | same paper |
| gradual from 4.29 to 4.21 K, very fast from 4.21 to 4.19 K | **checked** | Comm. 124c, Proc. 14 (1911) p. 821 |
| below 7.6 × 10⁻⁸ | computed | 3 × 10⁻⁶ / 39.7 |
| tin 3.806 K, and 3.78 K in another run | **checked** | Proc. 16 (1913) pp. 675, 674 |
| lead already superconducting in boiling helium; about 6 K estimated | **checked** | Proc. 16 p. 675; Nobel lecture p. 333 |
| lead still superconducting at 4.29 K | **checked** | Proc. 16 p. 675 |
| no bath between 4.3 and 14 K | **checked** | Proc. 16 p. 675 |
| the bath reaches down to 1.15 K (the lecture calls it an estimate) | **checked** | presentation speech (Swedish and German texts); Nobel lecture p. 327 |
| today: mercury 4.15 K | **modern value** | Webb, Marsiglio, Hirsch, *Physica C* 514 (2015) 17–27, table III |
| today: tin 3.72 K, lead 7.20 K | **modern value, checked** | B. W. Roberts, *J. Phys. Chem. Ref. Data* 5 (1976) 581, table 1(a), p. 588 |
| U-tube, leads, meter, needle, the shape of the curve between printed points | **drawn** | |

The lecture (p. 333) says the resistance falls "from 1/500 ... to a millionth part". That 1/500 is larger than the 0.0013 printed for the
warmer 4.3 K, so it cannot be the same ratio. The page does not use it.

## Device `liquefier`: the helium liquefier of 1908 (`index.html?d=liquefier`)

Three nested glass vessels cut open: liquid air outside, liquid hydrogen inside it, the helium coil with its expansion cock in the
middle. A temperature scale on the right marks the helium before and after the hole.

Controls: what cools the helium first (nothing, liquid air, liquid air then liquid hydrogen); pressure before the cock 1.5–100 atm.
Readouts: temperature reaching the cock; temperature after one pass; the temperature below which expanding cools; after how many passes
liquid appears; boiling point and density, 1908 and today.

Model: **computed**. Van der Waals gas at low density, H = C_p T + (b − 2a/RT) p kept through the hole, 1 atm behind it; a and b from
helium's critical point today. It cools below 27/4 × 5.2 K = 35 K and warms above. The exchanger is taken as perfect: the gas reaches the
hole next time as cold as it left it this time. At 15 K and tens of atmospheres the model is outside its range: cooling against warming is
the point, the degrees are an order of magnitude.

| on the page | kind | value and source |
|---|---|---|
| liquid air brings the helium to −190 °C | **checked** | Comm. 108, Proc. 11 (1908) p. 176 |
| liquid hydrogen under 6 cm (of mercury, not printed) brings it to 15 K | **checked** | same, pp. 175, 177 |
| 80 to 100 atm before the cock | **checked** | same, p. 180 |
| boiling point "perhaps ... 4.5 K", density 0.15 | **checked** | same, p. 184 |
| 7.30 p.m., 60 cm³ left; a few cm³ at 9.40 | **checked** | same, pp. 181, 182 |
| today: 4.22 K, 0.125 g/mL | **modern value** | NIST Chemistry WebBook |
| critical point 5.2 K, 2.274 bar | **modern value** | NIST Chemistry WebBook |
| room temperature 290 K | chosen | the figure Comm. 140c uses for ordinary temperature |
| vessels, coil, cock, level, dots of gas | **drawn** | not to scale |

## Device `coil`: the lead coil and its wall (`index.html?d=coil`)

The lead coil of 1914 in liquid helium between the poles of a magnet. Above a certain field the resistance comes back.

Controls: current 0–1 A; field of the magnet 0–1500 gauss; helium boiling (about 4.2 K) or pumped to 1.8 K.
Readouts: superconducting or not; heat in the coil; the heat if it still had its room-temperature resistance; the current's own field at
the centre; the current this coil would need for 100,000 gauss.

Model: **computed**. Field at the centre from the printed dimensions (thick solenoid): 602 gauss per ampere. Heat = current² × 734 Ω at
room temperature, 0 below the threshold. The threshold is taken on the applied field only, as the papers state it.

| on the page | kind | value and source |
|---|---|---|
| 1000 turns of 1/70 mm² lead on an 8 mm tube, layer 1.1 × 1.1 cm, 734 Ω, 10 mH | **checked** | Comm. 140b, Proc. 17 (1914) p. 13 |
| 0.5 to 0.6 A | **checked** | same, p. 17 |
| threshold 600 gauss for lead at helium's boiling point | **checked** | Nobel lecture p. 334, footnote |
| threshold about 1000 gauss for this coil at 1.8 K | **checked** | Comm. 140b, p. 13 |
| 100,000 gauss from a 25 cm lead coil | **checked** | Proc. 16 (1913) pp. 685–686, footnote |
| the Earth's field 0.5 gauss | **modern value** | NOAA NCEI, MagLab |
| resistance in helium above the threshold | not shown | not printed |
| coil size, field lines, current dots, heat | **drawn** | the coil tens of times larger than it was |

## Device `ring`: a current with no battery (`index.html?d=ring`)

A closed lead circuit with the source taken away, a compass beside it, and the current against time.

Controls: waiting time 1 µs – 3.7 days; the 1914 coil (0.4 A) or the 1914 ring (320 A); room temperature or liquid helium.
Readouts: the current now; the time to fall to 1/e; the resistance; room resistance over the one in helium; what was seen.

Model: **computed**. I = I₀ e^(−t/τ), τ = L/R. In helium R is the largest value the observation allows, so τ and the current are "at least".

| on the page | kind | value and source |
|---|---|---|
| coil: 734 Ω, 10 mH, about 1/70000 s at room temperature | **checked** | Comm. 140b, Proc. 17 (1914) p. 13 |
| coil at 1.7 K: 0.4 A, no change in 2½ h; 0.36 A after a refill, no change in 1½ h; "probable" under 4 % in 3 h | **checked** | Comm. 140c, Proc. 17 pp. 278–279 |
| ring: inner radius 1.2 cm, 0.3 × 0.35 cm; 320 A constant to 1 % for half an hour | **checked** | Comm. 141b, Proc. 17 p. 519 |
| coil in helium: τ over 73.5 h, R below 3.8 × 10⁻⁸ Ω | computed | 3 h / −ln 0.96 |
| ring in helium: τ over 49.7 h, R below 2.2 × 10⁻¹³ Ω | computed | 0.5 h / −ln 0.99 |
| ring: 39 nH | computed | rectangular-section ring formula (Rosa and Grover, *Bull. Bureau of Standards* 8 (1912) pp. 135–136, **checked**), also checked against the round-wire formula |
| lead's resistivity 1.76 × 10⁻⁷ Ω·m, so the ring has 1.4 mΩ at room temperature | **INFERRED** | from the coil's own printed numbers |
| ring, coil, compass angle, dots | **drawn** | |

The 10 % step at the helium refill is counted by the paper as a disturbance, not as decay. The page does not draw it.

## Device `pendulum`: the swing that turns (`index.html?d=pendulum`)

A long pendulum over a floor disc. The gold line is the direction of the swing now, the dim one its direction at the start.

Controls: latitude −90…90°; time since the start 0–24 h; length of the wire 1.2–70 m (1.2 m was his).
Readouts: how far the swing has turned and which way; turn per hour; time for a full turn; the time of one swing; the turn in one swing;
what he measured in 1879.

Model: **computed**. The swing turns by 15.04° × sin(latitude) per hour, clockwise seen from above in the north; one swing takes
2π√(length/g) (small swings).

| on the page | kind | value and source |
|---|---|---|
| the thesis title, 10 July 1879, Groningen | **checked** | Nieuwe Groninger Courant, 11 July 1879, p. 1 |
| the Earth turns once against the stars in 86,164 s | **modern value** | sidereal day 86164.0905 s, IERS Earth Orientation Center (web text) |
| the thesis's pendulum: 1.2 m, a 15 kg lead ball, a case pumped to 0.1 atm; measured 12.04° per hour, theory 12.03° | **secondary source** | D. van Delft, *Heike Kamerlingh Onnes. Een biografie* (2005), pp. 107, 115; the thesis itself was not seen; "per hour" is not printed there |
| g = 9.80665 m/s² | definition | standard gravity |
| Groningen 53.22° N: 12.05° per hour, a full turn in 29.9 h | computed | latitude: geographic reference data (web text); no official Dutch source found |
| the size and pace of the swing, the speed at which the direction turns across | **drawn** | the real turn is too slow to see |

The thesis did use Foucault's pendulum. The device shows the same law; it is not drawn after his instrument.

## Not made

- C24–C26 (a battery circuit that heats, a coil that is a magnet, a coil that keeps its current going): concept pictures. Their physics is
  in `coil` (heat, field) and `ring` (a coil's current fading with L/R).
- C07, C08 (monazite sand, frozen impurities in hydrogen): no quantity for the reader to change.
- C15 (the balance): only compares two densities; both are read out in `liquefier`.
- C17 (what resistance is, seen from inside a wire): a picture of electrons, not an apparatus.

## Checks

`python verify_lab.py` reads `physics.json`, recomputes every derived value and ends with `RESULT ALL PASS (0 failures)`. Its controls
(lines starting `CTRL ok`) are deliberately wrong inputs that must be rejected: helium without its repulsion, hydrogen's critical point in
place of helium's, misread digits from the OCR, a tube diameter taken as a radius, a solar day in place of a sidereal one. No source used
here prints a list with its own mean or count, so there is no delete-one-value control this year.
