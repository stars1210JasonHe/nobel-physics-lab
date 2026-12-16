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

print("RESULT", "FAIL" if fails else "ALL PASS", f"({fails} failures)")
out = {"globe_L": round(V, 5), "reduction_recomputed": round(k, 5), "factor_air": f, "rho_air_model": round(rho_air_model, 5),
       "rho_measured": {kk: round(dens(w), 5) for kk, w in {**G["chemical"], **G["atmospheric"]}.items()},
       "m_chem_std_g": round(m_chem, 5), "gap_std_mg": round(gap_mg, 2), "x_from_rayleigh_densities": round(xr, 5), "residue_mL": round(res, 2)}
json.dump(out, open(os.path.join(HERE, "derived.json"), "w", encoding="utf-8"), indent=1)
sys.exit(1 if fails else 0)
