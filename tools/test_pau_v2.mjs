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

// ---------------------------------------------------------------- C1: autorización y valores competenciales
const conPlantilla=(f,extra={})=>({...base,escenarios:[{...base.escenarios[0],...extra,plantilla:base.escenarios[0].plantilla.map(f)}]});
const pendiente=(x,i)=>i===3?{...x,competencial:null}:x;
assert.throws(()=>PAU.makeExamV2(conPlantilla(pendiente),data,{rng:seq(1)}),/debe resolverse y guardarse/,'C1: autorizado con un valor pendiente → rechazado');
assert.throws(()=>PAU.makeExamV2(conPlantilla((x,i)=>i>=2?{...x,competencial:null}:x),data,{rng:seq(1)}),/debe resolverse y guardarse/,'C1: autorizado con dos valores pendientes → rechazado');
assert.equal(PAU.makeExamV2(base,data,{rng:seq(1)}).esquema,2,'C1: autorizado con todo resuelto → aceptado');
assert.throws(()=>PAU.makeExamV2(conPlantilla(pendiente,{autorizado:false}),data,{rng:seq(1)}),/no está autorizado/,'C1: no autorizado con pendientes → no genera');
assert.throws(()=>PAU.makeExamV2(conPlantilla(x=>x,{autorizado:false}),data,{rng:seq(1)}),/no está autorizado/,'C1: no autorizado aunque esté resuelto → no genera');
assert.throws(()=>PAU.makeExamV2(conPlantilla(x=>x,{autorizado:'true'}),data,{rng:seq(1)}),/no está autorizado/,'C1: autorizado tiene que ser true, no un texto');

// ---------------------------------------------------------------- C3: exactamente cuatro ejercicios (2 optativos y 2 únicos)
const E3=[{tipo:'optativo',competencial:false},{tipo:'optativo',competencial:false},{tipo:'unico',competencial:true}];
const E5=[...E3,{tipo:'unico',competencial:false},{tipo:'unico',competencial:false}];
const conEj=(n,plantilla,bloques)=>({...base,reglas:{...base.reglas,ejercicios:n},escenarios:[{...base.escenarios[0],plantilla,bloques}]});
assert.throws(()=>PAU.makeExamV2(conEj(3,E3,['1','2','3']),data),/exactamente 4 ejercicios \(reglas\.ejercicios\)/,'C3: 3 ejercicios → rechazado');
assert.throws(()=>PAU.makeExamV2(conEj(5,E5,['1','2','3','1','2']),data),/exactamente 4 ejercicios \(reglas\.ejercicios\)/,'C3: 5 ejercicios → rechazado');
for(const n of [3,5])assert.throws(()=>PAU.makeExamV2(conEj(n,base.escenarios[0].plantilla,base.escenarios[0].bloques),data),/exactamente 4 ejercicios \(reglas\.ejercicios\)/,'C3: reglas.ejercicios='+n+' con plantilla de 4 → rechazado');
assert.throws(()=>PAU.makeExamV2({...conEj(5,E5,['1','2','3','1','2']),reglas:base.reglas},data),/plantilla tiene que tener exactamente 4/,'C3: plantilla de 5 aunque reglas diga 4 → rechazado');
assert.throws(()=>PAU.makeExamV2({...conEj(3,E3,['1','2','3']),reglas:{...base.reglas,ejercicios:undefined}},data),/plantilla tiene que tener exactamente 4/,'C3: plantilla de 3 sin reglas.ejercicios → rechazado');
assert.throws(()=>PAU.makeExamV2({...base,escenarios:[{...base.escenarios[0],bloques:['1','2','3','1','2']}]},data),/asignar un bloque a cada uno de los 4/,'C3: 5 bloques para 4 ejercicios → rechazado');
assert.throws(()=>PAU.makeExamV2({...base,reglas:{...base.reglas,optativos:3},escenarios:[{...base.escenarios[0],plantilla:base.escenarios[0].plantilla.map((x,i)=>i===3?{...x,tipo:'optativo'}:x)}]},data),/2 ejercicios optativos y 2 únicos/,'C3: 3 optativos → rechazado');
assert.throws(()=>PAU.makeExamV2({...base,escenarios:[{...base.escenarios[0],plantilla:base.escenarios[0].plantilla.map((x,i)=>i===1?{...x,tipo:'unico'}:x)}]},data),/optatividad y ejercicios únicos/,'C3: 1 optativo y 3 únicos → rechazado');
const e4=PAU.makeExamV2(conEj(4,base.escenarios[0].plantilla,['1','2','3','1']),data,{rng:seq(2)});
assert.equal(e4.SLOTS.length,6,'C3: 4 ejercicios → aceptado, 6 huecos');
assert.equal(e4.encode(e4.draw()).replaceAll('-','').length,14,'C3: código de 2+1+4+6+1 = 14 símbolos');

// ---------------------------------------------------------------- C2: problemas distintos en todos los huecos
// sorteo voraz anterior (una llamada a rng por hueco, entre los problemas libres): referencia de reproducibilidad
const voraz=(E,rng)=>{const chosen=new Set(),out=[];E.SLOTS.forEach(slot=>{
  const free=[...slot.pool].map((id,i)=>({id,i})).filter(x=>!chosen.has(x.id));
  if(!free.length)throw new RangeError('voraz: sin problemas');
  const pick=free[Math.floor(rng()*free.length)];chosen.add(pick.id);out.push(pick.i)});return out};
const ids=(E,idx)=>[...idx].map((v,i)=>E.SLOTS[i].pool[v]);
const distintos=(E,idx)=>new Set(ids(E,idx)).size===idx.length;
const P4={a:mkLab('a','A',6),b:mkLab('b','B',6),c:mkLab('c','C',6),d:mkLab('d','D',6)};
const conB=(bloques,asig=['1','2','3','4'])=>({...base,bloques,escenarios:[{...base.escenarios[0],bloques:asig}]});
const B3={peso:1,pool:{c:['g']}};
const casos={
  disjuntos:conB({'1':{peso:1,pool:{a:['g']}},'2':{peso:1,pool:{b:['g']}},'3':B3,'4':{peso:1,pool:{d:['g']}}}),
  solapados:conB({'1':{peso:1,pool:{a:['1','2','3']}},'2':{peso:1,pool:{b:['g']}},'3':B3,'4':{peso:1,pool:{a:['3','4']}}}),
  trampaVoraz:conB({'1':{peso:1,pool:{a:['1','2','3']}},'2':{peso:1,pool:{b:['g']}},'3':B3,'4':{peso:1,pool:{a:['1']}}}),
};
// disjuntos: 4+... huecos sin ids comunes; solapados: a:3 en el optativo 1 y en el único 4
const ED=PAU.makeExamV2(casos.disjuntos,{labs:P4},{rng:seq(5)});
assert.equal(new Set([...ED.SLOTS].flatMap(s=>[...s.pool])).size,6+6+1+6,'C2 disjuntos: pools sin ids comunes salvo las dos opciones de un optativo');
const ES=PAU.makeExamV2(casos.solapados,{labs:P4},{rng:seq(5)});
assert.deepEqual([...ES.SLOTS].map(s=>[...s.pool]),[['a:1','a:2','a:3'],['a:1','a:2','a:3'],['b:1','b:2','b:3','b:4','b:5','b:6'],['b:1','b:2','b:3','b:4','b:5','b:6'],['c:1'],['a:3','a:4']]);
// trampa: el único del bloque 4 solo admite a:1; si un optativo se lleva a:1, el voraz falla aunque exista asignación
const ET=PAU.makeExamV2(casos.trampaVoraz,{labs:P4},{rng:seq(5)});
const cero=()=>0;
assert.throws(()=>voraz(ET,cero),/voraz: sin problemas/,'C2 control: el sorteo voraz falla con rng = 0');
const PC2=PAU.makeExamV2(casos.trampaVoraz,{labs:P4},{rng:cero});
const tr=PC2.draw();
assert.deepEqual(ids(PC2,tr),['a:2','a:3','b:1','b:2','c:1','a:1'],'C2: con rng = 0 el sorteo evita a:1 en los optativos y lo deja para el único del bloque 4');
let fallosVoraz=0;
for(const [nombre,cfg] of Object.entries(casos)){
  for(let sd=0;sd<3000;sd++){
    const E=PAU.makeExamV2(cfg,{labs:P4},{rng:seq(sd)}),idx=[...E.draw()];
    assert.ok(distintos(E,idx),`C2 ${nombre}: semilla ${sd} sin problemas repetidos`);
    assert.deepEqual([...E.decode(E.encode(idx)).indices],idx);
    // reproducibilidad: misma semilla → mismo sorteo
    assert.deepEqual([...PAU.makeExamV2(cfg,{labs:P4},{rng:seq(sd)}).draw()],idx,`C2 ${nombre}: semilla ${sd} reproducible`);
    // sin candidatos que bloqueen a otros huecos (disjuntos y solapados), el sorteo es el mismo que el voraz anterior;
    // en la trampa se descarta siempre a:1 para los optativos, así que no se compara: solo se cuenta cuándo falla el voraz
    if(nombre!=='trampaVoraz')assert.deepEqual(voraz(E,seq(sd)),idx,`C2 ${nombre}: semilla ${sd} igual que el voraz`);
    else try{voraz(E,seq(sd))}catch(e){if(e instanceof RangeError)fallosVoraz++;else throw e}
  }
}
assert.ok(fallosVoraz>0,`C2 control: con las mismas 3000 semillas el voraz falla ${fallosVoraz} veces en la trampa; el nuevo sorteo, ninguna`);
// fixture principal: 2000 semillas, mismas que el voraz (no hay callejones sin salida) y nunca repite
for(let sd=0;sd<2000;sd++){const E=PAU.makeExamV2(base,data,{rng:seq(sd)}),idx=[...E.draw()];
  assert.ok(distintos(E,idx));assert.deepEqual(voraz(E,seq(sd)),idx,'C2 fixture: el sorteo coincide con el voraz')}
// imposibles: Hall (3 huecos para 2 problemas) y exclusiones que dejan un optativo con un solo problema
const imposibles={
  hall:conB({'1':{peso:1,pool:{a:['1','2']}},'2':{peso:1,pool:{b:['g']}},'3':B3,'4':{peso:1,pool:{a:['1','2']}}}),
  optativoDeUno:conB({'1':{peso:1,pool:{a:['1']}},'2':{peso:1,pool:{b:['g']}},'3':B3,'4':{peso:1,pool:{d:['g']}}}),
  exclusiones:conB({'1':{peso:1,pool:{a:['1','2','3']},excluir:['a:2','a:3']},'2':{peso:1,pool:{b:['g']}},'3':B3,'4':{peso:1,pool:{d:['g']}}}),
  exclusionesCruzadas:conB({'1':{peso:1,pool:{a:['1','2','3']},excluir:['a:3']},'2':{peso:1,pool:{b:['g']}},'3':B3,'4':{peso:1,pool:{a:['1','2']}}}),
};
for(const [nombre,cfg] of Object.entries(imposibles))
  assert.throws(()=>PAU.makeExamV2(cfg,{labs:P4},{rng:seq(1)}),/no existe ninguna asignación de problemas distintos para los 6 huecos/,'C2 imposible: '+nombre);
// las mismas configuraciones sin la exclusión sí admiten asignación
const sinExcl=c=>({...c,bloques:Object.fromEntries(Object.entries(c.bloques).map(([k,v])=>[k,{peso:v.peso,pool:v.pool}]))});
assert.ok(distintos(PAU.makeExamV2(sinExcl(imposibles.exclusiones),{labs:P4},{rng:seq(1)}),PAU.makeExamV2(sinExcl(imposibles.exclusiones),{labs:P4},{rng:seq(1)}).draw()));
assert.ok(PAU.makeExamV2(sinExcl(imposibles.exclusionesCruzadas),{labs:P4},{rng:seq(1)}).draw().length===6,'C2: sin excluir a:3 la asignación existe');
console.log('✔ PAU_CONV v2 · C1 autorización (pendientes rechazados, no autorizados sin examen) · C3 exactamente 4 ejercicios (3 y 5 rechazados) · C2 asignación sin repetir: disjuntos, solapados, trampa del voraz, 4 imposibles, 9000 sorteos sin repetir y reproducibles, iguales al voraz cuando ningún problema bloquea a otro hueco');
// ---------------------------------------------------------------- unicidad: un código v2 nunca repite problema
// Códigos construidos a mano con checksum correcto: réplica del checksum v2 de pau_conv.js, que no se exporta.
const chkV2=b=>PAU.AB[[...b].reduce((a,ch,i)=>a+(PAU.AB.indexOf(ch)+1)*(i+3),7)%32];
assert.equal(chkV2(valid.slice(0,-1)),valid.slice(-1),'réplica del checksum: coincide con un código válido de un símbolo');
assert.equal(chkV2(wideValid.slice(0,-1)),wideValid.slice(-1),'réplica del checksum: coincide con un código válido de dos símbolos');
// cabecera (etiqueta, escenario y bloques) de un código válido + índices dados + checksum correcto
const aMano=(cab,idx,width)=>{const b=cab+idx.map(v=>width===1?PAU.AB[v]:PAU.AB[Math.floor(v/32)]+PAU.AB[v%32]).join('');return b+chkV2(b)};
const idsDe=(E,idx)=>idx.map((v,i)=>E.SLOTS[i].pool[v]);
// pares de huecos con pools solapados: un problema común repetido → encode lanza y decode devuelve null aunque el
// checksum sea correcto; el control (mismo par, problemas distintos) se codifica y decodifica bien
const repetidos=(E,cab,width,ok,nombre)=>{
  const n=E.SLOTS.length;let casos=0;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
    const comunes=[...E.SLOTS[i].pool].filter(id=>E.SLOTS[j].pool.includes(id));
    for(const id of comunes){
      const idx=[...ok];idx[i]=E.SLOTS[i].pool.indexOf(id);idx[j]=E.SLOTS[j].pool.indexOf(id);
      // el resto de huecos, con problemas distintos de id y entre sí
      const usados=new Set([id]);
      for(let k=0;k<n;k++){if(k===i||k===j)continue;
        const libre=[...E.SLOTS[k].pool].findIndex(x=>!usados.has(x));assert.ok(libre>=0);idx[k]=libre;usados.add(E.SLOTS[k].pool[libre])}
      assert.equal(new Set(idsDe(E,idx)).size,n-1,`${nombre}: ${id} solo se repite en ${i} y ${j}`);
      assert.throws(()=>E.encode(idx),new RegExp(`los huecos ${i} y ${j} repiten el problema ${id.replace('.','\\.')}$`),`${nombre}: encode rechaza ${id} en ${i} y ${j}`);
      const c=aMano(cab,idx,width);
      assert.equal(c.length,8+n*width);assert.equal(chkV2(c.slice(0,-1)),c.slice(-1),'checksum correcto');
      assert.equal(E.decode(c),null,`${nombre}: decode rechaza ${id} en ${i} y ${j} con checksum correcto`);
      assert.equal(E.decode(c.replace(/(.{4})(?=.)/g,'$1-').toLowerCase()),null,`${nombre}: también con guiones y minúsculas`);
      casos++;
    }
  }
  return casos;
};
// fixture de un símbolo: 1a, 1b y 4 comparten el bloque 1 (a:1-20) y 2a, 2b el bloque 2 (b:1-20)
assert.throws(()=>exam.encode([0,0,0,3,0,5]),/los huecos 0 y 1 repiten el problema a:1$/);
assert.throws(()=>exam.encode([5,1,0,3,0,5]),/los huecos 0 y 5 repiten el problema a:6$/);
assert.throws(()=>exam.encode([0,1,2,2,0,5]),/los huecos 2 y 3 repiten el problema b:3$/);
assert.throws(()=>exam.encode([0,0,0,3,0,0]),/los huecos 0 y 1 repiten el problema a:1$/,'triple repetición: se informa de la primera');
assert.throws(()=>exam.encode([0,0,0,3,1,5]),/índice fuera del pool 4/,'el rango se comprueba antes que la repetición');
const cab1=valid.slice(0,7),n1=repetidos(exam,cab1,1,IDX,'un símbolo');
assert.equal(n1,3*20+20,'un símbolo: 80 repeticiones posibles (3 pares × 20 en el bloque 1 y 20 en el bloque 2)');
const ctl1=aMano(cab1,IDX,1);
assert.equal(ctl1,valid,'control: el código hecho a mano sin repetir es el mismo que da encode');
assert.deepEqual([...exam.decode(ctl1).indices],IDX);
// índices de dos símbolos: pools de 40
const cab2=wideValid.slice(0,7);
assert.throws(()=>wideExam.encode([39,39,37,36,0,34]),/los huecos 0 y 1 repiten el problema a:40$/);
assert.throws(()=>wideExam.encode([34,38,37,36,0,34]),/los huecos 0 y 5 repiten el problema a:35$/);
const n2=repetidos(wideExam,cab2,2,WIDX,'dos símbolos');
assert.equal(n2,3*40+40,'dos símbolos: 160 repeticiones posibles (3 pares × 40 en el bloque 1 y 40 en el bloque 2)');
assert.equal(aMano(cab2,WIDX,2),wideValid,'control: el código de dos símbolos hecho a mano sin repetir es el de encode');
assert.deepEqual([...wideExam.decode(aMano(cab2,WIDX,2)).indices],WIDX);
// pools parcialmente solapados de bloques distintos (C2): a:3 en el optativo 1 (bloque 1) y en el único 4 (bloque 4)
const ESol=PAU.makeExamV2(casos.solapados,{labs:P4},{rng:seq(5)});
const okSol=[0,1,0,1,0,1];
assert.equal(new Set(idsDe(ESol,okSol)).size,6);
const cabS=ESol.encode(okSol).replaceAll('-','').slice(0,7);
assert.throws(()=>ESol.encode([2,1,0,1,0,0]),/los huecos 0 y 5 repiten el problema a:3$/);
const nS=repetidos(ESol,cabS,1,okSol,'bloques solapados');
assert.equal(nS,3+1+1+6,'bloques solapados: 1a-1b (3), 1a-4 y 1b-4 (a:3), 2a-2b (6)');
// los sorteos válidos siguen codificándose y decodificándose: 2000 de cada examen
for(const E of [exam,wideExam,ESol])for(let k=0;k<2000;k++){const idx=[...E.draw()];assert.deepEqual([...E.decode(E.encode(idx)).indices],idx)}
console.log(`✔ PAU_CONV v2 · unicidad: encode lanza y decode devuelve null con un problema repetido (checksum correcto, pools solapados): ${n1} casos de un símbolo, ${n2} de dos símbolos y ${nS} de bloques solapados; 6000 sorteos válidos siguen yendo y volviendo`);
console.log('✔ PAU_CONV v2: 10 000 códigos ida/vuelta, índices dentro de cada pool (encode y decode rechazan los de fuera), inválidos, índices dobles y sorteo ponderado');
