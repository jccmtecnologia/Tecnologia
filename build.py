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
THEME = (f'<button class="setbtn" id="setBtn" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="setPanel" '
         f'title="Configuración: paleta y estilo" aria-label="Configuración: paleta de colores y estilo visual">{GEAR}</button>\n'
         f'<div class="setpanel" id="setPanel" role="dialog" hidden data-keys="{",".join([s + "." for s in PLATFORM["subjects"]] + ["plat.", "mt_"])}"></div>\n')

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
    page = head(m['docTitle'], m['description'], mode, up, m['short'])
    page += '<style>\n' + fonts_css(mode, up) + CSS_LAB.replace('@@PRINTHEAD@@', m.get('printHead') or f"{subj['name']} · {m['block']} {m['short'][0]}{m['short'][1:].lower()}") + (rd(lab_dir, 'lab.css') if os.path.exists(os.path.join(lab_dir, 'lab.css')) else '') + '</style>\n</head>\n' + body_open('', mode, up) + SKIP + '<header>\n'
    if mode == 'pwa':
        page += f'<a class="portal-link" href="../">← {esc(subj["name"])} · todos los laboratorios</a>\n'
    page += f'<h1>{m["h1"]}</h1>\n<p>{m["lead"]}</p>\n' + FX_CTX + (INSTALL if mode == 'pwa' else '') + THEME + '</header>\n<main id="contenido" tabindex="-1">\n<nav id="tabs">\n'
    page += ''.join(f'<button{" class=\"active\"" if i == 0 else ""} data-tab="{t["id"]}">{t["label"]}</button>\n' for i, t in enumerate(m['tabs']))
    page += '</nav>\n\n'
    secs = re.split(r'(?=<section class="panel)', a11y(rd(lab_dir, 'panels.html')))
    secs = [s for s in secs if s.strip()]
    tp, rp = m['teoriaPanel'], m['retosPanel']
    teoria = f'<section class="panel" id="teoria">\n<h2>{tp["h2"]}</h2>\n<p>{tp["p"]}</p>\n<div id="teoriaApp"></div>\n</section>\n\n'
    retos = f'<section class="panel" id="retos">\n<h2>{rp["h2"]}</h2>\n<p>{rp["p"]}</p>\n<div id="retosApp"></div>\n</section>\n'
    page += secs[0] + teoria + ''.join(secs[1:]) + retos
    page += f'</main>\n<footer>{m["footer"]}<br>{LICENSE_HTML}{FX_PIE}</footer>\n' + FX_OFICIALES + fx_consulta(m['short'], os.path.join(lab_dir, 'consulta.json'))
    cfg = {'subject': subj['id'], 'lab': m['id'], 'mode': mode,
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
    """window.PAU_CONVS (PR-05b): la convocatoria predeterminada (D-02) con id, esquema, estado y las listas congeladas
    de sus huecos y de «Fuera del modelo» (src/<asignatura>/pau/<id>.json), que son lo que usa PAU_CONV.makeExam.
    Huellas, metadatos y correcciones se quedan en el build. Solo la predeterminada: hasta que haya selector de
    convocatoria (PR-08), añadir otra (p. ej. una provisional) no cambia la página. Llamar tras validate_pau sin errores."""
    P = subj['pau']
    c = next(c for c in P['convocatorias'] if c.get('id') == P['predeterminada'])
    cg = None
    if c.get('congelacion'):
        f = leer_json(ruta_congelacion(sdir, c))
        cg = {'huecos': [{'ejercicio': h['ejercicio'], 'opcion': h['opcion'], 'problemas': h['problemas']} for h in f['huecos']],
              'fueraDelModelo': [{'lab': x['lab'], 'problemas': x['problemas']} for x in f['fueraDelModelo']]}
    return {'predeterminada': c['id'], 'convocatorias': [{'id': c['id'], 'esquema': c['esquema'], 'estado': c['estado'], 'congelacion': cg}]}

def build_pau(subj, sdir, data, mode):
    """Simulacro PAU completo (alumnado) y exámenes y hojas imprimibles (profesorado), con los bancos de los laboratorios."""
    P = config_predeterminada(subj)     # configuración v1 de la convocatoria predeterminada (D-02: 2025-26)
    up = '../../'
    base = '../' if mode == 'pwa' else (PLATFORM['url'] + subj['id'] + '/' if PLATFORM.get('url') else None)
    cfg = dict(P, subject=subj['id'], subjectName=subj['name'], region=subj['region'], labBase=base)
    title = f'Simulacro PAU · {subj["name"]}'
    page = head(f'{title} · {PLATFORM["name"]}', f'Simulacro completo de la PAU de {subj["name"]} con corrección por rúbrica, y exámenes y hojas de problemas imprimibles para el profesorado.', mode, up, 'Simulacro PAU')
    page += '<style>\n' + fonts_css(mode, up) + CSS_PAU.replace('@@PRINTHEAD@@', title) + '</style>\n</head>\n' + body_open('', mode, up) + SKIP + '<header>\n'
    if mode == 'pwa':
        page += f'<a class="portal-link" href="../">← {esc(subj["name"])} · todos los laboratorios</a>\n'
    page += (f'<h1>Simulacro PAU</h1>\n<p>{esc(subj["name"])} · {esc(subj["region"])}. Un examen completo con la estructura del modelo de la UCLM, '
             'corrección por apartados y, para el profesorado, exámenes y hojas de problemas imprimibles con solucionario.</p>\n'
             + (INSTALL if mode == 'pwa' else '') + THEME + '</header>\n<main id="contenido" tabindex="-1">\n<nav id="tabs">\n'
             '<button class="active" data-tab="sim">📝 Simulacro</button>\n' + (f'<button data-tab="extra">{P["extra"].get("icon", "⚡")} {esc(P["extra"].get("tab", "Bloque D"))}</button>\n' if P.get('extra') else '') +
             '<button data-tab="prof">🧑‍🏫 Profesorado</button>\n<button data-tab="crit">📏 Criterios</button>\n</nav>\n'
             '<section class="panel active" id="sim"><h2>Simulacro completo</h2><div id="simApp"></div></section>\n'
             + (f'<section class="panel" id="extra"><h2>{esc(P["extra"]["name"])}</h2><div id="extraApp"></div></section>\n' if P.get('extra') else '') +
             '<section class="panel" id="prof"><h2>Modo profesorado</h2><p>Genera exámenes tipo PAU y hojas de problemas listos para imprimir o guardar en PDF, con su solucionario.</p><div id="profApp"></div></section>\n'
             '<section class="panel" id="crit"><h2>Estructura y criterios</h2><div id="critApp"></div></section>\n'
             f'</main>\n<footer>{esc(PLATFORM["name"])}<br>{LICENSE_HTML}{FX_PIE}</footer>\n' + FX_OFICIALES)
    pcfg = {'subject': subj['id'], 'lab': 'pau', 'mode': mode, 'sw': up + 'sw.js' if mode == 'pwa' else None, 'scope': up if mode == 'pwa' else None}
    blocks = ['window.PLAT={cfg:' + js(pcfg) + '};\n' + core('plat.js') + core('nav.js'),
              'window.PAU_CFG=' + js(cfg).replace('</', '<\\/') + ';\nwindow.PAU_DATA=' + data.replace('</', '<\\/') + ';\nwindow.PAU_CONVS=' + js(pau_convs(subj, sdir)).replace('</', '<\\/') + ';\n' + core('pau_auto.js') + core('pau_conv.js') + core('pau_store.js') + core('pau.js'),
              core('settings.js') + core('backup.js') + core('sketchy.js') + core('chart.js'), core('fuentes.js'), core('pwa.js')]
    for b in blocks:
        page += '<script>\n' + b.rstrip('\n') + '\n</script>\n'
    return page + '</body></html>\n'

PAU_CARD = ('<article class="pt-card pt-pau"><h3><span class="pt-ic">📝</span>Simulacro PAU completo</h3><div class="pt-chips"><span class="pt-chip ok">Nuevo</span>'
            '<span class="pt-chip">4 ejercicios · 90 minutos</span></div><p>El examen entero con la estructura del modelo de la UCLM: eliges opción, resuelves en papel '
            'con cuenta atrás y te corriges por apartados con los criterios oficiales. El profesorado puede imprimir exámenes y hojas de problemas con solucionario.</p>'
            '<div class="pt-act"><a class="btn primary" href="pau/">Hacer un simulacro</a><a class="btn" href="pau/#prof">🧑‍🏫 Profesorado</a></div></article>')

# ------------------------------------------------------------------ índice del buscador y estadísticas para el portal
def search_index(sdir):
    r = subprocess.run(['node', os.path.join(ROOT, 'tools', 'search_index.js'), sdir], capture_output=True, text=True)
    if r.returncode: sys.exit('search_index.js falló:\n' + r.stderr)
    return r.stdout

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

def portal_page(title, desc, up, h1, lead, body, crumb='', extra='', consulta=''):
    """consulta: ventana de fuentes de consulta (fx_consulta) del portal de una asignatura; el portal raíz no la lleva."""
    return (head(title, desc, 'pwa', up, PLATFORM['short']) + '<style>\n' + fonts_css('pwa', up) + CSS_PORTAL + '</style>\n</head>\n'
            + body_open(f' data-sw="{up}sw.js" data-scope="{up}"', 'pwa', up) + SKIP + f'<header>\n{crumb}<h1>{h1}</h1>\n<p>{lead}</p>\n' + (FX_CTX if consulta else '') + INSTALL + THEME +
            '</header>\n<main id="contenido" tabindex="-1">\n' + body + '</main>\n<footer>' + esc(PLATFORM['name']) +
            '<br>Material didáctico original de uso educativo. Funciona sin conexión una vez instalado.<br>' + LICENSE_HTML + FX_PIE + '</footer>\n' + FX_OFICIALES + consulta
            + '<script>' + PORTAL_JS + rd(CORE, 'js', 'settings.js') + rd(CORE, 'js', 'backup.js') + rd(CORE, 'js', 'sketchy.js') + rd(CORE, 'js', 'chart.js') + rd(CORE, 'js', 'fuentes.js') + '</script>\n' + extra + '</body></html>\n')

def lab_card(subj, item, m, st):
    blk = item.get('block', '')
    if m:  # disponible
        prog = {'subject': subj['id'], 'id': m['id'], 'sections': st.get('sections', 1), 'legacy': m.get('legacy', {})}
        chips = (f'<span class="pt-chip ok">Disponible</span><span class="pt-chip">Bloque {blk} · {esc(subj["blocks"].get(blk, ""))}</span>'
                 f'<span class="pt-chip">Criterio {m.get("criterio", "")}</span>')
        facts = (f'{st.get("sections", 0)} apartados de teoría · {st.get("questions", 0)} preguntas · {st.get("challenges", 0)} retos · '
                 f'{st.get("problems", 0)} problemas tipo PAU')
        return (f'<article class="pt-card"><h3><span class="pt-ic">{m["icon"]}</span>{esc(m["short"])}</h3><div class="pt-chips">{chips}</div>'
                f'<p>{esc(m["card"])}</p><p class="muted" style="font-size:13px">{facts}</p>'
                f'<div class="pt-prog" data-prog=\'{esc(js(prog))}\'></div>'
                f'<div class="pt-act"><a class="btn primary" href="{m["id"]}/">Abrir</a><a class="btn" href="{m["id"]}/#teoria">📖 Teoría</a>'
                f'<a class="btn" href="{m["id"]}/#retos">📝 Retos y test</a></div></article>')
    st_ = item.get('status', 'próximamente')
    chips = (f'<span class="pt-chip {"prep" if st_ == "en preparación" else ""}">{esc(st_.capitalize())}</span>'
             f'<span class="pt-chip">Bloque {blk} · {esc(subj["blocks"].get(blk, ""))}</span>')
    return (f'<article class="pt-card off" aria-disabled="true"><h3><span class="pt-ic">{item.get("icon", "")}</span>{esc(item["title"])}</h3>'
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
def build_profesorado(subj, sdir):
    """Página estática tei2/profesorado/ (F2.3). Solo existe si la asignatura tiene src/<asignatura>/f2/correspondencias.json.
    Embebe sin transformar el catálogo curricular (src/curriculo/<norma>/<materia>.json, deducido del id de los elementos)
    y las correspondencias, validados antes con los validadores de F2.1/F2.2; de cada laboratorio solo toma nombre e icono
    (lab.json) y bloque (asignatura.json), para mostrarlos y enlazarlos. No usa body_open(), skin.js ni ningún script del núcleo o de los laboratorios: no lee ni escribe el
    almacenamiento del navegador. Devuelve el HTML o None."""
    cp = os.path.join(sdir, 'f2', 'correspondencias.json')
    if not os.path.exists(cp): return None
    from validar_curriculo import validate as validar_catalogo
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
    errs, _ = validar_catalogo(cat)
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
    css, code = rd(SRC, 'f2', 'profesorado.css'), rd(SRC, 'f2', 'profesorado.js')
    # Fuentes oficiales (PR-B): la misma ventana que el resto de páginas (FX_OFICIALES y FX_PIE, escritos y escapados por
    # fx_preparar() a partir del registro común) y el mismo componente común, incluido tal cual: src/core/css/fuentes.css y
    # src/core/js/fuentes.js (solo abre y cierra el <dialog>; sin almacenamiento ni red). Cada bloque se autoriza en la CSP por
    # su huella. La única regla añadida da a los enlaces de la ventana el color de enlace de esta página (profesorado.css,
    # a{color:#8fd3ff}), porque profesorado.css no define la variable --cyan que usa fuentes.css. Sin «Fuentes de consulta»:
    # esta página no es una asignatura ni un laboratorio.
    if not FX_OFICIALES: sys.exit('F2.3: falta la ventana de fuentes oficiales (fx_preparar)')
    fx_css, fx_js = rd(CORE, 'css', 'fuentes.css') + '.fx-dlg{--cyan:#8fd3ff}\n', rd(CORE, 'js', 'fuentes.js')
    sha = lambda s: "'sha256-" + base64.b64encode(hashlib.sha256(s.encode('utf-8')).digest()).decode() + "'"
    csp = (f"default-src 'none'; script-src {sha(code)} {sha(fx_js)}; style-src {sha(css)} {sha(fx_css)}; img-src 'self'; manifest-src 'self'; "
           "connect-src 'none'; base-uri 'none'; form-action 'none'")
    title = f'Profesorado · {subj["name"]}'
    # licencia sin atributos style (la CSP de la página no admite estilos en línea)
    lic = (f'© 2026 {esc(LIC["holder"])} · Licencia <a href="{LIC["url"]}" rel="license">{LIC["name"]}</a>' if LIC else '')
    f = lambda i, t, opts: f'<label for="{i}">{t}<select id="{i}"><option value="">{opts}</option></select></label>'
    return (head(f'{title} · {PLATFORM["name"]}', f'Mapa curricular de los laboratorios de {subj["name"]} para el profesorado: '
                 'currículo y correspondencias propuestas entre criterios y laboratorios. No es un cuaderno de evaluación.', 'pwa', '../../', 'Profesorado')
            + f'<meta http-equiv="Content-Security-Policy" content="{csp}">\n<style>{css}</style>\n<style>{fx_css}</style>\n</head>\n<body>\n'
            '<a class="skip" href="#contenido">Saltar al contenido</a>\n'
            f'<header>\n<p class="crumb"><a href="../">← {esc(subj["name"])}</a></p>\n<h1>Profesorado · Mapa curricular de los laboratorios</h1>\n'
            f'<p>{esc(subj["name"])} · {esc(subj["course"])} · {esc(subj["region"])}. Consulta el currículo y las correspondencias propuestas entre sus criterios '
            'y las actividades de los laboratorios, con sus límites. No es un cuaderno de evaluación ni sustituye a EducamosCLM. Esta página no guarda ni envía datos.</p>\n'
            '<p class="calc-link"><a href="calculadora/">🧮 Calculadora de evaluación por criterios</a> · nota a partir de los criterios y horquillas '
            'por criterio para una nota objetivo (propuestas para el docente, sin guardar datos).</p>\n</header>\n'
            '<main id="contenido" tabindex="-1">\n<div class="print-only"><p id="impreso"></p></div>\n'
            '<section class="tools no-print" aria-label="Filtros, impresión y exportación">\n<div class="filters">\n'
            + f('f-criterio', 'Criterio', 'Todos los criterios') + f('f-bloque', 'Bloque', 'Todos los bloques') + f('f-lab', 'Laboratorio', 'Todos los laboratorios')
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
            f'<script>{code}</script>\n<script>{fx_js}</script>\n</body></html>\n')

def build_calculadora(subj, sdir):
    """Página estática tei2/profesorado/calculadora/ (PR-M2): calculadora del motor de evaluación bidireccional
    (src/f2/motor/evaluacion.js) con los criterios del catálogo de la asignatura, el mismo que usa F2.3 (deducido de sus
    correspondencias). Del catálogo, validado antes, toma sin transformar el id, código, padre y texto de competencias y
    criterios. Como F2.3, no usa body_open(), skin.js ni scripts del núcleo o de los laboratorios: no lee ni escribe el
    almacenamiento del navegador (todo el estado vive en memoria) y no tiene red. Devuelve el HTML o None."""
    cp = os.path.join(sdir, 'f2', 'correspondencias.json')
    if not os.path.exists(cp): return None
    from validar_curriculo import validate as validar_catalogo
    ids = {'.'.join(c['elemento'].split('.')[:2]) for c in json.loads(rd(cp))['correspondencias']}
    if len(ids) != 1: sys.exit('Calculadora F2: las correspondencias no apuntan a un único catálogo')
    cat_id = ids.pop(); norma, materia = cat_id.split('.')
    kp = os.path.join(SRC, 'curriculo', norma, materia + '.json')
    cat_b = open(kp, 'rb').read(); cat = json.loads(cat_b)
    if cat.get('id') != cat_id: sys.exit(f'Calculadora F2: {kp} no es el catálogo {cat_id}')
    errs, _ = validar_catalogo(cat)
    if errs: sys.exit('Calculadora F2: catálogo no válido:\n  ' + '\n  '.join(errs))
    campos = lambda e: {k: e.get(k) for k in ('id', 'codigo', 'padre', 'texto')}
    datos = {'catalogo': {'id': cat['id'], 'version': cat['version'], 'estado': cat['estado']},
             'competencias': [campos(e) for e in cat['elementos'] if e['tipo'] == 'competencia'],
             'criterios': [campos(e) for e in cat['elementos'] if e['tipo'] == 'criterio'],
             'meta': {'catalogoRuta': os.path.relpath(kp, ROOT).replace(os.sep, '/'), 'huella': hashlib.sha256(cat_b).hexdigest()[:12]}}
    if not datos['criterios']: sys.exit(f'Calculadora F2: el catálogo {cat_id} no tiene criterios')
    css, code, motor = rd(SRC, 'f2', 'calculadora.css'), rd(SRC, 'f2', 'calculadora.js'), rd(SRC, 'f2', 'motor', 'evaluacion.js')
    # Fuentes oficiales: la misma ventana y el mismo componente común que F2.3, con la misma regla de color de enlace.
    if not FX_OFICIALES: sys.exit('Calculadora F2: falta la ventana de fuentes oficiales (fx_preparar)')
    fx_css, fx_js = rd(CORE, 'css', 'fuentes.css') + '.fx-dlg{--cyan:#8fd3ff}\n', rd(CORE, 'js', 'fuentes.js')
    sha = lambda s: "'sha256-" + base64.b64encode(hashlib.sha256(s.encode('utf-8')).digest()).decode() + "'"
    csp = (f"default-src 'none'; script-src {sha(motor)} {sha(code)} {sha(fx_js)}; style-src {sha(css)} {sha(fx_css)}; img-src 'self'; "
           "manifest-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'")
    lic = (f'© 2026 {esc(LIC["holder"])} · Licencia <a href="{LIC["url"]}" rel="license">{LIC["name"]}</a>' if LIC else '')
    estado = datos['catalogo']['estado']
    aviso_cat = ('' if estado == 'publicado' else
                 f'<div class="warn"><p><strong>Catálogo en estado «{esc(estado)}».</strong> Sus elementos pueden cambiar hasta su publicación.</p></div>\n')
    return (head(f'Calculadora de evaluación · {subj["name"]} · {PLATFORM["name"]}', f'Calculadora para el profesorado de {subj["name"]}: '
                 'nota a partir de los criterios de evaluación y horquillas por criterio para una nota objetivo. No es un cuaderno de evaluación.',
                 'pwa', '../../../', 'Calculadora')
            + f'<meta http-equiv="Content-Security-Policy" content="{csp}">\n<style>{css}</style>\n<style>{fx_css}</style>\n</head>\n<body>\n'
            '<a class="skip" href="#contenido">Saltar al contenido</a>\n'
            f'<header>\n<p class="crumb"><a href="../">← Profesorado · {esc(subj["name"])}</a></p>\n<h1>Calculadora de evaluación por criterios</h1>\n'
            f'<p>{esc(subj["name"])} · {esc(subj["course"])} · {esc(subj["region"])}. Calcula la nota a partir de los criterios de evaluación o, '
            'a partir de la nota que consideras que ha alcanzado el alumno, las horquillas compatibles para los criterios pendientes, que se '
            'actualizan al ir fijando valores. Las propuestas no son calificaciones oficiales: decides tú. Esta página no guarda ni envía datos; '
            'al cerrarla se pierde lo escrito.</p>\n</header>\n'
            '<main id="contenido" tabindex="-1">\n' + aviso_cat +
            '<div class="note"><p><strong>Pesos iniciales iguales.</strong> Son un punto de partida: ajústalos a los criterios de calificación de '
            'tu programación didáctica. Un criterio con peso 0 no interviene.</p></div>\n'
            '<section class="panel" aria-labelledby="h-config"><h2 id="h-config">Nota objetivo y presentación</h2><div id="config"></div></section>\n'
            '<section class="panel" aria-labelledby="h-res"><h2 id="h-res">Resultado</h2>\n<p class="estado" id="r-estado"></p>\n'
            '<p class="sr-only" id="estado-sr" role="status" aria-live="polite"></p>\n<div class="cifras" id="r-cifras"></div>\n'
            '<div id="r-avisos-w" hidden><h3>Avisos</h3><ul class="avisos" id="r-avisos"></ul></div>\n'
            '<details class="como"><summary>Cómo se calcula</summary><p>La nota es la media de los valores de los criterios ponderada por sus pesos. '
            'Para una nota objetivo, la horquilla de cada criterio pendiente es el intervalo de valores con el que el objetivo sigue siendo '
            'alcanzable si los demás pendientes se ajustan entre 0 y 10. Las horquillas no se pueden usar todas a la vez en su extremo: al fijar '
            'un criterio se recalculan las demás. La propuesta común es el mismo valor para todos los pendientes que acerca la nota al objetivo.</p>'
            '<p>Especificación: <code>docs/F2/MOTOR_BIDIRECCIONAL.md</code>.</p></details>\n</section>\n'
            '<section class="panel" aria-labelledby="h-crit"><h2 id="h-crit">Criterios de evaluación</h2>\n'
            '<table class="tabla"><caption>Peso de cada criterio, valor fijado (de 0 a 10; vacío si está pendiente) y horquilla compatible.</caption>'
            '<thead><tr><th scope="col">Criterio</th><th scope="col">Peso</th><th scope="col">Valor fijado</th><th scope="col">Horquilla</th>'
            '<th scope="col">Situación</th></tr></thead><tbody id="t-criterios"></tbody></table>\n</section>\n</main>\n'
            f'<footer>{esc(PLATFORM["name"])} · F2, calculadora del motor de evaluación bidireccional (piloto). Criterios: '
            f'<code>{esc(datos["meta"]["catalogoRuta"])}</code>, versión {esc(datos["catalogo"]["version"])} ({esc(estado)}).<br>{lic}{FX_PIE}</footer>\n'
            + FX_OFICIALES +
            '<script type="application/json" id="f2-calc">' + js(datos).replace('<', '\\u003c') + '</script>\n'
            f'<script>{motor}</script>\n<script>{code}</script>\n<script>{fx_js}</script>\n</body></html>\n')

# ------------------------------------------------------------------ build
def main():
    fx_preparar()
    if os.path.exists(DIST): shutil.rmtree(DIST)
    os.makedirs(OUT, exist_ok=True)
    shutil.copytree(os.path.join(CORE, 'icons'), os.path.join(DIST, 'icons'))
    shutil.copytree(os.path.join(CORE, 'fonts'), os.path.join(DIST, 'fonts'))
    shutil.copytree(os.path.join(CORE, 'vendor'), os.path.join(DIST, 'vendor'))
    subjects, shortcuts, singles = [], [], []
    for sid in PLATFORM['subjects']:
        sdir = os.path.join(SRC, sid)
        subj = json.loads(rd(sdir, 'asignatura.json'))
        cards, avail, downloads = [], 0, []
        for item in subj['labs']:
            ldir = os.path.join(sdir, item['id'])
            if os.path.exists(os.path.join(ldir, 'lab.json')):
                m, page = build_lab(subj, ldir, 'pwa')
                wr(os.path.join(DIST, sid, m['id'], 'index.html'), page)
                _, single = build_lab(subj, ldir, 'single')
                fn = f'{subj["id"].upper()}_{m["id"]}_un_archivo.html'
                wr(os.path.join(OUT, fn), single); singles.append(fn)
                downloads.append((subj['id'] + '-' + m['id'], f'{m["icon"]} {m["short"]}', m['title'] if 'title' in m else m['short'], fn, single))
                st = stats(ldir); avail += 1
                cards.append(lab_card(subj, item, m, st))
                shortcuts.append({'name': m['short'], 'url': f'./{sid}/{m["id"]}/', 'icons': [{'src': 'icons/icon-192.png', 'sizes': '192x192'}]})
                print(f'  {sid}/{m["id"]}: {len(page)//1024} KB · {st}')
            else:
                cards.append(lab_card(subj, item, None, {}))
        if subj.get('pau'):
            data = pau_data(sdir)
            # convocatorias, configuración y congelación histórica: los errores paran el build (tools/validar_pau.py)
            errs, avisos = validate_pau(subj, json.loads(data), sdir=sdir)
            informe_pau(errs, avisos)
            if errs: sys.exit(f'validate_pau: {len(errs)} errores en la configuración del simulacro PAU de {sid}')
            wr(os.path.join(DIST, sid, 'pau', 'index.html'), build_pau(subj, sdir, data, 'pwa'))
            fn = f'{subj["id"].upper()}_simulacro_PAU_un_archivo.html'
            pau_single = build_pau(subj, sdir, data, 'single')
            wr(os.path.join(OUT, fn), pau_single); singles.append(fn)
            downloads.append((subj['id'] + '-pau', '📝 Simulacro PAU', f'Simulacro PAU · {subj["name"]}', fn, pau_single))
            cards.insert(0, PAU_CARD)
            shortcuts.insert(0, {'name': 'Simulacro PAU', 'url': f'./{sid}/pau/', 'icons': [{'src': 'icons/icon-192.png', 'sizes': '192x192'}]})
            print(f'  {sid}/pau: {len(data)//1024} KB de problemas')
        # F2.3: página de consulta para el profesorado (solo si la asignatura tiene src/<asignatura>/f2/)
        prof, prof_link = build_profesorado(subj, sdir), ''
        if prof:
            wr(os.path.join(DIST, sid, 'profesorado', 'index.html'), prof)
            prof_link = ('<p><a href="profesorado/">👩‍🏫 Profesorado: mapa curricular de los laboratorios</a> · currículo y correspondencias '
                         'propuestas entre criterios y laboratorios (no es un cuaderno de evaluación).</p>')
            print(f'  {sid}/profesorado: {len(prof)//1024} KB')
            # PR-M2: calculadora del motor de evaluación bidireccional, enlazada desde la página del profesorado
            calc = build_calculadora(subj, sdir)
            if calc:
                wr(os.path.join(DIST, sid, 'profesorado', 'calculadora', 'index.html'), calc)
                print(f'  {sid}/profesorado/calculadora: {len(calc)//1024} KB')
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
        idx = search_index(sdir)
        srch = ('<form class="srch" role="search" onsubmit="return false"><label for="srchIn">🔎 Buscar en la teoría y los problemas de todos los laboratorios</label>'
                '<input id="srchIn" type="search" autocomplete="off" placeholder="Ej.: Carnot, válvula 5/2, Brinell, rango de K…"></form><div id="srchOut" aria-live="polite"></div>')
        extra = '<script>\nwindow.SEARCH_INDEX=' + idx.replace('</', '<\\/') + ';\n' + core('search.js') + '</script>\n'
        body = (f'<section class="panel active"><h2>{subj["icon"]} {esc(subj["name"])} · {esc(subj["course"])}</h2><p>{esc(subj["intro"])}</p>' + srch +
                '<div class="card rchart" id="ptChart"><h3>✏️ Tu progreso</h3><p class="muted">Teoría estudiada y nota media de los tests de cada laboratorio, en este dispositivo.</p></div>'
                f'<div class="pt-grid">{"".join(cards)}</div>'
                f'<div class="pt-sec"><h3>Bloques de saberes básicos</h3><div class="pt-blocks">{blocks}</div>'
                f'<p class="muted" style="font-size:14px">{avail} {"laboratorio disponible" if avail==1 else "laboratorios disponibles"}. El progreso se guarda en este dispositivo; para copiarlo a otro, usa ⚙ → Tu progreso.</p>' + prof_link + '</div>' + dl + '</section>\n')
        wr(os.path.join(DIST, sid, 'index.html'),
           portal_page(f'{subj["name"]} · {PLATFORM["name"]}', subj['intro'], '../', f'{subj["icon"]} {esc(subj["name"])}',
                       f'{esc(subj["course"])} · {esc(subj["region"])}. Elige un laboratorio.', body,
                       f'<a class="portal-link" href="../">← {esc(PLATFORM["name"])}</a>\n', extra,
                       fx_consulta(subj['name'], os.path.join(sdir, 'consulta.json'))))
        subjects.append((subj, avail))
        shortcuts.insert(0, {'name': subj['name'], 'url': f'./{sid}/', 'icons': [{'src': 'icons/icon-192.png', 'sizes': '192x192'}]})
    cards = ''.join(f'<article class="pt-card"><h3><span class="pt-ic">{s["icon"]}</span>{esc(s["name"])}</h3>'
                    f'<div class="pt-chips"><span class="pt-chip">{esc(s["course"])}</span><span class="pt-chip ok">{n} {"laboratorio" if n==1 else "laboratorios"}</span></div>'
                    f'<p>{esc(s["intro"])}</p><div class="pt-act"><a class="btn primary" href="{s["id"]}/">Entrar</a></div></article>' for s, n in subjects)
    wr(os.path.join(DIST, 'index.html'),
       portal_page(PLATFORM['name'], PLATFORM['description'], './', '🧪 ' + esc(PLATFORM['name']), esc(PLATFORM['description']),
                   f'<section class="panel active"><h2>Asignaturas</h2><div class="pt-grid">{cards}</div></section>\n'))
    manifest = {'name': PLATFORM['name'], 'short_name': PLATFORM['short'], 'description': PLATFORM['description'], 'lang': 'es',
                'start_url': './', 'scope': './', 'id': './', 'display': 'standalone', 'orientation': 'any',
                'background_color': '#0b1220', 'theme_color': '#0b1220', 'categories': ['education'],
                'icons': [{'src': 'icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any'},
                          {'src': 'icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'},
                          {'src': 'icons/maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}],
                'shortcuts': shortcuts[:4]}
    wr(os.path.join(DIST, 'manifest.webmanifest'), json.dumps(manifest, ensure_ascii=False, indent=1))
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

if __name__ == '__main__':
    main()
