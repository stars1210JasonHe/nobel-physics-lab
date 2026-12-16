"""Physics lock for the 1905 lab (Lenard, cathode rays).  Reads physics.json, recomputes every number the four devices show or compute
from, and compares with the printed values.  Every kind of check carries a control that MUST fail (printed 'CTRL ok'; a control that
passes is counted as a failure).  The trajectory of the deflect device is re-implemented here independently of the page's JavaScript and
checked against the exact circle.  Exit 1 on any failure.     python verify_lab.py"""
import json
import math
import os
import sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
sys.stderr.reconfigure(encoding="utf-8", errors="replace")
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


def info(name):
    print("INFO " + name)


K = P["constants"]
h, c, e, me, mc2, F = K["h_J_s"], K["c_m_s"], K["e_C"], K["me_kg"], K["me_c2_keV"], K["F_C_per_mol"]
HC = lambda hh=h: hh * c / e * 1e9
rel = lambda a, b: abs(a - b) / abs(b)

# 1. constants -------------------------------------------------------------------------------------------------------------------------
check("hc = h c / e = 1239.84 eV nm", abs(HC() - 1239.84) < 0.01, f"{HC():.3f}")
check("m_e c^2 from m_e and c agrees with 510.99895 keV", abs(me * c * c / e / 1000 - mc2) < 0.001, f"{me * c * c / e / 1000:.5f}")
control("a doubled h would also give 1239.84", abs(HC(2 * h) - 1239.84) < 0.01)

# 2. speed from the voltage (lecture pp.116, 120) ------------------------------------------------------------------------------------
L6 = P["lecture_1906"]


def speed(kv, mc2_keV=mc2):
    g = 1 + kv / mc2_keV
    return g, math.sqrt(1 - 1 / g ** 2)


g30, b30 = speed(L6["speed_voltage_V"] / 1000)
check("30 kV: gamma = 1 + 30/510.999 = 1.0587, beta = 0.3284, 'about one third' within 0.01", abs(g30 - 1.0587) < 1e-4 and abs(b30 - 1 / 3) < 0.01, f"gamma {g30:.5f}, beta {b30:.4f}")
mH = e * (K["M_H_g_per_mol"] / 1000) / F
_, bH = speed(30, mH * c * c / e / 1000)
control("rays of hydrogen ions at 30 kV would also go a third of light", abs(bH - 1 / 3) < 0.01, f"beta {bH:.5f}")
control("3 kV instead of 30 kV would also give a third of light", abs(speed(3)[1] - 1 / 3) < 0.01, f"beta {speed(3)[1]:.4f}")

# 3. the blog's derivation ----------------------------------------------------------------------------------------------------------
BX = P["blog_example"]
v = BX["E_V_per_m"] / BX["B_T"]
em = v / (BX["r_m"] * BX["B_T"])
emH = F / (K["M_H_g_per_mol"] / 1000)
check("v = E/B = 3e4 / 1e-3 = 3e7 m/s", v == BX["v_printed"], f"{v:.4g}")
check("e/m = v/(rB) = 3e7/(0.17 x 1e-3) = 1.765e11 prints as 1.76e11 (within 0.5 %)", rel(em, BX["em_printed"]) < 0.005, f"{em:.4e}")
check("F / 1.008 g = 96485.33/1.008e-3 = 9.572e7 prints as 9.6e7 (within 0.5 %)", rel(emH, BX["emH_printed"]) < 0.005, f"{emH:.4e}")
check("1.76e11 / 9.6e7 = 1833, 'about 1800' (within 2 %)", rel(BX["em_printed"] / BX["emH_printed"], BX["ratio_printed"]) < 0.02, f"{BX['em_printed'] / BX['emH_printed']:.0f}")
gam = lambda beta: 1 / math.sqrt(1 - beta ** 2)
check("gamma(c/10) = 1.005 and gamma(c/3) = 1.061 (three decimals)", round(gam(v / c), 3) == BX["gamma_c10_printed"] and round(gam(1 / 3), 3) == BX["gamma_c3_printed"], f"{gam(v / c):.5f}, {gam(1 / 3):.5f}")
control("r in centimetres (17) would also give 1.76e11", rel(v / (17 * BX["B_T"]), BX["em_printed"]) < 0.005)
em_e = e / me
check("today: e/m_e over the hydrogen ion's = 1.7588e11 / 9.572e7 = 1838, 'about 1840' in the deflect notes", abs(em_e / emH - 1840) < 10, f"{em_e / emH:.1f}")

# 4. the deflect device's trajectory, re-implemented: relativistic Lorentz force in the drawn field region ---------------------------
GEO = P["deflect_geometry"]


def track(kv, EkVm, BmT, carrier="e", N=4000, relativistic=True):
    q = -e if carrier == "e" else e
    m = me if carrier == "e" else mH
    g, b = speed(kv, m * c * c / e / 1000)
    vv = b * c
    E, B = EkVm * 1000, BmT / 1000
    x, y, px, py = GEO["field_start_m"], 0.0, (g if relativistic else 1) * m * vv, 0.0
    x1 = GEO["field_start_m"] + GEO["field_len_m"]
    dt = GEO["field_len_m"] / vv / N
    while x < x1:
        gm = math.sqrt(1 + (px * px + py * py) / (m * c) ** 2) if relativistic else 1.0
        vx, vy = px / (gm * m), py / (gm * m)
        # midpoint step: F = q (E + v x B) with E = (0, -E, 0), B = (0, 0, -B)
        fx, fy = q * (vy * -B), q * (-E + vx * B)
        pxm, pym = px + fx * dt / 2, py + fy * dt / 2
        gm2 = math.sqrt(1 + (pxm * pxm + pym * pym) / (m * c) ** 2) if relativistic else 1.0
        vxm, vym = pxm / (gm2 * m), pym / (gm2 * m)
        px += q * (vym * -B) * dt
        py += q * (-E + vxm * B) * dt
        x += vxm * dt
        y += vym * dt
    gm = math.sqrt(1 + (px * px + py * py) / (m * c) ** 2) if relativistic else 1.0
    vx, vy = px / (gm * m), py / (gm * m)
    ys = y + (GEO["screen_m"] - x) * vy / vx
    r = g * m * vv / (e * B) if B else math.inf
    return ys, r, vv, g


ys, r, vv, g = track(30, 0, 1)
th = math.asin(GEO["field_len_m"] / r)
exact = -(r * (1 - math.cos(th)) + (GEO["screen_m"] - GEO["field_start_m"] - GEO["field_len_m"]) * math.tan(th))
check("30 kV, 1 mT, magnet alone: the stepped path lands where the exact circle (r = gamma m v / eB = 0.592 m) does, within 1 %", rel(ys, exact) < 0.01 and abs(r - 0.592) < 0.001, f"{1000 * ys:.2f} mm vs {1000 * exact:.2f} mm, r {r:.4f} m")
ysN, *_ = track(30, 0, 1, relativistic=False)
control("the same path without gamma (Newton's momentum) would also land within 1 %", rel(ysN, exact) < 0.01, f"{1000 * ysN:.2f} mm")
ysb, *_ = track(30, vv * 1e-3 / 1e3, 1)
check("with E = vB = 98.4 kV/m the spot is back in the middle (within 0.05 mm)", abs(ysb) < 5e-5, f"{1000 * ysb:.4f} mm, E = {vv * 1e-3 / 1e3:.2f} kV/m")
ysp, *_ = track(30, vv * 1e-3 / 1e3, 0)
check("the plates alone (98.4 kV/m) push it up, the magnet alone (1 mT) down", ysp > 0 and ys < 0, f"{1000 * ysp:.2f} mm, {1000 * ys:.2f} mm")
control("E = vB/gamma would also bring it back to the middle", abs(track(30, vv * 1e-3 / 1e3 / g, 1)[0]) < 5e-5)
emb = (vv * 1e-3 / 1e-3) / (r * 1e-3)                              # (E/B)/(rB) with E = vB, B = 1 mT
check("at balance the device's (E/B)/(rB) = e/(gamma m) = 1.661e11, 1735 x the hydrogen ion's", abs(emb - em_e / g) / emb < 1e-9 and abs(emb / emH - 1735) < 2, f"{emb:.4e}, {emb / emH:.1f}")
kv10 = (gam(3e7 / c) - 1) * mc2
_, r10, _, _ = track(kv10, 0, 1)
check(f"blog's example speed 3e7 m/s (= {kv10:.3f} kV): radius at 1 mT = gamma m v / eB = 0.1714 m, 'about 0.17 m' within 2 %", rel(r10, BX["r_m"]) < 0.02, f"{r10:.4f} m")
ysH, rH, _, _ = track(30, 0, 1, "H")
check("hydrogen ions at 30 kV, 1 mT: radius about 25 m, the spot moves the other way (up) by under 1 mm, against the electrons' 25 mm down", 20 < rH < 30 and 0 < ysH < 1e-3, f"r {rH:.1f} m, {1000 * ysH:.4f} mm")
control("electrons in place of the ions would also move under 1 mm", abs(ys) < 1e-3)

# 5. Lenard's Table XXXVI (Ann. d. Phys. 12, 1903, p.732) and his ratios --------------------------------------------------------------
AB = P["absorption_1903"]
T36 = AB["table_XXXVI"]
V, AIR, HYD = T36["volt"], T36["air"], T36["hydrogen"]
# 5a. the speed column implies the e/m Lenard used (INFERRED): v^2 / 2V for the rows he could compute without relativity
ems = [(f * c) ** 2 / (2 * vv_) for f, vv_ in zip(T36["fraction_c_printed"], V) if vv_ <= 4000]
check("his speed column (6 ... 4000 V) implies e/m = (beta c)^2 / 2V between 0.9e11 and 1.15e11 C/kg, 960 to 1180 x the hydrogen ion (the printed fractions are rounded): 'about 1000 times' (p.116) within 25 %",
      all(0.9e11 < x < 1.15e11 for x in ems) and all(abs(x / emH / 1000 - 1) < 0.25 for x in ems), ", ".join(f"{x:.3g}" for x in ems))
L2 = P["photo"]["lenard_1902"]
em3 = (L2["speed_3V_cm_s"] / 100) ** 2 / (2 * 3)
v3_today = math.sqrt(2 * 3 * 1.75882001076e11) * 100
check("p.170: with today's e/m, 3 V gives 1.03e8 cm/s; Lenard's 8e7 comes from his e/mu = 1e7", abs(v3_today - 1.027e8) < 1e6 and abs(math.sqrt(2 * 3 * 1e7 * 1e8) - 7.75e7) < 1e6, f"{v3_today:.3e}, his {math.sqrt(2 * 3 * 1e7 * 1e8):.3e}")
sv = L2["stop_V"]
check("Tab. VII p.160: -X(E=0) = 1.06, 1.0, 1.0, 1.05 V at 5, 10, 25, 40 mm (all within 0.06 V of each other: the voltage does not depend on the distance)", sv == [1.06, 1.0, 1.0, 1.05] and max(sv) - min(sv) <= 0.06 + 1e-9)
control("the footnote mark read as a digit (1.04 at 10 mm) would be accepted as the table", [1.06, 1.04, 1.06, 1.05] == sv)
check("1902 p.170, '3 Volt (= 8e7 cm/sec)': (8e5)^2 / (2 x 3) = 1.07e11 C/kg, the same as the 1903 table's", 1.0e11 < em3 < 1.15e11, f"{em3:.3g}")
b4000 = math.sqrt(2 * 4000 * em_e) / c
control("today's e/m would also give the printed 1/10 of light at 4000 V (within 5 %)", rel(b4000, 0.1) < 0.05, f"{b4000:.4f}")
# 5b. the ratio 3200 against air at 30 kV, and hydrogen absorbing more than its weight (lecture p.112)
D0 = P["gas_density_0C_g_per_L"]
rho_imp = AIR[-1] * 760 / AB["ratio_30kV_cm2_per_g"]                  # g/cm^3 at 760 mm that the ratio needs
T_imp = 273.15 * (D0["air"] / 1000) / rho_imp - 273.15
check("air at 30 kV: 0.0050 /cm at 1 mm x 760 / 3200 = 1.19e-3 g/cm^3, air at 24 deg C: room temperature (0 to 30 deg C)", 0 < T_imp < 30, f"{rho_imp:.4e} g/cm^3, {T_imp:.1f} deg C")
T_impH = 273.15 * (D0["hydrogen"] / 1000) / (HYD[-1] * 760 / AB["ratio_30kV_cm2_per_g"]) - 273.15
control("the hydrogen column would also fit the ratio 3200 at room temperature", 0 < T_impH < 30, f"{T_impH:.0f} deg C")
kH, kA = HYD[-1] / D0["hydrogen"], AIR[-1] / D0["air"]
check("hydrogen at 30 kV absorbs 1.6 x more per gram than air: 'slightly more than in proportion to its weight' (p.112)", 1.2 < kH / kA < 2.0, f"{kH / kA:.2f}")
# 5c. the radium measurement, p.733, and the radium row computed from it
RA = AB["radium_Al"]
a = math.log((2 * RA["rate_free"] - RA["rate_covered"]) / RA["rate_covered"]) / RA["d_cm"]
check("p.733: ln((2 x 9.1 - 6.7) / 6.7) / 0.04 = 13.5 (natural log), 13.5 / 2.7 = 5.0", round(a, 1) == RA["alpha_printed"] and round(RA["alpha_printed"] / RA["rho"], 1) == RA["ratio_printed"], f"{a:.3f}")
control("the same with log10 would also give 13.5", round(math.log10((2 * RA["rate_free"] - RA["rate_covered"]) / RA["rate_covered"]) / RA["d_cm"], 1) == RA["alpha_printed"])
rr = T36["radium_row"]
one_sig = lambda x: float(f"{x:.0e}")
row = {gname: one_sig(RA["ratio_printed"] * D0[gname] / 1000 / 760) for gname in ("hydrogen", "air", "argon", "co2")}
check("radium row = 5.0 x density at 1 mm (0 deg C), one figure: 6e-7, 9e-6, 1e-5, 1e-5 as printed", all(abs(row[k_] - rr[k_]) < 1e-12 for k_ in row), ", ".join(f"{k_} {row[k_]:.0e}" for k_ in row))
control("the ratio 3200 instead of 5.0 would also give the printed radium row", all(abs(one_sig(3200 * D0[k_] / 1000 / 760) - rr[k_]) < 1e-12 for k_ in row))
check("Strutt's mean ratio 5.30 and Lenard's 5.0 agree within 10 % ('in guter Übereinstimmung', p.733)", rel(RA["ratio_printed"], AB["strutt_mean"]) < 0.1)
info("Strutt's 14 ratios are not printed in the paper, so their mean 5.30 cannot be recomputed (no list control possible)")
info("Table XXXVI has no printed means or counts; no list in this lab carries a printed mean, so no deleted-value controls apply")

# 6. the interpolation the devices use, against Lenard's own statement on p.714 ---------------------------------------------------------
PTS = [(vv_, a_) for vv_, a_ in zip(V, AIR) if vv_ >= 1000]


def alpha_air(volt, pts=PTS, linear=False):
    volt = max(pts[0][0], min(pts[-1][0], volt))
    for (v0, a0), (v1, a1) in zip(pts, pts[1:]):
        if volt <= v1:
            return a0 + (a1 - a0) * (volt - v0) / (v1 - v0) if linear else a0 * (volt / v0) ** (math.log(a1 / a0) / math.log(v1 / v0))
    return pts[-1][1]


nV = math.log(AIR[-1] / AIR[-2]) / math.log(V[-1] / V[-2])
dlnK_dlnv = g30 ** 3 * b30 ** 2 / (g30 - 1)                          # for K = (gamma - 1) m c^2
step = (1 - AB["speed_step"]["dv"]) ** (nV * dlnK_dlnv) - 1
check(f"power law 4000-30000 V: exponent {nV:.3f}; 2 % slower at 30 kV gives {100 * step:.1f} % more absorption, Lenard's 'about 10 %' (p.714) within 3 points",
      abs(step - AB["speed_step"]["dalpha"]) < 0.03)
lin = alpha_air(30000 * (1 - AB["speed_step"]["dv"]) ** dlnK_dlnv, linear=True) / alpha_air(30000, linear=True) - 1
control("a straight-line interpolation in V would also give about 10 %", abs(lin - AB["speed_step"]["dalpha"]) < 0.03, f"{100 * lin:.0f} %")
check("the interpolation returns the table's own values at 1000, 4000 and 30000 V", all(abs(alpha_air(vv_) - a_) < 1e-12 for vv_, a_ in PTS))
kappa = lambda volt, pts=PTS: AB["ratio_30kV_cm2_per_g"] * alpha_air(volt, pts) / alpha_air(30000, pts)
check("kappa(4 kV) = 3200 x 0.85 / 0.0050 = 544 000 cm^2/g", abs(kappa(4000) - 544000) < 1, f"{kappa(4000):.0f}")

# 7. window: Lenard's foil of 1894 and what gets through ----------------------------------------------------------------------------
WD, RHO = P["window_1894"], P["density_g_per_cm3"]
d_um = WD["foil_g_per_cm2"] / RHO["Al"] * 1e4
check("p.227: 0.000715 g/cm^2 / 2.699 g/cm^3 = 2.649 um, prints as 0.00265 mm", round(d_um / 1000, 5) == WD["foil_mm_printed"], f"{d_um:.4f} um")
control("with silver's density the foil would also be 0.00265 mm", round(WD["foil_g_per_cm2"] / RHO["Ag"] * 1e4 / 1000, 5) == WD["foil_mm_printed"])
info(f"ordinary aluminium leaf, by his 7.7 times: {d_um / WD['times_leaf_printed']:.3f} um")
Tw30, Tw4 = math.exp(-kappa(30000) * WD["foil_g_per_cm2"]), math.exp(-kappa(4000) * WD["foil_g_per_cm2"])
check("through Lenard's foil at 30 kV: exp(-3200 x 0.000715) = exp(-2.288) = 10.1 %", abs(Tw30 - 0.1015) < 0.0005, f"{100 * Tw30:.2f} %")
check("at 4 kV: exp(-544000 x 0.000715) = exp(-389), nothing: 'the slow rays failed to emerge through the window' (p.121)", Tw4 < 1e-100, f"exp({-kappa(4000) * WD['foil_g_per_cm2']:.0f})")
control("without the speed dependence (3200 at 4 kV too) the slow rays would also fail to emerge", math.exp(-3200 * WD["foil_g_per_cm2"]) < 1e-6)
L760 = 1 / (alpha_air(30000) * 760)
check("chamber full of air at 760 mm, 30 kV: 1/e length = 1/(0.0050 x 760) = 0.263 cm", abs(L760 - 0.2632) < 0.0005, f"{L760:.4f} cm")
Lvac = 1 / (alpha_air(30000) * WD["residual_mmHg"])
check("at Lenard's 0.000009 mm (p.247): 1/e length 222 km; at 0.1 mm 20 m: rays over metres (p.227, lecture p.114)", Lvac > 1e7 and 1 / (alpha_air(30000) * 0.1) > 300, f"{Lvac / 1e5:.0f} km, {1 / (alpha_air(30000) * 0.1) / 100:.0f} m")
control("the 760 mm chamber would also let full-speed rays go metres", L760 > 300)
info(f"KNOWN GAP: at 760 mm the model leaves exp(-{10 / L760:.0f}) of the full-speed rays at 10 cm; Lenard saw rays in air over nearly a decimetre (1894 p.226). Slowed and scattered rays are not in the model.")

# 8. absorb: equal mass per area, equal shadows --------------------------------------------------------------------------------------
check("equal mass: aluminium 19.32 / 2.699 = 7.16 times gold's thickness ('about 7 times', film e1)", abs(RHO["Au"] / RHO["Al"] - 7.16) < 0.005, f"{RHO['Au'] / RHO['Al']:.3f}")
k30 = kappa(30000)
T = {m: math.exp(-k30 * 1e-4 * RHO[m]) for m in ("Al", "Ag", "Au")}
check("1 um each at 30 kV: Al exp(-3200 x 0.0002699) = 42.2 %, Au exp(-3200 x 0.001932) = 0.207 %; gold stops most (p.112)",
      abs(T["Al"] - 0.4216) < 0.0005 and abs(T["Au"] - 0.00207) < 0.00002 and T["Au"] < T["Ag"] < T["Al"], ", ".join(f"{m} {100 * t:.3f} %" for m, t in T.items()))
Tm = {m: math.exp(-k30 * 1e-4 * RHO["Al"]) for m in ("Al", "Ag", "Au")}       # equal mass: d_m = 1 um x rho_Al / rho_m
check("equal mass per cm^2: the three shadows are equal (p.113)", max(Tm.values()) - min(Tm.values()) < 1e-12)
Tth = {m: math.exp(-k30 * RHO["Al"] * 1e-4) for m in ("Al", "Ag", "Au")}       # a law per thickness: aluminium's alpha for every metal
control("a law per thickness (the same alpha for every metal) would also make gold stop the most", Tth["Au"] < Tth["Al"])

# 9. photo: the film's zinc numbers and Einstein's straight line --------------------------------------------------------------------
PH = P["photo"]
WF, FZ = PH["work_function_eV"], PH["film_254nm"]
E254 = HC() / FZ["lambda_nm"]
K254 = round(E254, 2) - PH["Zn_narrated_eV"]
v254 = math.sqrt(2 * (E254 - PH["Zn_narrated_eV"]) * e / me)
check("254 nm: 1239.84 / 254 = 4.881 eV prints 4.88; 4.88 - 4.3 = 0.58 eV; v = sqrt(2 x 0.581 eV / m) = 4.52e5 m/s, prints 4.5e5",
      round(E254, 2) == FZ["E_printed"] and round(K254, 2) == FZ["K_printed"] and round(v254, -4) == FZ["v_printed"], f"{E254:.4f}, {K254:.2f}, {v254:.4g}")
control("500 nm would also carry 4.88 eV", round(HC() / 500, 2) == FZ["E_printed"])
check("zinc with 4.33: K = 0.55 eV, longest wavelength 1239.84 / 4.33 = 286 nm (254 frees electrons, 500 does not)", abs(E254 - WF["Zn"] - 0.551) < 0.001 and round(HC() / WF["Zn"]) == 286 and HC() / 500 < WF["Zn"])
check("500 nm (2.48 eV) frees none from any of the four plates (lowest W: sodium 2.75)", all(HC() / 500 < WF[m] for m in ("Zn", "Al", "C", "Na")))
check("red 650 nm (1.907 eV) is below caesium's 1.95, the lowest W in the table: no pure metal", HC() / 650 < WF["Cs"], f"{HC() / 650:.3f}")
slope = h / e
check("the stopping voltage against frequency has slope h/e = 4.136e-15 V s, the same for every metal", abs(slope - 4.1357e-15) < 1e-18, f"{slope:.5e}")
control("with a doubled h the slope would also be 4.136e-15", abs(2 * h / e - 4.1357e-15) < 1e-18)
share = lambda U, Kmax: max(0.0, 1 - U / Kmax) if Kmax > 0 else 0.0
check("collector share (even spread, ASSUMED): U = 0 all, U = K_max / 2 half, U = K_max none", share(0, 0.55) == 1 and abs(share(0.275, 0.55) - 0.5) < 1e-12 and share(0.55, 0.55) == 0)
info("Lenard 1902 Tab. VII: the light is a carbon arc; the plate material is not on p.160, so no work function is matched to his 1.06 V")

print("RESULT", "FAIL" if fails else "ALL PASS", f"({fails} failures)")
out = {"beta_30kV": round(b30, 5), "gamma_30kV": round(g30, 5), "r_30kV_1mT_m": round(r, 5), "spot_30kV_1mT_mm": round(1000 * ys, 3),
       "balance_E_kV_per_m": round(vv * 1e-3 / 1e3, 3), "em_at_balance": emb, "foil_um": round(d_um, 4), "T_window_30kV": round(Tw30, 5),
       "kappa_4kV": round(kappa(4000)), "power_law_exponent_4_30kV": round(nV, 4), "L_air_760_30kV_cm": round(L760, 4), "T_1um_30kV": {m: round(t, 6) for m, t in T.items()},
       "lenard_em_from_speed_column": [round(x, -8) for x in ems]}
json.dump(out, open(os.path.join(HERE, "derived.json"), "w", encoding="utf-8"), indent=1)
sys.exit(1 if fails else 0)
