#!/bin/sh
# Genera la plataforma y pasa todas las pruebas. Sale con error si falla alguna:
# el workflow de GitHub Pages lo usa como filtro y no publica si algo falla.
cd "$(dirname "$0")/.."
python3 build.py || exit 1
# claves del simulacro en pantalla: cada resultado tiene que coincidir con la solución publicada del banco
python3 tools/gen_claves_pau.py || exit 1
# Esta prueba es obligatoria: su ausencia debe fallar, no quedar omitida por el bucle.
[ -f tools/test_catalogos.py ] || { echo "ERROR: falta la prueba obligatoria tools/test_catalogos.py"; exit 1; }
[ -f tools/test_fuentes.py ] || { echo "ERROR: falta la prueba obligatoria tools/test_fuentes.py"; exit 1; }
[ -f tools/test_fuentes_enlaces.py ] || { echo "ERROR: falta la prueba obligatoria tools/test_fuentes_enlaces.py"; exit 1; }
[ -f tools/test_motor_evaluacion.py ] || { echo "ERROR: falta la prueba obligatoria tools/test_motor_evaluacion.py"; exit 1; }
[ -f tools/test_calculadora.py ] || { echo "ERROR: falta la prueba obligatoria tools/test_calculadora.py"; exit 1; }
fallos=""
for t in test_func test_neumatica test_automaticos test_materiales test_alterna test_digital test_estructuras test_secuencial test_ligeros test_nucleo test_validar_pau test_convocatorias test_pau_v1 test_makeexam test_curriculo test_catalogos test_guarda_f2 test_profesorado test_fuentes test_fuentes_enlaces test_motor_evaluacion test_calculadora; do
  [ -f "tools/$t.py" ] || continue
  echo "=== $t"
  python3 "tools/$t.py" || fallos="$fallos $t"
done
# copia del progreso: el ejercicio extra en curso (.xcur) no se mezcla al restaurar (PR-02, D-18)
echo "=== test_backup"
python3 tools/test_backup.py || fallos="$fallos test_backup"
# Comparación con la v9 original de Máquinas térmicas: solo si está la copia de referencia (fase 0, uso local).
if [ -d /home/claude/work/glass/pwa9 ]; then
  echo "=== test_equiv"
  python3 tools/test_equiv.py || fallos="$fallos test_equiv"
fi
node tools/test_pau_store.mjs || fallos="$fallos test_pau_store"
node tools/test_pau_v2.mjs || fallos="$fallos test_pau_v2"
python3 tools/test_pau_v2_validator.py || fallos="$fallos test_pau_v2_validator"
if [ -n "$fallos" ]; then echo "FALLAN:$fallos"; exit 1; fi
echo "TODAS LAS PRUEBAS OK"
