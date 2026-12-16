"""Physics lock for the 1902 lab (the Zeeman effect).  Recomputes every number the four devices show from physics.json and checks it
against the printed values (Zeeman 1897, his Nobel lecture, the episode's own Appendix A, NIST).  Every kind of check runs with a
control that MUST fail (a printed list with one value deleted, a wrong constant, a wrong exponent, a missing factor).  Exit 1 on any
failure.     python verify_lab.py"""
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


K, LN, Z, ZL, PR = P["constants"], P["lines"], P["zeeman_1897"], P["zeeman_lecture_1903"], P["printed_in_the_episode"]
c, h, gs, em, step = K["c_m_per_s"], K["h_J_s"], K["g_s"], K["e_over_m_C_per_kg"], K["muB_over_h_Hz_per_T"]
rel = lambda a, b: abs(a - b) / abs(b)

# ---------------------------------------------------------------- 1. constants: one step per tesla, two ways
check("eB/(4 pi m) per tesla = muB/h (1.75882e11 / 4 pi = 1.39962e10 Hz)", rel(em / (4 * math.pi), step) < 1e-8, f"{em / (4 * math.pi):.6e} vs {step:.6e}")
control("eB/(2 pi m) (the angular shift taken as frequency) does NOT give muB/h", rel(em / (2 * math.pi), step) < 1e-3)
check("muB / h = muB/h as printed", rel(K["muB_J_per_T"] / h, step) < 1e-8, f"{K['muB_J_per_T'] / h:.6e}")
em_emu = em * 1e-3 / K["emu_charge_C"]          # C/kg -> emu/g: 1 emu = 10 C, 1 kg = 1000 g
check("e/m today in emu/g: 1.7588e11 / 10 / 1000 = 1.7588e7 (Zeeman: 'of the order 10^7')", abs(math.log10(em_emu / Z["e_over_m_order_emu_per_g"])) < 0.5, f"{em_emu:.4e}")
control("the SI number 1.76e11 read as emu/g is NOT of the order 10^7", abs(math.log10(em / Z["e_over_m_order_emu_per_g"])) < 0.5)

# ---------------------------------------------------------------- 2. wavelengths (NIST: air table for Na, level table for all)
lv = lambda k: 1e7 / (LN[k]["E_upper_cm"] - LN[k]["E_lower_cm"])          # vacuum, nm
n_air = lv("Na_D2") / LN["Na_D2"]["lambda_air_nm"]
check("air index from Na D2 (589.1583 vac / 588.9951 air) about 1.000277", 1.00026 < n_air < 1.00030, f"{n_air:.6f}")
d1 = lv("Na_D1") / n_air
check("second arm: D1 from its level energy and that index = the table's 589.592424 nm", abs(d1 - LN["Na_D1"]["lambda_air_nm"]) < 0.0005, f"{d1:.5f}")
control("without the air index D1 would NOT match the table", abs(lv("Na_D1") - LN["Na_D1"]["lambda_air_nm"]) < 0.0005, f"{lv('Na_D1'):.5f}")
lam = {k: LN[k].get("lambda_air_nm") or lv(k) / n_air for k in ("Na_D2", "Na_D1", "Cd_480", "Cd_644")}
check("Cd 5s6s 3S1 -> 5s5p 3P1 is Zeeman's 'blue line (480 μμ)'", abs(lam["Cd_480"] - Z["cadmium_blue_nm"]) < 0.05, f"{lam['Cd_480']:.3f} nm")
check("Cd 1D2 -> 1P1 is the red line 643.85 nm", abs(lam["Cd_644"] - 643.85) < 0.01, f"{lam['Cd_644']:.3f} nm")
Dsp = lam["Na_D1"] - lam["Na_D2"]
check("D spacing 0.597 nm; periods differ by about 1 in 1000 (lecture)", abs(Dsp - 0.5973) < 0.0002 and 900 < lam["Na_D2"] / Dsp < 1100, f"{Dsp:.4f} nm, 1 in {lam['Na_D2'] / Dsp:.0f}")

# ---------------------------------------------------------------- 3. the normal step and Zeeman's measurement
stepnm = lambda L, B: (L * 1e-9) ** 2 * step * B / c * 1e9
s1 = stepnm(lam["Na_D2"], 1.0)
check("step at D2, 1 T: (588.995e-9)^2 x 1.39962e10 / 2.99792e8 = 0.0162 nm (printed 0.0162)", round(s1, 4) == PR["step_nm_D2_1T"], f"{s1:.5f} nm")
check("step at 1 T = 13.996 GHz (printed)", round(step / 1e9, 3) == PR["step_GHz_1T"])
check("one step / D spacing = 1/37 (printed)", round(Dsp / s1) == PR["step_over_D_spacing_den"], f"1/{Dsp / s1:.1f}")
B_Z = Z["field_CGS"] * 1e-4                      # 10^4 G = 1 T
f_z, f_l = Z["widening_fraction_of_D_spacing"]["num"] / Z["widening_fraction_of_D_spacing"]["den"], 1 / ZL["widening_fraction_den"]
check("Zeeman 1897 (1/40 at 10^4 CGS) and 1903 (1/30) are the size of one step at 1 T (within a factor 1.4)", all(0.7 < f / (s1 / Dsp) < 1.4 for f in (f_z, f_l)), f"1/40, 1/30 vs 1/{Dsp / s1:.1f}")
check("lecture: 1/30 of the D spacing = 0.2 Angstrom", abs(Dsp / ZL["widening_fraction_den"] * 10 - ZL["widening_angstrom"]) < 0.005, f"{Dsp / 30 * 10:.3f} A")
control("with the proton's e/m (1836 x smaller) the step would NOT be the size Zeeman saw", 0.7 < f_z / (s1 / 1836 / Dsp) < 1.4)
pc = Z["period_change"]["num"] / Z["period_change"]["den"]
check("1/40,000 of the period = 1/40 of the D spacing x (1 in 1000)", rel(pc, f_z / ZL["D_period_ratio_den"]) < 1e-12)
T = 589e-9 / c
em_z = 4 * math.pi * pc / (Z["field_CGS"] * T)  # his eq. (6): dT/T = (e/m) H T / 4 pi, inverted (emu, G, seconds)
check("his eq. (6): 4 pi / (40000 x 1e4 x 1.9647e-15 s) = 1.60e7 emu/g (printed 1.60e7)", round(em_z, -5) == PR["zeeman_e_over_m_emu_per_g"], f"{em_z:.4e}")
check("that is 9 % below today's 1.7588e7 (printed)", round(100 * (1 - em_z / em_emu)) == PR["zeeman_below_today_percent"], f"{100 * (1 - em_z / em_emu):.1f} %")
control("with H = 10^3 (wrong exponent) it would NOT be of the order 10^7", abs(math.log10(4 * math.pi * pc / (1e3 * T) / 1e7)) < 0.5)

# ---------------------------------------------------------------- 4. Lorentz's model (oscillator device)
w0 = 2 * math.pi * c / 589e-9
wL = em * 1.0 / 2
check("wL / w0 at 589 nm, 1 T = 8.794e10 / 3.198e15 = 2.75e-5 (printed)", round(wL / w0, 7) == PR["omegaL_over_omega0_589_1T"], f"{wL / w0:.4e}")
root = lambda q, sense: math.sqrt(w0 ** 2 + (q * 1.0 / 2) ** 2) - sense * q * 1.0 / 2   # |omega| of the circle turning with 'sense' (+1 ccw seen from +B), charge/mass q
ccw, cw = root(-em, +1), root(-em, -1)
check("electron: the counterclockwise circle (B toward you) is the faster one", ccw > cw, f"{ccw:.6e} > {cw:.6e}")
check("the two circles differ by eB/m exactly", rel(ccw - cw, em) < 1e-6, f"{ccw - cw:.5e}")
control("a positive charge does NOT make the counterclockwise circle faster", root(+em, +1) > root(+em, -1))
check("second order wL^2 / 2 w0 = 3.8e-10 of w0 (printed)", round(wL ** 2 / (2 * w0) / w0, 11) == PR["second_order_over_omega0"], f"{wL ** 2 / 2 / w0 / w0:.2e}")
larmor_ps = 2 * math.pi / wL * 1e12
check("the ellipse turns once in 2 pi / wL = 2 pi / 8.794e10 = 71.4 ps at 1 T", abs(larmor_ps - 71.4) < 0.05, f"{larmor_ps:.2f} ps")
dr = P["drawn"]["oscillator_exaggeration"] * wL / w0
check("drawn change of speed at 1 T, 589 nm: 4000 x 2.75e-5 = 11 %", abs(dr - 0.11) < 0.005, f"{dr:.3f}")

# ---------------------------------------------------------------- 5. today's patterns (magnet device)
def lande(L, S, J, g_s=gs):
    if J == 0:
        return 0.0
    a, b, cc = J * (J + 1), S * (S + 1), L * (L + 1)
    return (a - b + cc) / (2 * a) + g_s * (a + b - cc) / (2 * a)


F = lambda n: math.factorial(int(round(n)))


def threej(j1, j2, j3, m1, m2, m3):
    if abs(m1 + m2 + m3) > 1e-9 or j3 < abs(j1 - j2) - 1e-9 or j3 > j1 + j2 + 1e-9 or abs(m1) > j1 or abs(m2) > j2 or abs(m3) > j3:
        return 0.0
    tri = math.sqrt(F(j1 + j2 - j3) * F(j1 - j2 + j3) * F(-j1 + j2 + j3) / F(j1 + j2 + j3 + 1))
    pre = math.sqrt(F(j1 + m1) * F(j1 - m1) * F(j2 + m2) * F(j2 - m2) * F(j3 + m3) * F(j3 - m3))
    R = lambda x: int(round(x))
    s = sum((-1) ** k / (F(k) * F(j1 + j2 - j3 - k) * F(j1 - m1 - k) * F(j2 + m2 - k) * F(j3 - j2 + m1 + k) * F(j3 - j1 - m2 + k))
            for k in range(max(0, R(j2 - j3 - m1), R(j1 - j3 + m2)), min(R(j1 + j2 - j3), R(j1 - m1), R(j2 + m2)) + 1))
    return (-1) ** R(j1 - j2 - m3) * tri * pre * s


def pattern(key, g_s=gs):
    u, l = LN[key]["upper"], LN[key]["lower"]
    gu, gl = lande(u["L"], u["S"], u["J"], g_s), lande(l["L"], l["S"], l["J"], g_s)
    out = []
    mu = -u["J"]
    while mu <= u["J"] + 1e-9:
        ml = -l["J"]
        while ml <= l["J"] + 1e-9:
            q = round(mu - ml)
            if abs(q) <= 1:
                w = threej(l["J"], 1, u["J"], ml, q, -mu) ** 2
                if w > 1e-12:
                    out.append((gu * mu - gl * ml, q, w))
            ml += 1
        mu += 1
    return out


pos = lambda pat: sorted({round(s, 3) for s, _, _ in pat})
g = {t: round(lande(L_, S_, J_), 4) for t, (L_, S_, J_) in {"2S1/2": (0, .5, .5), "2P1/2": (1, .5, .5), "2P3/2": (1, .5, 1.5)}.items()}
check("Lande g: 2S1/2 2.0023, 2P1/2 0.6659, 2P3/2 1.3341 (printed)", g == PR["g"], str(g))
for key, pr in PR["positions"].items():
    p = pos(pattern(key))
    same = lambda vals: len(vals) == len(p) and all(abs(a - b) < 0.0015 for a, b in zip(vals, p))
    check(f"{key}: {pr['count']} components at {pr['values']} (printed, units of muB B)", same(pr["values"]) and len(p) == pr["count"], str(p))
    for i in range(len(pr["values"])):
        control(f"{key}: the printed list with value {i + 1} deleted is rejected", same(pr["values"][:i] + pr["values"][i + 1:]))
for key in ("Na_D1", "Na_D2"):
    control(f"{key}: with g_s = 1 (no spin magnetism) it does NOT keep its printed count", len(pos(pattern(key, 1.0))) == PR["positions"][key]["count"], str(pos(pattern(key, 1.0))))
    check(f"{key}: with g_s = 1 it falls back to Lorentz's triplet 0, +-1", pos(pattern(key, 1.0)) == [-1.0, 0.0, 1.0])
for key in PR["positions"]:
    check(f"{key}: the strengths of all components add up to 1", abs(sum(w for _, _, w in pattern(key)) - 1) < 1e-9)
seen = lambda q, w, view: (0 if q == 0 else w) if view == "along" else (w if q == 0 else w / 2)
side = [sum(seen(q, w, "side") for _, q, w in pattern("Cd_644") if q == qq) for qq in (-1, 0, 1)]
check("Cd red line from the side: 1 : 2 : 1 (printed)", [round(x / side[0], 6) for x in side] == PR["side_intensity_ratio"], str(side))
control("counting the circles fully from the side would NOT give 1 : 2 : 1", [round(x / side[0], 6) for x in [sum(w for _, q, w in pattern("Cd_644") if q == qq) for qq in (-1, 0, 1)]] == PR["side_intensity_ratio"])
for key in PR["positions"]:
    tot = {v: sum(seen(q, w, v) for _, q, w in pattern(key)) for v in ("side", "along")}
    check(f"{key}: as much light along the field as from the side", abs(tot["side"] - tot["along"]) < 1e-9, str(tot))
grp = [(s, w) for s, q, w in pattern("Cd_480") if q == 1]
cen = sum(s * w for s, w in grp) / sum(w for _, w in grp)
check("Cd 480 nm: an unresolved outer group sits at 1.75 normal steps (printed)", round(cen, 2) == PR["cd480_outer_group_over_normal"], f"{cen:.3f}")
check("electron: the higher-frequency circle (q = +1) of the normal triplet is counterclockwise seen from +B", all(s > 0 for s, q, _ in pattern("Cd_644") if q == 1))


def profile(keys, B, view, R, g_s, lo, hi, n=1400):
    comps = []
    for key, wt in keys:
        st = stepnm(lam[key], B)
        comps += [(lam[key] - s * st, wt * seen(q, w, view), lam[key] / R / 2.3548) for s, q, w in pattern(key, g_s) if seen(q, w, view) > 1e-9]
    xs = [lo + (hi - lo) * i / (n - 1) for i in range(n)]
    return xs, [sum(I * math.exp(-0.5 * ((x - L) / sg) ** 2) for L, I, sg in comps) for x in xs]


def peaks(y):
    mx = max(y)
    pk = [i for i in range(1, len(y) - 1) if y[i] > y[i - 1] and y[i] >= y[i + 1] and y[i] > 0.04 * mx]
    kept = []
    for i in pk:
        if kept and min(y[kept[-1]:i + 1]) >= 0.95 * min(y[i], y[kept[-1]]):
            if y[i] > y[kept[-1]]:
                kept[-1] = i
            continue
        kept.append(i)
    return len(kept)


def fwhm(x, y):
    mx = max(y)
    h = mx / 2
    idx = [i for i, v in enumerate(y) if v >= h]
    a, b = idx[0], idx[-1]                         # the half-maximum crossings, interpolated between samples
    xl = x[a - 1] + (x[a] - x[a - 1]) * (h - y[a - 1]) / (y[a] - y[a - 1]) if a > 0 else x[a]
    xr = x[b] + (x[b + 1] - x[b]) * (y[b] - h) / (y[b] - y[b + 1]) if b < len(y) - 1 else x[b]
    return xr - xl


L644 = lam["Cd_644"]
check("model control: Cd red, 1 T, a fine spectroscope (R = 400,000): 3 lines from the side, 2 along the field",
      peaks(profile([("Cd_644", 1)], 1, "side", 4e5, gs, L644 - .06, L644 + .06)[1]) == 3 and peaks(profile([("Cd_644", 1)], 1, "along", 4e5, gs, L644 - .06, L644 + .06)[1]) == 2)
control("with no field the same spectroscope does NOT show 3 lines", peaks(profile([("Cd_644", 1)], 0, "side", 4e5, gs, L644 - .06, L644 + .06)[1]) == 3)
control("a coarse spectroscope (R = 10,000) does NOT resolve the triplet at 1 T", peaks(profile([("Cd_644", 1)], 1, "side", 1e4, gs, L644 - .2, L644 + .2)[1]) == 3)
L2 = lam["Na_D2"]
x0, y0 = profile([("Na_D2", 1)], 0, "side", 5e4, gs, L2 - .1, L2 + .1)
check("with no field a line's width is lambda / R (588.995 / 50,000 = 0.0118 nm)", abs(fwhm(x0, y0) - L2 / 5e4) < 0.0003, f"{fwhm(x0, y0):.5f} nm")
x1, y1 = profile([("Na_D2", 1)], 1, "side", 5e4, gs, L2 - .1, L2 + .1)
wr = fwhm(x1, y1) / fwhm(x0, y0)
check("D2 at 1 T through R = 50,000: still one line, but wider", peaks(y1) == 1 and wr > 1.5, f"{peaks(y1)} line, width x{wr:.2f}")

# ---------------------------------------------------------------- 6. quarter-wave plate and Nicol (plate device)
def jones(vec, fast_x=True):
    a, b = vec
    return (a, b * 1j) if fast_x else (a * 1j, b)       # the slow component lags a quarter period (e^{-i w t} convention)


def through_nicol(vec, th_deg):
    t = math.radians(th_deg)
    a, b = vec
    return abs(math.cos(t) * a + math.sin(t) * b) ** 2 / (abs(a) ** 2 + abs(b) ** 2)


CCW, CW = (1, 1j), (1, -1j)                               # E = Re[(1, +-i) e^{-i w t}]: counterclockwise / clockwise as you face the light
best = lambda v: max(range(180), key=lambda th: through_nicol(v, th))
check("plate (fast axis x): counterclockwise light leaves as a line at 135 deg, clockwise at 45 deg", (best(jones(CCW)), best(jones(CW))) == (135, 45))
check("Nicol at 45 deg: clockwise 100 %, counterclockwise 0 % (Zeeman §20: one edge quenched)", abs(through_nicol(jones(CW), 45) - 1) < 1e-12 and through_nicol(jones(CCW), 45) < 1e-12)
check("Nicol turned 90 deg: the other edge (§20)", abs(through_nicol(jones(CCW), 135) - 1) < 1e-12)
check("axes swapped: each sense leaves where the other did", (best(jones(CCW, False)), best(jones(CW, False))) == (45, 135))
turn = [through_nicol(jones(CW), th) for th in range(360)]
nmax = sum(1 for i in range(360) if turn[i] > turn[i - 1] and turn[i] >= turn[(i + 1) % 360])
check("one turn of the Nicol: each edge twice bright, twice dark (§21 'twice wide and twice fine')", nmax == 2, f"{nmax} maxima")
control("without the plate, circular light through a Nicol is NEVER quenched (no edge disappears)", min(through_nicol(CW, th) for th in range(180)) < 0.01, f"min {min(through_nicol(CW, th) for th in range(180)):.2f}")


def verdict(theta, label_right, current_toward):
    """What the experimenter concludes. Nature: an electron. With B toward the observer the higher-frequency line turns counterclockwise."""
    hi = CCW if current_toward else CW
    passed_hi = through_nicol(jones(hi), theta) > 0.9
    believed = best(jones(CCW, label_right))              # where the label says counterclockwise light comes out
    believes_ccw_passes = abs(((theta - believed + 90) % 180) - 90) < 10
    hi_believed_ccw = believes_ccw_passes if passed_hi else not believes_ccw_passes
    return "negative" if hi_believed_ccw == current_toward else "positive"


check("axes marked right: 'negative' at every setting that quenches one edge, either current", {verdict(th, True, cu) for th in (45, 135) for cu in (True, False)} == {"negative"})
check("axes marked the wrong way round: 'positive' (Zeeman, March 1897 §24)", {verdict(th, False, cu) for th in (45, 135) for cu in (True, False)} == {"positive"})
control("reversing the current alone does NOT change the verdict (it moves the line, not the sign)", verdict(45, True, True) != verdict(45, True, False))

# ---------------------------------------------------------------- 7. the Zeeman slower (slower device)
NA = P["sodium_atom"]
m_na = NA["atomic_weight"] * NA["u_kg"]
cyc = P["slower_cycle"]
dg = lande(cyc["upper"]["L"], cyc["upper"]["S"], cyc["upper"]["J"]) * cyc["upper"]["mJ"] - lande(cyc["lower"]["L"], cyc["lower"]["S"], cyc["lower"]["J"]) * cyc["lower"]["mJ"]
check("stretched D2 jump shifts by exactly one step: 1.3341 x 3/2 - 2.0023 x 1/2 = 1", abs(dg - 1) < 1e-9, f"{dg:.6f}")
lv2, A = lv("Na_D2") * 1e-9, LN["Na_D2"]["A_per_s"]
amax = h * A / (2 * m_na * lv2)
check("largest push h A / (2 m lambda) = 6.626e-34 x 6.16e7 / (2 x 3.8175e-26 x 589.158e-9) = 9.07e5 m/s^2", abs(amax - 9.07e5) < 0.01e5, f"{amax:.4e} m/s^2")
vr = h / (m_na * lv2)
check("recoil per photon h / (m lambda) = 2.946 cm/s", abs(vr - 0.02946) < 0.00002, f"{vr * 100:.4f} cm/s")
cap = A * lv2 / (4 * math.pi)
check("without the field the laser reaches only atoms within A lambda / 4 pi = 2.89 m/s of resonance", abs(cap - 2.89) < 0.01, f"{cap:.3f} m/s")
Bin = lambda v0, vf, d=dg: (v0 - vf) / lv2 / (step * d)
check("field at the entrance for 900 -> 30 m/s: (870 / 589.158e-9) / 1.39962e10 = 0.1055 T", abs(Bin(900, 30) - 0.1055) < 0.0001, f"{Bin(900, 30):.5f} T")
control("with the shift taken as two steps (wrong g) the field would NOT be 0.1055 T", abs(Bin(900, 30, 2) - 0.1055) < 0.0001)
Ls = (900 ** 2 - 30 ** 2) / (2 * 0.5 * amax)
check("length at half the largest push, 900 -> 30 m/s: (900^2 - 30^2) / 9.07e5 = 0.892 m", abs(Ls - 0.892) < 0.002, f"{Ls:.4f} m")
check("photons scattered, 900 -> 30 m/s: 870 / 0.02946 = 29,500", abs((900 - 30) / vr - 29530) < 60, f"{(900 - 30) / vr:.0f}")
control("using the air wavelength in nm as metres (wrong exponent) does NOT give 9.07e5", abs(h * A / (2 * m_na * lv("Na_D2")) - 9.07e5) < 0.01e5)

# ---------------------------------------------------------------- 8. Hale
check("Hale 1908: 2900 G (iron) and 2600 G (chromium) are 0.29 and 0.26 T", (round(P["hale_1908"]["field_iron_gauss"] * 1e-4, 6), round(P["hale_1908"]["field_chromium_gauss"] * 1e-4, 6)) == (0.29, 0.26))

print("RESULT", "FAIL" if fails else "ALL PASS", f"({fails} failures)")
out = {"n_air": round(n_air, 7), "lambda_air_nm": {k: round(v, 4) for k, v in lam.items()}, "step_nm_D2_1T": round(s1, 6),
       "step_over_D": round(Dsp / s1, 2), "zeeman_e_over_m_emu_per_g": round(em_z, -3), "omegaL_over_omega0": wL / w0, "larmor_ps_1T": round(larmor_ps, 3),
       "patterns": {k: [[round(s, 4), q, round(w, 5)] for s, q, w in pattern(k)] for k in PR["positions"]},
       "slower": {"a_max": round(amax), "v_recoil": round(vr, 6), "capture_m_s": round(cap, 3), "B_in_900_30_T": round(Bin(900, 30), 5), "L_900_30_half_m": round(Ls, 4)}}
json.dump(out, open(os.path.join(HERE, "derived.json"), "w", encoding="utf-8"), indent=1)
sys.exit(1 if fails else 0)
