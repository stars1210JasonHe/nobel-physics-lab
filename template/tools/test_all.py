"""Run test.py on every device of a year (the keys of <year>/devices/index.js), screenshots in shots/<year>/<device>/.
    python template/tools/test_all.py 1905 [1906 ...]           (run from the repository root, after build.py)
Exit 1 if any device fails."""
import os
import re
import subprocess
import sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
bad = []
for y in sys.argv[1:]:
    idx = open(os.path.join(REPO, y, "devices", "index.js"), encoding="utf-8").read()
    devs = re.findall(r"""["']?([\w-]+)["']?\s*:\s*\(\)\s*=>\s*import\(""", idx)
    if not devs:
        sys.exit(f"{y}: no devices found in devices/index.js")
    for d in devs:
        r = subprocess.run([sys.executable, os.path.join(REPO, "template", "tools", "test.py"), y, d, "--shots", os.path.join("shots", y, d)],
                           capture_output=True, text=True, encoding="utf-8", errors="replace", cwd=os.getcwd())
        lines = r.stdout.strip().splitlines()
        fails = [l for l in lines if l.startswith("FAIL")]
        print(f"{y}/{d}: {lines[-1] if lines else '(no output) ' + r.stderr.strip()[-300:]}")
        for l in fails:
            print("   ", l)
        if r.returncode:
            bad.append(f"{y}/{d}")
print("RESULT", "FAIL " + ", ".join(bad) if bad else "ALL PASS")
sys.exit(1 if bad else 0)
