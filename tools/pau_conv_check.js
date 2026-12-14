#!/usr/bin/env node
'use strict';
/* Comprobaciones de PAU_CONV.makeExam sin navegador (las llama tools/test_makeexam.py).
   Uso: node tools/pau_conv_check.js <PAU_DATA.json> [--capturar-sorteos <pau.js de referencia>]
   PAU_CFG es el de la línea base (tools/fixtures/pau_v1/estructura.json → cfg), igual que el actual (huella de PR-03).
   La convocatoria que usa el simulacro desde PR-05b (CONV) es PAU_CFG + id «2025-26» + las listas congeladas de
   src/tei2/pau/2025-26.json, como la construye pau.js con PAU_CONVS; CFG solo (sin congelación) es la expansión de v1.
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
/* convocatoria del simulacro (PR-05b): PAU_CFG + id + listas congeladas, solo lo que inyecta el build en PAU_CONVS */
const CONG = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'tei2', 'pau', '2025-26.json'), 'utf8'));
const LISTAS = {huecos: CONG.huecos.map(h => ({ejercicio: h.ejercicio, opcion: h.opcion, problemas: h.problemas})),
  fueraDelModelo: CONG.fueraDelModelo.map(x => ({lab: x.lab, problemas: x.problemas}))};
const CONV = Object.assign({}, CFG, {id: '2025-26', congelacion: LISTAS});
const mk = (o) => PC.makeExam(CONV, DATA, o);        // el examen del simulacro
const mkV1 = (o) => PC.makeExam(CFG, DATA, o);       // sin congelación: expansión de grupos (v1)
const clon = o => JSON.parse(JSON.stringify(o));

/* ---------------------------------------------------------------- C. compatibilidad con los fixtures de PR-01 */
const COD = JSON.parse(fs.readFileSync(path.join(FX, 'codigos.json'), 'utf8'));
const X = mk({rng: mulberry(1).f}), XV1 = mkV1({rng: mulberry(1).f});
const huecos = E => J(E.SLOTS.map(s => ({ex: s.ex, k: s.k, pool: s.pool})));
const extra = E => J(E.XL.map(l => ({lab: l.lab, name: l.name, pool: l.pool})));
/* códigos históricos cuyo encode, decode o problemas no coinciden con codigos.json */
const codigosDistintos = E => COD.validos.filter(v => { const x = E.exam(v.idx).map(e => e.opts.map(o => [o.k, o.p.lab + ':' + o.p.id]));
  return E.encode(v.idx) !== v.c || J(E.decode(v.c)) !== J(v.d) || J(x) !== J(v.x); }).length;
for (const [E, n] of [[X, 'con la congelación (simulacro)'], [XV1, 'sin congelación (expansión v1)']]) {
  ok(J(E.EX.map(e => ({name: e.name, lab: e.lab.id, pts: e.pts, comp: !!e.comp, opts: e.opts.map(o => o.k)}))) === J(EST.ex), `compatibilidad ${n}: ejercicios iguales que estructura.json`);
  ok(huecos(E) === J(EST.slots), `compatibilidad ${n}: 7 huecos con los mismos pools (ids y orden) que estructura.json`);
  ok(extra(E) === J(EST.extra), `compatibilidad ${n}: «Fuera del modelo» (XL) con los mismos laboratorios, nombres y pools que estructura.json`);
  ok(E.MAX === EST.max, `compatibilidad ${n}: MAX = ` + E.MAX);
  ok(J([...Array(26).keys()].map(E.penalty)) === J(EST.penalizacion), `compatibilidad ${n}: penalización por unidades de 0 a 25 errores igual`);
  const malos = codigosDistintos(E);
  ok(malos === 0 && COD.validos.length === 500, `compatibilidad ${n}: los ${COD.validos.length} códigos históricos (encode, decode y problemas) — ${malos} distintos`);
  ok(J(COD.alterados.map(c => E.decode(c))) === J(COD.resultado_alterados), `compatibilidad ${n}: ${COD.alterados.length} códigos alterados o mal escritos dan lo mismo que en la línea base`);
}

/* ---------------------------------------------------------------- A. determinismo */
const SOR = JSON.parse(fs.readFileSync(path.join(FX, 'sorteos.json'), 'utf8'));
function sorteos(E) { const cods = [], usados = new Set();
  for (let i = 0; i < SOR.sorteos[SOR.semillas[0]].length; i++) { const idx = i % 2 ? E.draw(usados) : E.draw(); if (i % 2) idx.forEach((x, k) => usados.add(E.SLOTS[k].pool[x])); cods.push(E.encode(idx)); }
  return cods; }
let distintos = 0;
for (const s of SOR.semillas) if (J(sorteos(mk({rng: mulberry(s).f}))) !== J(SOR.sorteos[s])) distintos++;
ok(distintos === 0, `determinismo: con el mismo RNG, los sorteos son los de la línea base (${SOR.semillas.length} semillas × ${SOR.sorteos[SOR.semillas[0]].length}, con y sin avoid) — ${distintos} semillas distintas`);
let distintosV1 = 0;
for (const s of SOR.semillas) if (J(sorteos(mkV1({rng: mulberry(s).f}))) !== J(SOR.sorteos[s])) distintosV1++;
ok(distintosV1 === 0, `determinismo: sin congelación (expansión v1), los sorteos también son los de la línea base — ${distintosV1} semillas distintas`);
ok(J(sorteos(mk({rng: mulberry(5).f}))) === J(sorteos(mk({rng: mulberry(5).f}))), 'determinismo: dos exámenes independientes con el mismo RNG dan los mismos sorteos');
const ctx2 = cargar({crypto: require('crypto').webcrypto});
ok(J(sorteos(ctx2.PAU_CONV.makeExam(CONV, DATA, {rng: mulberry(5).f}))) === J(sorteos(mk({rng: mulberry(5).f}))), 'determinismo: igual en otro contexto con pau_conv.js cargado de nuevo');
ok(J(sorteos(mk({rng: mulberry(5).f}))) !== J(sorteos(mk({rng: mulberry(6).f}))), 'determinismo: RNG distintos dan sorteos distintos');
const c1 = mk({rng: () => 0}).draw(), c2 = mk({rng: () => 0.999999}).draw();
ok(c1.every(v => v === 0) && c2.every((v, i) => v === X.SLOTS[i].pool.length - 1), 'determinismo: rng 0 → primer problema de cada pool; rng ≈1 → el último');
const dflt = [...Array(200)].map(() => X.encode(mk().draw()));
ok(new Set(dflt).size > 150 && dflt.every(c => X.decode(c)), `RNG por defecto (crypto): 200 sorteos válidos, ${new Set(dflt).size} distintos, sin Math.random`);

/* ---------------------------------------------------------------- B. aislamiento */
const r1 = mulberry(9), r2 = mulberry(9);
const E1 = mk({rng: r1.f}), E2 = mk({rng: r2.f});
ok(E1.EX !== E2.EX && E1.SLOTS !== E2.SLOTS && E1.P !== E2.P && E1.conf !== E2.conf && E1.SLOTS[0].pool !== E2.SLOTS[0].pool && E1.P['neumatica:1.1'] !== E2.P['neumatica:1.1']
  && E1.XL !== E2.XL && E1.XL[0] !== E2.XL[0] && E1.XL[0].pool !== E2.XL[0].pool && E1.SLOTS[0].pool !== LISTAS.huecos[0].problemas && E1.XL[0].pool !== LISTAS.fueraDelModelo[0].problemas,
  'aislamiento: cada examen tiene sus propios EX, SLOTS, pools, P, problemas, XL y configuración (ni los pools ni XL son las listas recibidas)');
const congelado = o => Object.isFrozen(o);
ok([E1, E1.EX, E1.EX[0], E1.EX[0].opts, E1.EX[0].opts[0], E1.EX[0].opts[0].pool, E1.SLOTS, E1.SLOTS[3], E1.P, E1.P['neumatica:1.1'], E1.conf, E1.conf.units, E1.conf.units[1], E1.conf.exercises[0].a,
  E1.XL, E1.XL[1], E1.XL[1].pool, E1.conf.congelacion, E1.conf.congelacion.huecos[0].problemas].every(congelado) && !Object.isFrozen(LISTAS) && !Object.isFrozen(LISTAS.huecos[0].problemas) && !Object.isFrozen(CONV),
  'aislamiento: el examen, sus ejercicios, huecos, pools, problemas, XL y configuración están congelados; la convocatoria y las listas recibidas no');
const antes = J({ex: E2.EX.map(e => [e.name, e.pts]), s: E2.SLOTS, u: [...Array(10).keys()].map(E2.penalty)});
let lanzados = 0;
const modif = [() => { E1.EX[0].pts = 99; }, () => { E1.SLOTS[0].pool.push('x'); }, () => { E1.conf.units[1][1] = 9; }, () => { E1.P['neumatica:1.1'].t = 'x'; }, () => { E1.draw = null; }, () => { delete E1.P['neumatica:1.1']; },
  () => { E1.XL[0].pool.push('x'); }, () => { E1.XL.pop(); }, () => { E1.XL[0].name = 'x'; }, () => { E1.conf.congelacion.huecos[0].problemas.reverse(); }, () => { E1.congelada = false; }];
for (const f of modif) try { f(); } catch (_) { lanzados++; }
const despues = J({ex: E2.EX.map(e => [e.name, e.pts]), s: E2.SLOTS, u: [...Array(10).keys()].map(E2.penalty)});
ok(antes === despues && E1.EX[0].pts === 2.5 && E1.SLOTS[0].pool.length === X.SLOTS[0].pool.length && E1.penalty(2) === 0.25 && extra(E1) === J(EST.extra) && E1.congelada === true,
  `aislamiento: intentar modificar un examen no lo cambia ni altera otro (${lanzados}/${modif.length} intentos rechazados con excepción)`);
ok(lanzados === modif.length, `aislamiento: los ${modif.length} intentos (EX, pools, unidades, problemas, funciones, XL, listas congeladas, congelada) lanzan excepción`);
const cfg2 = clon(CONV), E3 = PC.makeExam(cfg2, DATA, {rng: mulberry(1).f});
cfg2.units[1][1] = 9; cfg2.exercises[0].a.reverse(); cfg2.minutes = 1; cfg2.id = '2026-27';
cfg2.congelacion.huecos[0].problemas.reverse(); cfg2.congelacion.fueraDelModelo[1].problemas.pop(); cfg2.extra.labs[0].name = 'x';
ok(E3.penalty(2) === 0.25 && J(E3.SLOTS[0].pool) === J(X.SLOTS[0].pool) && E3.conf.minutes === 90 && E3.id === '2025-26' && extra(E3) === J(EST.extra),
  'aislamiento: cambiar la convocatoria (configuración, id o listas congeladas) después de crear el examen no lo afecta');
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
const alcanzable = E => objetos(E.EX, E.SLOTS, E.P, E.conf, E.XL, ...IDX.map(i => E.exam(i)));
const ID = 'neumatica:1.1', ID2 = 'maquinas-termicas:4.1';
const F1 = mk({rng: mulberry(3).f}), F2 = mk({rng: mulberry(3).f});
ok(Object.keys(F1.P).every(k => F1.P[k].parts !== F2.P[k].parts && F1.P[k].parts.every((pt, i) => pt !== F2.P[k].parts[i])),
  'aislamiento profundo: P[id].parts y cada apartado son distintos en cada examen (los 141 problemas)');
ok(F1.EX.every((e, i) => e.lab !== F2.EX[i].lab && e.lab.groups !== F2.EX[i].lab.groups && e.lab.groups.every((g, j) => g !== F2.EX[i].lab.groups[j] && g.p !== F2.EX[i].lab.groups[j].p && g.p.every((p, k) => p !== F2.EX[i].lab.groups[j].p[k] && p.parts !== F2.EX[i].lab.groups[j].p[k].parts))),
  'aislamiento profundo: EX[i].lab, sus grupos, sus listas de problemas, los problemas y sus apartados son distintos en cada examen');
const A1 = alcanzable(F1), A2 = alcanzable(F2), AD = objetos(DATA, CFG, CONV, LISTAS);
ok(comunes(A1, A2) === 0, `aislamiento profundo: ningún objeto o array compartido entre dos exámenes (${A1.size} objetos recorridos, con XL y las listas congeladas; ${comunes(A1, A2)} compartidos)`);
ok(comunes(A1, AD) === 0, `aislamiento profundo: ningún objeto o array del examen es de PAU_DATA, PAU_CFG ni de la convocatoria o las listas recibidas (${comunes(A1, AD)} compartidos)`);
const sinCongelar = [...A1].filter(o => !Object.isFrozen(o)).length;
ok(sinCongelar === 0, `aislamiento profundo: los ${A1.size} objetos alcanzables (incluidos los resultados de exam) están congelados uno a uno (${sinCongelar} sin congelar)`);
// foto completa de un examen, para comprobar que nada lo cambia
const foto = E => JSON.stringify({ex: E.EX, slots: E.SLOTS, p: E.P, conf: E.conf, xl: E.XL, exam: IDX.map(i => E.exam(i)), cod: IDX.map(i => E.encode(i)), pen: [...Array(8).keys()].map(E.penalty)});
const fotoData = () => JSON.stringify(DATA) + JSON.stringify(CONV);
// datos originales modificados después de crear el examen
const DATA2 = clon(DATA), CFG2 = clon(CONV);
const G2 = PC.makeExam(CFG2, DATA2, {rng: mulberry(3).f}), f0 = foto(G2), G3 = PC.makeExam(CFG2, DATA2, {rng: mulberry(1).f});
let modificables = true;
try {
  const pn = DATA2.labs.neumatica.groups[0].p[0];
  pn.parts[0].p = 99; pn.parts.push({l: 'z', p: 1, q: 'x'}); pn.t = 'cambiado'; pn.enun = '';
  DATA2.labs['maquinas-termicas'].groups[0].p.reverse(); DATA2.labs['maquinas-termicas'].groups[0].k = 'otro'; DATA2.labs.materiales.title = 'x';
  CFG2.units[1][1] = 9; CFG2.exercises[0].a.length = 0;
  CFG2.congelacion.huecos[0].problemas.reverse(); CFG2.congelacion.huecos[6].problemas.length = 1; CFG2.congelacion.fueraDelModelo[0].problemas.push('x');
} catch (_) { modificables = false; }
ok(modificables, 'aislamiento profundo: makeExam no congela ni bloquea PAU_DATA, PAU_CFG ni las listas congeladas recibidas (se siguen pudiendo modificar)');
ok(modificables && foto(G2) === f0 && J(sorteos(G3)) === J(SOR.sorteos[1]), 'aislamiento profundo: modificar PAU_DATA, PAU_CFG y las listas después de crear el examen no lo altera (apartados, títulos, orden de un grupo, nombres, unidades, pools) ni cambia sus sorteos');
// intentos de modificar datos anidados de un examen
const f2 = foto(F2), fd = fotoData();
const R = F1.exam(IDX[1]);
const intentos = [
  () => { F1.P[ID].parts[0].p = 99; }, () => { F1.P[ID].parts.push({}); }, () => { F1.P[ID2].parts[1].q = 'x'; },
  () => { F1.EX[0].lab.title = 'x'; }, () => { F1.EX[0].lab.groups.reverse(); }, () => { F1.EX[0].lab.groups[0].p[0].parts[0].p = 0; },
  () => { F1.EX[2].lab.groups[1].p.pop(); }, () => { F1.conf.exercises[0].a.push('x'); },
  () => { R[0].opts[0].p.parts[0].p = 99; }, () => { R[0].opts[0].p.parts.push({}); }, () => { R[0].e.lab.groups[0].k = 'x'; },
  () => { R[0].e.opts[0].pool.push('x'); }, () => { R[0].opts.push({}); }, () => { R[0].opts[0].p = F1.P[ID]; }, () => { R.push({}); },
  () => { F1.XL[2].pool.length = 0; }, () => { F1.conf.congelacion.fueraDelModelo[0].problemas.push('x'); }];
let rechazados = 0; for (const f of intentos) try { f(); } catch (_) { rechazados++; }
ok(rechazados === intentos.length, `aislamiento profundo: los ${intentos.length} intentos de modificar datos anidados (problemas, apartados, laboratorios, grupos, pools, configuración y resultados de exam) lanzan excepción (${rechazados})`);
ok(foto(F2) === f2 && fotoData() === fd && foto(F1) === foto(mk({rng: mulberry(3).f})), 'aislamiento profundo: tras esos intentos, el propio examen, otro examen y PAU_DATA siguen intactos');
// la protección de los resultados no depende solo del objeto exterior
const R2 = F1.exam(IDX[1]), suelto = Object.assign({}, R2[0]), sueltoOpt = Object.assign({}, R2[0].opts[0]);
let anidados = 0; for (const f of [() => { suelto.opts[0].p.parts[0].p = 99; }, () => { sueltoOpt.p.parts.push({}); }, () => { suelto.e.lab.groups[0].p.length = 0; }, () => { sueltoOpt.p.parts[0].q = ''; }]) try { f(); } catch (_) { anidados++; }
const AR = objetos(R2);
ok(anidados === 4 && comunes(AR, AD) === 0 && comunes(AR, A2) === 0 && R2 !== R && R2[0] !== R[0],
  'aislamiento profundo: copiando el exterior de un resultado de exam, sus datos anidados siguen protegidos y no son de PAU_DATA ni de otro examen; cada llamada devuelve objetos nuevos');

/* ---------------------------------------------------------------- D. listas congeladas (PR-05b, D-19)
   El examen del simulacro usa las listas de src/tei2/pau/2025-26.json, no los grupos: los bancos pueden ganar problemas
   o cambiar de orden sin que cambien los pools, los códigos ni los sorteos de 2025-26. Cada caso tiene su control: la
   expansión v1 (sin congelación) con los mismos datos sí cambia. */
const lanzaTipo = (f, re) => { try { f(); return 'sin error'; } catch (e) { return (e instanceof ctx.TypeError || e.name === 'TypeError') && re.test(e.message) ? true : e.name + ': ' + e.message; } };
const listas = E => J({h: E.SLOTS.map(s => s.pool), x: E.XL.map(l => [l.lab, l.pool])});
const LJ = J({h: LISTAS.huecos.map(h => h.problemas), x: LISTAS.fueraDelModelo.map(x => [x.lab, x.problemas])});
ok(listas(X) === LJ && X.SLOTS.length === 7 && X.SLOTS.reduce((a, s) => a + s.pool.length, 0) === 60 && X.XL.reduce((a, l) => a + l.pool.length, 0) === 51,
  'congelación: los 7 huecos (60 ids) y los 4 laboratorios de «Fuera del modelo» (51 ids) son exactamente las listas de 2025-26.json, en su orden');
ok(J(X.XL.map(l => [l.lab, l.name, l.icon, l.groups])) === J(CFG.extra.labs.map(l => [l.lab, l.name, l.icon, l.groups])),
  'congelación: XL conserva los laboratorios, nombres e iconos de extra.labs (la pantalla los muestra)');
// XL sin congelación = la fórmula que tenía pau.js hasta PR-05b
const XLantiguo = CFG.extra.labs.filter(l => DATA.labs[l.lab]).map(l => Object.assign({}, l, {pool: XV1.expand(l.lab, l.groups)})).filter(l => l.pool.length);
ok(J(XV1.XL) === J(XLantiguo), 'congelación: sin listas congeladas, XL es el que construía pau.js (expansión de extra.labs)');

/* E1: problemas nuevos al final de grupos que usa 2025-26 (hueco 1a con clave de corrección, hueco 3a y «Fuera del modelo» estructuras) */
const nuevo = (D, lab, g, id) => { const G = D.labs[lab].groups.find(x => x.k === g); G.p.push(Object.assign(clon(G.p[0]), {id, t: 'Problema nuevo ' + id})); };
const DE1 = clon(DATA);
nuevo(DE1, 'maquinas-termicas', 'frio', '4.9'); nuevo(DE1, 'neumatica', 'valvulas', '1.9'); nuevo(DE1, 'estructuras', 'esfuerzos', '1.9');
const Y = PC.makeExam(CONV, DE1, {rng: mulberry(1).f}), YV1 = PC.makeExam(CFG, DE1, {rng: mulberry(1).f});
const nE1 = Object.keys(Y.P).length;
ok(listas(Y) === LJ && codigosDistintos(Y) === 0 && J(sorteos(PC.makeExam(CONV, DE1, {rng: mulberry(SOR.semillas[2]).f}))) === J(SOR.sorteos[SOR.semillas[2]]) && extra(Y) === J(EST.extra),
  'E1: con 3 problemas nuevos en grupos de 2025-26, los pools, XL, los 500 códigos y los sorteos de la línea base no cambian');
ok(nE1 === nP + 3 && Y.P['maquinas-termicas:4.9'] && Y.P['estructuras:1.9'] && !Y.SLOTS.some(s => s.pool.includes('maquinas-termicas:4.9')) && !Y.XL.some(l => l.pool.includes('estructuras:1.9')),
  `E1: P lleva los ${nE1} problemas del banco (la hoja de problemas los ve), pero los nuevos no entran en los huecos ni en XL`);
const cambiosV1 = codigosDistintos(YV1);
ok(listas(YV1) !== LJ && cambiosV1 > 0, `E1 (control): sin congelación, los mismos datos cambian los pools y ${cambiosV1} de 500 códigos abren otro examen`);

/* E2b: bancos en otro orden (laboratorios, grupos y problemas de cada grupo al revés) */
const DR = clon(DATA);
DR.labs = Object.fromEntries(Object.entries(DR.labs).reverse());
Object.values(DR.labs).forEach(L => { L.groups.reverse(); L.groups.forEach(g => g.p.reverse()); });
const Z = PC.makeExam(CONV, DR, {rng: mulberry(1).f}), ZV1 = PC.makeExam(CFG, DR, {rng: mulberry(1).f});
ok(listas(Z) === LJ && codigosDistintos(Z) === 0 && J(sorteos(PC.makeExam(CONV, DR, {rng: mulberry(SOR.semillas[3]).f}))) === J(SOR.sorteos[SOR.semillas[3]]),
  'orden: con laboratorios, grupos y problemas de los bancos en otro orden, los pools, los 500 códigos y los sorteos no cambian');
ok(listas(ZV1) !== LJ && codigosDistintos(ZV1) > 0, `orden (control): sin congelación, ese cambio de orden altera ${codigosDistintos(ZV1)} de 500 códigos`);

/* el contenido sale del banco: la congelación fija ids y orden; una corrección autorizada (D-14) se ve en el examen */
const DC = clon(DATA); DC.labs['maquinas-termicas'].groups.find(g => g.k === 'frio').p.find(p => p.id === '4.1').sol = 'corregida';
const XC2 = PC.makeExam(CONV, DC), i41 = X.SLOTS[0].pool.indexOf('maquinas-termicas:4.1');
ok(i41 >= 0 && XC2.exam([i41, 0, 0, 0, 0, 0, 0])[0].opts[0].p.sol === 'corregida' && listas(XC2) === LJ,
  'contenido: las listas fijan ids y orden; el contenido de cada problema sale de PAU_DATA (el build exige que una corrección esté registrada, D-14)');

/* listas que no corresponden a la convocatoria → TypeError (el build las rechaza antes: tools/validar_pau.py) */
const conL = f => { const c = clon(CONV); f(c.congelacion, c); return c; };
const malas = [
  ['congelacion no es un objeto', c => Object.assign({}, CFG, {congelacion: 'pau/2025-26.json'}), /huecos: \[\.\.\.\], fueraDelModelo/],
  ['sin huecos', conL(g => { delete g.huecos; }), /huecos: \[\.\.\.\], fueraDelModelo/],
  ['sin fueraDelModelo', conL(g => { g.fueraDelModelo = {}; }), /huecos: \[\.\.\.\], fueraDelModelo/],
  ['6 huecos', conL(g => { g.huecos.pop(); }), /6 huecos y la configuración tiene 7/],
  ['8 huecos', conL(g => { g.huecos.push(clon(g.huecos[0])); }), /8 huecos/],
  ['huecos 1a y 1b intercambiados', conL(g => { g.huecos.splice(0, 2, g.huecos[1], g.huecos[0]); }), /el hueco 1 tiene que ser el 1a/],
  ['ejercicio con otro número', conL(g => { g.huecos[2].ejercicio = 3; }), /el hueco 3 tiene que ser el 2a/],
  ['ejercicio como texto', conL(g => { g.huecos[2].ejercicio = '2'; }), /el hueco 3 tiene que ser el 2a/],
  ['opción del competencial', conL(g => { g.huecos[6].opcion = 'a'; }), /el hueco 7 tiene que ser el 4/],
  ['problemas no es una lista', conL(g => { g.huecos[1].problemas = 'maquinas-termicas:1.1'; }), /hueco 1b: la lista de problemas falta o está vacía/],
  ['hueco vacío', conL(g => { g.huecos[3].problemas = []; }), /hueco 2b: la lista de problemas falta o está vacía/],
  ['id inexistente', conL(g => { g.huecos[0].problemas.push('maquinas-termicas:9.9'); }), /hueco 1a: «maquinas-termicas:9\.9» no existe/],
  ['id que no es texto', conL(g => { g.huecos[0].problemas[0] = 41; }), /«41» no existe/],
  ['id de Object.prototype', conL(g => { g.huecos[0].problemas.push('constructor'); }), /«constructor» no existe/],
  ['id de otro laboratorio', conL(g => { g.huecos[0].problemas.push('neumatica:2.1'); }), /hueco 1a: «neumatica:2\.1» no es de maquinas-termicas/],
  ['repetido en un hueco', conL(g => { g.huecos[0].problemas.push(g.huecos[0].problemas[0]); }), /hueco 1a: «maquinas-termicas:4\.1» repetido/],
  ['repetido entre huecos', conL(g => { g.huecos[1].problemas.push('maquinas-termicas:4.1'); }), /hueco 1b: «maquinas-termicas:4\.1» repetido/],
  ['un id de un hueco en Fuera del modelo', conL(g => { g.fueraDelModelo[0].problemas.push('materiales:2.1'); }), /Fuera del modelo estructuras: «materiales:2\.1» no es de estructuras/],
  ['Fuera del modelo en otro orden', conL(g => { g.fueraDelModelo.reverse(); }), /tienen que ser los de extra\.labs/],
  ['Fuera del modelo sin un laboratorio', conL(g => { g.fueraDelModelo.pop(); }), /tienen que ser los de extra\.labs/],
  ['Fuera del modelo con un id de otro laboratorio', conL(g => { g.fueraDelModelo[1].problemas.push('estructuras:4.1'); }), /Fuera del modelo alterna: «estructuras:4\.1» no es de alterna/],
  ['Fuera del modelo repite un id', conL(g => { g.fueraDelModelo[1].problemas.push(g.fueraDelModelo[1].problemas[0]); }), /Fuera del modelo alterna: «alterna:[0-9.]+» repetido/],
  ['Fuera del modelo vacío', conL(g => { g.fueraDelModelo[2].problemas = []; }), /Fuera del modelo digital-combinacional: la lista de problemas falta o está vacía/],
  ['Fuera del modelo sin extra en la config', conL((g, c) => { delete c.extra; }), /tienen que ser los de extra\.labs/],
];
const resMalas = malas.map(([n, f, re]) => [n, lanzaTipo(() => PC.makeExam(typeof f === 'function' ? f() : f, DATA), re)]);
const fallidas = resMalas.filter(([, r]) => r !== true);
ok(fallidas.length === 0, `congelación inválida: los ${malas.length} casos lanzan TypeError con un mensaje que dice qué falla` + (fallidas.length ? ' · ' + J(fallidas.slice(0, 3)) : ''));
// límite del código v1: 32 problemas por hueco
const D33 = clon(DATA), g33 = D33.labs['maquinas-termicas'].groups.find(g => g.k === 'frio');
for (let i = 10; i < 40; i++) g33.p.push(Object.assign(clon(g33.p[0]), {id: '4.' + i}));
const L33 = [...new Set([...LISTAS.huecos[0].problemas, ...g33.p.map(p => 'maquinas-termicas:' + p.id)])].filter(x => !LISTAS.huecos[1].problemas.includes(x));
const C32 = conL(g => { g.huecos[0].problemas = L33.slice(0, 32); }), C33 = conL(g => { g.huecos[0].problemas = L33.slice(0, 33); });
const E32 = PC.makeExam(C32, D33), i32 = [31, 0, 0, 0, 0, 0, 0];
ok(L33.length >= 33 && E32.SLOTS[0].pool.length === 32 && J(E32.decode(E32.encode(i32))) === J(i32) && E32.exam(i32)[0].opts[0].p.id === L33[31].split(':')[1]
  && lanzaTipo(() => PC.makeExam(C33, D33), /hueco 1a: 33 problemas; el código v1 admite 32/) === true,
  'congelación: 32 problemas en un hueco valen (el último se codifica y se abre); 33 → TypeError');
// errores atómicos: con una lista mala no se devuelve nada ni queda estado a medias en otros exámenes
const antesX = foto(X);
try { PC.makeExam(conL(g => { g.huecos[6].problemas.push('x:1'); }), DATA); } catch (_) { }
ok(foto(X) === antesX && listas(mk()) === LJ, 'congelación inválida: el error no deja estado: otros exámenes y los siguientes no cambian');

/* ---------------------------------------------------------------- contrato del RNG */
const lanza = (f, tipo) => { try { f(); return false; } catch (e) { return e instanceof tipo || e.constructor.name === tipo.name; } };
ok(lanza(() => mk({rng: 0.5}), TypeError) && lanza(() => mk({rng: 'crypto'}), TypeError) && lanza(() => mk({rng: null}), TypeError), 'RNG: si no es una función, makeExam lanza TypeError');
const invalidos = [1, -0.1, NaN, Infinity, '0.5', undefined, null, 1.5];
ok(invalidos.every(v => lanza(() => mk({rng: () => v}).draw(), RangeError)), 'RNG: si devuelve 1, < 0, NaN, Infinity, texto, undefined, null o > 1, draw lanza RangeError');
let parcial = 0; const Em = mk({rng: () => (++parcial === 3 ? 7 : 0.5)});
ok(lanza(() => Em.draw(), RangeError) && parcial === 3, 'RNG: un valor inválido a mitad del sorteo lo corta (no devuelve un examen a medias)');
const sinCrypto = cargar({});
ok(lanza(() => sinCrypto.PAU_CONV.makeExam(CONV, DATA).draw(), Error) && (() => { try { sinCrypto.PAU_CONV.makeExam(CONV, DATA).draw(); } catch (e) { return /getRandomValues/.test(e.message); } })(),
  'RNG: sin crypto, el RNG por defecto lanza un error claro (no recurre a Math.random)');
ok(lanza(() => PC.makeExam({}, DATA), TypeError) && lanza(() => PC.makeExam(CFG, {}), TypeError), 'contrato: conv sin exercises/units o data sin labs → TypeError');
ok(X.id === '2025-26' && XV1.id === null && mk({id: 'otro'}).id === 'otro' && mkV1({id: '2025-26'}).id === '2025-26' && X.esquema === 1 && X.conf.minutes === 90 && X.conf.subject === CFG.subject,
  'contrato: id = el de la convocatoria («2025-26» en el simulacro; null sin id; opts.id lo sustituye), esquema 1 y conf con la convocatoria recibida');
ok(X.congelada === true && XV1.congelada === false && PC.makeExam(Object.assign({}, CFG, {congelacion: null}), DATA).congelada === false,
  'contrato: congelada es true con listas congeladas y false sin ellas (congelacion ausente o null → expansión v1)');
ok(['id', 'esquema', 'congelada', 'conf', 'EX', 'SLOTS', 'P', 'MAX', 'encode', 'decode', 'draw', 'exam', 'penalty', 'XL', 'rng', 'expand'].every(k => k in X), 'contrato: el examen expone id, esquema, congelada, conf, EX, SLOTS, P, MAX, encode, decode, draw, exam, penalty, XL, rng y expand');
ok(J(X.expand('estructuras', ['esfuerzos', 'reacciones', 'diagramas'])) === J(EST.extra.find(l => l.lab === 'estructuras').pool), 'contrato: expand da los pools de «Fuera del modelo» de estructura.json');

console.log(fails ? `FALLAN ${fails}` : 'OK: PAU_CONV.makeExam');
process.exit(fails ? 1 : 0);
