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
