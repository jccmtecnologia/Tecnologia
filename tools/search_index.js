#!/usr/bin/env node
/* Índice del buscador del portal: apartados de teoría y problemas de todos los laboratorios de una asignatura.
   Uso: node tools/search_index.js src/<asignatura> → JSON por la salida estándar.
   Cada entrada guarda el título, un extracto y las palabras distintas del texto (sin tildes, en minúsculas),
   para buscar sin conexión sin cargar los laboratorios.
   Cada laboratorio se indexa por separado: si uno falla, se escribe en la salida de error una línea
   «SEARCH_INDEX_ERROR<TAB>laboratorio<TAB>motivo» (build.py la trata como un fallo de ese laboratorio) y se indexan los demás.
   Los motores propios de un laboratorio se declaran en lab.json → libs y se cargan antes de figs.js. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const CORE = path.join(__dirname, '..', 'src', 'core');
const sdir = path.resolve(process.argv[2]);
const subj = JSON.parse(fs.readFileSync(path.join(sdir, 'asignatura.json'), 'utf8'));
const LIBS = ['util.js', 'simbolos.js', 'circuitos.js', 'control.js', 'bloques.js', 'materiales.js', 'alterna.js', 'logic.js', 'est.js', 'gates.js', 'seq.js', 'kit.js', 'emer.js', 'proy.js', 'sost.js', 'figs.js', 'theory.js', 'banco.js'];
const STOP = new Set('a al algo como con cual cuando de del desde donde el ella en entre es esa ese eso esta este esto hay la las lo los mas mismo muy no o para pero por que se sea si sin sobre son su sus tambien tiene un una uno unos y ya'.split(' '));
const plain = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const words = s => [...new Set(norm(s).split(/[^a-z0-9ñ]+/).filter(w => w.length > 1 && !STOP.has(w)))].join(' ');
const out = [];
for (const item of subj.labs) try {
  const ldir = path.join(sdir, item.id);
  if (!fs.existsSync(path.join(ldir, 'lab.json'))) continue;
  const meta = JSON.parse(fs.readFileSync(path.join(ldir, 'lab.json'), 'utf8'));
  const stub = {querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, addEventListener() {}, createElement: () => ({style: {}, getContext: () => null})};
  const ctx = {LAB: {}, PLAT: {cfg: {}}, document: stub, console, setTimeout() {}, addEventListener() {}};
  ctx.window = ctx; vm.createContext(ctx);
  let code = fs.readFileSync(path.join(CORE, 'js', 'svg.js'), 'utf8') + '\n';
  const libs = Array.isArray(meta.libs) ? meta.libs : [], i = LIBS.indexOf('figs.js');
  for (const f of [...LIBS.slice(0, i), ...libs.filter(f => !LIBS.includes(f)), ...LIBS.slice(i)]) if (fs.existsSync(path.join(ldir, f))) code += fs.readFileSync(path.join(ldir, f), 'utf8') + '\n;\n';
  vm.runInContext(code, ctx, {filename: item.id});
  const id = x => x, h = {eq: id, tip: id, warn: id, ev: id, det: (t, b) => t + ' ' + b, fig: (s, c) => c,
    tbl: (hd, rows) => hd.join(' ') + ' ' + rows.map(r => r.join(' ')).join(' ')};
  const local = [];   // las entradas del laboratorio solo pasan al índice si se indexa entero: un fallo a medias no deja entradas parciales
  const T = ctx.LAB.theory(h);
  for (const s of T.SEC) {
    if (s.id === 'banco') continue;
    let html = ''; try { html = typeof s.html === 'function' ? s.html() : (s.html || ''); } catch (e) { html = ''; }
    const txt = plain(html);
    local.push({l: item.id, ty: 't', id: s.id, t: s.t, k: s.k || '', x: txt.slice(0, 150), w: words(s.t + ' ' + (s.k || '') + ' ' + txt)});
  }
  for (const g of ctx.LAB.banco.groups) for (const p of g.p) {
    let html = ''; try { html = typeof p.html === 'function' ? p.html() : p.html; } catch (e) { html = ''; }
    const enun = plain(html.split('<h4>Solución</h4>')[0].replace(/<summary>[\s\S]*?<\/summary>/, '')).replace(/^Enunciado\.\s*/, '');
    local.push({l: item.id, ty: 'p', id: p.id, t: p.t, k: g.n, x: enun.slice(0, 150), w: words(p.t + ' ' + g.n + ' ' + plain(html))});
  }
  for (const e of local) out.push(e);
  out.labs = out.labs || {};
  out.labs[item.id] = {short: meta.short, icon: meta.icon};
} catch (e) {
  process.stderr.write('SEARCH_INDEX_ERROR\t' + item.id + '\t' + String(e && e.message || e).replace(/\s+/g, ' ').slice(0, 300) + '\n');
}
process.stdout.write(JSON.stringify({labs: out.labs, docs: out.slice()}));
