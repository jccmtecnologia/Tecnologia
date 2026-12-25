#!/usr/bin/env python3
"""Pruebas de tools/guarda_f2.py: separación F2 / F1 sin falsos positivos para las ramas de F1.

A. Clasificación (función pura): solo F2, solo F1 (incluidos src/core/js/pau.js y pau_store.js), mixtos, página + datos,
   rutas neutras y omisión (sin cambios conocidos), con y sin modo estricto.
B. Repositorios git temporales reales (sin red): rama de F1, rama de F1 atrasada respecto a main (main añadió F2 después),
   rama de F1 que integró main (caso PR-06 + dc6765e), rama de F2 con archivo nuevo sin seguimiento, rama mixta,
   sin referencia origin/main y con historias sin ancestro común (clon superficial).
Cada caso informa PASS, FAIL u OMITIDA; la prueba comprueba que el estado es exactamente el esperado."""
import os, subprocess, sys, tempfile, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import guarda_f2 as G
fails = []
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
def caso(rutas, esperado, nombre, estricta=False, contiene=()):
    e, m, det = G.clasificar(rutas, estricta)
    ok(e == esperado and all(x in det for x in contiene), f'{nombre}: {e} (esperado {esperado}) · {m} {det}')

# ---------------------------------------------------------------- A. clasificación
F1 = ['src/core/js/pau.js', 'src/core/js/pau_store.js', 'src/core/js/pau_conv.js', 'src/tei2/pau/2025-26.json',
      'tools/fixtures/pau_v1/correccion.json', 'src/tei2/asignatura.json', 'src/tei2/neumatica/lab.json', 'build.py', 'tools/test_all.sh']
caso(['src/f2/profesorado.js', 'src/f2/profesorado.css', 'tools/test_profesorado.py', 'docs/F2_PR03_USO.md', 'build.py'], 'PASS', 'solo F2 (página, prueba, documentación y build compartido)')
caso(['src/curriculo/clm-d83-2022/ti.json', 'src/tei2/f2/correspondencias.json', 'tools/validar_curriculo.py'], 'PASS', 'solo F2 (datos y validadores, sin página)')
caso(['src/core/js/pau.js', 'src/core/js/pau_store.js'], 'PASS', 'solo F1: pau.js y pau_store.js (caso PR-06)')
caso(F1, 'PASS', 'solo F1: núcleo, PAU congelada, fixtures, asignatura.json, lab.json y archivos compartidos')
caso(['build.py', 'README.md', 'tools/test_all.sh'], 'PASS', 'solo archivos compartidos (no aplica)')
caso([], 'PASS', 'rama sin cambios')
caso(['src/f2/profesorado.js', 'src/core/js/pau.js'], 'FAIL', 'mixto: página F2 + pau.js', contiene=['src/core/js/pau.js'])
caso(['tools/test_profesorado.py', 'src/core/js/pau_store.js'], 'FAIL', 'mixto: prueba F2 + pau_store.js', contiene=['src/core/js/pau_store.js'])
caso(['src/tei2/f2/correspondencias.json', 'src/core/js/pau.js'], 'FAIL', 'mixto: datos F2 + pau.js (F1 tocando rutas sensibles de F2)', contiene=['src/core/js/pau.js'])
caso(['src/curriculo/clm-d83-2022/ti.json', 'src/tei2/pau/2025-26.json'], 'FAIL', 'mixto: catálogo F2 + convocatoria congelada', contiene=['src/tei2/pau/2025-26.json'])
caso(['docs/F2_X.md', 'src/tei2/asignatura.json'], 'FAIL', 'mixto: documentación F2 + asignatura.json', contiene=['src/tei2/asignatura.json'])
caso(['src/f2/profesorado.js', 'src/tei2/alterna/lab.json'], 'FAIL', 'mixto: página F2 + un lab.json', contiene=['src/tei2/alterna/lab.json'])
caso(['src/f2/profesorado.js', 'tools/fixtures/pau_v1/x.json'], 'FAIL', 'mixto: página F2 + fixtures PAU', contiene=['tools/fixtures/pau_v1/x.json'])
caso(['src/f2/profesorado.js', 'src/curriculo/clm-d83-2022/ti.json'], 'FAIL', 'regla de PR-03: la página F2 y sus datos de origen no cambian en la misma rama',
     contiene=['src/f2/profesorado.js', 'src/curriculo/clm-d83-2022/ti.json'])
caso(['src/curriculo/clm-d83-2022/dsdo.json', 'src/dsdo/f2/correspondencias.json', 'tools/test_dsdo_f2.py'], 'PASS', 'solo F2 de Desarrollo Digital (catálogo, correspondencias y su prueba, DSDO-7)')
caso(['src/f2/profesorado.js', 'src/dsdo/f2/correspondencias.json'], 'FAIL', 'DSDO-7: la página F2 y las correspondencias de Desarrollo Digital no cambian en la misma rama',
     contiene=['src/f2/profesorado.js', 'src/dsdo/f2/correspondencias.json'])
caso(['src/dsdo/f2/correspondencias.json', 'src/dsdo/redes/lab.json'], 'FAIL', 'DSDO-7: datos F2 de Desarrollo Digital + un lab.json', contiene=['src/dsdo/redes/lab.json'])
caso(['src/curriculo/clm-d83-2022/ti1.json', 'src/tei1/f2/correspondencias.json', 'tools/test_tei1_f2.py'], 'PASS', 'TIN1: catálogo y correspondencias F2 de la asignatura')
caso(['src/tei1/f2/correspondencias.json', 'src/tei1/automaticos/lab.json'], 'FAIL', 'TIN1: datos F2 + laboratorio F1', contiene=['src/tei1/automaticos/lab.json'])
caso(['src/f2/profesorado.js', 'src/tei1/f2/correspondencias.json'], 'FAIL', 'TIN1: página F2 y datos curriculares en la misma rama', contiene=['src/f2/profesorado.js', 'src/tei1/f2/correspondencias.json'])
for sid, S, lab, norma in (('pror', 'PROR', 'electronica', 'clm-d82-2022'), ('tecd', 'TECD', 'electricidad', 'clm-d82-2022'), ('desd', 'DESD', 'aula-virtual', 'clm-d82-2022'),
                           ('dasp', 'DASP', 'digitalizacion', 'clm-rd659-2023')):
    caso([f'src/curriculo/{norma}/{sid}.json', f'src/{sid}/f2/correspondencias.json', f'tools/test_{sid}_f2.py'], 'PASS', f'{S}: catálogo, correspondencias F2 y su prueba')
    caso([f'src/{sid}/f2/correspondencias.json', f'src/{sid}/{lab}/lab.json'], 'FAIL', f'{S}: datos F2 + laboratorio F1', contiene=[f'src/{sid}/{lab}/lab.json'])
    caso(['src/f2/profesorado.js', f'src/{sid}/f2/correspondencias.json'], 'FAIL', f'{S}: página F2 y datos curriculares en la misma rama', contiene=['src/f2/profesorado.js', f'src/{sid}/f2/correspondencias.json'])
caso(None, 'OMITIDA', 'sin cambios conocidos: OMITIDA, no PASS')
caso(None, 'FAIL', 'sin cambios conocidos en modo estricto (F2_GUARDA_ESTRICTA=1): FAIL', estricta=True)
ok(not G.es_protegida('src/core2/x.js') and G.es_protegida('src/core/js/pau.js') and not G.es_f2('docs/F1.md') and G.es_f2('docs/F2/README.md'),
   'prefijos: coinciden por carpeta completa (src/core2 no es src/core)')
ok(not G.es_lab_json('src/tei2/f2/lab.json.bak') and G.es_lab_json('src/tei2/materiales/lab.json'), 'lab.json: solo src/<asignatura>/<laboratorio>/lab.json')
os.environ['F2_GUARDA_ESTRICTA'] = '1'; e1 = G.clasificar(None)[0]
os.environ.pop('F2_GUARDA_ESTRICTA'); e2 = G.clasificar(None)[0]
ok(e1 == 'FAIL' and e2 == 'OMITIDA', f'variable F2_GUARDA_ESTRICTA: con 1 → {e1}; sin ella → {e2}')

# ---------------------------------------------------------------- B. repositorios git reales
def git(repo, *a, check=True):
    r = subprocess.run(['git', '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', *a], cwd=repo, capture_output=True, text=True)
    if check and r.returncode: raise RuntimeError(' '.join(a) + ': ' + r.stderr)
    return r.stdout.strip()
def escribe(repo, ruta, txt):
    p = os.path.join(repo, ruta); os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f: f.write(txt)
def commit(repo, msg, **archivos):
    for r, t in archivos.items(): escribe(repo, r.replace('__', '/'), t)
    git(repo, 'add', '-A'); git(repo, 'commit', '-q', '-m', msg); return git(repo, 'rev-parse', 'HEAD')
def estado(repo, estricta=False):
    e, m, det, desc = G.comprobar(repo, estricta); return e, m, det, desc
def rutas(repo): return sorted(G.rutas_cambiadas(repo)[0] or [])

tmp = tempfile.mkdtemp()
try:
    R = os.path.join(tmp, 'repo'); os.makedirs(R); git(R, 'init', '-q', '-b', 'trabajo')
    base = commit(R, 'base', **{'src__core__js__pau.js': 'v1', 'src__tei2__asignatura.json': '{}', 'build.py': 'b', 'src__f2__profesorado.js': 'p1',
                                'src__curriculo__clm__ti.json': '{}'})
    # main avanza después con un cambio de F2 (como dc6765e respecto a la rama de PR-06)
    git(R, 'checkout', '-q', '-b', 'main')
    main2 = commit(R, 'main: F2.3', **{'src__f2__profesorado.js': 'p2', 'src__f2__profesorado.css': 'c', 'tools__test_profesorado.py': 't'})
    git(R, 'update-ref', 'refs/remotes/origin/main', main2)
    # 1) rama de F1 creada desde base, atrasada respecto a main: el diff de dos puntos vería src/f2 (falso positivo)
    git(R, 'checkout', '-q', '-b', 'f1', base)
    commit(R, 'F1: almacenamiento', **{'src__core__js__pau.js': 'v2', 'src__core__js__pau_store.js': 's'})
    dos_puntos = git(R, 'diff', '--name-only', 'origin/main').split()
    ok('src/f2/profesorado.js' in dos_puntos, f'git: el diff de dos puntos de una rama F1 atrasada incluye rutas de F2 que no son suyas {dos_puntos}')
    ok(rutas(R) == ['src/core/js/pau.js', 'src/core/js/pau_store.js'], f'git: desde el merge-base solo cuentan los cambios propios de la rama F1 {rutas(R)}')
    e = estado(R); ok(e[0] == 'PASS', f'git · rama F1 atrasada respecto a main: {e[0]} · {e[1]}')
    # 2) la misma rama de F1 integra main (caso PR-06 + dc6765e)
    git(R, 'merge', '-q', '--no-edit', 'origin/main')
    ok(rutas(R) == ['src/core/js/pau.js', 'src/core/js/pau_store.js'], f'git: tras integrar main siguen contando solo pau.js y pau_store.js {rutas(R)}')
    e = estado(R); ok(e[0] == 'PASS', f'git · rama F1 que integró main (PR-06 + dc6765e): {e[0]} · {e[1]}')
    # 3) rama de F2 desde main, con un archivo nuevo sin seguimiento
    git(R, 'checkout', '-q', '-b', 'f2', main2)
    commit(R, 'F2: vista', **{'src__f2__profesorado.js': 'p3'})
    escribe(R, 'src/f2/nuevo.js', 'n')
    ok('src/f2/nuevo.js' in rutas(R), 'git: los archivos nuevos sin seguimiento también cuentan')
    e = estado(R); ok(e[0] == 'PASS', f'git · rama solo F2: {e[0]} · {e[1]}')
    # 4) la rama de F2 toca además el núcleo, primero sin confirmar (árbol de trabajo) y después confirmado
    escribe(R, 'src/core/js/pau.js', 'roto')
    e = estado(R); ok(e[0] == 'FAIL' and 'src/core/js/pau.js' in e[2], f'git · rama mixta (cambio sin confirmar en pau.js): {e[0]} · {e[2]}')
    commit(R, 'mezcla')
    e = estado(R); ok(e[0] == 'FAIL' and 'src/core/js/pau.js' in e[2], f'git · rama mixta (cambio confirmado en pau.js): {e[0]} · {e[2]}')
    # 5) sin referencia origin/main ni main: OMITIDA (y FAIL en modo estricto), nunca PASS
    git(R, 'update-ref', '-d', 'refs/remotes/origin/main'); git(R, 'checkout', '-q', 'f2'); git(R, 'branch', '-q', '-D', 'main')
    e = estado(R); ok(e[0] == 'OMITIDA' and 'no existe la referencia' in e[1], f'git · sin referencia de main: {e[0]} · {e[1]}')
    e = estado(R, estricta=True); ok(e[0] == 'FAIL', f'git · sin referencia de main en modo estricto: {e[0]}')
    # 6) referencia de main sin ancestro común (historias inconexas, como un clon superficial): OMITIDA
    git(R, 'checkout', '-q', '--orphan', 'huerfana'); git(R, 'rm', '-rfq', '.'); commit(R, 'otra historia', **{'x.txt': 'x'})
    git(R, 'update-ref', 'refs/remotes/origin/main', git(R, 'rev-parse', 'HEAD')); git(R, 'checkout', '-q', 'f2')
    e = estado(R); ok(e[0] == 'OMITIDA' and 'ancestro común' in e[1], f'git · sin ancestro común con main: {e[0]} · {e[1]}')
finally:
    shutil.rmtree(tmp, ignore_errors=True)

print(f'\nguarda F2/F1 · {"TODO OK" if not fails else str(len(fails)) + " FALLOS"}')
sys.exit(1 if fails else 0)
