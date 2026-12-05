import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const data = new Map([
  ['tei2.pau.cur', JSON.stringify({code:'V1-LEGACY'})],
  ['tei2.pau.hist', JSON.stringify([{n:7}])],
  ['tei2.pau.mode', JSON.stringify('paper')]
]);
const localStorage = {
  getItem(k){return data.has(k)?data.get(k):null},
  setItem(k,v){data.set(k,String(v))},
  removeItem(k){data.delete(k)}
};
const window = {localStorage};
vm.runInNewContext(readFileSync('src/core/js/pau_store.js','utf8'), {window, JSON});
assert.throws(() => window.PAU_STORE.forConv('tei2',null), /falta el identificador de convocatoria/);
assert.throws(() => window.PAU_STORE.forConv('tei2',''), /falta el identificador de convocatoria/);
assert.throws(() => window.PAU_STORE.forConv('tei2','   '), /falta el identificador de convocatoria/);
const v1=window.PAU_STORE.forConv('tei2','2025-26');
assert.deepEqual(JSON.parse(JSON.stringify(v1.get('cur'))),{code:'V1-LEGACY'});
assert.deepEqual(JSON.parse(JSON.stringify(v1.get('hist'))),[{n:7}]);
v1.set('xcur',{p:'estructuras:1.1'});
v1.set('xhist',[{p:'estructuras:1.1'}]);
assert.equal(data.has('tei2.pau.xcur'),true);
assert.equal(data.has('tei2.pau.xhist'),true);
const v2=window.PAU_STORE.forConv('tei2','2026-27');
assert.equal(v2.get('cur',null),null);
v2.set('cur',{code:'V2'});
v2.set('hist',[{n:9}]);
v2.set('xcur',{p:'alterna:1.1'});
v2.set('xhist',[{p:'alterna:1.1'}]);
assert.deepEqual(JSON.parse(data.get('tei2.pau.2026-27.cur')),{code:'V2'});
assert.deepEqual(JSON.parse(data.get('tei2.pau.2026-27.hist')),[{n:9}]);
assert.deepEqual(JSON.parse(data.get('tei2.pau.2026-27.xcur')),{p:'alterna:1.1'});
assert.deepEqual(JSON.parse(data.get('tei2.pau.2026-27.xhist')),[{p:'alterna:1.1'}]);
assert.deepEqual(JSON.parse(data.get('tei2.pau.cur')),{code:'V1-LEGACY'});
assert.deepEqual(JSON.parse(data.get('tei2.pau.hist')),[{n:7}]);
const prefs=window.PAU_STORE.shared('tei2');
assert.equal(prefs.get('mode','auto'),'paper');
prefs.set('conv','2026-27');
assert.equal(v1.get('cur').code,'V1-LEGACY');
assert.equal(v2.get('cur').code,'V2');
prefs.set('mode','auto');
assert.equal(window.PAU_STORE.shared('tei2').get('mode'),'auto');
v2.del('cur');
assert.equal(data.has('tei2.pau.2026-27.cur'),false);
assert.equal(data.has('tei2.pau.cur'),true);
console.log('✔ PAU_STORE: claves v1 intactas, v2 aislada y preferencias compartidas');
