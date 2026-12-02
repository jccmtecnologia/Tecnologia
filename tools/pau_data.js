#!/usr/bin/env node
/* Extrae los bancos de problemas de los laboratorios de una asignatura para el simulacro PAU y el modo profesor.
   Uso: node tools/pau_data.js src/<asignatura>  → JSON por la salida estándar.
   Carga en un contexto aislado las librerías de cada laboratorio (figuras, símbolos, motor de bloques…) y su banco.js,
   dibuja los enunciados que llevan figura y separa enunciado, apartados con su puntuación y solución. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), CORE = path.join(ROOT, 'src', 'core');
const LIBS = ['util.js', 'simbolos.js', 'circuitos.js', 'control.js', 'bloques.js', 'materiales.js', 'alterna.js', 'logic.js', 'est.js', 'gates.js', 'seq.js', 'kit.js', 'emer.js', 'proy.js', 'sost.js', 'figs.js', 'banco.js'];
const sdir = path.resolve(process.argv[2]);
const subj = JSON.parse(fs.readFileSync(path.join(sdir, 'asignatura.json'), 'utf8'));
const out = {subject: subj.id, labs: {}};
const num = s => parseFloat(String(s).replace(',', '.'));
const errs = [];

function parse(lab, g, x) {
  const html = typeof x.html === 'function' ? x.html() : x.html;
  const body = html.replace(/^<details[^>]*>\s*<summary>[\s\S]*?<\/summary>/, '').replace(/<\/details>\s*$/, '');
  const cut = body.indexOf('<h4>Solución</h4>');
  if (cut < 0) { errs.push(`${lab} ${x.id}: sin «Solución»`); return null; }
  const enun = body.slice(0, cut).trim(), sol = body.slice(cut + '<h4>Solución</h4>'.length).trim();
  const ol = enun.match(/<ol type="a">([\s\S]*?)<\/ol>/);
  const parts = ol ? [...ol[1].matchAll(/<li>\s*\(([\d,]+)\s*p\)\s*([\s\S]*?)<\/li>/g)].map((m, i) => ({l: 'abcdefgh'[i], p: num(m[1]), q: m[2].trim()})) : [];
  const tot = parts.reduce((a, b) => a + b.p, 0);
  if (!parts.length || Math.abs(tot - 2.5) > 1e-9) errs.push(`${lab} ${x.id}: apartados ${parts.length}, suma ${tot}`);
  return {id: x.id, t: x.t, g: g.k, gn: g.n, enun, sol, res: x.res, parts};
}

for (const item of subj.labs) {
  const ldir = path.join(sdir, item.id);
  if (!fs.existsSync(path.join(ldir, 'lab.json'))) continue;
  /* "simulacro": false en asignatura.json = su banco se queda en el laboratorio (bloques A, E y G, que no son ejercicios del modelo);
     gen_claves_pau.py los pide igualmente con --todos para comprobar sus soluciones */
  if (item.simulacro === false && !process.argv.includes('--todos')) continue;
  const meta = JSON.parse(fs.readFileSync(path.join(ldir, 'lab.json'), 'utf8'));
  const stub = {querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, addEventListener() {}, createElement: () => ({style: {}, getContext: () => null, setAttribute() {}, appendChild() {}})};
  const ctx = {LAB: {}, PLAT: {cfg: {}}, document: stub, console, Math, JSON, Date, Number, String, Array, Object, isFinite, parseFloat, parseInt, setTimeout() {}, addEventListener() {}};
  ctx.window = ctx; ctx.self = ctx; vm.createContext(ctx);
  let code = fs.readFileSync(path.join(CORE, 'js', 'svg.js'), 'utf8') + '\n';
  for (const f of LIBS) if (fs.existsSync(path.join(ldir, f))) code += fs.readFileSync(path.join(ldir, f), 'utf8') + '\n;\n';
  vm.runInContext(code, ctx, {filename: item.id});
  const B = ctx.LAB.banco;
  const groups = B.groups.map(g => ({k: g.k, n: g.n, d: g.d, p: g.p.map(x => parse(item.id, g, x)).filter(Boolean)}));
  out.labs[item.id] = {id: item.id, title: meta.title || meta.short, short: meta.short, icon: meta.icon, block: meta.block, groups};
}
/* claves del modo en pantalla (tools/gen_claves_pau.py → src/<asignatura>/pau_claves.json) */
const KF = path.join(sdir, 'pau_claves.json');
if (!process.argv.includes('--sin-claves') && fs.existsSync(KF)) {
  const C = JSON.parse(fs.readFileSync(KF, 'utf8')); out.units = C.units; out.wrong = C.wrong; let n = 0;
  for (const [lab, L] of Object.entries(out.labs)) for (const g of L.groups) for (const p of g.p) { const k = (C.keys[lab] || {})[p.id]; if (k) { p.k = k; n++; } }
  out.keyed = n;
}
if (errs.length) { console.error('pau_data.js:\n' + errs.join('\n')); process.exit(1); }
process.stdout.write(JSON.stringify(out));
