#!/usr/bin/env node
'use strict';
/* Comprobaciones de PAU_CONV.makeExam sin navegador (las llama tools/test_makeexam.py).
   Uso: node tools/pau_conv_check.js <PAU_DATA.json> [--capturar-sorteos <pau.js de referencia>]
   PAU_CFG es el de la línea base (tools/fixtures/pau_v1/estructura.json → cfg), igual que el actual (huella de PR-03).
   Escribe una línea «✔ …» o «✘ …» por comprobación y sale con 1 si falla alguna.
   Con --capturar-sorteos ejecuta el bloque de generación del pau.js de referencia (línea base) con un crypto falso
   y semillas fijas, y escribe tools/fixtures/pau_v1/sorteos.json (solo con autorización: ver LEEME.md). */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), FX = path.join(ROOT, 'tools', 'fixtures', 'pau_v1');
const DATA = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const EST = JSON.parse(fs.readFileSync(path.join(FX, 'estructura.json'), 'utf8')), CFG = EST.cfg;
const SRC = fs.readFileSync(path.join(ROOT, 'src', 'core', 'js', 'pau_conv.js'), 'utf8');
let fails = 0;
const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) fails++; };
/* JSON canónico (claves ordenadas), como los fixtures escritos por tools/test_pau_v1.py */
const ord = x => Array.isArray(x) ? x.map(ord) : (x && typeof x === 'object' ? Object.keys(x).sort().reduce((o, k) => (o[k] = ord(x[k]), o), {}) : x);
const J = x => JSON.stringify(ord(x));

/* RNG de prueba: mulberry32 (32 bits). u32() da el entero; f() el número en [0, 1) que daría crypto con ese entero */
function mulberry(seed) { let a = seed >>> 0; const u32 = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (t ^ (t >>> 14)) >>> 0; };
  return {u32, f: () => u32() / 4294967296}; }

/* contexto aislado: sin window, document ni localStorage (si el código los tocara, fallaría). Math.random lanza. */
function contexto(extra) {
  const ctx = Object.assign({console: {warn() {}, log() {}}, JSON, Object, Array, String, Number, Set, Map, Uint32Array, TypeError, RangeError, Error,
    Math: Object.assign(Object.create(Math), {random() { throw new Error('Math.random llamado'); }})}, extra || {});
  ctx.globalThis = ctx; vm.createContext(ctx); return ctx;
}
function cargar(extra) { const ctx = contexto(extra); vm.runInContext(SRC, ctx, {filename: 'pau_conv.js'}); return ctx; }

const SEMILLAS = [1, 7, 42, 2025, 20261203, 0xC0FFEE, 99991, 31337];
const N_SORTEOS = 40;

/* ---------------------------------------------------------------- captura de la referencia (línea base) */
const iCap = process.argv.indexOf('--capturar-sorteos');
if (iCap > 0) {
  const ref = fs.readFileSync(process.argv[iCap + 1], 'utf8');
  const a = ref.indexOf('/* ---------- problemas y huecos del examen ---------- */'), b = ref.indexOf('/* ---------- piezas de HTML ---------- */');
  if (a < 0 || b < 0) { console.error('no encuentro el bloque de generación en el pau.js de referencia'); process.exit(2); }
  const out = {origen: 'pau.js de main c68c44d (antes de PR-04), crypto falso con mulberry32', semillas: SEMILLAS, sorteos: {}};
  for (const s of SEMILLAS) {
    const r = mulberry(s);
    const ctx = contexto({D: DATA, C: CFG, crypto: {getRandomValues(arr) { arr[0] = r.u32(); return arr; }}});
    vm.runInContext(ref.slice(a, b) + '\n;globalThis.__R={draw,encode,SLOTS};', ctx);
    const R = ctx.__R, cods = [], usados = new Set();
    for (let i = 0; i < N_SORTEOS; i++) {
      // la mitad de los sorteos con avoid, como las versiones del modo profesorado
      const idx = i % 2 ? R.draw(usados) : R.draw();
      if (i % 2) idx.forEach((x, k) => usados.add(R.SLOTS[k].pool[x]));
      cods.push(R.encode(idx));
    }
    out.sorteos[s] = cods;
  }
  fs.writeFileSync(path.join(FX, 'sorteos.json'), JSON.stringify(out, null, 1) + '\n');
  console.log('sorteos.json: ' + SEMILLAS.length + ' semillas × ' + N_SORTEOS + ' sorteos');
  process.exit(0);
}

const ctx = cargar({crypto: require('crypto').webcrypto});
const PC = ctx.PAU_CONV;
const mk = (o) => PC.makeExam(CFG, DATA, o);

/* ---------------------------------------------------------------- C. compatibilidad con los fixtures de PR-01 */
const COD = JSON.parse(fs.readFileSync(path.join(FX, 'codigos.json'), 'utf8'));
const X = mk({rng: mulberry(1).f});
ok(J(X.EX.map(e => ({name: e.name, lab: e.lab.id, pts: e.pts, comp: !!e.comp, opts: e.opts.map(o => o.k)}))) === J(EST.ex), 'compatibilidad: ejercicios iguales que estructura.json');
ok(J(X.SLOTS.map(s => ({ex: s.ex, k: s.k, pool: s.pool}))) === J(EST.slots), 'compatibilidad: 7 huecos con los mismos pools (ids y orden) que estructura.json');
ok(X.MAX === EST.max, 'compatibilidad: MAX = ' + X.MAX);
ok(J([...Array(26).keys()].map(X.penalty)) === J(EST.penalizacion), 'compatibilidad: penalización por unidades de 0 a 25 errores igual');
let malos = 0;
for (const v of COD.validos) {
  const c = X.encode(v.idx), d = X.decode(v.c), x = X.exam(v.idx).map(e => e.opts.map(o => [o.k, o.p.lab + ':' + o.p.id]));
  if (c !== v.c || J(d) !== J(v.d) || J(x) !== J(v.x)) malos++;
}
ok(malos === 0 && COD.validos.length === 500, `compatibilidad: los ${COD.validos.length} códigos históricos (encode, decode y problemas) — ${malos} distintos`);
const dm = COD.alterados.map(c => X.decode(c));
ok(J(dm) === J(COD.resultado_alterados), `compatibilidad: ${COD.alterados.length} códigos alterados o mal escritos dan lo mismo que en la línea base`);

/* ---------------------------------------------------------------- A. determinismo */
const SOR = JSON.parse(fs.readFileSync(path.join(FX, 'sorteos.json'), 'utf8'));
function sorteos(E) { const cods = [], usados = new Set();
  for (let i = 0; i < SOR.sorteos[SOR.semillas[0]].length; i++) { const idx = i % 2 ? E.draw(usados) : E.draw(); if (i % 2) idx.forEach((x, k) => usados.add(E.SLOTS[k].pool[x])); cods.push(E.encode(idx)); }
  return cods; }
let distintos = 0;
for (const s of SOR.semillas) if (J(sorteos(mk({rng: mulberry(s).f}))) !== J(SOR.sorteos[s])) distintos++;
ok(distintos === 0, `determinismo: con el mismo RNG, los sorteos son los de la línea base (${SOR.semillas.length} semillas × ${SOR.sorteos[SOR.semillas[0]].length}, con y sin avoid) — ${distintos} semillas distintas`);
ok(J(sorteos(mk({rng: mulberry(5).f}))) === J(sorteos(mk({rng: mulberry(5).f}))), 'determinismo: dos exámenes independientes con el mismo RNG dan los mismos sorteos');
const ctx2 = cargar({crypto: require('crypto').webcrypto});
ok(J(sorteos(ctx2.PAU_CONV.makeExam(CFG, DATA, {rng: mulberry(5).f}))) === J(sorteos(mk({rng: mulberry(5).f}))), 'determinismo: igual en otro contexto con pau_conv.js cargado de nuevo');
ok(J(sorteos(mk({rng: mulberry(5).f}))) !== J(sorteos(mk({rng: mulberry(6).f}))), 'determinismo: RNG distintos dan sorteos distintos');
const c1 = mk({rng: () => 0}).draw(), c2 = mk({rng: () => 0.999999}).draw();
ok(c1.every(v => v === 0) && c2.every((v, i) => v === X.SLOTS[i].pool.length - 1), 'determinismo: rng 0 → primer problema de cada pool; rng ≈1 → el último');
const dflt = [...Array(200)].map(() => X.encode(mk().draw()));
ok(new Set(dflt).size > 150 && dflt.every(c => X.decode(c)), `RNG por defecto (crypto): 200 sorteos válidos, ${new Set(dflt).size} distintos, sin Math.random`);

/* ---------------------------------------------------------------- B. aislamiento */
const r1 = mulberry(9), r2 = mulberry(9);
const E1 = mk({rng: r1.f}), E2 = mk({rng: r2.f});
ok(E1.EX !== E2.EX && E1.SLOTS !== E2.SLOTS && E1.P !== E2.P && E1.conf !== E2.conf && E1.SLOTS[0].pool !== E2.SLOTS[0].pool && E1.P['neumatica:1.1'] !== E2.P['neumatica:1.1'],
  'aislamiento: cada examen tiene sus propios EX, SLOTS, pools, P, problemas y configuración');
const congelado = o => Object.isFrozen(o);
ok([E1, E1.EX, E1.EX[0], E1.EX[0].opts, E1.EX[0].opts[0], E1.EX[0].opts[0].pool, E1.SLOTS, E1.SLOTS[3], E1.P, E1.P['neumatica:1.1'], E1.conf, E1.conf.units, E1.conf.units[1], E1.conf.exercises[0].a].every(congelado),
  'aislamiento: el examen, sus ejercicios, huecos, pools, problemas y configuración están congelados');
const antes = J({ex: E2.EX.map(e => [e.name, e.pts]), s: E2.SLOTS, u: [...Array(10).keys()].map(E2.penalty)});
let lanzados = 0;
for (const f of [() => { E1.EX[0].pts = 99; }, () => { E1.SLOTS[0].pool.push('x'); }, () => { E1.conf.units[1][1] = 9; }, () => { E1.P['neumatica:1.1'].t = 'x'; }, () => { E1.draw = null; }, () => { delete E1.P['neumatica:1.1']; }])
  try { f(); } catch (_) { lanzados++; }
const despues = J({ex: E2.EX.map(e => [e.name, e.pts]), s: E2.SLOTS, u: [...Array(10).keys()].map(E2.penalty)});
ok(antes === despues && E1.EX[0].pts === 2.5 && E1.SLOTS[0].pool.length === X.SLOTS[0].pool.length && E1.penalty(2) === 0.25,
  `aislamiento: intentar modificar un examen no lo cambia ni altera otro (${lanzados}/6 intentos rechazados con excepción)`);
const cfg2 = JSON.parse(JSON.stringify(CFG)), E3 = PC.makeExam(cfg2, DATA, {rng: mulberry(1).f});
cfg2.units[1][1] = 9; cfg2.exercises[0].a.reverse(); cfg2.minutes = 1;
ok(E3.penalty(2) === 0.25 && J(E3.SLOTS[0].pool) === J(X.SLOTS[0].pool) && E3.conf.minutes === 90, 'aislamiento: cambiar la configuración después de crear el examen no lo afecta');
const a1 = E1.draw(), a2 = E2.draw(); E1.draw(); E1.draw(); const b2 = E2.draw(), Eref = mk({rng: mulberry(9).f}); Eref.draw();
ok(J(a1) === J(a2) && J(b2) === J(Eref.draw()), 'aislamiento: sortear en un examen no avanza el sorteo de otro');
const nP = Object.keys(DATA.labs).reduce((a, k) => a + DATA.labs[k].groups.reduce((b, g) => b + g.p.length, 0), 0);
ok(Object.keys(E1.P).length === nP && !Object.isFrozen(DATA.labs['neumatica'].groups[0].p[0]) && DATA.labs['neumatica'].groups[0].p[0].lab === undefined,
  `aislamiento: makeExam no modifica PAU_DATA (${nP} problemas copiados; los originales siguen sin «lab» y sin congelar)`);
ok(!('window' in ctx) && !('document' in ctx) && !('localStorage' in ctx), 'pureza: makeExam, draw, encode, decode, exam y penalty funcionan en un contexto sin window, document ni localStorage');

/* ---------------------------------------------------------------- B2. aislamiento profundo (revisión de PR-04)
   Se recorre todo lo alcanzable desde un examen (EX, SLOTS, P, conf y resultados de exam) y se exige que ningún objeto
   o array sea el mismo que en otro examen o en PAU_DATA/PAU_CFG, y que todos estén congelados uno a uno. */
function objetos(...raices) {
  const vistos = new Set(), pila = [...raices];
  while (pila.length) { const o = pila.pop(); if (!o || typeof o !== 'object' || vistos.has(o)) continue; vistos.add(o); for (const v of Object.values(o)) pila.push(v); }
  return vistos;
}
const comunes = (a, b) => { let n = 0; for (const o of a) if (b.has(o)) n++; return n; };
const IDX = [COD.validos[0].idx, COD.validos[123].idx, COD.validos[499].idx];
const alcanzable = E => objetos(E.EX, E.SLOTS, E.P, E.conf, ...IDX.map(i => E.exam(i)));
const ID = 'neumatica:1.1', ID2 = 'maquinas-termicas:4.1';
const F1 = mk({rng: mulberry(3).f}), F2 = mk({rng: mulberry(3).f});
ok(Object.keys(F1.P).every(k => F1.P[k].parts !== F2.P[k].parts && F1.P[k].parts.every((pt, i) => pt !== F2.P[k].parts[i])),
  'aislamiento profundo: P[id].parts y cada apartado son distintos en cada examen (los 141 problemas)');
ok(F1.EX.every((e, i) => e.lab !== F2.EX[i].lab && e.lab.groups !== F2.EX[i].lab.groups && e.lab.groups.every((g, j) => g !== F2.EX[i].lab.groups[j] && g.p !== F2.EX[i].lab.groups[j].p && g.p.every((p, k) => p !== F2.EX[i].lab.groups[j].p[k] && p.parts !== F2.EX[i].lab.groups[j].p[k].parts))),
  'aislamiento profundo: EX[i].lab, sus grupos, sus listas de problemas, los problemas y sus apartados son distintos en cada examen');
const A1 = alcanzable(F1), A2 = alcanzable(F2), AD = objetos(DATA, CFG);
ok(comunes(A1, A2) === 0, `aislamiento profundo: ningún objeto o array compartido entre dos exámenes (${A1.size} objetos recorridos; ${comunes(A1, A2)} compartidos)`);
ok(comunes(A1, AD) === 0, `aislamiento profundo: ningún objeto o array del examen es de PAU_DATA o PAU_CFG (${comunes(A1, AD)} compartidos)`);
const sinCongelar = [...A1].filter(o => !Object.isFrozen(o)).length;
ok(sinCongelar === 0, `aislamiento profundo: los ${A1.size} objetos alcanzables (incluidos los resultados de exam) están congelados uno a uno (${sinCongelar} sin congelar)`);
// foto completa de un examen, para comprobar que nada lo cambia
const foto = E => JSON.stringify({ex: E.EX, slots: E.SLOTS, p: E.P, conf: E.conf, exam: IDX.map(i => E.exam(i)), cod: IDX.map(i => E.encode(i)), pen: [...Array(8).keys()].map(E.penalty)});
const fotoData = () => JSON.stringify(DATA) + JSON.stringify(CFG);
// datos originales modificados después de crear el examen
const DATA2 = JSON.parse(JSON.stringify(DATA)), CFG2 = JSON.parse(JSON.stringify(CFG));
const G2 = PC.makeExam(CFG2, DATA2, {rng: mulberry(3).f}), f0 = foto(G2), G3 = PC.makeExam(CFG2, DATA2, {rng: mulberry(1).f});
let modificables = true;
try {
  const pn = DATA2.labs.neumatica.groups[0].p[0];
  pn.parts[0].p = 99; pn.parts.push({l: 'z', p: 1, q: 'x'}); pn.t = 'cambiado'; pn.enun = '';
  DATA2.labs['maquinas-termicas'].groups[0].p.reverse(); DATA2.labs['maquinas-termicas'].groups[0].k = 'otro'; DATA2.labs.materiales.title = 'x';
  CFG2.units[1][1] = 9; CFG2.exercises[0].a.length = 0;
} catch (_) { modificables = false; }
ok(modificables, 'aislamiento profundo: makeExam no congela ni bloquea PAU_DATA ni PAU_CFG (se siguen pudiendo modificar)');
ok(modificables && foto(G2) === f0 && J(sorteos(G3)) === J(SOR.sorteos[1]), 'aislamiento profundo: modificar PAU_DATA y PAU_CFG después de crear el examen no lo altera (apartados, títulos, orden de un grupo, nombres, unidades, pools) ni cambia sus sorteos');
// intentos de modificar datos anidados de un examen
const f2 = foto(F2), fd = fotoData();
const R = F1.exam(IDX[1]);
const intentos = [
  () => { F1.P[ID].parts[0].p = 99; }, () => { F1.P[ID].parts.push({}); }, () => { F1.P[ID2].parts[1].q = 'x'; },
  () => { F1.EX[0].lab.title = 'x'; }, () => { F1.EX[0].lab.groups.reverse(); }, () => { F1.EX[0].lab.groups[0].p[0].parts[0].p = 0; },
  () => { F1.EX[2].lab.groups[1].p.pop(); }, () => { F1.conf.exercises[0].a.push('x'); },
  () => { R[0].opts[0].p.parts[0].p = 99; }, () => { R[0].opts[0].p.parts.push({}); }, () => { R[0].e.lab.groups[0].k = 'x'; },
  () => { R[0].e.opts[0].pool.push('x'); }, () => { R[0].opts.push({}); }, () => { R[0].opts[0].p = F1.P[ID]; }, () => { R.push({}); }];
let rechazados = 0; for (const f of intentos) try { f(); } catch (_) { rechazados++; }
ok(rechazados === intentos.length, `aislamiento profundo: los ${intentos.length} intentos de modificar datos anidados (problemas, apartados, laboratorios, grupos, pools, configuración y resultados de exam) lanzan excepción (${rechazados})`);
ok(foto(F2) === f2 && fotoData() === fd && foto(F1) === foto(mk({rng: mulberry(3).f})), 'aislamiento profundo: tras esos intentos, el propio examen, otro examen y PAU_DATA siguen intactos');
// la protección de los resultados no depende solo del objeto exterior
const R2 = F1.exam(IDX[1]), suelto = Object.assign({}, R2[0]), sueltoOpt = Object.assign({}, R2[0].opts[0]);
let anidados = 0; for (const f of [() => { suelto.opts[0].p.parts[0].p = 99; }, () => { sueltoOpt.p.parts.push({}); }, () => { suelto.e.lab.groups[0].p.length = 0; }, () => { sueltoOpt.p.parts[0].q = ''; }]) try { f(); } catch (_) { anidados++; }
const AR = objetos(R2);
ok(anidados === 4 && comunes(AR, AD) === 0 && comunes(AR, A2) === 0 && R2 !== R && R2[0] !== R[0],
  'aislamiento profundo: copiando el exterior de un resultado de exam, sus datos anidados siguen protegidos y no son de PAU_DATA ni de otro examen; cada llamada devuelve objetos nuevos');

/* ---------------------------------------------------------------- contrato del RNG */
const lanza = (f, tipo) => { try { f(); return false; } catch (e) { return e instanceof tipo || e.constructor.name === tipo.name; } };
ok(lanza(() => mk({rng: 0.5}), TypeError) && lanza(() => mk({rng: 'crypto'}), TypeError) && lanza(() => mk({rng: null}), TypeError), 'RNG: si no es una función, makeExam lanza TypeError');
const invalidos = [1, -0.1, NaN, Infinity, '0.5', undefined, null, 1.5];
ok(invalidos.every(v => lanza(() => mk({rng: () => v}).draw(), RangeError)), 'RNG: si devuelve 1, < 0, NaN, Infinity, texto, undefined, null o > 1, draw lanza RangeError');
let parcial = 0; const Em = mk({rng: () => (++parcial === 3 ? 7 : 0.5)});
ok(lanza(() => Em.draw(), RangeError) && parcial === 3, 'RNG: un valor inválido a mitad del sorteo lo corta (no devuelve un examen a medias)');
const sinCrypto = cargar({});
ok(lanza(() => sinCrypto.PAU_CONV.makeExam(CFG, DATA).draw(), Error) && (() => { try { sinCrypto.PAU_CONV.makeExam(CFG, DATA).draw(); } catch (e) { return /getRandomValues/.test(e.message); } })(),
  'RNG: sin crypto, el RNG por defecto lanza un error claro (no recurre a Math.random)');
ok(lanza(() => PC.makeExam({}, DATA), TypeError) && lanza(() => PC.makeExam(CFG, {}), TypeError), 'contrato: conv sin exercises/units o data sin labs → TypeError');
ok(X.id === null && mk({id: '2025-26'}).id === '2025-26' && X.esquema === 1 && X.conf.minutes === 90 && X.conf.subject === CFG.subject,
  'contrato: id (null en v1 salvo que se indique), esquema 1 y conf con la configuración recibida');
ok(['id', 'esquema', 'conf', 'EX', 'SLOTS', 'P', 'MAX', 'encode', 'decode', 'draw', 'exam', 'penalty', 'rng', 'expand'].every(k => k in X), 'contrato: el examen expone id, esquema, conf, EX, SLOTS, P, MAX, encode, decode, draw, exam, penalty, rng y expand');
ok(J(X.expand('estructuras', ['esfuerzos', 'reacciones', 'diagramas'])) === J(EST.extra.find(l => l.lab === 'estructuras').pool), 'contrato: expand da los pools de «Fuera del modelo» de estructura.json');

console.log(fails ? `FALLAN ${fails}` : 'OK: PAU_CONV.makeExam');
process.exit(fails ? 1 : 0);
