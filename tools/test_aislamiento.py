"""Aislamiento de laboratorios, asignaturas, almacenamiento y publicación (TI I, Desarrollo Digital de Bachillerato, DASP, PROR, TECD y Desarrollo Digital de 2.º ESO junto a TI II).

Qué demuestra, con builds reales en copias del proyecto (nunca toca dist/ ni out/ del repositorio):
  A. Laboratorios: un laboratorio que no compila no deja artefactos a medias, no cambia los de los demás (tampoco los de otro
     laboratorio de su misma asignatura), se nombra en el error, y sin --tolerante el build falla sin sustituir la
     distribución anterior. Los recursos declarados en lab.json son los que existen y los que se incrustan en la página.
  B. Asignaturas: los artefactos funcionales de TI II son idénticos byte a byte con y sin TI I (build completo y selectivo);
     cambian solo los artefactos compartidos que se enumeran. Las claves de almacenamiento no se cruzan (comprobado en el
     navegador con PLAT.store y la copia del progreso). Una asignatura mal configurada se diagnostica antes de escribir nada.
     Un build selectivo o tolerante es de validación: no puede escribir en dist/ ni out/ y queda marcado como no publicable.
  C. F1/F2: TI I compila sin el catálogo curricular de F2 y no genera página de profesorado. Los laboratorios de Desarrollo Digital
     no consumen su catálogo (dsdo.json): solo lo usan sus páginas F2 (profesorado, calculadora, Mis evaluaciones y plantilla, DSDO-7),
     que no tienen vista PAU; la asignatura solo existe cuando se pide. DASP (F2 de FP, con la calculadora bloqueada) se trata igual: solo existe cuando se pide,
     es idéntica en el build completo y en el selectivo, no genera página de profesorado y sus laboratorios no consumen
     su catálogo (dasp.json): alterar sus textos no cambia ningún artefacto de dist/dasp.
     PROR, TECD y DESD (Desarrollo Digital de 2.º ESO) se tratan como Desarrollo Digital: solo existen cuando se piden, son idénticas en el build completo y en el selectivo, y sus
     laboratorios no consumen su catálogo (pror.json, tecd.json, desd.json): solo lo usan sus páginas F2 y su plantilla.
  D. Nada se omite en silencio: si falta un archivo que la prueba necesita, es un fallo.
  E. Navegador: un error que solo aparece al ejecutar el laboratorio no lo detecta el build; lo detecta la carga en el navegador.
Requiere node, Playwright y Google Chrome (como el resto de pruebas de navegador)."""
import os, sys, shutil, subprocess, tempfile, hashlib, json, re, zipfile, time, threading, functools, http.server
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = tempfile.mkdtemp(prefix='aislamiento-')
fails, t0 = [], time.time()
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
    return c

def copia(nombre):
    dst = os.path.join(T, nombre)
    shutil.copytree(D, dst, ignore=shutil.ignore_patterns('dist', 'out', 'node_modules', '.git', 'shots', '__pycache__', '*.construyendo'))
    return dst
def build(root, *args, env=None):
    e = dict(os.environ); e.pop('BUILD_TOLERANTE', None); e.update(env or {})
    return subprocess.run([sys.executable, os.path.join(root, 'build.py'), *args], capture_output=True, text=True, env=e, cwd=root)
def salida(nombre): return ['--dist', os.path.join(T, nombre, 'dist'), '--out', os.path.join(T, nombre, 'out')]
def contenido(p):
    """hash del contenido; en los zip, de sus entradas (la fecha de cada entrada cambia en cada ejecución)."""
    if p.endswith('.zip'):
        with zipfile.ZipFile(p) as z: return hashlib.sha256(repr([(n, z.read(n)) for n in sorted(z.namelist())]).encode()).hexdigest()
    with open(p, 'rb') as f: return hashlib.sha256(f.read()).hexdigest()
def huellas(base):
    """{ruta relativa: hash} de dist/ y out/ de una salida; {} si no existe."""
    h = {}
    for top in ('dist', 'out'):
        for dp, _, fs in os.walk(os.path.join(base, top)):
            for f in fs:
                p = os.path.join(dp, f); h[os.path.relpath(p, base).replace(os.sep, '/')] = contenido(p)
    return h
def de(h, sid):
    """artefactos funcionales de una asignatura: dist/<sid>/…, descargas y out/ con el prefijo <SID>_."""
    S = sid.upper() + '_'
    return {k: v for k, v in h.items() if k.startswith(f'dist/{sid}/') or k.startswith('dist/descargas/' + S) or k.startswith('out/' + S)}
def esperados(sid, root=D):
    """artefactos funcionales que debe tener la asignatura según sus fuentes (para que una comparación vacía no pase)."""
    subj = json.load(open(os.path.join(root, 'src', sid, 'asignatura.json'), encoding='utf-8')); S = sid.upper()
    e = {f'dist/{sid}/index.html'}
    nombres = [l['id'] for l in subj['labs'] if os.path.exists(os.path.join(root, 'src', sid, l['id'], 'lab.json'))]
    for lid in nombres: e.add(f'dist/{sid}/{lid}/index.html')
    if subj.get('pau'): e.add(f'dist/{sid}/pau/index.html'); nombres.append('simulacro_PAU')
    for n in nombres:
        e |= {f'dist/descargas/{S}_{n}_un_archivo.html', f'dist/descargas/{S}_{n}_SCORM.zip', f'out/{S}_{n}_un_archivo.html', f'out/{S}_{n}_SCORM.zip'}
    if os.path.exists(os.path.join(root, 'src', sid, 'f2', 'correspondencias.json')):   # F2: profesorado, calculadora (PR-M2), plantilla (PR-M3) y Mis evaluaciones (PR-M4a)
        e |= {f'dist/{sid}/profesorado/index.html', f'dist/{sid}/profesorado/calculadora/index.html', f'dist/{sid}/profesorado/evaluaciones/index.html'}
        if sid != 'dasp': e.add(f'dist/descargas/{S}_plantilla_evaluacion_criterios.xlsx')   # DASP (FP): sin plantilla mientras el cálculo esté bloqueado (EV-D2)
        if subj.get('pau'): e.add(f'dist/{sid}/profesorado/pau/index.html')   # PR-M3: plantilla .xlsx de la calculadora
    if os.path.exists(os.path.join(root, 'src', sid, 'f2', 'avisos.json')): e |= {f'dist/{sid}/profesorado/avisos/index.html', f'dist/{sid}/profesorado/avisos/avisos.json'}   # avisos para el profesorado
    return e
def leer(p): return open(p, encoding='utf-8').read() if os.path.exists(p) else ''
def cargar(p): return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}
def romper(root, rel, texto='\n}}} esto no es JavaScript válido (((\n'):
    with open(os.path.join(root, rel), 'a', encoding='utf-8') as f: f.write(texto)
COMPARTIDOS = {'dist/Docencia/F2/index.html', 'dist/index.html', 'dist/manifest.webmanifest', 'dist/sw.js', 'dist/LEEME.txt', 'out/Plataforma_Laboratorios_PWA.zip', 'dist/BUILD_VALIDACION.json'}

try:
    # ---------------------------------------------------------------- D. requisitos explícitos (nada se omite en silencio)
    print('— D. Requisitos de la prueba')
    req = ['src/tei1/asignatura.json', 'src/tei1/corriente-continua/lab.json', 'src/tei1/corriente-continua/theory.js',
           'src/tei1/corriente-continua/sims_ohm.js', 'src/tei2/asignatura.json', 'src/tei2/alterna/lab.json', 'src/tei2/alterna/theory.js',
           'src/dsdo/asignatura.json', 'src/dsdo/redes/lab.json', 'src/dsdo/redes/theory.js',
           'src/dasp/asignatura.json', 'src/dasp/digitalizacion/lab.json', 'src/dasp/digitalizacion/theory.js',
           'src/pror/asignatura.json', 'src/pror/electronica/lab.json', 'src/pror/electronica/theory.js',
           'src/pror/programacion/lab.json', 'src/pror/programacion/theory.js',
           'src/pror/automatizacion/lab.json', 'src/pror/automatizacion/theory.js',
           'src/pror/diseno/lab.json', 'src/pror/diseno/theory.js',
           'src/pror/sostenible/lab.json', 'src/pror/sostenible/theory.js',
           'src/pror/proyecto/lab.json', 'src/pror/proyecto/theory.js',
           'src/tecd/asignatura.json', 'src/tecd/electricidad/lab.json', 'src/tecd/electricidad/theory.js',
           'src/tecd/estructuras-mecanismos/lab.json', 'src/tecd/estructuras-mecanismos/theory.js',
           'src/tecd/materiales-taller/lab.json', 'src/tecd/materiales-taller/theory.js',
           'src/tecd/comunicacion/lab.json', 'src/tecd/comunicacion/theory.js',
           'src/tecd/programacion-robotica/lab.json', 'src/tecd/programacion-robotica/theory.js',
           'src/tecd/entorno-digital/lab.json', 'src/tecd/entorno-digital/theory.js',
           'src/tecd/tecnologia-sostenible/lab.json', 'src/tecd/tecnologia-sostenible/theory.js',
           'src/tecd/proyecto/lab.json', 'src/tecd/proyecto/theory.js',
           'src/desd/asignatura.json', 'src/desd/aula-virtual/lab.json', 'src/desd/aula-virtual/theory.js',
           'src/desd/buscar-internet/lab.json', 'src/desd/buscar-internet/theory.js',
           'src/desd/textos-presentaciones/lab.json', 'src/desd/textos-presentaciones/theory.js',
           'src/desd/imagen-sonido-video/lab.json', 'src/desd/imagen-sonido-video/theory.js',
           'src/desd/programacion-creativa/lab.json', 'src/desd/programacion-creativa/theory.js',
           'tools/test_all.sh', '.github/workflows/pages.yml', 'tools/search_index.js', 'tools/stats.js']
    falta = [r for r in req if not os.path.exists(os.path.join(D, r))]
    if not ok(not falta, f'existen todos los archivos que la prueba necesita {falta}'):
        raise SystemExit(1)
    ta = leer(os.path.join(D, 'tools/test_all.sh'))
    for t in ('test_aislamiento', 'test_tei1_cc', 'test_tei1_mat', 'test_tei1_auto', 'test_tei1_sos', 'test_tei1_proy', 'test_dsdo_redes', 'test_dsdo_dispositivos', 'test_dsdo_programacion', 'test_dsdo_seguridad', 'test_dsdo_contenidos', 'test_dsdo_ciudadania', 'test_dsdo_f2', 'test_eso_f2', 'test_dasp_dig', 'test_dasp_thd', 'test_dasp_nub', 'test_dasp_dat', 'test_dasp_ial', 'test_dasp_ptd', 'test_pror_ele', 'test_pror_prg', 'test_pror_aut', 'test_pror_d3d', 'test_pror_sos', 'test_pror_pry', 'test_tecd_ele', 'test_tecd_est', 'test_tecd_mat', 'test_tecd_com', 'test_tecd_prg', 'test_tecd_ent', 'test_tecd_sos', 'test_tecd_pry', 'test_desd_aul', 'test_desd_bus', 'test_desd_tex', 'test_desd_isv', 'test_desd_prg'):
        ok(re.search(rf'for t in [^\n]*\b{t}\b', ta) is not None and '|| continue' not in ta,
           f'{t} es obligatoria en tools/test_all.sh: está en el bucle y el bucle no salta pruebas ausentes (comportamiento: test_build_seguro)')

    # ---------------------------------------------------------------- C/B. builds de referencia sin el catálogo de F2
    print('— B/C. TI II con y sin TI I')
    R = copia('proyecto')
    cat = os.path.join(R, 'src/curriculo/clm-d83-2022/ti1.json')
    habia_catalogo = os.path.exists(cat)   # el catálogo de TI I (F2, PR-T1a) puede estar o no en esta rama
    rf = build(R, *salida('completo')); rs = build(R, '--subjects', 'tei2', *salida('solo2')); ra = build(R, '--subjects', 'tei2,tei1', *salida('ambas'))
    rd = build(R, '--subjects', 'dsdo', *salida('solo_dsdo')); rp = build(R, '--subjects', 'dasp', *salida('solo_dasp')); rq = build(R, '--subjects', 'pror', *salida('solo_pror')); ry = build(R, '--subjects', 'tecd', *salida('solo_tecd')); rz = build(R, '--subjects', 'desd', *salida('solo_desd'))
    ok(rf.returncode == 0 and rs.returncode == 0 and ra.returncode == 0 and rd.returncode == 0 and rp.returncode == 0 and rq.returncode == 0 and ry.returncode == 0 and rz.returncode == 0,
       f'builds completo, solo TI II, TI II + TI I, solo Desarrollo Digital, solo DASP, solo PROR, solo TECD y solo DESD correctos {[r.stderr[-300:] for r in (rf, rs, ra, rd, rp, rq, ry, rz) if r.returncode]}')
    hf, hs, ha, hd, hp, hq, hy, hz = (huellas(os.path.join(T, n)) for n in ('completo', 'solo2', 'ambas', 'solo_dsdo', 'solo_dasp', 'solo_pror', 'solo_tecd', 'solo_desd'))
    e2, e1, e3, e4, e5 = esperados('tei2', R), esperados('tei1', R), esperados('dsdo', R), esperados('dasp', R), esperados('pror', R)
    e6 = esperados('tecd', R); e7 = esperados('desd', R)
    ok(set(de(hf, 'tei2')) == e2 and len(e2) >= 50, f'el build completo genera exactamente los {len(e2)} artefactos funcionales esperados de TI II')
    ok(de(hs, 'tei2') == de(hf, 'tei2') == de(ha, 'tei2'),
       f'TI II idéntica byte a byte en el build completo, solo TI II y TI II + TI I ({len(de(hf, "tei2"))} artefactos)')
    ok(set(de(hf, 'tei1')) == e1 and de(hf, 'tei1') == de(ha, 'tei1') and not de(hs, 'tei1'),
       f'TI I ({len(e1)} artefactos) solo existe cuando se pide y es idéntica en el build completo y en el selectivo')
    ok(set(de(hf, 'dsdo')) == e3 and len(e3) >= 6 and de(hf, 'dsdo') == de(hd, 'dsdo') and not de(hs, 'dsdo') and not de(ha, 'dsdo'),
       f'Desarrollo Digital ({len(e3)} artefactos) solo existe cuando se pide y es idéntica en el build completo y en el selectivo')
    ok(set(de(hf, 'dasp')) == e4 and len(e4) >= 4 and de(hf, 'dasp') == de(hp, 'dasp') and not de(hs, 'dasp') and not de(ha, 'dasp') and not de(hd, 'dasp') and not de(hp, 'dsdo'),
       f'DASP ({len(e4)} artefactos) solo existe cuando se pide y es idéntica en el build completo y en el selectivo; no aparece en solo TI II, en TI II + TI I ni en solo Desarrollo Digital')
    ok(set(de(hf, 'pror')) == e5 and len(e5) >= 4 and de(hf, 'pror') == de(hq, 'pror') and not de(hs, 'pror') and not de(ha, 'pror') and not de(hd, 'pror') and not de(hp, 'pror') and not de(hq, 'dasp'),
       f'PROR ({len(e5)} artefactos) solo existe cuando se pide y es idéntica en el build completo y en el selectivo; no aparece en solo TI II, en TI II + TI I, en solo Desarrollo Digital ni en solo DASP')
    ok(set(de(hf, 'tecd')) == e6 and len(e6) >= 4 and de(hf, 'tecd') == de(hy, 'tecd') and not any(de(h, 'tecd') for h in (hs, ha, hd, hp, hq)) and not de(hy, 'pror'),
       f'TECD ({len(e6)} artefactos) solo existe cuando se pide y es idéntica en el build completo y en el selectivo; no aparece en los demás builds selectivos ni arrastra PROR')
    ok(set(de(hf, 'desd')) == e7 and len(e7) >= 8 and de(hf, 'desd') == de(hz, 'desd') and not any(de(h, 'desd') for h in (hs, ha, hd, hp, hq, hy)) and not de(hz, 'dsdo') and not de(hz, 'tecd'),
       f'DESD ({len(e7)} artefactos) solo existe cuando se pide y es idéntica en el build completo y en el selectivo; no se confunde con DSDO ni arrastra TECD')
    otros = {k for k in set(hf) | set(hs) if k not in de(hf, 'tei2') and k not in de(hf, 'tei1') and k not in de(hf, 'dsdo') and k not in de(hf, 'dasp') and k not in de(hf, 'pror') and k not in de(hf, 'tecd') and k not in de(hf, 'desd') and k not in de(hs, 'tei2')}
    dif = {k for k in otros if hf.get(k) != hs.get(k)}
    ok(dif <= COMPARTIDOS and {'dist/index.html', 'dist/sw.js'} <= dif and 'dist/manifest.webmanifest' not in dif,
       f'al añadir TI I, Desarrollo Digital, DASP, PROR, TECD y DESD solo cambian artefactos compartidos identificados (el manifiesto no cambia: no añaden accesos directos): {sorted(dif)}')
    ok(not [k for k in otros if k not in COMPARTIDOS and hf.get(k) != hs.get(k)], 'iconos, fuentes y librerías comunes idénticos con y sin TI I, Desarrollo Digital, DASP, PROR, TECD y DESD')
    mf, ms, ma = (cargar(os.path.join(T, n, 'dist/manifest.webmanifest')) for n in ('completo', 'solo2', 'ambas'))
    ok(mf.get('shortcuts') and mf['shortcuts'] == ms['shortcuts'] == ma['shortcuts'] and not any('/tei1/' in x['url'] or '/dsdo/' in x['url'] or '/dasp/' in x['url'] or '/pror/' in x['url'] or '/tecd/' in x['url'] or '/desd/' in x['url'] for x in mf['shortcuts']),
       f'accesos directos de la PWA: los de TI II sin cambios ({len(mf.get("shortcuts", []))}) y ni TI I, ni Desarrollo Digital, ni DASP, ni PROR, ni TECD ni DESD aportan ninguno (decisión pendiente)')
    ok({k: v for k, v in mf.items() if k != 'shortcuts'} == {k: v for k, v in ms.items() if k != 'shortcuts'}, 'el resto del manifiesto es idéntico con y sin TI I, Desarrollo Digital, DASP, PROR, TECD y DESD')
    if habia_catalogo:
        # con el catálogo presente: cambiar su contenido curricular no cambia ningún artefacto de TI I ni de TI II
        c = json.load(open(cat, encoding='utf-8'))
        for el in c['elementos']:
            if el['tipo'] in ('competencia', 'criterio'): el['texto'] = 'TEXTO ALTERADO POR LA PRUEBA ' + el['texto']
        json.dump(c, open(cat, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        rc_ = build(R, *salida('catalogo_alterado')); hc = huellas(os.path.join(T, 'catalogo_alterado'))
        f2ti1 = lambda h: {k: v for k, v in de(h, 'tei1').items() if (k.startswith('dist/tei1/profesorado/') and '/avisos/' not in k) or k == 'dist/descargas/TEI1_plantilla_evaluacion_criterios.xlsx'}
        labti1 = lambda h: {k: v for k, v in de(h, 'tei1').items() if k not in f2ti1(h)}
        ok(rc_.returncode == 0 and labti1(hc) == labti1(hf) and de(hc, 'tei2') == de(hf, 'tei2'),
           f'los laboratorios de TI I no consumen el catálogo curricular F2: alterar ti1.json no cambia sus {len(labti1(hf))} artefactos ni los de TI II')
        cambian_ti1 = {k for k in f2ti1(hf) if f2ti1(hc).get(k) != f2ti1(hf)[k]}
        ok(len(f2ti1(hf)) == 4 and cambian_ti1 == set(f2ti1(hf)),
           f'solo cambian las 4 páginas y descargas F2 de TI I, que sí leen el catálogo ({sorted(cambian_ti1)})')
        shutil.copy(os.path.join(D, 'src/curriculo/clm-d83-2022/ti1.json'), cat)
    else:
        ok(rf.returncode == 0 and set(de(hf, 'tei1')) == e1, 'TI I se compila completa sin el catálogo curricular de F2 (clm-d83-2022/ti1.json no está en esta rama)')
    f2_ti1 = {k for k in de(hf, 'tei1') if (k.startswith('dist/tei1/profesorado/') and '/avisos/' not in k) or k == 'dist/descargas/TEI1_plantilla_evaluacion_criterios.xlsx'}
    ok(len(f2_ti1) == 4 and 'dist/tei1/profesorado/index.html' in f2_ti1
       and 'dist/tei1/profesorado/calculadora/index.html' in f2_ti1
       and 'dist/tei1/profesorado/evaluaciones/index.html' in f2_ti1,
       f'TI I genera sus 3 páginas y plantilla F2, además de la de avisos (que no lee el catálogo), sin vistas adicionales {sorted(f2_ti1)}')
    catd = os.path.join(R, 'src/curriculo/clm-d83-2022/dsdo.json')
    if ok(os.path.exists(catd), 'existe el catálogo curricular de Desarrollo Digital (F2) para comprobar que los laboratorios no lo consumen'):
        c = json.load(open(catd, encoding='utf-8'))
        for el in c['elementos']:   # competencias y criterios: el catálogo sigue siendo válido (los títulos de bloque deben coincidir con su resumen)
            if el['tipo'] in ('competencia', 'criterio'): el['texto'] = 'TEXTO ALTERADO POR LA PRUEBA ' + el['texto']
        json.dump(c, open(catd, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        rcd = build(R, '--subjects', 'dsdo', *salida('catalogo_dsdo_alterado')); hcd = huellas(os.path.join(T, 'catalogo_dsdo_alterado'))
        f2d = lambda h: {k: v for k, v in de(h, 'dsdo').items() if (k.startswith('dist/dsdo/profesorado/') and '/avisos/' not in k) or k == 'dist/descargas/DSDO_plantilla_evaluacion_criterios.xlsx'}
        labd = lambda h: {k: v for k, v in de(h, 'dsdo').items() if k not in f2d(h)}
        ok(rcd.returncode == 0 and labd(hcd) == labd(hf) and len(labd(hf)) >= 6 * 4 + 1,   # el catálogo alterado sigue siendo válido: el build termina
           f'los laboratorios de Desarrollo Digital no consumen su catálogo curricular de F2: alterar dsdo.json no cambia ninguno de sus {len(labd(hf))} artefactos')
        cambian = {k for k in f2d(hf) if f2d(hcd).get(k) != f2d(hf)[k]}
        ok(len(f2d(hf)) == 4 and cambian == set(f2d(hf)), f'solo cambian las 4 páginas y descargas F2 de Desarrollo Digital, que sí leen el catálogo ({sorted(cambian)})')
        shutil.copy(os.path.join(D, 'src/curriculo/clm-d83-2022/dsdo.json'), catd)
    catp = os.path.join(R, 'src/curriculo/clm-rd659-2023/dasp.json')
    if ok(os.path.exists(catp), 'existe el catálogo curricular de DASP para comprobar que los laboratorios no lo consumen'):
        c = json.load(open(catp, encoding='utf-8'))
        for el in c['elementos']:   # resultados de aprendizaje y criterios: se alteran los textos, no la estructura
            if el['tipo'] in ('resultado-aprendizaje', 'criterio'): el['texto'] = 'TEXTO ALTERADO POR LA PRUEBA ' + el['texto']
        json.dump(c, open(catp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        rcp = build(R, '--subjects', 'dasp', *salida('catalogo_dasp_alterado')); hcp = huellas(os.path.join(T, 'catalogo_dasp_alterado'))
        f2p = lambda h: {k: v for k, v in de(h, 'dasp').items() if k.startswith('dist/dasp/profesorado/') and '/avisos/' not in k}
        labp = lambda h: {k: v for k, v in de(h, 'dasp').items() if k not in f2p(h)}
        cambian = {k for k in f2p(hf) if f2p(hcp).get(k) != f2p(hf)[k]}
        ok(len(f2p(hf)) == 3 and cambian == {'dist/dasp/profesorado/index.html', 'dist/dasp/profesorado/evaluaciones/index.html'},
           f'de las 3 páginas F2 de DASP cambian el mapa y Mis evaluaciones, que leen los textos del catálogo; la calculadora bloqueada no los lleva ({sorted(cambian)})')
        ok(rcp.returncode == 0 and len(labp(hf)) >= 6 * 4 + 1 and labp(hcp) == labp(hf),
           f'los laboratorios de DASP no consumen su catálogo curricular: alterar dasp.json no cambia ninguno de sus {len(labp(hf))} artefactos {rcp.stderr[-200:] if rcp.returncode else ""}')
        shutil.copy(os.path.join(D, 'src/curriculo/clm-rd659-2023/dasp.json'), catp)   # se restaura el archivo en la copia temporal
        ok(leer(catp) == leer(os.path.join(D, 'src/curriculo/clm-rd659-2023/dasp.json')), 'el catálogo de DASP queda restaurado en la copia temporal')
    catr = os.path.join(R, 'src/curriculo/clm-d82-2022/pror.json')
    if ok(os.path.exists(catr), 'existe el catálogo curricular de PROR para comprobar que los laboratorios no lo consumen'):
        c = json.load(open(catr, encoding='utf-8'))
        for el in c['elementos']:   # competencias y criterios: se alteran los textos, no la estructura
            if el['tipo'] in ('competencia', 'criterio'): el['texto'] = 'TEXTO ALTERADO POR LA PRUEBA ' + el['texto']
        json.dump(c, open(catr, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        rcr = build(R, '--subjects', 'pror', *salida('catalogo_pror_alterado')); hcr = huellas(os.path.join(T, 'catalogo_pror_alterado'))
        f2r = lambda h: {k: v for k, v in de(h, 'pror').items() if (k.startswith('dist/pror/profesorado/') and '/avisos/' not in k) or k == 'dist/descargas/PROR_plantilla_evaluacion_criterios.xlsx'}
        labr = lambda h: {k: v for k, v in de(h, 'pror').items() if k not in f2r(h)}
        cambian = {k for k in f2r(hf) if f2r(hcr).get(k) != f2r(hf)[k]}
        ok(len(f2r(hf)) == 4 and cambian == set(f2r(hf)), f'solo cambian las 4 páginas y descargas F2 de PROR, que sí leen el catálogo ({sorted(cambian)})')
        ok(rcr.returncode == 0 and len(labr(hf)) >= 6 * 4 + 1 and labr(hcr) == labr(hf),
           f'los laboratorios de PROR no consumen su catálogo curricular: alterar pror.json no cambia ninguno de sus {len(labr(hf))} artefactos de dist/pror, descargas y out/ {rcr.stderr[-200:] if rcr.returncode else ""}')
        shutil.copy(os.path.join(D, 'src/curriculo/clm-d82-2022/pror.json'), catr)   # se restaura el archivo en la copia temporal
        ok(leer(catr) == leer(os.path.join(D, 'src/curriculo/clm-d82-2022/pror.json')), 'el catálogo de PROR queda restaurado en la copia temporal')
    catt = os.path.join(R, 'src/curriculo/clm-d82-2022/tecd.json')
    if ok(os.path.exists(catt), 'existe el catálogo curricular de TECD para comprobar que su laboratorio no lo consume'):
        c = json.load(open(catt, encoding='utf-8'))
        for el in c['elementos']:   # competencias y criterios: se alteran los textos, no la estructura
            if el['tipo'] in ('competencia', 'criterio'): el['texto'] = 'TEXTO ALTERADO POR LA PRUEBA ' + el['texto']
        json.dump(c, open(catt, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        rct = build(R, '--subjects', 'tecd', *salida('catalogo_tecd_alterado')); hct = huellas(os.path.join(T, 'catalogo_tecd_alterado'))
        f2t = lambda h: {k: v for k, v in de(h, 'tecd').items() if (k.startswith('dist/tecd/profesorado/') and '/avisos/' not in k) or k == 'dist/descargas/TECD_plantilla_evaluacion_criterios.xlsx'}
        labt = lambda h: {k: v for k, v in de(h, 'tecd').items() if k not in f2t(h)}
        cambian = {k for k in f2t(hf) if f2t(hct).get(k) != f2t(hf)[k]}
        ok(len(f2t(hf)) == 4 and cambian == set(f2t(hf)), f'solo cambian las 4 páginas y descargas F2 de TECD, que sí leen el catálogo ({sorted(cambian)})')
        ok(rct.returncode == 0 and len(labt(hf)) >= 8 * 4 + 1 and labt(hct) == labt(hf),
           f'los laboratorios de TECD no consumen su catálogo curricular: alterar tecd.json no cambia ninguno de sus {len(labt(hf))} artefactos de dist/tecd, descargas y out/ {rct.stderr[-200:] if rct.returncode else ""}')
        shutil.copy(os.path.join(D, 'src/curriculo/clm-d82-2022/tecd.json'), catt)   # se restaura el archivo en la copia temporal
        ok(leer(catt) == leer(os.path.join(D, 'src/curriculo/clm-d82-2022/tecd.json')), 'el catálogo de TECD queda restaurado en la copia temporal')
    catz = os.path.join(R, 'src/curriculo/clm-d82-2022/desd.json')
    if ok(os.path.exists(catz), 'existe el catálogo curricular de DESD para comprobar que su laboratorio no lo consume'):
        c = json.load(open(catz, encoding='utf-8'))
        for el in c['elementos']:
            if el['tipo'] in ('competencia', 'criterio'): el['texto'] = 'TEXTO ALTERADO POR LA PRUEBA ' + el['texto']
        json.dump(c, open(catz, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        rcz = build(R, '--subjects', 'desd', *salida('catalogo_desd_alterado')); hcz = huellas(os.path.join(T, 'catalogo_desd_alterado'))
        f2z = lambda h: {k: v for k, v in de(h, 'desd').items() if (k.startswith('dist/desd/profesorado/') and '/avisos/' not in k) or k == 'dist/descargas/DESD_plantilla_evaluacion_criterios.xlsx'}
        labz = lambda h: {k: v for k, v in de(h, 'desd').items() if k not in f2z(h)}
        cambian = {k for k in f2z(hf) if f2z(hcz).get(k) != f2z(hf)[k]}
        ok(len(f2z(hf)) == 4 and cambian == set(f2z(hf)), f'solo cambian las 4 páginas y descargas F2 de DESD, que sí leen el catálogo ({sorted(cambian)})')
        ok(rcz.returncode == 0 and len(labz(hf)) >= 5 * 4 + 1 and labz(hcz) == labz(hf),
           f'los laboratorios de DESD no consumen su catálogo curricular: alterar desd.json no cambia ninguno de sus {len(labz(hf))} artefactos {rcz.stderr[-200:] if rcz.returncode else ""}')
        shutil.copy(os.path.join(D, 'src/curriculo/clm-d82-2022/desd.json'), catz)   # se restaura el archivo en la copia temporal
    ok(not os.path.exists(os.path.join(T, 'completo/dist/descargas/DASP_plantilla_evaluacion_criterios.xlsx')), 'DASP no publica plantilla .xlsx: el cálculo de FP sigue bloqueado (EV-D2)')
    for sid in ('pror', 'tecd', 'desd', 'dasp'):
        ok(sorted(os.listdir(os.path.join(T, f'completo/dist/{sid}/profesorado'))) == ['avisos', 'calculadora', 'evaluaciones', 'index.html'], f'{sid.upper()} genera su F2 (mapa curricular, calculadora, Mis evaluaciones y avisos) sin vista PAU')
    ok(os.path.exists(os.path.join(T, 'completo/dist/dsdo/profesorado/index.html')) and not os.path.exists(os.path.join(T, 'completo/dist/dsdo/profesorado/pau')),
       'Desarrollo Digital genera su F2 (mapa curricular, calculadora y Mis evaluaciones) sin vista PAU')
    # marca de validación
    bv = lambda n: os.path.join(T, n, 'dist', 'BUILD_VALIDACION.json')
    ok(not os.path.exists(bv('completo')), 'el build completo no lleva marca de validación')
    m_s = cargar(bv('solo2'))
    ok(m_s.get('publicable') is False and m_s.get('asignaturas') == ['tei2'] and m_s.get('tolerante') is False,
       'el build selectivo queda marcado como no publicable, con sus asignaturas')
    zp = os.path.join(T, 'solo2/out/Plataforma_Laboratorios_PWA.zip')
    ok(os.path.exists(zp) and 'BUILD_VALIDACION.json' in zipfile.ZipFile(zp).namelist(), 'la marca de validación viaja también dentro del zip de la PWA selectiva')

    # ---------------------------------------------------------------- B. claves de almacenamiento (estático)
    print('— B. Claves de almacenamiento')
    dist = os.path.join(T, 'completo', 'dist'); malos = []
    paginas = [os.path.join(dp, f) for dp, _, fs in os.walk(dist) for f in fs if f == 'index.html']
    claves_ok = {'tei1': 'tei1.,plat.', 'tei2': 'tei2.,plat.,mt_', 'dsdo': 'dsdo.,plat.', 'dasp': 'dasp.,plat.', 'pror': 'pror.,plat.', 'tecd': 'tecd.,plat.', 'desd': 'desd.,plat.'}
    revisadas = 0
    for p in paginas:
        rel = os.path.relpath(p, dist).replace(os.sep, '/'); sid = rel.split('/')[0]; h = leer(p)
        if sid not in claves_ok: continue
        # las páginas F2 (profesorado, calculadora y Mis evaluaciones) no tienen panel de «Tu progreso»; Mis evaluaciones solo escribe educapp.f2.motor.* y la de avisos, educapp.f2.avisos.<sid> (lo prueban test_avisos_web, test_profesorado, test_calculadora y test_evaluaciones)
        if sid in claves_ok and rel not in (f'{sid}/profesorado/index.html', f'{sid}/profesorado/calculadora/index.html', f'{sid}/profesorado/evaluaciones/index.html', f'{sid}/profesorado/avisos/index.html'):
            revisadas += 1
            dk = re.findall(r'id="setPanel"[^>]*data-keys="([^"]*)"', h)
            if dk != [claves_ok[sid]]: malos.append((rel, dk))
            for cfg in re.findall(r'window\.PLAT=\{cfg:(\{.*?\})\};', h):
                if json.loads(cfg).get('subject') != sid: malos.append((rel, 'subject', cfg[:80]))
    for sid, fn in (('tei1', 'TEI1_corriente-continua_un_archivo.html'), ('tei2', 'TEI2_alterna_un_archivo.html'), ('dsdo', 'DSDO_redes_un_archivo.html'), ('dasp', 'DASP_digitalizacion_un_archivo.html'), ('pror', 'PROR_electronica_un_archivo.html'), ('tecd', 'TECD_electricidad_un_archivo.html'), ('desd', 'DESD_aula-virtual_un_archivo.html')):
        dk = re.findall(r'id="setPanel"[^>]*data-keys="([^"]*)"', leer(os.path.join(T, 'completo', 'out', fn)))
        revisadas += 1
        if dk != [claves_ok[sid]]: malos.append((fn, dk))
    ok(not malos and revisadas >= 16, f'{revisadas} páginas: cada una guarda en su asignatura (PLAT.cfg.subject) y su copia del progreso solo abarca sus prefijos {malos[:3]}')
    raiz = re.findall(r'id="setPanel"[^>]*data-keys="([^"]*)"', leer(os.path.join(dist, 'index.html')))
    ok(raiz == ['tei2.,tei1.,dsdo.,dasp.,pror.,tecd.,desd.,plat.,mt_'], f'el portal raíz gestiona las claves de todas las asignaturas {raiz}')

    # ---------------------------------------------------------------- B. claves de almacenamiento (navegador)
    from playwright.sync_api import sync_playwright
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=dist)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    URL = f'http://127.0.0.1:{srv.server_address[1]}/'
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = br.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(URL + 'tei2/alterna/'); pg.wait_for_timeout(500)
        semilla = {'tei2.alterna.best': '{"teoria":8}', 'tei2.alterna.theory': '{"onda":true}', 'tei2.pau.2025-26.hist': '[1]', 'mt_best': '{"motor":5}', 'mt_theory': '{"a":true}'}
        pg.evaluate('s=>Object.entries(s).forEach(([k,v])=>localStorage.setItem(k,v))', semilla)
        ajenas = lambda: pg.evaluate("()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k.startsWith('tei1.')&&!k.startsWith('plat.'))o[k]=localStorage.getItem(k)}return o}")
        antes = ajenas()
        pg.goto(URL + 'tei1/corriente-continua/'); pg.wait_for_timeout(700)
        ok(pg.evaluate("()=>PLAT.store.get('best','SIN-DATOS')") == 'SIN-DATOS' and pg.evaluate("()=>localStorage.getItem('tei1.corriente-continua.best')") is None,
           'TI I no hereda las claves antiguas mt_* de TI II (lab.json → legacy vacío)')
        pg.evaluate("()=>{PLAT.store.set('best',{teoria:9});PLAT.store.set('theory',{ohm:true})}")
        for t in ('ohm', 'asoc', 'calculos', 'teoria', 'retos', 'inicio'):
            pg.evaluate(f"document.querySelector('nav button[data-tab=\"{t}\"]').click()"); pg.wait_for_timeout(60)
        ok(pg.evaluate("()=>localStorage.getItem('tei1.corriente-continua.best')") == '{"teoria":9}', 'TI I guarda su progreso con el prefijo tei1.corriente-continua.')
        col = pg.evaluate('()=>Object.keys(__backup.collect().keys)')
        ok(col and all(k.startswith(('tei1.', 'plat.')) for k in col) and 'tei1.corriente-continua.best' in col,
           f'la copia del progreso hecha en TI I solo contiene claves de TI I y de apariencia ({len(col)} claves)')
        n = pg.evaluate("""()=>__backup.restore({app:'labs-tecnologia-clm',v:1,keys:{'tei2.alterna.best':'{"teoria":1,"otra":2}','mt_best':'{"x":1}',
            'tei2.nueva.best':'{"a":1}','tei1.corriente-continua.theory':'{"potencia":true}'}})""")
        ok(n == 1, f'restaurar desde TI I una copia con claves de TI II solo escribe la de TI I ({n} escrita)')
        ok(ajenas() == antes, 'tras una sesión en TI I (guardar, navegar y restaurar) ninguna clave de TI II ni mt_* ha cambiado ni aparecido')
        pg.goto(URL + 'tei2/alterna/'); pg.wait_for_timeout(500)
        col2 = pg.evaluate('()=>Object.keys(__backup.collect().keys)')
        ok(col2 and not any(k.startswith('tei1.') for k in col2) and 'tei2.alterna.best' in col2, 'la copia del progreso hecha en TI II no contiene claves de TI I')
        antes1 = pg.evaluate("()=>localStorage.getItem('tei1.corriente-continua.best')")
        n2 = pg.evaluate("""()=>__backup.restore({app:'labs-tecnologia-clm',v:1,keys:{'tei1.corriente-continua.best':'{"teoria":0}','tei2.alterna.best':'{"teoria":7}'}})""")
        ok(n2 == 1 and pg.evaluate("()=>localStorage.getItem('tei1.corriente-continua.best')") == antes1, 'restaurar desde TI II no escribe claves de TI I')
        # Desarrollo Digital: guarda con su prefijo, su copia no lleva claves de TI I ni de TI II y restaurar allí no las escribe
        antes_d = pg.evaluate("()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);o[k]=localStorage.getItem(k)}return o}")
        pg.goto(URL + 'dsdo/redes/'); pg.wait_for_timeout(700)
        ok(pg.evaluate("()=>PLAT.store.get('best','SIN-DATOS')") == 'SIN-DATOS', 'Desarrollo Digital no hereda progreso de TI I ni de TI II')
        pg.evaluate("()=>PLAT.store.set('best',{teoria:6})")
        ok(pg.evaluate("()=>localStorage.getItem('dsdo.redes.best')") == '{"teoria":6}', 'Desarrollo Digital guarda su progreso con el prefijo dsdo.redes.')
        cold = pg.evaluate('()=>Object.keys(__backup.collect().keys)')
        ok(cold and all(k.startswith(('dsdo.', 'plat.')) for k in cold), f'la copia del progreso hecha en Desarrollo Digital solo contiene sus claves y las de apariencia ({len(cold)})')
        nd = pg.evaluate("""()=>__backup.restore({app:'labs-tecnologia-clm',v:1,keys:{'tei1.corriente-continua.best':'{"teoria":1}','tei2.alterna.best':'{"teoria":2}','mt_best':'{"y":1}','dsdo.redes.theory':'{"ip":true}'}})""")
        despues_d = pg.evaluate("()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k.startsWith('dsdo.')&&!k.startsWith('plat.'))o[k]=localStorage.getItem(k)}return o}")
        ok(nd == 1 and despues_d == {k: v for k, v in antes_d.items() if not k.startswith(('dsdo.', 'plat.'))}, f'restaurar desde Desarrollo Digital solo escribe sus claves; ninguna de TI I, TI II ni mt_* cambia ({nd} escrita)')
        ok(not errs, f'sin errores de página en la prueba de almacenamiento {errs[:2]}')
        br.close()
    srv.shutdown()

    # ---------------------------------------------------------------- A. fallo de compilación de un laboratorio
    print('— A. Laboratorio que no compila')
    previo = huellas(os.path.join(T, 'completo'))
    romper(R, 'src/tei1/corriente-continua/theory.js')
    r1 = build(R, *salida('completo'))
    ok(r1.returncode == 1 and 'tei1/corriente-continua' in r1.stderr, 'sin --tolerante, el build falla y nombra el laboratorio')
    ok(huellas(os.path.join(T, 'completo')) == previo, 'la distribución anterior queda intacta: el build fallido no escribe nada a medias')
    ok(not [x for x in os.listdir(os.path.join(T, 'completo')) if x.endswith('.construyendo')], 'no quedan carpetas temporales del build fallido')
    r2 = build(R, *salida('completo'), env={'BUILD_TOLERANTE': '1'})
    ok(r2.returncode == 1, 'una variable de entorno no activa el modo tolerante')
    rt = build(R, '--tolerante', *salida('tolerante'))
    ok(rt.returncode == 0 and 'tei1/corriente-continua' in rt.stderr, f'con --tolerante termina, avisa y nombra el laboratorio {rt.stderr[-200:] if rt.returncode else ""}')
    ht = huellas(os.path.join(T, 'tolerante'))
    ok(de(ht, 'tei2') and de(ht, 'tei2') == de(hf, 'tei2'), f'con un laboratorio de TI I roto, los {len(de(ht, "tei2"))} artefactos de TI II siguen idénticos')
    ok(not [k for k in ht if 'corriente-continua' in k], 'del laboratorio roto no se publica nada: ni página, ni archivo único, ni SCORM')
    pt = os.path.join(T, 'tolerante/dist/tei1/index.html')
    ok(os.path.exists(pt) and 'no disponible' in leer(pt).lower(), 'el portal de TI I lo marca como no disponible')
    mv = cargar(os.path.join(T, 'tolerante/dist/BUILD_VALIDACION.json'))
    ok(mv.get('publicable') is False and mv.get('tolerante') is True and [x['laboratorio'] for x in mv.get('laboratoriosConError', [])] == ['tei1/corriente-continua'],
       'la distribución tolerante queda marcada como no publicable y enumera el laboratorio con error')
    shutil.copy(os.path.join(D, 'src/tei1/corriente-continua/theory.js'), os.path.join(R, 'src/tei1/corriente-continua/theory.js'))

    # un segundo laboratorio en la misma asignatura: romper uno no cambia los artefactos del otro
    R2 = copia('dos_labs')
    shutil.copytree(os.path.join(R2, 'src/tei1/corriente-continua'), os.path.join(R2, 'src/tei1/cc-copia'))
    lj = os.path.join(R2, 'src/tei1/cc-copia/lab.json'); m = json.load(open(lj, encoding='utf-8')); m['id'] = 'cc-copia'
    json.dump(m, open(lj, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    aj = os.path.join(R2, 'src/tei1/asignatura.json'); s = json.load(open(aj, encoding='utf-8')); s['labs'].insert(1, {'id': 'cc-copia', 'block': 'D'})
    json.dump(s, open(aj, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    # F2 exige correspondencia y SCORM por cada laboratorio: duplicamos las entradas
    # de corriente continua para que el laboratorio sintético mantenga un fixture válido.
    cp = os.path.join(R2, 'src/tei1/f2/correspondencias.json')
    if os.path.exists(cp):
        data = json.load(open(cp, encoding='utf-8'))
        original = next(x for x in data['correspondencias'] if x['actividad'] == 'lab:corriente-continua')
        duplicate = dict(original); duplicate['id'] = 'corr-test-cc-copia'; duplicate['actividad'] = 'lab:cc-copia'
        data['correspondencias'].append(duplicate)
        scorm = next(x for x in data['scorm'] if x['actividad'] == 'scorm:corriente-continua')
        duplicate_scorm = dict(scorm); duplicate_scorm['actividad'] = 'scorm:cc-copia'
        data['scorm'].append(duplicate_scorm)
        json.dump(data, open(cp, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    rl = build(R2, '--subjects', 'tei1', *salida('dos_ok')); romper(R2, 'src/tei1/cc-copia/theory.js')
    rb = build(R2, '--subjects', 'tei1', '--tolerante', *salida('dos_roto'))
    h_ok, h_ro = huellas(os.path.join(T, 'dos_ok')), huellas(os.path.join(T, 'dos_roto'))
    cc = lambda h: {k: v for k, v in h.items() if 'corriente-continua' in k}
    ok(rl.returncode == 0 and rb.returncode == 0 and len(cc(h_ok)) == 5 and cc(h_ok) == cc(h_ro) and not [k for k in h_ro if 'cc-copia' in k],
       f'romper cc-copia no cambia ninguno de los {len(cc(h_ok))} artefactos de corriente-continua de la misma asignatura y no publica cc-copia')
    si = subprocess.run(['node', os.path.join(R2, 'tools/search_index.js'), os.path.join(R2, 'src/tei1')], capture_output=True, text=True)
    docs = {d['l'] for d in json.loads(si.stdout or '{}').get('docs', [])} if si.returncode == 0 else set()
    ok(si.returncode == 0 and re.search(r'^SEARCH_INDEX_ERROR\tcc-copia\t', si.stderr, re.M) and docs == {l for l in os.listdir(os.path.join(R2, 'src/tei1')) if l != 'cc-copia' and os.path.exists(os.path.join(R2, 'src/tei1', l, 'lab.json'))},
       'el buscador indexa los laboratorios sanos y declara el roto (SEARCH_INDEX_ERROR) en vez de omitirlo en silencio')

    # recursos declarados = recursos existentes = recursos incrustados
    CONV = {'lab.json', 'panels.html', 'lab.css', 'consulta.json', 'banco.js', 'figs.js', 'theory.js', 'print.js', 'quiz_bank.js', 'quiz.js', 'help.js'}
    malos, n_labs = [], 0
    for sid in ('tei1', 'tei2', 'dsdo', 'dasp', 'pror', 'tecd', 'desd'):
        for item in json.load(open(os.path.join(D, 'src', sid, 'asignatura.json'), encoding='utf-8'))['labs']:
            ldir = os.path.join(D, 'src', sid, item['id'])
            if not os.path.exists(os.path.join(ldir, 'lab.json')): continue
            n_labs += 1; m = json.load(open(os.path.join(ldir, 'lab.json'), encoding='utf-8')); fs = set(os.listdir(ldir))
            if fs - (CONV | set(m['scripts'])): malos.append((sid, item['id'], 'no declarados', sorted(fs - (CONV | set(m['scripts'])))))
            if set(m['scripts']) - fs: malos.append((sid, item['id'], 'declarados y ausentes', sorted(set(m['scripts']) - fs)))
            if set(m.get('libs', [])) - set(m['scripts']): malos.append((sid, item['id'], 'libs fuera de scripts', m['libs']))
            page = leer(os.path.join(dist, sid, item['id'], 'index.html'))
            for f in sorted((set(m['scripts']) | CONV) & fs):
                if f.endswith(('.js', '.css')) and leer(os.path.join(ldir, f)).rstrip('\n') not in page: malos.append((sid, item['id'], 'no incrustado', f))
    ok(not malos and n_labs >= 12, f'{n_labs} laboratorios: lo declarado en lab.json existe, se usa y se incrusta; nada sin declarar {malos[:3]}')

    # ---------------------------------------------------------------- B. configuración de asignatura dañada
    print('— B. Asignatura mal configurada')
    R3 = copia('config')
    rok = build(R3, *salida('config_salida')); previo = huellas(os.path.join(T, 'config_salida'))
    aj = os.path.join(R3, 'src/tei1/asignatura.json'); bueno = leer(aj)
    casos = [('JSON no válido', bueno[:-20]), ('id distinto de la carpeta', bueno.replace('"id": "tei1"', '"id": "tei9"', 1)),
             ('laboratorio repetido', bueno.replace('"id": "mecanismos"', '"id": "corriente-continua"', 1)), ('sin labs', re.sub(r'"labs":\s*\[', '"labsX": [', bueno, count=1))]
    for nombre, texto in casos:
        open(aj, 'w', encoding='utf-8').write(texto)
        r = build(R3, *salida('config_salida'))
        ok(rok.returncode == 0 and len(previo) > 60 and r.returncode == 2 and 'tei1:' in r.stderr and 'no se ha escrito nada' in r.stderr and huellas(os.path.join(T, 'config_salida')) == previo,
           f'asignatura.json con {nombre}: diagnóstico con el nombre de la asignatura, sin escribir nada {r.stderr.strip()[-160:] if r.returncode != 2 else ""}')
    open(aj, 'w', encoding='utf-8').write(bueno[:-20])
    r = build(R3, '--subjects', 'tei2', *salida('config_tei2'))
    ok(r.returncode == 0 and de(huellas(os.path.join(T, 'config_tei2')), 'tei2') == de(hf, 'tei2'),
       'con TI I mal configurada, TI II se sigue generando sola e idéntica')

    # ---------------------------------------------------------------- B. builds selectivos y publicación
    print('— B. Builds selectivos y publicación')
    R4 = copia('publicacion')
    r = build(R4); pub = huellas(R4)
    ok(r.returncode == 0 and not os.path.exists(os.path.join(R4, 'dist', 'BUILD_VALIDACION.json')) and set(de(pub, 'tei2')) == e2 and set(de(pub, 'tei1')) == e1,
       'sin opciones: distribución completa y publicable en dist/ y out/')
    intentos = [('--subjects', 'tei2'), ('--tolerante',), ('--subjects', 'tei2', '--dist', os.path.join(R4, 'dist'), '--out', os.path.join(T, 'x', 'out')),
                ('--tolerante', '--dist', os.path.join(T, 'x', 'dist'), '--out', os.path.join(R4, 'out')), ('--subjects', 'tei9', *salida('x')),
                ('--subjects', 'tei2,tei2', *salida('x')), ('--subjects', '', *salida('x')), ('--dist', os.path.join(T, 'x', 'mismo'), '--out', os.path.join(T, 'x', 'mismo'))]
    rechazos = [(a, build(R4, *a)) for a in intentos]
    ok(all(r.returncode != 0 for _, r in rechazos), f'se rechazan los builds selectivos/tolerantes sobre dist/ u out/ y las opciones no válidas {[a for a, r in rechazos if r.returncode == 0]}')
    ok(huellas(R4) == pub, 'ningún intento rechazado modifica la distribución publicable')
    wf, ta = leer(os.path.join(D, '.github/workflows/pages.yml')), leer(os.path.join(D, 'tools/test_all.sh'))
    builds = re.findall(r'^\s*python3 build\.py[^\n]*', ta, re.M)
    # CI-OPT-01 fase 3 (13-12-2026): la suite la ejecutan los grupos paralelos (ejecutar_grupo.py, mismo build completo) y el
    # trabajo build genera dist/ para Pages. El contrato sigue siendo el mismo: lo publicado sale del build completo sin opciones
    # y solo se publica si la suite global (la puerta de todos los grupos) ha pasado.
    wf_builds = re.findall(r'python3 build\.py[^\n]*', wf)
    ok(builds == ['python3 build.py || exit 1'] and wf_builds == ['python3 build.py']
       and re.search(r'upload-pages-artifact@[^\n]*\n\s*with: \{ path: dist \}', wf)
       and re.search(r'^  deploy:[\s\S]*?needs: \[[^\]]*\bpuerta\b[^\]]*\]', wf, re.M),
       'el CI publica dist/ del build completo sin opciones y solo tras la puerta de la suite global; test_all.sh solo usa ese build')

    # ---------------------------------------------------------------- E. errores que solo aparecen en el navegador
    print('— E. Errores de ejecución en el navegador')
    R5 = copia('ejecucion')
    romper(R5, 'src/tei1/corriente-continua/sims_ohm.js', "\nthrow new Error('fallo-en-ejecucion');\n")
    re_ = build(R5, '--subjects', 'tei1', *salida('ejecucion_salida'))
    ok(re_.returncode == 0, f'límite conocido: un error que solo se produce al ejecutar el laboratorio no lo detecta el build {re_.stderr[-300:] if re_.returncode else ""}')
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file://' + os.path.join(T, 'ejecucion_salida', 'out', 'TEI1_corriente-continua_un_archivo.html')); pg.wait_for_timeout(600)
        ok(any('fallo-en-ejecucion' in e for e in errs), 'la carga en el navegador sí lo detecta (por eso test_tei1_cc y las pruebas de cada laboratorio son obligatorias antes de publicar)')
        br.close()
finally:
    shutil.rmtree(T, ignore_errors=True)
print(f'\n{time.time() - t0:.0f} s')
print('Todo correcto: aislamiento' if not fails else 'FALLOS:\n - ' + '\n - '.join(fails))
sys.exit(1 if fails else 0)
