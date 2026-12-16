"""Physics lock for the 1904 lab (Rayleigh's two nitrogens).  Recomputes every number the lab shows from physics.json and checks it
against the printed values.  Every kind of check runs with a control that MUST fail (one result deleted from the list, the shrinkage
correction left out, a wrong argon share, a wrong molar mass).  Exit 1 on any failure.     python verify_lab.py"""
import json
import math
import os
import sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
HERE = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(os.path.join(HERE, "physics.json"), encoding="utf-8"))
fails = 0


def check(name, ok, detail=""):
    global fails
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""))
    if not ok:
        fails += 1


def control(name, wrongly_passes, detail=""):
    global fails
    print(("CTRL ok  " if not wrongly_passes else "CTRL BROKEN ") + name + (f"  [{detail}]" if detail else ""))
    if wrongly_passes:
        fails += 1


r4 = lambda v: round(v + 1e-12, 4)          # the paper prints four decimals
G, D, R = P["globe_weights_g"], P["density_g_per_L"], P["reduction"]
M, x, K = P["molar_mass_g_per_mol"], P["argon_in_atmospheric_nitrogen"]["x"], P["pressure_reduction_1893"]["factor"]
chem, atm = list(G["chemical"].values()), list(G["atmospheric"].values())
mean = lambda v: sum(v) / len(v)

# 1. the chemical list is the one printed on p.189: five results whose mean is the printed 2.2990
ok_list = lambda v: len(v) == G["chemical_count_printed"] and r4(mean(v)) == G["chemical_mean_printed"]
check("p.189: five chemical results, mean prints as 2.2990", ok_list(chem), f"n={len(chem)}, mean {mean(chem):.5f}")
for i in range(len(chem)):
    control(f"the list with result {i + 1} deleted is rejected", ok_list(chem[:i] + chem[i + 1:]), f"mean {mean(chem[:i] + chem[i + 1:]):.5f}")
check("atmospheric mean prints as 2.3102 (the 2.3108 - 0.0006 of the ratio)", r4(mean(atm)) == r4(R["ratio_weight_g"] - R["shrinkage_g"]), f"{mean(atm):.5f}")

# 2. Rayleigh's rule turns the weights into the printed densities; leaving out the 0.0006 does not
dens = lambda w, s=R["shrinkage_g"]: (w + s) * R["ratio_density_g_per_L"] / R["ratio_weight_g"]
check("(2.2990 + 0.0006) x 1.2572 / 2.3108 prints as 1.2511", r4(dens(G["chemical_mean_printed"])) == D["chemical"], f"{dens(G['chemical_mean_printed']):.5f}")
check("(2.3102 + 0.0006) x 1.2572 / 2.3108 prints as 1.2572", r4(dens(r4(mean(atm)))) == D["atmospheric"], f"{dens(r4(mean(atm))):.5f}")
control("without the 0.0006 it would NOT print 1.2511", r4(dens(G["chemical_mean_printed"], 0)) == D["chemical"], f"{dens(G['chemical_mean_printed'], 0):.5f}")

# 3. the 1893 pressure reduction, recomputed from its stated conditions (Hg expansion 0.000181 /K; gravity from the latitude formula)
g = lambda lat: 978.0327 * (1 + 0.0053024 * math.sin(math.radians(lat)) ** 2 - 0.0000058 * math.sin(math.radians(2 * lat)) ** 2)
k = 760 / 762.511 * (1 + 0.000181 * 14.85) * g(48 + 50 / 60) / g(51 + 47 / 60)
check("1893 reduction factor recomputed agrees with 0.99914", abs(k - K) < 0.00003, f"{k:.5f}")
V = K * R["ratio_weight_g"] / R["ratio_density_g_per_L"]
check("globe volume about 1.836 L", abs(V - 1.8365) < 0.0005, f"{V:.5f} L")

# 4. the argon model against Rayleigh's densities
f = 1 + x * (M["Ar"] / M["N2"] - 1)
rho_air_model = D["chemical"] * f
check("model density of nitrogen from air within 0.05 % of 1.2572", abs(rho_air_model - D["atmospheric"]) / D["atmospheric"] < 0.0005, f"{rho_air_model:.5f} g/L")
control("x = 0.5 % would NOT reproduce it", abs(D["chemical"] * (1 + 0.005 * (M["Ar"] / M["N2"] - 1)) - D["atmospheric"]) / D["atmospheric"] < 0.0005)
control("M_Ar = M_O2 (32) would NOT reproduce it", abs(D["chemical"] * (1 + x * (32.0 / M["N2"] - 1)) - D["atmospheric"]) / D["atmospheric"] < 0.0005)
rhoAr = D["chemical"] * M["Ar"] / M["N2"]
xr = (D["atmospheric"] - D["chemical"]) / (rhoAr - D["chemical"])
check("Rayleigh's densities imply about 1.14 % argon", abs(xr - 0.01144) < 0.0001, f"{100 * xr:.3f} %")
check("ammonia 'about one-half per cent' is the size of the model gap", abs((f - 1) - 0.005) < 0.0008, f"{100 * (f - 1):.3f} %")

# 5. what the page shows at 0 °C, 760 mm, and one spot value
m_chem = D["chemical"] * V
gap_mg = 1000 * m_chem * (f - 1)
check("gap at standard about 11 mg", abs(gap_mg - 11.1) < 0.6, f"{gap_mg:.2f} mg")
m20 = m_chem * (750 / 760) * (273.15 / 293.15)
check("compound nitrogen at 20 °C, 750 mm (2.29761 x 750/760 x 273.15/293.15 = 2.1127 g)", abs(m20 - 2.1127) < 0.0001, f"{m20:.5f} g")
res = x * V * 1000
check("argon left by hot magnesium about 21.7 mL", abs(res - 21.7) < 0.1, f"{res:.2f} mL")

# ======================================================================================================================================
# Checks for the devices added after globe (kundt, sky, match, furnace).  Same rules: every number from physics.json, controls must fail.
# ======================================================================================================================================
r2 = lambda v: round(v + 1e-12, 2)
r3 = lambda v: round(v + 1e-12, 3)


def list_check(label, vals, count, mean_printed, rnd, extra=None):
    """A printed list with its printed count and mean: the list must give both; each list with one value deleted must not."""
    ok = lambda v: len(v) == count and rnd(mean(v)) == mean_printed and (extra is None or extra(v))
    check(f"{label}: {count} values, mean prints as {mean_printed}", ok(vals), f"n={len(vals)}, mean {mean(vals):.5f}")
    for i in range(len(vals)):
        rest = vals[:i] + vals[i + 1:]
        control(f"{label}: the list with value {i + 1} ({vals[i]}) deleted is rejected", ok(rest), f"n={len(rest)}, mean {mean(rest):.5f}")


# 6. kundt: sound in air and argon (Phil. Trans. A 186 section 14 and Addendum)
S = P["sound_1895"]
GA, DAIR = S["gamma_air"], S["density_air_O16"]["value"]
list_check("p.229 ratio of air from four observers", list(GA["values"].values()), GA["count_printed"], GA["mean_printed"], r3)
NT, WT, M19, AD = S["narrow_tube"], S["wide_tube"], S["wide_tube_1895_03_19"], S["addendum_ratios"]
list_check("p.230 narrow tube, argon half-waves", NT["argon_half_waves_mm"], NT["argon_count_printed"], NT["argon_mean_printed"], r2)
list_check("p.230 argon density, the mean of two samples", NT["argon_density_parts"], 2, NT["argon_density_printed"], r2)
mx = lambda key: (lambda v: max(v) == M19[key + "_max_printed"] and min(v) == M19[key + "_min_printed"])
list_check("p.240 19 March, air readings (with highest 34.67, lowest 34.00)", M19["air_readings_mm"], M19["air_count_printed"], M19["air_mean_printed"], r2, mx("air"))
list_check("p.240 19 March, argon readings (with highest 31.83, lowest 31.5)", M19["argon_readings_mm"], M19["argon_count_printed"], M19["argon_mean_printed"], r2, mx("argon"))
list_check("p.239 the four ratios of the Addendum", list(AD["values"].values()), AD["count_printed"], AD["mean_printed"], r3)
no3 = [v for k_, v in AD["values"].items() if k_ != "feb_20_wide"]
check("p.239 without (3) the mean prints as 1.648", r3(mean(no3)) == AD["mean_without_feb_20_printed"], f"{mean(no3):.5f}")

gam = lambda la, lr, d, ta=0.0, tr=0.0, dair=DAIR, ex=2: GA["mean_printed"] * (lr / la) ** ex * d / dair * (273 + ta) / (273 + tr)
rows = [("narrow tube Dec 1894: 1.408 x (18.08/19.60)^2 x 19.86/14.476", gam(NT["air_half_wave_mm"], NT["argon_mean_printed"], NT["argon_density_printed"]), NT["gamma_printed"]),
        ("wide tube: 1.408 x (31.64/34.62)^2 x 19.82/14.476 = 1.610", gam(WT["air_half_wave_mm"], WT["argon_half_wave_mm"], WT["argon_density"]), WT["gamma_printed"]),
        ("19 March: 1.408 x (31.68/34.23)^2 x 19.94/14.476 x 284.20/284.49", gam(M19["air_mean_printed"], M19["argon_mean_printed"], M19["argon_density"], M19["T_air_C"], M19["T_argon_C"]), M19["gamma_printed"])]
for name, g_, printed in rows:
    check(f"{name} gives the printed {printed} within 0.0015", abs(g_ - printed) <= 0.0015, f"{g_:.4f}")
control("air on the H2 = 1 scale (28.96/2.016 = 14.37) instead of O = 16 misses the wide-tube 1.61",
        abs(gam(WT["air_half_wave_mm"], WT["argon_half_wave_mm"], WT["argon_density"], dair=28.96 / 2.016) - WT["gamma_printed"]) <= 0.0015)
control("the half-wave ratio to the first power, not squared, misses the wide-tube 1.61",
        abs(gam(WT["air_half_wave_mm"], WT["argon_half_wave_mm"], WT["argon_density"], ex=1) - WT["gamma_printed"]) <= 0.0015)
gN = gam(NT["air_half_wave_mm"], NT["argon_mean_printed"], NT["argon_density_printed"])
check("narrow tube with series I air 19.60 rounds to the printed 1.644", round(gN, 3) == NT["gamma_printed"], f"{gN:.4f}")
control("series II air 19.59 would also round to 1.644", round(gam(NT["air_half_wave_series_II_mm"], NT["argon_mean_printed"], NT["argon_density_printed"]), 3) == NT["gamma_printed"],
        f"{gam(NT['air_half_wave_series_II_mm'], NT['argon_mean_printed'], NT['argon_density_printed']):.4f}")
F3, F5 = S["degrees_of_freedom"]["monatomic"], S["degrees_of_freedom"]["diatomic"]
g3, g5 = 1 + 2 / F3, 1 + 2 / F5
check("1 + 2/3 = 1.667 and 1 + 2/5 = 1.400", r3(g3) == 1.667 and r3(g5) == 1.4)
ratio = lambda g, d: math.sqrt(g / GA["mean_printed"] * DAIR / d)
hw3, hw5 = WT["air_half_wave_mm"] * ratio(g3, WT["argon_density"]), WT["air_half_wave_mm"] * ratio(g5, WT["argon_density"])
check("wide tube, one atom: model half-wave 34.62 x sqrt(1.667/1.408 x 14.476/19.82) = 32.19 mm, within 2 % of the measured 31.64",
      abs(hw3 - WT["argon_half_wave_mm"]) / WT["argon_half_wave_mm"] < 0.02, f"{hw3:.2f} mm")
control("two atoms (f = 5) would also be within 2 % of 31.64", abs(hw5 - WT["argon_half_wave_mm"]) / WT["argon_half_wave_mm"] < 0.02, f"{hw5:.2f} mm")
check("every measured ratio (1.61 to 1.659) lies nearer 1.667 than 1.400", all(abs(v - g3) < abs(v - g5) for v in list(AD["values"].values()) + [WT["gamma_printed"]]))
rho_air0, p_atm = S["air_g_per_L"]["value"], S["pressure_Pa"]["value"]
c_air0 = math.sqrt(GA["mean_printed"] * p_atm / rho_air0)
check("speed in air at 0 C: sqrt(1.408 x 101325 / 1.29327) = 332.1 m/s, within 0.5 % of the film's 331", abs(c_air0 - 331) / 331 < 0.005, f"{c_air0:.1f} m/s")
control("Newton's isothermal speed sqrt(p / rho) (gamma = 1) would also be within 0.5 % of 331", abs(math.sqrt(p_atm / rho_air0) - 331) / 331 < 0.005, f"{math.sqrt(p_atm / rho_air0):.1f} m/s")
c_ar0 = math.sqrt(g3 * p_atm / (rho_air0 * WT["argon_density"] / DAIR))
check("speed in argon at 0 C, one atom, density 1.29327 x 19.82/14.476: 308.8 m/s, within 1 % of the film's 308", abs(c_ar0 - 308) / 308 < 0.01, f"{c_ar0:.1f} m/s")
pitch = c_air0 * math.sqrt((273.15 + WT["T_C"]) / 273.15) / (2 * WT["air_half_wave_mm"] / 1000)
check("wide tube pitch: 332.14 x sqrt(291.15/273.15) / 0.06924 m = 4952 Hz", abs(pitch - 4952) < 2, f"{pitch:.1f} Hz")

# 7. sky: Rayleigh scattering and the colour of the sky
K = P["sky"]
TAU, LAMS, TO, AM, OZ, FIT = K["tau_rayleigh"]["values"], K["lambda_nm"], K["ozone"]["tau_values"], K["air_mass"], K["ozone"], K["tau_fit"]
fit = lambda l, ex=4: FIT["a"] * l ** -ex * (1 + FIT["b"] * l ** -2 + FIT["c"] * l ** -4)
dev = [abs(t - fit(l / 1000)) / t for t, l in zip(TAU, LAMS)]
check("Bucholtz table tau at 650/550/450 nm agrees with the Hansen-Travis fit within 1 %", max(dev) < 0.01, ", ".join(f"{100 * d_:.2f} %" for d_ in dev))
control("the fit with lambda^-3 would also agree within 1 %", max(abs(t - fit(l / 1000, 3)) / t for t, l in zip(TAU, LAMS)) < 0.01)
b_r = (LAMS[0] / LAMS[2]) ** K["law"]["exponent"]
check("(650/450)^4 = 4.35, the film's 'four to five times'", abs(b_r - 4.353) < 0.001, f"{b_r:.4f}; table tau 0.2214/0.04924 = {TAU[2] / TAU[0]:.3f}")
tO = [OZ["column_DU"] * OZ["molecules_per_cm2_per_DU"] * s_ for s_ in OZ["sigma_cm2"]]
check("ozone tau = 300 DU x 2.687e16 x sigma gives 0.0196, 0.0264, 0.0013 (within 0.0001)", all(abs(a - b) < 1e-4 for a, b in zip(tO, TO)), ", ".join(f"{v:.5f}" for v in tO))
mass = lambda el: 1 / (math.cos(math.radians(90 - el)) + AM["a"] * (AM["b"] - (90 - el)) ** AM["c"])
massO = lambda el: (1 + OZ["layer_km"] / OZ["earth_radius_km"]) / math.sqrt(math.sin(math.radians(el)) ** 2 + 2 * OZ["layer_km"] / OZ["earth_radius_km"])
check("air mass 1.00 overhead and 37.9 at the horizon (Kasten-Young)", abs(mass(90) - 1) < 0.002 and 37 < mass(0) < 39, f"{mass(90):.4f}, {mass(0):.2f}")
control("plain 1/sin(height) would also be below 39 at 0.1 deg", 1 / math.sin(math.radians(0.1)) < 39)


def sky(el, az, sel, saz, tau=TAU, tauo=TO):
    e, a, se, sa = map(math.radians, (el, az, sel, saz))
    v = (math.cos(e) * math.sin(a), math.sin(e), math.cos(e) * math.cos(a)); s_ = (math.cos(se) * math.sin(sa), math.sin(se), math.cos(se) * math.cos(sa))
    ca = sum(p_ * q_ for p_, q_ in zip(v, s_)); Pf = 0.75 * (1 + ca * ca); mv, ms = mass(el), mass(sel); d_ = ms - mv
    return [Pf * math.exp(-o * massO(sel)) * (t * mv * math.exp(-t * mv) if abs(d_) < 0.02 else mv / d_ * (math.exp(-t * mv) - math.exp(-t * ms))) for t, o in zip(tau, tauo)]


noon, dusk = sky(80, 0, 60, -28), sky(1, 0, 0.5, 0)
check("sun at 60 deg: the sky near the zenith is blue > green > red", noon[2] > noon[1] > noon[0], ", ".join(f"{v:.3f}" for v in noon))
check("sun at 0.5 deg: the sky by the sun is red > green > blue", dusk[0] > dusk[1] > dusk[2], ", ".join(f"{v:.3f}" for v in dusk))
flat = [TAU[1]] * 3
fn, fd = sky(80, 0, 60, -28, flat, [0, 0, 0]), sky(1, 0, 0.5, 0, flat, [0, 0, 0])
control("every colour scattered alike (one tau, no ozone) would still give a coloured sky", max(fn) - min(fn) > 1e-9 or max(fd) - min(fd) > 1e-9, f"{fn[0]:.4f} {fn[1]:.4f} {fn[2]:.4f}")
sun_t = lambda el: [math.exp(-t * mass(el) - o * massO(el)) for t, o in zip(TAU, TO)]
check("sun overhead: exp(-0.2214 x 1.000 - 0.0013 x 1.0) = 0.80 of the blue left", abs(sun_t(90)[2] - 0.800) < 0.002, f"{sun_t(90)[2]:.4f}")
check("sun on the horizon: under 0.1 % of the blue left, about 13 % of the red", sun_t(0)[2] < 0.001 and 0.10 < sun_t(0)[0] < 0.16, f"red {sun_t(0)[0]:.4f}, blue {sun_t(0)[2]:.6f}")

# 8. match: Rayleigh's colour match with the double-refraction instrument
C = P["colour_match_1881"]
CI = C["circle"]
deg_per_div = 360 / CI["divisions"]
r_of, g_of = (lambda n, dpd=deg_per_div: math.cos(math.radians(dpd * n)) ** 2), (lambda n, dpd=deg_per_div: math.sin(math.radians(dpd * n)) ** 2)
ok_circle = lambda dpd: all(g_of(n, dpd) < 1e-12 for n in CI["green_excluded"]) and all(r_of(n, dpd) < 1e-12 for n in CI["red_excluded"])
check("Malus's law with 3.6 deg a division shuts green at 0 and 50, red at 25 and 75", ok_circle(deg_per_div))
control("7.2 deg a division (50 to a turn) would shut them at the same readings", ok_circle(7.2))
reading = lambda rg: math.degrees(math.atan(1 / math.sqrt(rg))) / deg_per_div
nR, nB = reading(C["rg_rayleigh"]), reading(C["rg_FM_Balfour"])
check("Rayleigh's match r/g = 3.13: theta = atan(1/sqrt(3.13)) = 29.48 deg = 8.19 divisions", abs(nR - 8.19) < 0.005, f"{nR:.3f}")
check("F. M. Balfour's match r/g = 1.50: theta = atan(1/sqrt(1.5)) = 39.23 deg = 10.90 divisions", abs(nB - 10.90) < 0.005, f"{nB:.3f}")
check("back again: cot^2(3.6 x 8.188 deg) = 3.13", abs(1 / math.tan(math.radians(deg_per_div * nR)) ** 2 - 3.13) < 1e-9)
check("the two matches are 2.7 divisions apart, nine times the 0.3 spread of a practised observer", (nB - nR) > 3 * CI["reading_spread"], f"{nB - nR:.2f}")
check("3.13 / 1.50 = 2.09: 'only half as much red'", 1.9 < C["rg_rayleigh"] / C["rg_FM_Balfour"] < 2.3)
rgH = C["rg_Hart_to_rayleigh"] * C["rg_rayleigh"]
nH = reading(rgH)
check("Hart: r/g = 2.6 x 3.13 = 8.14, theta = atan(1/sqrt(8.14)) = 19.3 deg = 5.37 divisions", abs(rgH - 8.138) < 1e-6 and abs(nH - 5.37) < 0.005, f"{rgH:.3f}, {nH:.3f}")
check("Hart sits on the other side of Rayleigh from Balfour (more red: a smaller reading)", nH < nR < nB)
control("2.6 taken as Hart's own r/g would put him on the more-red side too", reading(C["rg_Hart_to_rayleigh"]) < nR, f"{reading(C['rg_Hart_to_rayleigh']):.2f}")
SV = C["survey"]
check("23 men = 16 + 7; 7 = 5 + 2; 7 women, none differs", SV["men"] == SV["men_agree"] + SV["men_differ"] and SV["men_differ"] == SV["differ_like_balfour"] + SV["differ_opposite"] and SV["women_differ"] == 0)
control("a count of 22 men would also add up", 22 == SV["men_agree"] + SV["men_differ"])

# 9. furnace: the ammonia method, burned with air or with oxygen
AMN = P["ammonia_method"]; AIRV = AMN["air_by_volume_percent"]; RX = AMN["reaction"]
atm_per_O2 = (AIRV["N2"] + AIRV["Ar"]) / AIRV["O2"]
n_from_nh3 = RX["N2"] / RX["O2"]
share = lambda q, nn=n_from_nh3: nn / ((1 - q) * atm_per_O2 + nn)
gap = lambda q: (f - (1 + (1 - share(q)) * x * (M["Ar"] / M["N2"] - 1))) / f
s0 = share(0)
check("with air: s = (2/3) / ((78.08 + 0.934)/20.95 + 2/3) = 1/6.66, 'about one-seventh'", 6 < 1 / s0 < 8, f"1/{1 / s0:.2f}")
control("one N2 per O2 (a wrong reaction) would also be 'about one-seventh'", 6 < 1 / share(0, 1.0) < 8, f"1/{1 / share(0, 1.0):.2f}")
check("with pure oxygen: all from ammonia, lighter than nitrogen from air by 0.50 %, 'about one-half per cent'", share(1) == 1 and 0.004 < gap(1) < 0.006, f"{100 * gap(1):.3f} %")
check("with air: lighter than nitrogen from air by 0.075 % = 1/1329, the 1892 'about 1/1000' within a factor 1.5", 1000 / 1.5 < 1 / gap(0) < 1000 * 1.5, f"1/{1 / gap(0):.0f}")
control("without the dilution by air nitrogen (s = 1 with air) it would also be 'about 1/1000'", 1000 / 1.5 < 1 / gap(1) < 1000 * 1.5, f"1/{1 / gap(1):.0f}")
mg0, mg1 = 1000 * m_chem * (f - 1) * share(0), 1000 * m_chem * (f - 1) * share(1)
check("in the globe at standard: 2.29761 g x 0.504 % x s = 1.74 mg with air, 11.57 mg with oxygen", abs(mg0 - 1.74) < 0.01 and abs(mg1 - 11.57) < 0.01, f"{mg0:.2f}, {mg1:.2f} mg")
HT = AMN["hydrogen_test"]; MH = AMN["molar_mass_H2"]["value"]
light = HT["H2_by_volume"] * (M["N2"] - MH) / M["N2"]
check("4.3 % hydrogen by volume: 0.043 x (28.013 - 2.016) / 28.013 = 3.99 %, 'enough to make it 4 % lighter'", abs(light - 0.04) < 0.001, f"{100 * light:.2f} %")
control("4.3 % of a gas as heavy as nitrogen would also make it 4 % lighter", abs(HT["H2_by_volume"] * (M["N2"] - M["N2"]) / M["N2"] - 0.04) < 0.001)
dH = abs(mean(HT["with_H_g"]) - mean(HT["without_H_g"]))
check("p.343: with and without hydrogen differ by 0.11 mg, under 1/500 of the 4 % (92 mg) it would have made", dH < 0.04 * 2.31 / 500, f"{1000 * dH:.2f} mg")

print("RESULT", "FAIL" if fails else "ALL PASS", f"({fails} failures)")
out = {"globe_L": round(V, 5), "reduction_recomputed": round(k, 5), "factor_air": f, "rho_air_model": round(rho_air_model, 5),
       "rho_measured": {kk: round(dens(w), 5) for kk, w in {**G["chemical"], **G["atmospheric"]}.items()},
       "m_chem_std_g": round(m_chem, 5), "gap_std_mg": round(gap_mg, 2), "x_from_rayleigh_densities": round(xr, 5), "residue_mL": round(res, 2)}
json.dump(out, open(os.path.join(HERE, "derived.json"), "w", encoding="utf-8"), indent=1)
sys.exit(1 if fails else 0)
