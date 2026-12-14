#!/usr/bin/env python3
"""Pruebas F2 de Tecnología e Ingeniería I: catálogo, 17 correspondencias y páginas docentes."""
import json, os, re, sys, zipfile
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(D, 'tools'))
from validar_catalogos import validate as validar_cat
from validar_correspondencias import validate as validar_corr, load_labs, parse_criterion_codes

fails = []
def ok(cond, msg):
    print(('✔ ' if cond else '✘ ') + msg)
    if not cond: fails.append(msg)

def rd(*parts):
    with open(os.path.join(D, *parts), encoding='utf-8') as f: return f.read()
def jl(*parts):
    return json.loads(rd(*parts))
def emb(path, ident):
    html = rd('dist', *path.split('/'))
    m = re.search(rf'<script type="application/json" id="{ident}">(.*?)</script>', html, re.S)
    return html, (json.loads(m.group(1)) if m else {})

CAT = jl('src', 'curriculo', 'clm-d83-2022', 'ti1.json')
CORR = jl('src', 'tei1', 'f2', 'correspondencias.json')
ASIG = jl('src', 'tei1', 'asignatura.json')
SUBJ = os.path.join(D, 'src', 'tei1')
LABS = load_labs(ASIG, SUBJ)
CRIT = [e for e in CAT['elementos'] if e['tipo'] == 'criterio']
COMP = [e for e in CAT['elementos'] if e['tipo'] == 'competencia']

# A. Contrato curricular y correspondencias.
codigos, errores_rango = parse_criterion_codes(next(x for x in LABS.values() if x["id"] == "proyectos")["criterio"])
ok(not errores_rango and codigos == {"1.1", "1.2", "1.3", "1.4", "1.5", "3.1", "3.2"},
   "proyectos: expansión exacta de 1.1 a 1.5 y 3.1–3.2")
errs, _ = validar_cat(CAT)
ok(not errs and CAT.get('estado') == 'publicado' and CAT.get('version') == '0.2.0',
   f'catálogo TIN1: válido y publicado v0.2.0 {errs[:2]}')
errs = validar_corr(CORR, CAT, ASIG, LABS)
ok(not errs, f'correspondencias: validador común F2.2 sin errores {errs[:4]}')
mapped = [x['elemento'] for x in CORR['correspondencias']]
ok(len(CRIT) == 17 and len(mapped) == 17 and sorted(mapped) == sorted(x['id'] for x in CRIT)
   and len(set(mapped)) == 17, 'paridad exacta: 17 criterios, 17 correspondencias, sin ausencias ni duplicados')
ok(len(COMP) == 6 and len([e for e in CAT['elementos'] if e['tipo'] == 'bloque']) == 7
   and sum(len(b.get('saberes', [])) for b in CAT['elementos'] if b['tipo'] == 'bloque') == 22,
   'catálogo de referencia: 6 competencias, 7 bloques y 22 saberes')
ok(len(CORR.get('scorm', [])) == 7 and {x['actividad'] for x in CORR['scorm']} == {f'scorm:{l}' for l in LABS},
   'SCORM: una ficha por cada uno de los siete laboratorios')

# B. Página curricular y datos embebidos.
HP, DP = emb('tei1/profesorado/index.html', 'f2-datos')
ok(DP.get('catalogo') == CAT, 'mapa curricular: catálogo TIN1 embebido sin transformar')
ok(DP.get('correspondencias') == CORR, 'mapa curricular: correspondencias TIN1 embebidas sin transformar')
meta = DP.get('meta', {})
ok(meta.get('catalogoRuta') == 'src/curriculo/clm-d83-2022/ti1.json'
   and meta.get('correspondenciasRuta') == 'src/tei1/f2/correspondencias.json'
   and meta.get('sinPAU') is True,
   f'mapa curricular: rutas correctas y marca sin PAU {meta}')
esperados = {l['id']: {'nombre': LABS[l['id']]['short'], 'icono': LABS[l['id']].get('icon', ''), 'bloque': l['block']}
             for l in ASIG['labs']}
ok(DP.get('laboratorios') == esperados and len(esperados) == 7,
   'mapa curricular: siete laboratorios con nombre, icono y bloque de asignatura.json')
sin_etiquetas = re.sub(r'<script.*?</script>|<style.*?</style>|<dialog.*?</dialog>|<[^>]+>', ' ', HP, flags=re.S)
ok('PAU' not in sin_etiquetas, 'mapa curricular TIN1: sin referencias PAU en el contenido visible')

# C. Calculadora y Mis evaluaciones: el catálogo de 1.º Bachillerato debe resolverse como competencial.
for path, ident, nombre in (
    ('tei1/profesorado/calculadora/index.html', 'f2-calc', 'calculadora'),
    ('tei1/profesorado/evaluaciones/index.html', 'f2-eval', 'Mis evaluaciones')
):
    html, payload = emb(path, ident)
    ok(bool(html) and payload.get('catalogo', {}).get('id') == CAT['id']
       and len(payload.get('criterios', [])) == 17 and len(payload.get('competencias', [])) == 6
       and payload.get('modelo', {}).get('disponible') is True,
       f'{nombre}: 17 criterios, 6 competencias y modelo competencial disponible')

# D. Plantilla generada desde el mismo catálogo; no hay página PAU para TIN1.
descargas = os.path.join(D, 'dist', 'descargas')
plantillas = [os.path.join(descargas, n) for n in os.listdir(descargas)
              if n.startswith('TEI1_plantilla_evaluacion_criterios') and n.endswith('.xlsx')]
try:
    z = zipfile.ZipFile(plantillas[0])
    ok(len(plantillas) == 1 and z.testzip() is None, 'plantilla TIN1: un único libro .xlsx válido')
except Exception as exc:
    ok(False, f'plantilla TIN1: falta o no se puede abrir el libro .xlsx: {exc}')
ok(not os.path.exists(os.path.join(D, 'dist', 'tei1', 'profesorado', 'pau', 'index.html')),
   'TIN1: no se genera vista PAU del profesorado')

print(f'\\nTIN1 F2 · {"TODO OK" if not fails else str(len(fails)) + " FALLOS"}')
sys.exit(1 if fails else 0)
