# 1912: Dalén, automatic regulators for lighthouse and buoy gas accumulators

Five devices. The page order is `valve` (the default: the sun valve, the prize's own regulator), then `cylinder`, `flasher`, `rods`,
`rail`. From the film: `valve` is C03 (with C16, C17, C24, C25), `cylinder` C10 and C22, `flasher` C05 (with C04, C19), `rods` C11
(with C14, C15), `rail` C12. All numbers are in `physics.json`; `verify_lab.py` recomputes every derived value from it and fails on a mismatch (see Checks).

Status words used below and in `physics.json`:
**checked** = read on the page image of the printed source in the film's or the post's source check;
**checked (web text)** = read in the official web text (the presentation speech in English on nobelprize.org), not on a page image;
**modern value** = today's constant or a modern laboratory measurement;
**ASSUMED** = a value no source gives, chosen for the lab and said so on the page (or left to the reader as a slider);
**INFERRED** = read off a drawing or worked back from other numbers, not printed;
**UNVERIFIED** = not traced to a checked document;
**drawn** = a picture, not a number.

Fractions: every share in this lab says what it is a share of. The acetone share is **by volume** (acetone's volume over the
cylinder's inside volume); amounts of acetylene are **volumes of gas at ordinary pressure** per volume of cylinder or acetone (as
the 1897 note in *Comptes rendus* and the speech count them); absorptance and emittance are **by power**; the lit share and the sun valve's share are
**by time**; the black rod's air and radiation shares are **by power**.

## Device `valve`: the sun valve (`index.html?d=valve`)

A glass tube with four rods: one blackened (lowest, as in the speech) and three gilded. The black rod's end presses on a valve plate
hung on an edge; when sunlight makes the black rod longer than the gilded ones, the plate shuts the gas to the burner, and a small
permanent flame stays lit. The reader sets the sunlight, the air temperature, the design (Dalén's four rods, or one black rod on a
fixed base), and the valve's setting (the sunlight at which it shuts, and the air temperature on the day it was set).

Controls: sunlight 0–1000 W/m²; air temperature −20…+35 °C; design (four rods / one black rod); setting 50–600 W/m²; air
temperature when set −20…+35 °C; lengthening at true size.
Readouts: valve and lamp (shut / open, and whether that is right for the light); black and gilded rods above the air; the black
rod's push per 10 cm of steel rod; the push that shuts the valve; the lengthening from the air temperature alone; the plate's far
end (×20, INFERRED).

Model: **computed**. Four rods: push = α L (ΔT_black − ΔT_gilt), the air temperature cancels in the expansion. One rod: push =
α L (T_air − T_set + ΔT_black). ΔT from the rod balance of `rods` with h = 7 W/(m²·K) and electroplated gold. The valve shuts when
the push reaches the setting; L and α cancel in that test, so the verdict does not depend on the rod's length or metal.

| on the page | kind | value and source |
|---|---|---|
| the air's own expansion "is as large and rapid" on both cylinders, "the valve 7 is not influenced thereby" | **checked** | Dalén, US patent 939,986 (1909), p. 2 col. 1 ll. 50–57 |
| plate hung on edges 8, pressed "near its point of suspension", spring 19 | **checked** | same patent, p. 1 col. 2 ll. 91–97; spring 19 p. 2 col. 1 l. 18 |
| plate's far end moves about 20 × the push | **INFERRED, UNVERIFIED** | arm ratio read off Fig. 1 of the patent in the film's physics check; no scale, not in the text |
| black rod lowest of four | **checked (web text)** | the 1912 presentation speech; the patent drawing puts it in the middle (the lab follows the speech, as the film does) |
| α = 12 × 10⁻⁶ /K (steel) | **checked** | EN 1993-1-1:2005, §3.2.6, p. 28. The patent and the speech do not name the rods' metal |
| push per 10 cm of rod | computed | rod length ASSUMED ("some ten to twenty centimeters", the film); shown per 10 cm |
| h = 7 W/(m²·K) | **ASSUMED** | middle of the 5–10 the film and the post assume |
| setting (sunlight to shut, temperature when set) | **ASSUMED (the reader's)** | no source gives it; the speech says only that mist or cloud lights the lamp |
| the gas, flames, flash every 3 s for 0.3 s | **drawn** / speech | flash timing from the speech (see `flasher`); the plate's tilt drawn ×100 unless "true size" |

The coastal air temperatures that make one rod fail (`verify_lab.py`, not a control on this page): SMHI station data for Landsort,
Måseskär and Hoburg, yearly range 35.7 / 35.5 / 34.9 K, daily range 3.7 / 3.6 / 4.7 K, **checked** (computed from SMHI data in the
film's source check, not re-fetched).

## Device `cylinder`: the acetylene cylinder (`index.html?d=cylinder`)

A cut-away steel cylinder with a gauge. The reader sets the pressure, what is inside (porous mass + acetone, acetone only, gas only)
and acetone's share of the cylinder, and can give it a shock.

Controls: pressure 0.5–15 atm; contents (three choices); acetone share 10–60 % by volume; shock.
Readouts: acetylene held (× the cylinder's volume, as gas at ordinary pressure); dissolved · free gas; the speech's 100 volumes at
10 atm, 15 °C; what a shock does; heat if it all broke down into carbon and hydrogen (per litre of cylinder).

Model: **computed** at 15 °C. Held = p × (25 × acetone share + free-gas share). In the porous mass the gas left in the pores is not
counted (no source gives the pore volume). A shock spreads when there is free gas at 1 atm or more (the speech); in the porous mass
it stays where it starts.

| on the page | kind | value and source |
|---|---|---|
| acetone dissolves 25 volumes of acetylene per volume at ordinary pressure and 15 °C; about 300 L per litre at 12 atm | **checked** | G. Claude and A. Hess, *Comptes rendus* 124 (1897), p. 626; 25 × 12 = 300 recomputed (Henry's law) |
| 100 volumes at 10 atm and 15 °C, porous mass "half-filled with acetone"; gas above 1 atm explodes at a shock; the porous mass removes the danger | **checked (web text)** | the 1912 presentation speech |
| acetone 40 % of the cylinder (by volume) | computed | 100 / (25 × 10); not printed |
| porous mass about 80 % pores | **INFERRED** | 0.40 / 0.5 from "half-filled"; not printed |
| the porous mass prevents a decomposition from spreading | text of a standard | ISO 3807-2:2000 §4.2.1, read in the film's physics check |
| ΔfH = 226.73 kJ/mol, M = 26.0373 g/mol (8.7 kJ/g); 959 kJ per litre of cylinder at 100 volumes | **modern value** / computed | NIST Chemistry WebBook; molar volume 23.645 L at 15 °C from CODATA R |
| molecules, grains, liquid, red light of a shock | **drawn** | the number of balls follows the amount held; each stands for a very great many molecules |

## Device `flasher`: one litre of gas, thousands of flashes (`index.html?d=flasher`)

The flashing apparatus: a gas chamber with a membrane, a valve rod, the burner under its lantern, the small permanent flame, a
cylinder, and a strip showing the last 12 seconds. The reader sets the time between flashes, the share of the year the sun valve
keeps the gas off, whose apparatus (Dalén's or the petroleum-gas one), and day or night.

Controls: period 1–10 s; sun-valve share 0–60 % (by time); apparatus (Dalén / petroleum gas); daytime.
Readouts: time lit; gas saved against a light that burns all the time; the sun-valve share the speech's 93 % needs; flashes in a
year; gas in a year; cylinder for a year's gas.

Model: **computed**. Lit share = 0.3 s / period; saving = 1 − lit share × (1 − d). A year = 365.25 days.

| on the page | kind | value and source |
|---|---|---|
| a flash every 3 s lasting 0.3 s; the small permanent flame | **checked (web text)** | the 1912 presentation speech |
| petroleum gas: not more than 50 flashes per litre; Dalén: "several thousand" | **checked (web text)** | same; "several thousand" is read as at least 2,000 (a READING), so Dalén's yearly figures are upper bounds and the petroleum ones lower bounds |
| flashing and the sun valve together save 93 % | **checked (web text)** | same; the lab finds it needs d = 30 % at 3 s (1 − 0.07/0.1) |
| d, the share of hours the sun valve keeps the gas off | **ASSUMED (the reader's)** | in no source |
| the permanent flame's own gas | left out | in no source |
| membrane, valve, flames, time strip | **drawn** | a sketch of the mechanism |

## Device `rods`: two rods in the sun (`index.html?d=rods`)

A black rod and a gilded rod in a glass tube in sunlight. Each rod takes in sunlight on its width and loses heat to the air and by
thermal radiation round its whole circumference; it warms until the two balance. The reader sets the sunlight, how well the air
carries heat off (h), the air temperature, the kind of gold, and can pump the air out.

Controls: sunlight 0–1000 W/m²; h 2–15 W/(m²·K); air temperature −20…+40 °C; gold (electroplated / vapour-deposited); vacuum.
Readouts: black rod above the air; gilded rod above the air; difference and the lengthening per 10 cm of steel; black ÷ gilded for
what they take in and how much they warm; the black rod's loss by air and by radiation (by power); where its thermal radiation peaks.

Model: **computed**. a·G·d = π d [h ΔT + ε σ ((T₀ + ΔT)⁴ − T₀⁴)], solved for ΔT without linearising; d cancels; h = 0 in vacuum.

| on the page | kind | value and source |
|---|---|---|
| black: a = 0.96, ε = 0.88 (Carbon Black Paint NS-7); electroplated gold 0.23 / 0.03; vapour-deposited gold 0.19 / 0.02 | **modern value, checked** | J. H. Henninger, NASA Reference Publication 1121 (1984), pp. 7, 11, 12. Spacecraft coatings, not Dalén's 1912 surfaces; the speech says only "blackened" and "gilded and highly polished" |
| worked example G 800, h 7: 244.5 W/m², 19.7 / 8.2 K linearised, 18.9 / 8.1 K full | computed | the post's worked example, recomputed in its physics check |
| ranges: black 13–24 K, gilded 4–12 K, air carries 45–63 % of the black rod's loss | computed | same check, G 700–850, h 5–10 |
| G and h | **ASSUMED** | in no source; sliders |
| σ = 5.670374419 × 10⁻⁸ W/(m²·K⁴); Wien b = 2897.771955 µm·K | **modern value** | CODATA 2018 |
| rays, heat wisps, radiation rings, bar chart | **drawn** | the bars are the computed powers; rays and rings only show where the energy goes |

## Device `rail`: a rail grows in the heat (`index.html?d=rail`)

Two rails on sleepers with a gap at the joint; the left rail is anchored at its far end. The reader sets the rail's length and how
much warmer it is than on the day it was laid.

Controls: rail length 5–30 m; warmer than the laying day −30…+40 °C; true size.
Readouts: change in length; the formula with numbers; per metre; the same rise on a 10 cm steel rod.

Model: **computed**. ΔL = α L ΔT, α = 12 × 10⁻⁶ /K.

| on the page | kind | value and source |
|---|---|---|
| α = 12 × 10⁻⁶ /K | **checked** | EN 1993-1-1:2005, §3.2.6, p. 28 |
| 10 m, 30 K, "about three and a half millimeters" (3.6 mm) | computed | the film and the post |
| joint gap, rail profile, 80–500 × magnification | **drawn** | no source gives the gap |

## Not made

Not made: C01 (the 1912 Alby fire test, the accident) - no sourced pressure or temperature for it and the accounts differ; nothing to compute.
Not made: C06, C06a (the alarm clock and the threshing machine of his youth) - no sourced quantities; any constants would be invented.
Not made: C07, C09, C23 (the lightship, the buoy, the shoal) - merged into `flasher`: the year of gas and the cylinder size are its readouts.
Not made: C08 (the money: cost of lights, the Nobel sum) - not physics.
Not made: C02, C20, C21 (dates, nominations) - no apparatus.
Not made: C04, C19 (50 against thousands of flashes, 90 % and 93 %) - merged into `flasher` as its readouts.
Not made: C14, C15 (the energy bars, the lengths) - merged into `rods` as its bar chart and lengthening readout.
Not made: C16, C17, C17b, C24, C25 (one rod fails, why four rods, the lever) - merged into `valve` as its design choice, setting and far-end readout.

## Checks

`python verify_lab.py` (stdlib only) recomputes from `physics.json`: CODATA σ, Wien b, the molar volume at 15 °C, the Julian year;
NS-7 inside the range of the 20 black coatings on p. 7; the "four to five times"; the worked example (244.5, 5.4, 19.7, 8.2, 11.6,
full T⁴ 18.9 and 8.1, ratio 2.4, the 62 K control) and that the balance holds at the solution; the ranges over G 700–850 and
h 5–10 (13–24 K, 4–12 K, 8.5–13.5 K, ratio 2.0–3.2, air share 45.2–63.4 %); the vacuum values (33.6–39.6 K, 142.2 K, 180.8 K); Wien
9.2 µm; the rail 3.6 mm; 12.9 µm per 10 cm at the worked example; the "few hundredths of a millimetre"; four rods give zero push
at every air temperature without sun; the three SMHI stations, their median, and that a year's range beats the sun's warming while
a day's does not; one rod shut at night / open all day, four rods right in both; 0.26 mm at the plate's far end; the 90 %, the
d = 0.30 for 93 %, 95 % at d = 0.5; 10,519,200 flashes; 5,260 L and 210,384 L of gas, 52.6 L and 2,104 L of cylinder; 25 × 12 = 300;
40 % acetone; 80 % pores; 10 / 106 / 100 volumes; 8.7 kJ/g; 959 kJ; the 1 atm danger line.
Controls (each wrong input must be rejected, and is): sunlight not divided by π; radiation as T³; gold's a and ε swapped; ε = 0 for
the air share; α read as 1.2 × 10⁻⁶; ΔT²; rods 1 % unequal in length; one rod for four; each of the three SMHI stations deleted
from the list in turn; the lit share inverted; savings added; dissolved amount as √p and as p²; kJ/mol read as kJ/kg.
One check is a property of the lab's model, not a printed number, and is labelled so: in full sun the four-rod push still changes
with the air temperature (by about 44 % from −20 to +35 °C), because radiation goes as 4εσT³.
Last line: `RESULT ALL PASS (0 failures)`.

## Still UNVERIFIED

- The plate's arm ratio of about 20 (read off the patent drawing, no scale; the text never gives it).
- The speech's numbers (3 s, 0.3 s, 50, "several thousand", 93 %, 10 atm, 100 volumes, 1 atm) are from the official English web
  text, not from a page image of the printed speech.
