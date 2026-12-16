# 1911: Wien, the laws of heat radiation, the displacement law

Five devices. The page order is `cavity` (the default: the black body itself), then `box`, `mirror`, `sun`, `reststrahlen`, in the
order they come up in the film. All numbers are in `physics.json`; `verify_lab.py` recomputes every derived value from it and fails on
a mismatch (see Checks).

Status words used below and in `physics.json`:
**checked** = read on the page image of the printed source in the film's source check;
**TEXT** = read in a web transcription (the Nobel lecture's English full text), page image not read for this lab: treat as UNVERIFIED;
**modern value** = today's constant;
**UNVERIFIED** = not traced to a checked document.

Every "share" on these pages is a share of radiated **energy** (power per wavelength integrated over the band), not of photon number.
No fraction by atoms, mass or volume is used anywhere in this year's lab.

## Device `cavity`: a small hole in a hot cavity (`index.html?d=cavity`)

A hollow sphere wound with a heating coil, cut open to show the light inside, a small hole, a prism and the spectrum on a strip, a
bolometer that can be moved along it, and Planck's curve (with Wien's 1896 formula dashed) on a chart.

Controls: wall temperature 300–3500 K; wavelength at the bolometer 0.5–18 μm.
Readouts: brightest wavelength (2897.77 ÷ T); power out of the hole per cm² (σT⁴); share in visible light (0.38–0.75 μm); at the
bolometer Wien's formula ÷ Planck's (1 − e⁻ˣ); the c that Wien's formula needs there, beside Lummer and Pringsheim's 1899 value.

Model: **computed**, Planck's law with today's exact constants; the bolometer column compared with **measured** 1899 values.

| on the page | kind | value and source |
|---|---|---|
| h, c, k | modern value | 2019 SI, exact; c₂ = hc/k = 14,387.77 μm·K |
| b = 2897.77 μm·K, σ = 5.670374 × 10⁻⁸ W m⁻² K⁻⁴ | modern value | NIST CODATA 2018 (exact) |
| peak x = 4.96511 (per wavelength), 2.821439 (per frequency) | computed | roots of x = 5(1 − e⁻ˣ), x = 3(1 − e⁻ˣ) |
| 3000 K: peak 0.966 μm, 10.9 % visible (0.38–0.75), 8.1 % with 0.40–0.70 | computed | the band is a **convention**, not a measurement |
| doubling T: area × 16, peak height × 32 per wavelength, × 8 per frequency | computed | the film's section 4g |
| Wien ÷ Planck: 0.993 at the peak, 0.632 at λT = c₂, 0.393 at λT = 2c₂ | computed | 1 − e⁻ˣ |
| Lummer and Pringsheim 1899, p. 36 Table II: λ 1.21 / 1.96 / 2.20 / 3.68 / 4.96 μm; c 13510 / 13810 / 14240 / 14800 / 16510; C·10⁻¹¹ 1067 / 1219 / 1449 / 1771 / 2261 | **measured** | *Verh. d. Deutsch. Phys. Ges.* 1 (1899), pp. 23–41. All five columns checked on the page image (fact-check 2026-12-16) |
| c = 5A = 14395 from the displacement law | **measured** | same, p. 35, checked |
| model c at the bolometer, c₂ / (1 − e⁻ˣ) | computed | the c that makes Wien's formula match Planck's local slope at that λ, T |
| sphere, coil, prism, strip, dots inside, colours | **drawn** | colours are a fit to black-body colours; the strip's infrared part drawn dull red so it can be seen; dot count by device speed |

Model against measurement: Planck can never give a c below c₂ (the model's c is c₂/(1 − e⁻ˣ) ≥ c₂), yet the 1899 table prints 13510 at
1.21 μm. The 1899 values came from fits over temperature ranges; the device shows the two side by side and does not reconcile them.

## Device `box`: Wien's mirror box (`index.html?d=box`)

A sealed box with perfect mirrors for walls, holding black-body light. The reader sets the starting temperature and pushes the walls
in slowly; the toggle fills the box with a one-atom gas instead.

Controls: temperature before the squeeze 300–3000 K; side of the box 0.25–1 m (1 m at the start); gas instead of light.
Readouts: temperature now; volume; side × temperature; brightest wavelength before → now; energy density · light pressure;
work done on the walls (= energy the light gained).

Model: **computed**. dU = −p dV with U = aT⁴V, p = u/3, gives VT³ constant, so side × T constant and λT constant; a = 4σ/c.
Gas: VT^(3/2) constant (γ = 5/3).

| on the page | kind | value and source |
|---|---|---|
| p = u/3 | computed | Maxwell (a beam head on: p = u), averaged over all directions; Boltzmann, *Wied. Ann.* 22 (1884) pp. 291–294 |
| one eighth of the volume: T × 2, waves × ½; half the volume: T × 1.260, waves × 0.794 | computed | the film's section 4f |
| one-atom gas, half the volume: T × 1.587 | computed | γ = 5/3, modern value |
| u(1000 K) = 7.566 × 10⁻⁴ J/m³, p = 2.522 × 10⁻⁴ Pa | computed | aT⁴ |
| work aT₀⁴(1/s − 1) per m³ of start | computed | ∫p dV, checked against U(end) − U(start) |
| the 1 m starting cube | **drawn** | the film's choice; the laws do not depend on it |
| dots, standing wave of 5 half waves, arrows, spectrum scale | **drawn** | dot count stays constant (photon number ∝ VT³ stays the same); arrow length on a log scale; both spectra on the present curve's scale |

## Device `mirror`: light off a moving mirror (`index.html?d=mirror`)

A mirror on a rail with light falling on it at an angle; the reflected light leaves with a different wavelength. Above it, a lamp
moving at the same speed, for comparison.

Controls: mirror speed toward the light −10 % to +10 % of c; angle of incidence 0–80°; incoming wavelength 400–700 nm.
Readouts: reflected wavelength (exact); Wien's 1894 first-order value; change of wavelength for the mirror and for a source at the
same speed (and their ratio, near 2); angle of reflection; frequency factor.

Model: **computed**. Mirror moving along its normal toward the light at βc: frequency × (1 + 2β cos α + β²)/(1 − β²);
cos α′ = ((1 + β²) cos α + 2β)/(1 + 2β cos α + β²) (Lorentz transformation, today's form). Source column: λ(1 − β), the lecture's
first-order statement.

| on the page | kind | value and source |
|---|---|---|
| λ₁ = (c + 2v cos α)/c · λ₀ | **measured** (a printed formula) | Wien, *Ann. Phys. Chem.* (N.F.) 52 (1894) pp. 132–165, p. 152, checked |
| its sign: v > 0 = mirror moving away | INFERRED | the page gives v no direction; with the plus sign the wave lengthens for v > 0 |
| "the change is twice as great" | TEXT | Wien, Nobel lecture (11 Dec 1911), English translation, web text |
| 1 % of c: mirror × 1.0202 (first order 1.0200), source × 1.0101 | computed | the film's section 4d |
| mirror, rail, wave lengths, colours | **drawn** | the waves' lengths are true to each other, not to scale (550 nm drawn 0.5 units); the colours are a sketch |

## Device `sun`: taking the sun's temperature (`index.html?d=sun`)

Sunlight through a prism onto a screen with the black-body curve. The reader sets where the measured spectrum is brightest and which
constant to divide by.

Controls: brightest wavelength 0.30–1.20 μm (starts at Very's 0.532); constant: Wien's about 2940 or today's 2897.77.
Readouts: temperature = constant ÷ wavelength; the same with the other constant; Wien's printed figure for the nearer observation;
the visible share at that temperature; where the same spectrum peaks per frequency.

Model: **computed**, the sun as a black body.

| on the page | kind | value and source |
|---|---|---|
| peak 0.532 μm (Very), 0.433 μm (Abbot and Fowle); 5530° and 6790° | TEXT | Wien, Nobel lecture (11 Dec 1911), English translation, web text. UNVERIFIED on a page image |
| his constant about 2940 μm·K | computed | 5530 × 0.532 = 2942, 6790 × 0.433 = 2940; where he took it from is not checked |
| with 2898: 5447 K, 6693 K | computed | 2898 ÷ 0.532, 2898 ÷ 0.433 |
| sun's effective temperature 5772 K, peak 502 nm per wavelength, 883 nm per frequency | UNVERIFIED (5772); computed (502, 883) | IAU 2015 nominal value, recalled, not traced in this lab |
| sun's texture and colour, the prism's spread | **drawn** | colour a black-body fit; the band behind the prism drawn on the chart's linear scale (a real prism spreads light unevenly) |

Model against the lecture: 2940 ÷ 0.532 = 5526 K against his printed 5530 (his constant was rounded; the page gives the temperatures,
not the constant).

## Device `reststrahlen`: Rubens and Kurlbaum's long waves (`index.html?d=reststrahlen`)

The black body K, a water-cooled double diaphragm, a second diaphragm and shutter, several rock-salt plates that keep only the
51.2 μm "residual rays", a concave mirror, a thermopile and a galvanometer. The reader sets the black body's temperature and where
the formulas are matched to the measurement.

Controls: black-body temperature −188 to 1500 °C; formulas matched at 1000 °C (the paper), 1500 °C or 500 °C.
Readouts: galvanometer by Planck's formula (model); by Wien's formula (model); Table II's nearest row (measured · Wien · Planck as
printed); that row's measured ÷ Wien; Wien's ceiling at infinite temperature (model · printed 194).

Model: **computed** from **measured** coincidence points: deflection = k (E(T) − E(293 K)) at 51.2 μm, zero at +20 °C, k fixed at
the match row; E by Wien e^(−c₂/λT) or by Planck 1/(e^(c₂/λT) − 1), today's c₂.

| on the page | kind | value and source |
|---|---|---|
| λ = 51.2 μ (rock salt), zero at +20°, all columns 132 at +1000° | **measured** | Rubens and Kurlbaum, *Sitzungsber. Preuss. Akad. Wiss. Berlin* 1900, pp. 929–941, p. 941 Table II, checked |
| rows −188 (−20.6 / −107.5 / −21.9), +20, +1000, +1500 (196.8 / 147.5 / 200) | **measured** | same, checked |
| rows −273, −80, +250, +500, +750, +1250; Wien 194 at infinite temperature; "1474°, 194 mm" | **measured** | same page, checked cell by cell (fact-check 2026-12-16) |
| "only about a fifth of the calculated" at liquid-air temperature | **measured** | same, p. 941, checked |
| apparatus K, D₁ water-cooled, D₂, shutter, plates, M, thermopile | description | same, pp. 933–934 |
| −188 °C: Wien ÷ Planck 4.863; +1500 °C: 0.740; matched at 500 °C instead: 3.16 | computed | the film's section on the liquid-air row |
| absolute temperature = °C + 273 | **measured** | the table's own column (85, 293, 1273) |
| number of plates (4), the path, dots, dial scale | **drawn** | the rock-salt count is on p. 935, not read; dots follow Planck's sign and size |

Model against measurement: with today's c₂ the model differs from the printed formula columns by up to about 2.5 % (−188 °C, Wien:
109.3 against 107.5; +500 °C, Wien: 98.4 against 96). The paper's own constant is not used.

## Not made

Not made: C24, C24r, C71 (Wien's 1896 model of a Maxwell gas emitting light) - a derivation with no constants to set; inventing them would fill a device with made-up values.
Not made: C12, C12r (the filter argument for one curve at every temperature) - an argument, no quantity the reader could change; the result is `cavity`'s curve.
Not made: C51 (four samples glowing differently) - the emissivities would be invented.
Not made: C75 (near-field radiation, "up to a thousand times") - its constants would be invented; the figure comes from a 2009 paper not checked here.
Not made: C60, C42r (stars of different colours) - their temperatures are schematic; the same method is `sun`.
Not made: C70 (the second law), C01, C28 (maps), C37 (nominations) - no apparatus.
Not made: the fluorite residual rays of the same paper - their wavelength is not in the checked documents.
Not made: Lummer and Pringsheim 1900, 12–18 μm deviations - the per-wavelength values are not in the checked documents.
Not made: C04, C07, C10, C13, C18, C20, C22, C23, C25, C27, C32, C38, C39, C41, C42 (Manim formula clips) - derivations; their numbers are readouts of `cavity`, `box`, `mirror`, `sun` and `reststrahlen`.

## Checks

`python verify_lab.py` (stdlib only) recomputes from `physics.json`: c₂ from h, c, k; both peak roots; b and σ against NIST; the
visible share by series (3000 K in both bands, 5772 K) and, at 3000 K, by a numeric integral as a second route; the doubling factors; Wien ÷ Planck; the 1899
table (c from the displacement law, the model c at each column, its slope by finite differences); the mirror-box squeeze by step
integration against VT³ constant, the gas, u and p at 1000 K, the work integral; the moving mirror's closed form against a Lorentz
transformation at 30 speed and angle pairs, 1.0202 / 1.0200 / 1.0101, the 1894 first order, and a slow-squeeze simulation reflection
by reflection; the sun's implied constant, 2898-based temperatures, 502 and 883 nm; every Table II row against both models, the
"fifth", the blog's 4.863 / 0.740 / 3.16, and Wien's ceiling against 194. Controls (each wrong input must be rejected, and is;
15 `CTRL ok` lines): the per-frequency root in place of the per-wavelength one for b; k³ for k⁴ in σ; an area going as T⁵; Wien's
curve in place of Planck's for a band share; radiation following Wien's formula (the fitted c would stay flat); p = u instead of u/3;
the gas law for light; a mirror moving away for one coming closer; a source's (1 − β) as the mirror's first order; a source's factor
per reflection in the squeeze simulation; today's constant for Wien's printed temperatures; the per-frequency peak between the two
observations; Wien's and Planck's columns swapped; λ = 24 μm instead of 51.2; matching at 500 °C reproducing the 1000 °C ratio.
No list in this year's sources prints a mean or a count, so there is no deletion control.
Last line: `RESULT ALL PASS (0 failures)`.

## Checked on page images (fact-check 2026-12-16)

- Lummer and Pringsheim 1899, p. 36 Table II: all five columns, including 1.96, 2.20, 3.68 μm.
- Rubens and Kurlbaum 1900, p. 941 Table II: every row used, Wien's 194 at infinite temperature, and "bei 1474° beobachtete Ausschlag
  von 194mm". The 500 °C match option uses the +500 row's measured 64.5.

## Still UNVERIFIED

- Wien's Nobel lecture: no page image found (the official PDF link is broken; the printed volumes were not reachable); the web text
  is self-consistent (5530 × 0.532 = 2942, 6790 × 0.433 = 2940).

- Wien's Nobel lecture figures 0.532, 0.433, 5530, 6790 (web text, not a page image).
- The sun's effective temperature 5772 K (IAU 2015, recalled).
