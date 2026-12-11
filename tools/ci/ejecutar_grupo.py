#!/usr/bin/env python3
"""CI-OPT-01 · fase 3, paso 1: grupos de pruebas, cobertura y duraciones.

Diseño: docs/engineering/CI-OPT-01_FASE3_PARALELIZACION.md. En el paso 1 la CI sigue ejecutando tools/test_all.sh completo;
este script solo (a) declara y comprueba los grupos, (b) informa de las duraciones medidas y (c) deja listo el ejecutor por grupo
que usará el paso 2, con las mismas reglas que test_all.sh (prueba obligatoria ausente = FALLO; OMITIDA nunca es PASS).

Usos:
  ejecutar_grupo.py --cobertura                         comprueba que la unión de grupos_ci = pruebas de test_all.sh
  ejecutar_grupo.py --listar GRUPO                      pruebas del grupo, en orden
  ejecutar_grupo.py --ejecutar GRUPO [--dry-run]        build + claves PAU + pruebas del grupo (paso 2; aún no lo usa la CI)
  ejecutar_grupo.py --duraciones LOG_TS [--summary F] [--output J]
                                                        duraciones por prueba y por grupo a partir del registro con marca de
                                                        tiempo de la suite global (informativo; nunca hace fallar la CI)
"""
import argparse, json, re, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(HERE))
from seleccionar_pruebas import DEFAULT_MAP, load_map, suite_tests_from_script  # noqa: E402

TEST_ALL = ROOT / 'tools' / 'test_all.sh'
PRERREQUISITOS = (['python3', 'build.py'], ['python3', 'tools/gen_claves_pau.py'])
NODE = {'test_pau_store', 'test_pau_v2'}   # pruebas .mjs que test_all.sh lanza con node
# Línea con marca de tiempo: «<epoch> + python3 tools/test_x.py» (traza de sh -x) o «<epoch> RESUMEN: …» (fin de la suite).
TS_TRAZA = re.compile(r'^(\d+(?:\.\d+)?) \+\s+(?:python3|node)\s+tools/(test_[A-Za-z0-9_]+)\.(?:py|mjs)\b')
TS_FIN = re.compile(r'^(\d+(?:\.\d+)?) RESUMEN:')


def grupos(d=None):
    d = d if d is not None else load_map(DEFAULT_MAP)
    g = d.get('grupos_ci')
    if not isinstance(g, dict) or not g:
        raise SystemExit('mapa_pruebas.json no declara grupos_ci')
    return g


def cobertura(d=None, script=TEST_ALL):
    """(ok, faltan, sobran, duplicadas): la unión de grupos debe ser exactamente la lista de test_all.sh."""
    g = grupos(d)
    todas = [t for ts in g.values() for t in ts]
    dup = sorted({t for t in todas if todas.count(t) > 1})
    suite = suite_tests_from_script(script)
    faltan, sobran = sorted(set(suite) - set(todas)), sorted(set(todas) - set(suite))
    return not (dup or faltan or sobran), faltan, sobran, dup


def comando(tid):
    return ['node', f'tools/{tid}.mjs'] if tid in NODE else ['python3', f'tools/{tid}.py']


def ejecutar(grupo, dry_run=False, root=ROOT, d=None):
    """Prerrequisitos y pruebas del grupo con las reglas de test_all.sh. Devuelve el código de salida."""
    g = grupos(d)
    if grupo not in g:
        print(f'Grupo desconocido: {grupo}. Grupos: {", ".join(g)}'); return 2
    for pre in PRERREQUISITOS:
        print('+', ' '.join(pre))
        if not dry_run and subprocess.run(pre, cwd=root).returncode != 0:
            print(f'FALLO prerrequisito: {" ".join(pre)}'); return 1
    fallos, pasan = [], 0
    for tid in g[grupo]:
        cmd = comando(tid); print(f'=== {tid}'); print('+', ' '.join(cmd))
        if not (Path(root) / cmd[1]).is_file():
            print(f'FALLO {tid}: falta la prueba obligatoria {cmd[1]} (una prueba obligatoria ausente no se omite)')
            fallos.append(tid); continue
        if dry_run: continue
        if subprocess.run(cmd, cwd=root).returncode == 0: pasan += 1
        else: fallos.append(tid)
    print(f'RESUMEN {grupo}: PASS={pasan} FAIL={len(fallos)} OMITIDAS=0' + (' (simulación: no se ha ejecutado nada)' if dry_run else ''))
    if fallos:
        print('FALLAN: ' + ' '.join(fallos)); return 1
    if not dry_run: print('TODAS LAS PRUEBAS DEL GRUPO OK')
    return 0


def duraciones(texto, d=None):
    """Duración de cada prueba = inicio de la siguiente (o fin de la suite) − su inicio. Las que no aparecen quedan sin medir."""
    marcas = []
    fin = None
    for linea in texto.splitlines():
        m = TS_TRAZA.match(linea)
        if m: marcas.append((m.group(2), float(m.group(1)))); continue
        m = TS_FIN.match(linea)
        if m: fin = float(m.group(1))
    por_prueba = {}
    for i, (tid, t0) in enumerate(marcas):
        t1 = marcas[i + 1][1] if i + 1 < len(marcas) else fin
        if t1 is not None and tid not in por_prueba: por_prueba[tid] = round(t1 - t0, 1)
    g = grupos(d)
    por_grupo = {k: {'segundos': round(sum(por_prueba[t] for t in v if t in por_prueba), 1),
                     'sin_medir': [t for t in v if t not in por_prueba]} for k, v in g.items()}
    return {'por_prueba': por_prueba, 'por_grupo': por_grupo,
            'total_medido': round(sum(por_prueba.values()), 1)}


def resumen_md(r):
    q = chr(96)
    lineas = ['## CI-OPT-01 · fase 3, paso 1: duraciones (informativo)',
              '- La suite global se ha ejecutado completa con `tools/test_all.sh`; estas cifras no deciden nada.',
              f'- **Total medido:** {r["total_medido"]} s', '', '| Grupo | s | Sin medir |', '|---|---|---|']
    for k, v in sorted(r['por_grupo'].items(), key=lambda kv: -kv[1]['segundos']):
        lineas.append(f'| {k} | {v["segundos"]} | {", ".join(q + t + q for t in v["sin_medir"]) or "—"} |')
    lineas += ['', '| Prueba | s |', '|---|---|']
    lineas += [f'| {q}{t}{q} | {s} |' for t, s in sorted(r['por_prueba'].items(), key=lambda kv: -kv[1])]
    return '\n'.join(lineas) + '\n'


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    x = ap.add_mutually_exclusive_group(required=True)
    x.add_argument('--cobertura', action='store_true'); x.add_argument('--listar'); x.add_argument('--ejecutar')
    x.add_argument('--duraciones')
    ap.add_argument('--dry-run', action='store_true'); ap.add_argument('--summary'); ap.add_argument('--output')
    a = ap.parse_args(argv)
    if a.cobertura:
        ok, faltan, sobran, dup = cobertura()
        print(f'grupos_ci: {"OK" if ok else "FALLO"} · faltan={faltan} · sobran={sobran} · duplicadas={dup}')
        return 0 if ok else 1
    if a.listar:
        g = grupos()
        if a.listar not in g: print(f'Grupo desconocido: {a.listar}'); return 2
        print('\n'.join(g[a.listar])); return 0
    if a.ejecutar:
        return ejecutar(a.ejecutar, dry_run=a.dry_run)
    texto = Path(a.duraciones).read_text(encoding='utf-8', errors='replace') if Path(a.duraciones).is_file() else ''
    r = duraciones(texto)
    md = resumen_md(r); print(md)
    if a.summary:
        with open(a.summary, 'a', encoding='utf-8') as f: f.write(md)
    if a.output:
        Path(a.output).write_text(json.dumps(r, ensure_ascii=False, indent=2), encoding='utf-8')
    return 0


if __name__ == '__main__':
    sys.exit(main())
