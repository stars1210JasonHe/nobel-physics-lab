"""Physics lock for the 1913 lab (Kamerlingh Onnes: liquid helium, superconductivity).  Recomputes every number the lab shows from
physics.json and checks it against the printed values (the 1908, 1911, 1913 and 1914 papers, the lecture, the film).  Every kind of check
runs with a control that MUST fail: a wrong constant, a wrong unit, a wrong formula, a misread digit.  A control that passes is a failure.
No source used here prints a list with its own mean or count, so there is no delete-one-value control in this year (said, not skipped).
Exit 1 on any failure.  Standard library only.     python verify_lab.py"""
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
R, ATM, K0, MU0 = C["R_J_per_mol_K"], C["atm_Pa"], C["zero_C_K"], C["mu0_H_per_m"]

# ======================================================================================================================================
# 1. liquefier: the 1908 stages and the throttle (van der Waals, second-virial order)
# ======================================================================================================================================
L8, HM, INV = P["liquefier_1908"], P["helium_modern"], P["inversion_film"]
Tc, pc = HM["Tc_K"], HM["pc_bar"] * C["bar_Pa"]
Cp = HM["Cp_over_R"] * R


def vdw(Tc_, pc_):
    return 27 * R * R * Tc_ * Tc_ / (64 * pc_), R * Tc_ / (8 * pc_)      # a [Pa m6/mol2], b [m3/mol]


def t_out(T_in, p_in, Tc_=Tc, pc_=pc, cp=Cp, b_zero=False):
    """same as devices/liquefier.js tOut(): H = Cp T + (b - 2a/RT) p kept; p_out = 1 atm; positive root"""
    a, b = vdw(Tc_, pc_)
    if b_zero:
        b = 0.0
    H = cp * T_in + (b - 2 * a / (R * T_in)) * p_in
    q = H - b * ATM
    return (q + math.sqrt(q * q + 8 * cp * a * ATM / R)) / (2 * cp)


a, b = vdw(Tc, pc)
check("helium b = R T_c / 8 p_c = 23.8 cm3/mol (the 1910 film's printed b)", round(b * 1e6, 1) == 23.8, f"{b * 1e6:.3f}")
check("helium a = 27 R^2 T_c^2 / 64 p_c = 0.035 L2 bar/mol2 (the 1910 film's printed a)", round(a * 10, 3) == 0.035, f"{a * 10:.5f}")
T_inv = 2 * a / (R * b)
check("inversion 2a/(Rb) = 27/4 x 5.2 K = 35.1 K, the film's 'some thirty degrees' (printed 35)",
      abs(T_inv - INV["ratio"][0] / INV["ratio"][1] * Tc) < 1e-9 and round(T_inv) == INV["printed_K"], f"{T_inv:.2f} K")
T_air = L8["precool_air_C"] + K0
check("-190 deg C = 83.15 K", abs(T_air - 83.15) < 1e-9)
rooms = [(L8["room_K"], "room 290 K"), (T_air, "liquid air 83.15 K"), (L8["precool_H2_K"], "liquid hydrogen 15 K")]
p100 = L8["helium_p_atm"][1] * ATM
for T, nm in rooms:
    to = t_out(T, p100)
    want_cool = T < T_inv
    check(f"{nm}, 100 atm -> 1 atm: {'cools' if want_cool else 'warms'} ({T:.2f} -> {to:.2f} K)", (to < T) == want_cool)
# spot values, by hand: 15 K, 20 atm.  b - 2a/RT = 2.377e-5 - 2 x 3.468e-3 / (8.3145 x 15) = -3.185e-5 m3/mol; x 2.0265e6 Pa = -64.5 J/mol;
# H = 20.786 x 15 - 64.5 = 247.3; q = 247.3 - 2.377e-5 x 101325 = 244.9; T = (244.9 + sqrt(244.9^2 + 8 x 20.786 x 3.468e-3 x 101325 / 8.3145)) / 41.57
check("spot: 15 K, 20 atm -> 12.1 K by hand ((244.9 + sqrt(59976 + 7027)) / 41.57 = 12.12)", abs(t_out(15, 20 * ATM) - 12.12) < 0.02, f"{t_out(15, 20 * ATM):.3f}")
check("spot: 83.15 K, 100 atm -> about 89.6 K (warms 6.5 K)", abs(t_out(T_air, p100) - 89.6) < 0.2, f"{t_out(T_air, p100):.2f}")
check("spot: 15 K, 100 atm -> below 4.22 K in one pass (liquid; the model's own number is an order of magnitude only)", t_out(15, p100) < HM["boiling_K"], f"{t_out(15, p100):.2f} K")


def passes(T0, p, nmax=60):
    """perfect exchanger: T_in(n+1) = T_out(n); count passes until T_out < 4.22 K; None if it warms"""
    T = T0
    for n in range(1, nmax + 1):
        to = t_out(T, p)
        if to >= T:
            return None
        if to < HM["boiling_K"]:
            return n
        T = to
    return None


check("15 K, 20 atm: liquid after 3 passes (15 -> 12.1 -> 8.1 -> below 4.22)", passes(15, 20 * ATM) == 3, str(passes(15, 20 * ATM)))
check("15 K, 100 atm: liquid after 1 pass", passes(15, p100) == 1)
check("83.15 K and 290 K: never (each pass warms)", passes(T_air, p100) is None and passes(L8["room_K"], p100) is None)
check("15 K, 1.5 atm: cools a little each pass, liquid only after 79 passes", passes(15, 1.5 * ATM, 200) == 79, str(passes(15, 1.5 * ATM, 200)))
control("no repulsion (b = 0) would pass 'liquid air 83.15 K warms' (it cools: no inversion at all)", t_out(T_air, p100, b_zero=True) > T_air,
        f"{t_out(T_air, p100, b_zero=True):.2f} K")
control("hydrogen's critical point (33.18 K, 13 bar) in place of helium's would pass 'liquid air 83.15 K warms' (it cools: liquid air would be enough)", t_out(T_air, p100, 33.18, 13e5) > T_air,
        f"{t_out(T_air, p100, 33.18, 13e5):.2f} K")
control("C_v (3/2 R) in place of C_p: the 15 K, 20 atm spot would still read 12.1 K", abs(t_out(15, 20 * ATM, cp=1.5 * R) - 12.12) < 0.02,
        f"{t_out(15, 20 * ATM, cp=1.5 * R):.3f}")
# the liquid
d8, dm = L8["density_1908"], HM["density_g_per_mL_at_boiling"]
check("0.15 is 1/6.7 of water: 'about a seventh' (0.15 > 1/7 = 0.143)", round(1 / d8, 1) == 6.7 and d8 > 1 / 7)
check("today 0.12467 g/mL is 1/8.02 of water", round(1 / dm, 2) == 8.02)
check("60 cm3 at 0.15 weighs 9 g; at 0.12467, 7.5 g", round(60 * d8, 1) == 9.0 and round(60 * dm, 1) == 7.5)
check("1908's 4.5 K is 0.28 K above today's 4.2238 K", round(L8["boiling_K_1908"] - HM["boiling_K"], 2) == 0.28)
control("the OCR's 0.56 for a density would not give 'about a seventh'", round(1 / 0.56) == 7)

# ======================================================================================================================================
# 2. mercury, tin, lead: the printed readings
# ======================================================================================================================================
HG, SL = P["mercury_1911"], P["tin_lead_1913"]
may = HG["may"]
f_may = may["bound_ohm"] / may["R0_solid_ohm"]
check("May 1911: 3e-6 / 39.7 ohm = 7.6e-8, 'one ten-millionth' (within a factor 2 of 1e-7)", 0.5 < f_may / may["printed_fraction"] < 2, f"{f_may:.3g}")
control("the liquid's 172.7 ohm as the baseline would not give 'one ten-millionth'", 0.5 < may["bound_ohm"] / may["R0_liquid_ohm"] / may["printed_fraction"] < 2,
        f"{may['bound_ohm'] / may['R0_liquid_ohm']:.3g}")
ap = HG["april"]
check("April's bound at 3 K (< 1e-4) is the looser one; May tightens it about 1300 times", ap["ratio"][1] > f_may and round(ap["ratio"][1] / f_may, -2) == 1300,
      f"{ap['ratio'][1] / f_may:.0f}")
nov = HG["november"]
check("November: gradual 4.29 -> 4.21 K, then the step 4.21 -> 4.19 K (0.02 K wide)", nov["gradual_K"][1] == nov["step_K"][0] and round(nov["step_K"][0] - nov["step_K"][1], 3) == 0.02)
check("today's 4.15 K lies below the 1911 step (the 1911 temperatures are on the helium scale of the time)", HG["modern_Tc_K"] < nov["step_K"][1])
lec = HG["lecture"]
check("lecture '1/500' = 0.002", abs(1 / 500 - lec["before"]) < 1e-12)
check("FINDING: the lecture's 1/500 at 4.2 K is larger than April's 0.0013 at the warmer 4.3 K, so it is not the same ratio (124c: the fall from "
      "4.29 to 4.21 K is 'gradual', never a rise); the lab shows the papers' numbers and quotes the lecture apart", lec["before"] > ap["ratio"][0])
check("lecture 'a millionth' (1e-6) is above May's 7.6e-8 bound: consistent", lec["after"] > f_may)
check("tin: 3.78 and 3.806 K both round to the lecture's 3.8 K", all(round(t, 1) == 3.8 for t in SL["tin_K"]))
control("tin at 3.806 read as 3.86 would not round to 3.8", round(3.86, 1) == 3.8)
check("lead: still superconducting at 4.29 K, the estimate 6 K and today's 7.20 K both above it",
      SL["lead_highest_K"] < SL["lead_estimate_K"] < SL["modern_K"]["Pb"])
check("the bath's range 1.15 - 4.3 K reaches below tin's 3.8 K and mercury's 4.19 K", P["bath_range_K"][0] < min(SL["tin_K"]) and P["bath_range_K"][1] > nov["step_K"][0])

# ======================================================================================================================================
# 3. the 1914 lead coil (140b, 140c): inductance, relaxation times, the bound, the field at its centre
# ======================================================================================================================================
CO, MR = P["coil_1914"], P["coil_1914"]["may_run"]
L = CO["L_mH"] * 1e-3
Rr = CO["R_room_ohm"]
check("734 ohm x 1/70000 s = 10.5 mH, the printed 10 mH (within 5 %)", abs(Rr * CO["tau_room_printed_s"][0] / CO["tau_room_printed_s"][1] / L - 1) < 0.05,
      f"{Rr / 70000 * 1e3:.2f} mH")
tau_r = L / Rr
check("room: tau = 10 mH / 734 ohm = 13.6 us = 1/73400 s ('about 1 : 70000')", round(tau_r * 1e6, 1) == 13.6 and abs(1 / tau_r / 70000 - 1) < 0.06, f"1/{1 / tau_r:.0f} s")
check("140b's '2e10 times smaller' is 140c's 0.5e-10", abs(1 / CO["residual_ratio_printed"] - MR["ratio_printed"]) < 1e-24)
r_res = Rr * MR["ratio_printed"]
check("140c: 734 ohm x 0.5e-10 = 3.67e-8 ohm = 36.7 C.G.S. (printed 37)", round(r_res * C["cgs_ohm"]) == MR["r_cgs_printed"], f"{r_res * C['cgs_ohm']:.2f}")
tau_f = MR["L_cgs_printed"] / MR["r_cgs_printed"]
check("140c: L 1e7 cm / 37 = 270,270 s = 75.1 h (printed 'about 270000 seconds or 75 hours')", round(tau_f, -4) == MR["tau_s_printed"] and round(tau_f / 3600) == MR["tau_h_printed"],
      f"{tau_f:.0f} s")
check("10^7 C.G.S. is 10 mH", abs(MR["L_cgs_printed"] / C["cgs_henry_cm"] - L) < 1e-12)
fall = 1 - math.exp(-3 * 3600 / tau_f)
check("140c: then the current falls 1 - e^(-3/75.08) = 3.92 % in 3 h (printed '4 %')", round(fall, 2) == MR["fall_3h_printed"], f"{100 * fall:.2f} %")
control("1 ohm = 1e8 C.G.S. would not give 270000 s", round(MR["L_cgs_printed"] / (Rr * MR["ratio_printed"] * 1e8), -4) == MR["tau_s_printed"])
# the reverse: what the observation allows
tau_b = MR["bound_hours"] * 3600 / -math.log(1 - MR["bound_fall"])
R_b = L / tau_b
check("bound: < 4 % in 3 h -> tau > 3 h / -ln 0.96 = 73.49 h", round(tau_b / 3600, 2) == 73.49, f"{tau_b / 3600:.3f} h")
check("bound: R < 10 mH / 73.49 h = 3.78e-8 ohm; 734 / R > 1.94e10, 'more than ten billion times'",
      round(R_b * 1e8, 2) == 3.78 and round(Rr / R_b / 1e10, 2) == 1.94 and Rr / R_b > 1e10, f"{R_b:.4g} ohm, {Rr / R_b:.4g}")
x1911 = CO["bound_1911"] * Rr / R_b
check("1911's 1e-7 against 1914's 1/1.94e10: 1942 times further ('more than a thousand')", round(x1911) == 1942 and x1911 > 1000, f"{x1911:.0f}")
check("the paper's forward 75.1 h and the reverse 73.5 h differ only by 3.92 % rounded to 4 % (same computation, run both ways)",
      abs(tau_f / tau_b - math.log(0.96) / math.log(1 - fall)) < 1e-9)
AR = CO["april_run"]
tau_a = AR["hours"] * 3600 / -math.log(1 - AR["accuracy"])
check("April run: no fall beyond 10 % in 1 h -> tau > 9.49 h", round(tau_a / 3600, 2) == 9.49, f"{tau_a / 3600:.3f} h")
check("140c current: 0.4 A, then 0.36 A after the refill (a 10 % step)", round(1 - MR["after_refill_A"] / MR["I0_A"], 2) == 0.10)
control("the OCR's 0.56 A after the refill would be a rise, not a fall", 0.56 < MR["I0_A"])
# the coil's geometry and the field at its centre
r1 = CO["tube_diameter_mm"] / 2 * 1e-3
r2 = r1 + CO["layer_thick_mm"] * 1e-3
ln_ = CO["layer_long_mm"] * 1e-3
N = CO["turns"]


def b_centre(I, r1_=r1, r2_=r2, l_=ln_):
    h = l_ / 2
    return MU0 * N * I / (2 * (r2_ - r1_)) * math.log((r2_ + math.hypot(r2_, h)) / (r1_ + math.hypot(r1_, h)))


def b_sum(I, n=200):
    """second instrument: the same turns as n x n single loops spread evenly over the winding section"""
    s = 0.0
    for i in range(n):
        r = r1 + (r2 - r1) * (i + 0.5) / n
        for j in range(n):
            z = -ln_ / 2 + ln_ * (j + 0.5) / n
            s += MU0 * (I * N / (n * n)) * r * r / (2 * (r * r + z * z) ** 1.5)
    return s


B1 = b_centre(1.0) * 1e4
check("coil: field at the centre 602 G per ampere (thick-solenoid formula)", round(B1) == 602, f"{B1:.1f} G/A")
check("coil: the formula and a sum over 40,000 single turns agree within 0.1 %", abs(b_sum(1.0) * 1e4 / B1 - 1) < 1e-3, f"{b_sum(1.0) * 1e4:.2f} G/A")
control("the tube's diameter (8 mm) read as its radius changes the field by more than 10 %", abs(b_centre(1.0, 2 * r1, 2 * r1 + (r2 - r1)) * 1e4 / B1 - 1) < 0.10)
check("100,000 G at the centre of this coil would need 100000 / 602 = 166 A", round(P["magnet_footnote_1913"]["target_gauss"] / B1) == 166)
check("at 0.6 A its own field is 361 G, below both thresholds (600 G at 4.2 K, 1000 G at 1.8 K)", round(0.6 * B1) == 361 and 0.6 * B1 < P["threshold_lecture"]["gauss"])
check("heat if the coil had its room resistance: 0.6 A^2 x 734 ohm = 264 W", round(0.36 * Rr) == 264)
A_w = CO["wire_mm2"][0] / CO["wire_mm2"][1]
check("the coil's current density 49 (A/mm2) in 1/70 mm2 wire is 0.70 A", round(P["ring_1914"]["coil_density_printed"] * A_w, 2) == 0.70)
wire_len = N * math.pi * (r1 + r2)
rho_pb = Rr * A_w * 1e-6 / wire_len
check("lead's resistivity implied by the coil: 734 ohm x (1/70 mm2) / (1000 x pi x 19 mm = 59.7 m) = 1.76e-7 ohm m", round(rho_pb * 1e9) == 176, f"{rho_pb:.4g}")
check("second instrument (handbook, UNVERIFIED, recalled): lead 2.08e-7 ohm m at 20 deg C, within 20 %", abs(rho_pb / 2.08e-7 - 1) < 0.20, f"{rho_pb / 2.08e-7:.3f}")
control("winding radius taken as the tube's (4 mm): resistivity 2.4 times too large, outside 20 %", abs(Rr * A_w * 1e-6 / (N * 2 * math.pi * r1) / 2.08e-7 - 1) < 0.20)

# ======================================================================================================================================
# 4. the 1914 lead ring (141b): its inductance, the bound
# ======================================================================================================================================
RG = P["ring_1914"]
h, w = RG["thick_cm"] * 1e-2, RG["width_cm"] * 1e-2
am = RG["r_in_cm"] * 1e-2 + h / 2
gmd = 0.2235 * (h + w)
L_ring = MU0 * am * (math.log(8 * am / gmd) - 2)
L_ring2 = MU0 * am * (math.log(8 * am / math.sqrt(h * w / math.pi)) - 1.75)
check("ring: L = mu0 x 1.35 cm x (ln(8 x 1.35 / 0.1453) - 2) = 39.2 nH", round(L_ring * 1e9, 1) == 39.2, f"{L_ring * 1e9:.3f} nH")
check("ring: the round-wire formula (same area) agrees within 2 %", abs(L_ring2 / L_ring - 1) < 0.02, f"{L_ring2 * 1e9:.3f} nH")
control("dropping the -2 in the ring formula would still agree within 2 %", abs(MU0 * am * math.log(8 * am / gmd) / L_ring2 - 1) < 0.02)
dens = RG["I_A"] / (h * w * 1e6)
check("ring: 320 A / (3 x 3.5 mm2) = 30.5 A/mm2, printed '30'", round(dens) == RG["density_printed"], f"{dens:.2f}")
control("the OCR's thickness 0.38 cm would not give 30", round(RG["I_A"] / (3.8 * 3.5)) == RG["density_printed"])
tau_ring = RG["hours"] * 3600 / -math.log(1 - RG["constant_to"])
R_ring_b = L_ring / tau_ring
check("ring: constant to 1 % for half an hour -> tau > 0.5 h / -ln 0.99 = 49.7 h; R < 2.19e-13 ohm",
      round(tau_ring / 3600, 1) == 49.7 and round(R_ring_b * 1e13, 2) == 2.19, f"{tau_ring / 3600:.2f} h, {R_ring_b:.3g} ohm")
R_ring_room = rho_pb * 2 * math.pi * am / (h * w)
check("ring at room temperature: 1.76e-7 x 2 pi x 1.35 cm / 0.105 cm2 = 1.42 milliohm; tau = 27.6 us",
      round(R_ring_room * 1e3, 2) == 1.42 and round(L_ring / R_ring_room * 1e6, 1) == 27.6, f"{R_ring_room * 1e3:.3f} mohm, {L_ring / R_ring_room * 1e6:.2f} us")
check("ring: room / helium > 6.4e9 (1.42e-3 / 2.19e-13 = 6.49e9)", R_ring_room / R_ring_b > 6.4e9, f"{R_ring_room / R_ring_b:.3g}")

# ======================================================================================================================================
# 5. pendulum: Foucault's law
# ======================================================================================================================================
PD = P["pendulum"]
Om = 360 / PD["sidereal_day_s"] * 3600
check("Omega = 360 deg / 86164.0905 s = 15.041 deg/h", round(Om, 3) == 15.041, f"{Om:.5f}")
control("a solar day (86400 s) would give 15.041", round(360 / 86400 * 3600, 3) == 15.041)
rate = lambda lat: Om * math.sin(math.radians(lat))
check("Groningen 53.22 N: 15.041 x sin 53.22 = 15.041 x 0.8009 = 12.05 deg/h; a full turn in 29.88 h",
      round(rate(PD["places"]["Groningen"]), 2) == 12.05 and round(360 / rate(PD["places"]["Groningen"]), 2) == 29.88, f"{rate(53.22):.4f}, {360 / rate(53.22):.3f} h")
check("Leiden 52.16 N: 11.88 deg/h, a full turn in 30.31 h", round(rate(PD["places"]["Leiden"]), 2) == 11.88 and round(360 / rate(PD["places"]["Leiden"]), 2) == 30.31)
check("at the pole one turn per sidereal day, at the equator none", abs(360 / rate(90) - PD["sidereal_day_s"] / 3600) < 1e-9 and abs(rate(0)) < 1e-12)
control("a cos law would give a turn per day at the equator and none at the pole", abs(Om * math.cos(math.radians(90))) > 1)
Tp = lambda Lm: 2 * math.pi * math.sqrt(Lm / PD["g_m_per_s2"])
check("a 10 m pendulum swings in 2 pi sqrt(10 / 9.80665) = 6.345 s", round(Tp(10), 3) == 6.345, f"{Tp(10):.4f}")
TA = PD["thesis_apparatus"]
check("the 1879 thesis: measured 12.04 and theory 12.03 deg/h, within 0.2 % of 15.041 x sin 53.22 = 12.05",
      all(abs(TA[k] / rate(PD["places"]["Groningen"]) - 1) < 0.002 for k in ("measured_deg_per_h", "theory_deg_per_h")))
control("Leiden's latitude (52.16) would also be within 0.2 % of his 12.04", abs(TA["measured_deg_per_h"] / rate(PD["places"]["Leiden"]) - 1) < 0.002)
check("his 1.2 m pendulum swings in 2 pi sqrt(1.2 / 9.80665) = 2.198 s", round(Tp(TA["length_m"]), 3) == 2.198, f"{Tp(TA['length_m']):.4f}")
check("in one swing at Groningen the plane turns 12.05 deg/h x 6.345 s / 3600 = 0.0212 deg", round(rate(53.22) * Tp(10) / 3600, 4) == 0.0212)

print()
print(f"RESULT {'ALL PASS (0 failures)' if fails == 0 else f'FAIL ({fails} failures)'}")
sys.exit(1 if fails else 0)
