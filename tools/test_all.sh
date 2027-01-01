#!/bin/sh
# Genera la plataforma y pasa todas las pruebas. Sale con error si falla alguna:
# el workflow de GitHub Pages lo usa como filtro y no publica si algo falla.
cd "$(dirname "$0")/.."
python3 build.py || exit 1
# claves del simulacro en pantalla: cada resultado tiene que coincidir con la solución publicada del banco
python3 tools/gen_claves_pau.py || exit 1
# Reglas de ejecución (política de EducApp: una prueba omitida nunca es un PASS):
#  - Todas las pruebas del bucle son OBLIGATORIAS. Si falta el archivo de una, es un FALLO explícito (no se salta en silencio).
#  - Solo puede omitirse una prueba declarada como opcional (test_equiv: necesita una copia local de referencia, no se usa en CI).
#    Toda omisión se escribe como «OMITIDA <prueba>: <motivo>» y no cuenta como PASS.
fallos=""; omitidas=""; pasan=0
for t in test_func test_neumatica test_automaticos test_materiales test_alterna test_digital test_estructuras test_secuencial test_ligeros test_nucleo test_validar_pau test_convocatorias test_pau_v1 test_makeexam test_pau_multiconv test_curriculo test_catalogos test_inventario_docencia test_avisos test_avisos_web test_guarda_f2 test_profesorado test_tei1_f2 test_portales_docencia test_contexto_navegacion test_fuentes test_fuentes_enlaces test_tei1_cc test_tei1_mec test_tei1_prog test_tei1_mat test_tei1_auto test_tei1_sos test_tei1_proy test_electronics_model test_banco_prog test_codigo test_banco_arrastrar test_guia test_dsdo_redes test_dsdo_dispositivos test_dsdo_programacion test_dsdo_seguridad test_dsdo_contenidos test_dsdo_ciudadania test_dsdo_f2 test_eso_f2 test_dasp_f2 test_dasp_dig test_dasp_thd test_dasp_nub test_dasp_dat test_dasp_ial test_dasp_ptd test_pror_ele test_pror_prg test_pror_aut test_pror_d3d test_pror_sos test_pror_pry test_tecd_ele test_tecd_est test_tecd_mat test_tecd_com test_tecd_prg test_tecd_ent test_tecd_sos test_tecd_pry test_desd_aul test_desd_bus test_desd_tex test_desd_isv test_desd_prg test_aislamiento test_build_seguro test_motor_evaluacion test_pesos test_fp test_fp_web test_calculadora test_plantilla test_plantilla_fp test_evaluaciones test_modelo_evaluacion test_copia; do
  echo "=== $t"
  if [ ! -f "tools/$t.py" ]; then
    echo "FALLO $t: falta la prueba obligatoria tools/$t.py (una prueba obligatoria ausente no se omite)"
    fallos="$fallos $t"; continue
  fi
  if python3 "tools/$t.py"; then pasan=$((pasan+1)); else fallos="$fallos $t"; fi
done
# copia del progreso: el ejercicio extra en curso (.xcur) no se mezcla al restaurar (PR-02, D-18)
echo "=== test_backup"
if python3 tools/test_backup.py; then pasan=$((pasan+1)); else fallos="$fallos test_backup"; fi
# Comparación con la v9 original de Máquinas térmicas: OPCIONAL, solo si está la copia de referencia (fase 0, uso local).
if [ -d /home/claude/work/glass/pwa9 ]; then
  echo "=== test_equiv"
  if python3 tools/test_equiv.py; then pasan=$((pasan+1)); else fallos="$fallos test_equiv"; fi
else
  echo "OMITIDA test_equiv: prueba opcional; no existe la copia local de referencia /home/claude/work/glass/pwa9 (no cuenta como PASS)"
  omitidas="$omitidas test_equiv"
fi
if node tools/test_pau_store.mjs; then pasan=$((pasan+1)); else fallos="$fallos test_pau_store"; fi
if node tools/test_pau_v2.mjs; then pasan=$((pasan+1)); else fallos="$fallos test_pau_v2"; fi
if python3 tools/test_pau_v2_validator.py; then pasan=$((pasan+1)); else fallos="$fallos test_pau_v2_validator"; fi
nfallan=0; for f in $fallos; do nfallan=$((nfallan+1)); done
nomit=0; for f in $omitidas; do nomit=$((nomit+1)); done
echo "RESUMEN: PASS=$pasan FAIL=$nfallan OMITIDAS=$nomit${omitidas:+ ($omitidas; las omitidas no cuentan como PASS)}"
if [ -n "$fallos" ]; then echo "FALLAN:$fallos"; exit 1; fi
echo "TODAS LAS PRUEBAS OK"
