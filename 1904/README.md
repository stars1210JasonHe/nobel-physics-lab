# 1904: the density of nitrogen

Device `globe` (`index.html?d=globe`): the same glass globe filled with nitrogen and weighed. The reader picks where the nitrogen came
from (air, or a compound) and how it was made, sets the temperature and the pressure, and can pass the gas over hot magnesium,
which takes the nitrogen out.

## What is measured, what is computed, what is only drawn

| on the page | kind | value and source |
|---|---|---|
| "grams per litre at standard: Rayleigh" | **measured**, reduced by the paper's own rule | Rayleigh and Ramsay, *Phil. Trans. R. Soc. A* 186 (1895), pp. 187 and 189, weights of the gas in the globe as weighed: air 2.3103 / 2.3100 / 2.3102 g (hot copper 1892, hot iron 1893, ferrous hydrate 1894); compounds 2.3001 / 2.2990 / 2.2987 / 2.2985 / 2.2987 g (nitric oxide, nitrous oxide, ammonium nitrite purified at a red heat, urea, ammonium nitrite purified in the cold), mean 2.2990. p. 189: add 0.0006 g (the globe shrinks when exhausted), then multiply by 1.2572 / 2.3108 to get grams per litre at standard conditions |
| standard conditions | **source** | gas at 0 °C, 760 mm of mercury at 0 °C, Paris gravity: Rayleigh, *Proc. R. Soc.* 53 (1893) p. 134, read in *Scientific Papers* vol. 4, art. 201, pp. 50-51. The pressure slider is in these mm |
| ammonia row | **measured, no weight** | "about one-half per cent" lighter; no globe weight printed. Rayleigh, *Proc. R. Soc.* 55 (1894), p. 340 |
| globe volume 1.8365 L | computed, **partly inferred** | 0.99914 × 2.3108 / 1.2572. The 0.99914 reduces the 1893 weighing conditions (762.511 mm of mercury at 14.85 °C, gravity at 51° 47') to standard (same source; recomputed here as 0.99912). That the 1895 weights were taken under those conditions is INFERRED from their use of the 1893 ratio; without it the volume is 0.09 % larger. This changes only the grams, not the densities or the differences |
| "gas in the globe (model)" | computed | 1.2511 g/L × 1.8365 L × (p / 760 mm) × (273.15 K / T); for nitrogen from air × 1.00504 (argon share below) |
| "grams per litre at standard: model" | computed | 1.2511 g/L for nitrogen from compounds; 1.2511 × 1.00504 = 1.2574 g/L for nitrogen from air |
| argon share 1.18 % | **modern value**, not 1894 | argon / (nitrogen + argon) in today's dry air: 0.934 / (78.084 + 0.934). Rayleigh's two densities imply 1.14 % |
| "heavier than compound nitrogen" | computed | model mass minus compound mass at the same T and p |
| residue 21.7 mL | computed | 1.18 % of the globe volume; argon at the set T and p before the magnesium |
| balance pointer | **drawn** | its tilt is the computed difference, exaggerated many times so that milligrams show |
| molecules | **drawn** | blue capsules = nitrogen, gold balls = argon; count ∝ p/T, argon at its true share (rounded, at least one); speed ∝ √T. Each ball stands for ~10²⁰ molecules |
| hot magnesium | **drawn** | an orange glow; the nitrogen fades out over ~1.5 s, the argon stays |

**The model and the measurement differ, and the page shows both.** Nitrogen from air: the model gives 1.2574 g/L, Rayleigh 1.2572
(his three methods 1.2571 to 1.2573). The model uses today's argon share, so it is not a reconstruction of 1894.

Not modelled: the oxygen, carbon dioxide and water Rayleigh removed before weighing; the buoyancy and temperature corrections he
applied; the other noble gases in air (neon, helium, about 0.002 %).

## Checks

`verify_lab.py` recomputes every row above from `physics.json` (globe volume, model mass, the gap, the argon share implied by
Rayleigh's densities, the residue) and fails on a mismatch. Its controls: an argon share of 0.5 % and an argon molar mass of 32 g/mol
must both fail, and do.

# More devices from the film

The page order is `globe`, `furnace`, `sky`, `match`, `kundt` (the order they come up in the film). The numbers for all four are in
`physics.json` (sections `ammonia_method`, `sky`, `colour_match_1881`, `sound_1895`) and `verify_lab.py` checks them (sections 6 to 9).
TEXT-LAYER means the number was read from an OCR text layer of the scanned page, not from the page image: treat it as UNVERIFIED.

## Device `furnace`: the ammonia method (`index.html?d=furnace`)

Air, or pure oxygen from a cylinder, carries ammonia over red-hot copper; the oxygen and the ammonia's hydrogen burn to water, an acid
tube takes the water, and the nitrogen goes on to the globe. The reader sets how much of the oxygen comes from the cylinder, and can
add hydrogen before the furnace.

| on the page | kind | value and source |
|---|---|---|
| "1892, with air: about 1/1000" | **measured** | Rayleigh, *Nature* 46 (1892) pp. 512-513 |
| "1894, with pure oxygen: about one-half per cent"; "about one-seventh" from ammonia with air | **measured** | Rayleigh, *Proc. R. Soc.* 55 (1894) p. 340 |
| hydrogen test | **measured** | same, pp. 343-344: enough hydrogen for 4 % lighter; weighed with hydrogen 2.30986 and 2.31010 g, without 2.31017 and 2.31001 g. 4.3 % by volume is computed (0.043 × 26 / 28 ≈ 4 %), not printed |
| share of the nitrogen from the ammonia | computed | 4 NH₃ + 3 O₂ → 2 N₂ + 6 H₂O: 2/3 N₂ per O₂ from the ammonia; air brings (78.08 + 0.934) / 20.95 = 3.7716 N₂ + Ar per O₂. Share = (2/3) / ((1 − q) × 3.7716 + 2/3); 1/6.66 with air |
| air composition 78.08 / 20.95 / 0.934 % | **modern value** | NASA Earth Fact Sheet (today's air) |
| argon in it, "lighter than nitrogen from air" | computed | argon (1 − share) × 1.18 %; density 1.2511 × (1 + argon × (M_Ar / M_N2 − 1)) g/L, the globe's model; mg = gap × 1.2511 g/L × 1.8365 L |
| molecules, flash, pointer | **drawn** | counts and speeds are a sketch; the spare ammonia is shown so it can be seen; the pointer exaggerates the gap, its gold marks are 1/1000 and 1/200 |

**Model and measurement differ.** With air the model gives 0.075 % (1/1329), Rayleigh "about 1/1000"; with pure oxygen the model gives
0.501 %, Rayleigh "about one-half per cent". The model's share from ammonia with air (1/6.7) agrees with his "about one-seventh". The
air case is about 25 % short of his figure. The model uses today's air and burns exactly by the reaction; why the 1892 gap was larger
is not resolved here.

## Device `sky`: why the sky is blue and the setting sun red (`index.html?d=sky`)

A dome of sky around one person. The reader sets the height of the sun and can switch to "every colour scattered alike".

| on the page | kind | value and source |
|---|---|---|
| the λ⁻⁴ law | **source** | Rayleigh (as J. W. Strutt), *Phil. Mag.* 41 (1871) pp. 107-120, 274-279, 447-454; air molecules alone: *Phil. Mag.* 47 (1899) pp. 375-384 |
| scattering depth of the air at 650 / 550 / 450 nm: 0.04924 / 0.09721 / 0.2214 | **modern value**, UNVERIFIED | Bucholtz, *Appl. Opt.* 34 (1995) 2765, table 4 (not re-read from the page); a second formula (Hansen–Travis form, quoted in Bodhaine et al. 1999) agrees within 0.2 %, checked in `verify_lab.py` |
| air mass along the sun's road | **modern formula**, UNVERIFIED | Kasten and Young (1989): m = 1 / (cos z + 0.50572 (96.07995 − z)^−1.6364) |
| ozone 300 DU, cross sections 2.44 / 3.28 / 0.167 × 10⁻²¹ cm² | **modern value**, UNVERIFIED | Serdyuchenko, Gorshelev et al. (2014) data set; layer at 22 km |
| "Air on the sun's road", "Sunlight left", "Sky straight up: blue ÷ red", "Scattered: blue ÷ red" | computed | single scattering, see `physics.json` `sky.model`; (650/450)⁴ = 4.35 |
| dome colours, exposure | **drawn** | the dome is cut open toward the viewer; the screen brightness adapts part of the way, as an eye does |

Left out: light scattered more than once, dust and water. They make real sunsets redder and wider than this one.

## Device `match`: Rayleigh's colour match (`index.html?d=match`)

His second instrument: one slit, a double-image prism making two oppositely polarised spectra (red from one, green from the other), a
Nicol with a circle of 100 divisions, and a yellow from a side slit to compare. The reader turns the Nicol and picks whose eye the field
of view is drawn for.

| on the page | kind | value and source |
|---|---|---|
| Rayleigh 3.13, F. M. Balfour 1.50 (r/g in units of R/G) | **measured** (page image) | Rayleigh, "Experiments on Colour", *Nature* (1881); *Scientific Papers* vol. 1, art. 77, p. 547 |
| 23 men: 16 agree, 7 differ; 7 women all agree | **measured** (page image) | same, pp. 545 and 547 |
| of the 7: 5 like Balfour, 2 the other way | **measured**, page image | same, p. 547 |
| Hart "requires much more red ... in the ratio of about 2.6 : 1" | **measured**, page image; read as Hart's red against Rayleigh's (r/g = 8.1) is **inferred** | same, p. 547 |
| circle of 100 divisions; green out at 0 and 50, red at 25 and 75; observers differ by 2 or 3 tenths | **measured**, page image | same, p. 546 |
| "Red ÷ green at the eye", match readings 8.19 and 10.90 | computed, **INFERRED** | Malus's law r = R cos²θ, g = G sin²θ, θ = 3.6° × reading; the paper says only "calculated from the laws of double refraction" |
| "a match" | computed | within 0.3 division of the observer's reading |
| colours in the field, the box | **drawn** | a screen cannot show the sodium line; the mixture is held at the yellow's brightness; an observer's view is r/g × 3.13 / his number |

## Device `kundt`: the speed of sound in argon (`index.html?d=kundt`)

Kundt's dust tube, air and argon side by side, one rubbed rod giving the same pitch to both. The reader picks one of three measurements,
whether argon is one atom (f = 3) or two (f = 5), and the temperature.

| on the page | kind | value and source |
|---|---|---|
| half-waves: narrow tube (2 mm, 6 Dec 1894) air 19.60 (series I, 3 observations; series II, 2 observations: 19.59), argon 18.16 / 18.14 / 18.02 / 18.04 / 18.03, mean 18.08; wide tube (8 mm) air 34.62, argon 31.64 | **measured**, page image | Rayleigh and Ramsay, *Phil. Trans.* A 186 (1895) pp. 229-231 |
| 19 March 1895: 11 air readings (mean 34.23), 11 argon readings (mean 31.68), 11.20 and 11.49 °C, density 19.94, ratio 1.659 | **measured**, page image | same, Addendum pp. 239-240 |
| ratios 1.644 / 1.641 / 1.629 / 1.659, mean 1.643, 1.648 without the third | **measured** (page image) | same, p. 239 |
| air's ratio 1.408 (mean of 1.4053, 1.4053, 1.4106, 1.41) | **source** | same, the values they quote |
| air density 14.476 on the scale O = 16; 1.29327 g/L | **source**, page image; that 14.476 is the value they used is **inferred** (it reproduces their ratios) | same, p. 205 |
| "Argon's ratio: from the measurement" | computed | their proportion: 1.408 × (λ_Ar / λ_air)² × d_Ar / d_air × (273 + t_air) / (273 + t_Ar) |
| "model" ratio, speeds, half-waves, pitch | computed | ratio = 1 + 2/f; c² = ratio × p / ρ; the air reading fixes the pitch |
| tubes, dust heaps, molecules | **drawn** | air and argon were measured one after the other in one tube; the bore is exaggerated; heaps at the model half-waves, gold marks at the measured argon ones |

**Model and measurement differ a little.** Recomputed with these numbers the narrow tube gives 1.6437 against the printed 1.644 (series I
air 19.60; series II's 19.59 would give 1.6454); the wide tube 1.6102 against 1.61; 19 March 1.6596 against 1.659.
The paper does not agree with itself in two places: the p.239 table prints 6 Dec with air 19.59 and density 19.92 (giving 1.650)
against p.230's 19.86 and 1.644; and its 11 air temperatures on p.240 average 11.10 °C, not the printed 11.20. The lab keeps the printed values.

## Not made

- Not made: b14 (shells of helium and argon) - a drawing of electron shells, no quantity measured in 1904 for the reader to change.
- Not made: b5 (the supposed dissociation of chemical nitrogen) - a hypothesis Rayleigh tested and found nothing; no quantity to vary.
- Not made: n2 (nitrogen molecules), b1 and b7 (weighing the globe, the two clouds) - the same apparatus as `globe`, which already shows them.
- Not made: b9 and b10 (one atom against a two-atom molecule, sound as squeezed gas) - merged into `kundt` as the f = 3 / f = 5 choice.
- Not made: b6 (hydrogen added to nitrogen from air) - merged into `furnace` as the hydrogen button.
- Not made: b2, b4 and the tube of section 2 (copper, ammonia, the magnified gap) - one apparatus, made as `furnace`.
- Not made: k3, k4, k5, sky2, sky_a (the scattering beats) - one sky, made as `sky`.
- Not made: match1 (the sample colour-match beat) - merged into `match`.
- Not made: b11 (the same note in air and argon) - made as `kundt`.
- Not made: the derivation and formula clips of sections 6 and 7 - formulas, not apparatus.

## Checks for these devices

`verify_lab.py` sections 6 to 9 recompute every computed row above and fail on a mismatch. Every printed list is checked against its
printed count and mean, and dropping any one value must fail. Further controls that must fail, and do: air density 14.37 or a first
power instead of a square in the sound proportion; f = 5 for argon; Newton's sound speed; scattering as λ⁻³; every colour scattered
alike; 7.2° to a division; 22 men; a wrong ammonia reaction; an air gap of 1/200.
