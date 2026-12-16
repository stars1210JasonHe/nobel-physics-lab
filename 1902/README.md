# 1902: Lorentz and Zeeman, the Zeeman effect

Four devices, `index.html?d=<key>`:

- `magnet` (default): Zeeman's apparatus. A sodium flame or a cadmium arc between the poles of an electromagnet, a slit, a Rowland
  grating, and what the eyepiece shows. The reader picks the light source (sodium D lines, cadmium 480 nm, cadmium 643.8 nm), looks
  from the side or along the field (the magnet turns 90°, the pierced pole toward the slit), sets the field (0 to 2 T) and how fine
  the spectroscope is (resolving power 10,000 to 400,000), can switch the spin's magnetism off (gₛ = 1), and can switch the current off.
- `oscillator`: Lorentz's model, an electron on a spring. Its motion split into one vibration along the field and two circles across
  it. The reader sets the field, turns the model so the field points at them, picks a negative or a positive charge and the line
  (how stiff the spring is), and can show the three motions added up into one ellipse that turns slowly (Larmor precession).
- `plate`: looking along the field through the pierced pole, a quarter-wave plate and a Nicol. The reader turns the Nicol, chooses a
  plate with its axes marked right, a plate with its axes marked the wrong way round, or Hale's Fresnel rhomb, and can reverse the
  field. The page says which edge of the line gets through, which way the light turned by the marks, and so whether the charge is
  negative or positive.
- `slower`: a Zeeman slower for sodium. The reader sets the speed of the atoms going in and coming out, how hard the design pushes
  (a share of the largest possible push), and can switch the field off.

Not made: section 2 polarization wave (`seg2-polar`) - a drawing of what polarized light is, not an apparatus; the plate device shows the same waves on the real apparatus.
Not made: section 4 e/m number line (`seg4-em`) - a chart of numbers, nothing the reader can set; its values are on the oscillator and magnet pages.
Not made: section 6 Lorentz's hands (`seg6-hands`) - a gesture for the rule of the circles, not an apparatus; the oscillator device covers the rule.
Not made: the Manim clips (derivations, formulas, the anomalous pattern tables) - mathematics, not apparatus; their results are the magnet device's components.
Not made: portraits, maps, document pages and the clip borrowed from 1917 - nothing to set.

## What is measured, what is computed, what is a modern value, what is only drawn

| on the page | kind | value and source |
|---|---|---|
| grating: concave, radius 10 ft, 14,938 lines per inch, first order | **measured** (apparatus) | Zeeman, *Phil. Mag.* 5th ser. 43 (1897), p. 227 |
| poles about 7 mm apart | **measured** (apparatus) | same, p. 227 §3 |
| field "about 10⁴ C.G.S. units" = 1 T | **measured** | same, p. 230 §14 |
| widening about 1/40 of the D-line spacing | **measured** | same, p. 230 §14 (read on the page image) |
| widening a thirtieth of the D spacing, about 0.2 Å | **measured**, as he told it in 1903 | Zeeman, Nobel lecture, 2 May 1903 |
| e/m of order 10⁷ emu per gram | **measured** (order) | *Phil. Mag.* 43, p. 235 §23; Nobel lecture 1903 |
| pierced poles, quarter-wave plate and Nicol; "twice wide and twice fine"; "the visible line moved!"; the magnet turned 90° | **measured** (what he saw) | *Phil. Mag.* 43, pp. 234-235 §20-§22 |
| the charge: positive (March 1897), then negative with the plate's axis "faultily indicated" | **measured**, and its correction | *Phil. Mag.* 43, p. 235 §24; *Phil. Mag.* 44 (1897), p. 58 footnote |
| cadmium blue line 480 nm | **measured** (which line) | *Phil. Mag.* 44 (1897), p. 57 |
| sunspot fields about 2900 G (iron) and 2600 G (chromium); Fresnel rhomb and Nicol | **measured** | Hale, *Astrophysical Journal* 28 (1908), pp. 327 and 330, Plate XXVI |
| "Zeeman cooling" and the slower's sketch | **principle only**, no number used | Phillips, Nobel lecture 1997, pp. 204-205, Fig. 4 |
| e/m, μ<sub>B</sub>, μ<sub>B</sub>/h = 13.996 GHz/T, gₛ = 2.00232, h, c | **modern value** | CODATA 2022 |
| wavelengths, level energies, transition rates of Na D1, D2 and the Cd lines | **modern value** | NIST Atomic Spectra Database |
| sodium atomic weight 22.98976928, u = 1.66053906892e-27 kg | **modern value, checked** | CIAAW atomic weight and CODATA 2022 u; checked against both by the fact-checker on 2026-12-16 |
| one normal step eB/4πm: 0.0162 nm at D2 and 1 T; 1/37 of the D spacing | computed | (μ<sub>B</sub>/h) B, Δλ = λ²Δν/c; agrees with the episode's printed values |
| components and their strengths in each direction (Na D2 6, D1 4, Cd 480 6, Cd 643.8 3) | computed, **today's theory** | Landé g, Δm = 0, ±1, strengths = Wigner 3j²; from the side the circles count half |
| "lines this spectroscope shows", "line width, on ÷ off" | computed, **model** | each component a Gaussian of full width λ/R; maxima of the sum counted (a dip of 5 % separates two) |
| ω<sub>L</sub>/ω₀ = 2.75 × 10⁻⁵ at 589 nm and 1 T; Larmor period 71.4 ps | computed | Lorentz's model, ω = √(ω₀² + ω<sub>L</sub>²) ± ω<sub>L</sub>, ω<sub>L</sub> = eB/2m |
| what passes the Nicol (%), the verdict | computed | Jones matrices; plate fast axis horizontal; cos² through the Nicol |
| slower length, entrance field, Doppler shift, photons, time | computed | resonance (v − v<sub>out</sub>)/λ = μ<sub>B</sub>B/h on the stretched D2 levels (one step exactly); largest push hA/(2mλ) = 9.07 × 10⁵ m/s²; recoil 2.95 cm/s; without the field only v<sub>out</sub> ± Aλ/4π = ±2.89 m/s is pushed |
| magnet, coils, flame, slit, grating, beams | **drawn** | shapes after the film; sizes not to scale |
| the circles' change of speed | **drawn ×4000** | at 1 T the real change is 2.75 × 10⁻⁵; drawn 11 %; the line panel below is spread by the same factor |
| spirals and flat waves of the light; plate, rhomb, Nicol shapes; the two edges drawn one above the other | **drawn** | in the eyepiece the two edges lie side by side |
| coil spacing and the gold B(x) line of the slower; the atoms | **drawn** | coil density follows the computed B(x); atom count, size and speed are a sketch, slowed from real time |

**Where the model and the 1896 measurement differ.** At 1 T and a resolving power of 50,000 the model shows D1 already as two humps
and D2 as one line 3.6 times wider. Zeeman in 1896 saw only a widening. The model leaves out the width of the flame's own lines
(Doppler and pressure broadening, much wider in a salted flame than λ/R) and his true working resolution, and his field was "about"
10⁴ C.G.S. units. So "lines this spectroscope shows" is what an ideal instrument of that resolving power would show, not a
reconstruction of what he saw. The widening fraction the page compares with (1/37 computed, "about 1/40" measured) is the one
historical comparison made.

The film's section 1 called the cadmium blue line (480 nm) a normal triplet. It is not: its pattern has six components (±0.50,
±1.50, ±2.00 steps), and the episode's own appendix corrects this. The magnet device uses the corrected pattern. With the spin
switch at gₛ = 1 every line falls back to Lorentz's triplet.

## Checks

`verify_lab.py` (standard library only) recomputes every computed row above from `physics.json`: the constants against each other,
the air wavelengths, the normal step and its fraction of the D spacing, Zeeman's e/m from his own equation, Lorentz's frequencies,
the four patterns (positions, counts, strengths adding to 1, the 1 : 2 : 1 side ratio, the same total light in each direction), the
spectroscope model, the plate and Nicol (both labellings, reversal of the current, the two maxima per turn) and the slower. Its
controls must fail, and do: each printed position list with any one value deleted; gₛ = 1 for the anomalous lines; counting the
circles fully from the side; no field and a coarse spectroscope for the triplet; no plate; the current reversed alone; the shift
taken as two steps in the slower; the air wavelength in nm used as metres.
