#!/usr/bin/env python3
"""Build de la plataforma de laboratorios.

src/core/                 núcleo común (CSS, motores JS, iconos)
src/<asignatura>/         asignatura.json + una carpeta por laboratorio (lab.json, panels.html, datos y simulaciones)

Genera:
dist/                     PWA única: portal raíz, portal de asignatura, una página por laboratorio, manifest y sw.js
out/                      zip de la PWA y un HTML de un solo archivo por laboratorio (sin conexión, sin instalar)
"""
import json, os, re, shutil, subprocess, hashlib, base64, html, zipfile, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
sys.path.append(os.path.join(ROOT, 'tools'))
from validar_pau import validate_pau, config_predeterminada, informe as informe_pau, ruta_congelacion, leer_json
from validar_fuentes import load_registry, validate as validar_fuentes
from fuentes_enlaces import filas_oficiales, cargar_consulta
import inventario_docencia as inv_docencia
SRC, DIST, OUT = (os.path.join(ROOT, d) for d in ('src', 'dist', 'out'))
CORE = os.path.join(SRC, 'core')

def rd(*p):
    with open(os.path.join(*p), encoding='utf-8') as f: return f.read()
def wr(p, s):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f: f.write(s)
def js(o): return json.dumps(o, ensure_ascii=False)
esc = lambda s: html.escape(s, quote=True)

PLATFORM = json.loads(rd(SRC, 'platform.json'))

# Inventario técnico único de asignaturas docentes. Los metadatos de fila no se duplican
# en build.py ni en las pruebas; la disponibilidad de herramientas procede del build real.
INVENTARIO_DOCENCIA = json.loads(rd(SRC, 'curriculo', 'inventario_docencia.json'))
CAPACIDADES_DOCENCIA = {
    'laboratorio': 'Laboratorio',
    'avisos': 'Avisos',
    'mapa': 'Mapa curricular',
    'calculadora': 'Calculadora',
    'evaluaciones': 'Evaluaciones',
    'pau': 'Simulacro PAU',
    'pauProfesorado': 'PAU · Profesorado',
}
SKIN = ('palettes.css', 'settings.css', 'light.css', 'st-paper.css', 'st-doodle.css', 'st-sketch.css', 'st-rough.css')  # paletas y estilos (⚙)
CSS_LAB = ''.join(rd(CORE, 'css', f) for f in ('base.css', 'glass.css', 'theory.css', 'print.css', 'plat.css', 'fuentes.css') + SKIN)
CSS_PORTAL = ''.join(rd(CORE, 'css', f) for f in ('base.css', 'glass.css', 'plat.css', 'fuentes.css') + SKIN)
CSS_PAU = ''.join(rd(CORE, 'css', f) for f in ('base.css', 'glass.css', 'theory.css', 'print.css', 'plat.css', 'fuentes.css') + SKIN + ('pau.css',))
FONTS = {'Short Stack': 'short-stack.woff2', 'Neucha': 'neucha.woff2', 'Patrick Hand SC': 'patrick-hand-sc.woff2', 'Patrick Hand': 'patrick-hand.woff2', 'Kalam': 'kalam.woff2', 'Kalam:700': 'kalam-700.woff2'}
def fonts_css(mode, up):
    """Letras manuscritas de los estilos claros (OFL, en src/core/fonts). En la PWA son archivos aparte que solo se descargan
    si se usa el estilo; en el HTML de un solo archivo van incrustadas para que funcionen sin conexión."""
    src = lambda f: (f'{up}fonts/{f}' if mode == 'pwa' else
                     'data:font/woff2;base64,' + base64.b64encode(open(os.path.join(CORE, 'fonts', f), 'rb').read()).decode())
    return ''.join(f'@font-face{{font-family:"{n.split(":")[0]}";font-style:normal;font-weight:{(n.split(":")+["400"])[1]};font-display:swap;src:url({src(f)}) format("woff2")}}\n'
                   for n, f in FONTS.items())
def body_open(attrs='', mode='pwa', up=''):
    """Rough.js (estilo Rough): en la PWA se descarga solo si se elige ese estilo; en el HTML de un solo archivo va dentro."""
    lib = (f'window.PLAT_ROUGH_SRC="{up}vendor/rough.js";\n' if mode == 'pwa' else '')
    return (f'<body class="glass"{attrs}>\n<script>\n' + lib + rd(CORE, 'js', 'skin.js').rstrip('\n') + '\n</script>\n'
            + ('' if mode == 'pwa' else '<script>\n' + rd(CORE, 'vendor', 'rough.js').rstrip('\n') + '\n</script>\n'))
core = lambda f: rd(CORE, 'js', f)
def colores_codigo(sel):
    """Colores del código (Prism + src/core/js/codigo.js), solo en las páginas que lo piden con «codigo» (selector CSS) en su lab.json o herramienta.json."""
    return (rd(CORE, 'css', 'codigo.css'), rd(CORE, 'vendor', 'prism.js') + core('codigo.js') + 'CODIGO.vigila(' + json.dumps(sel) + ');') if sel else ('', '')
def editor_codigo(sel, mode):
    """Cuadro para escribir código (src/core/js/editor.js), solo en los laboratorios que lo piden con «editor» (selector de sus <textarea>) en su lab.json.
    CodeMirror se descarga la primera vez que se ve el cuadro; en el HTML de un solo archivo va dentro, con su licencia."""
    return (rd(CORE, 'css', 'editor.css'), ([] if mode == 'pwa' else [rd(CORE, 'vendor', 'codemirror.js')]) + [core('editor.js') + 'EDITOR.mejora(' + json.dumps(sel) + ');']) if sel else ('', [])
LIC = PLATFORM.get('license', {})
LICENSE_HTML = (f'© 2026 {esc(LIC["holder"])} · Licencia <a href="{LIC["url"]}" rel="license" style="color:inherit">{LIC["name"]}</a>: '
                'puedes copiar y adaptar el material citando la autoría, sin uso comercial y compartiendo con la misma licencia.') if LIC else ''

# ------------------------------------------------------------------ páginas de laboratorio
def head(title, desc, mode, up, apple_title):
    if mode == 'pwa':
        links = (f'<link rel="manifest" href="{up}manifest.webmanifest">\n'
                 f'<link rel="icon" type="image/png" sizes="192x192" href="{up}icons/icon-192.png">\n'
                 f'<link rel="apple-touch-icon" href="{up}icons/apple-touch-icon.png">\n')
    else:
        b64 = lambda f: base64.b64encode(open(os.path.join(CORE, 'icons', f), 'rb').read()).decode()
        links = (f'<link rel="icon" type="image/png" sizes="192x192" href="data:image/png;base64,{b64("icon-192.png")}">\n'
                 f'<link rel="apple-touch-icon" href="data:image/png;base64,{b64("apple-touch-icon.png")}">\n')
    return ('<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
            '<meta name="theme-color" content="#0b1220">\n'
            f'<meta name="description" content="{esc(desc)}">\n{links}'
            '<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n'
            f'<meta name="apple-mobile-web-app-title" content="{esc(apple_title)}">\n'
            '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n'
            f'<title>{esc(title)}</title>\n')

INSTALL = ('<div style="margin-top:14px"><button class="btn primary" id="installBtn" hidden>⬇ Instalar aplicación</button>'
           '<p class="muted" id="iosHint" hidden style="margin:8px 0 0;font-size:14px">En iPhone/iPad: pulsa <b>Compartir</b> y luego '
           '<b>Añadir a pantalla de inicio</b> para instalarla.</p></div>\n')
GEAR = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
        '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 '
        '1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06'
        'a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 '
        '2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33'
        'l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>')
LEGACY_RE = re.compile(r'^([A-Za-z]+_)')
def prefijos_legacy(sid):
    """Prefijos de las claves antiguas que migra PLAT.store en los laboratorios de la asignatura (lab.json → legacy, p. ej. mt_best → mt_).
    Solo los declara quien los usa: una asignatura sin claves antiguas no puede copiar ni restaurar las de otra. Un lab.json ilegible se
    ignora aquí: su error lo notifica build_lab al compilar ese laboratorio."""
    pre, sdir = set(), os.path.join(SRC, sid)
    try: labs = json.loads(rd(sdir, 'asignatura.json')).get('labs', [])
    except (OSError, ValueError): return []
    for item in labs:
        try: legacy = json.loads(rd(sdir, item['id'], 'lab.json')).get('legacy') or {}
        except (OSError, ValueError, KeyError, TypeError, AttributeError): continue
        pre.update(m[1] for v in legacy.values() if isinstance(v, str) for m in [LEGACY_RE.match(v)] if m)
    return sorted(pre)

def theme(sid=None):
    """Botón ⚙ y su panel. data-keys = prefijos de las claves que «Tu progreso» copia y restaura (backup.js): en una página de una
    asignatura, solo las suyas (sid.), las comunes de apariencia (plat.) y sus claves antiguas; el portal raíz, las de todas."""
    sids = [sid] if sid else PLATFORM['subjects']
    claves = [s + '.' for s in sids] + ['plat.'] + sorted({p for s in sids for p in prefijos_legacy(s)})
    return (f'<button class="setbtn" id="setBtn" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="setPanel" '
            f'title="Configuración: paleta y estilo" aria-label="Configuración: paleta de colores y estilo visual">{GEAR}</button>\n'
            f'<div class="setpanel" id="setPanel" role="dialog" hidden data-keys="{",".join(claves)}"></div>\n')
# Compatibilidad: el panel con las claves de todas las asignaturas (el del portal raíz). Las páginas de asignatura usan theme(sid).
THEME = theme()

LABEL_RE = re.compile(r'<label>((?:(?!</label>).)*)</label>(\s*)<(input|select|textarea)\b([^>]*?)\sid="([^"]+)"', re.S)
def a11y(h):
    """Accesibilidad de los paneles: asocia cada <label> con el control que le sigue y anuncia los <canvas> con nombre como imágenes."""
    h = LABEL_RE.sub(lambda m: f'<label for="{m[5]}">{m[1]}</label>{m[2]}<{m[3]}{m[4]} id="{m[5]}"', h)
    h = re.sub(r'<canvas(?![^>]*\brole=)([^>]*\baria-label=)', r'<canvas role="img"\1', h)
    return h
SKIP = '<a class="skip" href="#contenido">Saltar al contenido</a>\n'

# ------------------------------------------------------------------ fuentes oficiales y fuentes de consulta (ventanas comunes)
# «Fuentes oficiales»: botón en el pie de todas las páginas; un único conjunto, proyectado del registro común
# src/curriculo/fuentes.json (tools/fuentes_enlaces.py). «Fuentes de consulta»: botón en la cabecera del portal de cada
# asignatura y de cada laboratorio, con las referencias de su propio consulta.json. Las dos ventanas son <dialog> con la misma
# tabla Link | Descripción, escrita aquí y escapada; src/core/js/fuentes.js solo las abre y las cierra.
FX_OFICIALES = ''   # HTML de la ventana de fuentes oficiales: lo calcula main() una vez, tras validar el registro
FX_PIE = '<br><button type="button" class="fx-foot" data-fx="fx-oficiales" aria-haspopup="dialog">Fuentes oficiales</button>'
# Contacto para sugerencias (platform.json → contact): en el mismo pie, tras las fuentes oficiales. No sale al imprimir.
if PLATFORM.get('contact'):
    FX_PIE += f'<br><span class="pie-contacto">Sugerencias: <a href="mailto:{esc(PLATFORM["contact"])}">{esc(PLATFORM["contact"])}</a></span>'
FX_CTX = ('<p class="fx-ctx"><button type="button" class="btn fx-btn" data-fx="fx-consulta" aria-haspopup="dialog">'
          '<span aria-hidden="true">📚</span> Fuentes de consulta</button></p>\n')
def fx_dialogo(ident, titulo, filas, vacio, nota=''):
    """Ventana <dialog> con la tabla Link | Descripción, o con el aviso de pendientes si no hay filas."""
    if filas:
        cel = lambda f: (f'<a href="{esc(f["url"])}" target="_blank" rel="noopener noreferrer">{esc(f["nombre"])}'
                         '<span class="fx-sr"> (se abre en otra pestaña)</span></a>' if f['url'] else
                         f'{esc(f["nombre"])} <span class="fx-pend">(enlace pendiente)</span>')
        cuerpo = ('<table class="fx-tab"><thead><tr><th scope="col">Link</th><th scope="col">Descripción</th></tr></thead><tbody>'
                  + ''.join(f'<tr><td>{cel(f)}</td><td>{esc(f["descripcion"])}</td></tr>' for f in filas) + '</tbody></table>'
                  + (f'<p>{esc(nota)}</p>' if nota else ''))
    else:
        cuerpo = f'<p class="fx-vacio">{esc(vacio)}</p>'
    return (f'<dialog class="fx-dlg" id="{ident}" aria-labelledby="{ident}-t"><div class="fx-in"><div class="fx-head">'
            f'<h2 id="{ident}-t">{esc(titulo)}</h2><button type="button" class="btn fx-close" data-fx-close>Cerrar</button></div>'
            f'{cuerpo}</div></dialog>\n')
def fx_consulta(nombre, ruta):
    """Ventana de fuentes de consulta de un contenido (asignatura o laboratorio) a partir de su consulta.json."""
    filas, errs = cargar_consulta(ruta)
    if errs: sys.exit('Fuentes de consulta no válidas:\n  ' + '\n  '.join(errs))
    return fx_dialogo('fx-consulta', f'Fuentes de consulta · {nombre}', filas,
                      'Las fuentes de consulta de este contenido están pendientes de incorporación.')
def fx_preparar():
    """Valida el registro común (tools/validar_fuentes.py) y escribe una sola vez la ventana de fuentes oficiales."""
    global FX_OFICIALES
    registro = load_registry(ROOT)
    errs = validar_fuentes(registro)
    if errs: sys.exit('Registro de fuentes no válido:\n  ' + '\n  '.join(errs))
    FX_OFICIALES = fx_dialogo('fx-oficiales', 'Fuentes oficiales', filas_oficiales(registro),
                              'Las fuentes oficiales están pendientes de incorporación.',
                              'Relación de fuentes registradas. No acredita su vigencia ni su aplicabilidad a cada contenido: '
                              'consulte la publicación oficial.')

def build_lab(subj, lab_dir, mode):
    """mode: 'pwa' (dentro de dist/) o 'single' (un archivo autónomo)."""
    m = json.loads(rd(lab_dir, 'lab.json'))
    up = '../../'
    # avisos para el profesorado: solo en la PWA y solo si la asignatura los tiene (src/f2/avisos_lab.js no actúa sin el contexto docente)
    con_avisos = mode == 'pwa' and os.path.exists(os.path.join(SRC, subj['id'], 'f2', 'avisos.json'))
    cod_css, cod_js = colores_codigo(m.get('codigo')); edi_css, edi_js = editor_codigo(m.get('editor'), mode)
    page = head(m['docTitle'], m['description'], mode, up, m['short'])
    page += '<style>\n' + fonts_css(mode, up) + CSS_LAB.replace('@@PRINTHEAD@@', m.get('printHead') or f"{subj['name']} · {m['block']} {m['short'][0]}{m['short'][1:].lower()}") + (rd(lab_dir, 'lab.css') if os.path.exists(os.path.join(lab_dir, 'lab.css')) else '') + cod_css + edi_css + (rd(CORE, 'css', 'contexto_f1.css') if mode == 'pwa' else '') + (rd(SRC, 'f2', 'avisos_lab.css') if con_avisos else '') + '</style>\n</head>\n' + body_open('', mode, up) + SKIP + '<header>\n'
    if mode == 'pwa':
        page += f'<a class="portal-link" href="../">← {esc(subj["name"])} · todos los laboratorios</a>\n'
    page += f'<h1>{m["h1"]}</h1>\n<p>{m["lead"]}</p>\n' + FX_CTX + (INSTALL if mode == 'pwa' else '') + theme(subj['id']) + '</header>\n<main id="contenido" tabindex="-1">\n<nav id="tabs">\n'
    page += ''.join(f'<button{" class=\"active\"" if i == 0 else ""} data-tab="{t["id"]}">{t["label"]}</button>\n' for i, t in enumerate(m['tabs']))
    page += '</nav>\n\n'
    secs = re.split(r'(?=<section class="panel)', a11y(rd(lab_dir, 'panels.html')))
    secs = [s for s in secs if s.strip()]
    tp, rp = m['teoriaPanel'], m['retosPanel']
    teoria = f'<section class="panel" id="teoria">\n<h2>{tp["h2"]}</h2>\n<p>{tp["p"]}</p>\n<div id="teoriaApp"></div>\n</section>\n\n'
    retos = f'<section class="panel" id="retos">\n<h2>{rp["h2"]}</h2>\n<p>{rp["p"]}</p>\n<div id="retosApp"></div>\n</section>\n'
    page += secs[0] + teoria + ''.join(secs[1:]) + retos
    page += f'</main>\n<footer>{m["footer"]}<br>{LICENSE_HTML}{FX_PIE}</footer>\n' + FX_OFICIALES + fx_consulta(m['short'], os.path.join(lab_dir, 'consulta.json'))
    cfg = {'subject': subj['id'], 'lab': m['id'], 'mode': mode, 'pau': bool(subj.get('pau')),
           'sw': up + 'sw.js' if mode == 'pwa' else None, 'scope': up if mode == 'pwa' else None,
           'portal': '../' if mode == 'pwa' else None,
           'url': PLATFORM.get('url', '') + subj['id'] + '/' + m['id'] + '/' if PLATFORM.get('url') else None}
    meta = {k: m[k] for k in ('id', 'subject', 'title', 'short', 'block', 'legacy') if k in m}
    L = lambda f: rd(lab_dir, f)
    blocks = [
        'window.PLAT={cfg:' + js(cfg) + '};\n' + core('plat.js') + 'LAB.meta=' + js(meta) + ';\n' + core('nav.js'),
        *[L(f) for f in m['scripts']],
        L('banco.js') + '\n' + core('banco.js') + core('svg.js') + ('' if 'figs.js' in m['scripts'] else L('figs.js') + '\n') + L('theory.js') + core('theory.js') + '\n' + L('print.js') + core('print.js'),
        L('quiz_bank.js') + '\n' + L('quiz.js') + core('quiz.js'),
        L('help.js') + core('help.js'),
        core('settings.js') + core('backup.js') + core('sketchy.js') + core('chart.js'),
        core('fuentes.js'),
        core('pwa.js'),
    ]
    if cod_js: blocks.append(cod_js)
    blocks += edi_js
    if mode == 'pwa': blocks.append(core('contexto_f1.js'))
    if con_avisos: blocks.append('window.F2_AVISOS_LAB=' + js({'lab': m['id'], 'url': '../profesorado/avisos/'}) + ';\n' + rd(SRC, 'f2', 'avisos_comun.js') + rd(SRC, 'f2', 'avisos_lab.js'))
    for b in blocks:
        page += '<script>\n' + b.rstrip('\n') + '\n</script>\n'
    page += '</body></html>\n'
    return m, page

# ------------------------------------------------------------------ simulacro PAU y modo profesorado (uno por asignatura)
def pau_data(sdir):
    r = subprocess.run(['node', os.path.join(ROOT, 'tools', 'pau_data.js'), sdir], capture_output=True, text=True)
    if r.returncode: sys.exit('pau_data.js falló:\n' + r.stderr)
    return r.stdout

def pau_convs(subj, sdir):
    """window.PAU_CONVS (PR-05b, PR-08): todas las convocatorias, en el orden de asignatura.json, con id, esquema y estado.
    La predeterminada (D-02) no repite su config (es PAU_CFG); las demás llevan la suya ("config"). Las del esquema 1
    llevan las listas congeladas de sus huecos y de «Fuera del modelo» (src/<asignatura>/pau/<id>.json), que son lo que
    usa PAU_CONV.makeExam; huellas, metadatos y correcciones se quedan en el build. Con una sola convocatoria el
    resultado es el de PR-05b. Llamar tras validate_pau sin errores."""
    P = subj['pau']
    out = []
    for c in P['convocatorias']:
        cg = None
        if c.get('congelacion'):
            f = leer_json(ruta_congelacion(sdir, c))
            cg = {'huecos': [{'ejercicio': h['ejercicio'], 'opcion': h['opcion'], 'problemas': h['problemas']} for h in f['huecos']],
                  'fueraDelModelo': [{'lab': x['lab'], 'problemas': x['problemas']} for x in f['fueraDelModelo']]}
        e = {'id': c['id'], 'esquema': c['esquema'], 'estado': c['estado'], 'congelacion': cg}
        if c['id'] != P['predeterminada']:
            e['config'] = c['config']
        out.append(e)
    r = {'predeterminada': P['predeterminada'], 'convocatorias': out}
    if 'inicial' in P:               # PR-09 (D-02): la que abre el simulacro del alumnado; la predeterminada no cambia
        r['inicial'] = P['inicial']
    return r

def pau_extra(subj):
    """«Fuera del modelo» de la página: el de la predeterminada o, si no lo tiene, el de la primera convocatoria que lo
    tenga (pau.js oculta la pestaña en las convocatorias sin él)."""
    P = subj['pau']
    orden = sorted(P['convocatorias'], key=lambda c: c.get('id') != P['predeterminada'])
    return next((c['config']['extra'] for c in orden if isinstance(c.get('config'), dict) and c['config'].get('extra')), None)

def build_pau(subj, sdir, data, mode, vista='alumnado'):
    """Genera la vista de simulacro para F1 o la vista de preparación de exámenes para F2."""
    if vista not in ('alumnado', 'profesorado'): raise ValueError(f'Vista PAU desconocida: {vista}')
    P = config_predeterminada(subj)
    XT = pau_extra(subj)
    up = '../../../' if vista == 'profesorado' else '../../'
    base = ('../../' if vista == 'profesorado' else '../') if mode == 'pwa' else (PLATFORM['url'] + subj['id'] + '/' if PLATFORM.get('url') else None)
    cfg = dict(P, subject=subj['id'], subjectName=subj['name'], region=subj['region'], labBase=base)
    title = ('Herramientas PAU · Profesorado' if vista == 'profesorado' else f'Simulacro PAU · {subj["name"]}')
    desc = (f'Preparación de exámenes y hojas de problemas PAU para el profesorado de {subj["name"]}.' if vista == 'profesorado' else
            f'Simulacro completo de la PAU de {subj["name"]}, con corrección por rúbrica.')
    page = head(f'{title} · {PLATFORM["name"]}', desc, mode, up, title)
    page += '<style>\n' + fonts_css(mode, up) + CSS_PAU.replace('@@PRINTHEAD@@', title) + (rd(CORE, 'css', 'contexto_f1.css') if mode == 'pwa' and vista == 'alumnado' else '') + '</style>\n</head>\n' + body_open('', mode, up) + SKIP + '<header>\n'
    if mode == 'pwa':
        page += (f'<a class="portal-link" href="../">← {esc(subj["name"])} · todos los laboratorios</a>\n' if vista == 'alumnado' else
                 f'<a class="portal-link" href="../">← Profesorado · {esc(subj["name"])}</a>\n')
    if vista == 'profesorado':
        page += (f'<h1>Herramientas PAU · Profesorado</h1>\n<p>{esc(subj["name"])} · {esc(subj["course"])}. Prepara exámenes tipo PAU y hojas de problemas imprimibles con solucionario y rúbrica. '
                 'Esta vista se ofrece desde el espacio F2; no forma parte de la navegación del alumnado.</p>\n' + theme(subj['id']) + '</header>\n'
                 '<main id="contenido" tabindex="-1">\n<nav id="tabs">\n<button class="active" data-tab="prof">🧑‍🏫 Profesorado</button>\n</nav>\n'
                 '<section class="panel active" id="prof"><h2>Preparación de exámenes</h2><div id="profApp"></div></section>\n')
    else:
        page += (f'<h1>Simulacro PAU</h1>\n<p>{esc(subj["name"])} · {esc(subj["region"])}. Un examen completo con la estructura del modelo de la UCLM, '
                 'corrección por apartados y criterios oficiales.</p>\n' + (INSTALL if mode == 'pwa' else '') + theme(subj['id']) + '</header>\n<main id="contenido" tabindex="-1">\n<nav id="tabs">\n'
                 '<button class="active" data-tab="sim">📝 Simulacro</button>\n' + (f'<button data-tab="extra">{XT.get("icon", "⚡")} {esc(XT.get("tab", "Bloque D"))}</button>\n' if XT else '') +
                 '<button data-tab="crit">📏 Criterios</button>\n</nav>\n'
                 '<section class="panel active" id="sim"><h2>Simulacro completo</h2><div id="simApp"></div></section>\n'
                 + (f'<section class="panel" id="extra"><h2>{esc(XT["name"])}</h2><div id="extraApp"></div></section>\n' if XT else '') +
                 '<section class="panel" id="crit"><h2>Estructura y criterios</h2><div id="critApp"></div></section>\n')
    page += (f'</main>\n<footer>{esc(PLATFORM["name"])}<br>{LICENSE_HTML}{FX_PIE}</footer>\n' + FX_OFICIALES)
    pcfg = {'subject': subj['id'], 'lab': 'pau', 'mode': mode, 'sw': up + 'sw.js' if mode == 'pwa' else None, 'scope': up if mode == 'pwa' else None}
    blocks = ['window.PLAT={cfg:' + js(pcfg) + '};\n' + core('plat.js') + core('nav.js'),
              'window.PAU_CFG=' + js(cfg).replace('</', '<\\/') + ';\nwindow.PAU_DATA=' + data.replace('</', '<\\/') + ';\nwindow.PAU_CONVS=' + js(pau_convs(subj, sdir)).replace('</', '<\\/') + ';\n' + core('pau_auto.js') + core('pau_conv.js') + core('pau_store.js') + core('pau.js'),
              core('settings.js') + core('backup.js') + core('sketchy.js') + core('chart.js'), core('fuentes.js'), core('pwa.js')]
    if mode == 'pwa' and vista == 'alumnado': blocks.append(core('contexto_f1.js'))
    for block in blocks:
        page += '<script>\n' + block.rstrip('\n') + '\n</script>\n'
    return page + '</body></html>\n'

PAU_CARD = ('<article class="pt-card pt-pau"><h3><span class="pt-ic">📝</span>Simulacro PAU completo</h3><div class="pt-chips"><span class="pt-chip ok">Nuevo</span>'
            '<span class="pt-chip">4 ejercicios · 90 minutos</span></div><p>El examen entero con la estructura del modelo de la UCLM: eliges opción, resuelves en papel '
            'con cuenta atrás y te corriges por apartados con los criterios oficiales.</p>'
            '<div class="pt-act"><a class="btn primary" href="pau/">Hacer un simulacro</a></div></article>')

# ------------------------------------------------------------------ índice del buscador y estadísticas para el portal
def search_index(sdir):
    """Devuelve (índice JSON, [(laboratorio, motivo)]). Un laboratorio que no se puede indexar no impide indexar los demás,
    pero se devuelve como fallo: el build lo trata igual que un laboratorio que no compila."""
    r = subprocess.run(['node', os.path.join(ROOT, 'tools', 'search_index.js'), sdir], capture_output=True, text=True)
    if r.returncode: sys.exit('search_index.js falló:\n' + r.stderr)
    errores = [tuple(l.split('\t', 2)[1:]) for l in r.stderr.splitlines() if l.startswith('SEARCH_INDEX_ERROR\t') and l.count('\t') >= 2]
    return r.stdout, errores

def filtrar_indice(idx, excluir):
    """Quita del índice del buscador (JSON) los laboratorios excluidos; sin exclusiones devuelve el texto tal cual (artefactos idénticos)."""
    if not excluir: return idx
    d = json.loads(idx)
    d['labs'] = {k: v for k, v in (d.get('labs') or {}).items() if k not in excluir}
    d['docs'] = [x for x in d.get('docs', []) if x.get('l') not in excluir]
    return json.dumps(d, ensure_ascii=False, separators=(',', ':'))

def stats(lab_dir):
    r = subprocess.run(['node', os.path.join(ROOT, 'tools', 'stats.js'), lab_dir], capture_output=True, text=True)
    if r.returncode: sys.exit('stats.js falló:\n' + r.stderr)
    return json.loads(r.stdout)

# ------------------------------------------------------------------ portales
PORTAL_JS = r"""
(function(){
 const rd=k=>{try{const v=localStorage.getItem(k);return v==null?null:JSON.parse(v)}catch(_){return null}};
 const leg=(l,k)=>l.legacy&&l.legacy[k]?rd(l.legacy[k]):null;
 const rows=[];
 document.querySelectorAll('[data-prog]').forEach(el=>{
  const l=JSON.parse(el.dataset.prog),ns=l.subject+'.'+l.id+'.';
  const th=rd(ns+'theory')||leg(l,'theory')||{},best=rd(ns+'best')||leg(l,'best')||{};
  const nd=Object.values(th).filter(Boolean).length,sc=Object.values(best);
  const avg=sc.length?sc.reduce((a,b)=>a+b,0)/sc.length:null;
  el.innerHTML=`<div class="pt-bar"><i style="width:${Math.round(nd/l.sections*100)}%"></i></div>
  <div>Teoría: <b>${nd}</b> de ${l.sections} apartados · Tests hechos: <b>${sc.length}</b>${avg!=null?' · media <b>'+avg.toLocaleString('es-ES',{maximumFractionDigits:1})+'</b>/10':''}</div>`;
  const h=el.closest('.pt-card').querySelector('h3');rows.push({label:h.textContent.replace(h.querySelector('.pt-ic').textContent,'').trim(),
   values:[Math.round(nd/l.sections*100),avg!=null?avg*10:null],text:[nd+'/'+l.sections,avg!=null?avg.toLocaleString('es-ES',{maximumFractionDigits:1})+'/10':'']});
 });
 const pc=document.getElementById('ptChart');if(pc)pc.dataset.chart=JSON.stringify({series:['Teoría estudiada','Nota media de los tests'],max:100,rows});
 const ib=document.getElementById('installBtn');let dip=null;
 if(ib){addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e;ib.hidden=false});ib.addEventListener('click',async()=>{if(!dip)return;dip.prompt();try{await dip.userChoice}catch(_){}dip=null;ib.hidden=true})}
 const sw=document.body.dataset.sw;if(sw&&'serviceWorker' in navigator&&/^https?:$/.test(location.protocol))addEventListener('load',()=>navigator.serviceWorker.register(sw,{scope:document.body.dataset.scope}).catch(()=>{}));
})();
"""

def portal_page(title, desc, up, h1, lead, body, crumb='', extra='', consulta='', sid=None, contexto_f1=False):
    """consulta: ventana de fuentes de consulta (fx_consulta) del portal de una asignatura; el portal raíz no la lleva.
    sid: asignatura del portal (None en el portal raíz, que gestiona las claves de todas)."""
    return (head(title, desc, 'pwa', up, PLATFORM['short']) + '<style>\n' + fonts_css('pwa', up) + CSS_PORTAL + (rd(CORE, 'css', 'contexto_f1.css') if contexto_f1 else '') + '</style>\n</head>\n'
            + body_open(f' data-sw="{up}sw.js" data-scope="{up}"', 'pwa', up) + SKIP + f'<header>\n{crumb}<h1>{h1}</h1>\n<p>{lead}</p>\n' + (FX_CTX if consulta else '') + INSTALL + theme(sid) +
            '</header>\n<main id="contenido" tabindex="-1">\n' + body + '</main>\n<footer>' + esc(PLATFORM['name']) +
            '<br>Material didáctico original de uso educativo. Funciona sin conexión una vez instalado.<br>' + LICENSE_HTML + FX_PIE + '</footer>\n' + FX_OFICIALES + consulta
            + '<script>' + PORTAL_JS + rd(CORE, 'js', 'settings.js') + rd(CORE, 'js', 'backup.js') + rd(CORE, 'js', 'sketchy.js') + rd(CORE, 'js', 'chart.js') + rd(CORE, 'js', 'fuentes.js') + (rd(CORE, 'js', 'contexto_f1.js') if contexto_f1 else '') + '</script>\n' + extra + '</body></html>\n')

UNIDAD = {'corta': 'Bloque', 'titulo': 'Bloques de saberes básicos'}   # asignatura.json puede cambiarla con «unidad» (FP: resultados de aprendizaje)

def lab_card(subj, item, m, st):
    blk = item.get('block', '')
    uni = esc({**UNIDAD, **subj.get('unidad', {})}['corta'])
    if m:  # disponible
        prog = {'subject': subj['id'], 'id': m['id'], 'sections': st.get('sections', 1), 'legacy': m.get('legacy', {})}
        chips = (f'<span class="pt-chip ok">Disponible</span><span class="pt-chip">{uni} {blk} · {esc(subj["blocks"].get(blk, ""))}</span>'
                 f'<span class="pt-chip">Criterio {m.get("criterio", "")}</span>')
        facts = (f'{st.get("sections", 0)} apartados de teoría · {st.get("questions", 0)} preguntas · {st.get("challenges", 0)} retos · '
                 f'{st.get("problems", 0)} problemas ' + ('tipo PAU' if subj.get('pau') else 'resueltos'))
        return (f'<article class="pt-card"><h3><span class="pt-ic">{m["icon"]}</span>{esc(m["short"])}</h3><div class="pt-chips">{chips}</div>'
                f'<p>{esc(m["card"])}</p><p class="muted" style="font-size:13px">{facts}</p>'
                f'<div class="pt-prog" data-prog=\'{esc(js(prog))}\'></div>'
                f'<div class="pt-act"><a class="btn primary" href="{m["id"]}/">Abrir</a><a class="btn" href="{m["id"]}/#teoria">📖 Teoría</a>'
                f'<a class="btn" href="{m["id"]}/#retos">📝 Retos y test</a></div></article>')
    st_ = item.get('status', 'próximamente')
    chips = (f'<span class="pt-chip {"prep" if st_ == "en preparación" else ""}">{esc(st_.capitalize())}</span>'
             f'<span class="pt-chip">{uni} {blk} · {esc(subj["blocks"].get(blk, ""))}</span>')
    return (f'<article class="pt-card off" aria-disabled="true"><h3><span class="pt-ic">{item.get("icon", "")}</span>{esc(item.get("title") or item.get("short") or item["id"])}</h3>'
            f'<div class="pt-chips">{chips}</div><p>{esc(item.get("card", ""))}</p></article>')

# ------------------------------------------------------------------ descargas para el aula virtual (SCORM 1.2)
MANIFEST = """<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="labs-tecnologia-clm-{id}" version="1.0" xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2" xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
 <metadata><schema>ADL SCORM</schema><schemaversion>1.2</schemaversion></metadata>
 <organizations default="org1"><organization identifier="org1"><title>{title}</title><item identifier="item1" identifierref="res1" isvisible="true"><title>{title}</title></item></organization></organizations>
 <resources><resource identifier="res1" type="webcontent" adlcp:scormtype="sco" href="index.html"><file href="index.html"/></resource></resources>
</manifest>
"""
def scorm_zip(path, ident, title, page):
    """El HTML de un solo archivo como paquete SCORM 1.2: se sube tal cual (sin descomprimir) como actividad SCORM."""
    page = page.replace('</body></html>', '<script>\n' + core('scorm.js').rstrip('\n') + '\n</script>\n</body></html>')
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED) as z:
        z.writestr('imsmanifest.xml', MANIFEST.format(id=ident, title=html.escape(title)))
        z.writestr('index.html', page)

# ------------------------------------------------------------------ F2.3: página de consulta para el profesorado
def tema_f2(css_pagina, up):
    """Sistema visual común para las páginas estáticas de F2 (profesorado y calculadora): seis estilos, siete paletas y el selector
    compartido (skin.js, rough.js, settings.js y sketchy.js, incluidos en la página; sin plat.js, PLAT.store ni lógica del alumnado).
    skin.js solo persiste plat.style y plat.palette. Devuelve (css, apertura de <body>, widget del selector, script del selector, directivas CSP):
    cada huella se calcula sobre el texto emitido de cada bloque, así que no puede divergir de él."""
    css = fonts_css('pwa', up) + CSS_PORTAL + css_pagina + rd(SRC, 'f2', 'profesorado-temas.css')
    body = body_open(mode='single')
    ajustes = rd(CORE, 'js', 'settings.js') + rd(CORE, 'js', 'sketchy.js')
    widget = re.sub(r' data-keys="[^"]*"', ' data-keys=""', THEME)   # sin copia de «Tu progreso»: estas páginas no guardan datos funcionales
    sha = lambda s: "'sha256-" + base64.b64encode(hashlib.sha256(s.encode('utf-8')).digest()).decode() + "'"
    scripts = re.findall(r'<script>(.*?)</script>', body, re.S)
    return css, body, widget, ajustes, scripts, sha

def validar_catalogo_f2(cat):
    """Validador del catálogo de una página F2: el específico de TI II (tools/validar_curriculo.py) para clm-d83-2022.ti, como hasta
    ahora, y el estructural común (tools/validar_catalogos.py) para el resto de catálogos (DSDO-7). Devuelve (errores, avisos)."""
    if cat.get('id') == 'clm-d83-2022.ti':
        from validar_curriculo import validate
    else:
        from validar_catalogos import validate
    return validate(cat)

def datos_avisos(subj, sdir):
    """Avisos para el profesorado (src/<asignatura>/f2/avisos.json) ya validados, con el lugar legible y la huella de su texto.
    None si la asignatura no tiene. Solo salen los pendientes: los cerrados se conservan en el archivo de origen."""
    p = os.path.join(sdir, 'f2', 'avisos.json')
    if not os.path.exists(p): return None
    import validar_avisos as va
    try:
        d = json.loads(rd(p)); errs = va.validar(d, subj['id'], SRC)
    except (OSError, ValueError, KeyError) as e: sys.exit(f'Avisos de {subj["id"]}: no se pueden leer ({e})')
    if errs: sys.exit(f'Avisos de {subj["id"]} no válidos:\n  ' + '\n  '.join(errs))
    out = []
    for a in d['avisos']:
        if a['estado'] != 'pendiente': continue
        txt = '|'.join(a[k] for k in ('tipo', *va.TEXTOS))
        out.append({k: v for k, v in a.items() if k != 'estado'} | {'donde': va.lugar_legible(a, subj['id'], SRC), 'h': hashlib.sha256(txt.encode()).hexdigest()[:8]})
    return {'sid': subj['id'], 'version': d['version'], 'tipos': d['tipos'], 'avisos': out}

AVISO_TIPO = {'clase': 'Conviene resolverlo antes de usar esa parte con el alumnado.', 'criterio': 'Hay una respuesta o un límite propuesto que puedes cambiar.',
              'dato': 'Es una cifra aproximada: compárala con la tuya.', 'caduca': 'Puede quedarse antiguo: la marca de revisado vale un curso.'}
def build_avisos(subj, sdir, d):
    """Página estática <asignatura>/profesorado/avisos/: todos los avisos en el HTML, con filtros por laboratorio, tipo y estado.
    Solo guarda, en el navegador, qué avisos se han marcado como revisados (src/f2/avisos_comun.js). Sin red (connect-src 'none')."""
    css = rd(SRC, 'f2', 'profesorado.css') + rd(SRC, 'f2', 'avisos.css')
    code = rd(SRC, 'f2', 'avisos_comun.js') + rd(SRC, 'f2', 'avisos.js')
    fx_js = rd(CORE, 'js', 'fuentes.js')
    theme_css, theme_body, theme_widget, settings_code, body_scripts, sha = tema_f2(css, '../../../')
    csp = (f"default-src 'none'; script-src {' '.join(sha(x) for x in body_scripts)} {sha(code)} {sha(fx_js)} {sha(settings_code)}; "
           f"style-src {sha(theme_css)}; font-src 'self'; img-src 'self' data:; manifest-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'")
    grupos = [('general', 'Toda la asignatura', None)]
    for i in subj['labs']:
        try: m = json.loads(rd(sdir, i['id'], 'lab.json'))
        except (OSError, ValueError): continue
        grupos.append((i['id'], f'{m.get("icon", "")} {m["short"]}'.strip(), i['id']))
    tag = lambda t: f'<span class="tag tipo t-{t}">{esc(d["tipos"][t])}</span>'
    def tarjeta(a):
        return (f'<article class="card aviso" id="{a["id"]}"><div class="cab">{tag(a["tipo"])}' + (f'<span class="ref">{esc(a["donde"])}</span>' if a['donde'] else '') +
                f'<span class="id">{a["id"]}</span></div><h3>{esc(a["titulo"])}</h3>'
                f'<dl class="def"><dt>Qué revisar</dt><dd>{esc(a["revisar"])}</dd><dt>Por qué</dt><dd>{esc(a["motivo"])}</dd><dt>Compáralo con</dt><dd>{esc(a["comparar"])}</dd></dl>'
                f'<div class="pie"><label class="rev"><input type="checkbox" aria-label="Revisado: {esc(a["titulo"])}"> Revisado</label></div></article>\n')
    cuerpo = ''
    for k, n, lab in grupos:
        l = [a for a in d['avisos'] if a['lab'] == lab]
        if l: cuerpo += (f'<section class="grupo" aria-labelledby="g-{k}"><h2 id="g-{k}">{esc(n)}</h2>' +
                         (f'<p><a href="../../{lab}/?educapp_context=f2">Abrir el laboratorio</a></p>' if lab else '') + '\n' + ''.join(map(tarjeta, l)) + '</section>\n')
    op = lambda i, t, todo, l: f'<label for="{i}">{t}<select id="{i}" autocomplete="off"><option value="">{todo}</option>' + ''.join(f'<option value="{v}">{esc(n)}</option>' for v, n in l) + '</select></label>'
    cuenta = lambda f: sum(map(f, d['avisos']))
    title = f'Avisos para el profesorado · {subj["name"]}'
    lic = (f'© 2026 {esc(LIC["holder"])} · Licencia <a href="{LIC["url"]}" rel="license">{LIC["name"]}</a>' if LIC else '')
    return (head(f'{title} · {PLATFORM["name"]}', f'Lo que conviene revisar antes de usar en clase los laboratorios de {subj["name"]}.', 'pwa', '../../../', 'Avisos')
            + f'<meta http-equiv="Content-Security-Policy" content="{csp}">\n<style>{theme_css}</style>\n</head>\n' + theme_body +
            '<a class="skip" href="#contenido">Saltar al contenido</a>\n'
            f'<header>\n{theme_widget}<p class="crumb"><a href="../../../Docencia/F2/">← Herramientas docentes</a></p>\n<h1>Avisos para el profesorado</h1>\n'
            f'<p>{esc(subj["name"])} · {esc(subj["course"])}. Reúne lo que necesita tu revisión en los laboratorios: qué mirar, por qué y con qué compararlo.</p>\n'
            '</header>\n<main id="contenido" tabindex="-1">\n'
            '<ul class="leyenda">' + ''.join(f'<li>{tag(t)} {AVISO_TIPO[t]}</li>' for t in d['tipos']) + '</ul>\n'
            '<section class="tools no-print" aria-label="Filtros e impresión">\n<div class="filters">\n'
            + op('f-lab', 'Laboratorio', 'Todos', [(k, f'{n} ({cuenta(lambda a: a["lab"] == lab)})') for k, n, lab in grupos if cuenta(lambda a: a['lab'] == lab)])
            + op('f-tipo', 'Tipo', 'Todos', [(t, f'{n} ({cuenta(lambda a: a["tipo"] == t)})') for t, n in d['tipos'].items()])
            + op('f-estado', 'Estado', 'Todos', [('falta', 'Sin revisar'), ('hecho', 'Revisados')]) +
            '</div>\n<div class="actions"><button class="btn" type="button" id="f-limpiar">Quitar filtros</button><button class="btn" type="button" id="imprimir">Imprimir la vista</button></div>\n'
            '<p class="status" id="estado" role="status" aria-live="polite"></p>\n</section>\n' + cuerpo +
            '<p id="vacio" class="note" hidden>No hay avisos con esos filtros.</p>\n'
            '<p class="note">«Revisado» se guarda solo en este navegador: no lo ve nadie más y se pierde si borras sus datos. Esta página es pública.</p>\n</main>\n'
            f'<footer>{esc(PLATFORM["name"])} · Avisos v{esc(d["version"])}. Datos: <code>src/{subj["id"]}/f2/avisos.json</code>.<br>{lic}{FX_PIE}</footer>\n' + FX_OFICIALES +
            '<script type="application/json" id="f2-avisos">' + js({'sid': d['sid'], 'avisos': [{k: a[k] for k in ('id', 'lab', 'tipo', 'h')} for a in d['avisos']]}).replace('<', '\\u003c') + '</script>\n'
            f'<script>{code}</script>\n<script>{fx_js}</script>\n<script>{settings_code}</script>\n</body></html>\n')

def es_catalogo_fp(cat):
    """Un catálogo es de FP si sus criterios dependen de resultados de aprendizaje (RA) en lugar de competencias específicas."""
    return any(e.get('tipo') == 'resultado-aprendizaje' for e in cat['elementos'])

def codigo_fp(code, archivo, sid):
    """Código de una página F2 para FP: el común con las sustituciones de src/f2/<archivo>. Cada texto de origen debe aparecer exactamente
    una vez; si no, el build se detiene. «desde»/«hasta» delimitan un tramo (sin incluir «hasta»). Las demás asignaturas no pasan por aquí."""
    fp = json.loads(rd(SRC, 'f2', archivo))
    if fp.get('esquema') not in ('educapp.f2.profesorado-fp.v1', 'educapp.f2.sustituciones-fp.v1') or not fp.get('sustituciones'): sys.exit(f'F2.3: src/f2/{archivo} no es válido')
    for x in fp['sustituciones']:
        for k in ('de', 'desde', 'hasta'):
            n = code.count(x[k]) if k in x else 1
            if n != 1: sys.exit(f'F2.3: src/f2/{archivo}: «{x["motivo"]}»: el texto de origen aparece {n} veces en el código común (debe ser 1)')
        ini = code.index(x['de'] if 'de' in x else x['desde'])
        fin = ini + len(x['de']) if 'de' in x else code.index(x['hasta'])
        if fin < ini: sys.exit(f'F2.3: src/f2/{archivo}: «{x["motivo"]}»: «hasta» va antes que «desde»')
        code = code[:ini] + x['a'].replace('{SID}', sid.upper()) + code[fin:]
    return code

def build_profesorado(subj, sdir):
    """Página estática tei2/profesorado/ (F2.3). Solo existe si la asignatura tiene src/<asignatura>/f2/correspondencias.json.
    Embebe sin transformar el catálogo curricular (src/curriculo/<norma>/<materia>.json, deducido del id de los elementos)
    y las correspondencias, validados antes con los validadores de F2.1/F2.2; de cada laboratorio solo toma nombre e icono
    (lab.json) y bloque (asignatura.json), para mostrarlos y enlazarlos. Reutiliza solo el sistema visual común (skin.js, settings.js y sketchy.js; skin.js persiste únicamente
    plat.style y plat.palette); no carga plat.js ni PLAT.store ni lógica funcional del alumnado. Devuelve el HTML o None."""
    cp = os.path.join(sdir, 'f2', 'correspondencias.json')
    if not os.path.exists(cp): return None
    from validar_correspondencias import validate as validar_corr, load_labs
    from validar_fuentes import load_registry, validate as validar_fuentes, legacy_sources
    corr_b = open(cp, 'rb').read(); corr = json.loads(corr_b)
    ids = {'.'.join(c['elemento'].split('.')[:2]) for c in corr['correspondencias']}   # clm-d83-2022.ti.2.cr.4.2 → clm-d83-2022.ti
    if len(ids) != 1: sys.exit('F2.3: las correspondencias no apuntan a un único catálogo')
    cat_id = ids.pop()
    norma, materia = cat_id.split('.')
    kp = os.path.join(SRC, 'curriculo', norma, materia + '.json')
    cat_b = open(kp, 'rb').read(); cat = json.loads(cat_b)
    if cat.get('id') != cat_id: sys.exit(f'F2.3: {kp} no es el catálogo {cat_id}')
    errs, _ = validar_catalogo_f2(cat)
    registro = load_registry(ROOT)
    errs += validar_fuentes(registro)
    if errs: sys.exit('F2.3: datos curriculares/fuentes no válidos:\n  ' + '\n  '.join(errs))
    cat['fuentes'] = legacy_sources(registro, cat_id, cat['fuentes'])
    labs = load_labs(subj, sdir)
    errs += validar_corr(corr, cat, subj, labs)
    if errs: sys.exit('F2.3: datos curriculares no válidos:\n  ' + '\n  '.join(errs))
    datos = {'catalogo': cat, 'correspondencias': corr,
             'laboratorios': {i['id']: {'nombre': labs[i['id']]['short'], 'icono': labs[i['id']].get('icon', ''), 'bloque': i.get('block', '')}
                              for i in subj['labs'] if i['id'] in labs},
             'meta': {'catalogoRuta': os.path.relpath(kp, ROOT).replace(os.sep, '/'), 'correspondenciasRuta': os.path.relpath(cp, ROOT).replace(os.sep, '/'),
                      'huella': hashlib.sha256(cat_b + corr_b).hexdigest()[:12]}}
    # DSDO-7: en las asignaturas sin PAU, el código del bloque se presenta como «Bloque de saberes» (TI II no cambia: no lleva la marca)
    if not subj.get('pau'): datos['meta']['sinPAU'] = True
    css, code = rd(SRC, 'f2', 'profesorado.css'), rd(SRC, 'f2', 'profesorado.js')
    fp = es_catalogo_fp(cat)   # FP (DASP): RA en lugar de competencias y bloques; el resto de asignaturas no cambia
    if fp: code = codigo_fp(code, 'profesorado_fp.json', subj['id'])
    calc_disponible = modelo_motor(cat_id, 'F2.3')['disponible'] if fp else True
    validadas = all(c['estado'] == 'validada' for c in corr['correspondencias'])
    # Fuentes oficiales (PR-B): la misma ventana y el mismo componente común (src/core/css/fuentes.css, ya dentro de CSS_PORTAL, y
    # src/core/js/fuentes.js: solo abre y cierra el <dialog>, sin almacenamiento ni red). Sin «Fuentes de consulta»: esta página no
    # es una asignatura ni un laboratorio.
    if not FX_OFICIALES: sys.exit('F2.3: falta la ventana de fuentes oficiales (fx_preparar)')
    fx_js = rd(CORE, 'js', 'fuentes.js')
    theme_css, theme_body, theme_widget, settings_code, body_scripts, sha = tema_f2(css, '../../')
    csp = (f"default-src 'none'; script-src {' '.join(sha(x) for x in body_scripts)} {sha(code)} {sha(fx_js)} {sha(settings_code)}; "
           f"style-src {sha(theme_css)}; font-src 'self'; img-src 'self' data:; manifest-src 'self'; "
           "connect-src 'none'; base-uri 'none'; form-action 'none'")
    title = f'Profesorado · {subj["name"]}'
    # licencia sin atributos style (la CSP de la página no admite estilos en línea)
    lic = (f'© 2026 {esc(LIC["holder"])} · Licencia <a href="{LIC["url"]}" rel="license">{LIC["name"]}</a>' if LIC else '')
    f = lambda i, t, opts: f'<label for="{i}">{t}<select id="{i}"><option value="">{opts}</option></select></label>'
    return (head(f'{title} · {PLATFORM["name"]}', f'Mapa curricular de los laboratorios de {subj["name"]} para el profesorado: '
                 f'currículo y correspondencias {"" if validadas else "propuestas "}entre criterios y laboratorios. No es un cuaderno de evaluación.', 'pwa', '../../', 'Profesorado')
            + f'<meta http-equiv="Content-Security-Policy" content="{csp}">\n<style>{theme_css}</style>\n</head>\n' + theme_body +
            '<a class="skip" href="#contenido">Saltar al contenido</a>\n'
            f'<header>\n{theme_widget}<p class="crumb"><a href="../?educapp_context=f2">← {esc(subj["name"])}</a></p>\n<h1>Profesorado · Mapa curricular de los laboratorios</h1>\n'
            f'<p>{esc(subj["name"])} · {esc(subj["course"])} · {esc(subj["region"])}. Consulta el currículo y las correspondencias {"" if validadas else "propuestas "}entre sus criterios '
            'y las actividades de los laboratorios, con sus límites. No es un cuaderno de evaluación ni sustituye a EducamosCLM. No guarda datos funcionales ni envía información; solo conserva en este dispositivo tus preferencias de apariencia.</p>\n'
            + ('<p class="calc-link"><a href="calculadora/">🧮 Calculadora de evaluación por criterios</a> · nota a partir de los criterios y horquillas '
               'por criterio para una nota objetivo (propuestas para el docente, sin guardar datos).</p>\n</header>\n' if not fp else
               '<p class="calc-link"><a href="calculadora/">🧮 Calculadora de evaluación por resultados de aprendizaje</a> · nota de cada RA y del módulo '
               '(propuestas para el docente, sin guardar datos).</p>\n</header>\n' if calc_disponible else
               '<p class="calc-link"><a href="calculadora/">🧮 Calculadora de evaluación</a> · no disponible: el modelo de evaluación está bloqueado.</p>\n</header>\n') +
            '<main id="contenido" tabindex="-1">\n<div class="print-only"><p id="impreso"></p></div>\n'
            '<section class="tools no-print" aria-label="Filtros, impresión y exportación">\n<div class="filters">\n'
            + f('f-criterio', 'Criterio', 'Todos los criterios') + (f('f-bloque', 'Resultado de aprendizaje', 'Todos los RA') if fp else f('f-bloque', 'Bloque', 'Todos los bloques')) + f('f-lab', 'Laboratorio', 'Todos los laboratorios')
            + f('f-estado', 'Estado de la correspondencia', 'Todos los estados') +
            '<label for="f-q">Buscar<input id="f-q" type="search" autocomplete="off" placeholder="Texto, código o identificador"></label>\n</div>\n'
            '<div class="actions"><button class="btn" type="button" id="f-limpiar">Quitar filtros</button>'
            '<button class="btn" type="button" id="imprimir">Imprimir la vista</button>'
            '<button class="btn" type="button" data-csv="corr-filtradas">CSV · correspondencias (vista filtrada)</button>'
            '<button class="btn" type="button" data-csv="corr-todas">CSV · todas las correspondencias</button>'
            '<button class="btn" type="button" data-csv="curriculo">CSV · currículo</button>'
            '<button class="btn" type="button" data-csv="scorm">CSV · SCORM</button></div>\n'
            '<p class="status" id="estado" role="status" aria-live="polite"></p>\n</section>\n'
            '<div id="tabs" role="tablist" aria-label="Vistas"></div>\n<div id="vistas"></div>\n</main>\n'
            f'<footer>{esc(PLATFORM["name"])} · F2.3, consulta para el profesorado. Datos: <code>{esc(datos["meta"]["catalogoRuta"])}</code> y '
            f'<code>{esc(datos["meta"]["correspondenciasRuta"])}</code>.<br>{lic}{FX_PIE}</footer>\n' + FX_OFICIALES +
            '<script type="application/json" id="f2-datos">' + js(datos).replace('<', '\\u003c') + '</script>\n'
            f'<script>{code}</script>\n<script>{fx_js}</script>\n<script>{settings_code}</script>\n</body></html>\n')

# EV-B1: modelo de evaluación de las páginas del motor, resuelto desde el inventario docente (tools/inventario_docencia.py) por el
# catálogo de la página. Cada página está ligada a un único catálogo, así que el modelo no se guarda en los casos: se deduce del
# catálogo que ya llevan. «pendiente» bloquea la calculadora. EV-D2: el modelo de FP tiene su propio cálculo (src/f2/motor/fp.js) y solo se
# aplica a catálogos con resultados de aprendizaje; en cualquier otro, bloquea.
MODELOS_MOTOR_DISPONIBLES = ('competencial', 'fp_resultados_aprendizaje')
ETIQUETAS_MODELO = {
    'competencial': 'Competencial (competencias específicas → criterios de evaluación)',
    'fp_resultados_aprendizaje': 'FP (resultados de aprendizaje → criterios de evaluación)',
    'pendiente': 'Pendiente de asignar',
}
MOTIVOS_BLOQUEO = {
    'pendiente': 'El modelo de evaluación de esta asignatura está pendiente de asignar en el inventario docente. '
                 'La calculadora queda bloqueada hasta que se asigne; no se elige un modelo por defecto.',
    'fp_resultados_aprendizaje': 'Modelo no aplicable: el cálculo de FP necesita un catálogo con resultados de aprendizaje y el de esta página no los '
                                 'tiene. La calculadora queda bloqueada para no aplicar reglas de otro modelo.',
}

def modelo_motor(cat_id, etq):
    """Modelo de evaluación del catálogo cat_id según el inventario docente: {id, etiqueta, disponible, motivo, asignatura, curso}."""
    fila = next((f for f in INVENTARIO_DOCENCIA.get('asignaturas', []) if f.get('id') == cat_id), None)
    if fila is None: sys.exit(f'{etq}: el catálogo {cat_id} no figura en el inventario docente')
    modelo = fila['modelo_evaluacion']
    if modelo not in ETIQUETAS_MODELO: sys.exit(f'{etq}: modelo de evaluación sin etiqueta: {modelo}')
    disponible = modelo in MODELOS_MOTOR_DISPONIBLES
    if modelo == 'fp_resultados_aprendizaje':
        norma, materia = cat_id.split('.'); disponible = disponible and es_catalogo_fp(json.loads(rd(SRC, 'curriculo', norma, materia + '.json')))
    return {'id': modelo, 'etiqueta': ETIQUETAS_MODELO[modelo], 'disponible': disponible,
            'motivo': '' if disponible else MOTIVOS_BLOQUEO[modelo],
            'asignatura': fila['asignatura'], 'curso': inv_docencia.etiqueta_curso(fila)}

def bloque_modelo(m):
    """Aviso visible del modelo activo y de por qué se ha seleccionado (sin elección silenciosa)."""
    html_m = (f'<div class="note" id="modelo-evaluacion" data-modelo="{esc(m["id"])}" data-disponible="{"si" if m["disponible"] else "no"}">'
              f'<p><strong>Modelo de evaluación:</strong> {esc(m["etiqueta"])}. Asignado por el inventario docente a '
              f'{esc(m["asignatura"])} ({esc(m["curso"])}). Los casos guardados usan el modelo de su catálogo.</p></div>\n')
    if not m['disponible']:
        html_m += f'<div class="warn" id="modelo-bloqueo" role="alert"><p><strong>Cálculo bloqueado.</strong> {esc(m["motivo"])}</p></div>\n'
    return html_m

def datos_motor(subj, sdir, etq):
    """Datos del catálogo para las páginas del motor de evaluación (calculadora y Mis evaluaciones). El catálogo, deducido de las
    correspondencias de F2.3 y validado antes, aporta sin transformar id, código, padre y texto de competencias y criterios.
    etq: prefijo de los mensajes de error. Devuelve None si la asignatura no tiene src/<asignatura>/f2/."""
    cp = os.path.join(sdir, 'f2', 'correspondencias.json')
    if not os.path.exists(cp): return None
    ids = {'.'.join(c['elemento'].split('.')[:2]) for c in json.loads(rd(cp))['correspondencias']}
    if len(ids) != 1: sys.exit(f'{etq}: las correspondencias no apuntan a un único catálogo')
    cat_id = ids.pop(); norma, materia = cat_id.split('.')
    kp = os.path.join(SRC, 'curriculo', norma, materia + '.json')
    cat_b = open(kp, 'rb').read(); cat = json.loads(cat_b)
    if cat.get('id') != cat_id: sys.exit(f'{etq}: {kp} no es el catálogo {cat_id}')
    errs, _ = validar_catalogo_f2(cat)
    if errs: sys.exit(f'{etq}: catálogo no válido:\n  ' + '\n  '.join(errs))
    campos = lambda e: {k: e.get(k) for k in ('id', 'codigo', 'padre', 'texto')}
    datos = {'catalogo': {'id': cat['id'], 'version': cat['version'], 'estado': cat['estado']},
             'competencias': [campos(e) for e in cat['elementos'] if e['tipo'] in ('competencia', 'resultado-aprendizaje')],   # en FP, los RA
             'criterios': [campos(e) for e in cat['elementos'] if e['tipo'] == 'criterio'],
             'meta': {'catalogoRuta': os.path.relpath(kp, ROOT).replace(os.sep, '/'), 'huella': hashlib.sha256(cat_b).hexdigest()[:12]}}
    if not datos['criterios']: sys.exit(f'{etq}: el catálogo {cat_id} no tiene criterios')
    datos['modelo'] = modelo_motor(cat_id, etq)
    datos['inclusion'] = inclusion_libro(etq)
    return datos

def inclusion_libro(etq):
    """M6-C2: catálogo orientativo de la hoja Inclusión (src/f2/inclusion.json) con sus fuentes resueltas en el registro común.
    Valida el esquema y que toda fuente citada exista en src/curriculo/fuentes.json; no contiene datos de alumnado."""
    inc = json.loads(rd(SRC, 'f2', 'inclusion.json'))
    if inc.get('esquema') != 'educapp.inclusion.v1': sys.exit(f'{etq}: src/f2/inclusion.json no es educapp.inclusion.v1')
    reg = {f['id']: f for f in load_registry(ROOT)['fuentes']}
    def fuentes(ids, donde):
        faltan = [i for i in ids if i not in reg]
        if faltan: sys.exit(f'{etq}: src/f2/inclusion.json cita fuentes que no están en el registro ({donde}): {faltan}')
        return [{'id': i, 'titulo': reg[i]['titulo'], 'url': reg[i].get('urlOficial', '')} for i in ids]
    areas, vistos = [], set()
    for a in inc.get('areas', []):
        campos_ = ('id', 'titulo', 'barreras', 'acceso', 'metodologia', 'evaluacion')
        if any(not isinstance(a.get(k), str) or not a[k].strip() for k in campos_) or a['id'] in vistos:
            sys.exit(f'{etq}: src/f2/inclusion.json: área incompleta o repetida ({a.get("id")})')
        vistos.add(a['id']); areas.append({**{k: a[k] for k in campos_}, 'fuentes': fuentes(a.get('fuentes', []), a['id'])})
    if not areas: sys.exit(f'{etq}: src/f2/inclusion.json no tiene áreas')
    cautelas = [{'texto': c['texto'], 'fuentes': fuentes(c.get('fuentes', []), 'cautelas')} for c in inc.get('cautelas', [])]
    return {'version': inc['version'], 'nota': inc['nota'], 'cautelas': cautelas, 'areas': areas}

NOMBRE_PLANTILLA = '{SID}_plantilla_evaluacion_criterios.xlsx'
def generar_libro_xlsx(datos):
    """M6-A1: .xlsx de la plantilla con src/f2/motor/libro_xlsx.js (node + zlib de node). Determinista."""
    import tempfile
    with tempfile.TemporaryDirectory() as tmp:
        dp, out = os.path.join(tmp, 'datos.json'), os.path.join(tmp, 'plantilla.xlsx')
        with open(dp, 'w', encoding='utf-8') as fh: json.dump(datos, fh, ensure_ascii=False)
        r = subprocess.run(['node', os.path.join(ROOT, 'tools', 'gen_libro_xlsx.js'), dp, out], capture_output=True, text=True)
        if r.returncode != 0: sys.exit(f'Plantilla .xlsx: node falló: {r.stderr.strip()[:500]}')
        with open(out, 'rb') as fh: return fh.read()

def build_calculadora_fp(subj, datos):
    """EV-D2: calculadora por resultados de aprendizaje (src/f2/calculadora_fp.js, src/f2/motor/fp.js), solo para catálogos de FP. Misma
    política que build_calculadora: sin red, sin guardar datos y con el sistema visual común. Genera también la plantilla .xlsx de FP (src/f2/motor/libro_fp.js). Devuelve (html, nombre_xlsx, bytes_xlsx)."""
    if not FX_OFICIALES: sys.exit('Calculadora F2: falta la ventana de fuentes oficiales (fx_preparar)')
    codigo = [rd(SRC, 'f2', 'motor', 'caso.js'), rd(SRC, 'f2', 'motor', 'fp.js'), rd(SRC, 'f2', 'motor', 'caso_fp.js'), rd(SRC, 'f2', 'calculadora_fp.js')]
    fx_js = rd(CORE, 'js', 'fuentes.js')
    theme_css, theme_body, theme_widget, settings_code, body_scripts, sha = tema_f2(rd(SRC, 'f2', 'calculadora.css') + rd(SRC, 'f2', 'calculadora_fp.css'), '../../../')
    csp = (f"default-src 'none'; script-src {' '.join(sha(x) for x in [*body_scripts, *codigo, fx_js, settings_code])}; "
           f"style-src {sha(theme_css)}; font-src 'self'; img-src 'self' data:; manifest-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'")
    lic = (f'© 2026 {esc(LIC["holder"])} · Licencia <a href="{LIC["url"]}" rel="license">{LIC["name"]}</a>' if LIC else '')
    estado = datos['catalogo']['estado']
    pagina = {k: datos[k] for k in ('catalogo', 'competencias', 'criterios', 'meta', 'modelo')}   # sin el catálogo de inclusión, que FP no usa
    xlsx_nombre = NOMBRE_PLANTILLA.format(SID=subj['id'].upper()); xlsx = generar_libro_xlsx(pagina)
    return (head(f'Calculadora de evaluación · {subj["name"]} · {PLATFORM["name"]}', f'Calculadora para el profesorado de {subj["name"]}: nota de cada '
                 'resultado de aprendizaje y del módulo. No es un cuaderno de evaluación.', 'pwa', '../../../', 'Calculadora')
            + f'<meta http-equiv="Content-Security-Policy" content="{csp}">\n<style>{theme_css}</style>\n</head>\n' + theme_body +
            '<a class="skip" href="#contenido">Saltar al contenido</a>\n'
            f'<header>\n{theme_widget}<p class="crumb"><a href="../">← Profesorado · {esc(subj["name"])}</a></p>\n<h1>Calculadora por resultados de aprendizaje</h1>\n'
            f'<p>{esc(subj["name"])} · {esc(subj["course"])} · {esc(subj["region"])}. Calcula la nota de cada RA a partir de sus criterios y la del módulo a partir de '
            'sus RA. Es una propuesta, no una calificación oficial: decides tú. No guarda ni envía nada; al cerrarla se pierde lo escrito.</p>\n'
            '<p class="calc-link"><a href="../evaluaciones/">📁 Mis evaluaciones</a> · configuraciones y escenarios guardados en este navegador.</p>\n</header>\n'
            '<main id="contenido" tabindex="-1">\n'
            + ('' if estado == 'publicado' else f'<div class="warn"><p><strong>Catálogo en estado «{esc(estado)}».</strong> Sus elementos pueden cambiar hasta su publicación.</p></div>\n')
            + bloque_modelo(datos['modelo']) +
            '<div id="caso-aviso" role="status" hidden></div>\n'
            '<section class="panel active" aria-labelledby="h-res"><h2 id="h-res">Resultado del módulo</h2>\n<p class="estado" id="r-estado"></p>\n'
            '<p class="sr-only" id="estado-sr" role="status" aria-live="polite"></p>\n<div class="cifras" id="r-cifras"></div>\n'
            '<div id="r-avisos-w" hidden><h3>Avisos</h3><ul class="avisos" id="r-avisos"></ul></div>\n'
            '<div class="actions no-print"><a class="btn" id="b-guardar" href="../evaluaciones/">💾 Guardar en Mis evaluaciones</a></div>\n'
            '<p class="muted">Al guardar podrás ponerle un nombre. No escribas nombres de personas: usa, por ejemplo, «1.ª evaluación, caso tipo».</p>\n</section>\n'
            '<section class="panel active" aria-labelledby="h-config"><h2 id="h-config">Redondeo y evaluación continua</h2><div id="config"></div></section>\n'
            '<section class="panel active" aria-labelledby="h-ra"><h2 id="h-ra">Resultados de aprendizaje</h2>\n'
            '<p class="muted">Al principio todos los RA pesan lo mismo, y también los criterios dentro de cada RA. Cambia los pesos según tu programación.</p>\n'
            '<p id="accion-aviso" role="alert" hidden></p>\n<div id="lista-ra"></div>\n'
            '<details class="como"><summary>Cómo se calcula</summary>'
            '<p>La nota de un RA es la media de sus criterios según sus pesos. Un criterio sin nota está pendiente y no cuenta como 0. La media del módulo se calcula igual con los RA.</p>'
            '<p>Un RA está superado cuando tú lo marcas; llegar a 5 solo lo sugiere. Desde entonces conserva su nota y no se vuelve a evaluar. Puedes escribir la nota de un RA que ya estaba superado.</p>'
            '<p>El módulo se supera con todos los RA superados, también los que tengan peso 0. Si falta alguno, la nota no pasa de 4.</p>'
            '<p>Reglas tomadas de la Orden 201/2024 y la Orden 55/2026, consultadas en el DOCM. Que en la prueba completa entren también los RA ya superados es una decisión docente: el texto consultado no lo aclara.</p>'
            '</details>\n</section>\n'
            '<section class="panel active" aria-labelledby="h-xlsx"><h2 id="h-xlsx">Plantilla de hoja de cálculo</h2>\n'
            '<p>Las mismas reglas en un archivo .xlsx para todo el grupo (Excel, LibreOffice Calc o Google Sheets): hojas <strong>Configuración</strong> '
            '(redondeo, pesos y RA para la empresa), <strong>Grupo</strong> (notas, RA superados y resultado de cada alumno o alumna) y '
            '<strong>Alumno</strong> (detalle por RA). Lo que escribas se queda en tu archivo. Usa etiquetas, no nombres.</p>\n'
            f'<p><a href="../../../descargas/{xlsx_nombre}" download id="plantilla-xlsx">⬇ Descargar la plantilla (.xlsx, {max(1, len(xlsx) // 1024)} KB)</a></p>\n</section>\n</main>\n'
            f'<footer>{esc(PLATFORM["name"])} · F2, calculadora de FP (piloto). Criterios: <code>{esc(datos["meta"]["catalogoRuta"])}</code>, '
            f'versión {esc(datos["catalogo"]["version"])} ({esc(estado)}).<br>{lic}{FX_PIE}</footer>\n' + FX_OFICIALES +
            '<script type="application/json" id="f2-calc">' + js(pagina).replace('<', '\\u003c') + '</script>\n'
            + ''.join(f'<script>{x}</script>\n' for x in [*codigo, fx_js, settings_code]) + '</body></html>\n', xlsx_nombre, xlsx)

def build_calculadora(subj, sdir):
    """Página estática tei2/profesorado/calculadora/ (PR-M2): calculadora del motor de evaluación bidireccional
    (src/f2/motor/evaluacion.js) con los criterios del catálogo de la asignatura, el mismo que usa F2.3 (deducido de sus
    correspondencias). Del catálogo, validado antes, toma sin transformar el id, código, padre y texto de competencias y
    criterios. Como F2.3, reutiliza solo el sistema visual común (skin.js, settings.js, sketchy.js): únicamente se persisten plat.style y
    plat.palette; el resto del estado vive en memoria y no hay red.
    PR-M3: con los mismos datos genera la plantilla .xlsx (desde M6-A1, src/f2/motor/libro_xlsx.js vía node), que la página enlaza en descargas/.
    Devuelve (html, nombre_xlsx, bytes_xlsx) o None."""
    datos = datos_motor(subj, sdir, 'Calculadora F2')
    if datos is None: return None
    modelo = datos['modelo']
    if modelo['id'] == 'fp_resultados_aprendizaje' and modelo['disponible']: return build_calculadora_fp(subj, datos)
    # EV-B1: con el modelo pendiente o sin cálculo disponible, la página solo informa (sin motor, sin plantilla): devuelve (html, None, None).
    xlsx_nombre = xlsx = None
    if modelo['disponible']:
        # M6-A1: la plantilla la genera el mismo módulo JS que usará el navegador (src/f2/motor/libro_xlsx.js), vía node.
        xlsx_nombre = NOMBRE_PLANTILLA.format(SID=subj['id'].upper()); xlsx = generar_libro_xlsx(datos)
    xlsx_kb = max(1, len(xlsx) // 1024) if xlsx else 0
    css, code, motor = rd(SRC, 'f2', 'calculadora.css'), rd(SRC, 'f2', 'calculadora.js'), rd(SRC, 'f2', 'motor', 'evaluacion.js')
    caso = rd(SRC, 'f2', 'motor', 'caso.js')   # PR-M4a: formato de intercambio con «Mis evaluaciones» (puro, sin almacenamiento)
    pesos = rd(SRC, 'f2', 'motor', 'pesos.js')   # EV-C2: ponderación directa ↔ jerárquica (F2_PESOS, puro)
    # Fuentes oficiales y sistema visual común: igual que F2.3.
    if not FX_OFICIALES: sys.exit('Calculadora F2: falta la ventana de fuentes oficiales (fx_preparar)')
    fx_js = rd(CORE, 'js', 'fuentes.js')
    theme_css, theme_body, theme_widget, settings_code, body_scripts, sha = tema_f2(css, '../../../')
    scripts_calc = (motor, caso, pesos, code) if modelo['disponible'] else ()
    csp = (f"default-src 'none'; script-src {' '.join(sha(x) for x in body_scripts)} {' '.join(sha(x) for x in scripts_calc)} {sha(fx_js)} {sha(settings_code)}; "
           f"style-src {sha(theme_css)}; font-src 'self'; img-src 'self' data:; manifest-src 'self'; "
           "connect-src 'none'; base-uri 'none'; form-action 'none'")
    lic = (f'© 2026 {esc(LIC["holder"])} · Licencia <a href="{LIC["url"]}" rel="license">{LIC["name"]}</a>' if LIC else '')
    estado = datos['catalogo']['estado']
    aviso_cat = ('' if estado == 'publicado' else
                 f'<div class="warn"><p><strong>Catálogo en estado «{esc(estado)}».</strong> Sus elementos pueden cambiar hasta su publicación.</p></div>\n')
    pie = (f'<footer>{esc(PLATFORM["name"])} · F2, calculadora del motor de evaluación bidireccional (piloto). Criterios: '
           f'<code>{esc(datos["meta"]["catalogoRuta"])}</code>, versión {esc(datos["catalogo"]["version"])} ({esc(estado)}).<br>{lic}{FX_PIE}</footer>\n'
           + FX_OFICIALES)
    if not modelo['disponible']:
        return (head(f'Calculadora de evaluación · {subj["name"]} · {PLATFORM["name"]}', f'Calculadora para el profesorado de {subj["name"]}: '
                     'bloqueada hasta disponer de un modelo de evaluación con cálculo.', 'pwa', '../../../', 'Calculadora')
                + f'<meta http-equiv="Content-Security-Policy" content="{csp}">\n<style>{theme_css}</style>\n</head>\n' + theme_body +
                '<a class="skip" href="#contenido">Saltar al contenido</a>\n'
                f'<header>\n{theme_widget}<p class="crumb"><a href="../">← Profesorado · {esc(subj["name"])}</a></p>\n<h1>Calculadora de evaluación por criterios</h1>\n'
                f'<p>{esc(subj["name"])} · {esc(subj["course"])} · {esc(subj["region"])}.</p>\n</header>\n'
                '<main id="contenido" tabindex="-1">\n' + aviso_cat + bloque_modelo(modelo) + '</main>\n' + pie +
                f'<script>{fx_js}</script>\n<script>{settings_code}</script>\n</body></html>\n'), None, None
    return (head(f'Calculadora de evaluación · {subj["name"]} · {PLATFORM["name"]}', f'Calculadora para el profesorado de {subj["name"]}: '
                 'nota a partir de los criterios de evaluación y horquillas por criterio para una nota objetivo. No es un cuaderno de evaluación.',
                 'pwa', '../../../', 'Calculadora')
            + f'<meta http-equiv="Content-Security-Policy" content="{csp}">\n<style>{theme_css}</style>\n</head>\n' + theme_body +
            '<a class="skip" href="#contenido">Saltar al contenido</a>\n'
            f'<header>\n{theme_widget}<p class="crumb"><a href="../">← Profesorado · {esc(subj["name"])}</a></p>\n<h1>Calculadora de evaluación por criterios</h1>\n'
            f'<p>{esc(subj["name"])} · {esc(subj["course"])} · {esc(subj["region"])}. Calcula la nota a partir de los criterios de evaluación o, '
            'a partir de la nota que consideras que ha alcanzado el alumno, las horquillas compatibles para los criterios pendientes, que se '
            'actualizan al ir fijando valores. Las propuestas no son calificaciones oficiales: decides tú. No guarda datos funcionales ni envía información '
            '(al cerrarla se pierde lo escrito); solo conserva en este dispositivo tus preferencias de apariencia. Para conservar un caso, '
            'usa «Guardar en Mis evaluaciones».</p>\n<p class="calc-link"><a href="../evaluaciones/">📁 Mis evaluaciones</a> · configuraciones y escenarios guardados en este navegador.</p>\n</header>\n'
            '<main id="contenido" tabindex="-1">\n' + aviso_cat + bloque_modelo(modelo) +
            '<div id="caso-aviso" role="status" hidden></div>\n'
            '<div class="note"><p><strong>Pesos iniciales iguales.</strong> Son un punto de partida: ajústalos a los criterios de calificación de '
            'tu programación didáctica. Un criterio con peso 0 no interviene. Puedes ponderar de forma <strong>directa</strong> (peso de cada criterio) '
            'o <strong>jerárquica</strong> (peso de cada competencia y reparto de sus criterios, en %): las dos formas dan el mismo resultado '
            'cuando expresan los mismos pesos.</p></div>\n'
            '<section class="panel active" aria-labelledby="h-config"><h2 id="h-config">Nota objetivo y presentación</h2><div id="config"></div></section>\n'
            '<section class="panel active" aria-labelledby="h-res"><h2 id="h-res">Resultado</h2>\n<p class="estado" id="r-estado"></p>\n'
            '<p class="sr-only" id="estado-sr" role="status" aria-live="polite"></p>\n<div class="cifras" id="r-cifras"></div>\n<div id="r-parcial" hidden></div>\n'
            '<div id="r-avisos-w" hidden><h3>Avisos</h3><ul class="avisos" id="r-avisos"></ul></div>\n'
            '<div class="actions no-print"><a class="btn" id="b-guardar" href="../evaluaciones/">💾 Guardar en Mis evaluaciones</a></div>\n'
            '<p class="muted" id="guardar-ayuda">Abre «Mis evaluaciones» con este caso (pesos, valores y nota objetivo) para ponerle nombre y guardarlo en este navegador. '
            'La calculadora no guarda nada por sí misma. No escribas nombres del alumnado.</p>\n'
            '<details class="como"><summary>Cómo se calcula</summary><p>La nota es la media de los valores de los criterios ponderada por sus pesos. '
            'Para una nota objetivo, la horquilla de cada criterio pendiente es el intervalo de valores con el que el objetivo sigue siendo '
            'alcanzable si los demás pendientes se ajustan entre 0 y 10. Las horquillas no se pueden usar todas a la vez en su extremo: al fijar '
            'un criterio se recalculan las demás. La propuesta común es el mismo valor para todos los pendientes que acerca la nota al objetivo.</p>'
            '<p>Mientras queden criterios pendientes se muestra además la <strong>nota parcial sobre lo evaluado</strong>: la media ponderada de los criterios '
            'ya evaluados, con sus pesos reescalados a 100 % solo para ese corte. Los pendientes no cuentan como 0 y la ponderación anual no cambia.</p>'
            '<p>Especificación: <code>docs/F2/MOTOR_BIDIRECCIONAL.md</code>.</p></details>\n</section>\n'
            '<section class="panel active" aria-labelledby="h-crit"><h2 id="h-crit">Criterios de evaluación</h2>\n'
            '<table class="tabla"><caption>Peso de cada criterio, valor fijado (de 0 a 10; vacío si está pendiente) y horquilla compatible.</caption>'
            '<thead><tr><th scope="col">Criterio</th><th scope="col">Peso</th><th scope="col">Valor fijado</th><th scope="col">Horquilla</th>'
            '<th scope="col">Situación</th></tr></thead><tbody id="t-criterios"></tbody></table>\n</section>\n'
            '<section class="panel" aria-labelledby="h-xlsx"><h2 id="h-xlsx">Plantilla de hoja de cálculo</h2>\n'
            '<p>Las mismas reglas en un archivo .xlsx (Excel, LibreOffice Calc o Google Sheets), con los criterios de este catálogo: hojas '
            '<strong>Configuración</strong> (pesos e interpretación de la nota), <strong>Grupo</strong> (una fila por alumno o alumna) y '
            '<strong>Alumno</strong> (nota objetivo y horquillas). Los datos que escribas se quedan en tu archivo.</p>\n'
            f'<p><a href="../../../descargas/{xlsx_nombre}" download id="plantilla-xlsx">⬇ Descargar la plantilla (.xlsx, {xlsx_kb} KB)</a></p>\n</section>\n</main>\n'
            f'<footer>{esc(PLATFORM["name"])} · F2, calculadora del motor de evaluación bidireccional (piloto). Criterios: '
            f'<code>{esc(datos["meta"]["catalogoRuta"])}</code>, versión {esc(datos["catalogo"]["version"])} ({esc(estado)}).<br>{lic}{FX_PIE}</footer>\n'
            + FX_OFICIALES +
            '<script type="application/json" id="f2-calc">' + js(datos).replace('<', '\\u003c') + '</script>\n'
            f'<script>{motor}</script>\n<script>{caso}</script>\n<script>{pesos}</script>\n<script>{code}</script>\n<script>{fx_js}</script>\n<script>{settings_code}</script>\n</body></html>\n'), xlsx_nombre, xlsx

def build_evaluaciones(subj, sdir):
    """Página estática tei2/profesorado/evaluaciones/ (PR-M4a): «Mis evaluaciones», configuraciones y escenarios del motor guardados en
    el navegador del docente (src/f2/evaluaciones.js, src/f2/motor/almacen.js). Mismos datos de catálogo que la calculadora. Es la única
    página de F2 que escribe datos funcionales, y solo bajo el prefijo educapp.f2.motor.; la apariencia sigue siendo plat.style y
    plat.palette. Sin red (connect-src 'none'). M6-A3: embebe F2_LIBRO (src/f2/motor/libro_xlsx.js) para descargar cada escenario como
    libro Excel generado en el navegador. Devuelve el html o None."""
    datos = datos_motor(subj, sdir, 'Mis evaluaciones F2')
    if datos is None: return None
    css, code = rd(SRC, 'f2', 'evaluaciones.css'), rd(SRC, 'f2', 'evaluaciones.js')
    motor, caso, almacen, copia, pesos, libro = (rd(SRC, 'f2', 'motor', f) for f in ('evaluacion.js', 'caso.js', 'almacen.js', 'copia.js', 'pesos.js', 'libro_xlsx.js'))
    comunes = [motor, caso, almacen, copia, pesos, libro]
    if datos['modelo']['id'] == 'fp_resultados_aprendizaje' and datos['modelo']['disponible']:   # EV-D2: cálculo y escenario de FP; sin libro .xlsx todavía
        code = codigo_fp(code, 'evaluaciones_fp.json', subj['id']); datos.pop('inclusion')
        comunes = [caso, rd(SRC, 'f2', 'motor', 'fp.js'), rd(SRC, 'f2', 'motor', 'caso_fp.js'), almacen, copia]
    if not FX_OFICIALES: sys.exit('Mis evaluaciones F2: falta la ventana de fuentes oficiales (fx_preparar)')
    fx_js = rd(CORE, 'js', 'fuentes.js')
    theme_css, theme_body, theme_widget, settings_code, body_scripts, sha = tema_f2(css, '../../../')
    csp = (f"default-src 'none'; script-src {' '.join(sha(x) for x in body_scripts)} {' '.join(sha(x) for x in comunes)} {sha(code)} {sha(fx_js)} {sha(settings_code)}; "
           f"style-src {sha(theme_css)}; font-src 'self'; img-src 'self' data:; manifest-src 'self'; "
           "connect-src 'none'; base-uri 'none'; form-action 'none'")
    lic = (f'© 2026 {esc(LIC["holder"])} · Licencia <a href="{LIC["url"]}" rel="license">{LIC["name"]}</a>' if LIC else '')
    estado = datos['catalogo']['estado']
    return (head(f'Mis evaluaciones · {subj["name"]} · {PLATFORM["name"]}', f'Configuraciones y escenarios de evaluación por criterios de {subj["name"]}, '
                 'guardados en este navegador. No es un cuaderno de evaluación.', 'pwa', '../../../', 'Mis evaluaciones')
            + f'<meta http-equiv="Content-Security-Policy" content="{csp}">\n<style>{theme_css}</style>\n</head>\n' + theme_body +
            '<a class="skip" href="#contenido">Saltar al contenido</a>\n'
            f'<header>\n{theme_widget}<p class="crumb"><a href="../">← Profesorado · {esc(subj["name"])}</a></p>\n<h1>Mis evaluaciones</h1>\n'
            f'<p>{esc(subj["name"])} · {esc(subj["course"])} · {esc(subj["region"])}. Configuraciones de pesos y escenarios de la calculadora de evaluación, '
            'guardados <strong>solo en este navegador</strong>: no se envían a ningún servidor ni se sincronizan. Las propuestas no son calificaciones oficiales. '
            'No es un cuaderno de evaluación ni sustituye a EducamosCLM.</p>\n'
            '<p class="calc-link"><a href="../calculadora/">🧮 Ir a la calculadora</a> · crea un caso y pulsa «Guardar en Mis evaluaciones».</p>\n</header>\n'
            '<main id="contenido" tabindex="-1">\n'
            '<div class="note"><p><strong>Privacidad.</strong> No escribas nombres ni datos que identifiquen al alumnado: el motor no los necesita. '
            'Los datos se guardan sin cifrar en este navegador; en un equipo compartido, bórralos al terminar.</p></div>\n'
            + bloque_modelo(datos['modelo']) +
            '<p class="guardado" id="guardado" role="status" aria-live="polite">Los cambios se guardan al confirmarlos.</p>\n'
            '<div class="warn" id="aviso-almacen" hidden></div>\n<div id="contenido-dinamico"></div>\n</main>\n'
            f'<footer>{esc(PLATFORM["name"])} · F2, Mis evaluaciones (piloto). Criterios: <code>{esc(datos["meta"]["catalogoRuta"])}</code>, '
            f'versión {esc(datos["catalogo"]["version"])} ({esc(estado)}).<br>{lic}{FX_PIE}</footer>\n'
            + FX_OFICIALES +
            '<script type="application/json" id="f2-eval">' + js(datos).replace('<', '\\u003c') + '</script>\n'
            + ''.join(f'<script>{x}</script>\n' for x in comunes) +
            f'<script>{code}</script>\n<script>{fx_js}</script>\n<script>{settings_code}</script>\n</body></html>\n')

# ------------------------------------------------------------------ opciones, comprobación previa y distribución
DIST_PUBLICABLE, OUT_PUBLICABLE = DIST, OUT
ID_RE = re.compile(r'^[a-z0-9]+(?:-[a-z0-9]+)*$')
CAMPOS_ASIGNATURA = {'id': str, 'name': str, 'course': str, 'region': str, 'icon': str, 'intro': str, 'blocks': dict, 'labs': list}

SUFIJOS_TEMPORALES = ('.construyendo', '.previa')   # carpetas hermanas de cada destino: construcción y respaldo de la distribución anterior
FIRMA_DIST, FIRMA_OUT = ('sw.js', 'manifest.webmanifest'), ('Plataforma_Laboratorios_PWA.zip',)

def _absoluta(p):
    """Ruta absoluta SIN colapsar «..» (abspath lo haría de forma léxica, y «enlace/../x» no significa lo mismo para el sistema de archivos)."""
    p = p.rstrip('/' + os.sep) or p
    return p if os.path.isabs(p) else os.path.join(os.getcwd(), p)
def _norm(p): return os.path.normcase(os.path.realpath(p))
def _dentro(p, base):
    """p es base o está dentro de base (rutas ya normalizadas: sin «..», sin enlaces, sin barras finales)."""
    return p == base or p.startswith(base.rstrip(os.sep) + os.sep)
def _mismo(a, b):
    try: return os.path.samefile(a, b)
    except OSError: return False
def _dentro_real(p, base):
    """Igual que _dentro pero por identidad de archivo: detecta equivalencias que la comparación de texto no ve
    (sistemas de archivos que no distinguen mayúsculas, montajes enlazados). Solo puede afirmar sobre rutas que existen."""
    q = os.path.realpath(p)
    while True:
        if os.path.exists(q) and os.path.exists(base) and _mismo(q, base): return True
        padre = os.path.dirname(q)
        if padre == q: return False
        q = padre
def solapan(a, b):
    """True si a y b son la misma carpeta, una está dentro de la otra o son equivalentes tras normalizar."""
    na, nb = _norm(a), _norm(b)
    return _dentro(na, nb) or _dentro(nb, na) or _dentro_real(a, b) or _dentro_real(b, a)

def comprobar_destinos(dist, out, validacion, root=None, pub_dist=None, pub_out=None):
    """Motivos por los que los destinos de --dist y --out no son seguros ([] si lo son). Se comprueba ANTES de escribir o borrar nada,
    porque la sustitución elimina el destino anterior.
    Reglas: (1) un build de validación escribe solo fuera del repositorio; (2) un build completo solo puede usar dist/ y out/ (cada uno
    para su función) o carpetas fuera del repositorio; (3) ningún destino es el repositorio, está dentro de él ni lo contiene (así se
    rechazan docs/, tools/, src/, subcarpetas de dist/ u out/ y cualquier carpeta madre del repositorio); (4) dist y out, y sus carpetas
    temporales (.construyendo, .previa), no pueden solaparse; (5) un destino existente y no vacío debe ser una distribución ya generada;
    (6) un destino no puede ser un enlace simbólico. Las rutas se comparan normalizadas (.., enlaces, barras) y por identidad de archivo."""
    root = root or ROOT
    pub = {'--dist': pub_dist or DIST_PUBLICABLE, '--out': pub_out or OUT_PUBLICABLE}
    firma = {'--dist': FIRMA_DIST, '--out': FIRMA_OUT}
    efectivos = {'--dist': dist or pub['--dist'], '--out': out or pub['--out']}
    errs = []
    for nombre, ruta in efectivos.items():
        bruta = _absoluta(ruta)
        if os.path.islink(bruta): errs.append(f'{nombre} {ruta}: es un enlace simbólico'); continue
        es_publicable = not validacion and _norm(ruta) == _norm(pub[nombre])
        if not es_publicable and (solapan(ruta, root)):
            donde = ('es la carpeta del repositorio' if _norm(ruta) == _norm(root) else
                     'contiene el repositorio' if _dentro(_norm(root), _norm(ruta)) else 'está dentro del repositorio')
            errs.append(f'{nombre} {ruta}: {donde}' + ('; un build de validación no puede escribir ahí' if validacion else
                        f'; solo se admite {os.path.relpath(pub[nombre], root)}/ o una carpeta fuera del repositorio'))
            continue
        if os.path.lexists(bruta) and not es_publicable:
            if not os.path.isdir(bruta): errs.append(f'{nombre} {ruta}: existe y no es una carpeta'); continue
            if os.listdir(bruta) and not all(os.path.isfile(os.path.join(bruta, f)) for f in firma[nombre]):
                errs.append(f'{nombre} {ruta}: es una carpeta con contenido que no parece una distribución generada por este build '
                            f'(falta {", ".join(firma[nombre])}); no se sustituye')
    familias = [(f'{n} {r}{suf}', _norm(r) + suf) for n, r in efectivos.items() for suf in ('',) + SUFIJOS_TEMPORALES]
    for i, (na, a) in enumerate(familias):
        for nb, b in familias[i + 1:]:
            if solapan(a, b): errs.append(f'{na} y {nb} se solapan')
    for n, r in efectivos.items():
        for suf in SUFIJOS_TEMPORALES:
            if os.path.islink(_norm(r) + suf): errs.append(f'{n} {r}{suf}: es un enlace simbólico')
    return errs

def opciones(argv):
    """python3 build.py [--subjects a,b] [--dist DIR --out DIR] [--tolerante]

    Sin opciones: distribución completa y publicable en dist/ y out/ (la que usa tools/test_all.sh y publica el CI).
    --subjects o --tolerante generan una distribución de VALIDACIÓN, no publicable: exigen --dist y --out propios, FUERA del
    repositorio (comprobar_destinos), y dejan BUILD_VALIDACION.json en la raíz de la distribución. El modo tolerante solo se activa con
    --tolerante (nunca por variables de entorno): un laboratorio que falla se marca «no disponible» y el build termina con 0."""
    o = {'subjects': None, 'dist': None, 'out': None, 'tolerante': False}
    it = iter(argv)
    for a in it:
        if a == '--tolerante': o['tolerante'] = True
        elif a in ('--subjects', '--dist', '--out'):
            v = next(it, None)
            if not v or v.startswith('--'): sys.exit(f'{a} necesita un valor')
            if a == '--subjects':
                ids = [x.strip() for x in v.split(',')]
                if any(not x for x in ids) or len(set(ids)) != len(ids): sys.exit(f'--subjects no válido: {v!r} (lista separada por comas, sin vacíos ni repetidos)')
                o['subjects'] = ids
            else: o[a[2:]] = _absoluta(v)
        else: sys.exit(f'Opción desconocida: {a}')
    for sid in o['subjects'] or []:
        if sid not in PLATFORM['subjects']: sys.exit(f'Asignatura desconocida: {sid} (platform.json: {", ".join(PLATFORM["subjects"])})')
    o['validacion'] = bool(o['subjects']) or o['tolerante']
    if o['validacion']:
        motivo = '--subjects' if o['subjects'] else '--tolerante'
        if not (o['dist'] and o['out']):
            sys.exit(f'{motivo} genera una distribución de validación (no publicable): indica --dist y --out propios, fuera del repositorio')
    errs = comprobar_destinos(o['dist'], o['out'], o['validacion'])
    if errs: sys.exit('Carpetas de salida no permitidas (no se ha escrito ni borrado nada):\n  ' + '\n  '.join(errs))
    for k in ('dist', 'out'):   # se opera sobre la ruta canónica que se ha comprobado, nunca sobre otra equivalente
        if o[k]: o[k] = os.path.realpath(o[k])
    return o

def validar_asignatura(sid):
    """Comprobación previa de src/<sid>/asignatura.json antes de escribir nada. Devuelve la lista de errores."""
    ruta = os.path.join(SRC, sid, 'asignatura.json')
    try: subj = json.loads(rd(ruta))
    except FileNotFoundError: return [f'falta {os.path.relpath(ruta, ROOT)}']
    except (OSError, ValueError) as e: return [f'{os.path.relpath(ruta, ROOT)} no es JSON válido: {e}']
    if not isinstance(subj, dict): return ['asignatura.json debe ser un objeto JSON']
    errs = [f'falta «{k}» o no es {t.__name__}' for k, t in CAMPOS_ASIGNATURA.items() if not isinstance(subj.get(k), t)]
    if 'accesosDirectos' in subj and not isinstance(subj['accesosDirectos'], bool): errs.append('«accesosDirectos» debe ser true o false')
    if isinstance(subj.get('id'), str) and subj['id'] != sid: errs.append(f'«id» = {subj["id"]!r} no coincide con la carpeta {sid!r}')
    labs = subj.get('labs') if isinstance(subj.get('labs'), list) else []
    if isinstance(subj.get('labs'), list) and not labs: errs.append('«labs» está vacío')
    vistos = set()
    for i, item in enumerate(labs):
        lid = item.get('id') if isinstance(item, dict) else None
        if not isinstance(lid, str) or not ID_RE.match(lid): errs.append(f'labs[{i}]: «id» no válido ({lid!r}); solo minúsculas, cifras y guiones'); continue
        if lid in vistos: errs.append(f'labs[{i}]: «id» repetido ({lid})')
        vistos.add(lid)
    return errs

def comprobacion_previa(sids):
    """Todas las asignaturas pedidas se comprueban antes de tocar ninguna carpeta de salida: un error de configuración
    se diagnostica con el nombre de la asignatura y no deja efectos sobre las demás ni sobre la distribución anterior."""
    malas = [(sid, e) for sid in sids for e in validar_asignatura(sid)]
    if malas:
        print('\nCONFIGURACIÓN DE ASIGNATURA NO VÁLIDA (no se ha escrito nada):', *[f'  {sid}: {e}' for sid, e in malas], sep='\n', file=sys.stderr)
        sys.exit(2)

class SustitucionError(Exception): pass
class ErrorBuscador(Exception): pass

def previas_pendientes(*finales):
    """Respaldos de una sustitución interrumpida (.previa): contienen la última distribución buena y no se borran en silencio."""
    return [f + '.previa' for f in finales if os.path.lexists(f + '.previa')]

def sustituir_juntos(pares, renombrar=None, borrar=None):
    """Sustituye dist/ y out/ como un solo cambio: pares = [(nueva, final), ...] con la carpeta nueva ya completa y hermana de la final
    (misma carpeta madre, mismo sistema de archivos). Pasos: 1) cada destino anterior se aparta a <final>.previa; 2) cada carpeta nueva
    ocupa su sitio; 3) solo entonces se borran los respaldos. Si falla un paso, se devuelve cada carpeta nueva a su sitio temporal y se
    restauran todos los destinos anteriores: nunca queda una distribución nueva junto a una salida antigua.
    Garantía real: cada renombrado es atómico en el sistema de archivos, pero el conjunto no lo es. Una excepción se revierte; una
    interrupción brusca (kill, corte de luz) puede dejar <final>.previa, y el siguiente build se niega a continuar hasta que se resuelva."""
    renombrar, borrar = renombrar or os.replace, borrar or shutil.rmtree   # se resuelven al llamar (las pruebas pueden sustituirlos)
    previas = {final: final + '.previa' for _, final in pares}
    pendientes = [p for p in previas.values() if os.path.lexists(p)]
    if pendientes:
        raise SustitucionError('hay respaldos de una sustitución anterior interrumpida: ' + ', '.join(pendientes) +
                               '. Contienen la última distribución buena; restáurala (renombrándola) o bórrala y repite el build.')
    apartados, instalados = [], []
    try:
        for _, final in pares:
            if os.path.lexists(final):
                renombrar(final, previas[final]); apartados.append(final)
        for nueva, final in pares:
            renombrar(nueva, final); instalados.append((nueva, final))
    except BaseException as e:
        sin_restaurar = []
        for nueva, final in reversed(instalados):
            try: renombrar(final, nueva)
            except OSError as x: sin_restaurar.append(f'no se pudo retirar la nueva {final}: {x}')
        for final in reversed(apartados):
            try: renombrar(previas[final], final)
            except OSError as x: sin_restaurar.append(f'no se pudo restaurar {final} desde {previas[final]}: {x}')
        if sin_restaurar:
            raise SustitucionError('la sustitución falló (' + str(e) + ') y la restauración está INCOMPLETA: ' + '; '.join(sin_restaurar) +
                                   '. La distribución anterior sigue en las carpetas .previa.') from e
        raise
    avisos = []
    for final in previas:
        if os.path.lexists(previas[final]):
            try: borrar(previas[final])
            except OSError as x: avisos.append(f'no se pudo borrar el respaldo {previas[final]}: {x}')
    if avisos: print('AVISO: la distribución nueva está instalada, pero ' + '; '.join(avisos) + '. Bórralo antes del próximo build.', file=sys.stderr)

# ------------------------------------------------------------------ build
def main(argv=()):
    global DIST, OUT
    dist_ini, out_ini = DIST, OUT
    opts = opciones(list(argv))
    sids = opts['subjects'] or PLATFORM['subjects']
    comprobacion_previa(sids)
    destino_dist, destino_out = opts['dist'] or DIST_PUBLICABLE, opts['out'] or OUT_PUBLICABLE
    if previas_pendientes(destino_dist, destino_out):
        sys.exit('Hay respaldos de una sustitución anterior interrumpida: ' + ', '.join(previas_pendientes(destino_dist, destino_out)) +
                 '. Contienen la última distribución buena; restáurala o bórrala y repite el build.')
    if opts['validacion']:
        print(f'BUILD DE VALIDACIÓN (no publicable) · asignaturas: {", ".join(sids)} · tolerante: {"sí" if opts["tolerante"] else "no"} '
              f'· dist: {destino_dist} · out: {destino_out}')
    # Todo se genera en carpetas temporales hermanas y solo sustituye a dist/ y out/ si el build termina bien:
    # un build que falla deja intacta la distribución anterior y no deja artefactos a medias.
    DIST, OUT = destino_dist + '.construyendo', destino_out + '.construyendo'
    try:
        fallos = construir(sids, opts)
        if fallos and not opts['tolerante']:
            sys.exit(1)
        try: sustituir_juntos([(DIST, destino_dist), (OUT, destino_out)])
        except (SustitucionError, OSError) as e: sys.exit(f'No se ha podido sustituir la distribución (se han restaurado los destinos anteriores salvo que se indique lo contrario): {e}')
    finally:
        for tmp in (DIST, OUT):
            if os.path.exists(tmp): shutil.rmtree(tmp, ignore_errors=True)
        DIST, OUT = dist_ini, out_ini

def construir(sids, opts):
    """Genera la distribución en DIST y OUT (carpetas temporales). Devuelve los fallos [(asignatura/laboratorio, motivo)]."""
    generados = []   # «asignatura/laboratorio» realmente generados (para BUILD_VALIDACION.json)
    fallos = []   # un laboratorio roto se anota con su motivo y no se lleva por delante al resto
    def fallo(quien, motivo):
        motivo = ' '.join(l.strip() for l in str(motivo).strip().splitlines() if l.strip())[:300] or 'error'
        fallos.append((quien, motivo)); print(f'  ERROR {quien}: {motivo}', file=sys.stderr)
    fx_preparar()
    for tmp in (DIST, OUT):
        if os.path.exists(tmp): shutil.rmtree(tmp)
    os.makedirs(OUT)
    shutil.copytree(os.path.join(CORE, 'icons'), os.path.join(DIST, 'icons'))
    shutil.copytree(os.path.join(CORE, 'fonts'), os.path.join(DIST, 'fonts'))
    shutil.copytree(os.path.join(CORE, 'vendor'), os.path.join(DIST, 'vendor'), ignore=shutil.ignore_patterns('prism.js'))   # Prism va dentro de cada página que lo usa
    # La PoC es opcional en copias temporales/aisladas del repositorio, pero si está presente
    # debe estar completa. Sigue fuera de los módulos productivos; el portal raíz la enlaza en
    # «Herramientas» solo si se ha publicado.
    demo_src = os.path.join(ROOT, 'poc', 'tin1-electronics')
    demo_required = ('index.html', 'electronics-model.js', 'electronics-ui.js')
    if os.path.isdir(demo_src):
        demo_missing = [name for name in demo_required if not os.path.isfile(os.path.join(demo_src, name))]
        if demo_missing:
            sys.exit('PoC electrónica incompleta; faltan archivos: ' + ', '.join(demo_missing))
        # Copiar también todos los scripts locales declarados por index.html. Así, un nuevo
        # motor o módulo añadido a la página no puede quedarse fuera del artefacto publicado.
        demo_html = rd(demo_src, 'index.html')
        demo_scripts = re.findall(r"""<script\b[^>]*\bsrc=["']([^"']+)["']""", demo_html, re.I)
        demo_files = list(demo_required)
        for asset in demo_scripts:
            if re.match(r'^(?:[a-z]+:|//|/)', asset, re.I) or '..' in asset.split('/'):
                sys.exit('Referencia de script no local o insegura en PoC electrónica: ' + asset)
            if asset not in demo_files:
                demo_files.append(asset)
        demo_missing = [name for name in demo_files if not os.path.isfile(os.path.join(demo_src, name))]
        if demo_missing:
            sys.exit('PoC electrónica incompleta; faltan scripts referenciados: ' + ', '.join(demo_missing))
        demo_dst = os.path.join(DIST, 'poc', 'tin1-electronics')
        for name in demo_files:
            target = os.path.join(demo_dst, name)
            os.makedirs(os.path.dirname(target), exist_ok=True)
            shutil.copy2(os.path.join(demo_src, name), target)
        print('  PoC electrónica: demo independiente ·', ', '.join(demo_files))
    subjects, shortcuts, singles = [], [], []
    docencia_tools = []   # herramientas F2 realmente generadas; alimenta el índice docente sin rutas duplicadas
    for sid in sids:
        sdir = os.path.join(SRC, sid)
        subj = json.loads(rd(sdir, 'asignatura.json'))
        docencia_row = {'sid': sid, 'capacidades': {}}
        accesos = subj.get('accesosDirectos', True)   # false: la asignatura no aporta accesos directos al manifiesto de la PWA (decisión de producto)
        cards, avail, downloads, rotos = [], 0, [], set()
        # El índice del buscador se calcula antes de generar nada: un laboratorio que no se puede indexar se trata igual que uno que
        # no compila (no se escribe, su tarjeta dice «no disponible», cuenta como error y el build falla salvo en modo tolerante).
        idx, err_idx = search_index(sdir)
        err_idx = dict(err_idx)
        for item in subj['labs']:
            ldir = os.path.join(sdir, item['id'])
            if os.path.exists(os.path.join(ldir, 'lab.json')):
                try:   # todo el laboratorio se construye en memoria y solo se escribe si compila entero (PWA, un archivo y estadísticas)
                    m, page = build_lab(subj, ldir, 'pwa')
                    _, single = build_lab(subj, ldir, 'single')
                    st = stats(ldir)
                    if item['id'] in err_idx: raise ErrorBuscador('no se pudo indexar para el buscador: ' + err_idx[item['id']])
                    if m.get('id') != item['id']: raise ValueError(f'lab.json declara id {m.get("id")!r} en la carpeta {item["id"]!r}')
                except (Exception, SystemExit) as e:
                    fallo(f'{sid}/{item["id"]}', str(e) if isinstance(e, SystemExit) else f'{type(e).__name__}: {e}')
                    rotos.add(item['id'])
                    cards.append(lab_card(subj, dict(item, status='no disponible', card='Este laboratorio no se ha podido generar; el resto de la asignatura no se ve afectado.'), None, {}))
                    continue
                wr(os.path.join(DIST, sid, m['id'], 'index.html'), page)
                fn = f'{subj["id"].upper()}_{m["id"]}_un_archivo.html'
                wr(os.path.join(OUT, fn), single); singles.append(fn)
                downloads.append((subj['id'] + '-' + m['id'], f'{m["icon"]} {m["short"]}', m['title'] if 'title' in m else m['short'], fn, single))
                avail += 1; generados.append(f'{sid}/{m["id"]}')
                cards.append(lab_card(subj, item, m, st))
                if accesos: shortcuts.append({'name': m['short'], 'url': f'./{sid}/{m["id"]}/', 'icons': [{'src': 'icons/icon-192.png', 'sizes': '192x192'}]})
                print(f'  {sid}/{m["id"]}: {len(page)//1024} KB · {st}')
            else:
                cards.append(lab_card(subj, item, None, {}))
        data_pau = None
        if subj.get('pau'):
            data_pau = pau_data(sdir)
            data = data_pau
            # convocatorias, configuración y congelación histórica: los errores paran el build (tools/validar_pau.py)
            errs, avisos = validate_pau(subj, json.loads(data), sdir=sdir)
            informe_pau(errs, avisos)
            if errs: sys.exit(f'validate_pau: {len(errs)} errores en la configuración del simulacro PAU de {sid}')
            wr(os.path.join(DIST, sid, 'pau', 'index.html'), build_pau(subj, sdir, data, 'pwa'))
            docencia_row['capacidades']['pau'] = f'../../{sid}/pau/'
            fn = f'{subj["id"].upper()}_simulacro_PAU_un_archivo.html'
            pau_single = build_pau(subj, sdir, data, 'single')
            wr(os.path.join(OUT, fn), pau_single); singles.append(fn)
            downloads.append((subj['id'] + '-pau', '📝 Simulacro PAU', f'Simulacro PAU · {subj["name"]}', fn, pau_single))
            cards.insert(0, PAU_CARD)
            if accesos: shortcuts.insert(0, {'name': 'Simulacro PAU', 'url': f'./{sid}/pau/', 'icons': [{'src': 'icons/icon-192.png', 'sizes': '192x192'}]})
            print(f'  {sid}/pau: {len(data)//1024} KB de problemas')
        # F2.3: página de consulta para el profesorado (solo si la asignatura tiene src/<asignatura>/f2/)
        prof, prof_link = build_profesorado(subj, sdir), ''
        if prof:
            wr(os.path.join(DIST, sid, 'profesorado', 'index.html'), prof)
            docencia_row['capacidades']['mapa'] = f'../../{sid}/profesorado/'
            print(f'  {sid}/profesorado: {len(prof)//1024} KB')
            # PR-M2: calculadora del motor de evaluación bidireccional, enlazada desde la página del profesorado
            calc = build_calculadora(subj, sdir)
            if calc:
                calc_html, xlsx_nombre, xlsx = calc
                wr(os.path.join(DIST, sid, 'profesorado', 'calculadora', 'index.html'), calc_html)
                docencia_row['capacidades']['calculadora'] = f'../../{sid}/profesorado/calculadora/'
                # PR-M3: plantilla .xlsx en descargas/ (no la precarga el service worker). EV-B1: no se genera si el modelo bloquea el cálculo.
                if xlsx:
                    os.makedirs(os.path.join(DIST, 'descargas'), exist_ok=True)
                    with open(os.path.join(DIST, 'descargas', xlsx_nombre), 'wb') as fx: fx.write(xlsx)
                    print(f'  {sid}/profesorado/calculadora: {len(calc_html)//1024} KB · descargas/{xlsx_nombre}: {len(xlsx)//1024} KB')
                else:
                    print(f'  {sid}/profesorado/calculadora: {len(calc_html)//1024} KB · sin plantilla .xlsx')
                # PR-M4a: «Mis evaluaciones» (configuraciones y escenarios en el navegador), enlazada desde la calculadora
                ev = build_evaluaciones(subj, sdir)
                wr(os.path.join(DIST, sid, 'profesorado', 'evaluaciones', 'index.html'), ev)
                docencia_row['capacidades']['evaluaciones'] = f'../../{sid}/profesorado/evaluaciones/'
                print(f'  {sid}/profesorado/evaluaciones: {len(ev)//1024} KB')
        if prof and data_pau is not None:
            pau_prof = build_pau(subj, sdir, data_pau, 'pwa', vista='profesorado')
            wr(os.path.join(DIST, sid, 'profesorado', 'pau', 'index.html'), pau_prof)
            docencia_row['capacidades']['pauProfesorado'] = f'../../{sid}/profesorado/pau/'
            print(f'  {sid}/profesorado/pau: {len(pau_prof)//1024} KB')
        # Avisos para el profesorado: página y lista en JSON (la usa el índice docente). No dependen del resto de F2.
        d_avisos = datos_avisos(subj, sdir)
        if d_avisos and d_avisos['avisos']:
            wr(os.path.join(DIST, sid, 'profesorado', 'avisos', 'index.html'), build_avisos(subj, sdir, d_avisos))
            wr(os.path.join(DIST, sid, 'profesorado', 'avisos', 'avisos.json'), js(d_avisos) + '\n')
            docencia_row['capacidades']['avisos'] = f'../../{sid}/profesorado/avisos/'
            docencia_row['avisos'] = len(d_avisos['avisos'])
            print(f'  {sid}/profesorado/avisos: {len(d_avisos["avisos"])} avisos')
        # La fila representa la asignatura aunque alguna o todas las herramientas F2 sigan pendientes.
        docencia_tools.append(docencia_row)
        blocks = ''.join(f'<div><b>{k}</b>{esc(v)}</div>' for k, v in subj['blocks'].items())
        # descargas: HTML de un solo archivo y paquete SCORM de cada laboratorio y del simulacro (no las guarda el service worker)
        dl_rows = ''
        for ident, label, title, fn, page in downloads:
            zfn = fn.replace('_un_archivo.html', '_SCORM.zip')
            wr(os.path.join(DIST, 'descargas', fn), page)
            scorm_zip(os.path.join(DIST, 'descargas', zfn), ident, title, page)
            shutil.copy(os.path.join(DIST, 'descargas', zfn), os.path.join(OUT, zfn))
            kb = lambda f: f'{os.path.getsize(os.path.join(DIST, "descargas", f)) // 1024} KB'
            dl_rows += (f'<tr><td>{esc(label)}</td><td><a href="../descargas/{fn}" download>HTML de un archivo</a> <span class="muted">({kb(fn)})</span></td>'
                        f'<td><a href="../descargas/{zfn}" download>Paquete SCORM</a> <span class="muted">({kb(zfn)})</span></td></tr>')
        dl = ('<details class="pt-sec pt-dl"><summary><h3>📦 Para el aula virtual y sin conexión</h3></summary>'
              '<p>Cada laboratorio y el simulacro como <b>un solo archivo HTML</b> (funciona sin internet, desde un USB o adjunto) y como <b>paquete SCORM 1.2</b> '
              'para aulas virtuales Moodle, como las de EducamosCLM: en el curso, <i>Añadir una actividad o un recurso → Paquete SCORM</i> y sube el .zip <b>sin descomprimirlo</b>. '
              'La actividad queda completada al abrirla y la nota de la prueba general (o del simulacro PAU) pasa al calificador.</p>'
              f'<table class="pt-dlt"><thead><tr><th>Material</th><th>Sin conexión</th><th>Aula virtual</th></tr></thead><tbody>{dl_rows}</tbody></table></details>')
        idx = filtrar_indice(idx, rotos)   # el buscador no ofrece enlaces a laboratorios que no se han generado
        srch = ('<form class="srch" role="search" onsubmit="return false"><label for="srchIn">🔎 Buscar en la teoría y los problemas de todos los laboratorios</label>'
                '<input id="srchIn" type="search" autocomplete="off" placeholder="Ej.: Carnot, válvula 5/2, Brinell, rango de K…"></form><div id="srchOut" aria-live="polite"></div>')
        extra = '<script>\nwindow.SEARCH_INDEX=' + idx.replace('</', '<\\/') + ';\n' + core('search.js') + '</script>\n'
        body = (f'<section class="panel active"><h2>{subj["icon"]} {esc(subj["name"])} · {esc(subj["course"])}</h2><p>{esc(subj["intro"])}</p>' + srch +
                '<div class="card rchart" id="ptChart"><h3>✏️ Tu progreso</h3><p class="muted">Teoría estudiada y nota media de los tests de cada laboratorio, en este dispositivo.</p></div>'
                f'<div class="pt-grid">{"".join(cards)}</div>'
                f'<div class="pt-sec"><h3>{esc({**UNIDAD, **subj.get("unidad", {})}["titulo"])}</h3><div class="pt-blocks">{blocks}</div>'
                f'<p class="muted" style="font-size:14px">{avail} {"laboratorio disponible" if avail==1 else "laboratorios disponibles"}. El progreso se guarda en este dispositivo; para copiarlo a otro, usa ⚙ → Tu progreso.</p></div>' + dl + '</section>\n')
        wr(os.path.join(DIST, sid, 'index.html'),
           portal_page(f'{subj["name"]} · {PLATFORM["name"]}', subj['intro'], '../', f'{subj["icon"]} {esc(subj["name"])}',
                       f'{esc(subj["course"])} · {esc(subj["region"])}. Elige un laboratorio.', body,
                       f'<a class="portal-link" href="../">← {esc(PLATFORM["name"])}</a>\n', extra,
                       fx_consulta(subj['name'], os.path.join(sdir, 'consulta.json')), sid, True))
        docencia_row['capacidades']['laboratorio'] = f'../../{sid}/'
        subjects.append((subj, avail))
        if accesos: shortcuts.insert(0, {'name': subj['name'], 'url': f'./{sid}/', 'icons': [{'src': 'icons/icon-192.png', 'sizes': '192x192'}]})
    cards = ''.join(f'<article class="pt-card"><h3><span class="pt-ic">{s["icon"]}</span>{esc(s["name"])}</h3>'
                    f'<div class="pt-chips"><span class="pt-chip">{esc(s["course"])}</span><span class="pt-chip ok">{n} {"laboratorio" if n==1 else "laboratorios"}</span></div>'
                    f'<p>{esc(s["intro"])}</p><div class="pt-act"><a class="btn primary" href="{s["id"]}/">Entrar</a></div></article>' for s, n in subjects)
    # Herramientas comunes a varias asignaturas. El banco electrónico viene de poc/; las demás, de herramientas/<id>/ (herramienta.json, panel.html,
    # estilos y scripts) y se publican en dist/herramientas/<id>/ con el marco de los portales. Son opcionales en copias temporales del repositorio.
    fichas = []
    if os.path.isfile(os.path.join(DIST, 'poc', 'tin1-electronics', 'index.html')):
        fichas.append(('🔌', 'Banco electrónico virtual', ['ESO y Bachillerato', 'Experimental'],
                       'Monta circuitos cable a cable, mide tensión y corriente y prueba programas en una placa Arduino virtual. '
                       'Incluye montajes preparados de electricidad, corriente alterna y robótica.', 'poc/tin1-electronics/', 'Abrir el banco'))
    hdir = os.path.join(ROOT, 'herramientas')
    ids = [x for x in sorted(os.listdir(hdir)) if os.path.isfile(os.path.join(hdir, x, 'herramienta.json'))] if os.path.isdir(hdir) else []
    for hid in sorted(ids, key=lambda x: json.loads(rd(hdir, x, 'herramienta.json')).get('orden', 0)):   # «orden»: la guía, al final
        h = json.loads(rd(hdir, hid, 'herramienta.json')); up = '../../'
        cod_css, cod_js = colores_codigo(h.get('codigo'))
        extra = '<script>' + (core('editor.js') if h.get('editor') else '') + '\n'.join(rd(hdir, hid, f) for f in h['scripts']) + '</script>\n' + (f'<script>\n{cod_js}\n</script>\n' if cod_js else '')
        fuentes = os.path.join(hdir, hid, 'consulta.json')   # las herramientas solo llevan «Fuentes de consulta» si tienen su consulta.json
        pag = portal_page(h['title'], h['card'], up, h['icon'] + ' ' + esc(h['title']), esc(h['lead']), rd(hdir, hid, 'panel.html'),
                          crumb=f'<a class="portal-link" id="volver" href="{up}">← {esc(PLATFORM["name"])}</a>\n', extra=extra, contexto_f1=True, consulta=fx_consulta(h['title'], fuentes) if os.path.exists(fuentes) else '')
        wr(os.path.join(DIST, 'herramientas', hid, 'index.html'), pag.replace('</head>', '<style>\n' + ''.join(rd(hdir, hid, f) for f in h['styles']) + cod_css + '</style>\n</head>', 1))
        fichas.append((h['icon'], h['title'], h['chips'], h['card'], f'herramientas/{hid}/', h['action']))
        print(f'  herramienta {hid}: {len(pag)//1024} KB')
    ir_a_herramientas = herramientas = ''
    if fichas:
        ir_a_herramientas = '<p><a class="portal-link" href="#herramientas">🧰 Ir a Herramientas</a></p>'
        herramientas = ('<section class="panel active" id="herramientas"><h2>Herramientas</h2><p>Bancos de trabajo virtuales, comunes a varias asignaturas, y su guía de uso.</p><div class="pt-grid">'
                        + ''.join(f'<article class="pt-card pt-tool"><h3><span class="pt-ic">{ic}</span>{esc(t)}</h3><div class="pt-chips">'
                                  + ''.join(f'<span class="pt-chip">{esc(c)}</span>' for c in ch)
                                  + f'</div><p>{esc(d)}</p><div class="pt-act"><a class="btn primary" href="{u}">{esc(a)}</a></div></article>' for ic, t, ch, d, u, a in fichas)
                        + '</div></section>\n')
    wr(os.path.join(DIST, 'index.html'),
       portal_page(PLATFORM['name'], PLATFORM['description'], './', '🧪 ' + esc(PLATFORM['name']), esc(PLATFORM['description']),
                   f'<section class="panel active"><h2>Asignaturas</h2>{ir_a_herramientas}<div class="pt-grid">{cards}</div></section>\n{herramientas}', contexto_f1=True))

    # Portales de entrada: F1 conserva la raíz; Docencia ofrece acceso a F1 y al índice de F2.
    docencia_body = ('<section class="panel active"><h2>Espacios de EducApp</h2><div class="pt-grid">'
                     '<article class="pt-card"><h3>🧪 F1 · Aprendizaje</h3><p>Laboratorios, simulacros y recursos para el aprendizaje.</p>'
                     '<div class="pt-act"><a class="btn primary" href="../?educapp_context=f2">Entrar en F1</a></div></article>'
                     '<article class="pt-card"><h3>👩‍🏫 F2 · Docencia</h3><p>Mapas curriculares, calculadoras y herramientas de evaluación para el profesorado.</p>'
                     '<div class="pt-act"><a class="btn primary" href="F2/">Entrar en F2</a></div></article>'
                     '</div></section>\n')
    wr(os.path.join(DIST, 'Docencia', 'index.html'),
       portal_page('Docencia · ' + PLATFORM['name'], 'Acceso del profesorado a los espacios de aprendizaje y gestión docente.',
                   '../', '👩‍🏫 Docencia', 'Selecciona el espacio al que quieres acceder.', docencia_body,
                   '<a class="portal-link" href="../?educapp_context=f2">← Inicio F1</a>\n'))

    # Inventario estructurado: cada catálogo debe estar registrado una sola vez.
    inventario = INVENTARIO_DOCENCIA.get('asignaturas', [])
    catalogos = {}
    raiz_catalogos = os.path.join(SRC, 'curriculo')
    for base, _, archivos in os.walk(raiz_catalogos):
        for archivo in archivos:
            if not archivo.endswith('.json') or archivo == 'inventario_docencia.json': continue
            ruta = os.path.join(base, archivo)
            try: catalogo = json.loads(rd(ruta))
            except (OSError, ValueError): continue
            ident = catalogo.get('id')
            if ident:
                if ident in catalogos: sys.exit(f'Catálogo curricular duplicado: {ident}')
                catalogos[ident] = catalogo
    # Esquema v2 (tools/inventario_docencia.py): asignatura, etapa, cursos y modelo por fila,
    # contrastado con la estructura de cada catálogo. Un modelo «pendiente» solo avisa.
    errores_inv, avisos_inv = inv_docencia.validar(INVENTARIO_DOCENCIA, catalogos)
    if errores_inv:
        sys.exit('Inventario docente no válido:\n  ' + '\n  '.join(errores_inv))
    for aviso in avisos_inv:
        print('AVISO inventario docente:', aviso)
    por_asignatura = {fila['sid']: fila['capacidades'] for fila in docencia_tools}
    capacidades = [key for key in CAPACIDADES_DOCENCIA
                   if any(key in datos for datos in por_asignatura.values())]
    n_avisos = {fila['sid']: fila['avisos'] for fila in docencia_tools if 'avisos' in fila}
    filas_docencia = []
    acciones = {'laboratorio': 'Ver laboratorios', 'mapa': 'Mapa curricular',
                'calculadora': 'Calculadora', 'evaluaciones': 'Evaluaciones', 'pau': 'Simulacro PAU', 'pauProfesorado': 'PAU · Profesorado'}
    for item in inventario:
        ident, codigo, asignatura, sid = (item[k] for k in ('id', 'codigo', 'asignatura', 'sid'))
        curso = inv_docencia.etiqueta_curso(item)
        enlaces = por_asignatura.get(sid, {})
        def celda_capacidad(columna):
            destino = enlaces.get(columna)
            if not destino: return '<td><span class="muted">—</span></td>'
            if columna == 'avisos': return f'<td><a href="{esc(destino)}" data-avisos="{sid}">{n_avisos[sid]} pendientes</a></td>'
            if columna in ('laboratorio', 'pau'): destino += '?educapp_context=f2'
            return f'<td><a href="{esc(destino)}">{acciones[columna]}</a></td>'
        celdas = ''.join(celda_capacidad(columna) for columna in capacidades)
        filas_docencia.append(
            f'<tr data-code="{esc(codigo)}" data-catalog-id="{esc(ident)}" '
            f'data-nombre="{esc(inv_docencia.nombre_derivado(item))}" data-modelo="{esc(item["modelo_evaluacion"])}">'
            f'<td><code>{esc(codigo)}</code></td><th scope="row">{esc(asignatura)}</th>'
            f'<td>{esc(curso)}</td>{celdas}</tr>')
    cabeceras = ''.join(f'<th scope="col">{CAPACIDADES_DOCENCIA[c]}</th>' for c in capacidades)
    tabla_docencia = ('<div class="pt-table-wrap" style="overflow-x:auto"><table class="pt-dlt" style="min-width:760px"><thead><tr>'
                      '<th scope="col">Código</th><th scope="col">Asignatura</th><th scope="col">Curso</th>' + cabeceras
                      + '</tr></thead><tbody>' + ''.join(filas_docencia) + '</tbody></table></div>')
    f2_body = ('<section class="panel active"><h2>Herramientas docentes</h2>'
               '<p>Acceso a las herramientas curriculares y de evaluación disponibles por asignatura.</p>'
               + tabla_docencia + '</section>\n')
    wr(os.path.join(DIST, 'Docencia', 'F2', 'index.html'),
       portal_page('F2 · Docencia · ' + PLATFORM['name'], 'Índice de herramientas docentes F2 por asignatura.',
                   '../../', 'F2 · Herramientas docentes', 'Mapas curriculares, calculadoras y evaluaciones disponibles.',
                   f2_body, '<a class="portal-link" href="../">← Portal Docencia</a> · <a class="portal-link" href="../../?educapp_context=f2">F1</a>\n',
                   '<script>\n' + rd(SRC, 'f2', 'avisos_comun.js') + rd(SRC, 'f2', 'avisos_indice.js') + '</script>\n' if n_avisos else ''))
    manifest = {'name': PLATFORM['name'], 'short_name': PLATFORM['short'], 'description': PLATFORM['description'], 'lang': 'es',
                'start_url': './', 'scope': './', 'id': './', 'display': 'standalone', 'orientation': 'any',
                'background_color': '#0b1220', 'theme_color': '#0b1220', 'categories': ['education'],
                'icons': [{'src': 'icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any'},
                          {'src': 'icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'},
                          {'src': 'icons/maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}],
                'shortcuts': shortcuts[:4]}
    wr(os.path.join(DIST, 'manifest.webmanifest'), json.dumps(manifest, ensure_ascii=False, indent=1))
    if opts['validacion']:   # marca visible dentro de la propia distribución (y de su zip): no es la distribución completa
        wr(os.path.join(DIST, 'BUILD_VALIDACION.json'), json.dumps({
            'publicable': False, 'asignaturas': sids, 'asignaturasPlataforma': PLATFORM['subjects'],
            'tolerante': opts['tolerante'], 'laboratoriosGenerados': generados, 'laboratoriosConError': [{'laboratorio': a, 'motivo': b} for a, b in fallos],
            'nota': 'Distribución de validación generada con --subjects o --tolerante. No debe publicarse.'}, ensure_ascii=False, indent=1))
    files = sorted(os.path.relpath(os.path.join(d, f), DIST).replace(os.sep, '/') for d, _, fs in os.walk(DIST) for f in fs)
    h = hashlib.sha256(b''.join(open(os.path.join(DIST, f), 'rb').read() for f in files)).hexdigest()[:10]
    assets = ['./'] + ['./' + (f[:-len('index.html')] if f.endswith('index.html') else f) for f in files if not f.startswith('descargas/')]
    wr(os.path.join(DIST, 'sw.js'), rd(CORE, 'sw.template.js').replace('__VERSION__', 'lab-tecnologia-' + h).replace('__ASSETS__', js(sorted(set(assets)))))
    wr(os.path.join(DIST, 'LEEME.txt'), rd(CORE, 'LEEME.txt').replace('__NAME__', PLATFORM['name']).replace('__VERSION__', h))
    zp = os.path.join(OUT, 'Plataforma_Laboratorios_PWA.zip')
    with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as z:
        for d, _, fs in os.walk(DIST):
            for f in fs: z.write(os.path.join(d, f), os.path.relpath(os.path.join(d, f), DIST))
    print('dist/ ·', len(files) + 2, 'archivos · versión', h, '·', os.path.basename(zp), os.path.getsize(zp) // 1024, 'KB ·', ', '.join(singles))
    if fallos:
        print('\nLABORATORIOS CON ERRORES' + (' (modo tolerante: el resto se ha generado; distribución no publicable)' if opts['tolerante'] else ' (el build falla y no sustituye la distribución anterior)') + ':',
              *[f'  {a}: {b}' for a, b in fallos], sep='\n', file=sys.stderr)
    return fallos

if __name__ == '__main__':
    main(sys.argv[1:])
