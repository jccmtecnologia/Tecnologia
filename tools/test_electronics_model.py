"""Pruebas del motor de electrónica y Arduino (PoC independiente, poc/tin1-electronics/).
Ejecuta todas las pruebas de poc/tin1-electronics/tests/: las de motor con Node (test_*.js) y la de navegador (test_ui.py),
que necesita dist/ generado con `python3 build.py`. Una prueba nueva en esa carpeta entra sola: no hay que tocar este archivo
ni el registro de pruebas. Si falta alguna de las obligatorias, es un FALLO."""
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
POC = ROOT / "poc" / "tin1-electronics"
TESTS = POC / "tests"
OBLIGATORIAS = {"test_arduino_serial.js", "test_electronics_contract.js", "test_electronics_layout.js", "test_electronics_model.js",
                "test_guided_experiments.js", "test_microcontroller_catalog.js", "test_oscilloscope.js", "test_ui.py"}

pruebas = sorted(TESTS.glob("test_*.js")) + sorted(TESTS.glob("test_*.py"))
faltan = sorted(OBLIGATORIAS - {p.name for p in pruebas})
if faltan:
    print("FALLO: faltan pruebas obligatorias del motor: " + ", ".join(faltan), file=sys.stderr)
    raise SystemExit(1)

fallos = []
for script in sorted(p for p in POC.rglob("*.js") if p.parent != TESTS):
    if subprocess.run(["node", "--check", str(script)], cwd=ROOT, check=False).returncode:
        fallos.append(f"sintaxis de {script.relative_to(ROOT)}")
for prueba in pruebas:
    print(f"--- {prueba.name}", flush=True)
    orden = ["node"] if prueba.suffix == ".js" else [sys.executable, "-u"]
    if subprocess.run([*orden, str(prueba)], cwd=ROOT, check=False).returncode:
        fallos.append(prueba.name)
print(f"Motor de electrónica: {len(pruebas)} pruebas ejecutadas, {len(fallos)} fallos" + (": " + ", ".join(fallos) if fallos else ""))
raise SystemExit(1 if fallos else 0)
