import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const window={};
vm.runInNewContext(readFileSync('src/core/js/pau_conv.js','utf8'),{window,console,Uint32Array,Math,JSON,Set,Object,Array,String,Number,TypeError,RangeError,Error});
const PAU=window.PAU_CONV;
const mkLab=(id,prefix,n)=>({id,groups:[{k:'g',p:Array.from({length:n},(_,i)=>({id:String(i+1),t:prefix+(i+1),parts:[]}))}]});
const labs={a:mkLab('a','A',20),b:mkLab('b','B',20),c:mkLab('c','C',20)};
const data={labs};
const base={
 id:'2099-00',esquema:2,
 units:[[1,0],[3,0.25],[5,0.5],[null,0.75]],
 codigo:{formato:'v2',etiqueta:'27',simbolosPorIndice:1},
 reglas:{ejercicios:4,pts:2.5,optativos:2,competencialesMin:1,opcionesMismoBloque:true},
 bloques:{
  '1':{peso:14,pool:{a:['g']}},
  '2':{peso:12,pool:{b:['g']}},
  '3':{peso:20,pool:{c:['g']}}
 },
 competenciales:{'c:1':{ce:['CE1'],contexto:'caso real',apartadoCritico:'c'}},
 escenarios:[{id:'manual',autorizado:true,bloques:['1','2','3','1'],plantilla:[
  {tipo:'optativo',competencial:false},{tipo:'optativo',competencial:false},
  {tipo:'unico',competencial:true},{tipo:'unico',competencial:false}
 ]}]
};
const seq=(seed)=>{let x=seed>>>0;return ()=>{x=(1664525*x+1013904223)>>>0;return x/4294967296}};
const exam=PAU.makeExamV2(base,data,{rng:seq(7)});
assert.equal(exam.esquema,2);
assert.equal(exam.SLOTS.length,6);
assert.equal(exam.MAX,10);
assert.deepEqual([0,1,2,3,4,5,6,9].map(exam.penalty),[0,0,0.25,0.25,0.5,0.5,0.75,0.75]);
assert.deepEqual([...exam.bloques],['1','2','3','1']);

for(let i=0;i<10000;i++){
 const idx=exam.draw(),code=exam.encode(idx),decoded=exam.decode(code);
 assert.ok(decoded);
 assert.deepEqual([...decoded.indices],[...idx]);
 assert.equal(PAU.detect(code,base),2);

}
// Huecos reales del fixture: 1a, 1b (bloque 1), 2a, 2b (bloque 2), 3 (bloque 3, único y competencial) y 4 (bloque 1).
// El hueco 3 solo admite los problemas marcados en competenciales: el fixture marca c:1, así que su pool tiene 1 elemento
// y su único índice válido es 0.
assert.deepEqual([...exam.SLOTS].map(s=>s.ex+s.k),['0a','0b','1a','1b','2','3']);
assert.deepEqual([...exam.SLOTS].map(s=>s.pool.length),[20,20,20,20,1,20]);
assert.deepEqual([...exam.SLOTS[4].pool],['c:1']);
assert.equal(exam.EX[2].competencial,true);
// encode rechaza cualquier índice fuera de su pool (también el 1 del hueco competencial) y vectores mal formados
assert.throws(()=>exam.encode([0,1,0,3,1,5]),/índice fuera del pool 4/);
assert.throws(()=>exam.encode([0,1,0,3,4,5]),/índice fuera del pool 4/);
assert.throws(()=>exam.encode([20,1,0,3,0,5]),/índice fuera del pool 0/);
assert.throws(()=>exam.encode([0,1,0,3,0,20]),/índice fuera del pool 5/);
assert.throws(()=>exam.encode([0,-1,0,3,0,5]),/índice fuera del pool 1/);
assert.throws(()=>exam.encode([0,1,0.5,3,0,5]),/índice fuera del pool 2/);
assert.throws(()=>exam.encode([0,1,0,3,0]),/índices v2 incorrectos/);
// código válido: cada índice dentro de su pool y problemas distintos (a:1, a:2, b:1, b:4, c:1, a:6)
const IDX=[0,1,0,3,0,5];
IDX.forEach((v,i)=>assert.ok(Number.isInteger(v)&&v>=0&&v<exam.SLOTS[i].pool.length,'índice '+i+' dentro del pool'));
assert.equal(new Set(IDX.map((v,i)=>exam.SLOTS[i].pool[v])).size,IDX.length);
const valid=exam.encode(IDX).replaceAll('-','');
assert.equal(valid.length,14);
assert.deepEqual([...exam.decode(valid).indices],IDX);
assert.equal(PAU.detect(valid,base),2);
for(let i=0;i<valid.length;i++){
 const old=valid[i],replacement=old==='A'?'B':'A';
 const altered=valid.slice(0,i)+replacement+valid.slice(i+1);
 assert.equal(exam.decode(altered),null,'símbolo alterado en posición '+i);
}
// decode rechaza un índice fuera del pool aunque el checksum sea correcto (posición 7+4 = índice del hueco 3)
const fuera=valid.slice(0,11)+'B'+valid.slice(12,-1);
const conChecksum=PAU.AB.split('').map(c=>fuera+c).filter(c=>c!==valid);
assert.equal(conChecksum.length,32);
assert.ok(conChecksum.every(c=>exam.decode(c)===null),'índice 1 en el hueco competencial: decode null con cualquier checksum');
// detect clasifica por longitud: 8 símbolos → v1 (decode comprueba el resto); 14 y 20 → v2 solo con una convocatoria
// v2 de esa etiqueta; cualquier otra longitud → null
for(let n=1;n<=20;n++)if(n!==8&&n!==14&&n!==20)assert.equal(PAU.detect('A'.repeat(n)),null,'longitud '+n);
assert.equal(PAU.detect('A'.repeat(8)),1);
assert.equal(PAU.detect('A'.repeat(14)),null);
assert.equal(PAU.detect('A'.repeat(20)),null);
assert.equal(PAU.detect('ABCDEFGH'),1);
assert.equal(PAU.detect('ABCDEFGH123456'),null);
assert.equal(exam.decode('ABCDEFGH'),null);
assert.throws(()=>PAU.makeExamV2({...base,escenarios:[{...base.escenarios[0],autorizado:false}]},data,{}),/no está autorizado/);
assert.throws(()=>PAU.makeExamV2({...base,escenarios:[{...base.escenarios[0],plantilla:base.escenarios[0].plantilla.map((x,i)=>i===3?{...x,competencial:null}:x)}]},data,{}),/debe resolverse y guardarse/);
assert.throws(()=>PAU.makeExamV2(base,data,{scenarioIndex:9}),/fuera de rango/);
assert.throws(()=>PAU.makeExamV2({...base,codigo:{...base.codigo,simbolosPorIndice:3}},data),/tiene que ser 1 o 2/);

const wideLabs={a:mkLab('a','A',40),b:mkLab('b','B',40),c:mkLab('c','C',40)};
const wide={...base,codigo:{...base.codigo,simbolosPorIndice:2},bloques:{'1':{peso:1,pool:{a:['g']}},'2':{peso:1,pool:{b:['g']}},'3':{peso:1,pool:{c:['g']}}}};
const wideExam=PAU.makeExamV2(wide,{labs:wideLabs},{rng:seq(3)});
assert.deepEqual([...wideExam.SLOTS].map(s=>s.pool.length),[40,40,40,40,1,40]);
// índices dobles (≥ 32, dos símbolos) en los cinco huecos no competenciales; el competencial solo admite 0
const WIDX=[39,38,37,36,0,34];
WIDX.forEach((v,i)=>assert.ok(Number.isInteger(v)&&v>=0&&v<wideExam.SLOTS[i].pool.length,'índice ancho '+i+' dentro del pool'));
assert.equal(new Set(WIDX.map((v,i)=>wideExam.SLOTS[i].pool[v])).size,WIDX.length);
const wideCode=wideExam.encode(WIDX);
assert.equal(wideCode.replaceAll('-','').length,20);
assert.deepEqual([...wideExam.decode(wideCode).indices],WIDX);
assert.equal(PAU.detect(wideCode,wide),2);
assert.throws(()=>wideExam.encode([39,38,37,36,35,34]),/índice fuera del pool 4/);
assert.throws(()=>wideExam.encode([40,38,37,36,0,34]),/índice fuera del pool 0/);
const wideValid=wideCode.replaceAll('-','');
for(let i=0;i<wideValid.length;i++){
 const altered=wideValid.slice(0,i)+(wideValid[i]==='A'?'B':'A')+wideValid.slice(i+1);
 assert.equal(wideExam.decode(altered),null,'símbolo alterado en posición '+i+' (índices dobles)');
}

const weights={'1':{peso:14,pool:{a:['g']}},'2':{peso:12,pool:{b:['g']}},'3':{peso:20,pool:{c:['g']}}};
const a=PAU.drawBlocksV2(weights,2,seq(100)),b=PAU.drawBlocksV2(weights,2,seq(100));
assert.deepEqual([...a],[...b]);
assert.equal(new Set(a).size,2);
const counts={'1':0,'2':0,'3':0};
for(let i=0;i<10000;i++)counts[PAU.drawBlocksV2(weights,1,seq(i))[0]]++;
assert.ok(counts['3']>counts['1']&&counts['1']>counts['2']);
assert.throws(()=>PAU.drawBlocksV2({'1':{peso:1,pool:{} }},1,seq(1)),/suficientes bloques/);
console.log('✔ PAU_CONV v2: 10 000 códigos ida/vuelta, índices dentro de cada pool (encode y decode rechazan los de fuera), inválidos, índices dobles y sorteo ponderado');
