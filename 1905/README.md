# 1905: Lenard, cathode rays

Four devices from the film, in the order the blog first shows them (`index.html?d=<key>`; the first is the default):

| key | apparatus (film clips) | the reader changes | the page computes |
|---|---|---|---|
| `window` | Lenard's tube with the aluminium window and the observation chamber (w1, d3, m5; t2 the tube) | tube voltage 4-30 kV, foil thickness, air pressure in the chamber, distance to the screen | speed, share through the foil, 1/e length in the chamber, share reaching the screen, foil mass per cm² |
| `deflect` | the chamber between a magnet and two charged plates (d1, d2, d4, t3) | voltage, magnetic field B, electric field E, electrons or hydrogen ions | speed, spot up/down in mm (or "hits the wall"), radius in the magnet alone, E = vB, charge per mass (E/B)/(rB) |
| `absorb` | three foils, aluminium, silver, gold, with a screen behind each (e1, e3; u4 Hertz's leaf) | voltage, aluminium thickness, equal thickness or equal mass per cm² | thickness, mass per cm² and share through for each metal; κ = absorbing power / density |
| `photo` | metal plate, lamp, collector with a reverse voltage (p7, v8, q9, z10) | wavelength, metal, brightness, reverse voltage | hν, greatest kinetic energy hν − W, greatest speed, stopping voltage, electrons reaching the collector, longest wavelength that works |

`devices/kit.js` holds the physics and drawing helpers the four share; it is not a device.

## Models

- **Speed** from the voltage, with relativity: eV = (γ − 1) m c², m c² = 510.99895 keV (CODATA 2018). 30 kV gives 0.328 c; Lenard
  says about one third (lecture pp. 116, 120).
- **Absorption** (Lenard's first approximation): rays still at full speed fall as exp(−αx). A gas at p mm of mercury: α = α₁ₘₘ(V) · p,
  with α₁ₘₘ for air from Lenard's Table XXXVI. A solid of density ρ: α = κ(V) ρ, κ(30 kV) = 3200 cm²/g (Lenard's own ratio), and κ
  changes with voltage as air's α does (Lenard 1895: air and aluminium change alike with speed). Between 1000, 4000 and 30 000 V the
  lab interpolates α as a power of V: **inferred**. Its check: 2 % slower at 30 kV gives 11.9 % more absorption; Lenard says about
  10 % (1903, p. 714).
- **Deflection**: relativistic Lorentz force q(E + v × B), uniform fields over the drawn field region, straight flight after it.
  Traced in small steps; `verify_lab.py` traces it again independently and compares with the exact circle.
- **Photoelectric effect**: Einstein 1905, K_max = hν − W, U₀ = K_max / e; brightness sets only the number.

## What is measured, what is computed, what is modern, what is only drawn

| on the page | kind | value and source |
|---|---|---|
| "about one third of light", "about 30 000 V", "about 1000 times the hydrogen ion" | **measured** (Lenard's words) | Lenard, Nobel lecture 1906, pp. 116, 120 (CHECKED in the episode's page check of pp. 112-128) |
| foil 0.000715 g/cm², 0.00265 mm, 7.7 × ordinary leaf, bore 1.7 mm | **measured** | Lenard, *Wied. Ann.* 51 (1894) p. 227 (page image read for this lab: UNVERIFIED) |
| "nearly a decimetre" in air; "over metres" in vacuum | **measured** | same paper pp. 226 (CHECKED in the episode's source list), 227; lecture p. 114 "several meters" (CHECKED) |
| air α at 1 mm: 3.9 (1000 V), 0.85 (4000 V), 0.0050 (30 000 V) /cm | **measured** | Lenard, *Ann. d. Phys.* 12 (1903) p. 732, Table XXXVI (page image: UNVERIFIED) |
| κ = 3200 cm²/g at 30 kV | **measured** | same, p. 730 footnote 2, citing *Wied. Ann.* 56 (1895) p. 274 (page image: UNVERIFIED) |
| speeds, shares, lengths, radii, E = vB, e/m, hν, K_max, U₀ | **computed** | from the models above |
| densities Al 2.699, Ag 10.50, Au 19.32 g/cm³ | **modern** | NIST X-ray Mass Attenuation Coefficients, Table 1 (UNVERIFIED) |
| work functions Zn 4.33, Al 4.25, C 4.65, Na 2.75, Cs 1.95 eV | **modern** | Tran et al. 2019 (arXiv 1902.07811) Suppl. Table 1, polycrystalline experiment column, from Michaelson 1977, Kawano 2008, CRC. Zn CHECKED (physics check v0.1); the others UNVERIFIED |
| field region 6 cm from 2 cm, screen 30 cm, plates 3 cm apart, chamber radius 3.5 cm | **assumed** | a drawn chamber, not Lenard's dimensions |
| even spread of photoelectron energies from 0 to K_max | **assumed** | as the film draws it; real spectra are not even |
| tube, dot speeds, dot counts, air molecules, scatter of the rays sideways, screen brightness curves, foil thickness in `absorb` | **drawn** | each device's foot says which; the dots that stop are sampled from the computed share |

### Checked on page images (fact-check 2026-12-16)

- 1894 p. 227: cathode an aluminium disc of 12 mm, hole 1.7 mm, foil 0.000715 g/cm², 0.00265 mm, 7.7 ×, "meterlangen Strecken".
- 1894 p. 247: residual gas 0.000009 mm of mercury; the next sentence says the mercury vapour from the pump is about 100 times more
  (0.001 mm). The `window` notes say so.
- 1903 pp. 714, 730, 732, 733: "2 % slower, about 10 % more", 3200, Table XXXVI with Strutt's mean 5.30 of 14 ratios, 13.5 and 5.0.
  The CO₂ value 0.0067 comes from *Wied. Ann.* 56 Tab. IV p. 263.
- 1902 p. 160, Table VII (carbon-arc light): 1.06, 1.0, 1.0, 1.05 V at 5, 10, 25, 40 mm (at 25 mm, 1.06 with the magnet on). The
  plate material is not given on that page.
- 1902 p. 170: "3 Volt (= 8·10⁷ cm/sec)" is Lenard's conversion with his own e/μ = 10⁷; with today's e/m it is 1.03 × 10⁸ cm/s.
- NIST densities (Al, Ag, Au, Pt) and the work functions Zn, Al, C, Na, Cs (Tran 2019 pp. 22-23).

### Still UNVERIFIED

- Gas densities at 0 °C (CRC standard values, used only in `verify_lab.py`).

## Not made

- Not made: e2 two crossing beams - nothing to change; beams pass through each other, no quantity.
- Not made: e4 platinum block - one estimate (1 mm³ of platinum holds its matter in about 10⁻⁹ of the space), no control that changes physics.
- Not made: f6 Lenard's atom (dynamids) - a model picture, not an apparatus.
- Not made: d5 electron and hydrogen atom side by side - a size picture; the electron's charge per mass is in `deflect`.
- Not made: q9 light in portions - merged into `photo` (the hν readout and the energy bars).
- Not made: the film's Manim formula sections - formulas, not apparatus.
- Merged: t2 and t3 (the discharge tube, plates and coils) into `window` and `deflect`; d4 (the balance) is the E = vB readout of
  `deflect`; u4 (Hertz's leaf) into `absorb`.

## Checks

`verify_lab.py` (standard library only) reads `physics.json` and recomputes: the speed at 30 kV; the blog's v = E/B, e/m = v/(rB),
9.6 × 10⁷ C/kg for hydrogen, γ at c/10 and c/3; the deflect trajectory against the exact circle, the balance E = vB, the e/m read at
balance (e/(γm), 1735 × hydrogen); the e/m Lenard's own speed column implies (0.92-1.12 × 10¹¹ C/kg, so "about 1000 times"); the
ratio 3200 against air's density; the radium calculation on p. 733 and the radium row from it; the power-law interpolation against
p. 714; the foil thickness and what gets through it at 30 kV and 4 kV; the chamber lengths; the three metals at equal thickness and
equal mass; the film's zinc numbers at 254 nm, thresholds, the slope h/e. Every kind of check has a control that must fail (a doubled
h, Newton's momentum instead of relativity, E = vB/γ, r in centimetres, log10 for ln, a straight-line interpolation, silver's density
for the foil, a law per thickness, today's e/m in Lenard's table, the hydrogen column against 3200, and more), printed `CTRL ok`. No list
in this lab carries a printed mean or count (Strutt's 14 ratios are not printed), so no deleted-value controls apply. The JavaScript
trajectory in `devices/kit.js` was compared with the Python one: they agree within 0.05 % at 30 kV.

## Known limits

- In air at atmospheric pressure the model's 1/e length at 30 kV is 0.26 cm; Lenard saw the rays over nearly a decimetre (1894).
  Lenard's α counts only rays still at full speed; rays that were slowed or turned aside go on, and they are not in the model. The page
  says so.
- Lenard's speed column for slow rays is about 1.3 × below today's √(2eV/m): he used e/m ≈ 1.0-1.1 × 10¹¹ C/kg (also in 1902). The lab
  computes speeds with today's e/m.
- (E/B)/(rB) is e/(γm), about 6 % below e/m at 30 kV; the page shows this value as measured that way.
- The work function depends on the surface, and the contact potential between the plates is not modelled.
