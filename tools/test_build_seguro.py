"""Build seguro (PR-T1b): rutas de salida, sustitución coordinada con rollback, indexación y ejecutor de pruebas.

Qué demuestra (ninguna comprobación escribe ni borra nada en el repositorio: usa carpetas temporales y copias del proyecto):
  R. Rutas de salida: se rechazan, antes de escribir o borrar nada, los destinos que son el repositorio, están dentro de él (docs/,
     tools/, subcarpetas de dist/ u out/) o lo contienen; los solapados entre sí y con sus carpetas temporales; los enlaces
     simbólicos; los equivalentes tras normalizar («..», «./», barra final, enlace/..); y las carpetas ajenas con contenido.
     Los datos preexistentes quedan intactos (hash de árbol antes y después).
  S. Sustitución coordinada de dist/ y out/: si falla la segunda sustitución se restauran los DOS destinos anteriores; nunca queda
     una distribución nueva junto a una salida antigua; los respaldos solo se borran tras confirmar el resultado. También con un
     build real de extremo a extremo (fallo inyectado en el renombrado de out/).
  I. Indexación: un laboratorio que no se puede indexar no queda «disponible» (ni en modo normal ni en tolerante): el build falla o
     lo marca roto, su tarjeta dice «no disponible», no deja artefactos, no sale en el buscador y BUILD_VALIDACION.json lo refleja.
     Un laboratorio que falla a mitad no deja entradas parciales en el índice.
  O. Ejecutor de pruebas (tools/test_all.sh): una prueba obligatoria ausente es un FALLO; solo se omite una opcional declarada,
     y se escribe OMITIDA con su motivo y no cuenta como PASS; la traza sigue siendo legible por el selector CI-OPT-01.
Límite conocido, no probado como garantía: la sustitución no es atómica ante una interrupción brusca (docs/ARQUITECTURA_MODULAR.md)."""
import os, sys, shutil, subprocess, tempfile, hashlib, json, re, time, io, contextlib, importlib.util
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = tempfile.mkdtemp(prefix='build-seguro-')
fails, t0 = [], time.time()
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c

def arbol(p):
    """{ruta relativa: hash | 'DIR' | 'ENLACE→destino'} de todo el árbol (detecta cualquier alta, baja o cambio)."""
    r = {}
    if not os.path.lexists(p): return r
    for dp, dns, fns in os.walk(p):
        for n in dns + fns:
            q = os.path.join(dp, n); k = os.path.relpath(q, p).replace(os.sep, '/')
            if os.path.islink(q): r[k] = 'ENLACE→' + os.readlink(q)
            elif os.path.isdir(q): r[k] = 'DIR'
            else: r[k] = hashlib.sha256(open(q, 'rb').read()).hexdigest()
    return r
def crear(base, ficheros):
    for rel, txt in ficheros.items():
        q = os.path.join(base, rel); os.makedirs(os.path.dirname(q), exist_ok=True)
        open(q, 'w', encoding='utf-8').write(txt)
def copia(nombre):
    dst = os.path.join(T, nombre, 'proyecto')
    shutil.copytree(D, dst, ignore=shutil.ignore_patterns('dist', 'out', 'node_modules', '.git', 'shots', '__pycache__', '*.construyendo', '*.previa'))
    return dst
def build(root, *args):
    return subprocess.run([sys.executable, os.path.join(root, 'build.py'), *args], capture_output=True, text=True, cwd=root,
                           env={**os.environ, 'PYTHONDONTWRITEBYTECODE': '1'})   # el intérprete no debe escribir __pycache__ en lo vigilado
def leer(p): return open(p, encoding='utf-8').read() if os.path.exists(p) else ''
def hermanas(base):
    """carpetas temporales o de respaldo que un build no debe dejar."""
    return sorted(n for n in os.listdir(base) if n.endswith(('.construyendo', '.previa'))) if os.path.isdir(base) else []

sys.path.insert(0, D)
_argv, sys.argv = sys.argv, ['build.py']
import build as B          # solo lee el proyecto al importarse; main() no se ejecuta
sys.argv = _argv

try:
    # ================================================================= R. rutas de salida
    print('— R. Rutas de salida')
    # R1: comprobación pura con un repositorio ficticio (no escribe nada)
    R = os.path.join(T, 'repo'); ext = os.path.join(T, 'ext')
    for d in ('docs', 'tools', 'src', 'dist', 'out'): crear(R, {d + '/dato.txt': d})
    os.makedirs(ext)
    os.symlink(os.path.join(R, 'docs'), os.path.join(T, 'enlace_a_docs'))
    os.symlink(ext, os.path.join(T, 'enlace_a_ext'))
    antes = arbol(T)
    pd, po = os.path.join(R, 'dist'), os.path.join(R, 'out')
    def rutas(dist, out, validacion):
        return B.comprobar_destinos(dist, out, validacion, root=R, pub_dist=pd, pub_out=po)
    E = lambda *p: os.path.join(ext, *p)
    rechazos = {   # nombre: (dist, out)
        'ROOT': (R, E('o')), 'ROOT/docs': (R + '/docs', E('o')), 'ROOT/tools': (R + '/tools', E('o')), 'ROOT/src': (R + '/src', E('o')),
        'bajo dist/': (R + '/dist/sub', E('o')), 'bajo out/': (E('d'), R + '/out/sub'), 'dist/ anidado hondo': (R + '/dist/a/b/c', E('o')),
        'carpeta madre del repo': (T, E('o')), 'raíz del sistema': ('/', E('o')),
        'dist y out iguales': (E('m'), E('m')), 'out dentro de dist': (E('m'), E('m', 'o')), 'dist dentro de out': (E('m', 'd'), E('m')),
        'dist solapa con out.construyendo': (E('a.construyendo'), E('a')), 'out solapa con dist.previa': (E('x'), E('x.previa')),
        'docs/../docs': (R + '/docs/../docs', E('o')), 'barra final': (R + '/docs/', E('o')), 'punto y barra': (R + '/tools/./', E('o')),
        'doble barra': (R + '//tools', E('o')), 'enlace a docs': (os.path.join(T, 'enlace_a_docs'), E('o')),
        'enlace/../docs': (os.path.join(T, 'enlace_a_docs', '..', 'docs'), E('o')),
        'externo vía enlace pero igual en ambos': (os.path.join(T, 'enlace_a_ext', 'z'), E('z')),
    }
    for nombre, (d, o) in rechazos.items():
        ok(bool(rutas(d, o, True)), f'validación: se rechaza «{nombre}»')
    for nombre in ('ROOT/docs', 'ROOT/tools', 'bajo dist/', 'bajo out/', 'docs/../docs', 'barra final', 'carpeta madre del repo', 'raíz del sistema'):
        d, o = rechazos[nombre]
        ok(bool(rutas(d, o, False)), f'build completo: se rechaza «{nombre}»')
    ok(bool(rutas(R + '/out', None, False)) and bool(rutas(None, R + '/dist', False)), 'build completo: dist/ y out/ no son intercambiables')
    ok(not rutas(None, None, False) and not rutas(pd, po, False) and not rutas(pd, E('o'), False),
       'build completo: se aceptan los destinos publicables previstos (por defecto o explícitos) y los externos seguros')
    ok(bool(rutas(pd, po, True)) and bool(rutas(pd, E('o'), True)),
       'validación: dist/ y out/ publicables tampoco se aceptan como destino')
    ok(not rutas(E('d'), E('o'), True) and not rutas(E('d') + '/', E('o') + '/', True), 'validación: carpetas externas distintas, con o sin barra final, se aceptan')
    ok(arbol(T) == antes, 'la comprobación de rutas no crea, modifica ni borra nada')
    crear(ext, {'ajena/tesis.docx': 'x'})
    e = rutas(E('ajena'), E('o'), True)
    ok(bool(e) and 'no parece una distribución generada' in e[0], 'una carpeta ajena con contenido no se sustituye')
    crear(ext, {'archivo': 'x'})
    ok(bool(rutas(E('archivo'), E('o'), True)), 'un destino que existe y no es carpeta se rechaza')
    crear(ext, {'previa/sw.js': 's', 'previa/manifest.webmanifest': '{}', 'previa/dato': 'x'})
    ok(not rutas(E('previa'), E('o'), True), 'una distribución ya generada (sw.js + manifest) sí puede sustituirse')

    # R2: línea de órdenes sobre una copia del proyecto; los datos preexistentes quedan intactos
    P = copia('rutas')
    X = os.path.join(T, 'rutas', 'ext'); os.makedirs(X)
    crear(P, {'dist/SENTINELA.txt': 'dist previa', 'out/SENTINELA.txt': 'out previa', 'docs/SENTINELA.txt': 'doc'})
    os.symlink(os.path.join(P, 'docs'), os.path.join(T, 'rutas', 'enlace_docs'))
    vigilados = {n: arbol(os.path.join(P, n)) for n in ('docs', 'tools', 'dist', 'out', 'src', 'build.py')}
    vigilados['X'] = arbol(X)
    ln = lambda *a: build(P, *a)
    intentos = {
        'validación --dist docs': ['--subjects', 'tei1', '--dist', 'docs', '--out', X + '/o'],
        'validación --dist tools': ['--subjects', 'tei1', '--dist', 'tools', '--out', X + '/o'],
        'validación --dist ./tools/../docs': ['--subjects', 'tei1', '--dist', './tools/../docs', '--out', X + '/o'],
        'validación --dist dist/sub': ['--subjects', 'tei1', '--dist', 'dist/sub', '--out', X + '/o'],
        'validación --out out/sub': ['--subjects', 'tei1', '--dist', X + '/d', '--out', 'out/sub'],
        'validación --dist dist': ['--subjects', 'tei1', '--dist', 'dist', '--out', X + '/o'],
        'validación --out out': ['--subjects', 'tei1', '--dist', X + '/d', '--out', 'out'],
        'validación --dist . (el repositorio)': ['--subjects', 'tei1', '--dist', '.', '--out', X + '/o'],
        'validación --dist .. (carpeta madre)': ['--subjects', 'tei1', '--dist', '..', '--out', X + '/o'],
        'validación por enlace a docs': ['--subjects', 'tei1', '--dist', os.path.join(T, 'rutas', 'enlace_docs'), '--out', X + '/o'],
        'validación por enlace/../docs': ['--subjects', 'tei1', '--dist', os.path.join(T, 'rutas', 'enlace_docs', '..', 'proyecto', 'docs'), '--out', X + '/o'],
        'validación dist = out': ['--subjects', 'tei1', '--dist', X + '/m', '--out', X + '/m'],
        'validación out dentro de dist': ['--subjects', 'tei1', '--dist', X + '/m', '--out', X + '/m/o'],
        'tolerante --dist docs': ['--tolerante', '--dist', 'docs', '--out', X + '/o'],
        'completo --dist docs': ['--dist', 'docs'],
        'completo --out tools': ['--out', 'tools'],
        'completo --dist dist/sub': ['--dist', 'dist/sub'],
        'completo --out out/sub': ['--out', 'out/sub'],
        'completo --dist .': ['--dist', '.'],
    }
    for nombre, args in intentos.items():
        r = ln(*args)
        ok(r.returncode != 0 and 'no permitidas' in r.stderr + r.stdout and 'no se ha escrito ni borrado nada' in r.stderr + r.stdout,
           f'rechazado antes de escribir: {nombre}')
    ahora = {n: arbol(os.path.join(P, n)) for n in ('docs', 'tools', 'dist', 'out', 'src', 'build.py')}; ahora['X'] = arbol(X)
    ok(ahora == vigilados, 'tras todos los intentos, docs/, tools/, src/, dist/, out/, build.py y los destinos externos están intactos (hash de árbol)')
    ok(not hermanas(P) and not hermanas(X), 'no quedan carpetas .construyendo ni .previa')

    # ================================================================= S. sustitución coordinada
    print('— S. Sustitución coordinada de dist/ y out/')
    def escenario(nombre, con_previas=True):
        base = os.path.join(T, 's-' + nombre); d, o = base + '/dist', base + '/out'
        if con_previas: crear(base, {'dist/v.txt': 'dist VIEJA', 'out/v.txt': 'out VIEJA'})
        crear(base, {'dist.construyendo/n.txt': 'dist NUEVA', 'out.construyendo/n.txt': 'out NUEVA'})
        return base, d, o
    def falla(pred):
        def f(src, dst):
            if pred(src, dst): raise OSError('fallo simulado en ' + os.path.basename(src) + ' → ' + os.path.basename(dst))
            return os.replace(src, dst)
        return f
    viejo = lambda base: {'dist/v.txt': arbol(base + '/dist').get('v.txt'), 'out/v.txt': arbol(base + '/out').get('v.txt')}
    hv = lambda t: hashlib.sha256(t.encode()).hexdigest()

    base, d, o = escenario('exito')
    B.sustituir_juntos([(d + '.construyendo', d), (o + '.construyendo', o)])
    ok(leer(d + '/n.txt') == 'dist NUEVA' and leer(o + '/n.txt') == 'out NUEVA' and not os.path.exists(d + '/v.txt') and not os.path.exists(o + '/v.txt')
       and not hermanas(base), 'éxito: ambos destinos son nuevos, no queda nada del anterior y se limpian los respaldos')

    base, d, o = escenario('segunda')
    try: B.sustituir_juntos([(d + '.construyendo', d), (o + '.construyendo', o)], renombrar=falla(lambda s, t: s == o + '.construyendo' and t == o)); exc = None
    except OSError as e: exc = e
    ok(exc is not None, 'falla la sustitución de out/ (la segunda): se propaga el error original')
    ok(leer(d + '/v.txt') == 'dist VIEJA' and leer(o + '/v.txt') == 'out VIEJA' and not os.path.exists(d + '/n.txt') and not os.path.exists(o + '/n.txt'),
       'ROLLBACK: dist/ y out/ anteriores restaurados; ninguno contiene nada de la versión nueva')
    ok(leer(d + '.construyendo/n.txt') == 'dist NUEVA' and leer(o + '.construyendo/n.txt') == 'out NUEVA' and not [h for h in hermanas(base) if h.endswith('.previa')],
       'las carpetas nuevas vuelven a su sitio temporal (intactas) y no queda ningún respaldo .previa')

    base, d, o = escenario('apartar')
    try: B.sustituir_juntos([(d + '.construyendo', d), (o + '.construyendo', o)], renombrar=falla(lambda s, t: s == o and t == o + '.previa')); exc = None
    except OSError as e: exc = e
    ok(exc is not None and leer(d + '/v.txt') == 'dist VIEJA' and leer(o + '/v.txt') == 'out VIEJA' and not os.path.exists(d + '/n.txt'),
       'falla al apartar out/ anterior: dist/ ya apartado se restaura; nada nuevo se instala')

    base, d, o = escenario('primera')
    try: B.sustituir_juntos([(d + '.construyendo', d), (o + '.construyendo', o)], renombrar=falla(lambda s, t: s == d + '.construyendo' and t == d)); exc = None
    except OSError as e: exc = e
    ok(exc is not None and leer(d + '/v.txt') == 'dist VIEJA' and leer(o + '/v.txt') == 'out VIEJA' and not os.path.exists(o + '/n.txt'),
       'falla la primera instalación (dist/): ambos destinos anteriores intactos')

    base, d, o = escenario('inicial', con_previas=False)
    try: B.sustituir_juntos([(d + '.construyendo', d), (o + '.construyendo', o)], renombrar=falla(lambda s, t: s == o + '.construyendo' and t == o)); exc = None
    except OSError as e: exc = e
    ok(exc is not None and not os.path.exists(d) and not os.path.exists(o),
       'primera construcción (sin destinos previos) con la segunda sustitución fallida: no queda una dist/ nueva huérfana')

    base, d, o = escenario('interrupcion')
    def interrumpe(s, t):
        if s == o + '.construyendo' and t == o: raise KeyboardInterrupt()
        return os.replace(s, t)
    try: B.sustituir_juntos([(d + '.construyendo', d), (o + '.construyendo', o)], renombrar=interrumpe); exc = None
    except KeyboardInterrupt as e: exc = e
    ok(exc is not None and leer(d + '/v.txt') == 'dist VIEJA' and leer(o + '/v.txt') == 'out VIEJA' and not os.path.exists(d + '/n.txt'),
       'una interrupción (Ctrl+C) en mitad de la sustitución también se revierte')

    base, d, o = escenario('incompleto')
    try:
        B.sustituir_juntos([(d + '.construyendo', d), (o + '.construyendo', o)],
                           renombrar=falla(lambda s, t: (s == o + '.construyendo' and t == o) or (s == d + '.previa' and t == d))); exc = None
    except B.SustitucionError as e: exc = e
    ok(exc is not None and 'INCOMPLETA' in str(exc) and 'dist.previa' in str(exc),
       'si la restauración también falla, el error lo dice (INCOMPLETA) y señala dónde está la distribución anterior')
    ok(leer(d + '.previa/v.txt') == 'dist VIEJA' and leer(o + '/v.txt') == 'out VIEJA',
       'la distribución anterior no se pierde: queda en dist.previa y el resto restaurado')

    base, d, o = escenario('pendiente')
    crear(base, {'out.previa/v.txt': 'respaldo de otra ejecución'}); antes_s = arbol(base)
    try: B.sustituir_juntos([(d + '.construyendo', d), (o + '.construyendo', o)]); exc = None
    except B.SustitucionError as e: exc = e
    ok(exc is not None and 'out.previa' in str(exc) and arbol(base) == antes_s, 'un respaldo pendiente impide sustituir y no se toca nada (ni se borra en silencio)')

    base, d, o = escenario('borrado')
    def no_borra(p): raise OSError('sin permiso para borrar ' + p)
    err = io.StringIO()
    with contextlib.redirect_stderr(err):
        B.sustituir_juntos([(d + '.construyendo', d), (o + '.construyendo', o)], borrar=no_borra)
    ok(leer(d + '/n.txt') == 'dist NUEVA' and leer(o + '/n.txt') == 'out NUEVA' and 'AVISO' in err.getvalue() and 'dist.previa' in err.getvalue(),
       'si no se pueden borrar los respaldos tras instalar, la distribución nueva sigue siendo la instalada y se avisa')

    # S2: build real de extremo a extremo con el renombrado de out/ fallando
    SD, SO = os.path.join(T, 'e2e', 'dist'), os.path.join(T, 'e2e', 'out')
    crear(os.path.join(T, 'e2e'), {'dist/sw.js': 'v', 'dist/manifest.webmanifest': '{}', 'dist/SENTINELA': 'dist anterior',
                                   'out/Plataforma_Laboratorios_PWA.zip': 'zip anterior', 'out/SENTINELA': 'out anterior'})
    previo = {'dist': arbol(SD), 'out': arbol(SO)}
    real_replace = os.replace
    def replace_fallido(s, t):
        if str(s).endswith('out.construyendo') and os.path.realpath(t) == os.path.realpath(SO): raise OSError('fallo simulado al instalar out/')
        return real_replace(s, t)
    out_txt = io.StringIO(); err_txt = io.StringIO(); codigo = None
    os.replace = replace_fallido
    try:
        with contextlib.redirect_stdout(out_txt), contextlib.redirect_stderr(err_txt):
            try: B.main(['--subjects', 'tei1', '--dist', SD, '--out', SO])
            except SystemExit as e: codigo = e.code
    finally: os.replace = real_replace
    ok(codigo not in (None, 0) and 'No se ha podido sustituir' in str(codigo) and 'fallo simulado' in str(codigo), 'build real con fallo al instalar out/: termina con error explicativo')
    ok(arbol(SD) == previo['dist'] and arbol(SO) == previo['out'], 'build real: dist/ y out/ anteriores intactos tras el fallo (hash de árbol)')
    ok(not hermanas(os.path.dirname(SD)), 'build real: no quedan .construyendo ni .previa')
    ok(B.DIST == B.DIST_PUBLICABLE and B.OUT == B.OUT_PUBLICABLE, 'build real: las rutas globales del módulo se restauran')
    with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
        B.main(['--subjects', 'tei1', '--dist', SD, '--out', SO])
    ok(os.path.exists(SD + '/tei1/index.html') and os.path.exists(SO + '/Plataforma_Laboratorios_PWA.zip') and not os.path.exists(SD + '/SENTINELA')
       and not os.path.exists(SO + '/SENTINELA') and not hermanas(os.path.dirname(SD)), 'el mismo build sin fallo sustituye las dos carpetas y no deja restos')
    marca = json.loads(leer(SD + '/BUILD_VALIDACION.json') or '{}')
    ok(marca.get('publicable') is False and sorted(marca.get('laboratoriosGenerados')) == sorted('tei1/' + l for l in os.listdir(os.path.join(D, 'src/tei1')) if os.path.exists(os.path.join(D, 'src/tei1', l, 'lab.json'))) and marca.get('laboratoriosConError') == [],
       'BUILD_VALIDACION.json: no publicable, con los laboratorios generados y sin errores')

    # ================================================================= I. indexación
    print('— I. Indexación del buscador')
    Q = copia('indexacion')
    LAB = 'corriente-continua'
    with open(os.path.join(Q, 'src/tei1', LAB, 'theory.js'), 'a', encoding='utf-8') as f:   # solo la indexación pasa «h.tbl» con dos parámetros
        f.write("\n;(function(){const t0=LAB.theory;LAB.theory=function(h){h.tbl('no es una lista',[]);return t0(h)}})();\n")
    ri = subprocess.run(['node', 'tools/search_index.js', 'src/tei1'], capture_output=True, text=True, cwd=Q)
    rs = subprocess.run(['node', 'tools/stats.js', f'src/tei1/{LAB}'], capture_output=True, text=True, cwd=Q)
    ok('SEARCH_INDEX_ERROR\t' + LAB in ri.stderr and rs.returncode == 0, 'preparación: el fallo se da solo en la indexación (stats.js y la compilación del laboratorio funcionan)')

    def sentinelas(base):
        crear(base, {'dist/sw.js': 'v', 'dist/manifest.webmanifest': '{}', 'dist/SENTINELA': 'dist anterior',
                     'out/Plataforma_Laboratorios_PWA.zip': 'z', 'out/SENTINELA': 'out anterior'})
        return base + '/dist', base + '/out'
    nd, no = sentinelas(os.path.join(T, 'idx-normal')); previo = (arbol(nd), arbol(no))
    r = build(Q, '--subjects', 'tei1', '--dist', nd, '--out', no)
    ok(r.returncode != 0 and f'tei1/{LAB}' in r.stderr and 'buscador' in r.stderr, 'modo normal: el fallo de indexación hace fallar el build y nombra el laboratorio')
    ok((arbol(nd), arbol(no)) == previo and not hermanas(os.path.dirname(nd)), 'modo normal: la distribución anterior no se sustituye ni queda a medias')

    td, to = sentinelas(os.path.join(T, 'idx-tol'))
    r = build(Q, '--tolerante', '--subjects', 'tei1', '--dist', td, '--out', to)
    ok(r.returncode == 0 and f'tei1/{LAB}' in r.stderr, 'modo tolerante: el build termina, pero el fallo se informa')
    marca = json.loads(leer(td + '/BUILD_VALIDACION.json') or '{}')
    ok(marca.get('publicable') is False and marca.get('tolerante') is True and f'tei1/{LAB}' not in marca.get('laboratoriosGenerados', ['x'])
       and [e['laboratorio'] for e in marca.get('laboratoriosConError', [])] == [f'tei1/{LAB}']
       and 'buscador' in (marca.get('laboratoriosConError') or [{}])[0].get('motivo', ''), 'BUILD_VALIDACION.json: no publicable, laboratorio fuera de los generados y listado con error de buscador')
    portal = leer(td + '/tei1/index.html')
    tarjeta = next((t for t in re.finditer(r'<article class="pt-card off"[^>]*>.*?</article>', portal, re.S) if 'No disponible' in t.group(0)), None)
    n_sanos = sum(os.path.exists(os.path.join(Q, 'src/tei1', l, 'lab.json')) for l in os.listdir(os.path.join(Q, 'src/tei1'))) - 1
    ok(bool(tarjeta) and f'href="{LAB}/"' not in portal and '<span class="pt-chip ok">Disponible</span>' not in tarjeta.group(0) and portal.count('<span class="pt-chip ok">Disponible</span>') == n_sanos,
       'la tarjeta del laboratorio dice «No disponible» y no enlaza a él')
    desc = os.path.join(td, 'descargas')
    ok(not os.path.exists(f'{td}/tei1/{LAB}') and not (os.path.isdir(desc) and [f for f in os.listdir(desc) if LAB in f]), 'no hay página ni descargas del laboratorio no disponible')
    ok(not [f for f in os.listdir(to) if LAB in f or 'corriente' in f.lower()], 'out/ no contiene el HTML de un archivo ni el SCORM del laboratorio')
    idx = re.search(r'window\.SEARCH_INDEX=(\{.*?\});\n', portal, re.S)
    docs = json.loads(idx.group(1)) if idx else {'docs': ['sin índice'], 'labs': {'x': 1}}
    ok(idx is not None and docs['docs'] != ['sin índice'] and not [d for d in docs['docs'] if d.get('l') == LAB] and LAB not in docs['labs'], 'el buscador del portal no ofrece entradas del laboratorio no disponible')
    mani = json.loads(leer(td + '/manifest.webmanifest') or '{}')
    ok(not any(LAB in s.get('url', '') for s in mani.get('shortcuts', [])), 'el manifiesto de la PWA no enlaza al laboratorio no disponible')
    ok(f'./tei1/{LAB}/' not in leer(td + '/sw.js'), 'el service worker no precarga el laboratorio no disponible')
    ok(f'{n_sanos + 1} laboratorios disponibles' not in portal and f'{n_sanos} laboratorios disponibles' in portal, f'el portal cuenta solo los {n_sanos} laboratorios sanos como disponibles')

    # I2: un laboratorio que falla a mitad de indexarse no deja entradas parciales (node directamente, con una asignatura de prueba)
    S2 = os.path.join(T, 'idx-parcial', 'src', 'sub'); os.makedirs(S2)
    shutil.copytree(os.path.join(D, 'src/tei1', LAB), os.path.join(S2, 'bueno'))
    shutil.copytree(os.path.join(D, 'src/tei1', LAB), os.path.join(S2, 'roto'))
    with open(os.path.join(S2, 'roto', 'banco.js'), 'a', encoding='utf-8') as f:   # la teoría ya se ha indexado cuando falla el banco
        f.write("\n;Object.defineProperty(LAB,'banco',{get(){throw new Error('banco roto')}});\n")
    json.dump({'id': 'sub', 'labs': [{'id': 'bueno'}, {'id': 'roto'}]}, open(os.path.join(S2, 'asignatura.json'), 'w'))
    for lab in ('bueno', 'roto'):
        m = json.load(open(os.path.join(S2, lab, 'lab.json'), encoding='utf-8')); m['id'] = lab; json.dump(m, open(os.path.join(S2, lab, 'lab.json'), 'w'))
    rp = subprocess.run(['node', os.path.join(D, 'tools/search_index.js'), S2], capture_output=True, text=True)
    sal = json.loads(rp.stdout or '{}')
    ok(rp.returncode == 0 and 'SEARCH_INDEX_ERROR\troto\t' in rp.stderr and 'SEARCH_INDEX_ERROR\tbueno' not in rp.stderr, 'el laboratorio que falla se señala y el otro se indexa')
    ok({x['l'] for x in sal.get('docs', [])} == {'bueno'} and list(sal.get('labs', {})) == ['bueno'], 'el laboratorio roto no deja entradas parciales en el índice (solo «bueno»)')

    # ================================================================= O. ejecutor de pruebas
    print('— O. tools/test_all.sh')
    ta = leer(os.path.join(D, 'tools/test_all.sh'))
    lista = re.search(r'for t in ([^\n]*?); do', ta).group(1).split()
    ok(all(t in lista for t in ('test_catalogos', 'test_fuentes', 'test_fuentes_enlaces', 'test_tei1_cc', 'test_aislamiento', 'test_build_seguro', 'test_electronics_model')),
       'las pruebas de TI I y del build seguro están en el bucle obligatorio')
    ok('|| continue' not in ta and '|| exit 1' in ta.split('python3 tools/gen_claves_pau.py')[0] and len(re.findall(r'^python3 build\.py', ta, re.M)) == 1,
       'ya no hay «|| continue» que salte pruebas ausentes; el único build es el completo sin opciones')
    def sandbox(nombre, quitar=(), fallar=(), extra_equiv=False):
        sb = os.path.join(T, 'o-' + nombre); os.makedirs(sb + '/tools')
        shutil.copy(os.path.join(D, 'tools/test_all.sh'), sb + '/tools/test_all.sh')
        crear(sb, {'build.py': 'raise SystemExit(0)\n', 'tools/gen_claves_pau.py': 'raise SystemExit(0)\n'})
        for t in lista + ['test_backup', 'test_pau_v2_validator'] + (['test_equiv'] if extra_equiv else []):
            if t not in quitar: crear(sb, {f'tools/{t}.py': f'raise SystemExit({1 if t in fallar else 0})\n'})
        for t in ('test_pau_store', 'test_pau_v2'): crear(sb, {f'tools/{t}.mjs': 'process.exit(0)\n'})
        return sb
    ejecuta = lambda sb, *x: subprocess.run(['sh', *x, 'tools/test_all.sh'], capture_output=True, text=True, cwd=sb)
    hay_ref = os.path.isdir('/home/claude/work/glass/pwa9')
    r = ejecuta(sandbox('ok', extra_equiv=hay_ref))
    n_total = len(lista) + 4 + (1 if hay_ref else 0)
    ok(r.returncode == 0 and 'TODAS LAS PRUEBAS OK' in r.stdout, 'todas presentes y en verde: la suite termina bien')
    if hay_ref: ok('OMITIDA' not in r.stdout, 'con la copia de referencia presente, test_equiv se ejecuta (no se omite)')
    else: ok('OMITIDA test_equiv:' in r.stdout and 'no cuenta como PASS' in r.stdout and 'OMITIDAS=1' in r.stdout, 'test_equiv sin copia de referencia: se escribe OMITIDA con su motivo y se cuenta aparte')
    ok(f'PASS={n_total} FAIL=0' in r.stdout, f'las omitidas no se cuentan como PASS: PASS={n_total} son solo las ejecutadas')
    for t in ('test_catalogos', 'test_tei1_cc', 'test_aislamiento', 'test_build_seguro', 'test_func'):
        r = ejecuta(sandbox('falta-' + t, quitar=(t,)))
        ok(r.returncode != 0 and f'FALLO {t}: falta la prueba obligatoria' in r.stdout and re.search(rf'FALLAN:.*\b{t}\b', r.stdout) and 'TODAS LAS PRUEBAS OK' not in r.stdout,
           f'falta la prueba obligatoria {t}: FALLO explícito, entra en FALLAN y no hay marca de éxito')
    r = ejecuta(sandbox('suspende', fallar=('test_fuentes',)))
    ok(r.returncode != 0 and 'FALLAN: test_fuentes' in r.stdout and 'FAIL=1' in r.stdout, 'una prueba que falla sigue haciendo fallar la suite (FALLAN y FAIL=1)')
    r = ejecuta(sandbox('dos-fallos', quitar=('test_digital',), fallar=('test_func',)))
    ok(r.returncode != 0 and 'FAIL=2' in r.stdout and 'test_digital' in r.stdout.split('FALLAN:')[1], 'una ausente y otra fallida: se informan las dos y se ejecutan las demás')
    # compatibilidad con el selector CI-OPT-01 (#24): la traza de «sh -x» sigue siendo legible y el bucle se reconoce
    spec = importlib.util.spec_from_file_location('selector', os.path.join(D, 'tools/ci/seleccionar_pruebas.py')); sel = importlib.util.module_from_spec(spec); spec.loader.exec_module(sel)
    sb = sandbox('traza', extra_equiv=hay_ref); r = ejecuta(sb, '-x')
    real = sel.parse_actual_log(r.stdout + r.stderr, r.returncode)
    esperadas = set(lista) | {'test_backup', 'test_pau_store', 'test_pau_v2', 'test_pau_v2_validator'}
    ok(esperadas <= set(real['executed_tests']) and real['suite_status'] == 'PASS' and real['failed_tests'] == [],
       'compatibilidad con el selector CI-OPT-01: la traza «sh -x» detecta todas las pruebas ejecutadas y la suite figura PASS')
    ok(set(sel.suite_tests_from_script(os.path.join(D, 'tools/test_all.sh'))) >= set(lista), 'compatibilidad con el selector CI-OPT-01: reconoce el bucle de test_all.sh')

finally:
    shutil.rmtree(T, ignore_errors=True)
dt = time.time() - t0
print(f'\n{"TODO OK" if not fails else "FALLAN " + str(len(fails))} · {dt:.0f} s')
if fails:
    for f in fails: print('  ✘', f)
    sys.exit(1)
