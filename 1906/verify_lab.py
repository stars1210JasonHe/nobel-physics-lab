"""Physics lock for the 1906 lab (J. J. Thomson: cathode rays, ions in gases).  Recomputes every number the lab shows from physics.json
and checks it against the printed values.  Every kind of check runs with a control that MUST fail (a value deleted from a list, a wrong
exponent, a wrong unit, a wrong constant).  Exit 1 on any failure.     python verify_lab.py"""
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


mean = lambda v: sum(v) / len(v)
rel = lambda a, b: abs(a - b) / abs(b)
U, MOD = P["units"], P["modern"]
EM_TODAY = MOD["e_over_m_C_per_kg"]
ME_TODAY_SI = 1 / EM_TODAY                                   # kg/C
ME_TODAY_EMU = ME_TODAY_SI * 1e3 * U["emu_charge_C"]         # g per emu of charge
MH_SI = MOD["M_H_g_per_mol"] * 1e-3 / MOD["faraday_C_per_mol"]

# ======================================================================================================================================
# 1. cup: Table 1 of 1897 (Q, W, I = H rho)
# ======================================================================================================================================
T1 = P["table1_1897"]
rows1 = [(t, i + 1, *r) for t, rs in T1["tubes"].items() for i, r in enumerate(rs)]
for t, rs in T1["tubes"].items():
    check(f"Table 1, tube {t}: {T1['row_counts'][t]} rows", len(rs) == T1["row_counts"][t])
    for k in range(len(rs)):
        control(f"Table 1, tube {t} with row {k + 1} deleted is rejected (count {len(rs) - 1}, printed {T1['row_counts'][t]})", len(rs[:k] + rs[k + 1:]) == T1["row_counts"][t])
me1 = lambda wq, I, ex=2: I ** ex / (2 * wq)
v1 = lambda wq, I: 2 * wq / I
bad = []
for t, k, gas, wq, I, me_p, v_p in rows1:
    if rel(me1(wq, I), me_p) > 0.12: bad.append((t, k, "m/e"))
    if rel(v1(wq, I), v_p) > 0.12: bad.append((t, k, "v"))
check("Table 1: every row's m/e = I^2/2(W/Q) and v = 2(W/Q)/I within 12 % of the print, except the 3 print inconsistencies (tube 1 rows 8 m/e+v, 10 v)",
      len(bad) == T1["print_inconsistency_count"] and sorted(bad) == sorted([("1", 8, "m/e"), ("1", 8, "v"), ("1", 10, "v")]), str(bad))
small = sorted({(t, k) for t, k, gas, wq, I, me_p, v_p in rows1 if 0.08 < max(rel(me1(wq, I), me_p), rel(v1(wq, I), v_p)) <= 0.12})
listed = sorted((m["tube"], m["row"]) for m in T1["print_small_misses"])
check("Table 1: the rows missing by 8-12 % are exactly the listed tube 2 rows 2 and 6", small == listed == [("2", 2), ("2", 6)], str(small))
control("the small-miss list with tube 2 row 6 dropped would match the table", small == [("2", 2)])
control("Table 1 with I to the first power (m/e = I / 2(W/Q)) would also reproduce the rows",
        all(rel(me1(wq, I, 1), me_p) <= 0.12 for t, k, gas, wq, I, me_p, v_p in rows1))
h8 = [r for r in rows1 if r[0] == "1" and r[1] == 8][0]
check("tube 1 row 8 (hydrogen) with W/Q = 6e11 instead of the printed 6e12: 205^2 / 1.2e12 = .35e-7 and 1.2e12 / 205 = 5.9e9, the printed .35e-7 and 6e9",
      rel(me1(6e11, 205), h8[5]) < 0.02 and rel(v1(6e11, 205), h8[6]) < 0.03, f"{me1(6e11, 205):.3e}, {v1(6e11, 205):.3e}")
check("tube 1 row 8 as printed gives a speed above light's: 2 x 6e12 / 205 = 5.9e10 cm/s > 3e10", v1(6e12, 205) > MOD["c_m_per_s"] * 100, f"{v1(6e12, 205):.2e} cm/s")
mes = [r[5] for r in rows1]
RG = T1["range_printed"]
check("Table 1: m/e printed from .32e-7 to 1.0e-7", min(mes) == RG["min"] and max(mes) == RG["max"])
imn, imx = mes.index(min(mes)), mes.index(max(mes))
control("the table with its smallest row (.32) deleted still gives the printed range", min(mes[:imn] + mes[imn + 1:]) == RG["min"])
control("the table with its largest row (1.0) deleted still gives the printed range", max(mes[:imx] + mes[imx + 1:]) == RG["max"])
# row 1 in SI (blog): erg/emu -> J/C is x 1e-7 / 10; G cm -> T m is x 1e-6
R1 = T1["row1_SI"]; wq0, I0 = rows1[0][3], rows1[0][4]
wqSI = wq0 * U["erg_J"] / U["emu_charge_C"]; ISI = I0 * U["gauss_T"] * U["cm_m"]
meSI, vSI = ISI ** 2 / (2 * wqSI), 2 * wqSI / ISI
check("row 1: 4.6e11 erg/emu = 4600 J/C; 230 G cm = 2.3e-4 T m", abs(wqSI - R1["W_over_Q_V"]) < 1e-6 and abs(ISI - R1["I_Tm"]) < 1e-12, f"{wqSI:.1f}, {ISI:.2e}")
check("row 1: (2.3e-4)^2 / (2 x 4600) = 5.75e-12 kg/C, e/m 1.74e11, v = 9200 / 2.3e-4 = 4.0e7 m/s = 0.13 c",
      abs(meSI - R1["m_over_e_kg_per_C"]) < 1e-15 and abs(1 / meSI - R1["e_over_m_C_per_kg"]) / R1["e_over_m_C_per_kg"] < 0.005
      and abs(vSI - R1["v_m_per_s"]) < 1 and abs(vSI / MOD["c_m_per_s"] - R1["v_over_c"]) < 0.005, f"{meSI:.3e}, {1 / meSI:.3e}, {vSI:.3e}, {vSI / MOD['c_m_per_s']:.3f} c")
control("forgetting that one emu of charge is 10 C would still give 5.75e-12", abs(I0 * 1e-6) ** 2 / (2 * wq0 * 1e-7) == R1["m_over_e_kg_per_C"])
check("row 1 m/e is about 1 % above today's 5.686e-12 kg/C", 0.005 < meSI / ME_TODAY_SI - 1 < 0.015, f"{100 * (meSI / ME_TODAY_SI - 1):.2f} %")
check("hydrogen ion: 1.008e-3 / 96485 = 1.045e-8 kg/C, about 1800 x row 1", abs(MH_SI - 1.0447e-8) < 1e-11 and 1700 < MH_SI / meSI < 1900, f"{MH_SI:.4e}, {MH_SI / meSI:.0f}")
v4600 = math.sqrt(2 * 4600 * EM_TODAY)
check("an electron through 4600 V: sqrt(2 x 4600 x 1.7588e11) = 4.02e7 m/s, the row's 4e7", abs(v4600 - 4.02e7) < 0.01e7, f"{v4600:.4e}")

# ======================================================================================================================================
# 2. cross: Table 2 of 1897 (crossed fields)
# ======================================================================================================================================
T2 = P["table2_1897"]
rows2 = T2["rows"]
check("Table 2: 7 rows", len(rows2) == T2["row_count"])
for k in range(len(rows2)):
    control(f"Table 2 with run {k + 1} deleted is rejected (count {len(rows2) - 1}, stated {T2['row_count']})", len(rows2[:k] + rows2[k + 1:]) == T2["row_count"])
me2 = lambda th, H, F, l, ex=2: H ** ex * l / (F * th)
ok2 = all(rel(F / H, v_p) <= 0.12 and rel(me2(a / b, H, F, l), me_p) <= 0.12 for gas, a, b, H, F, l, me_p, v_p in rows2)
check("Table 2: every row's v = F/H and m/e = H^2 l / F theta within 12 % of the print", ok2,
      "; ".join(f"{F / H:.2e} {me2(a / b, H, F, l):.2e}" for gas, a, b, H, F, l, me_p, v_p in rows2))
control("Table 2 with H to the first power (m/e = H l / F theta) would also reproduce the rows",
        all(rel(me2(a / b, H, F, l, 1), me_p) <= 0.12 for gas, a, b, H, F, l, me_p, v_p in rows2))
g, a, b, H, F, l, mp, vp = rows2[0]
check("row 1 by hand: 5.5^2 x 5 / (1.5e10 x 8/110) = 151.25 / 1.091e9 = 1.39e-7 (printed 1.3e-7); 1.5e10 / 5.5 = 2.73e9 (printed 2.8e9)",
      abs(me2(a / b, H, F, l) - 1.386e-7) < 0.005e-7 and abs(F / H - 2.727e9) < 0.005e9)
# the device's model: with the row's rays (v = F/H, m/e from the row), the row's F and H put the spot back in the middle
def bal(row):
    gas, a, b, H, F, l, mp, vp = row; v_, em_ = F / H, 1 / me2(a / b, H, F, l)
    thE, thB = em_ * F * l / v_ ** 2, em_ * H * l / v_
    return abs(thE - a / b) < 1e-12 and abs(thE - thB) < 1e-12

check("model: for every row, the row's F and H give theta_E = the printed theta and theta_B = theta_E (spot in the middle)", all(bal(r) for r in rows2))
g, a, b, H, F, l, mp, vp = rows2[0]
v_, em_ = F / H, 1 / me2(a / b, H, F, l)
control("a model with theta_B = (e/m) H l / v^2 (the electric form for the magnet) would also balance row 1", abs(em_ * F * l / v_ ** 2 - em_ * H * l / v_ ** 2) < 1e-12)
mean2 = mean([r[6] for r in rows2])
check("Table 2: mean printed m/e 1.29e-7 g/emu is more than twice today's 0.569e-7 (blog: 'more than twice too large')", 2 < mean2 / ME_TODAY_EMU < 2.5,
      f"{mean2:.3e} / {ME_TODAY_EMU:.4e} = {mean2 / ME_TODAY_EMU:.2f}")
PL = T2["plates"]
Fv = 1.5e10 * U["abvolt_V"]
check("F = 1.5e10 emu = 150 V/cm; across plates 1.5 cm apart: 225 V", abs(Fv - 150) < 1e-9 and abs(Fv * PL["apart_cm"] - 225) < 1e-9)
th2V = (a / b) * (T2["two_volts"]["V"] / PL["apart_cm"]) / Fv
check("two volts on the plates, row 1's rays: 0.0727 x (2/1.5) / 150 = 6.5e-4 rad = 0.037 deg", abs(th2V - 6.46e-4) < 0.02e-4, f"{th2V:.3e} rad, {math.degrees(th2V):.4f} deg")
check("Table 1's first row is 2.3 x closer to today than Table 2's mean (1.01 vs 2.26 x today)", rows1[0][5] / ME_TODAY_EMU < mean2 / ME_TODAY_EMU)

# ======================================================================================================================================
# 3. conduct: Thomson & Rutherford 1896, the saturation current
# ======================================================================================================================================
C6 = P["conduction_1896"]


def fit(tab):
    E, I = tab["E"], tab["observed"]
    (E1, i1), (E2, i2) = [(e, i) for e, i in zip(E, I) if e in tab["starred"]]
    C = (i2 - i1) / (i1 ** 2 / E1 ** 2 - i2 ** 2 / E2 ** 2)
    return C, i1 + C * i1 ** 2 / E1 ** 2


def cur(E, C, I):                                            # eq. (4) solved: i / I = (sqrt(x^4 + 4x^2) - x^2) / 2, x = E / sqrt(C I)
    x2 = E * E / (C * I)
    return I * (math.sqrt(x2 * x2 + 4 * x2) - x2) / 2


off = []
for gas, tab in C6["tables"].items():
    C, I = fit(tab)
    check(f"{gas}: both starred rows lie on eq. (4) with C = {C:.3f}, I = {I:.2f}", all(abs(cur(e, C, I) - i) < 1e-9 for e, i in zip(tab["E"], tab["observed"]) if e in tab["starred"]))
    for e, ic in zip(tab["E"], tab["calculated"]):
        if ic is not None and abs(cur(e, C, I) - ic) > max(1.0, 0.04 * ic):
            off.append((gas, e, ic, round(cur(e, C, I), 1)))
    worst = max(abs(cur(e, C, I) - i) / i for e, i in zip(tab["E"], tab["observed"]))
    check(f"{gas}: eq. (4) within 12 % of every observed current", worst < 0.12, f"worst {100 * worst:.1f} %")
    E1, i1 = tab["E"][0], tab["observed"][0]
    control(f"{gas}: Ohm's law through the first row (i proportional to E) would also be within 12 %", all(abs(i1 * e / E1 - i) / i < 0.12 for e, i in zip(tab["E"], tab["observed"])))
check("printed 'calculated' currents: all within 1 unit or 4 % of eq. (4) from the starred rows, except air at 35 V (printed 67, we get 61.1) and 140 V (86, we get 95.6)",
      [(o[0], o[1]) for o in off] == [("air", 35), ("air", 140)], str(off))
# no curve of eq. (4) passes through all three printed air values: fit two, the third misses
ta = C6["tables"]["air"]; cp = [(e, c) for e, c in zip(ta["E"], ta["calculated"]) if c is not None]


def fit2(p1, p2):
    (E1, i1), (E2, i2) = p1, p2
    C = (i2 - i1) / (i1 ** 2 / E1 ** 2 - i2 ** 2 / E2 ** 2); return C, i1 + C * i1 ** 2 / E1 ** 2


miss = [abs(cur(cp[k][0], *fit2(*[cp[j] for j in range(3) if j != k])) - cp[k][1]) for k in range(3)]
check("no single curve of eq. (4) goes through the printed air values 38, 67, 86 (each, from the other two, misses by > 5)", min(miss) > 5, ", ".join(f"{m:.1f}" for m in miss))
ch = C6["tables"]["chlorine"]; Cc, Ic = fit(ch)
check("chlorine by hand: C = (245 - 65) / (65^2/81 - 245^2/4900) = 180 / 39.91 = 4.51, I = 245 + 4.51 x 12.25 = 300.2; at 18 V: 115 (printed 116)",
      abs(Cc - 4.510) < 0.002 and abs(Ic - 300.25) < 0.05 and abs(cur(18, Cc, Ic) - 115.3) < 0.1, f"{Cc:.4f}, {Ic:.2f}, {cur(18, Cc, Ic):.2f}")
# the closed form solves eq. (4), and is eq. (6) on the straight part
for x in (0.01, 0.3, 1.0, 5.0):
    r = (math.sqrt(x ** 4 + 4 * x * x) - x * x) / 2
    if abs((1 - r) - r * r / (x * x)) > 1e-12: check(f"closed form at x = {x}", False)
check("closed form: 1 - r = r^2 / x^2 at x = 0.01, 0.3, 1, 5; and r -> x for small x (eq. 6)", abs((math.sqrt(1e-8 + 4e-4) - 1e-4) / 2 / 0.01 - 1) < 0.006)
r_wrong = lambda x: x / (1 + x)
control("r = x / (1 + x) (a plain saturating curve) would also solve eq. (4)", abs((1 - r_wrong(1.0)) - r_wrong(1.0) ** 2) < 1e-9)
A1 = C6["air_1V"]
check("p.401-402: i/I = E U T / l^2 = 1/30 with E = 1 V, l = 1 cm, T = 1/10 s gives U = 0.33 cm/s per V/cm", abs(A1["i_over_I_at_1V"] / A1["T_s"] - A1["U_cm_per_s_per_V_per_cm"]) < 0.005)
control("T = 1/30 s (the 1/30 read as the time) would also give U = 0.33", abs(A1["i_over_I_at_1V"] / (1 / 30) - A1["U_cm_per_s_per_V_per_cm"]) < 0.005)
Ca, Ia = fit(C6["tables"]["air"])
x1 = 1 / math.sqrt(Ca * Ia)
check("the air table's own curve gives i/I = 1/36.9 at 1 V, the same order as the paper's 1/30 (another experiment, l about 1 cm)", 0.5 < x1 / A1["i_over_I_at_1V"] < 2, f"1/{1 / x1:.1f}")
# T: n(t) = N / (1 + alpha N t) halves at t = 1 / (alpha N) = 1 / sqrt(q alpha); C = alpha l^3 / e U^2 with alpha = l e / T^2 I gives eq. (5)
q_, al, l_, e_, U_ = 3.0, 0.7, 1.3, 1.1, 0.9
N = math.sqrt(q_ / al); T_ = 1 / math.sqrt(q_ * al); I_ = q_ * l_ * e_
check("half-life: N / (1 + alpha N T) = N / 2 when T = 1 / sqrt(q alpha)", abs(N / (1 + al * N * T_) - N / 2) < 1e-12)
check("eq. (5): C = alpha l^3 / e U^2 equals l^4 / (I T^2 U^2)", abs(al * l_ ** 3 / (e_ * U_ ** 2) - l_ ** 4 / (I_ * T_ ** 2 * U_ ** 2)) < 1e-12)
s = 0.25
small, sat = cur(1, Ca, s * Ia) / cur(1, Ca, Ia), s
check("rays at a quarter: the saturation current falls to 0.25, the current at 1 V only to 0.50 (sqrt), p.403", abs(sat - 0.25) < 1e-12 and abs(small - 0.5) < 0.01, f"{small:.3f}")
control("if C also scaled with the rays, the 1 V current would fall as much as the saturation current", abs(cur(1, Ca * s, s * Ia) / cur(1, Ca, Ia) - small) < 0.01)

# ======================================================================================================================================
# 4. cloud: Thomson 1898, the charge of an ion
# ======================================================================================================================================
CL = P["cloud_1898"]; W = CL["worked_run"]


def rho_sat(t):                                              # g/cm^3, Buck (1981) over water (modern), via the ideal gas
    es = 6.1121 * math.exp((18.678 - t / 234.5) * (t / (257.14 + t)))
    return es * 100 * 18.015 / (8.314 * (273.15 + t)) / 1e6


def water(x, g1=W["gamma_minus_1"], dilute=True):
    """Thomson p.539: cool adiabatically to 273 + t1 = (273 + t0) / x^g1, then L q = C M (t - t1), q = rho0 / x - rho_sat(t)."""
    t0 = W["t0_C"]; t1 = (273 + t0) / x ** g1 - 273
    p1 = rho_sat(t0) / (x if dilute else 1); k = W["C_air"] * W["air_g_per_cm3"] * 273 / (273 + t0) / x / W["L_cal_per_g"]
    lo, hi = t1, t0
    for _ in range(80):
        mid = (lo + hi) / 2
        lo, hi = (lo, mid) if rho_sat(mid) > p1 - k * (mid - t1) else (mid, hi)
    t = (lo + hi) / 2
    return p1 - rho_sat(t), t, t1


q36, tf, t1 = water(W["x"])
check("p.539: (273 + 16) / 1.36^0.41 - 273 = -18.2 C", abs(t1 - W["t1_C"]) < 0.05, f"{t1:.2f}")
check("vapour density at 16 C: today 1.362e-5 g/cc, Thomson .0000134 (within 2 %)", rel(rho_sat(16), W["rho_vap_16C_printed"]) < 0.02, f"{rho_sat(16):.4e}")
check("water deposited by x = 1.36: Thomson's procedure with today's vapour densities gives 47.8e-7 g/cc, printed 47.7e-7 (within 1 %); t = 1.1 C (printed 1.2)",
      rel(q36, W["q_g_per_cm3"]) < 0.01 and abs(tf - W["t_final_C"]) < 0.3, f"{q36:.4e}, t {tf:.2f}")
WO = CL["water_other_expansions"]
check("x = 1.35 and 1.40: 4.72e-6, 5.01e-6 against the printed 4.74e-6, 4.94e-6 (within 2 %)", all(rel(water(x)[0], qq) < 0.02 for x, qq in zip(WO["x"], WO["q_g_per_cm3"])),
      ", ".join(f"{water(x)[0]:.3e}" for x in WO["x"]))
control("a monatomic gas (gamma - 1 = 0.67) would also deposit 47.7e-7", rel(water(W["x"], 0.67)[0], W["q_g_per_cm3"]) < 0.01, f"{water(W['x'], 0.67)[0]:.3e}")
control("vapour not thinned by the expansion would also deposit 47.7e-7", rel(water(W["x"], dilute=False)[0], W["q_g_per_cm3"]) < 0.01, f"{water(W['x'], dilute=False)[0]:.3e}")
a2 = 9 * W["mu"] * W["v_rays_cm_s"] / (2 * W["g"]); a_ = math.sqrt(a2); vol = 4 / 3 * math.pi * a_ ** 3; n_exp = W["q_g_per_cm3"] / vol
check("p.541: a^2 = 9 x 1.8e-4 x .14 / (2 x 981) = 11.56e-8 (printed 11.5e-8), a = 3.40e-4 (3.39e-4), 4/3 pi a^3 = 1.64e-10 (1.63e-10)",
      rel(a2, W["a2_printed"]) < 0.01 and rel(a_, W["a_printed"]) < 0.005 and rel(vol, W["drop_volume_printed"]) < 0.01, f"{a2:.4e}, {a_:.4e}, {vol:.4e}")
check("n = 47.7e-7 / 1.63e-10 = 2.93e4 (printed 2.94e4); x 1.36 = 4.0e4 before the expansion", rel(W["q_g_per_cm3"] / W["drop_volume_printed"], W["n_expanded_printed"]) < 0.01
      and rel(n_exp * W["x"], W["n_before_printed"]) < 0.02, f"{W['q_g_per_cm3'] / W['drop_volume_printed']:.4e}, {n_exp * W['x']:.4e}")
control("the drop radius with 2/9 and 9/2 swapped (a^2 = 2 mu v / 9 g) would also give 11.5e-8", rel(2 * W["mu"] * W["v_rays_cm_s"] / (9 * W["g"]), W["a2_printed"]) < 0.01)
lk = W["capacity_esu"] * 2 * W["divisions_per_minute"] / (W["divisions_for_two_cells"] * 60)
check("charge per second: 38 x (2E / 90 divisions) x 9 divisions / 60 s = 38 E / 300 exactly", abs(lk - 38 / 300) < 1e-15)
A_ = math.pi * (W["electrode_diameter_cm"] / 2) ** 2
e_calc = lk / (A_ * W["n_before_printed"] * W["u0_esu"])
check("e = (38/300) / (pi 1.8^2 x 4e4 x 480) = 6.48e-10 esu; printed 6.3e-10, 2.9 % lower (his arithmetic, not ours: the inputs are as printed)",
      0.02 < e_calc / W["e_printed_esu"] - 1 < 0.035, f"{e_calc:.4e}")
control("u0 left at 1.6 (cm/s per volt per cm, not converted to esu) would also give about 6.3e-10", rel(lk / (A_ * W["n_before_printed"] * 1.6), W["e_printed_esu"]) < 0.05)
NC = CL["nuclei_correction"]
r52 = NC["speed_ratio"] ** 1.5
check("3 times faster: drops sqrt(3) times larger, 3^(3/2) = 5.196 times fewer: '1 : 5.2'", abs(r52 - NC["count_ratio_printed"]) < 0.005, f"{r52:.4f}")
check("measured speeds .41 / .14 = 2.93, 'three times faster'", abs(W["v_norays_cm_s"] / W["v_rays_cm_s"] - 3) < 0.1)
check("6.3 x (1 + 1/5.2) = 7.51, printed 7.4 (within 2 %; noted in the film's check)", rel(W["e_printed_esu"] * 1e10 * (1 + 1 / NC["count_ratio_printed"]), NC["e_after_printed"] * 1e10) < 0.02)
control("the speed ratio 3 used as the count ratio (6.3 x 4/3 = 8.4) would also give 7.4", rel(W["e_printed_esu"] * 1e10 * (1 + 1 / 3), NC["e_after_printed"] * 1e10) < 0.02)
ER = CL["e_corrected_runs"]
ok_list = lambda v: len(v) == ER["count"] and round(mean(v) + 1e-12, 1) == ER["mean_printed"]
check("p.542: six corrected values, mean prints as 7.3", ok_list(ER["values"]), f"{mean(ER['values']):.4f}")
for i in range(len(ER["values"])):
    rest = ER["values"][:i] + ER["values"][i + 1:]
    control(f"p.542: the list with value {i + 1} ({ER['values'][i]}) deleted is rejected", ok_list(rest), f"n={len(rest)}, mean {mean(rest):.3f}")
control("the uncorrected first value 6.3 put in for the 7.4 would still give 7.3 (6 values)", ok_list([6.3] + ER["values"][1:]), f"{mean([6.3] + ER['values'][1:]):.3f}")
WC = CL["wall_correction"]
e65 = WC["factor_num"] / WC["factor_den"] * ER["mean_printed"]
check("p.543: 8/9 x 7.3 = 6.49, printed 6.5", round(e65, 1) == WC["e_final_printed"] * 1e10, f"{e65:.3f}")
control("9/8 x 7.3 = 8.2 would also print 6.5", round(9 / 8 * ER["mean_printed"], 1) == WC["e_final_printed"] * 1e10)
eC = WC["e_final_printed"] * U["esu_charge_C"]
check("6.5e-10 esu = 2.17e-19 C = 1.35 x today; 6.3e-10 esu = 2.10e-19 C; 6e-10 (1899) = 2.0e-19 C", abs(eC - 2.168e-19) < 0.001e-19 and abs(eC / MOD["e_C"] - 1.35) < 0.005
      and abs(W["e_printed_esu"] * U["esu_charge_C"] - 2.101e-19) < 0.001e-19 and abs(CL["e_1899"]["value"] * U["esu_charge_C"] - 2.0e-19) < 0.01e-19, f"{eC:.4e}, {eC / MOD['e_C']:.3f}")
# the device's model at Thomson's run: n = 4e4 ions per cc before x = 1.36 -> falls at .14; rays off, 4e4 / 5.2 nuclei -> .41
def fall(n_before, x, mu=W["mu"]):
    q = water(x)[0]; a = (3 * q * x / (4 * math.pi * n_before)) ** (1 / 3)
    return 2 * W["g"] * a * a / (9 * mu), a
v_on, a_on = fall(W["n_before_printed"], W["x"]); v_off, _ = fall(W["n_before_printed"] / NC["count_ratio_printed"], W["x"])
check("model: 4e4 ions per cc, x = 1.36: drops of 3.4e-4 cm falling at .14 cm/s (printed .14 within 3 %)", rel(v_on, W["v_rays_cm_s"]) < 0.03, f"{a_on:.3e} cm, {v_on:.4f} cm/s")
check("model, rays off: 4e4 / 5.2 nuclei fall at .41 cm/s (printed .41 within 5 %)", rel(v_off, W["v_norays_cm_s"]) < 0.05, f"{v_off:.4f}")
control("4e4 / 3 nuclei (the speed ratio as the count ratio) would also fall at .41", rel(fall(W["n_before_printed"] / 3, W["x"])[0], W["v_norays_cm_s"]) < 0.05, f"{fall(W['n_before_printed'] / 3, W['x'])[0]:.3f}")

print("RESULT", "FAIL" if fails else "ALL PASS", f"({fails} failures)")
out = {"table1_row1_SI": {"m_over_e": meSI, "v": vSI}, "table2_mean_over_today": mean2 / ME_TODAY_EMU,
       "conduct_fits": {k: dict(zip(("C", "I"), fit(t))) for k, t in C6["tables"].items()}, "cloud_q_1_36": q36, "cloud_e_from_inputs_esu": e_calc}
json.dump(out, open(os.path.join(HERE, "derived.json"), "w", encoding="utf-8"), indent=1)
sys.exit(1 if fails else 0)
