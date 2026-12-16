"""Physics lock for the 1901 lab (Röntgen: the screen, the tube, flesh and bone).  Recomputes every number the lab shows from
physics.json and checks it against the printed values (the episode's appendix, the film's section-1 table, Röntgen's own words).
Every kind of check runs with a control that MUST fail.  Exit 1 on any failure.     python verify_lab.py"""
import json
import math
import os
import re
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


K = P["constants"]
E = P["energies_keV"]
MU, RHO, COMP, XC = P["mu_rho"], P["density"], P["composition"], P["xcom"]
A, PR = P["assumed"], P["printed_appendix"]
idx = {e: i for i, e in enumerate(E)}

# ---- 0. the tables are whole ----
for k in ("soft_tissue", "cortical_bone", "H", "C", "O", "Al", "Pb"):
    check(f"mu/rho row '{k}' has one value per energy", len(MU[k]) == len(E))
for part in ("photo", "total"):
    check(f"XCOM {part}: 11 elements x 9 energies", len(XC[part]) == 11 and all(len(v) == len(E) for v in XC[part].values()))
check("XCOM H, C, O totals are the rows the screen uses", all(XC["total"][z] == MU[s] for z, s in (("1", "H"), ("6", "C"), ("8", "O"))))

# ---- 1. compositions: NIST prints fractions that add up to 1; each one deleted must not ----
ok_sum = lambda w: abs(sum(w) - 1.0) < 1e-9
for mat in ("cortical_bone", "soft_tissue"):
    w = list(COMP[mat].values())
    check(f"{mat}: {len(w)} mass fractions add up to 1", ok_sum(w), f"{sum(w):.6f}")
    for i, z in enumerate(COMP[mat]):
        control(f"{mat} with element Z={z} deleted is rejected", ok_sum(w[:i] + w[i + 1:]), f"{sum(w[:i] + w[i + 1:]):.6f}")

# ---- 2. the mixture rule rebuilds NIST's compound rows from the elements (NIST built them that way; this checks my copy) ----
mix = lambda comp, part, i: sum(w * XC[part][z][i] for z, w in comp.items())
worst = max(abs(mix(COMP[m], "total", i) / MU[m][i] - 1) for m in ("cortical_bone", "soft_tissue") for i in range(len(E)))
check("sum w_i (mu/rho)_i reproduces the bone and tissue rows within 1 % at all nine energies", worst < 0.01, f"worst {100 * worst:.2f} %")
control("tissue's fractions do NOT reproduce bone at 20 keV", abs(mix(COMP["soft_tissue"], "total", 0) / MU["cortical_bone"][0] - 1) < 0.01,
        f"{mix(COMP['soft_tissue'], 'total', 0):.3f} vs {MU['cortical_bone'][0]}")

# ---- 3. the tube: lambda_min = hc/eV, electron speed ----
hc = K["h_J_s"] * K["c_m_s"] / K["e_C"] * 1e9                      # eV nm
lam = lambda kv, hc=hc: hc / (kv * 1e3)
check("hc = 1239.84 eV nm", abs(hc - 1239.84198) < 1e-4, f"{hc:.5f}")
for kv, want in PR["lambda_min_nm"].items():
    check(f"lambda_min at {kv} kV prints {want} nm (1239.84 / {kv}000)", round(lam(int(kv)), 4) == want, f"{lam(int(kv)):.5f}")
    nu = int(kv) * 1e3 * K["e_C"] / K["h_J_s"]
    check(f"nu_max at {kv} kV prints {PR['nu_max_Hz'][kv]:.3g} Hz", float(f"{nu:.3g}") == PR["nu_max_Hz"][kv], f"{nu:.4e}")
control("with h doubled, 30 kV would NOT print 0.0413 nm", round(lam(30, 2 * hc), 4) == PR["lambda_min_nm"]["30"])
beta = lambda kv: math.sqrt(1 - 1 / (1 + kv / K["me_c2_keV"]) ** 2)
newton = lambda kv: math.sqrt(2 * kv / K["me_c2_keV"])
check("30 kV: v/c = 0.328 (gamma = 1 + 30/511 = 1.0587)", round(beta(30), 3) == PR["beta_30kV"], f"{beta(30):.4f}")
for kv, want in PR["newton_overshoot_pct"].items():
    got = 100 * (newton(int(kv)) / beta(int(kv)) - 1)
    check(f"Newton's v is {want} % too high at {kv} kV", abs(got - want) < 0.5, f"{got:.2f} %")
control("Newton's formula would NOT give the printed 0.328 at 30 kV", round(newton(30), 3) == PR["beta_30kV"], f"{newton(30):.4f}")
vis = P["visible_nm"]
check("visible light is ~9,700 to ~17,000 times longer than lambda_min at 30 kV", 9600 < vis["lo"] / lam(30) < 9800 and 16800 < vis["hi"] / lam(30) < 17100,
      f"{vis['lo'] / lam(30):.0f} .. {vis['hi'] / lam(30):.0f}")

# ---- 4. flesh and bone (the slabs device) ----
mu = lambda m, i: MU[m][i] * RHO[m]
for m, want in PR["T_1cm_20keV"].items():
    got = math.exp(-mu(m, idx[20]))
    check(f"1 cm of {m} at 20 keV lets through {100 * want:g} % (exp(-{mu(m, idx[20]):.3f}))", abs(got / want - 1) < 0.01, f"{100 * got:.4f} %")
control("mu/rho used without the density would NOT give 0.046 % for bone", abs(math.exp(-MU["cortical_bone"][idx[20]]) / PR["T_1cm_20keV"]["cortical_bone"] - 1) < 0.01)
for m, want in PR["hvl_30keV_cm"].items():
    got = math.log(2) / mu(m, idx[30])
    check(f"half-value layer of {m} at 30 keV prints {want} cm (0.693 / {mu(m, idx[30]):.3f})", round(got, 2) == want, f"{got:.4f} cm")
ratio = lambda i: mu("cortical_bone", i) / mu("soft_tissue", i)
# the appendix's table (A4.3) sums the elements (XCOM, mixture rule); the lab shows the NIST compound rows. Both are checked.
ratio_mix = lambda i: mix(COMP["cortical_bone"], "total", i) * RHO["cortical_bone"] / (mix(COMP["soft_tissue"], "total", i) * RHO["soft_tissue"])
for kev, want in PR["ratio_bone_flesh"].items():
    i = idx[int(kev)]
    check(f"bone/flesh ratio at {kev} keV, summed from the elements, prints {want}", round(ratio_mix(i), 2) == want, f"{ratio_mix(i):.4f}")
    check(f"bone/flesh ratio at {kev} keV from the compound rows (what the lab shows) within 0.2 % of it", abs(ratio(i) / ratio_mix(i) - 1) < 0.002, f"{ratio(i):.4f}")
control("with the densities swapped the 20 keV ratio would NOT print 8.80",
        round(MU["cortical_bone"][0] * RHO["soft_tissue"] / (MU["soft_tissue"][0] * RHO["cortical_bone"]), 2) == PR["ratio_bone_flesh"]["20"])
pshare = lambda m, i: mix(COMP[m], "photo", i) / mix(COMP[m], "total", i)
for who, m in (("bone", "cortical_bone"), ("flesh", "soft_tissue")):
    for kev, want in PR["photo_share_pct"][who].items():
        got = 100 * pshare(m, idx[int(kev)])
        check(f"photoelectric share of {who} at {kev} keV prints {want} %", round(got) == want, f"{got:.2f} %")
nocal = {z: w for z, w in COMP["cortical_bone"].items() if z != "20"}
control("bone without its calcium would NOT print 92 % at 20 keV", round(100 * mix(nocal, "photo", 0) / mix(nocal, "total", 0)) == 92,
        f"{100 * mix(nocal, 'photo', 0) / mix(nocal, 'total', 0):.1f} %")

# ---- 5. the screen: Röntgen's objects at the assumed 40 keV ----
cw = P["cellulose"]["atomic_weight"]; cf = P["cellulose"]["formula"]
M_cell = sum(cf[el] * cw[el] for el in cf)
frac = {el: cf[el] * cw[el] / M_cell for el in cf}
check("cellulose C6H10O5: C 44.4 %, H 6.2 %, O 49.3 % by mass (72.07, 10.08, 80.00 of 162.14)",
      round(100 * frac["C"], 1) == 44.4 and round(100 * frac["H"], 1) == 6.2 and round(100 * frac["O"], 1) == 49.3, f"M = {M_cell:.2f}")
dens = {"paper": A["paper_density"], "wood": A["wood_density"], **RHO}


def mu_lin(mat, i):
    if mat in ("paper", "wood"):
        return dens[mat] * sum(frac[el] * MU[el][i] for el in frac)
    return dens[mat] * MU[mat][i]


T = lambda key, i, objs=P["screen_objects"]: math.exp(-sum(mu_lin(m, i) * x for m, x in objs[key]))
i40 = idx[A["effective_energy_keV"]]
film = P["film_seg1_T_40keV"]
for key, want in film.items():
    if key.startswith("_"):
        continue
    got = T(key, i40)
    sf = len(re.sub(r"[^0-9]", "", want.split("e")[0]).lstrip("0"))      # significant figures as printed ("0.100" has 3)
    check(f"{key}: T at 40 keV prints {want} as in the film", f"{got:.{sf}g}" == f"{float(want):.{sf}g}", f"{got:.4g}")
check("spot value: 15 mm aluminium at 40 keV, exp(-0.5685 x 2.699 x 1.5) = 0.100", abs(math.exp(-0.5685 * 2.699 * 1.5) - T("al15", i40)) < 1e-12)
control("lead with aluminium's density would NOT be 'practically opaque' (T < 1e-6)",
        math.exp(-MU["Pb"][i40] * RHO["Al"] * 0.15) < 1e-6, f"{math.exp(-MU['Pb'][i40] * RHO['Al'] * 0.15):.3g}")
# Röntgen's words, as inequalities at the assumed energy
check("Röntgen: behind the ~1000-page book the screen still clearly glows (T > 20 %)", T("book", i40) > 0.2)
check("Röntgen: fir boards 2-3 cm thick absorb very little (T > 50 %)", T("board", i40) > 0.5)
check("Röntgen: 15 mm aluminium weakens it a lot but not to nothing (1 % < T < 50 %)", 0.01 < T("al15", i40) < 0.5)
check("Röntgen: 1.5 mm lead practically opaque (T < 1e-6)", T("pb", i40) < 1e-6)
check("Röntgen: the bones' shadow is darker than the hand's", T("hand_bone", i40) < T("hand_flesh", i40))
control("at 20 keV the assumed energy would NOT fit 'aluminium weakened, not dark' (T > 1 %)", 0.01 < T("al15", idx[20]) < 0.5, f"{T('al15', idx[20]):.2g}")
# lead's K edge sits between 80 and 100 keV: the row must rise there and fall everywhere else
pb = MU["Pb"]
check("lead's mu/rho falls with energy except one jump between 80 and 100 keV (K edge 88 keV)",
      all(pb[i + 1] < pb[i] for i in range(len(pb) - 1) if (E[i], E[i + 1]) != (80, 100)) and pb[idx[100]] > pb[idx[80]])
d = 1.0
check("inverse square: the empty screen at 1 m is 4 x as bright as at Röntgen's 2 m", abs((P["roentgen_1895"]["screen_distance_m"] / d) ** 2 - 4) < 1e-12)

print("RESULT", "FAIL" if fails else "ALL PASS", f"({fails} failures)")
out = {"hc_eV_nm": round(hc, 5), "lambda_min_nm": {kv: round(lam(kv), 5) for kv in (10, 30, 50, 100, 150)},
       "beta": {kv: round(beta(kv), 4) for kv in (30, 100, 150)},
       "T_screen_40keV": {k: float(f"{T(k, i40):.4g}") for k in P["screen_objects"] if not k.startswith("_")},
       "ratio_bone_flesh": {e: round(ratio(i), 3) for e, i in idx.items()},
       "photo_share_pct": {m: {e: round(100 * pshare(m, i), 1) for e, i in idx.items()} for m in ("cortical_bone", "soft_tissue")},
       "cellulose_fractions": {k: round(v, 5) for k, v in frac.items()}}
json.dump(out, open(os.path.join(HERE, "derived.json"), "w", encoding="utf-8"), indent=1)
sys.exit(1 if fails else 0)
