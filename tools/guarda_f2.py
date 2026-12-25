#!/usr/bin/env python3
"""Guarda de separación F2 / F1 (núcleo y PAU) para las pruebas de F2.

Regla original (PR-03, F2.3): una PR de F2 no modifica el núcleo ni el simulacro PAU (src/core, asignatura.json,
src/tei2/pau, fixtures, lab.json), y la página del profesorado no cambia a la vez que sus datos de origen
(src/curriculo, src/<asignatura>/f2 de TI II, TI I, DSDO, PROR, TECD, DESD y DASP).

La versión anterior comparaba el árbol con origin/main (diff de dos puntos) en cualquier rama, de modo que una PR
de F1 que cambia legítimamente src/core/js/pau.js o pau_store.js fallaba en test_profesorado. Ahora:

1. Se miden solo los cambios **propios de la rama**: desde el ancestro común con main (merge-base) hasta el árbol de
   trabajo, más los archivos nuevos sin seguimiento. Así no cuentan los cambios de main que la rama aún no ha
   integrado, ni los que ya ha integrado.
2. La guarda **se aplica solo si la rama toca rutas de F2**. Si no las toca (p. ej. una PR de F1), el resultado es PASS
   con el motivo «no aplica».
3. Si se aplica, falla cuando la rama mezcla F2 con rutas protegidas del núcleo o de PAU, o cambia a la vez la página
   F2 y sus datos de origen. Las reglas son las mismas que antes para cualquier PR de F2.
4. Si no se pueden conocer los cambios (sin referencia de main o sin ancestro común, como en un clon superficial),
   el resultado es OMITIDA, nunca PASS. Con F2_GUARDA_ESTRICTA=1 una omisión cuenta como fallo.
"""
import os, subprocess

# rutas de F2 (cualquier cambio aquí convierte la rama en una rama de F2 para la guarda)
F2_PAGINA = ('src/f2/',)
F2_DATOS = ('src/curriculo/', 'src/tei2/f2/', 'src/dsdo/f2/', 'src/tei1/f2/', 'src/pror/f2/', 'src/tecd/f2/', 'src/desd/f2/', 'src/dasp/f2/')   # DSDO-7, TIN1, PROR, TECD, DESD y DASP: correspondencias curriculares y avisos
F2_OTRAS = ('tools/test_profesorado.py', 'tools/validar_curriculo.py', 'tools/validar_correspondencias.py', 'tools/test_curriculo.py',
            'tools/guarda_f2.py', 'tools/test_guarda_f2.py', 'docs/F2/', 'docs/F2_')
# rutas protegidas del núcleo y de PAU (F1): una rama de F2 no puede tocarlas.
# Excepciones exactas aprobadas para la navegación contextual F1/F2: son el componente
# transversal que se carga únicamente en páginas F1; no autorizan otros cambios en src/core/.
PROTEGIDAS = ('src/core/', 'src/tei2/asignatura.json', 'src/tei2/pau/', 'tools/fixtures/')
PROTEGIDAS_EXCEPCIONES = ('src/core/css/contexto_f1.css', 'src/core/js/contexto_f1.js')
REFS = ('origin/main', 'main')

def _en(ruta, prefijos): return any(ruta == p.rstrip('/') or ruta.startswith(p) for p in prefijos)
def es_lab_json(ruta):
    partes = ruta.split('/')
    return len(partes) == 4 and partes[0] == 'src' and partes[3] == 'lab.json'
def es_protegida(ruta): return (_en(ruta, PROTEGIDAS) and ruta not in PROTEGIDAS_EXCEPCIONES) or es_lab_json(ruta)
def es_f2(ruta): return _en(ruta, F2_PAGINA + F2_DATOS + F2_OTRAS)

def clasificar(rutas, estricta=None):
    """rutas: lista de rutas cambiadas por la rama, o None si no se pudieron conocer.
    Devuelve (estado, mensaje, detalle) con estado 'PASS', 'FAIL' u 'OMITIDA'."""
    if estricta is None: estricta = os.environ.get('F2_GUARDA_ESTRICTA') == '1'
    if rutas is None:
        if estricta: return 'FAIL', 'no se pudieron conocer los cambios de la rama y F2_GUARDA_ESTRICTA=1', []
        return 'OMITIDA', 'no se pudieron conocer los cambios de la rama: la guarda no se ha comprobado', []
    rutas = sorted(set(rutas))
    f2 = [r for r in rutas if es_f2(r)]
    if not f2:
        prot = [r for r in rutas if es_protegida(r)]
        return 'PASS', ('no aplica: la rama no toca rutas de F2' + (f' (cambios de F1 permitidos: {len(prot)})' if prot else '')), []
    prot = [r for r in rutas if es_protegida(r)]
    pagina = [r for r in rutas if _en(r, F2_PAGINA)]
    datos = [r for r in rutas if _en(r, F2_DATOS)]
    errores = []
    if prot: errores.append(('la rama mezcla F2 con núcleo o PAU', prot))
    if pagina and datos: errores.append(('la página F2 y sus datos de origen cambian en la misma rama', pagina + datos))
    if errores:
        return 'FAIL', '; '.join(m for m, _ in errores), [r for _, rs in errores for r in rs]
    return 'PASS', f'rama de F2 sin cambios en núcleo ni PAU ({len(f2)} rutas de F2)', []

def _git(repo, *args):
    return subprocess.run(['git', *args], cwd=repo, capture_output=True, text=True)

def rutas_cambiadas(repo, refs=REFS):
    """Rutas cambiadas por la rama respecto a main: diff desde el merge-base hasta el árbol de trabajo (sin renombres,
    para ver origen y destino) más los archivos nuevos sin seguimiento. Devuelve (rutas o None, descripción)."""
    ref = next((r for r in refs if _git(repo, 'rev-parse', '--verify', '-q', r + '^{commit}').returncode == 0), None)
    if not ref: return None, 'no existe la referencia ' + ' ni '.join(refs) + ' en este clon'
    mb = _git(repo, 'merge-base', ref, 'HEAD')
    if mb.returncode or not mb.stdout.strip(): return None, f'no hay ancestro común entre HEAD y {ref} (¿clon superficial?)'
    base = mb.stdout.strip()
    d = _git(repo, 'diff', '--name-only', '--no-renames', base)
    u = _git(repo, 'ls-files', '--others', '--exclude-standard')
    if d.returncode or u.returncode: return None, 'git diff falló: ' + (d.stderr or u.stderr).strip()[:200]
    rutas = [l for l in (d.stdout + u.stdout).splitlines() if l.strip()]
    return rutas, f'cambios desde el ancestro común con {ref} ({base[:7]})'

def comprobar(repo, estricta=None):
    """Atajo para las pruebas: (estado, mensaje, detalle, descripción del origen de los cambios)."""
    rutas, desc = rutas_cambiadas(repo)
    estado, msg, det = clasificar(rutas, estricta)
    return estado, (msg if rutas is not None else f'{msg} ({desc})'), det, desc

if __name__ == '__main__':
    import sys
    e, m, det, desc = comprobar(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    print(f'{e}: {m}' + (f' {det}' if det else '') + f' · {desc}')
    sys.exit(1 if e == 'FAIL' else 0)
