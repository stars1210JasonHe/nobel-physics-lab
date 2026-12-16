# 1901: Röntgen and the X-rays

Three devices, in the order of the film:

| key | `index.html?d=` | the apparatus | the reader changes |
|---|---|---|---|
| `screen` | `screen` | Röntgen's first experiment: the tube in black card, a barium platinocyanide screen, one of his objects in between | the object, the photon energy, the screen's distance |
| `tube` | `tube` | the discharge tube; electrons hit the glass and brake; the spectrum's edge | the voltage; classical expectation on/off |
| `slabs` | `slabs` | one beam through a slab of soft tissue and a slab of bone of the same thickness | the photon energy, the thickness |

## What is measured, what is computed, what is assumed, what is only drawn

### `screen`

| on the page | kind | value and source |
|---|---|---|
| "What Röntgen wrote" | **source** (his words, paraphrased) | Röntgen, *Sitzungs-Berichte der Physikalisch-Medicinischen Gesellschaft zu Würzburg* 1895, pp. 132–141: glow still noticeable at 2 m (§1, p. 132); bound book of about 1000 pages, screen still clearly lit; fir boards 2–3 cm absorb very little; the hand's bones (§2, p. 133); about 15 mm aluminium weakens it a great deal but does not put the glow out; lead 1.5 mm practically opaque (§2). The 15 mm is given in the fact-check in paraphrase; its German words are not quoted there |
| thicknesses | **source** where Röntgen gave one | fir board 2.5 cm (his "2 to 3 cm"), aluminium 15 mm, lead 1.5 mm |
| thicknesses | **ASSUMED** | the book 5 cm (about 500 leaves of 0.1 mm), a sheet of paper 0.1 mm, thin aluminium 0.5 mm, the hand 3 cm of flesh, 2 cm flesh + 1 cm bone where a bone is (all as in the film's section 1) |
| densities | **ASSUMED** | paper 0.8, wood 0.5 g/cm³; paper and wood taken as cellulose C₆H₁₀O₅ |
| densities | **source** | aluminium 2.699, lead 11.35 (NIST Table 1); soft tissue 1.06, cortical bone 1.92 (NIST Table 2, ICRU-44) |
| μ/ρ | **source** (modern tables) | NIST X-ray Mass Attenuation Coefficients (Hubbell and Seltzer): ICRU-44 soft tissue and cortical bone (Table 4); H, C, O from NIST XCOM (total with coherent scattering); Al and Pb from the NIST element tables z13 and z82: **UNVERIFIED** (see below) |
| photon energy | **ASSUMED**, a control | 20 to 150 keV, the rows of the table; default 40 keV, the film's choice: one energy standing for the 1895 tube's whole spectrum (at 40 keV Röntgen's 15 mm aluminium lets through 10 %, "weakened but not dark") |
| "X-rays getting through it" | computed | T = exp(−Σ (μ/ρ) ρ x) over the layers (narrow beam, one energy); cellulose μ/ρ = Σ wᵢ (μ/ρ)ᵢ with w = C 0.444, H 0.062, O 0.493 |
| "Screen brightness" | computed | T × (2 m / d)²: a point source at the glass spot; air not counted |
| screen colour | **drawn** | brightness painted as T^0.4 so that weak light still shows; the hand's shadow and its bones are a sketch |
| gold dots | **drawn** | each dot has its own random number and is stopped in the object when it exceeds T; speed, size and count are not physical |
| the 2 m line, the tube, the card | **drawn** | the distance is to scale with the slider (3.1 units per metre); the tube's outline is the film's, not to scale with the distance |

### `tube`

| on the page | kind | value and source |
|---|---|---|
| λ_min = hc/eV | computed | h, c, e from CODATA 2018 (exact): hc = 1239.84 eV·nm. 30 kV → 0.0413 nm, 100 kV → 0.0124 nm, as in the episode's appendix (A2.4) |
| largest photon energy, highest frequency | computed | eV, eV/h |
| electron speed | computed | K = (γ − 1) mₑc², mₑc² = 510.99895 keV (CODATA 2018); Newton's ½mv² shown next to it (4.4 % too high at 30 kV, 14 % at 100 kV, as in A1.2) |
| visible light longer by | computed | 400 nm / λ_min to 700 nm / λ_min, rounded to two figures |
| spectrum shape | **drawn**, a model | a straight line falling to zero at eV (Kramers' thick-target rule, H. A. Kramers, *Phil. Mag.* 46 (1923) 836); no absorption in the glass, no characteristic lines; height grows with V; no unit on the vertical axis |
| "classical expectation" | **drawn** | a grey dashed curve with no edge; its shape is a sketch; the readouts then say "no lower limit" |
| electrons, photons, green glow | **drawn** | electrons speed up near the cathode, then coast (as in the film; the true field shape is not modelled); their drawn speed is proportional to the computed v; photon count and direction are a sketch |

### `slabs`

| on the page | kind | value and source |
|---|---|---|
| μ for soft tissue and bone | **source** × **source** | NIST Table 4 μ/ρ (ICRU-44) at the table's nine energies 20, 30, 40, 50, 60, 80, 100, 150 keV and 1 MeV, no interpolation, × the NIST densities |
| through soft tissue / bone | computed | exp(−μx): 1 cm at 20 keV gives 41.8 % and 0.046 %, as in A3.7 |
| bone's μ over tissue's | computed | from the compound rows. **The appendix's table A4.3 sums the elements instead** (XCOM, mixture rule); the two routes differ by at most 0.05 % (at 150 keV): at 20 keV the lab shows 8.81, the appendix 8.80; at 100 keV 1.98 vs 1.99. verify_lab.py checks both |
| photoelectric share | computed | Σ wᵢ photoᵢ / Σ wᵢ totalᵢ, NIST compositions (Table 2) and XCOM per element; as in A4.3 (92 % / 68 % at 20 keV) |
| half-value layer | computed | ln 2 / μ (1.73 cm and 0.27 cm at 30 keV, as in A3.7) |
| "where the difference comes from" | computed, worded | photoelectric share of bone above 50 %: "mostly photoelectric"; 10–50 %: "both"; below 10 %: "almost all scattering by electrons" |
| gold dots | **drawn**, but sampled from the law | each dot is stopped at the depth −ln(u)/μ for its own random u, so on average the share that comes out is exp(−μx); the eight layers, the slabs' width (not to scale with the thickness) and the dots' speed are drawn |

## Checked by the fact-checker (2026-12-16)

- `mu_rho.Al`, `mu_rho.Pb` and the XCOM values: compared row by row with the NIST tables, 0 differences.
- `kramers.citation`: H. A. Kramers, *Phil. Mag.* 46 (1923) 836-871; p.869 gives the thick-target intensity proportional to N(ν0 − ν).
  Read in the scan's text layer.
- `roentgen_1895.aluminium_mm` = 15: on the p.133 page image, "Eine ca. 15 mm dicke Aluminiumschicht ...".
- The book sentence starts at the foot of p.132 and runs onto p.133.

## Not made

- Film section 4, the atom-scale picture (one electron swings past a nucleus and gives off a photon): a model picture, not an
  apparatus; how much energy each electron's photon takes is not a function of its path (the film draws it), so a slider would show a
  made-up number. Its one physical content, hν ≤ eV, is the `tube` device.
- Film section 5, the five atoms H, C, O, P, Ca taking up low-energy photons: a model picture; its numbers (the photoelectric share)
  are a readout of `slabs`.
- The derivations (Manim, section 5½) and the formula animations: formula animations, not apparatus.

## Checks

`verify_lab.py` (stdlib only) reads physics.json and recomputes: the compositions add up to 1 (each element deleted must fail); the
mixture rule rebuilds the bone and tissue rows within 1 % (tissue's fractions must not rebuild bone); λ_min and ν_max at 30, 50,
100 kV (a doubled h must fail); the electron speed and Newton's overshoot (Newton's formula must not give 0.328); the appendix's
transmissions, half-value layers, ratios and photoelectric shares (μ/ρ used without density, swapped densities and bone without
calcium must fail); the film's section-1 transmissions at 40 keV to their printed figures; Röntgen's words as inequalities at 40 keV
(lead with aluminium's density, and the same words at 20 keV, must fail); lead's K edge between 80 and 100 keV. It writes
`derived.json`.

The table numbers in physics.json were also compared, outside this folder, number by number (281 of them) against the archived NIST
pages by a parser, with two planted wrong values that it caught.
