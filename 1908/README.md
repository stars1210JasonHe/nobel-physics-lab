# 1908: colour photography by interference (Lippmann)

Six devices, in this order on the page: `plate` (the default), `electrometer`, `rope`, `wiener`, `holder`, `autochrome`
(`index.html?d=<key>`). All numbers are in `physics.json`, each with its source and a status word; `verify_lab.py` recomputes every
derived value from them and fails on a mismatch. Status words: PAGE IMAGE = read on the scanned page; TEXT = read in a text layer or
a born-digital article; MODERN = a present-day value; CHOSEN = picked for the drawing; UNVERIFIED = not in a checked document.

## Device `plate`: a Lippmann plate of the spectrum (`index.html?d=plate`)

A plate holding a recorded spectrum (700 nm at the left to 400 nm at the right) on a stand. The reader turns it away from the eye,
wets it (the gelatin swells), follows one spot of the band, and can light it from all around instead of from the mirror direction.

| on the page | kind | value and source |
|---|---|---|
| gelatin index 1.52 | **measured (modern, on old plates)**, TEXT | Baechler et al., *PNAS* 118 (2021) e2008819118, Materials and Methods |
| wetting: colour gone, layers "two or three times" too far apart, "one minute", colours back red, orange, green, blue, violet | **source**, PAGE IMAGE | Lippmann, Nobel lecture 14 Dec 1908, *Les Prix Nobel en 1908*, the lecture's p. 2 |
| colour only in the mirror direction, elsewhere dark brown | **source** | A. and L. Lumière's plates of 1893, *Comptes rendus* 116, p. 784 |
| "That spot now sends back" | computed | f · λ₀ · √(1 − sin²θ / n²): 550 nm at 40° → 498 nm (cyan), 25.0° inside; 420 nm swollen 1.55× → 651 nm (red) |
| "Spacing of that spot's silver layers" | computed | f · λ₀ / (2n): 550 nm → 181 nm |
| "Part of the band still visible" | computed | the recorded wavelengths whose returned light falls in 380–780 nm (MODERN convention; the eye's edge is not sharp) |
| colour names in the readout | **CHOSEN** | lower edges in nm (`colour_names`), chosen so that 498 nm reads cyan as in the film |
| lamp, eye, water sheen, colours on the plate | **drawn** | lamp and eye in mirror directions; the screen colour is one fixed wavelength-to-colour map |

Checked in `verify_lab.py`: the drying order (red first at f = 1.95, then orange, green, blue, violet, as in the lecture), the 607 nm
trap (d / cos θ instead of d · cos θ_inside), 1100 / 900 / 1650 nm for swollen plates.

## Device `electrometer`: Lippmann's capillary electrometer (`index.html?d=electrometer`)

Mercury in a conical capillary dipping into acid over a mercury pool. The reader sets the voltage making the capillary's mercury
negative, can reverse the battery, and sets the pressure on the column.

| on the page | kind | value and source |
|---|---|---|
| history: Heidelberg, doctorate 24 July 1875; Waller's heartbeat 1887 | **source** | *Les Prix Nobel en 1908*; the Academy's eulogy, *Comptes rendus* 173, p. 113; Waller, *J. Physiol.* 8 (1887) p. 229 |
| Lippmann's equation dγ/dE = −σ | **source (physics)** | the model; with V = −E, σ = C (V_max − V) |
| γ_max 0.425 N/m | **measured**, page image | Gouy, *Comptes rendus* 146 (1908) p. 1375: 43.30 mg/mm in the one-sixth acid Lippmann used |
| V_max 0.9 Daniell ≈ 0.972 V; greatest tension 1.47 × the tension with no voltage | **measured**, page image | Lippmann's thesis (1875) p. 16. The Daniell cell taken as 1.08 V: textbook range 1.07–1.10 V, UNVERIFIED |
| C 0.2877 F/m² (28.8 µF/cm²) | computed | from Lippmann's 1.47: C = 2γ_max(1 − 1/1.47)/V_max². Grahame 1947: about 18 µF/cm² cathodic, 32–34 anodic (text layer only) |
| contact angle 140°; mercury 13 546 kg/m³ | **source**, page image | NIST SP 960-17 p. 50 ("140° is often assumed", a porosimetry convention, not measured on glass); JPCRD 23 (1994) p. 809; g = 9.80665 m/s² defined |
| capillary: 20 µm radius at the mark, widening 1 µm per mm | **CHOSEN** | Lippmann's real tube dimensions are not used |
| "Meniscus from the mark" | computed | r = 2γ|cos θ| / p at fixed pressure; the maximum raises it 9.40 mm, 1 mV 19.3 µm |
| "Pressure that brings it back" | computed | 2γ|cos θ| / r_mark; 166.7 mm of mercury with no voltage |
| microscope view, wires, battery, pressure column | **drawn** | |

## Device `rope`: a standing wave on a rope (`index.html?d=rope`)

The film's opening picture. The reader sets the hand's rate and the rope's tension; a toggle draws the wave going out and the wave
coming back from the wall apart, with their sum between.

| on the page | kind | value and source |
|---|---|---|
| rope 4 m, 0.2 kg/m, damping 0.03 | **CHOSEN** | the film's rope is a sketch with no numbers |
| "Wave speed · wavelength" | computed | v = √(T/μ), λ = v/f |
| "Widest swing ÷ the hand's swing" | computed | y = Re[A sin k(L−x) / sin kL e^(iωt)], k = (ω/v)(1 − iη/2); 7.1× at 1.875 Hz, 5 N |
| "Still points", "Nearest standing rate" | computed | x = L − m λ/2; f_m = m v / (2L) |
| hand's swing | **drawn** | exaggerated; the rope's shape is to scale |

## Device `wiener`: Wiener's tilted film, 1890 (`index.html?d=wiener`)

A very thin sensitive film laid on a silver mirror at a tiny tilt. The reader picks the light and the tilt, and can look at the
wedge in sodium light.

| on the page | kind | value and source |
|---|---|---|
| set-up, stripes ½–2 mm, tilt set by sodium fringes; chemical action greatest at the antinodes | **source**, PAGE IMAGE | O. Wiener, *Annalen der Physik und Chemie* N.F. 40 (1890), pp. 210–211 and Fig. 1, p. 239 |
| sodium D 588.995 / 589.592 nm | **MODERN** | NIST Atomic Spectra Database (air); the mean 589.29 nm is used |
| "Stripes on the film, apart" | computed | λ / (2 sin α): ½–2 mm in sodium light needs 2.03′ to 0.51′ |
| "First stripe from the contact line" | computed | (λ/4) / sin α; the contact line itself stays clear (a dark plane lies on the silver) |
| the sodium fringes give the stripe spacing directly | **source**, page image | same, p. 211: "Innerhalb einer solchen Strecke ändert sich … um eine halbe Wellenlänge des Natriumlichtes" |
| the exposing light | **reader's choice** | not taken from the paper |
| tilt and plane spacing in the 3D view | **drawn** | hugely exaggerated; the strip below is at true size in mm |

## Device `holder`: the mercury holder (`index.html?d=holder`)

The plate in Lippmann's holder with mercury behind the sensitive layer. The reader picks the exposing light, the layer's thickness
and what lies behind it (mercury, air, an ideal mirror), then develops and lights it with white light.

| on the page | kind | value and source |
|---|---|---|
| continuous layer + reflecting surface (mercury) | **source** | Lippmann, *Comptes rendus* 112 (1891), pp. 274–275 |
| emulsion 4–10 µm; mercury skews red, air blue | **source**, TEXT | *PNAS* 2021 (as above), and its Fig. 4 |
| mercury n, k at 9 wavelengths, 387–775 nm | **MODERN** | Inagaki, Arakawa and Williams, *Phys. Rev. B* 23 (1981) 5246, rows copied from the refractiveindex.info table, not from the paper's own table |
| "The mirror: reflects · phase advance" | computed | Fresnel r = (n − N)/(n + N): mercury 69.6 %, 147° at 550 nm (PNAS prints 148°) |
| "Standing wave: contrast · first dark plane" | computed | 2ρ / (1 + ρ²) = 0.984; the first dark plane 164 nm from the mercury (181 nm for an ideal mirror's next one) |
| "Light sent back: peak · width" | computed | |∫₀ᶻ I(z) e^(2ik′z) dz|² in closed form (the Born approximation PNAS uses); 17.4 nm wide for 5 µm, 550 nm. Checked against Simpson's rule |
| "leans" | computed | power on the two sides of the peak within ±10 % in wavenumber: at 5 µm 1.046 (mercury, toward red), 0.945 (air, toward blue). Air leans blue at all 91 thicknesses 1–10 µm; mercury leans red at 70 of them, slightly blue at e.g. 5.5 and 7.5 µm; summed over 4–10 µm, mercury 1.032, air 0.894 |
| layer drawing, colours | **drawn** | the layer has one drawn width, so the spacing is scaled up |

Left out: absorption in the silver, multiple reflections, the reflection at the gelatin's face (a prism sent it aside), the dyes.

## Device `autochrome`: the Lumières' plate, 1904 (`index.html?d=autochrome`)

| on the page | kind | value and source |
|---|---|---|
| potato-starch grains 15–20 µm; 2000–3000 per mm²; three dyes orange-red, green, violet; reversal | **source**, PAGE IMAGE | A. and L. Lumière, *Comptes rendus* 138 (30 May 1904), pp. 1337–1338 |
| "Grains' total area ÷ plate area" | computed, **by area** | count per mm² × π d² / 4: 35 % to 94 % over the printed ranges, 60 % at 2500 and 17.5 µm |
| eye's limit 1′ | **UNVERIFIED** | the usual figure, not in a checked document |
| "One grain as the eye sees it", "vanish beyond", "grains in the finest spot" | computed | d / D against 1′; 15 µm grains vanish beyond 5.2 cm, 20 µm beyond 6.9 cm |
| dye colours, grain placement, blur, picture | **drawn** | three primaries, not the dyes' curves; one grain per cell with jitter (real grains clump); the black filler left out; brightened 2.2× |

## Not made

- Not made: N4, Denisyuk's reflection hologram - the same layer physics as `holder`, and the film gives it no number of its own.
- Not made: C01 (the lecture's projection) and C12 (the plate turned 40°) as separate devices - merged into `plate`.
- Not made: the Manim formula clips C02, C04-C11, C13-C27, C29, D1-D3, P1-P5 - derivations, not apparatus; their physics is
  computed in `plate` and `holder`, and their numbers are checked in `verify_lab.py`.

## UNVERIFIED

- the Daniell cell's volts (1.08 V, textbook range), used to put Lippmann's 0.9 Daniell into volts;
- the eye's limit of 1′ used by `autochrome`;
- PNAS prints ρ² = 50.4 % with 148°. Inagaki's R at 550 nm is 69.6 %, squared 48.5 %, so "squared twice" holds only with R = 0.71: another
  wavelength or index, INFERRED. The lab uses Inagaki's constants.

## Checks

`verify_lab.py` (standard library only) recomputes the plate's spacings, angles and drying order, the layer counts (and PNAS's 26–64
samples), the mercury mirror, the playback integral (closed form against Simpson's rule), Wiener's tilts, the autochrome fractions,
the rope's swing and still points, and the electrometer. Controls that must fail, and do: the d / cos θ trap, a whole wavelength in
place of λ/2 for Wiener's stripes, grains read as hundredths of a millimetre, the eye limit in degrees, an open rope end, the reversed
polarity of the electrometer, and others printed as `CTRL ok`.
