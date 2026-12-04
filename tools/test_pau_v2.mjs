import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const window={};
vm.runInNewContext(readFileSync('src/core/js/pau_conv.js','utf8'),{window,console,Uint32Array,Math,JSON,Set,Object,Array,String,Number,TypeError,RangeError,Error});
const PAU=window.PAU_CONV;
const labs={
  a:{id:'a',groups:[{k:'g',p:Array.from({length:20},(_,i)=>({id:String(i+1),t:'A'+(i+1),parts:[]}))}]},
  b:{id:'b',groups:[{k:'g',p:Array.from({length:40},(_,i)=>({id:String(i+1),t:'B'+(i+1),parts:[]}))}]},
  c:{id:'c',groups:[{k:'g',p:Array.from({length:40},(_,i)=>({id:String(i+1),t:'C'+(i+1),parts:[]}))}]}
};
const data={labs};
const base={
 id:'2099-00',esquema:2,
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
  {tipo:'unico',competencial:true},{tipo:'unico',competencial:null}
 ]}]
};
const seq=(seed)=>{let x=seed>>>0;return ()=>{x=(1664525*x+1013904223)>>>0;return x/4294967296}};
const exam=PAU.makeExamV2(base,data,{rng:seq(7),competencial:[false,false,true,false]});
assert.equal(exam.esquema,2);
assert.equal(exam.SLOTS.length,6);
assert.equal(exam.MAX,10);
assert.deepEqual([...exam.bloques],['1','2','3','1']);
const codes=[];
for(let i=0;i<10000;i++){
 const idx=exam.draw(),code=exam.encode(idx),decoded=exam.decode(code);
 assert.ok(decoded);
 assert.deepEqual([...decoded.indices],idx);
 assert.equal(PAU.detect(code),2);
 codes.push(code);
}
assert.equal(new Set(codes).size,10000);
const valid=exam.encode([0,1,2,3,4,5]).replaceAll('-','');
for(let i=0;i<valid.length;i++){
 const old=valid[i],replacement=old==='A'?'B':'A';
 const altered=valid.slice(0,i)+replacement+valid.slice(i+1);
 assert.equal(exam.decode(altered),null,'símbolo alterado en posición '+i);
}
for(let n=1;n<=20;n++)if(n!==14)assert.equal(PAU.detect('A'.repeat(n)),null);
assert.equal(PAU.detect('ABCDEFGH'),1);
assert.equal(exam.decode('ABCDEFGH'),null);
assert.throws(()=>PAU.makeExamV2({...base,escenarios:[{...base.escenarios[0],autorizado:false}]},data,{competencial:[false,false,true,false]}),/no está autorizado/);
assert.throws(()=>PAU.makeExamV2(base,data,{scenarioIndex:9}),/fuera de rango/);
assert.throws(()=>PAU.makeExamV2({...base,codigo:{...base.codigo,simbolosPorIndice:3}},data),/tiene que ser 1 o 2/);

const wideLabs={a:{id:'a',groups:[{k:'g',p:Array.from({length:40},(_,i)=>({id:String(i+1),t:'A'+(i+1),parts:[]}))]},b:{id:'b',groups:[{k:'g',p:Array.from({length:40},(_,i)=>({id:String(i+1),t:'B'+(i+1),parts:[]}))]},c:{id:'c',groups:[{k:'g',p:Array.from({length:40},(_,i)=>({id:String(i+1),t:'C'+(i+1),parts:[]}))]}};
const wide={...base,codigo:{...base.codigo,simbolosPorIndice:2},bloques:{'1':{peso:1,pool:{a:['g']}},'2':{peso:1,pool:{b:['g']}},'3':{peso:1,pool:{c:['g']}}}};
const wideExam=PAU.makeExamV2(wide,{labs:wideLabs},{rng:seq(3),competencial:[false,false,true,false]});
const wideCode=wideExam.encode([39,38,37,36,35,34]);
assert.equal(wideCode.replaceAll('-','').length,20);
assert.deepEqual([...wideExam.decode(wideCode).indices],[39,38,37,36,35,34]);
assert.equal(PAU.detect(wideCode),2);

const weights={'1':{peso:14,pool:{a:['g']}},'2':{peso:12,pool:{b:['g']}},'3':{peso:20,pool:{c:['g']}}};
const a=PAU.drawBlocksV2(weights,2,seq(100)),b=PAU.drawBlocksV2(weights,2,seq(100));
assert.deepEqual([...a],[...b]);
assert.equal(new Set(a).size,2);
const counts={'1':0,'2':0,'3':0};
for(let i=0;i<10000;i++)counts[PAU.drawBlocksV2(weights,1,seq(i))[0]]++;
assert.ok(counts['3']>counts['1']&&counts['1']>counts['2']);
assert.throws(()=>PAU.drawBlocksV2({'1':{peso:1,pool:{} }},1,seq(1)),/suficientes bloques/);
console.log('✔ PAU_CONV v2: 10 000 códigos ida/vuelta, inválidos, índices dobles y sorteo ponderado');
