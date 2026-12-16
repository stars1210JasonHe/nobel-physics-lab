# 1910: van der Waals, the equation of state of gases and liquids

Three devices, in the order they come up in the film: `box` (the default), `andrews`, `throttle` (`index.html?d=<key>`).

**Model.** All three use the van der Waals equation for one mole, (p + a/V²)(V − b) = RT. Each gas's a and b come from its modern
critical temperature and pressure (NIST Chemistry WebBook): b = RT<sub>c</sub>/8p<sub>c</sub>, a = 27R²T<sub>c</sub>²/64p<sub>c</sub>.
So the model's critical point is today's by construction, and every other number on the pages (pressures, liquid and vapour
volumes, the flat line, the inversion temperature, the boiling point) is the equation's own. Below T<sub>c</sub> the liquid and the
vapour coexist on the line that cuts off equal areas of the isotherm (Maxwell 1875). Where the equation and a measurement differ,
the page shows both side by side; no measured number is fed into the model.

**Fractions.** The liquid's share between the two ends of the flat line is by amount of substance (lever rule,
(V<sub>g</sub> − V)/(V<sub>g</sub> − V<sub>l</sub>)); for one pure substance that is also the share by mass, and the pages say "by
mass". The height of the liquid layer is the share by volume, x·V<sub>l</sub>/V. Both are printed; they differ a lot
(CO₂ at 1.5 V<sub>c</sub>, 13.1 °C: 0.2847 by mass, 0.1263 by volume).

kinds: **measured** (a historical reading, with its page) · **modern** (today's measured value) · computed (from the model) ·
**drawn** (a picture, not a number).

## Device `box`: Clausius' box with a piston (film C02, C03; the derivation clips C05-C11)

A box of flying molecules with a piston on the right and a gauge. The reader picks the gas (seven), the temperature (20-700 K) and the
volume of one mole (0.06-24 L, logarithmic slider), and switches each of van der Waals' corrections on or off: the molecules' own
volume b, their attraction a.

| on the page | kind | value and source |
|---|---|---|
| T<sub>c</sub>, p<sub>c</sub>, ρ<sub>c</sub> of CO₂, H₂O, N₂, O₂, H₂, Ar, He | **modern** | NIST Chemistry WebBook phase-change pages: T<sub>c</sub>, p<sub>c</sub> the median of the listed entries, ρ<sub>c</sub> the first entry (the film's rule). The published 1910 blog post prints the same b, a, d and Z<sub>c</sub> tables; `verify_lab.py` recomputes every entry |
| "Ideal gas, RT/V" | computed | R from CODATA 2018 |
| "Van der Waals" pressure, "b adds · a takes away" | computed | RT/(V − b) − a/V²; the b part is RT/(V − b) − RT/V, the a part a/V². With a and b off it equals RT/V |
| state: gas / splits / all liquid / above T<sub>c</sub> / collapse without b | computed | equal-area line below T<sub>c</sub>; liquid share by mass and by volume as above. With b off and a on, below a certain volume the pressure falls as the box shrinks: the page says nothing stops it |
| "Molecule diameter from b" | computed | b = 4 N<sub>A</sub> × (π/6) d³ (lecture p. 255: b "is fourfold the molecular volume"); CO₂ 0.324 nm |
| "pV/RT at the critical point: measured · equation" | **modern** · computed | measured p<sub>c</sub>/(ρ<sub>c</sub>RT<sub>c</sub>) from the WebBook (0.229 to 0.306 over the seven gases); the equation's 3/8. The footnote quotes Young's measured 1/3.77 = 0.265 (lecture p. 258) |
| molecules, piston flashes, gauge, box length | **drawn** | a few dozen to 150 balls by quality tier, far too big; speed ∝ √(T/M); the box length follows log V; the gauge is logarithmic, 0.1 to 1000 atm, dim needle ideal gas, gold needle the equation (the flat-line pressure where the gas splits) |

## Device `andrews`: Andrews' compression tube (film C04; the isotherm and equal-area clips C12a-c)

Carbon dioxide shut in a capillary that stands in a water bath; mercury pushed in from below squeezes it. The reader sets the bath
temperature (0-50 °C), how far the mercury is pushed (600 down to 60 cm³ per mole), and can swap in an ideal gas for comparison.
A p-V chart beside the tube draws the isotherm, the equal-area line with its two areas shaded, the ideal gas (dashed), the dome where
liquid and gas coexist, the critical point and the state.

| on the page | kind | value and source |
|---|---|---|
| 13.1 °C: a surface at 48.89 atm, two thirds condensed at 49.15 atm, all liquid at 50.4 atm; the rise put down to about 1/500 of air | **measured** | T. Andrews, *Phil. Trans.* 159 (1869), pp. 581-582 (red ticks on the gauge and the chart's pressure axis) |
| critical temperature 30.92 °C | **measured** | same, p. 583, three trials (gold mark on the thermometer) |
| above it no liquefaction at 300-400 atm; the capillaries in a brass case with flowing water | **measured** | same, p. 576 and p. 578 (footnote only) |
| model pressure, state, liquid share | computed | the equation for CO₂ (T<sub>c</sub> 304.2 K, p<sub>c</sub> 73.8 bar); flat line at 13.1 °C: 56.85 atm, liquid 85.5 and vapour 235.5 cm³/mol |
| model critical temperature 31.05 °C | **modern** | today's T<sub>c</sub>, by construction |
| tube, mercury column, molecules, gauge (0-150 atm) | **drawn** | the gas column is 4 units long at 600 cm³ and scales with V. Andrews did not fill one mole; he recorded the volume of the gas in his tube |

**Model and measurement differ.** At 13.1 °C the equation's flat line is at 56.85 atm, 16.3 % above Andrews' 48.89 atm (the blog
gives "more than thirty percent too high" for CO₂ at 0.9 T<sub>c</sub>, where the gap is larger). The equation's line is flat
by construction; Andrews' pressure rose by 1.51 atm (3.1 %) from the first surface to all liquid, which he put down to about 1/500 of air
in the gas. Van der Waals himself gives the reason the equation misses: b falls to about half under compression (lecture p. 255),
and the critical volume is 2.125 b_g, not 3b (p. 258).

## Device `throttle`: through a small hole (film C18, C21; the cooling-first clip C20)

Gas at high pressure streams through the small hole in a plug to the side at 1 atm. The reader picks the gas (nitrogen, hydrogen,
helium), the inlet temperature (15-400 K) and the inlet pressure (5-200 atm), or switches to Dewar's run.

| on the page | kind | value and source |
|---|---|---|
| outlet temperature, ΔT, "per atm of drop" | computed | low-density van der Waals enthalpy H = C<sub>p</sub>T + (b − 2a/RT)p, kept across the hole and solved for T<sub>out</sub>; μ = (2a/RT − b)/C<sub>p</sub>. N₂ at 20 °C, 100 atm → 267.8 K (cools 25.3 K); H₂ at 20 °C warms by 2.2 K |
| inversion temperature 27/4 T<sub>c</sub> | computed | 2a/Rb: N₂ 852 K, H₂ 224 K (−49 °C), He 35 K; 27/4 is also van der Waals' own figure (lecture p. 264) |
| boiling point at 1 atm (model) | computed | equal-area pressure = 1 atm: H₂ 19.5 K, N₂ 63.8 K, He 4.3 K |
| C<sub>p</sub> | model | equipartition: 7/2 R for N₂ and H₂, 5/2 R for He |
| Dewar, 10 May 1898: hydrogen at −205 °C, 180 atm, from the nozzle of a coil; liquid dripped into a vacuum vessel; 20 c.c. in about 5 minutes | **measured** | J. Dewar, *Proc. R. Soc.* 63 (1898) p. 256 |
| liquid hydrogen boils at 21 K | **measured** | Dewar, *Proc. R. Inst.* 16 (1899) pp. 212-217 (TEXT, see below) |
| thermometers, tints, molecules, drops | **drawn** | thermometers log scale 10-1000 K, red line T<sub>inv</sub>, blue line T<sub>c</sub>; crowding on the two sides is a sketch; drops fall when the model reaches its boiling point, and in Dewar's run because he saw them |

**Model and measurement differ.** One pass of the model takes Dewar's hydrogen from 68 K to 30.7 K: below T<sub>c</sub> but above the
equation's boiling point, still gas. How the gas got from there to dripping liquid in Dewar's apparatus is not modelled. The formula is a gas formula: when the inlet is already liquid the page says so and computes nothing;
when the outlet reaches the boiling point the page stops there.

## Sources: status

- PAGE (read on the page image of the primary source): Andrews 1869 pp. 576, 578, 581-583; Dewar 1898 p. 256; Young's 1/3.77 in
  the lecture p. 258.
- PAGE (fact-check 2026-12-16): the Nobel lecture p. 255 (b fourfold, falls to about half), p. 258 (2.125 b_g), p. 264 ((27/4) T_k); Andrews p. 582
  (49.15 two thirds, 50.4 all liquid, 1/500 air).
- TEXT (read in a text layer or quoted passage, page image not read): Dewar's 21 K (*Proc. R. Inst.* 16); Maxwell's equal areas in 1875 (as stated in the published 1910 blog post).
- MODERN: the WebBook constants; CODATA 2018 R and N<sub>A</sub>.
- UNVERIFIED: none. No number on the pages lacks a checked source. Measured inversion temperatures of real gases are not used
  (not in a checked document for this lab); neither are the temperatures of Andrews' other isotherms.

## Not made

- Not made: C01, the kettle - an opening picture with no quantity to change; the gas-to-liquid change is made in `box` and `andrews`.
- Not made: C25, gecko feet - a picture of the attraction's reach, no sourced quantity to set.
- Not made: the Manim formula clips C05-C17, C19, C22-C24, C26 - formulas, not apparatus. C05-C11 are the toggles and readouts of
  `box`, C12a-c the chart of `andrews`, C20 the inversion line of `throttle`; C26 (Onnes' helium) has no apparatus in the film.

## Checks

`verify_lab.py` (standard library only) recomputes every derived value from `physics.json`: b, a, d and the measured Z<sub>c</sub>
for all seven gases against the printed tables; the critical point found numerically from the merging extrema, and Z<sub>c</sub> = 3/8;
the reduced form for CO₂ and N₂; equal areas at 0.9 T<sub>c</sub> and at 13.1 °C; Andrews' numbers against the model; the lever rule
by mass and by volume; the inversion and Boyle temperatures; the throttle at four points including Dewar's run; the sign change at
T<sub>inv</sub>; the equation's boiling point of hydrogen against Dewar's 21 K; the `box` default. Controls that must fail, and do:
each printed list with one value deleted; b taken as the molecular volume itself; an ideal gas where the equation is meant; the
midpoint line instead of equal areas; a temperature above T<sub>c</sub> where the wave is meant; the Boyle temperature taken as the
inversion temperature; C<sub>p</sub> = 5/2 R for nitrogen; the attraction counted once; b left out of the box.
