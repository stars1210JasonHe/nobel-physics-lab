"""Physics lock for the 1910 lab (van der Waals: the equation of state of gases and liquids).  Recomputes every number the lab shows
from physics.json and checks it against the printed values (the published blog's tables, Andrews 1869, Dewar 1898).  Every kind of
check runs with a control that MUST fail (a value deleted from a printed list, b taken as the molecular volume, an ideal gas, a wrong
heat capacity, the Boyle temperature taken for the inversion temperature).  Exit 1 on any failure.     python verify_lab.py"""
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


C = P["constants"]
R, NA, ATM, BAR, K0 = C["R_J_per_mol_K"], C["N_A_per_mol"], C["atm_Pa"], C["bar_Pa"], C["zero_C_K"]
G = {k: v for k, v in P["gases"].items() if isinstance(v, dict)}
PB = P["printed_blog_1910"]
rnd = lambda v, n: round(v + 1e-12, n)


def ab(g):
    """van der Waals a (Pa m6/mol2) and b (m3/mol) from T_c and p_c"""
    Tc, pc = G[g]["Tc_K"], G[g]["pc_bar"] * BAR
    return 27 * R * R * Tc * Tc / (64 * pc), R * Tc / (8 * pc)


diam = lambda b, k=4: (3 * b / (k * 2 * math.pi / 4 * NA)) ** (1 / 3)      # b = k N_A (4/3) pi (d/2)^3 = k pi N_A d^3 / 6 ; k = 4 is his rule

# 1. b, a, d and Z_c of the seven gases, against the blog's printed tables ------------------------------------------------------------
check("seven gases in physics.json", len(G) == 7, ", ".join(G))
for g, (bp, ap, dp) in ((k, v) for k, v in PB["b_a_d"].items() if k != "units"):
    a, b = ab(g)
    ok = rnd(b * 1e6, 1) == bp and rnd(a * 10, 3) == ap and rnd(diam(b) * 1e9, 3) == dp
    check(f"{g}: b = R T_c / 8 p_c = {b * 1e6:.2f} cm3/mol, a = 27 R^2 T_c^2 / 64 p_c = {a * 10:.4f} L2 bar/mol2, d = {diam(b) * 1e9:.4f} nm, "
          f"print as {bp}, {ap}, {dp}", ok)
aN, bN = ab("N2")
check("N2 by hand: b = 8.31446 x 126.2 / (8 x 3397800) = 38.60e-6 m3/mol", abs(8.314462618 * 126.2 / (8 * 3397800) - bN) < 1e-12 and abs(bN * 1e6 - 38.60) < 0.005)
dq = diam(bN, 1)
check("b taken as the molecular volume itself gives N2 0.50 nm (the blog's printed control)", rnd(dq * 1e9, 2) == PB["d_N2_if_b_were_the_molecular_volume_nm"], f"{dq * 1e9:.3f} nm")
control("b taken as the molecular volume would also print 0.313 nm for N2", rnd(dq * 1e9, 3) == PB["b_a_d"]["N2"][2])

zc = {g: G[g]["pc_bar"] * BAR / (G[g]["rhoc_mol_per_L"] * 1000 * R * G[g]["Tc_K"]) for g in G}
for g, zp in PB["Zc_measured"].items():
    check(f"{g}: measured Z_c = p_c / (rho_c R T_c) = {zc[g]:.4f} prints as {zp}", rnd(zc[g], 3) == zp)
lo, hi = PB["Zc_range_printed"]
ok_list = lambda v: len(v) == PB["Zc_count_printed"] and all(lo <= rnd(z, 2) <= hi for z in v) and all(z < PB["Zc_vdw"] for z in v)
zl = list(PB["Zc_measured"].values())
check("the printed Z_c list: 7 gases, all between 0.23 and 0.31, all below 3/8", ok_list(zl))
for i in range(len(zl)):
    control(f"the Z_c list with value {i + 1} ({zl[i]}) deleted is rejected", ok_list(zl[:i] + zl[i + 1:]))
control("an eighth gas at 3/8 would also pass", ok_list(zl + [0.375]))
young = P["lecture_1910"]["young_Zc"]
check("Young's 1/3.77 = 0.2653 (lecture p.258) sits inside the measured run 0.23-0.31", abs(1 / 3.77 - young["value"]) < 5e-5 and lo < young["value"] < hi)

# 2. the critical point, found numerically (not by the formulas it is checked against) ----------------------------------------------
def p_vdw(V, T, a, b):
    return R * T / (V - b) - a / (V * V)


def extrema(T, a, b, n=4000):
    """the volumes where dp/dV changes sign, scanned on a log grid from 1.05 b to 200 b"""
    out, prev = [], None
    for i in range(n + 1):
        V = b * 1.05 * (200 / 1.05) ** (i / n)
        h = V * 1e-6
        s = (p_vdw(V + h, T, a, b) - p_vdw(V - h, T, a, b)) > 0
        if prev is not None and s != prev:
            out.append(V)
        prev = s
    return out


aC, bC = ab("CO2")
lo_, hi_ = 0.8 * G["CO2"]["Tc_K"], 1.2 * G["CO2"]["Tc_K"]
for _ in range(60):                                          # the temperature where the two extrema merge
    mid = 0.5 * (lo_ + hi_)
    if extrema(mid, aC, bC):
        lo_ = mid
    else:
        hi_ = mid
Tc_num = 0.5 * (lo_ + hi_)
check("CO2: the extrema merge at T = 8a / 27 R b = 304.2 K (numerical, 1e-4)", abs(Tc_num / (8 * aC / (27 * R * bC)) - 1) < 1e-4 and abs(Tc_num - 304.2) < 0.05, f"{Tc_num:.4f} K")
Vc, pcm = 3 * bC, aC / (27 * bC * bC)
check("at V_c = 3b, T_c the slope and the bending vanish, and p = a / 27 b^2 = 73.80 bar",
      abs((p_vdw(Vc * 1.001, Tc_num, aC, bC) - p_vdw(Vc * 0.999, Tc_num, aC, bC)) / pcm) < 1e-6 and abs(p_vdw(Vc, Tc_num, aC, bC) / BAR - 73.8) < 0.01)
check("Z_c = p_c V_c / R T_c = 3/8 for the equation", abs(pcm * Vc / (R * 8 * aC / (27 * R * bC)) - PB["Zc_vdw"]) < 1e-12)
control("an ideal gas (a = b = 0) has extrema somewhere on the isotherm", any((R * 250 / (V * 1.001) - R * 250 / (V * 0.999)) > 0 for V in (1e-5, 1e-4, 1e-3, 1e-2)))


# 3. reduced units and the equal-area line ----------------------------------------------------------------------------------------
def pr(v, T):
    return 8 * T / (3 * v - 1) - 3 / (v * v)


def bis(f, lo, hi, n=200):
    flo = f(lo)
    for _ in range(n):
        mid = 0.5 * (lo + hi)
        fm = f(mid)
        if (fm > 0) == (flo > 0):
            lo, flo = mid, fm
        else:
            hi = mid
    return 0.5 * (lo + hi)


def spinodals(T):
    g = lambda v: 4 * T * v ** 3 - (3 * v - 1) ** 2          # dp_r/dv_r = 0  <=>  4 T v^3 = (3v - 1)^2
    return bis(g, 1 / 3 + 1e-12, 1.0), bis(g, 1.0, 1e4)


def roots(P_, T, vlo, vhi):
    v1 = bis(lambda v: pr(v, T) - P_, 1 / 3 + 1e-12, vlo)
    top = vhi * 2
    while pr(top, T) > P_:
        top *= 2
    return v1, bis(lambda v: pr(v, T) - P_, vhi, top)


def area(P_, T, vlo, vhi):
    v1, v3 = roots(P_, T, vlo, vhi)
    return (8 * T / 3) * math.log((3 * v3 - 1) / (3 * v1 - 1)) + 3 / v3 - 3 / v1 - P_ * (v3 - v1)


def coexist(T):
    vlo, vhi = spinodals(T)
    P_ = bis(lambda x: area(x, T, vlo, vhi), max(pr(vlo, T), 1e-12), pr(vhi, T), 100)
    return (P_,) + roots(P_, T, vlo, vhi)


# reduced form holds for two different gases at the same reduced state
aN2, bN2 = ab("N2")
for Tr_, Vr_ in ((0.95, 2.0), (1.4, 0.8)):
    pc_ = lambda g: G[g]["pc_bar"] * BAR
    q = [p_vdw(Vr_ * 3 * ab(g)[1], Tr_ * G[g]["Tc_K"], *ab(g)) / pc_(g) for g in ("CO2", "N2")]
    check(f"reduced state T_r {Tr_}, V_r {Vr_}: CO2 and N2 give the same p_r = {q[0]:.6f} = (8 T_r / (3V_r - 1) - 3 / V_r^2)", abs(q[0] - q[1]) < 1e-9 and abs(q[0] - pr(Vr_, Tr_)) < 1e-9)
control("8 T_r replaced by 3 T_r would also give the same p_r", abs(3 * 0.95 / (3 * 2.0 - 1) - 3 / 4.0 - pr(2.0, 0.95)) < 1e-6)

EA = PB["equal_area_CO2"]
P9, v1, v3 = coexist(EA["Tr"])
Vc_cm3 = 3 * bC * 1e6
M_C = G["CO2"]["M_g_per_mol"]
check(f"CO2 at 0.9 T_c = {0.9 * G['CO2']['Tc_K']:.1f} K: equal areas at p_r = {P9:.5f} prints as {EA['pr']}; x 73.80 bar = {P9 * 73.8:.2f} prints as {EA['p_bar']}",
      rnd(P9, 3) == EA["pr"] and rnd(P9 * G["CO2"]["pc_bar"], 1) == EA["p_bar"] and rnd(0.9 * G["CO2"]["Tc_K"], 1) == EA["T_K"])
rl, rv = M_C / (v1 * Vc_cm3), M_C / (v3 * Vc_cm3)
check(f"liquid 44.009 / ({v1:.4f} x {Vc_cm3:.2f}) = {rl:.4f} g/cm3, vapour {rv:.4f} g/cm3, print as 0.568 and 0.146",
      rnd(rl, 3) == EA["rho_liquid_g_cm3"] and rnd(rv, 3) == EA["rho_vapour_g_cm3"])
vlo9, vhi9 = spinodals(0.9)
check("the two areas are equal at p* (residual below 1e-9)", abs(area(P9, 0.9, vlo9, vhi9)) < 1e-9)
pm = 0.5 * (pr(vlo9, 0.9) + pr(vhi9, 0.9))
control("a line half-way between the loop's dip and hump would also cut equal areas", abs(area(pm, 0.9, vlo9, vhi9)) < 1e-6, f"residual {area(pm, 0.9, vlo9, vhi9):.4f}")
unstable = lambda T: any(4 * T * v ** 3 < (3 * v - 1) ** 2 for v in [0.34 + 0.01 * i for i in range(3000)])     # dp_r/dv_r > 0 somewhere
check("at 0.9 T_c the isotherm has a stretch where p rises with V (the wave)", unstable(0.9))
control("at 1.1 T_c the isotherm still has such a stretch", unstable(1.1))

# 4. Andrews' tube at 13.1 C, the device 'andrews' --------------------------------------------------------------------------------
A = P["andrews_1869"]
T13 = A["T_C"] + K0
P13, l13, g13 = coexist(T13 / G["CO2"]["Tc_K"])
p13 = P13 * G["CO2"]["pc_bar"] * BAR / ATM
check(f"model at 13.1 C: T_r = 286.25 / 304.2 = {T13 / 304.2:.4f}, p* = {P13:.4f} x 73.8 bar = {p13:.2f} atm; liquid {l13 * Vc_cm3:.1f}, vapour {g13 * Vc_cm3:.1f} cm3/mol",
      abs(p13 - 56.85) < 0.01 and abs(l13 * Vc_cm3 - 85.5) < 0.1 and abs(g13 * Vc_cm3 - 235.5) < 0.1)
check(f"the equation's flat line lies above Andrews' 48.89 atm: by {100 * (p13 / A['p_surface_atm'] - 1):.1f} % (the blog: 'more than thirty percent too high' at 0.9 T_c)", p13 > A["p_all_liquid_atm"])
rise = A["p_two_thirds_atm"] - A["p_surface_atm"]
check(f"Andrews p.582: two thirds condensed at 49.15: 49.15 - 48.89 = {rise:.2f} atm = {100 * rise / A['p_surface_atm']:.2f} % of 48.89", abs(rise - 0.26) < 1e-9)
rise_all = A["p_all_liquid_atm"] - A["p_surface_atm"]
check(f"Andrews p.582: all liquid at 50.4: 50.4 - 48.89 = {rise_all:.2f} atm = {100 * rise_all / A['p_surface_atm']:.1f} %, still below the equation's flat line", abs(rise_all - 1.51) < 1e-9 and A["p_all_liquid_atm"] < p13)
control("49.15 taken as the all-liquid pressure would also be the p.582 'entirely absorbed' value", A["p_two_thirds_atm"] == A["p_all_liquid_atm"])
TcC = G["CO2"]["Tc_K"] - K0
check(f"model critical temperature {TcC:.2f} C (today's T_c) against Andrews' 30.92 C: within 0.2 C, and both NIST readings too",
      abs(TcC - A["Tc_C"]) < PB["Tc_CO2_within_C"] and all(abs(t - K0 - A["Tc_C"]) < PB["Tc_CO2_within_C"] for t in PB["Tc_CO2_NIST_readings_K"]))
ideal_rises = any(R * T13 / (V * 1.001e-6) > R * T13 / (V * 0.999e-6) for V in range(40, 2000))
control("an ideal gas at 13.1 C would have a stretch where p rises with V (so a surface)", ideal_rises)
xl = (g13 - 1.5) / (g13 - l13)                              # lever rule at V = 1.5 V_c = 192.8 cm3/mol
check(f"lever rule at V = 1.5 V_c: liquid share by amount = ({g13:.4f} - 1.5) / ({g13:.4f} - {l13:.4f}) = {xl:.4f}; by volume x V_l / V = {xl * l13 / 1.5:.4f}",
      abs(xl - 0.2847) < 0.0005 and abs(xl * l13 / 1.5 - 0.1263) < 0.0005)
control("the share by amount and the share by volume would be the same number", abs(xl - xl * l13 / 1.5) < 0.01)

# 5. inversion and Boyle temperatures -------------------------------------------------------------------------------------------
LEC = P["lecture_1910"]
for g, (tcp, tbp, tip) in ((k, v) for k, v in PB["inversion_table_K"].items() if k != "columns"):
    a, b = ab(g)
    Ti, Tb = 2 * a / (R * b), a / (R * b)
    ok = abs(Ti / G[g]["Tc_K"] - LEC["inversion_over_Tc"][0] / LEC["inversion_over_Tc"][1]) < 1e-12 and abs(Tb / G[g]["Tc_K"] - 27 / 8) < 1e-12
    check(f"{g}: 2a / R b = {Ti:.3f} K = 27/4 x {G[g]['Tc_K']}; a / R b = {Tb:.3f} K; print as {tcp}, {tbp}, {tip}",
          ok and rnd(G[g]["Tc_K"], 1) == tcp and round(Tb) == tbp and round(Ti) == tip)
inv_ok = lambda rows: len(rows) == PB["inversion_count_printed"]
rows = [k for k in PB["inversion_table_K"] if k != "columns"]
for i in range(len(rows)):
    control(f"the inversion table with row {rows[i]} deleted is rejected", inv_ok(rows[:i] + rows[i + 1:]))
aH, bH = ab("H2")
TiH = 2 * aH / (R * bH)
check(f"hydrogen: 223.97 K = {TiH - K0:.1f} C, T_c {G['H2']['Tc_K'] - K0:.1f} C; Dewar's -205 C = {P['dewar_1898']['T_C'] + K0:.2f} K",
      rnd(TiH - K0, 1) == PB["H2_inversion_C"] and rnd(G["H2"]["Tc_K"] - K0, 1) == PB["H2_critical_C"] and round(P["dewar_1898"]["T_C"] + K0) == PB["dewar_precool_K"])
control("the Boyle temperature a / R b taken for the inversion would also print 224 K for hydrogen", round(aH / (R * bH)) == 224)

# 6. the throttle, the device 'throttle' ----------------------------------------------------------------------------------------
HC = P["heat_capacity"]["degrees_of_freedom"]
cp = lambda g: (HC["monatomic" if g == "He" else "diatomic"] / 2 + 1) * R


def t_out(g, T1, p1_atm, p2_atm, Cp=None):
    a, b = ab(g)
    Cp = Cp or cp(g)
    p1, p2 = p1_atm * ATM, p2_atm * ATM
    H = Cp * T1 + (b - 2 * a / (R * T1)) * p1
    A_, B_, C_ = Cp, b * p2 - H, -2 * a * p2 / R
    return (-B_ + math.sqrt(B_ * B_ - 4 * A_ * C_)) / (2 * A_), H


mu = lambda g, T: (2 * ab(g)[0] / (R * T) - ab(g)[1]) / cp(g) * ATM      # K per atm
p_out = P["lab_choices"]["outlet_p_atm"]
TN, HN = t_out("N2", 293.15, 100, p_out)
check(f"N2, 20 C, 100 atm -> 1 atm: T_out = {TN:.2f} K (cools by {293.15 - TN:.1f} K); H the same on both sides",
      abs(TN - 267.83) < 0.01 and abs(cp("N2") * TN + (ab("N2")[1] - 2 * ab("N2")[0] / (R * TN)) * p_out * ATM - HN) < 1e-6)
check(f"N2 at 293.15 K: dT/dp = (2a / R T - b) / C_p = (1.1223e-4 - 3.860e-5) / 29.10 x 101325 = {mu('N2', 293.15):.4f} K/atm", abs(mu("N2", 293.15) - 0.2562) < 0.0005)
TN5, _ = t_out("N2", 293.15, 100, p_out, Cp=2.5 * R)
control("C_p = 5/2 R for nitrogen (a wrong f) would give the same outlet within 0.1 K", abs(TN5 - TN) < 0.1, f"{TN5:.2f} K")
D = P["dewar_1898"]
TD, _ = t_out("H2", D["T_C"] + K0, D["p_atm"], p_out)
check(f"Dewar's run, H2 at 68.15 K and 180 atm -> 1 atm: one pass to {TD:.2f} K, below T_c 33.18 K", abs(TD - 30.72) < 0.01 and TD < G["H2"]["Tc_K"])
TH, _ = t_out("H2", 293.15, 100, p_out)
check(f"H2 at 20 C, 100 atm: warms to {TH:.2f} K (above its inversion temperature 224 K)", TH > 293.15 and mu("H2", 293.15) < 0)
mu1 = lambda g, T: (ab(g)[0] / (R * T) - ab(g)[1]) / cp(g)
control("dT/dp with the attraction counted once, (a / R T - b) / C_p, would also turn at 224 K for hydrogen", abs(bis(lambda T: mu1("H2", T), 50, 1000) - TiH) < 1)
for g in ("N2", "H2", "He"):
    Ti = 2 * ab(g)[0] / (R * ab(g)[1])
    check(f"{g}: dT/dp changes sign at T_inv = {Ti:.2f} K", mu(g, Ti * 0.999) > 0 > mu(g, Ti * 1.001) and abs(mu(g, Ti)) < 1e-12)
check("colder inlet, bigger drop per atm (H2: 68 K against 150 K)", mu("H2", 68.15) > mu("H2", 150) > 0)
# the equation's boiling point at 1 atm, against Dewar's measured 21 K for hydrogen
Tb1 = bis(lambda t: coexist(t)[0] * G["H2"]["pc_bar"] * BAR - ATM, 0.45, 0.99, 60) * G["H2"]["Tc_K"]
check(f"the equation's boiling point of hydrogen at 1 atm: {Tb1:.2f} K, within 10 % of Dewar's 21 K", abs(Tb1 / D["boiling_K"] - 1) < 0.10)
check("Dewar's one pass (30.7 K) stays above the equation's boiling point: in one pass the gas only gets colder", TD > Tb1)

# 7. the box readouts at the default state (CO2, 300 K, 0.5 L/mol) -----------------------------------------------------------
V5 = 0.5e-3
pid, pb_, pv = R * 300 / V5 / ATM, R * 300 / (V5 - bC) / ATM, p_vdw(V5, 300, aC, bC) / ATM
check(f"box, CO2 300 K 0.5 L: ideal 2494.3 / 5e-4 = {pid:.2f} atm; b adds {pb_ - pid:.2f}; a takes {aC / V5 ** 2 / ATM:.2f}; van der Waals {pv:.2f} atm",
      abs(pid - 49.23) < 0.01 and abs(pb_ - pid - 4.61) < 0.01 and abs(pv - 39.40) < 0.02)
control("leaving out b would give the same pressure within 1 atm", abs(R * 300 / V5 / ATM - aC / V5 ** 2 / ATM - pv) < 1)

print("RESULT", "FAIL" if fails else "ALL PASS", f"({fails} failures)")
out = {g: {"a_Pa_m6": ab(g)[0], "b_m3": ab(g)[1], "d_nm": diam(ab(g)[1]) * 1e9, "Zc": zc[g], "Tinv_K": 2 * ab(g)[0] / (R * ab(g)[1])} for g in G}
out["CO2_13_1C"] = {"p_star_atm": p13, "V_l_cm3": l13 * Vc_cm3, "V_g_cm3": g13 * Vc_cm3}
out["dewar_one_pass_K"] = TD
out["H2_boiling_model_K"] = Tb1
json.dump(out, open(os.path.join(HERE, "derived.json"), "w", encoding="utf-8"), indent=1)
sys.exit(1 if fails else 0)
