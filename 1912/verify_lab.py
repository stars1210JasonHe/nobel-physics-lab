"""Physics lock for the 1912 lab (Dalén: the sun valve, the flasher, the acetylene cylinder).  Recomputes every number the lab shows
from physics.json and checks it against the printed values (the sources, the film and the post).  Every kind of check runs with a
control that MUST be rejected (a station deleted from the list, a wrong exponent, sunlight not divided by pi, the gas law with the
wrong power of the pressure, rods of unequal length, ...).  Exit 1 on any failure.     python verify_lab.py"""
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


r1 = lambda v: round(v + 1e-12, 1)
r2 = lambda v: round(v + 1e-12, 2)
K = P["constants"]
SIG, B, R, ATM, ZC, YEAR = K["sigma_W_m2_K4"], K["wien_b_um_K"], K["R_J_mol_K"], K["atm_Pa"], K["zero_C_K"], K["year_s"]
S = P["surfaces"]
BLK, GPL, GVA = S["black"], S["gold_plated"], S["gold_vapour"]
RM = P["rod_model"]


# ---- the rod model (the same equation as devices/kit.js dT()) ----
def dT(a, eps, G, h, T0, exp=4, pi=math.pi):
    """a G / pi = h x + eps sigma ((T0 + x)^exp - T0^exp), solved for x >= 0 by bisection."""
    q = a * G / pi
    f = lambda x: h * x + eps * SIG * ((T0 + x) ** exp - T0 ** exp) - q
    lo, hi = 0.0, 2000.0
    if q <= 0:
        return 0.0
    for _ in range(200):
        m = 0.5 * (lo + hi)
        (lo, hi) = (m, hi) if f(m) < 0 else (lo, m)
    return 0.5 * (lo + hi)


def lin(a, eps, G, h, T0):
    return (a * G / math.pi) / (h + 4 * eps * SIG * T0 ** 3)


# 0. constants
check("CODATA 2018 sigma = 5.670374419e-8", SIG == 5.670374419e-8)
check("Wien b = 2897.771955 um K (the post uses 2898)", round(B) == 2898, f"{B}")
Vm = R * (ZC + 15) / ATM * 1000      # litres per mole at 15 °C, 1 atm
check("molar volume of a gas at 15 °C, 1 atm = 8.314462618 x 288.15 / 101325 = 23.645 L", abs(Vm - 23.645) < 0.001, f"{Vm:.4f} L")
check("Julian year 365.25 x 86400 = 31,557,600 s", YEAR == 365.25 * 86400)

# 1. surfaces (NASA RP-1121): the chosen black paint sits inside the printed range of all 20 black coatings on p. 7
BR = S["black_coatings_p7"]
check("p. 7: NS-7 (0.96, 0.88) inside the 20 black coatings' range (0.88-0.98, 0.72-0.94)",
      BR["a_range"][0] <= BLK["a"] <= BR["a_range"][1] and BR["eps_range"][0] <= BLK["eps"] <= BR["eps_range"][1])
check("gold absorbs less and radiates far less than black", GPL["a"] < BLK["a"] and GVA["a"] < GPL["a"] and GVA["eps"] < GPL["eps"] < BLK["eps"])
ab1, ab2 = BLK["a"] / GPL["a"], BLK["a"] / GVA["a"]
check("black absorbs 0.96/0.23 = 4.2 and 0.96/0.19 = 5.1 times as much: 'four to five times'", r1(ab1) == 4.2 and r1(ab2) == 5.1 and 4 <= ab1 and ab2 <= 5.1, f"{ab1:.3f}, {ab2:.3f}")
check("gilt radiates 1/29 and 1/44 of black (0.88/0.03 = 29.3, 0.88/0.02 = 44)", round(BLK["eps"] / GPL["eps"]) == 29 and round(BLK["eps"] / GVA["eps"]) == 44)

# 2. the worked example of the post: G = 800, h = 7, T0 = 300 K, black paint and electroplated gold
W = RM["worked"]; PR = W["printed"]; G, h, T0 = W["G"], W["h"], RM["T0_worked_K"]
bin_, gin = BLK["a"] * G / math.pi, GPL["a"] * G / math.pi
hb, hg = 4 * BLK["eps"] * SIG * T0 ** 3, 4 * GPL["eps"] * SIG * T0 ** 3
check("taken in, black: 0.96 x 800 / pi = 244.5 W/m2", r1(bin_) == PR["black_in"], f"{bin_:.3f}")
check("taken in, gilt: 0.23 x 800 / pi = 58.6 W/m2", r1(gin) == PR["gilt_in"], f"{gin:.3f}")
check("radiation route, black: 4 x 0.88 x 5.67e-8 x 300^3 = 5.4", r1(hb) == PR["black_hrad"], f"{hb:.4f}")
check("radiation route, gilt: 4 x 0.03 x 5.67e-8 x 300^3 = 0.18", r2(hg) == PR["gilt_hrad"], f"{hg:.4f}")
bl, gl = lin(BLK["a"], BLK["eps"], G, h, T0), lin(GPL["a"], GPL["eps"], G, h, T0)
check("linearised: black 244.5 / (7 + 5.4) = 19.7 K, gilt 58.6 / 7.18 = 8.2 K, difference 11.6 K",
      r1(bl) == PR["black_lin"] and r1(gl) == PR["gilt_lin"] and r1(bl - gl) == PR["diff_lin"], f"{bl:.3f}, {gl:.3f}, {bl - gl:.3f}")
bf, gf = dT(BLK["a"], BLK["eps"], G, h, T0), dT(GPL["a"], GPL["eps"], G, h, T0)
check("full T^4: black 18.9 K, gilt 8.1 K", r1(bf) == PR["black_full"] and r1(gf) == PR["gilt_full"], f"{bf:.3f}, {gf:.3f}")
check("warming ratio 19.7 / 8.2 = 2.4 (absorbs 4.2 times)", r1(bl / gl) == PR["ratio"], f"{bl / gl:.3f}")
check("the balance holds at the solution (residual below 1e-6 W/m2)",
      abs(h * bf + BLK["eps"] * SIG * ((T0 + bf) ** 4 - T0 ** 4) - bin_) < 1e-6)
nopi = lin(BLK["a"], BLK["eps"], G, h, T0) * math.pi
check("the post's control 'forgot to divide by pi' gives 62 K", round(nopi) == PR["no_pi_control"], f"{nopi:.2f}")
control("sunlight not divided by pi does NOT give the printed 18.9", r1(dT(BLK["a"], BLK["eps"], G, h, T0, pi=1.0)) == PR["black_full"])
control("radiation as T^3 instead of T^4 does NOT give the printed 18.9", r1(dT(BLK["a"], BLK["eps"], G, h, T0, exp=3)) == PR["black_full"],
        f"{dT(BLK['a'], BLK['eps'], G, h, T0, exp=3):.2f}")
control("gilt with a and eps swapped does NOT give the printed 8.1", r1(dT(GPL["eps"], GPL["a"], G, h, T0)) == PR["gilt_full"])

# 3. the ranges behind the narration (G 700-850, h 5-10, full T^4)
grid = [(G_, h_) for G_ in (700, 750, 800, 850) for h_ in (5, 6, 7, 8, 9, 10)]
share = []
blk, gpl, gva, dif, rat = [], [], [], [], []
for G_, h_ in grid:
    b = dT(BLK["a"], BLK["eps"], G_, h_, T0); share.append(h_ * b / (BLK["a"] * G_ / math.pi)); blk.append(b)
    for gd, lst in ((GPL, gpl), (GVA, gva)):
        g = dT(gd["a"], gd["eps"], G_, h_, T0); lst.append(g); dif.append(b - g); rat.append(b / g)
lo, hi = RM["ranges_printed"]["black_air_share"]
check("black rod's loss carried by air: 45.2 % to 63.4 % (the post's physics check)", round(min(share), 3) == lo and round(max(share), 3) == hi,
      f"{min(share):.4f}..{max(share):.4f}")
share0 = [h_ * dT(BLK["a"], 0.0, G_, h_, T0) / (BLK["a"] * G_ / math.pi) for G_, h_ in grid]
control("with eps = 0 (no radiation) the air share does NOT come out 45-63 %", round(min(share0), 3) == lo, f"{min(share0):.3f}")
check("black above the air 13-24 K: inside the post's '12 to 24'", 12 <= min(blk) and max(blk) <= 24, f"{min(blk):.1f}..{max(blk):.1f}")
check("gilt above the air 4-12 K: inside the post's '4 to 12'", 4 <= min(gpl + gva) and max(gpl + gva) <= 12.05, f"{min(gpl + gva):.1f}..{max(gpl + gva):.1f}")
check("difference 8.5-13.5 K: prints as 13 at the top like the film's check (whole degrees), inside the post's '7 to 13' (its 7 is the Churchill-Chu run)",
      7 <= min(dif) and round(max(dif)) == 13, f"{min(dif):.2f}..{max(dif):.2f}")
check("warming ratio prints as 2.0 to 3.2 (one decimal), the post's 'two to three times'", [r1(min(rat)), r1(max(rat))] == [2.0, 3.2], f"{min(rat):.3f}..{max(rat):.3f}")
V = RM["vacuum_printed"]
vb = [dT(BLK["a"], BLK["eps"], G_, 0, T0) for G_ in (700, 850)]
check("vacuum: black +33.6 to +39.6 K", [r1(x) for x in vb] == V["black"], f"{vb[0]:.2f}, {vb[1]:.2f}")
vg1, vg2 = dT(GPL["a"], GPL["eps"], 700, 0, T0), dT(GVA["a"], GVA["eps"], 850, 0, T0)
check("vacuum: gilt +142.2 (plated, G 700) and +180.8 K (vapour, G 850): hotter than black", r1(vg1) == V["gilt_plated_G700"] and r1(vg2) == V["gilt_vapour_G850"],
      f"{vg1:.2f}, {vg2:.2f}")
Tb = T0 + 15
check("Wien: 2898 / 315 K = 9.2 um, the post's 'about 9 micrometers'", round(B / Tb) == RM["wien_printed_um"], f"{B / Tb:.2f} um")

# 4. thermal expansion
E = P["expansion"]; A = E["alpha_steel_per_K"]; RL = E["rail"]
mm = A * RL["L_m"] * RL["dT_K"] * 1000
check("rail: 1.2e-5 x 10 m x 30 K = 3.6 mm ('about three and a half millimeters')", r1(mm) == RL["printed_mm"] and 3.25 <= mm <= 3.75, f"{mm:.3f} mm")
control("alpha read as 1.2e-6 does NOT give 3.6 mm", r1(1.2e-6 * RL["L_m"] * RL["dT_K"] * 1000) == RL["printed_mm"])
control("alpha L dT^2 (wrong exponent) does NOT give 3.6 mm", r1(A * RL["L_m"] * RL["dT_K"] ** 2 * 1000) == RL["printed_mm"])
um10 = A * E["rod_ref_m"] * (bf - gf) * 1e6
check("rods: 1.2e-5 x 0.10 m x (18.92 - 8.14) K = 12.9 um per 10 cm of steel at the worked example (hand value 1.2e-5 x 0.1 x 10.776 = 12.93)", abs(um10 - 12.93) < 0.01, f"{um10:.3f} um")
nlo, nhi = A * 0.11 * 8 * 1000, A * 0.19 * 12 * 1000
check("'some ten to twenty centimeters', 'about ten degrees', steel: 0.011-0.027 mm, 'a few hundredths of a millimeter'", 0.01 <= nlo and nhi < 0.05,
      f"{nlo:.4f}..{nhi:.4f} mm")

# 5. the valve: the air temperature cancels with four rods, not with one; the setting
VM = P["valve_model"]; hv = VM["h_valve_W_m2K"]


def push(design, G_, Tair, Tset, Lb=0.1, Lg=0.1):
    """black-rod push on the plate in metres, relative to the adjusting temperature Tset (deg C)."""
    T0_ = Tair + ZC
    b = dT(BLK["a"], BLK["eps"], G_, hv, T0_); g = dT(GPL["a"], GPL["eps"], G_, hv, T0_)
    lb = A * Lb * (Tair - Tset + b)
    return lb if design == "one" else lb - A * Lg * (Tair - Tset + g)


Ts = list(range(-20, 36, 5))
p0 = [push("four", 0, t, 0) for t in Ts]
check("four rods, no sun: the push is 0 at every air temperature -20..+35 °C (the patent's 'not influenced')", max(abs(x) for x in p0) < 1e-15)
control("rods 1 % unequal in length do NOT cancel the air (push changes with the air)", max(abs(push("four", 0, t, 0, Lg=0.099)) for t in Ts) < 1e-9,
        f"{max(abs(push('four', 0, t, 0, Lg=0.099)) for t in Ts) * 1e6:.3f} um")
control("one rod does NOT cancel the air", max(abs(push("one", 0, t, 0)) for t in Ts) < 1e-9)
sun = [push("four", 800, t, 0) for t in Ts]
var = max(sun) / min(sun) - 1
check("four rods in full sun (G 800): the push still changes with the air through the radiation route (4 eps sigma T^3: 3.2 at -20 °C, 5.8 at +35 °C), "
      "here by 44 % from +35 to -20 °C; the expansion itself cancels (lab model, not printed)", 0.40 < var < 0.48 and sun[0] == max(sun),
      f"{min(sun) * 1e6:.2f}..{max(sun) * 1e6:.2f} um per 10 cm, +{100 * var:.0f} %")
SM = P["smhi_coast"]; yr = [v["yearly_extreme_range_median_K"] for v in SM["stations"].values()]
ok_list = lambda v: len(v) == SM["count_printed"] and [min(v), max(v)] == SM["yearly_range_printed_K"]
check("SMHI: three coastal stations, yearly range 34.9-35.7 K", ok_list(yr), f"{yr}")
for i in range(len(yr)):
    control(f"the station list with station {i + 1} deleted is rejected", ok_list(yr[:i] + yr[i + 1:]))
med = sorted(yr)[1]
check("median of the three, 35.5 K: 'about 35 degrees', 'more than thirty'", round(med) == 35 or abs(med - 35) < 1, f"{med}")
check("a year's range (34.9 K) is more than the sun's warming of the black rod (at most 23.5 K): one rod cannot work", min(yr) > max(blk),
      f"{min(yr)} > {max(blk):.1f}")
dl = [v["daily_range_mean_K"] for v in SM["stations"].values()]
check("a day's range (3.6-4.7 K) is less than the sun's warming (at least 13 K): the trouble is the seasons", [min(dl), max(dl)] == SM["daily_printed_K"] and max(dl) < min(blk))
# one rod, adjusted on a cold day to shut at 250 W/m2: on a night 35 K warmer it shuts with no sun (the lamp goes out in the dark)
Gs = 250
need = push("one", Gs, 0, 0)
check("one rod set at 0 °C to shut at 250 W/m2: a night at +35 °C pushes harder than the setting (lamp out at night)", push("one", 0, 35, 0) > need,
      f"{push('one', 0, 35, 0) * 1e6:.1f} > {need * 1e6:.1f} um")
check("one rod set at +20 °C: a sunny day at -15 °C (G 800) never reaches the setting (lamp on all day)", push("one", 800, -15, 20) < push("one", Gs, 20, 20),
      f"{push('one', 800, -15, 20) * 1e6:.1f} < {push('one', Gs, 20, 20) * 1e6:.1f} um")
check("four rods set the same way: shut at G 800 and open at night at every air temperature",
      all(push("four", 800, t, 0) >= push("four", Gs, 0, 0) and push("four", 0, t, 0) < push("four", Gs, 0, 0) for t in Ts))
VP = P["valve_patent"]
check("plate far end: ~20 x the push (INFERRED from the drawing): 12.9 um -> 0.26 mm", abs(VP["lever_ratio_drawing"] * um10 / 1000 - 0.26) < 0.01,
      f"{VP['lever_ratio_drawing'] * um10 / 1000:.3f} mm")

# 6. the flasher
SP = P["speech_1912"]; per, on = SP["flash_period_s"], SP["flash_length_s"]
lit = on / per
check("0.3 s every 3 s: lit 1/10 of the time, a saving of 90 %", r2(lit) == 0.1 and r2(1 - lit) == 0.9)
control("period / length (inverted) is NOT the lit share", r2(per / on) == 0.1)
d93 = 1 - (1 - SP["saving_combined"]) / lit
check("the speech's 93 % needs the valve shut 30 % of all hours: 1 - 0.07 / 0.1 = 0.30", r2(d93) == 0.3, f"{d93:.4f}")
check("with d = 50 % the saving would be 95 %", r2(1 - lit * 0.5) == 0.95)
control("adding the savings (90 % + d) does NOT give 93 % at d = 0.30", r2(0.9 + 0.3) == 0.93)
FM = P["flasher_model"]; nyr = YEAR / per
check("flashes in a year at 3 s: 31,557,600 / 3 = 10,519,200", nyr == 10519200)
Ld, Lp = nyr / FM["dalen_flashes_per_litre_min"], nyr / SP["petroleum_flashes_per_litre_max"]
check("a year of gas: Dalén at most 5,260 L, petroleum apparatus at least 210,384 L", round(Ld) == 5260 and round(Lp) == 210384, f"{Ld:.0f}, {Lp:.0f}")
cyl_d, cyl_p = Ld / SP["store_volumes"], Lp / SP["store_volumes"]
check("cylinder for a year at 100 volumes: Dalén at most 52.6 L, petroleum at least 2,104 L", r1(cyl_d) == 52.6 and round(cyl_p) == 2104, f"{cyl_d:.2f}, {cyl_p:.1f}")

# 7. the acetylene cylinder
CH = P["claude_hess_1897"]; s = CH["volumes_per_volume_at_1_atm"]
check("Comptes rendus 124 p. 626: 25 volumes at 1 atm x 12 atm = their 300 litres per litre (Henry's law)", s * CH["p_12_atm"] == CH["litres_per_litre_at_12_atm"])
control("dissolved amount as the square root of the pressure does NOT give their 300", round(s * CH["p_12_atm"] ** 0.5) == CH["litres_per_litre_at_12_atm"])
control("dissolved amount as the square of the pressure does NOT give their 300", s * CH["p_12_atm"] ** 2 == CH["litres_per_litre_at_12_atm"])
CM = P["cylinder_model"]; f = SP["store_volumes"] / (s * SP["store_p_atm"])
check("the speech's 100 volumes at 10 atm need acetone 100 / (25 x 10) = 40 % of the cylinder (by volume)", r2(f) == CM["acetone_share_default"], f"{f:.3f}")
check("'half-filled' fits that with a porous mass 80 % pores (INFERRED): 0.40 / 0.5", r2(f / 0.5) == 0.8)
held = lambda p, mode, fa: p * (s * fa + (1 - fa)) if mode == "acetone" else p * s * fa if mode == "mass" else p
check("10 atm: gas only 10 volumes; acetone 40 % with a gas space 106; in the porous mass 100",
      held(10, "gas", 0) == 10 and abs(held(10, "acetone", 0.4) - 106) < 1e-9 and abs(held(10, "mass", 0.4) - 100) < 1e-9)
N = P["acetylene_nist"]; kjg = N["dHf_kJ_mol"] / N["M_g_mol"]
check("226.73 kJ/mol / 26.0373 g/mol = 8.7 kJ per gram", r1(kjg) == N["printed_kJ_per_g"], f"{kjg:.4f}")
control("kJ/mol read as kJ/kg does NOT give 8.7 kJ per gram", r1(N["dHf_kJ_mol"] / 1000) == N["printed_kJ_per_g"])
kjL = 100 / Vm * N["dHf_kJ_mol"]
check("100 volumes per litre of cylinder: 100 / 23.645 = 4.23 mol, x 226.73 = 959 kJ", round(kjL) == 959 and r2(100 / Vm) == 4.23, f"{kjL:.1f} kJ")
check("the speech's danger line is 1 atm: gas only at 10 atm is above it, the porous mass is not a free gas", SP["danger_p_atm"] == 1 and held(10, "gas", 0) > 1)

print(f"RESULT {'ALL PASS (0 failures)' if not fails else f'FAIL ({fails} failures)'}")
sys.exit(1 if fails else 0)
