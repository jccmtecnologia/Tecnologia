"""Prueba obligatoria del motor de la PoC de banco electrónico TIN1.
Ejecuta el conjunto de pruebas JavaScript con Node y propaga cualquier fallo.
"""
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = ROOT / "poc" / "tin1-electronics" / "tests" / "test_electronics_model.js"

if not SCRIPT.is_file():
    print(f"FALLO: falta la prueba obligatoria {SCRIPT.relative_to(ROOT)}", file=sys.stderr)
    raise SystemExit(1)

UI = ROOT / "poc" / "tin1-electronics" / "electronics-ui.js"
if not UI.is_file():
    print(f"FALLO: falta la interfaz {UI.relative_to(ROOT)}", file=sys.stderr)
    raise SystemExit(1)

syntax = subprocess.run(["node", "--check", str(UI)], cwd=ROOT, check=False)
if syntax.returncode:
    raise SystemExit(syntax.returncode)

result = subprocess.run(["node", str(SCRIPT)], cwd=ROOT, check=False)
raise SystemExit(result.returncode)
