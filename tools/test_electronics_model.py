"""Prueba obligatoria del motor de la PoC de banco electrónico TIN1.
Ejecuta el conjunto de pruebas JavaScript con Node y propaga cualquier fallo.
"""
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = ROOT / "poc" / "tin1-electronics" / "tests" / "test_electronics_model.js"
LAYOUT_SCRIPT = ROOT / "poc" / "tin1-electronics" / "tests" / "test_electronics_layout.js"
LAYOUT_ENGINE = ROOT / "poc" / "tin1-electronics" / "electronics-layout.js"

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

for required in (LAYOUT_SCRIPT, LAYOUT_ENGINE):
    if not required.is_file():
        print(f"FALLO: falta el recurso obligatorio {required.relative_to(ROOT)}", file=sys.stderr)
        raise SystemExit(1)

layout_syntax = subprocess.run(["node", "--check", str(LAYOUT_ENGINE)], cwd=ROOT, check=False)
if layout_syntax.returncode:
    raise SystemExit(layout_syntax.returncode)

result = subprocess.run(["node", str(SCRIPT)], cwd=ROOT, check=False)
if result.returncode:
    raise SystemExit(result.returncode)

layout_result = subprocess.run(["node", str(LAYOUT_SCRIPT)], cwd=ROOT, check=False)
raise SystemExit(layout_result.returncode)
