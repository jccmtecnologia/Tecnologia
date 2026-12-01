#!/bin/sh
# Genera la plataforma y pasa todas las pruebas.
set -e
cd "$(dirname "$0")/.."
python3 build.py
python3 tools/test_equiv.py
python3 tools/test_func.py
python3 tools/test_neumatica.py
