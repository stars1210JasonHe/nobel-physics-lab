# 1903: radioactivity (Becquerel, Pierre and Marie Curie)

Five devices, in the film's order. Open one with `index.html?d=<key>`; the first is the default.

| key | apparatus | the reader sets | the page shows |
|---|---|---|---|
| `plate` | Becquerel's uranium salt on a photographic plate wrapped in black paper, in the sun or in the drawer, with a thin copper cross | sun or drawer; black paper or black paper + 2 mm aluminium; exposure hours; days since the salt was purified; the cross | β per second and in the exposure per gram of uranium, how much Th-234 / Pa-234m has grown back, whether the α and the hardest β get through the cover, what the sunlight does |
| `chamber` | Marie Curie's ionisation chamber, quadrant electrometer and Pierre Curie's piezoelectric quartz with its pan of weights | group (uranium/thorium compounds, minerals, separated fractions); the sample; grams per second added to the pan | her saturation current, times metallic uranium, ion pairs per second, the quartz current, whether the light spot holds still, the weight rate that would hold it |
| `heat` | the Curie-Laborde tube of radium salt in a Bunsen ice calorimeter | radium-barium chloride or pure radium chloride; grams of salt; days since the tube was sealed; open tube (radon escapes) | heat per hour (model), radium in the tube, heat per gram of radium per hour (model and their "about 100"), the mercury thread speed, ice melted, how often 1 g of water could be brought from 0 to 100 °C |
| `magnet` | Becquerel's plate between the poles of an electromagnet, a grain of radium (or uranium) salt on it | radium salt or uranium salt; field B; energy of the β | β radius, where a β fired straight up lands, α radius, the α/β radius ratio, speeds |
| `counters` | two dishes, two counters: the same weight of radium (or polonium) and of natural uranium, years apart | left sample; milligrams in each dish; years later | α per second on each side, their ratio, the fraction of the left sample left, half-life today and as said then, α energies |

Clips merged: the plate clips (sun, drawer, the developed plate; the paper, the decay-chain and grain beats of segment 5) are one device,
`plate`. The ion-chamber and quartz clips of segment 4 and the separation clips (the same chamber measuring each fraction) are one
device, `chamber`. The two magnet beats (three rays; the α bent about thirty times less) are `magnet`.

## What is measured, what is computed, what is a modern value, what is only drawn

Every number is in `physics.json` with its source; `verify_lab.py` recomputes every derived value from it.

| device | measured (then) | computed | modern value | drawn |
|---|---|---|---|---|
| `plate` | Becquerel's lecture (1903) p.52: uranium salt, black paper, thin copper cross; p.58: uranium "even in a vacuum, emits only β-rays"; 2 mm aluminium. The plate note: diffuse light on 26 Feb, sun on 27 Feb, developed 1 March | β per second per gram of uranium = A(U-238) × (1 − 2^(−t/24.157 d)); α range (Bragg-Kleeman), β range (Katz-Penfold) against the cover | IAEA half-lives and masses; U-238 α 4.20 MeV, Pa-234m β end point 2.27 MeV | 72 h default exposure (a round guess: the real hours are not known); layer thickness, particles and grains enlarged; how dark the plate turns |
| `chamber` | Curie thesis (1903) ch. I tables, i in 10⁻¹¹ A: metallic uranium 2.3, oxides, thorium oxide, minerals; polonium "about 400 times" uranium (C. R. 127, p.177), radium chlorides "900 times" (C. R. 127, p.1216) | ion pairs = i / e; quartz current = d₁₁ × (L/t) × g × (grams per second); the spot drifts with the difference | quartz d₁₁ = 2.3 pC/N | quartz strip 10 cm × 1 mm (assumed); speed of the α tracks; the spot's drift speed |
| `heat` | Curie and Laborde, C. R. 136 (1903) pp.673-675: 1 g of radium-barium chloride, about 14 cal/h, about 1/6 radium chloride; 0.08 g pure; mercury thread 2.5 cm/h; "of the order of 100" cal per gram of radium per hour; 225 g → 22 500 cal/h. Becquerel 80, P. Curie 100, M. Curie 118 | P(t) = 5.042 × [Q(Ra) + (Q(Rn)+Q(Po-218)+Q(Po-214)) × (1 − 2^(−t/3.8222 d))] cal per gram-hour; open tube: Q(Ra) only | Q values from atomic masses (AME via IAEA); heat of fusion of ice | the 900× time speed-up of the melt and of the water; the radon cloud |
| `magnet` | Becquerel: three kinds of rays, β bent to one side; uranium salt in black paper shows β only | r = p/(|q|B) with relativistic momentum; landing 2r sin φ | Ra-226 α line 4.784 MeV; Bi-214 β end point 3.27 MeV | B (the field of Becquerel's magnet is not known); α paths drawn as in vacuum, 12 cm long; the plate's dark patches |
| `counters` | Becquerel "about one million times"; P. Curie 1905 "two million"; M. Curie 1911 "about five million times"; polonium halves in 140 days (P. Curie 1905); radium "disappears by half in 2,000 years" (M. Curie 1911) | A = ln2/T × N; natural uranium = U-238 + U-234 + U-235 (25 268 α/s per gram); sealed radium with radon and daughters (×4 within weeks), Po-210 via Pb-210 (Bateman) | IAEA half-lives | needles on a log scale; flash rate (one flash per 2 × 10⁷ α) |

**Model and measurement differ, and the pages show both.** Heat: the sealed-tube model gives 123 cal per gram of radium per hour;
Curie and Laborde wrote "of the order of 100" (their own 14 cal/h ÷ 1/6 ÷ 0.761 = 110), Becquerel 80, M. Curie 118. All lie between
radium alone (24.6) and the full sealed chain (123.1); the age of their sample is not known. Their 1 g salt in the model: 15.6 cal/h
against their 14. Counters: the three men measured ionisation currents, not α counts, so 1, 2 and 5 million compare only in order of
magnitude with the computed 1.45 million (fresh radium) and 5.8 million (sealed two months).

## Checked on page images (fact-check 2026-12-16)

- Thesis, first edition (Gallica btv1b8626316v): p.13 plates 8 cm across, 3 cm apart; p.14 uranium compounds (2.3 / 2.6 / 0.7,
  2.7 at 0.5 mm, 3.0 at 3 mm); p.15 thorium oxide 2.2, 5.5 at 6 mm (3.7 to 7.3); p.19 minerals; p.20 the text ratios; p.47 the
  limiting current at 100 V and polonium proportional between 100 and 500 V.
- Curie and Laborde, *C. R.* 136 pp. 673–675: every figure the `heat` device uses.
- Natural uranium: the abundances are atom percents, so per gram U-238 12 347, U-235 569, total 25 263 alphas per second.
  The appendix's first printing took them as mass fractions (576, 25 268); it was corrected on 2026-12-16.
  `verify_lab.py` checks the corrected values and fails the mass-fraction reading as a control.

## Still UNVERIFIED or INFERRED

- The 400× and 900× rows as currents (factor × 2.3 × 10⁻¹¹ A) are INFERRED: the thesis says strong bodies are not saturated.
- Quartz d₁₁ = 2.3 pC/N: modern handbook value. The strip's size (10 cm long, 1 mm thick) is ASSUMED; with it 100 g balances
  uranium's current in 9.8 s, matching the script check's "about 10 s".
- Aluminium density 2.70 g/cm³ and the heat of fusion of ice 333.55 J/g: handbook values.
- Bragg-Kleeman and Katz-Penfold range rules: empirical, good to 10-20 %.
- How the mercury thread scales with heat (in proportion to the 2.5 cm/h of their 14 cal/h): INFERRED for a Bunsen calorimeter.

## Not made

- Not made: the nucleus clip (segment 5 beat 6) - a picture of a concept, no apparatus and no control that changes physics.
- Not made: the single-nucleus decay clip (beat 7) - concept picture; the decay law itself is in `counters`.
- Not made: the balance / E = mc² clip (beat 13) - a metaphor, not an apparatus; its Q values feed `heat`.
- Not made: the decay-law formula beats (14-15, Manim) - formulas; their numbers (140 d, 1600 y, 0.2 % in five years) are in `counters`.
- Not made: a separate separation (chemistry) device - the fractions are measured in the same chamber, so they are a menu group in `chamber`.
- Not made: the phosphorescence comparison before the plate - the sun option of `plate` covers what the clip shows.

## Checks

`verify_lab.py` (standard library only) reads `physics.json`, recomputes every printed value (activities, natural-uranium rows and
total, Q values and heats with their totals, ranges, the quartz constant, the radius table, the ratios, the half-life comparisons)
and ends with `RESULT ALL PASS (0 failures)` or exits 1. Its controls must fail and do: every single value deleted from each printed
total; the Pa-234 ground state's 6.70 h in place of Th-234's 24 days; range exponent 1 instead of 1.5; the 15-degree calorie;
a non-relativistic β momentum; an α with one charge; the quartz without its length/thickness factor; the half-life ratio without
the mass ratio; an open tube giving 100 cal; Po-210 following Pb-210 at once; the bare α mass in the Q value.
