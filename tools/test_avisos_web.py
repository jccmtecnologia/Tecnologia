#!/usr/bin/env python3
"""Avisos para el profesorado en el navegador: página de cada asignatura con avisos (contenido, filtros, marcas de «revisado», teclado,
CSP, sin JS, móvil) y columna «Avisos» del índice /Docencia/F2/. Requiere dist/ (`python3 build.py`)."""
import json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(D, 'tools'))
import validar_avisos as va
PORT = 8902; URL = f'http://localhost:{PORT}/'; fails = []; SH = os.path.join(D, 'shots')
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m)
    if not c: fails.append(m)
def foto(pg, n, **k):
    if os.environ.get('SHOTS'): os.makedirs(SH, exist_ok=True); pg.screenshot(path=os.path.join(SH, f'avisos_{n}.png'), **k)

ORIG = {sid: json.loads(va.leer(p)) for sid, p in va.archivos()}
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', os.path.join(D, 'dist')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for sid, orig in ORIG.items():
            av = [a for a in orig['avisos'] if a['estado'] == 'pendiente']; ctx = br.new_context(viewport={'width': 1200, 'height': 900}, service_workers='block'); pg = ctx.new_page(); err = []
            pg.on('pageerror', lambda e: err.append(str(e))); pg.on('console', lambda m: err.append(m.text) if m.type in ('error', 'warning') and 'blocked by Playwright' not in m.text else None)
            U = f'{URL}{sid}/profesorado/avisos/'; vis = lambda: pg.evaluate("[...document.querySelectorAll('.aviso:not([hidden])')].map(x=>x.id)"); est = lambda: pg.locator('#estado').inner_text()
            sel = lambda i, v: pg.select_option('#' + i, v); pg.goto(U)
            t = pg.evaluate("[...document.querySelectorAll('.aviso')].map(c=>[c.id,c.querySelector('.tipo').textContent,c.querySelector('h3').textContent,...[...c.querySelectorAll('dd')].map(x=>x.textContent)])")
            ok(sorted(t) == sorted([a['id'], orig['tipos'][a['tipo']], a['titulo'], a['revisar'], a['motivo'], a['comparar']] for a in av), f'{sid}: los {len(av)} avisos salen completos y cada uno con la etiqueta de su tipo')
            lug = pg.evaluate("Object.fromEntries([...document.querySelectorAll('.aviso')].map(c=>[c.id,(c.querySelector('.ref')||{}).textContent||'']))")
            ok(all(bool(lug[a['id']]) == bool(a['lab']) and lug[a['id']].endswith(a.get('parte', '')) for a in av), f'{sid}: cada aviso de un laboratorio dice en qué simulación o apartado está')
            bad = []
            for lab in ['', 'general', *sorted({a['lab'] for a in av if a['lab']})]:
                for tp in ['', *orig['tipos']]:
                    sel('f-lab', lab) if pg.locator(f'#f-lab option[value="{lab}"]').count() else bad.append(lab); sel('f-tipo', tp); e = {a['id'] for a in av if (not lab or (a['lab'] or 'general') == lab) and (not tp or a['tipo'] == tp)}
                    if set(vis()) != e or pg.locator('#vacio').is_visible() != (not e): bad.append((lab, tp))
            ok(not bad, f'{sid}: los filtros por laboratorio y tipo muestran justo lo que toca {bad[:2]}')
            pg.click('#f-limpiar'); ok(len(vis()) == len(av) and f'quedan {len(av)} sin revisar' in est(), f'{sid}: quitar filtros y recuento inicial')
            # marcas
            x, cad = next(a['id'] for a in av if a['tipo'] != 'caduca'), next(a['id'] for a in av if a['tipo'] == 'caduca'); mk = lambda i: pg.locator(f'#{i} input')
            mk(x).check(); mk(cad).check(); pg.reload(); ok(mk(x).is_checked() and mk(cad).is_checked() and f'quedan {len(av) - 2} sin revisar' in est(), f'{sid}: las marcas se conservan al recargar')
            ks = pg.evaluate('Object.keys(localStorage)'); ok([k for k in ks if not k.startswith('plat.')] == [f'educapp.f2.avisos.{sid}'], f'{sid}: solo se guarda la clave de avisos {ks}')
            sel('f-estado', 'hecho'); ok(set(vis()) == {x, cad}, f'{sid}: filtro «Revisados»'); sel('f-estado', 'falta'); ok(len(vis()) == len(av) - 2, f'{sid}: filtro «Sin revisar»')
            sg = vis()[0]; mk(sg).focus(); pg.keyboard.press('Space'); ok(sg not in vis() and pg.evaluate("document.activeElement.closest('.aviso')?.id") == vis()[0], f'{sid}: con el teclado, al ocultarse un aviso el foco pasa al siguiente'); pg.click('#f-limpiar'); mk(sg).uncheck()
            pg.evaluate("([s,x,c])=>{const k='educapp.f2.avisos.'+s,m=JSON.parse(localStorage[k]);m[x].h='00000000';m[c].f='2020-01-15';localStorage[k]=JSON.stringify(m)}", [sid, x, cad]); pg.reload()
            ok(not mk(x).is_checked() and not mk(cad).is_checked(), f'{sid}: la marca caduca si cambia el texto o, en «Revisar cada curso», al cambiar de curso')
            ok(pg.evaluate("['2026-08-31','2026-09-01','2027-06-20'].map(F2_AVISOS.curso)") == [2025, 2026, 2026], f'{sid}: el curso empieza el 1 de septiembre')
            pg.evaluate("s=>{localStorage['educapp.f2.avisos.'+s]='{no es json'}", sid); pg.reload(); ok(len(vis()) == len(av) and f'quedan {len(av)} sin' in est(), f'{sid}: un dato guardado dañado no rompe la página')
            lab = next(a['lab'] for a in av if a['lab']); pg.goto(U + '?lab=' + lab); ok(pg.input_value('#f-lab') == lab and all(a['lab'] == lab for a in av if a['id'] in vis()), f'{sid}: ?lab= abre la lista de un laboratorio')
            pg.goto(U + '?lab=%22%3E%3Cb%3E'); ok(len(vis()) == len(av), f'{sid}: un ?lab= desconocido se ignora')
            pg.goto(U); hs = pg.evaluate("[...document.querySelectorAll('.grupo a')].map(a=>a.href)"); ok(len(hs) == len({a['lab'] for a in av if a['lab']}) and all('educapp_context=f2' in h and pg.request.get(h).ok for h in hs), f'{sid}: los {len(hs)} enlaces a laboratorios existen y conservan el contexto docente')
            foto(pg, sid); mk(x).check(); pg.goto(URL + 'Docencia/F2/'); a_ = pg.locator(f'a[data-avisos="{sid}"]'); pg.wait_for_function(f"document.querySelector('a[data-avisos={sid}]').textContent==='{len(av) - 1} pendientes'"); ok(True, f'índice F2: la columna descuenta lo revisado ({a_.inner_text()})')
            foto(pg, 'indice'); a_.click(); ok(pg.url == U, 'índice F2: la celda abre la página de avisos'); ok(not err, f'{sid}: sin errores de consola ni de CSP {err[:2]}'); ctx.close()
            # dentro de cada laboratorio
            ctx = br.new_context(viewport={'width': 1200, 'height': 900}, service_workers='block'); pg = ctx.new_page(); err = []; pide = []; pg.on('pageerror', lambda e: err.append(str(e))); pg.on('request', lambda r: pide.append(r.url) if 'avisos' in r.url else None)
            labs = [l['id'] for l in json.loads(va.leer(D, 'src', sid, 'asignatura.json'))['labs'] if os.path.exists(os.path.join(D, 'dist', sid, l['id'], 'index.html'))]; bad = []; sig = 0
            for lab in labs:
                mios = [a for a in av if a['lab'] == lab]; pg.goto(f'{URL}{sid}/{lab}/'); pg.wait_for_timeout(150)
                if pg.locator('.av-btn, .av-panel, .f1-context').count() or pide: bad.append((lab, 'se ve sin contexto docente'))
                pg.goto(f'{URL}{sid}/{lab}/?educapp_context=f2')
                if not mios:
                    pg.wait_for_timeout(300); bad += [(lab, 'botón sin avisos')] if pg.locator('.av-btn').count() else []; pide.clear(); continue
                bt = pg.locator('.av-btn'); bt.wait_for(); ini = bt.inner_text(); bt.click(); d = pg.evaluate("[...document.querySelectorAll('.av-panel li')].map(l=>[l.querySelector('.av-tipo').textContent,l.querySelector('h3').textContent,...[...l.querySelectorAll('p')].map(x=>x.textContent)])")
                if ini != f'Avisos: {len(mios)} sin revisar' or d != [[orig['tipos'][a['tipo']], a['titulo'], 'Qué revisar: ' + a['revisar'], 'Por qué: ' + a['motivo'], 'Compáralo con: ' + a['comparar']] for a in mios]: bad.append((lab, ini, d[:1]))
                if lab == labs[0]: foto(pg, 'lab'); 
                for i, a in enumerate(mios):
                    if pg.locator('.av-panel').is_hidden(): bt.click()
                    pg.locator('.av-panel li').nth(i).locator('button').click(); act = pg.locator('nav button.active').get_attribute('data-tab')
                    if act != a['lugar'] or pg.locator('.av-panel').is_visible(): bad.append((a['id'], act))
                    elif a.get('parte') and not pg.evaluate("([t,p])=>{const e=document.activeElement;return e.tagName==='H3'&&e.textContent.startsWith(p+' ·')&&e.closest('section.panel').id===t}", [a['lugar'], a['parte']]): bad.append((a['id'], 'no llega a la parte'))
                    elif a.get('apartado') and a['apartado'] not in pg.evaluate("document.querySelector('#teoriaApp').innerHTML"): bad.append((a['id'], 'no llega al apartado'))
                    sig += 1
                pide.clear()
            ok(not bad and sig == len([a for a in av if a['lab']]), f'{sid}: los {len(labs)} laboratorios muestran solo sus avisos con su etiqueta, solo desde Docencia F2, y los {sig} botones llevan a su sitio {bad[:3]}')
            bt.click(); pg.locator('.av-panel input').first.check(); ok(bt.inner_text() == f'Avisos: {len(mios) - 1} sin revisar', f'{sid}: marcar en el laboratorio descuenta del botón'); pg.keyboard.press('Escape'); ok(pg.locator('.av-panel').is_hidden() and pg.evaluate("document.activeElement.className").endswith('av-btn') and bt.get_attribute('aria-expanded') == 'false', f'{sid}: Escape cierra el panel y devuelve el foco')
            pg.goto(U); ok(mk(mios[0]['id']).is_checked(), f'{sid}: la marca del laboratorio se ve en la página de avisos'); ok(not err, f'{sid}: laboratorios sin errores de JavaScript {err[:2]}')
            pg.set_viewport_size({'width': 360, 'height': 780}); pg.goto(f'{URL}{sid}/{mios[0]["lab"]}/?educapp_context=f2'); bt.click(); ok(pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), f'{sid}: panel del laboratorio sin desbordamiento a 360 px'); foto(pg, 'm_lab'); pg.evaluate("PLATSKIN.apply('paper',PLATSKIN.palette)"); foto(pg, 'm_lab_paper')
            un = va.leer(D, 'out', f'{sid.upper()}_{mios[0]["lab"]}_un_archivo.html'); ok(un and 'F2_AVISOS' not in un, f'{sid}: los archivos sueltos para el alumnado no llevan nada de los avisos'); ctx.close()
            ctx = br.new_context(viewport={'width': 360, 'height': 780}, service_workers='block'); pg = ctx.new_page(); pg.goto(U); ok(pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), f'{sid}: sin desbordamiento a 360 px'); foto(pg, 'm_' + sid); foto(pg, 'm2_' + sid, full_page=False)
            pg.evaluate("document.querySelector('.grupo').scrollIntoView()"); foto(pg, 'm3_' + sid); ctx.close()
            ctx = br.new_context(java_script_enabled=False); pg = ctx.new_page(); pg.goto(U); ok(pg.locator('.aviso').count() == len(av) and pg.locator('.aviso').last.is_visible() and not pg.locator('.rev').first.is_visible(), f'{sid}: sin JavaScript se leen todos los avisos')
            pg.goto(URL + 'Docencia/F2/'); ok(pg.locator(f'a[data-avisos="{sid}"]').inner_text() == f'{len(av)} pendientes', 'índice F2: sin JavaScript queda el total'); ctx.close()
        br.close()
finally: srv.terminate()
idx = va.leer(D, 'dist/Docencia/F2/index.html'); subs = json.loads(va.leer(D, 'src/platform.json'))['subjects']
ok(all((f'data-avisos="{s}"' in idx) == (s in ORIG) and os.path.exists(os.path.join(D, 'dist', s, 'profesorado/avisos/index.html')) == (s in ORIG) for s in subs), 'solo tienen página y enlace las asignaturas con avisos')
print('Todo correcto: avisos en el navegador' if not fails else f'FALLAN {len(fails)}: {fails}')
sys.exit(1 if fails else 0)
