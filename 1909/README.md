# 1909: Marconi and Braun, wireless telegraphy

Five devices. The page order is `pole` (the default: Marconi's first experiment, the start of the film), then `curve`, `spark`,
`braun`, `receiver` in the order they come up in the film. All numbers are in `physics.json`; `verify_lab.py` recomputes every derived
value from it and fails on a mismatch (see Checks).

Both Nobel lectures are cited by printed page: G. Marconi, "Wireless Telegraphic Communication", and K. F. Braun, "Electrical
Oscillations and Wireless Telegraphy", Nobel Lectures, 11 December 1909, in *Nobel Lectures, Physics 1901–1921* (Elsevier, 1967).
In the nobelprize.org PDFs, Marconi's printed page = PDF page + 195, Braun's = PDF page + 225.

Status words used below and in `physics.json`:
**checked** = read on the page image of the printed source (for this lab, or by the film's fact check where said);
**TEXT** = read only in the PDF text layer, page image not read: treat as UNVERIFIED;
**modern value** = today's constant or a textbook formula;
**film** = a number the episode prints or speaks, recomputed here;
**illustrative** = a value the episode chose to show a direction, not a historical measurement;
**UNVERIFIED** = not traced to a checked document.

No value in this year is a fraction of a mixture, so nothing here is by atoms, by mass or by volume.

## Device `pole`: the higher the pole, the farther (`index.html?d=pole`)

Marconi's 1895 set (Figs. 2 and 3 of his lecture): a spark transmitter earthed at the foot, a tin cube on a pole; at the receiver the
same pole, cube and earth, with a coherer (a tube of metal filings) and a bell. The reader sets the pole height, the cube and how far
off the receiver stands. Sparks go out as the letter S; when the signal at the receiver passes the threshold the filings chain and the
bell rings.

Controls: pole height 1–12 m (both ends); tin cube about 30 cm / 1 m; receiver distance 10 m – 3.2 km (log slider).
Readouts: farthest reach (fit to his three points); what Marconi measured at this height; reach if it went as height squared; reach if
it went as height; signal at the receiver over the threshold.

Model: **computed** from **measured** points. Received voltage ∝ h_t h_r / d, the coherer answers at a threshold, so the reach goes as
h² with both ends alike; the lab uses the least-squares fit of ln d on ln h to his three points, d = 7.97 h^1.8685.

| on the page | kind | value and source |
|---|---|---|
| cubes about 30 cm, poles 2 / 4 / 8 m: 30 / 100 / 400 m | **measured** | Marconi lecture p.198, checked |
| cubes 100 cm side at 8 m: 2,400 m "all round" | **measured** | same page, checked |
| transmitter and receiver circuits | description | same page, Figs. 2 and 3, checked |
| slope 1.87, 120 m on a first-power law, ×6 for the 1 m cube | **film** | recomputed: 1.8685; 30 × 4 = 120; 2400 / 400 = 6 |
| reach for the 1 m cube at other heights | computed, INFERRED | one point only (8 m): the 30 cm curve × 6.185 (2400 / fit at 8 m), same exponent assumed |
| log ruler, the two scales, the cube size, fronts, filings | **drawn** | heights 0.27 units a metre; distance on a log ruler; cube enlarged; the fronts and filings are a sketch |

## Device `curve`: 299 km across the curved sea (`index.html?d=curve`)

Isle of Wight to the Lizard, January 1901. Two masts on a curved sea; the line between their tops passes over the bulge or under it.
The reader sets the distance, the mast height, the wave (light, 300 m, 1,000 m, or 3,658 m = 12,000 ft) and whether the air bends the
line (Earth's radius × 4/3).

Controls: distance 20–3,500 km; mast height 10–2,000 m; what is sent; refraction on or off.
Readouts: height each end needs for a straight line; how far two masts this high see each other; the line between the tops (clears the
sea by, or runs under it by); the wave along the sea against a flat sea (dB); the field here against 300 km away; Marconi's p.207
statement.

Model: **computed**. Geometry on a sphere, R = 6,371 km (4R/3 with refraction). The ground wave is the first mode of diffraction round
a perfectly conducting sphere, both ends at sea level, against a flat conducting sea (the formula of the film's ground-wave check):
W = √(πx)/t₁ · exp(−x t₁ sin 60°), x = (ka/2)^(1/3) d/a, t₁ = 1.0187930. An order of magnitude, sound from x of about 1 up. Below
x = 1 the formula falls instead of rising to the flat-sea value, so the lab draws a straight line from 0 dB at x = 0 to its −2.85 dB at
x = 1 and marks those readings "rough".

| on the page | kind | value and source |
|---|---|---|
| 186 miles; stations under 100 m; more than 1,600 m needed at each end | **measured** | Marconi lecture p.207, checked |
| 299.34 km; 1,758.4 m with 299.34 km along the sea, the page's value (the film's exact 1,757.8 m takes the half-distance as a straight tangent; 1.76 km approximate); 1,319 m with 4R/3; 71.4 / 82.4 km line of sight | **film** | recomputed in `verify_lab.py` |
| ground-wave dB at 299 km and 3,425 km for 100 / 300 / 1,000 / 3,658 m | **film** | the film's ground-wave check, recomputed to 0.06 dB |
| t₁ = 1.0187929716 (first zero of Ai′(−t)) | **modern value** | DLMF 9.9; recomputed here from the power series |
| 12,000 ft wavelength of the 1905 transatlantic aerial | **measured**, page image | Marconi lecture p.214, under Fig. 17: "gave a wavelength of 12,000 feet" |
| Earth's radius 6,371 km; mile; foot; 4R/3 | **modern value** | IUGG mean radius; 1959 mile and foot; textbook refraction |
| bulge height, mast height, length along the sea, fronts | **drawn** | the bulge and the masts share one vertical scale (ratio true), far larger than the horizontal one; front brightness a sketch |

## Device `spark`: one spark, a few swings (`index.html?d=spark`)

A straight antenna wire sparked at its foot. Each spark sets it swinging; the swing dies away. The reader picks the spark (Bjerknes's
minute gap, his 5 mm gap, or for comparison Marconi's 1909 disc discharger) and the wire length.

Controls: wire length 10–300 m; spark (minute gap / 5 mm gap / disc discharger).
Readouts: logarithmic decrement; amplitude left after each swing; periods to 1 %; band as a share of the frequency; wavelength and
frequency; share sent out as waves against the minute gap; field 1 km off per ampere at the foot.

Model: **computed** from **measured** decrements. x(n) = e^(−δn) cos 2πn; 1 % after ln 100 / δ periods; band δ/π; quarter wave, so
λ = 4L; far field E = 60 I / d, independent of L; radiated share δ_rad/δ, the ratio of the two gaps 0.26 / 0.40 = 0.65 whatever δ_rad.

| on the page | kind | value and source |
|---|---|---|
| decrement 0.26 (minute gap), 0.40 (5 mm gap), Bjerknes 1891; "the longer the spark, the more energy it consumed" | **measured** | Braun lecture p.227, checked (Bjerknes's own 1891 paper not read) |
| decrement as low as 0.02 with the disc discharger | **measured** | Marconi lecture p.217, checked by the film's fact check (page image) |
| Slaby 1897: 300 m wires on balloons, 21 km; Marconi at Spezia 15 km | **measured** | Braun lecture p.226, checked (the slider's 300 m end) |
| 17.7 / 11.5 / 230 periods; 8.3 / 12.7 / 0.6 % band | **film** | recomputed, and by a simulated train (18 / 12 / 231 periods) |
| λ = 4L; E = 60 I / d | **modern value** | textbook antenna theory; 60.000 Ω by a numerical far-field integral in `verify_lab.py` |
| speed of light | **modern value** | exact (SI) |
| time scale (one period drawn as 0.18 s), wire length on a log scale, charge and fronts | **drawn** | sketch |

## Device `braun`: the closed jar circuit (`index.html?d=braun`)

Braun's transmitter: the spark sits in a closed loop of Leyden jars and a coil; a second coil hands the swing to the antenna, which
has no spark of its own. The reader sets the coupling, the jar capacity and the antenna's tuning. The traces show V₁ (jars) and V₂
(antenna) over 60 periods; energy passes over and back.

Controls: coupling k 0.02–0.5; jar capacity 2–40 nF (antenna 500 pF); antenna's own frequency against the jar circuit's × 0.8–1.2.
Readouts: highest antenna voltage in the first 60 periods against the charging voltage; ceiling √(C₁/C₂); energy stored against
sparking the antenna itself (C₁/C₂); the two frequencies; periods for the energy to pass over and back.

Model: **computed**. Two lossless circuits, M = k√(L₁L₂); frequencies from (1 − k²)ω⁴ − (ω₁² + ω₂²)ω² + ω₁²ω₂² = 0
(f₀/√(1 ± k) when tuned); the antenna voltage by fourth-order Runge–Kutta, 200 steps a period, highest value in the first 60 periods.
Losses are left out: the lab shows where the energy goes and how much can go, not how fast the spark and radiation take it.

| on the page | kind | value and source |
|---|---|---|
| "a sparkless antenna ... from a closed Leyden-jar circuit of large capacity" | description | Braun lecture p.227, checked |
| Oberbeck's coupled pendulums; voltage raised by the ratio of the capacities; two frequencies, further apart the tighter the coupling | description | Braun lecture p.231, checked |
| 10 nF jars, 500 pF antenna | **illustrative** | the episode's example, not Braun's values |
| 0.976 / 1.026, 0.913 / 1.118, 0.816 / 1.414 f₀; beats 20 / 4.9 / 1.7 periods; step-up 4.47 | **film** | recomputed (determinant; RK4 4.469) |
| detuned antenna (L₂ × 1.2): 2.148 | **film** | the film's script check, recomputed (RK4 2.148) |
| coil spacing, glow of the charge, trace scale | **drawn** | spacing follows k as a sketch; V₂ trace shrunk by √(C₁/C₂) |

## Device `receiver`: Strasbourg 1902, the coils pulled apart (`index.html?d=receiver`)

Braun's receiving end: the antenna's coil hands the swing to a second, tuned circuit with the indicator. Pulling the two coils apart
made the indicator read more, up to a point. The reader sets the coupling on a log scale and the pair of quality factors.

Controls: coupling k 0.002–0.5 (log slider); quality factors 10 / 50 or 20 / 100.
Readouts: indicator at f₀ against the best coupling; best coupling 1/√(Q₁Q₂); peaks of the response; what pulling a little further
apart would do.

Model: **computed**, steady state. I₂ = −jωM·EMF / (Z₁Z₂ + (ωM)²), reading I₂²R₂; at f₀ greatest at k = 1/√(Q₁Q₂), relative value
(2u/(1 + u²))², u = k√(Q₁Q₂). The real incoming wave was a damped train; the film's check found the same best coupling with one.

| on the page | kind | value and source |
|---|---|---|
| summer 1902, two forts at Strasbourg; intensity rose as the coils were moved apart, then fell beyond a limit | **measured** (qualitative) | Braun lecture p.234, checked |
| Q = 10 / 50 and 20 / 100 | **illustrative** | the blog's assumed pair and the film's script check pair; Braun gives no Q |
| k_c 0.045; 0.08 at k 0.3; 0.01 at k 0.002 | **film** | recomputed 0.0447, 0.085, 0.0080 (the blog rounds 0.085 down to 0.08 and 0.008 up to 0.01) |
| two peaks from k ≈ 0.077 (Q 10 / 50) | **film** | recomputed 0.077 |
| coil spacing, needle, glow, response curve scale | **drawn** | spacing follows log k as a sketch; curve scaled to the best reading at f₀ |

## UNVERIFIED

None. The 12,000 ft wavelength was read on the page image (p.214) in the fact-check 2026-12-16.

## Not made

- Not made: C01 telegraph key sending S - no physical quantity for the reader to change; the Morse S is used as the spark rhythm in `pole`.
- Not made: C03 Hertz wave beside light - a comparison of scales, not an apparatus; light is one of the wave choices in `curve`.
- Not made: C20 the ionosphere by day and night - the film's check gives only an order-of-magnitude absorption range (5 to 132 dB), and Marconi's long-wave daytime behaviour needs an earth-ionosphere model that no checked document here carries.
- Not made: the derivation clips (Manim: the h² law, the curvature, the band, the coupled circuits) - merged into `pole`, `curve`, `spark`, `braun` and `receiver` as readouts.
- Not made: Braun's directed antennas (three-antenna array, the brick wall, the wire grating) - described in his lecture but not shown in the film.

## Checks

`verify_lab.py` (standard library only) recomputes the pole fit and its scalings, the curve geometry and the ground-wave decibels, the
spark train (also by a simulated train and its spectrum), the field integral, the coupled circuits (determinant and RK4, with the
energy kept to 1e-5), and the receiver's best coupling, peaks and splitting point. Every list with a printed count is checked with
each value deleted in turn; each model has at least one wrong input that must fail (`CTRL ok`). Hand values carry their arithmetic in
the check's name.
