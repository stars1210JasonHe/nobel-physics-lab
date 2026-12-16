# 1907: Michelson, precision optical instruments, the metre in wavelengths

Five devices. The page order is `interferometer` (the default: the prize's own instrument), then `young`, `mirror`, `drift`, `star`
in the order they come up in the film. All numbers are in `physics.json`; `verify_lab.py` recomputes every derived value from it and
fails on a mismatch (see Checks).

Status words used below and in `physics.json`:
**checked** = read on the page image of the printed source in the film's source check;
**TEXT** = read in a transcription or an OCR text layer (Wikisource, Project Gutenberg, a PDF or ADS text layer), page image not read
for this lab: treat as UNVERIFIED;
**modern value** = today's constant;
**UNVERIFIED** = not traced to a checked document.

## Device `interferometer`: move a mirror, count the bands (`index.html?d=interferometer`)

A lamp, a half-silvered plate at 45°, two end mirrors, an eyepiece. The reader moves one end mirror by micrometres and picks the light:
the three cadmium lines, the yellow light of the 1887 paper, or white light.

Controls: mirror travel 0–3 µm; light (cadmium red / green / blue, yellow 550 nm, white).
Readouts: bands that have passed; change in path difference; wavelength; waves in one metre; bands per millimetre of travel.

Model: **computed** from **measured** wavelengths. Bands passed = 2 × travel ÷ wavelength (the light goes out and back).

| on the page | kind | value and source |
|---|---|---|
| one metre = 1,553,163.5 red waves; 1,966,249.7 green; 2,083,372.1 blue (air, 15 °C, 760 mm) | **measured** | *Comptes rendus de la 2e Conférence générale des poids et mesures* (1895), p. 27, Michelson and Benoît at Breteuil 1892–93. Red: checked. Green and blue: checked (same page) |
| three determinations differed by at most 1.6 wavelengths, "about 1 micron on the metre" | **measured** | same, p. 27, checked |
| wavelengths 643.847 / 508.582 / 479.991 nm | computed | reciprocals of the counts; the printed 0,64384722 / 0,50858240 / 0,47999107 µ (checked, page image p. 27) agree to the last digit |
| yellow 550 nm | computed | Michelson and Morley, *Am. J. Sci.* (3) 34 (1887), p. 341: "about eleven meters, or 2×10⁷ wave-lengths of yellow light" (checked) |
| bands passed, bands per mm (3,106.3 for red) | computed | 2 × travel × count per metre |
| mirror travel, tilt of the bands, colours, white-light fringes | **drawn** | 1 µm drawn as about a ninth of the arm; one mirror drawn slightly tilted so the bands are straight; the central white-light band drawn bright (in a real instrument it can be dark) |

## Device `young`: two slits (`index.html?d=young`)

Light from one small hole reaches two narrow slits; on the screen beyond, bright and dark bands. The reader sets the slit gap, the
distance to the screen and the light, and can cover one slit.

Controls: slit gap 0.10–1.00 mm; slits to screen 0.5–3 m; light (cadmium red / green / blue, yellow 550 nm); cover one slit.
Readouts: band spacing in the middle; bands per centimetre; first dark band (position, half a wavelength); first bright band beside the middle.

Model: **computed**. Brightness ∝ cos²(π d y / (λ √(L² + y²))); spacing λL/d. No historical number of Young's is used.

| on the page | kind | value and source |
|---|---|---|
| the experiment | description | T. Young, *A Course of Lectures on Natural Philosophy and the Mechanical Arts* (1807). No number of his is used |
| wavelengths | **measured** | as in `interferometer` (CGPM 1895 p. 27; 1887 p. 341) |
| band spacing 3.219 mm (red, 0.30 mm, 1.5 m) and the rest | computed | λL/d; the first dark band at half that, path difference λ/2 |
| ripples on the floor, bands on the screen | **drawn** | scaled geometry: the angle between bands is drawn 110 × λ/d, about 110 times the real angle; slit width left out |

## Device `mirror`: the revolving mirror of 1879 (`index.html?d=mirror`)

Light from a slit hits a turning mirror, runs to a far mirror and back; meanwhile the mirror has turned, so the light comes back beside
the slit. The reader sets the turns per second and the radius of measurement (the two radii used in his table), and can show the
angle at its true size.

Controls: turns per second 0–260; radius 28.172 ft or 33.345 ft; true-size angle.
Readouts: displacement (model); the nearest row of his table; round-trip time; the mirror's turn; twice that; his final speed.

Model: **computed** with today's speed of light; his table rows shown beside it as **measured**.

| on the page | kind | value and source |
|---|---|---|
| mirrors 1986.23 ft apart (mean of five tapings 1985.082 ft, + 0.70 + 0.33 + 0.12 ft) | **measured** | Michelson, "Experimental Determination of the Velocity of Light", *Astronomical Papers of the American Ephemeris* 1 (1880), pp. 109–145. Checked (page images p. 128, pp. 132–133) |
| table rows (date, n, r, displacement d × T × sec α) | **measured** | same, table of the 100 observations, six rows used, checked (pp. 137–138). The July 2 rows take log sec α = .00005 (p. 133: tan α = 0.015 in the last twelve observations). Row July 2, n = 96.48: the book prints d = 47.96, a misprint; image 50.16 − slit 0.400 = 49.76, and only 49.76 gives back his V 299,810 (47.96 gives 311,037), so the page uses 49.76 |
| 299,944 ± 51 km/s in vacuum; final 299,940 km/s | **measured** | same, p. 141, checked |
| "deflection exceeded 133 millimeters, about 200 times Foucault's" | **measured** | Michelson, *Am. J. Sci.* (3) 18 (1879), p. 392, checked |
| round trip 4.039 µs, mirror turns 0.3742°, light turned 0.7485°, displacement 132.8 mm (257.39 turns/s, 33.345 ft) | computed | t = 2 × 605.4 m ÷ c (today's c, air 0.03 % slower left out); θ = 360° n t; d′ = r tan 2θ. His row: 132.7 mm |
| distances, angle, spin | **drawn** | distances greatly shortened, the far mirror beyond a break mark; angles 40 times larger unless "true size" is on; spin drawn slow |

## Device `drift`: the slab on mercury, 1887 (`index.html?d=drift`)

The 1887 interferometer on its stone slab, floating on mercury. The reader turns the slab, sets the ether-wind speed, picks the 1887 or
the 1881 arm, the noon or evening readings, and can shrink the arm along the wind.

Controls: ether-wind speed 0–30 km/s; turn 0–360°; arm 1887 (11 m) or 1881 (a tenth); noon or evening readings; FitzGerald–Lorentz shrink.
Readouts: expected shift at this angle; their reading here; maximum at a quarter turn (0.395 band at the Earth's 29.78 km/s, about 20 × their upper limit of
0.02 band); difference of the two round-trip times; their conclusion (under 0.02 band, so the wind is under 6.7 km/s).

Model: **computed** (ether at rest, exact round-trip times) against **measured** readings.

| on the page | kind | value and source |
|---|---|---|
| arm about 11 m = 2×10⁷ yellow waves; v²/c² = 10⁻⁸; 0.4 fringe expected | **measured** | Michelson and Morley, *Am. J. Sci.* (3) 34 (1887), p. 341, checked |
| "certainly less than the twentieth part … probably less than the fortieth"; velocity "less than one sixth … certainly less than one-fourth" | **measured** | same, p. 341, checked |
| stone 1.5 m square, 0.3 m thick; path ten times that of 1881 | **measured** | same, pp. 337 and 339, checked (float sizes, sixteen marks, one turn in six minutes too) |
| noon and evening tables; one division = 0.02 wavelength | **measured** | same, pp. 339–340, checked cell by cell. The printed means and "Final mean" rows agree with the day rows (verify_lab.py) |
| their reading at this angle | computed from measured | each "Final mean" minus the straight line through its first and last value (half a turn apart); peak to peak 0.030 band (noon), 0.019 (evening) |
| expected shift, time difference | computed | exact round trip t = 2√(x²v² + (c² − v²)L²)/(c² − v²); with the Earth's 29.78 km/s (the default wind) 0.395 band at a quarter turn and 3.62×10⁻¹⁶ s; at 30 km/s 0.4006 and 3.67×10⁻¹⁶ s; the paper rounds to 0.4 |
| Fig. 6: the dotted curve is one-eighth of the theoretical displacement | **measured** | same, p. 341, checked. The page draws the expected curve at full size |
| Earth's orbital speed 29.78 km/s | **modern value** | 2π AU ÷ sidereal year |
| shrink | computed | arm along the wind × √(1 − v²/c²): every round trip then equal, nothing moves |
| 1881 arm | computed | a tenth of 11 m, from "about ten times" (p. 337) |
| phase of the expected curve, folded paths, wind streaks | **drawn** | where the peak falls among the marks depends on the hour and the season |

## Device `star`: how wide a star looks, Betelgeuse 1920 (`index.html?d=star`)

The 20-ft beam on the 100-inch telescope: two outer mirrors catch the starlight, two inner mirrors send it into the telescope, the bands
fade as the outer mirrors move apart. The reader sets the separation and the star's angular width, and can aim at a very small star.

Controls: separation 0–240 in; angular width 0.01–0.10″; test star (0.005″).
Readouts: band contrast; separation where this star's bands vanish; the 1920 result; distance at which a 2.5 cm coin looks this wide;
the star's diameter at the paper's distance.

Model: **computed** (uniform disc) with the paper's own wavelength and factor; the result is **measured**.

| on the page | kind | value and source |
|---|---|---|
| 13 Dec 1920, no fringes at 121 in; 0.047″ within 10 %; 240×10⁶ miles; "slightly less than the orbit of Mars" | **measured** | Michelson and Pease, *Astrophys. J.* 53 (1921), pp. 249 and 259, checked |
| contrast \|2J₁(x)/x\|, x = πBθ/λ, first zero 3.8317 | computed | uniform disc; vanishing separation B = 1.2197 λ/θ; 0.0471″ at 121 in with λ = 575 nm |
| λ = 575 nm; α = 1.22 λ/b | **measured** | same, p. 259: "effective wave-length … λ 5750", checked |
| distance 55.6 pc | **measured** | the paper's parallax 0.018″, checked; its own 240×10⁶ miles ÷ 0.047″ gives 54.9 pc |
| Mars' orbit 283 million miles across | **modern value**, UNVERIFIED | 2 × 1.5237 AU |
| coin 110 km | computed | 2.5 cm ÷ 0.047″ in radians |
| beam 20 ft; outer mirrors no closer than 45 in | **measured** | same, p. 259, checked: the slider runs from 45 in to 240 in |
| beam, mirrors, telescope, star, band spacing, shimmer | **drawn** | the band spacing in the eyepiece is a sketch; limb darkening left out (p. 259: allowing for it, the diameter about 17 % larger) |

## Not made

Not made: A01, A02, A03, B04 (the ether as a lattice, the Earth's orbit) - concepts, no apparatus; the ether-wind speed is a slider in `drift`.
Not made: B05 (the ether wind) - merged into `drift` as its wind-speed slider and the drawn wind.
Not made: B06, B22 (the two swimmers) - an analogy, no apparatus; the same round-trip formulas are `drift`'s readouts.
Not made: B03, B03a, B03b (two-source water ripples) - the same two-source interference as `young`, merged into its floor.
Not made: B20 (white light through a prism) - merged into `interferometer` as its choice of light; no prism data to compute from.
Not made: B21 (the contraction) - merged into `drift` as its shrink toggle.
Not made: B02, B07, B10-B19 and the Manim clips - derivations and formulas, no apparatus the reader could change.

## Checks

`python verify_lab.py` (stdlib only) recomputes from `physics.json`: the exact round trip against an iterated light path; 0.4 fringe;
the 1881 tenth; the limits and the wind speeds they imply; every printed table mean, mean in wavelengths and "Final mean"; the
residuals; the cadmium reciprocals and the 1.6-wave spread; the tape mean, the mirror distance, each table row against
d × T × sec α and formula (2); the round trip, the turn and the displacement; J₁, its first zero, 0.0471″ at 121 in, the distance and
Mars' orbit; Young's spacing; and that a planted 0.4-band signal survives the residual method. Controls (each wrong input must be
rejected, and is): every single value deleted from a list with a printed mean (the three days of each 1887 table, the five tapings);
40 divisions to a fringe instead of 50; folding mark k with k + 9; a first-order (β) effect; the 1881 reckoning; (1 − cos θ) for
(1 − cos 2θ); shrinking by (1 − β²); a shift going as v; π AU for 2π AU; the red count raised by air's refractive index; one band per
wavelength of travel; the flagged table row; a light path not doubled; a one-way distance; λ/B without the 1.22; centimetres for
inches; the Earth's orbit for Mars'; d L/λ for λL/d.
Last line: `RESULT ALL PASS (0 failures)`.

## Checked on page images (fact-check 2026-12-16)

- 1887: p. 337 the stone; p. 339 floats, sixteen marks, six minutes; pp. 339–340 both tables cell by cell, 0.02, 40–60, 50;
  p. 341 eleven meters, 2×10⁷, 10⁻⁸, Fig. 6 one-eighth.
- 1880: p. 128 the five tapings, 1985.082, + .70 + .33 + .12, 1986.23; pp. 132–133 formulas (1) (2), D = 3972.46, .00008, and
  tan α = 0.015 for the last twelve; p. 137 the June 20 rows; p. 138 the July 2 rows; p. 141.
- CGPM 1895 p. 27: the three counts and the three printed wavelengths.
- ApJ 53 (1921): p. 249 121 in, 0″.047, 240×10⁶ miles; p. 259 λ 5750, α = 1.22 λ/b, the 20-foot beam, 45 in, 17 %; the parallax 0″.018.

## Print error in a source

- 1880, p. 138, July 2, n = 96.48: d printed 47.96 for 49.76 (image 50.16 − slit 0.400). His V 299,810 follows from 49.76.

## Still UNVERIFIED

- Mars' mean distance 1.5237 AU (a modern value, used only for "slightly less than the orbit of Mars").
