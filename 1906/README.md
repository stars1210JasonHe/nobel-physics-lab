# 1906: J. J. Thomson, the conduction of electricity by gases and the electron

Four devices, in the order the film shows them: `cross` (the default), `conduct`, `cloud`, `cup` (`index.html?d=<key>`).
Every number is in `physics.json` with its source and a status; `verify_lab.py` recomputes them (see Checks).

Status words used below and in `physics.json`:
**CHECKED** = read on the page image in a checked document of the episode. **PAGE-READ** = read on the archive.org page image for
this lab only: UNVERIFIED until a fact-checker reads it. **TEXT-LAYER** = read in the archive.org OCR text layer: UNVERIFIED.
**modern** = today's value, not the paper's. **drawn** = picture only, no number behind it.

## Device `cross`: the crossed fields of 1897 (film beats e9, b1, b1b)

The rays pass between two charged plates and through the field of two coils. The reader picks one of the seven runs of Table 2, sets
the plate voltage and the coil field, and can leave gas in the tube (Hertz's 1883 case).

| on the page | kind | value and source |
|---|---|---|
| the seven runs (gas, θ, H, F, l, m/e, v) | **measured**, CHECKED | Thomson, *Phil. Mag.* 44 (1897) p. 309, table transcribed from the page image |
| θ = eFl/mv², φ = eHl/mv; balanced v = F/H, m/e = H²l/(Fθ) | **source**, page image | same, pp. 307-308 |
| plates 5 cm long, 2 cm broad, 1.5 cm apart | **measured**, page image | p. 296. The length agrees with the table's l = 5 (CHECKED). The voltage slider is F × 1.5 cm |
| "two volts" | **measured**, CHECKED | p. 297: the deflection was proportional to the voltage and could be seen at two volts |
| deflection angles, speed, m/e with the fields as set | computed | each run fixes v = F/H and e/m = Fθ/(H²l); θ_E = (e/m)Fl/v², θ_B = (e/m)Hl/v; the spot moves by θ_E − θ_B |
| "some gas left": no bend | **drawn** switch | F = 0. Hertz 1883 saw no deflection; Thomson p. 297 put it down to the gas left in the tube conducting. The leak itself is not modelled |
| today's m/e | **modern** | CODATA 2018 |
| tube, plates, coils, beam | **drawn** | sizes and distances not to scale; the beam leaves the plates at the computed angle (true, not exaggerated); electrons slowed |

**Model and measurement differ.** The mean of Table 2 is 2.26 × today's m/e. Thomson himself (pp. 309-310) said the coil's field
outside the plates points the other way, so the true H was smaller and his m/e too large; the model leaves that fringe field out.

## Device `conduct`: X-rays make a gas conduct (film beats b2, b2p, b3 and the saturation curve)

Two plates with X-rays between them. The reader picks air, hydrogen or chlorine, sets the voltage and the strength of the rays, and can
stop the rays.

| on the page | kind | value and source |
|---|---|---|
| the three tables (voltage, observed, calculated) | **measured**, page image | Thomson and Rutherford, *Phil. Mag.* 42 (1896) p. 398 (page image n417) |
| equation (4): I − i = C i²/E² | **source**, CHECKED ("saturated", p. 394); the equation TEXT-LAYER | p. 398. C and I fitted, as the paper did, to its two starred rows (9 V and 70 V) |
| current, saturation current, share collected | computed | i/I = (√(x⁴ + 4x²) − x²)/2, x = E/√(CI) |
| strength of the rays k | computed | I × k, C unchanged, so small currents × √k (p. 403 says weaker rays lower the saturation current more than the small currents) |
| 1/30 at 1 V, T ≈ 1/10 s, 0.33 cm/s per V/cm | **measured**, page image | pp. 401-402 (page images n420, n421) |
| "half the ions gone in" | computed, order of magnitude | T = 0.1 s/√k, air only |
| still conducting after the rays stop, half a second away | **measured**, CHECKED | pp. 392-393 |
| ions, their speed and lifetime, the dial | **drawn** | in proportion to the readouts, slowed |

**Model and measurement differ.** The paper's printed "calculated" air values at 35 V (67) and 140 V (86) do not follow from
equation (4) with its starred rows: we get 61.1 and 95.6, and no curve of the form (4) passes through 38, 67 and 86 together. The air
table implies i/I ≈ 1/37 at 1 V; the paper says about 1/30.

## Device `cloud`: the charge of one ion, 1898 (film beat b5)

Dust-free air with X-rays through it is expanded; one drop forms on each ion and the cloud sinks. The reader switches the rays,
sets the expansion and the number of ions.

| on the page | kind | value and source |
|---|---|---|
| Wilson's discovery | **source**, CHECKED | Thomson, *Phil. Mag.* 46 (1898) p. 528 |
| v = 2ga²/9μ, μ = 1.8 × 10⁻⁴ | **source**, CHECKED | p. 530 (Thomson does not name Stokes) |
| expansion 1.25 to 1.40 | **measured**, CHECKED (as quoted) | p. 531 |
| the worked run: 16 °C, 1.36, −18.2 °C, 1.2 °C, 47.7 × 10⁻⁷ g, 0.14 and 0.41 cm/s, a = 3.39 × 10⁻⁴ cm, 2.94 × 10⁴ drops, 4 × 10⁴ ions, capacity 38, 90 divisions, 9 per minute, electrodes 3.6 cm / 2 cm, e = 6.3 × 10⁻¹⁰ esu | **measured**, page image (pp. 539-541, fact-check 2026-12-16) | Thomson, *Phil. Mag.* 46 (1898) pp. 539-541 |
| corrections: × (1 + 1/5.2) → 7.4; six runs 7.4, 7.6, 7.2, 8.4, 7.4, 6.0, mean 7.3; walls × 8/9 → 6.5 × 10⁻¹⁰ | **measured**, CHECKED | pp. 542-543 |
| water condensed, drop radius, fall speed | computed | Thomson's procedure (p. 539) with today's saturated vapour density (Buck 1981 formula, **modern**): reproduces his 47.7 × 10⁻⁷ g within 0.2 % |
| e "his way" | computed | the current is taken proportional to the number of ions, so his reasoning gives his 6.3 × 10⁻¹⁰ for any number |
| rays off | computed | only 4 × 10⁴/5.2 nuclei per cm³, so the cloud falls 5.2^(2/3) = 3 times faster, as he saw |
| drops, ions, lamp, ruler | **drawn** | drops enlarged and far fewer; the cloud sinks 4 × faster than computed |

**Model and measurement differ.** Thomson's own inputs give e = 6.48 × 10⁻¹⁰, not his printed 6.3 (2.9 %); 6.3 × (1 + 1/5.2) is
7.51, not his 7.4. With the rays on, the model does not add the nuclei that are there without the rays (his 6.3 → 7.4 correction).
His final 6.5 × 10⁻¹⁰ esu = 2.17 × 10⁻¹⁹ C is 1.35 × today's e. In 1899 he gave about 6 × 10⁻¹⁰ (CHECKED).

## Device `cup`: the first method of 1897 (film beats c1, a2)

The rays run into a pair of coaxial cylinders: an electrometer gives the charge Q, a thermocouple the heat W; a magnetic field bends
the rays onto the glass and gives the radius ρ. The reader picks a tube and a row of Table 1 and sets the field.

| on the page | kind | value and source |
|---|---|---|
| Table 1: three tubes, 12 + 11 + 3 rows (gas, W/Q, I, m/e, v) | **measured**, CHECKED | Thomson, *Phil. Mag.* 44 (1897) p. 306, transcribed from the page image |
| Q = Ne, W = N·½mv², Hρ = I; m/e = I²Q/2W, v = 2W/QI | **source**, CHECKED | pp. 302-303 |
| coaxial cylinders, thermocouple; Helmholtz coils, 2ρ = CE²/AC + AC, ρ uncertain by up to 20 % | **source**, page image | pp. 303-304 |
| W/Q in J/C, I in T·m, m/e, v, × today's, v/c | computed | from the chosen row; emu → SI (1 emu = 10 C, 1 erg = 10⁻⁷ J, 1 G = 10⁻⁴ T) |
| arc radius | computed | ρ = I/H; drawn scaled down |
| dials, cup glow | **drawn** | show charge collecting and the cup warming; not readings |

**Print inconsistencies (3, in 2 rows of tube 1).** Row 8 (hydrogen): the printed W/Q 6 × 10¹² gives a speed above light's; both the
printed m/e and v need 6 × 10¹¹ (an exponent misprint). Row 10 (carbonic acid): m/e follows, the printed v 7.5 × 10⁹ does not
(6.5 × 10⁹ computed). Two more rows miss by about 9 %, printed as in the paper: tube 2 row 2 (W/Q 4.4 × 10¹¹, I 195) gives m/e 0.432 and v 4.51 × 10⁹ against the printed .47 and 4.1; tube 2 row 6 (carbonic acid) gives v 2.70 × 10⁹ against 2.5. The whole table runs from 0.32 to 1.0 × 10⁻⁷ in m/e, so row 1's closeness to today's value (1.01 ×) is luck.

## Checked on page images (fact-check 2026-12-16)

- 1897: p. 296 plates (5 cm long, 2 broad, 1.5 apart); pp. 303-304 cylinders, coils a radius apart, ρ uncertain by about 20 %, and
  2ρ = CE²/AC + AC; pp. 307-308 the second-method formulas; p. 309 the seven runs (aluminium cathode in the first five, platinum in
  the last two); p. 310 the words on the opposite field outside the plates; p. 306 all 26 rows of Table 1.
- 1896: p. 398 the three tables (starred rows 9 and 70 V); pp. 401-402 1/30, 1/10 s, 0.33 cm/s.
- 1898: p. 539 (1.36, .41, 254.8, −18.2, .0000134, .167, 606, .00129); pp. 540-541; pp. 532-533 (4.94, 4.74); p. 542 (5.2, 7.4,
  mean 7.3); p. 543 (8/9 × 7.3 = 6.5).

## Still unread

- 1898 p. 531, the expansion window 1.25-1.40: quoted as in the checked blog, page not reopened for this lab.

## Not made

- Not made: atom (beats atom, b7, b8), Thomson's 1904 ring atom - a model, not an apparatus; the ring counts are drawn.
- Not made: e10, "positive is missing negative" - a concept, no apparatus and no number.
- Not made: e11a, Braun's tube - a short glimpse; no number in any checked document, and its deflection is the physics of `cross`.
- Not made: e11b, Fleming's valve - a short glimpse; no number in any checked document.
- Not made: the corpuscle and electron word count (Manim B6) - a count of words, not an apparatus.

## Checks

`python verify_lab.py` (stdlib only) recomputes Table 1 (every row within 12 % except the 3 print inconsistencies, which it counts),
Table 2 (each run balanced, the mean against today's), the conduction fits (C and I from the starred rows; the printed calculated
values; i/I at 1 V), and the cloud (Thomson's water from his inputs and from today's vapour density, a, n, e from his inputs; the
corrections; the six-run mean). Its controls must fail and print `CTRL ok`: each printed mean or count with each value deleted, and at
least one wrong input per model. It writes `derived.json` and ends with `RESULT ALL PASS (0 failures)` or `RESULT FAIL (n failures)`.
