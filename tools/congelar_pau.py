#!/usr/bin/env python3
"""Congelación histórica de una convocatoria PAU (D-19, PR-05a): src/<asignatura>/pau/<id>.json.

Una congelación fija, con listas explícitas de ids, lo que hoy el simulacro calcula expandiendo grupos:
  · huecos: los 7 pools del examen (1a, 1b, 2a, 2b, 3a, 3b, 4), en su orden; la posición de cada id es el índice que
    guardan los códigos, así que el orden forma parte del formato histórico y nunca se reordena
  · fueraDelModelo: el pool de cada laboratorio de «Fuera del modelo»
  · problemas: por cada id, título, grupo y nombre del grupo (lo que muestra la interfaz) y la huella de su contenido
    (t, enun, sol, res, parts, k), original y vigente, con la huella de cada campo
  · huellaConfig (configuración v1 de la convocatoria) y huellaUnidades (catálogo units + wrong de pau_claves.json)
  · correcciones: registro de las correcciones autorizadas (D-14); la huella original nunca se borra
El núcleo inmutable (todo menos las huellas vigentes y el registro) se fija en tools/fixtures/congelaciones/<id>.sha256.

Uso:
  python3 tools/congelar_pau.py --convocatoria 2025-26 --crear
      Genera la congelación desde el oráculo de PR-01 (tools/fixtures/pau_v1/estructura.json) y comprueba antes que
      coincide con la expansión actual y que la configuración es la de la huella de PR-03. Escribe también el núcleo.
      Se niega si cualquiera de los dos archivos ya existe: una congelación no se regenera.
  python3 tools/congelar_pau.py --convocatoria 2025-26 --crear --salida RUTA
      Igual, pero solo escribe la congelación en RUTA (pruebas de reproducibilidad); nunca toca los archivos oficiales.
  python3 tools/congelar_pau.py --convocatoria 2025-26 --comprobar
      Vuelve a generarla en memoria y la compara con la del repositorio (sin correcciones registradas: byte a byte).
  python3 tools/congelar_pau.py --convocatoria 2025-26 --corregir lab:id --motivo «…» --autorizacion «…» --fecha AAAA-MM-DD
      Registra una corrección autorizada del contenido de un problema congelado: añade al registro el id, la huella
      anterior y la nueva, los campos cambiados, el motivo y la autorización, y actualiza la huella vigente. No cambia
      pools, metadatos, huellas originales, configuración ni unidades (eso no se puede corregir así).
Sale con 0 si todo va bien y con 1, con un mensaje, si no.
"""
import argparse, json, os, subprocess, sys

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
import validar_pau as V

ROOT = V.ROOT
ORACULO = os.path.join(V.FX, 'estructura.json')
LINEA_BASE = '755498a'


def fallo(msg):
    print('congelar_pau: ' + msg, file=sys.stderr)
    sys.exit(1)


def cargar(sdir):
    with open(os.path.join(sdir, 'asignatura.json'), encoding='utf-8') as f:
        subj = json.load(f)
    r = subprocess.run(['node', os.path.join(ROOT, 'tools', 'pau_data.js'), sdir], capture_output=True, text=True)
    if r.returncode:
        fallo('pau_data.js falló:\n' + r.stderr)
    return subj, json.loads(r.stdout)


def convocatoria(subj, cid):
    P = subj.get('pau') or {}
    c = next((c for c in P.get('convocatorias') or [] if isinstance(c, dict) and c.get('id') == cid), None)
    if c is None:
        fallo(f'la convocatoria «{cid}» no está en asignatura.json')
    return c


def generar(cid, config, data):
    """Congelación inicial de 2025-26 desde el oráculo de PR-01, comprobada contra la expansión actual."""
    if cid != '2025-26':
        fallo(f'solo 2025-26 tiene oráculo histórico (estructura.json de PR-01); «{cid}» se congelará con su propia PR')
    with open(ORACULO, encoding='utf-8') as f:
        est = json.load(f)
    h = V.huella_v1(config)
    with open(V.HUELLA, encoding='utf-8') as f:
        h03 = f.read().split()[0]
    if h != h03:
        fallo(f'la configuración de {cid} no es la de la huella de PR-03 ({h[:12]}… ≠ {h03[:12]}…)')
    # oráculo → huecos y Fuera del modelo, en su orden
    esperado = V.huecos_v1(config)
    if [(s['ex'] + 1, s['k']) for s in est['slots']] != esperado:
        fallo('los huecos del oráculo no coinciden con config.exercises')
    huecos = [{'ejercicio': s['ex'] + 1, 'opcion': s['k'], 'problemas': list(s['pool'])} for s in est['slots']]
    fuera = [{'lab': x['lab'], 'problemas': list(x['pool'])} for x in est['extra']]
    # antes de generar: la expansión actual tiene que dar exactamente lo mismo
    eh, ex = V.expansion_v1(config, data)
    if [(i, k, pool) for i, k, pool in eh] != [(x['ejercicio'], x['opcion'], x['problemas']) for x in huecos]:
        fallo('la expansión actual de los huecos no coincide con el oráculo: no se congela nada')
    if [(lab, pool) for lab, pool in ex] != [(x['lab'], x['problemas']) for x in fuera]:
        fallo('la expansión actual de «Fuera del modelo» no coincide con el oráculo: no se congela nada')
    # problemas, en orden de aparición (huecos y después Fuera del modelo)
    P = V.problemas(data)
    ids = [x for h_ in huecos for x in h_['problemas']] + [x for f in fuera for x in f['problemas']]
    if len(ids) != len(set(ids)):
        fallo('hay ids repetidos en el oráculo')
    problemas = {}
    for pid in ids:
        p = P[pid]
        hp, campos = V.huella_problema(p)
        problemas[pid] = {'titulo': p['t'], 'grupo': p['g'], 'grupoNombre': p['gn'],
                          'huellaOriginal': hp, 'huella': hp, 'campos': campos}
    return {
        'convocatoria': cid,
        'esquema': 1,
        'formato': V.FORMATO_CONGELACION,
        'origen': {'pools': 'tools/fixtures/pau_v1/estructura.json (slots y extra), capturado en ' + LINEA_BASE,
                   'contenido': 'PAU_DATA de tools/pau_data.js, idéntico al de ' + LINEA_BASE,
                   'herramienta': 'tools/congelar_pau.py (PR-05a)'},
        'huellaConfig': h,
        'huellaUnidades': V.huella_unidades(data),
        'huecos': huecos,
        'fueraDelModelo': fuera,
        'problemas': problemas,
        'correcciones': [],
    }


def texto(cong):
    """Serialización reproducible: orden de claves fijo, una línea por id, UTF-8 y salto de línea final."""
    return json.dumps(cong, ensure_ascii=False, indent=1) + '\n'


def escribir(ruta, contenido):
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    with open(ruta, 'x', encoding='utf-8') as f:        # 'x': nunca sobrescribe
        f.write(contenido)


def main():
    ap = argparse.ArgumentParser(description='Congelación histórica de una convocatoria PAU')
    ap.add_argument('--convocatoria', required=True)
    ap.add_argument('--asignatura', default=V.SDIR)
    modo = ap.add_mutually_exclusive_group(required=True)
    modo.add_argument('--crear', action='store_true')
    modo.add_argument('--comprobar', action='store_true')
    modo.add_argument('--corregir', metavar='LAB:ID')
    ap.add_argument('--salida')
    ap.add_argument('--motivo')
    ap.add_argument('--autorizacion')
    ap.add_argument('--fecha')
    a = ap.parse_args()
    sdir = os.path.abspath(a.asignatura)
    subj, data = cargar(sdir)
    c = convocatoria(subj, a.convocatoria)
    oficial = os.path.join(sdir, 'pau', f'{a.convocatoria}.json')
    nucleo_ruta = V.ruta_nucleo(a.convocatoria)

    if a.crear:
        cong = generar(a.convocatoria, c['config'], data)
        if a.salida:
            salida = os.path.abspath(a.salida)
            if salida in (oficial, nucleo_ruta):
                fallo('--salida no puede ser un archivo oficial; usa --crear sin --salida')
            if os.path.exists(salida):
                fallo(f'{salida} ya existe; no se sobrescribe')
            escribir(salida, texto(cong))
            print(f'congelación de {a.convocatoria} escrita en {salida}')
            return
        for r in (oficial, nucleo_ruta):
            if os.path.exists(r):
                fallo(f'{os.path.relpath(r, ROOT)} ya existe: una congelación no se regenera. Para una corrección de '
                      'contenido autorizada usa --corregir; para cambiar pools hace falta una convocatoria nueva')
        escribir(oficial, texto(cong))
        escribir(nucleo_ruta, f'{V.nucleo(cong)}  {a.convocatoria} (núcleo de src/tei2/pau/{a.convocatoria}.json)\n')
        print(f'congelación de {a.convocatoria}: {len(cong["huecos"])} huecos, {len(cong["fueraDelModelo"])} laboratorios '
              f'de Fuera del modelo, {len(cong["problemas"])} problemas; núcleo {V.nucleo(cong)[:12]}…')
        return

    if not os.path.exists(oficial):
        fallo(f'no existe {os.path.relpath(oficial, ROOT)}; créala con --crear')
    with open(oficial, encoding='utf-8') as f:
        actual_txt = f.read()
    actual = json.loads(actual_txt)

    if a.comprobar:
        cong = generar(a.convocatoria, c['config'], data)
        if actual.get('correcciones'):
            # con correcciones, el contenido vigente ya no es el original: se compara todo lo demás
            for pid, e in actual['problemas'].items():
                if pid in cong['problemas']:
                    cong['problemas'][pid]['huellaOriginal'] = e.get('huellaOriginal')
            cong['correcciones'] = actual['correcciones']
        if texto(cong) != actual_txt:
            fallo(f'{os.path.relpath(oficial, ROOT)} no coincide con la generación desde el oráculo y los bancos actuales')
        print(f'{os.path.relpath(oficial, ROOT)}: coincide con la generación (reproducible)')
        return

    # --corregir
    pid = a.corregir
    faltan = [n for n, v in (('--motivo', a.motivo), ('--autorizacion', a.autorizacion), ('--fecha', a.fecha))
              if not (v and v.strip())]
    if faltan:
        fallo(f'una corrección necesita {", ".join(faltan)} (D-14: motivo y autorización documentados)')
    if not __import__('re').fullmatch(r'\d{4}-\d{2}-\d{2}', a.fecha):
        fallo('--fecha tiene que ser AAAA-MM-DD')
    e = actual['problemas'].get(pid)
    if e is None:
        fallo(f'«{pid}» no es un problema congelado de {a.convocatoria}')
    p = V.problemas(data).get(pid)
    if p is None:
        fallo(f'«{pid}» ya no existe en PAU_DATA; no se puede corregir así')
    meta = [k for k, v in (('titulo', p['t']), ('grupo', p['g']), ('grupoNombre', p['gn'])) if e.get(k) != v]
    if meta:
        fallo(f'han cambiado {", ".join(meta)} de {pid}; los metadatos no se corrigen con --corregir')
    h, campos = V.huella_problema(p)
    if h == e['huella']:
        fallo(f'el contenido de {pid} no ha cambiado: no hay nada que registrar')
    cambiados = [k for k in V.CAMPOS if campos[k] != e['campos'].get(k)]
    if 't' in cambiados:
        fallo(f'el título de {pid} ha cambiado; el título no se corrige con --corregir')
    actual['correcciones'].append({'problema': pid, 'fecha': a.fecha, 'huellaAnterior': e['huella'], 'huellaNueva': h,
                                   'campos': cambiados, 'motivo': a.motivo.strip(), 'autorizacion': a.autorizacion.strip()})
    e['huella'], e['campos'] = h, campos
    tmp = oficial + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        f.write(texto(actual))
    os.replace(tmp, oficial)
    print(f'corrección registrada en {os.path.relpath(oficial, ROOT)}: {pid} ({", ".join(cambiados)}), '
          f'{e["huella"][:12]}…; huella original {e["huellaOriginal"][:12]}… conservada')


if __name__ == '__main__':
    main()
