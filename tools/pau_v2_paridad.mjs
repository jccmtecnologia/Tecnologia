// Paridad validador ↔ motor del esquema v2 (la usa tools/test_pau_v2_validator.py).
// Uso: node tools/pau_v2_paridad.mjs <casos.json>
// casos.json = {data: PAU_DATA, casos: [{nombre, conv}]}. Para cada caso y cada escenario intenta
// PAU_CONV.makeExamV2 y, si genera, hace 200 sorteos con semillas fijas y comprueba que ninguno repite problema.
// Escribe en stdout [{nombre, escenarios: [{autorizado, ok, error, sorteos, repetidos}]}].
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const window = {};
vm.runInNewContext(readFileSync('src/core/js/pau_conv.js', 'utf8'), {window, console, Uint32Array, Math, JSON, Set, Object, Array, String, Number, TypeError, RangeError, Error});
const PAU = window.PAU_CONV;
const {data, casos} = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const seq = (seed) => { let x = seed >>> 0; return () => { x = (1664525 * x + 1013904223) >>> 0; return x / 4294967296; }; };
const out = casos.map(({nombre, conv}) => ({nombre, escenarios: (Array.isArray(conv.escenarios) ? conv.escenarios : [null]).map((sc, scenarioIndex) => {
  const r = {autorizado: !!(sc && sc.autorizado === true), ok: false, error: null, sorteos: 0, repetidos: 0};
  try {
    const E = PAU.makeExamV2(conv, data, {scenarioIndex, rng: seq(1)});
    for (let s = 0; s < 200; s++) {
      const X = PAU.makeExamV2(conv, data, {scenarioIndex, rng: seq(s)}), idx = [...X.draw()];
      if (new Set(idx.map((v, i) => X.SLOTS[i].pool[v])).size !== idx.length) r.repetidos++;
      r.sorteos++;
    }
    r.ok = E.esquema === 2;
  } catch (e) { r.error = e.name + ': ' + e.message; }
  return r;
})}));
process.stdout.write(JSON.stringify(out));
