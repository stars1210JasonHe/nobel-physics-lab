"""Physics lock for the 1911 lab (Wien: the laws of heat radiation).  Recomputes every number the lab shows from physics.json and checks it
against the printed values.  Every kind of check runs with a control that MUST fail (a wrong exponent, the frequency peak for the wavelength
peak, light pressure u instead of u/3, a source's Doppler factor for a mirror's, the wrong wavelength, Wien's and Planck's columns swapped).
Exit 1 on any failure.     python verify_lab.py"""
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


rel = lambda a, b: abs(a - b) / abs(b)

# ======================================================================================================================================
# 1. constants: c2, the displacement constant b and sigma from the exact h, c, k
# ======================================================================================================================================
K = P["constants"]
h, c, k = K["h_J_s"], K["c_m_per_s"], K["k_J_per_K"]
C2 = h * c / k * 1e6                                   # um K


def solve_peak(n):                                     # x = n (1 - e^-x): the peak of x^n / (e^x - 1)
    x = n
    for _ in range(200):
        x = n * (1 - math.exp(-x))
    return x


xl, xn = solve_peak(5), solve_peak(3)
B = C2 / xl                                            # um K
SIG = 2 * math.pi ** 5 * k ** 4 / (15 * h ** 3 * c ** 2)
A_RAD = 4 * SIG / c
check(f"c2 = h c / k = {C2:.2f} um K, printed (rounded) 14,388", round(C2) == K["c2_um_K_printed"], f"{C2:.4f}")
check(f"peak per wavelength x = 5 (1 - e^-x) = {xl:.5f}, printed 4.96511", abs(xl - K["x_peak_wavelength"]) < 5e-6)
check(f"peak per frequency x = 3 (1 - e^-x) = {xn:.6f}, printed 2.821439", abs(xn - K["x_peak_frequency"]) < 5e-7)
check("b = c2 / 4.96511 agrees with NIST 2.897771955e-3 m K to 1e-9", rel(B * 1e-6, K["b_m_K_nist"]) < 1e-9, f"{B * 1e-6:.10e}")
control("the frequency peak (x = 2.821) would NOT give NIST's b", rel(C2 / xn * 1e-6, K["b_m_K_nist"]) < 1e-3, f"{C2 / xn:.1f} um K")
check("sigma = 2 pi^5 k^4 / (15 h^3 c^2) agrees with NIST 5.670374419e-8", rel(SIG, K["sigma_W_m2_K4_nist"]) < 1e-9, f"{SIG:.10e}")
control("k^3 instead of k^4 would NOT give sigma", rel(2 * math.pi ** 5 * k ** 3 / (15 * h ** 3 * c ** 2), K["sigma_W_m2_K4_nist"]) < 1e-3)

# ======================================================================================================================================
# 2. cavity: the black body curve, its peak, sigma T^4, the visible share, Wien's formula against Planck's, Lummer and Pringsheim 1899
# ======================================================================================================================================
planck = lambda l, T: l ** -5 / math.expm1(C2 / (l * T))       # per wavelength, l in um, arbitrary units
wien = lambda l, T: l ** -5 * math.exp(-C2 / (l * T))


def tail(x):                                            # integral from x to infinity of u^3 / (e^u - 1) du, by its series
    s = 0.0
    for n in range(1, 200):
        e = math.exp(-n * x)
        if e == 0:
            break
        s += e * (x ** 3 / n + 3 * x ** 2 / n ** 2 + 6 * x / n ** 3 + 6 / n ** 4)
    return s


def share(T, a, b):                                     # fraction of sigma T^4 between a and b um (what the lab shows)
    return (tail(C2 / (b * T)) - tail(C2 / (a * T))) * 15 / math.pi ** 4


def share_numeric(T, a, b, n=20000):                    # second route: midpoint rule in log lambda, total from 0.01 to 3000 um
    def integ(lo, hi, m):
        hh = (math.log(hi) - math.log(lo)) / m
        return sum(planck(math.exp(math.log(lo) + (i + 0.5) * hh), T) * math.exp(math.log(lo) + (i + 0.5) * hh) * hh for i in range(m))
    return integ(a, b, n) / integ(0.01, 3000, 200000)


check("the series tail(0) = pi^4 / 15 (the whole curve)", abs(tail(1e-9) - math.pi ** 4 / 15) < 1e-6)
VB = P["visible_band_um"]
s3000, s3000b = share(3000, *VB["band"]), share(3000, *VB["alt_band"])
check(f"3000 K: {100 * s3000:.2f} % in 0.38-0.75 um, printed 10.9 % ('about a tenth')", round(s3000, 3) == VB["share_3000K_printed"])
check(f"3000 K: {100 * s3000b:.2f} % in 0.40-0.70 um, printed 8.1 %", round(s3000b, 3) == VB["share_3000K_alt_printed"])
check(f"5772 K: {100 * share(5772, *VB['band']):.2f} % in the visible, printed 43.8 %", round(share(5772, *VB["band"]), 3) == VB["share_5772K_printed"])
sn = share_numeric(3000, *VB["band"])
check("second route (numeric integral of Planck's curve) gives the same 3000 K share to 1e-4", abs(sn - s3000) < 1e-4, f"{sn:.5f} vs {s3000:.5f}")
F = P["filament"]
pk3000 = B / F["T_K"]
check(f"3000 K peaks at 2897.77 / 3000 = {pk3000:.3f} um, printed 0.966, in the infrared (> 0.75)", round(pk3000, 3) == F["peak_um_printed"] and pk3000 > VB["band"][1])
flux1500 = SIG * 1500 ** 4 / 1e4
check("spot: sigma x 1500^4 = 5.6704e-8 x 5.0625e12 = 2.8706e5 W/m^2 = 28.71 W/cm^2", abs(flux1500 - 28.71) < 0.01, f"{flux1500:.3f}")
D = P["doubling"]
hr = planck(B / 2000, 2000) / planck(B / 1000, 1000)
check(f"T doubled: the peak per wavelength grows x{hr:.3f}, printed 32", abs(hr - D["peak_height_per_wavelength"]) < 1e-9)
pnu = lambda nu, T: nu ** 3 / math.expm1(nu / T)            # per frequency, units where h/k = 1
check("T doubled: the peak per frequency grows x8", abs(pnu(xn * 2000, 2000) / pnu(xn * 1000, 1000) - D["peak_height_per_frequency"]) < 1e-9)
area = lambda T: tail(C2 / (1e6 * T)) * T ** 4
check("T doubled: the area grows x16 (sigma T^4)", abs(area(2000) / area(1000) - D["area"]) < 1e-6)
control("an area going as T^5 would NOT give 16", abs(2 ** 5 - D["area"]) < 1e-6)
WP = P["wien_vs_planck"]
ratio = lambda x: wien(C2 / x, 1) / planck(C2 / x, 1)
check(f"Wien / Planck at the peak (x = 4.965) = {ratio(xl):.4f}, printed 0.993", round(ratio(xl), 3) == WP["ratio_at_peak_printed"])
check(f"Wien / Planck at lambda T = 14,388 (x = 1) = {ratio(1):.4f}, printed 0.632", round(ratio(1), 3) == WP["ratio_x1_printed"])
check(f"Wien / Planck at twice that (x = 0.5) = {ratio(0.5):.4f}, printed 0.393, 'less than 40 percent'", round(ratio(0.5), 3) == WP["ratio_x05_printed"])
check("1 - e^-x is the same ratio (the formula the page shows)", abs(ratio(1) - (1 - math.exp(-1))) < 1e-12)

# control for the share: Wien's curve in place of Planck's gives a different share between 1 and 5 um at 1000 K
def share_w(T, a, b, n=4000):
    hh = (math.log(b) - math.log(a)) / n
    part = sum(wien(math.exp(math.log(a) + (i + 0.5) * hh), T) * math.exp(math.log(a) + (i + 0.5) * hh) * hh for i in range(n))
    hh2 = (math.log(3000) - math.log(0.01)) / 100000
    tot = sum(wien(math.exp(math.log(0.01) + (i + 0.5) * hh2), T) * math.exp(math.log(0.01) + (i + 0.5) * hh2) * hh2 for i in range(100000))
    return part / tot


sw =share_w(1000, 1.0, 5.0)
control("Wien's curve in place of Planck's would NOT give the same share between 1 and 5 um at 1000 K (rel 1e-3)", rel(sw, share(1000, 1.0, 5.0)) < 1e-3,
        f"{sw:.4f} vs {share(1000, 1.0, 5.0):.4f}")

LP = P["lummer_pringsheim_1899"]
check(f"p.35: c = 5A = 14395 is {100 * rel(LP['c_from_displacement'], C2):.3f} % above today's c2 (within 0.1 %)", rel(LP["c_from_displacement"], C2) < 1e-3, f"A = {LP['c_from_displacement'] / 5:.0f} um K; c2 = {C2:.1f}")
check("p.36: five wavelengths, five c, five C", len(LP["lambda_um"]) == len(LP["c_um_K"]) == len(LP["C_e11"]) == 5)
check("p.36: c rises with the wavelength (the 'betraechtlicher Gang'): 13510 -> 16510", all(a < b for a, b in zip(LP["c_um_K"], LP["c_um_K"][1:])))
capp = lambda l, T: C2 / (1 - math.exp(-C2 / (l * T)))      # the c Wien's formula needs to match Planck's local slope d ln E / d(1/T)
check("model: the c Wien's formula needs rises with the wavelength at 1000 K and at 1600 K",
      all(capp(a, T) < capp(b, T) for T in (1000, 1600) for a, b in zip(LP["lambda_um"], LP["lambda_um"][1:])))
dl = 1e-9
num_slope = lambda l, T: -l * (math.log(planck(l, 1 / (1 / T + dl))) - math.log(planck(l, 1 / (1 / T - dl)))) / (2 * dl)
check("model: c2 / (1 - e^-x) is the slope of ln E against 1/T times lambda (finite difference at 4.96 um, 1200 K)",
      rel(num_slope(4.96, 1200), capp(4.96, 1200)) < 1e-6, f"{num_slope(4.96, 1200):.1f} vs {capp(4.96, 1200):.1f}")
check("model and measurement differ: no temperature lets Planck's curve give c below c2, the printed 13510 at 1.21 um is below",
      LP["c_um_K"][0] < C2 and all(capp(1.21, T) >= C2 for T in (500, 1000, 2000)))
wslope = lambda l, T: -l * (math.log(wien(l, 1 / (1 / T + dl))) - math.log(wien(l, 1 / (1 / T - dl)))) / (2 * dl)
control("if the radiation followed Wien's formula, the fitted c would NOT rise (flat at c2 from 1.21 to 4.96 um)",
        wslope(4.96, 1200) - wslope(1.21, 1200) > 1.0, f"{wslope(1.21, 1200):.1f}, {wslope(4.96, 1200):.1f}")

# ======================================================================================================================================
# 3. mirror box: squeezed slowly, V T^3 constant; u = a T^4, p = u/3; the work; a one-atom gas heats more
# ======================================================================================================================================
MB = P["mirror_box"]
third = MB["pressure_fraction"]


def squeeze(s_end, frac=third, steps=200000, T0=1000.0):  # integrate dU = -p dV, U = a T^4 V, p = frac a T^4, for a cube of side 1 -> s_end
    T, s = T0, 1.0
    ds = (s_end - 1.0) / steps
    for _ in range(steps):
        V, dV = s ** 3, 3 * s ** 2 * ds
        # d(a T^4 V) = -frac a T^4 dV  ->  4 V dT / T = -(1 + frac) dV
        T += -(1 + frac) * dV * T / (4 * V)
        s += ds
    return T / T0


for name, ex in MB["examples"].items():
    sf = ex["volume"] ** (1 / 3)
    r = squeeze(sf)
    check(f"box to {ex['volume']} of its volume (side x {sf:.4f}): dU = -p dV integrated gives T x {r:.4f}, printed {ex['T_factor']}",
          abs(r - ex["T_factor"]) < 5e-4 and abs(sf - ex["lambda_factor"]) < 5e-4)
check("V T^3 constant is the same law: T x 1/side", abs(squeeze(0.5) - 2.0) < 1e-4)
control("with p = u (not u/3) the same squeeze to side 1/2 would NOT double T", abs(squeeze(0.5, frac=1.0) - 2.0) < 1e-3, f"x{squeeze(0.5, frac=1.0):.3f}")
g = MB["gas_gamma"]
gas_half = 0.5 ** (1 - g)
check(f"a one-atom gas squeezed to half its volume: T x 2^(2/3) = {gas_half:.3f}, the physics check's 1.587", round(gas_half, 3) == 1.587)
control("the gas law would NOT give light's 1.260", abs(gas_half - 1.260) < 1e-3)
u1000 = A_RAD * 1000 ** 4
check("spot: u(1000 K) = 4 sigma / c x 1000^4 = 4 x 5.6704e-8 / 2.9979e8 x 1e12 = 7.566e-4 J/m^3", abs(u1000 - 7.566e-4) < 1e-7, f"{u1000:.4e}")
check("spot: p = u/3 = 2.522e-4 Pa at 1000 K", abs(u1000 * third - 2.522e-4) < 1e-7)
W_half = A_RAD * 1000 ** 4 * (1 / 0.5 - 1)
num = 0.0
s, n = 1.0, 100000
for i in range(n):
    s0, s1 = 1 - 0.5 * i / n, 1 - 0.5 * (i + 1) / n
    sm = 0.5 * (s0 + s1)
    Tm = 1000 / sm
    num += third * A_RAD * Tm ** 4 * (s0 ** 3 - s1 ** 3)       # p |dV|
check("work to halve the side at 1000 K: integral of p dV = a T0^4 (1/s - 1) = 7.566e-4 J", rel(num, W_half) < 1e-6, f"{num:.5e} vs {W_half:.5e}")
check("photon number ~ V T^3 stays the same in the squeeze (the drawn points keep their count)", abs((0.5 ** 3) * (2.0 ** 3) - 1) < 1e-12)

# ======================================================================================================================================
# 4. moving mirror: Lorentz transformation, Wien's first-order formula, 'twice as great', the slow squeeze of one wave
# ======================================================================================================================================
MM = P["moving_mirror"]


def reflect_lorentz(beta, alpha):
    """Photon (w = 1) travelling toward a mirror whose normal is x; the mirror moves with velocity -beta c along x (toward the light,
    which travels in +x).  Boost into the mirror frame, reflect (kx -> -kx), boost back.  Returns (w', cos of the reflected angle)."""
    gam = 1 / math.sqrt(1 - beta ** 2)
    w, kx, ky = 1.0, math.cos(alpha), math.sin(alpha)
    v = -beta                                            # mirror velocity
    w1, kx1 = gam * (w - v * kx), gam * (kx - v * w)      # into the mirror frame
    kx1 = -kx1                                            # reflection
    w2, kx2 = gam * (w1 + v * kx1), gam * (kx1 + v * w1)  # back to the lab
    return w2, -kx2 / w2


closed = lambda beta, a: (1 + 2 * beta * math.cos(a) + beta ** 2) / (1 - beta ** 2)
closed_cos = lambda beta, a: ((1 + beta ** 2) * math.cos(a) + 2 * beta) / (1 + 2 * beta * math.cos(a) + beta ** 2)
worst = max(max(abs(reflect_lorentz(b, math.radians(a))[0] - closed(b, math.radians(a))), abs(reflect_lorentz(b, math.radians(a))[1] - closed_cos(b, math.radians(a))))
            for b in (-0.3, -0.05, 0.001, 0.01, 0.1, 0.5) for a in (0, 20, 45, 70, 85))
check("the lab's closed formulas equal the Lorentz transformation (frequency and reflected angle) over 30 cases", worst < 1e-12, f"max diff {worst:.1e}")
control("the closed formula with -2 beta cos(alpha) (a mirror moving away) would NOT match the approaching case",
        abs(closed(-0.1, 0.3) - reflect_lorentz(0.1, 0.3)[0]) < 1e-6)
b0 = MM["example_beta"]
check(f"1 % of c head on: frequency x {closed(b0, 0):.5f}, printed 1.0202", round(closed(b0, 0), 4) == MM["example_mirror_freq_exact"])
check(f"first order 1 + 2 beta = {1 + 2 * b0:.4f}, printed 1.0200", round(1 + 2 * b0, 4) == MM["example_mirror_freq_first_order"])
check(f"a source at 1 % of c: frequency x 1 / (1 - beta) = {1 / (1 - b0):.5f}, printed 1.0101", round(1 / (1 - b0), 4) == MM["example_source_freq"])
wien94 = lambda beta, a: 1 - 2 * beta * math.cos(a)        # lambda_1 / lambda_0, Wien p.152 with v = -beta c (approaching)
err = max(abs(wien94(b, a) - 1 / closed(b, a)) / b ** 2 for b in (0.001, 0.01, 0.03) for a in (0, 0.5, 1.0, 1.4))
check("Wien's 1894 formula is the first order of the exact one: the difference is below 4 beta^2", err < 4, f"max diff / beta^2 = {err:.2f}")
control("a source's factor (1 - beta) would NOT be first-order exact for the mirror", max(abs((1 - b) - 1 / closed(b, 0)) / b ** 2 for b in (0.001, 0.01)) < 4)
check("'twice as great': mirror shift / source shift -> 2 as beta -> 0", abs((1 - 1 / closed(1e-6, 0)) / 1e-6 - 2) < 1e-5)


def slow_squeeze(rule, L1=0.5, v=1e-4):                    # one ray head on between a fixed wall at 0 and a wall moving in from 1 at speed v (c = 1)
    L, lam, t = 1.0, 1.0, 0.0
    while L > L1:
        dt = L / (1 + v)                                 # light from the fixed wall meets the moving wall
        L -= v * dt; t += dt
        lam *= rule(v)
        dt2 = L                                          # back to the fixed wall (the wall keeps moving meanwhile; second order, folded in)
        L -= v * dt2; t += dt2
    return lam, L


lam_end, L_end = slow_squeeze(lambda v: 1 - 2 * v)
check(f"Wien's per-reflection rule, side squeezed slowly to {L_end:.4f}: the wave shrinks to {lam_end:.4f}, the same fraction", rel(lam_end, L_end) < 2e-3)
lam_bad, L_bad = slow_squeeze(lambda v: 1 - v)
control("with a source's factor (1 - v/c) per reflection the wave would NOT follow the side", rel(lam_bad, L_bad) < 2e-3, f"{lam_bad:.4f} vs {L_bad:.4f}")

# ======================================================================================================================================
# 5. the sun: Wien's two temperatures, the constant they imply, today's values, the per-frequency peak
# ======================================================================================================================================
S = P["sun"]
imp = {o: S["T_K_printed"][o] * S["peaks_um"][o] for o in S["peaks_um"]}
check(f"5530 x 0.532 = {imp['Very']:.0f} and 6790 x 0.433 = {imp['Abbot_Fowle']:.0f}: both about 2940", all(abs(v - S["implied_b_um_K"]) < 3 for v in imp.values()))
check(f"2940 is {100 * (S['implied_b_um_K'] / B - 1):.2f} % above today's 2897.77, 'one and a half percent'", 1.3 < 100 * (S["implied_b_um_K"] / B - 1) < 1.6)
for o, l in S["peaks_um"].items():
    check(f"with about 2940: 2940 / {l} = {S['implied_b_um_K'] / l:.0f} K, printed {S['T_K_printed'][o]} (within 0.1 %)", rel(S["implied_b_um_K"] / l, S["T_K_printed"][o]) < 1e-3)
    check(f"with today's rounded 2898: 2898 / {l} = {2898 / l:.0f} K, printed {S['T_today_printed'][o]}", round(2898 / l) == S["T_today_printed"][o])
control("Wien's printed temperatures would NOT follow from today's constant (0.1 %)", rel(B / 0.532, S["T_K_printed"]["Very"]) < 1e-3)
pk_sun = B / S["iau_2015_Teff_K"] * 1000
check(f"5772 K peaks at {pk_sun:.1f} nm, printed 502, between 433 and 532 nm", round(pk_sun) == S["peak_5772_nm_printed"] and 433 < pk_sun < 532)
pk_nu = C2 / xn / S["iau_2015_Teff_K"] * 1000
check(f"per frequency the same curve peaks at {pk_nu:.1f} nm, printed 883", round(pk_nu) == S["peak_5772_per_frequency_nm_printed"])
control("the per-frequency peak would NOT lie between the two observations", 433 < pk_nu < 532)

# ======================================================================================================================================
# 6. Rubens and Kurlbaum 1900, rock-salt residual rays at 51.2 um: the thermopile against Wien's and Planck's formulas
# ======================================================================================================================================
RK = P["rubens_kurlbaum_1900"]
LAM, OFF = RK["lambda_um"], RK["abs_offset_K"]
rows = {r[0]: r for r in RK["rows"]}
E_w = lambda t, lam=LAM: math.exp(-C2 / (lam * (t + OFF))) if t + OFF > 0 else 0.0
E_p = lambda t, lam=LAM: 1 / math.expm1(C2 / (lam * (t + OFF))) if t + OFF > 0 else 0.0


def defl(E, t, match=RK["coincidence"]["match_at_C"], lam=LAM):
    z = RK["coincidence"]["zero_at_C"]
    val = rows[match][1] if rows[match][1] is not None else rows[match][3]
    return val * (E(t, lam) - E(z, lam)) / (E(match, lam) - E(z, lam))


check("p.941 heading: lambda = 51.2 um; every formula 0 at +20 deg and 132 at +1000 deg",
      RK["lambda_um"] == 51.2 and all(rows[20][i] == 0 for i in (1, 2, 3)) and all(rows[1000][i] == 132 for i in (1, 2, 3)))
check("the absolute column: -188 + 273 = 85 K, +1500 + 273 = 1773 K", -188 + OFF == 85 and 1500 + OFF == 1773)
ok_cols = lambda Ew, Ep: all(abs(defl(Ew, t) - r[2]) <= max(2.6, 0.03 * abs(r[2])) and abs(defl(Ep, t) - r[3]) <= max(1.0, 0.03 * abs(r[3]))
                             for t, r in rows.items())
dev = [(t, round(defl(E_w, t), 1), r[2], round(defl(E_p, t), 1), r[3]) for t, r in rows.items()]
check("every row: the model's Wien and Planck columns within 3 % (or 2.6 / 1.0 units) of the printed ones, with today's c2", ok_cols(E_w, E_p),
      "; ".join(f"{t}: W {a} vs {b}, P {cc} vs {d}" for t, a, b, cc, d in dev))
control("Wien's and Planck's columns swapped would NOT pass", ok_cols(E_p, E_w))
control("lambda = 24 um instead of 51.2 would NOT pass", all(abs(defl(E_w, t, lam=24) - r[2]) <= max(2.6, 0.03 * abs(r[2])) for t, r in rows.items()))
fifth = rows[-188][1] / rows[-188][2]
check(f"liquid air: 20.6 / 107.5 = {fifth:.3f}, 'about a fifth'", abs(fifth - 0.19) < 0.005)
rb = P["rubens_kurlbaum_1900"]["blog_ratios"]
r188 = defl(E_w, -188) / defl(E_p, -188)
check(f"-188 deg, Wien / Planck = {r188:.3f}, the blog's 4.863 (table 107.5 / 21.9 = {107.5 / 21.9:.3f})", abs(r188 - rb["minus188_wien_over_planck"]) < 0.01)
r1500 = defl(E_w, 1500) / defl(E_p, 1500)
check(f"+1500 deg, Wien / Planck = {r1500:.3f}, the blog's 0.740 (table 147.5 / 200 = 0.738)", abs(r1500 - rb["plus1500_wien_over_planck"]) < 0.001)
r500 = defl(E_w, -188, match=500) / defl(E_p, -188, match=500)
check(f"matched at 500 deg instead: -188 deg Wien / Planck = {r500:.2f}, the blog's control 3.16", abs(r500 - rb["match_500_minus188"]) < 0.01)
control("matching at 500 deg would NOT give the table's 4.909 (the ratio depends on the match point)", abs(r500 - 107.5 / 21.9) < 0.1)
lim = 132 * (1 - E_w(20)) / (E_w(1000) - E_w(20))
check(f"Wien's ceiling for infinite temperature: 132 (1 - E(293)) / (E(1273) - E(293)) = {lim:.1f}, printed +194", abs(lim - RK["wien_at_infinity"]) < 1.0)
check("Planck's formula has no ceiling: at 10^5 deg the deflection is over 10 000", defl(E_p, 1e5) > 1e4)

print("RESULT", "FAIL" if fails else "ALL PASS", f"({fails} failures)")
out = {"c2_um_K": round(C2, 3), "b_um_K": round(B, 3), "sigma": SIG, "a_rad": A_RAD, "share_3000K": round(s3000, 4),
       "peak_3000K_um": round(pk3000, 4), "u_1000K": u1000, "mirror_1pc": round(closed(0.01, 0), 6),
       "sun_peak_nm": round(pk_sun, 1), "sun_peak_freq_nm": round(pk_nu, 1),
       "rk_model": {str(t): {"wien": round(defl(E_w, t), 2), "planck": round(defl(E_p, t), 2)} for t in rows}, "rk_wien_ceiling": round(lim, 2)}
json.dump(out, open(os.path.join(HERE, "derived.json"), "w", encoding="utf-8"), indent=1)
sys.exit(1 if fails else 0)
