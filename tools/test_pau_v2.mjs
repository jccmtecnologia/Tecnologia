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
// ---------------------------------------------------------------- alfabeto: ningún carácter fuera de AB forma parte de un índice
// clean() admite A-Z y 0-9; I, O, 0 y 1 no están en el alfabeto. Con dos símbolos, antes se calculaba
// indexOf(x)*32+indexOf(y), así que «B»+«I» daba 1*32-1 = 31, un índice dentro del pool. Códigos hechos a mano con el
// checksum correcto (chkV2: los caracteres de fuera suman 0, igual que en pau_conv.js).
const FUERA=['I','O','0','1'];
const conSimbolos=(cab,syms)=>{const b=cab+syms.join('');return b+chkV2(b)};
const simbolos=(idx,width)=>idx.map(v=>width===1?PAU.AB[v]:PAU.AB[Math.floor(v/32)]+PAU.AB[v%32]);
// regresión: el código comunicado, en la fixture de dos símbolos (etiqueta 27, escenario 0, bloques 1-2-3-1, pools de 40)
const REG='27AABCABIACADAEAAAFT';
assert.equal(cab2,'27AABCA','la cabecera de la fixture de dos símbolos es la del código comunicado');
assert.equal(chkV2(REG.slice(0,-1)),REG.slice(-1),'regresión: el checksum del código comunicado es correcto');
assert.equal(wideExam.decode(REG),null,'regresión: 27AABCABIACADAEAAAFT («BI» en el hueco 0) → null');
assert.equal(wideExam.decode('27aa-bcab-iaca-daea-aaft'),null,'regresión: también con guiones y minúsculas');
// control: el mismo código con el índice 31 bien escrito («A9») es válido (en rango y sin repetir problemas)
const CTL=conSimbolos(cab2,['A9','AC','AD','AE','AA','AF']);
assert.deepEqual([...wideExam.decode(CTL).indices],[31,2,3,4,0,5],'control: «A9» = 31 se decodifica');
assert.equal(wideExam.encode([31,2,3,4,0,5]).replaceAll('-',''),CTL,'control: encode da el mismo código');
// casos pedidos, en el hueco 0
const pedidos={'I en la primera posición':'IB','I en la segunda posición':'BI','O en ambas':'OO','0 en ambas':'00','1 en ambas':'11',
  'O en la segunda':'BO','0 en la segunda':'B0','1 en la segunda':'B1','I en ambas':'II','mezcla':'0I'};
const symsW=simbolos(WIDX,2);
for(const [nombre,par] of Object.entries(pedidos)){
  const c=conSimbolos(cab2,[par,...symsW.slice(1)]);
  assert.equal(chkV2(c.slice(0,-1)),c.slice(-1));
  assert.equal(wideExam.decode(c),null,'dos símbolos, '+nombre+' ('+par+') → null');
  assert.equal(wideExam.decode(c.toLowerCase().replace(/(.{4})(?=.)/g,'$1-')),null,'dos símbolos, '+nombre+', con guiones y minúsculas → null');
}
// exhaustivo: en cada hueco, todos los pares con algún carácter de fuera (36×36 − 32×32 = 272); el resto de huecos, de
// un código válido. Se cuentan los que la lectura anterior daba por índice válido (en rango y sin repetir problema).
const TODOS_SIMB=[...PAU.AB,...FUERA];let probados=0,aparentes=0;
for(let i=0;i<wideExam.SLOTS.length;i++)for(const x of TODOS_SIMB)for(const y of TODOS_SIMB){
  if(PAU.AB.includes(x)&&PAU.AB.includes(y))continue;
  const syms=[...symsW];syms[i]=x+y;
  const c=conSimbolos(cab2,syms);
  assert.equal(wideExam.decode(c),null,`hueco ${i}: «${x}${y}» → null`);
  const antes=PAU.AB.indexOf(x)*32+PAU.AB.indexOf(y),idx=[...WIDX];idx[i]=antes;
  if(antes>=0&&antes<wideExam.SLOTS[i].pool.length&&new Set(idx.map((v,k)=>wideExam.SLOTS[k].pool[v])).size===6)aparentes++;
  probados++;
}
assert.equal(probados,6*272,'dos símbolos: 1632 pares con algún carácter fuera del alfabeto');
assert.equal(aparentes,5*4,'dos símbolos: 20 de ellos parecían válidos con la lectura anterior («B»+I/O/0/1 = 31 en los 5 huecos de 40)');
// un símbolo: un carácter de fuera nunca fue un índice válido (indexOf = -1); se comprueba igualmente en los 6 huecos
const symsV=simbolos(IDX,1);let probados1=0;
for(let i=0;i<exam.SLOTS.length;i++)for(const x of FUERA){
  const syms=[...symsV];syms[i]=x;const c=conSimbolos(cab1,syms);
  assert.equal(exam.decode(c),null,`un símbolo, hueco ${i}: «${x}» → null`);
  assert.equal(exam.decode(c.toLowerCase()),null);probados1++;
}
// los códigos válidos de dos símbolos siguen decodificándose: WIDX, el control y 2000 sorteos
assert.deepEqual([...wideExam.decode(wideValid).indices],WIDX);
assert.deepEqual([...wideExam.decode(wideValid.toLowerCase().replace(/(.{4})(?=.)/g,'$1-')).indices],WIDX);
for(let k=0;k<2000;k++){const idx=[...wideExam.draw()];assert.deepEqual([...wideExam.decode(wideExam.encode(idx)).indices],idx)}
console.log(`✔ PAU_CONV v2 · alfabeto: el código comunicado (27AABCABIACADAEAAAFT) y ${probados} pares de dos símbolos con I, O, 0 o 1 (${aparentes} parecían válidos) → null con checksum correcto; ${probados1} casos de un símbolo; los códigos válidos de dos símbolos siguen decodificándose`);
console.log('✔ PAU_CONV v2: 10 000 códigos ida/vuelta, índices dentro de cada pool (encode y decode rechazan los de fuera), inválidos, índices dobles y sorteo ponderado');

// ---------------------------------------------------------------- PR-08: PAU_CONV.convocatoria (examen de pantalla)
// Esquema 1: el examen de makeExam tal cual, con codigoMax 14 (2025-26 no cambia; lo cubren test_pau_v1 y test_makeexam).
// Esquema 2: examen «virtual» [escenario, b1..b4, i1..i6]; con «sorteo»: «ponderado», cuatro bloques distintos por peso.
{
/* los objetos del contexto vm tienen otros prototipos: se comparan como JSON */
const eq=(a,b,m)=>assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)),m);
const L8=(id,n)=>({id,groups:[{k:'g',p:Array.from({length:n},(_,i)=>({id:String(i+1),t:id+(i+1),parts:[]}))}]});
const labs8={};for(let b=1;b<=8;b++)labs8['l'+b]=L8('l'+b,b===8?3:12);
const PESOS={1:14,2:12,3:20,4:14,5:12,6:14,7:9,8:5};
const bl={};for(let b=1;b<=8;b++)bl[String(b)]={peso:PESOS[b],nombre:'Bloque nombre '+b,pool:{['l'+b]:['g']}};
const conv8={id:'2099-00',esquema:2,units:base.units,codigo:{formato:'v2',etiqueta:'27',simbolosPorIndice:1},
 reglas:base.reglas,bloques:bl,
 competenciales:{'l1:1':{ce:['CE1'],contexto:'x',apartadoCritico:'a'},'l1:2':{ce:['CE1'],contexto:'x',apartadoCritico:'a'},'l3:5':{ce:['CE1'],contexto:'x',apartadoCritico:'a'}},
 escenarios:[{id:'no',autorizado:false,bloques:['1','2','3','4'],plantilla:base.escenarios[0].plantilla},
  {id:'pond',autorizado:true,sorteo:'ponderado',aviso:'Modelo provisional',bloques:['2','4','1','5'],plantilla:[
  {tipo:'optativo',competencial:false},{tipo:'optativo',competencial:false},{tipo:'unico',competencial:true},{tipo:'unico',competencial:false}]}]};
const d8={labs:labs8};
const R=PAU.convocatoria(conv8,d8,{rng:seq(11)});
assert.equal(R.esquema,2);assert.equal(R.escenario,1,'el primer escenario autorizado');assert.equal(R.ponderado,true);
assert.equal(R.MAX,10);assert.equal(R.EX.length,4);eq(R.EX.map(e=>e.comp),[false,false,true,true]);
eq(R.EX.map(e=>e.opts.map(o=>o.k).join('')),['ab','ab','','']);assert.equal(R.EX[2].competencial,true);
assert.equal(R.codigoMax,17);assert.equal(R.aviso,'Modelo provisional');assert.equal(R.XL.length,0);
eq(R.bloques.map(b=>[b.id,b.peso,b.problemas,b.competenciales]),[['1',14,12,2],['2',12,12,0],['3',20,12,1],['4',14,12,0],['5',12,12,0],['6',14,12,0],['7',9,12,0],['8',5,3,0]]);
// reproducible con la misma secuencia
const A=PAU.convocatoria(conv8,d8,{rng:seq(5)}),B=PAU.convocatoria(conv8,d8,{rng:seq(5)});
for(let k=0;k<50;k++)eq([...A.draw()],[...B.draw()]);
// 5000 sorteos: bloques distintos, competencial en un bloque con problemas marcados (1 o 3), problema competencial,
// ida y vuelta del código (14 símbolos), exam() con el bloque y el nombre del bloque, problemas sin repetir
const freq={};let comp1=0;
for(let k=0;k<5000;k++){
 const idx=R.draw();assert.equal(idx.length,11);assert.equal(idx[0],1);
 const bs=R.bloquesDe(idx);assert.equal(new Set(bs).size,4);assert.ok(['1','3'].includes(bs[2]),'competencial en '+bs[2]);
 bs.forEach(b=>{freq[b]=(freq[b]||0)+1});if(bs[2]==='1')comp1++;
 const c=R.encode(idx);assert.equal(c.replaceAll('-','').length,14);eq([...R.decode(c)],[...idx]);
 assert.equal(PAU.detect(c,conv8),2);
 const ex=R.exam(idx);assert.equal(ex.length,4);
 ex.forEach((x,i)=>{assert.equal(x.e.bloque,bs[i]);assert.equal(x.e.name,'Bloque nombre '+bs[i]);assert.equal(x.e.comp,i>=2);
  x.opts.forEach(o=>assert.equal(o.p.lab,'l'+bs[i]))});
 assert.ok(Object.prototype.hasOwnProperty.call(conv8.competenciales,ex[2].opts[0].p.lab+':'+ex[2].opts[0].p.id),'problema competencial');
 assert.equal(ex[2].e.note,'Ejercicio competencial, sin opciones.');assert.equal(ex[3].e.note,'Ejercicio único, sin opciones.');
 const ids=ex.flatMap(x=>x.opts.map(o=>o.p.lab+':'+o.p.id));assert.equal(new Set(ids).size,6);
}
// el peso influye: el bloque 3 (20) sale más que el 7 (9) y el 8 (5, solo 3 problemas) es el que menos
assert.ok(freq['3']>freq['7']&&freq['7']>freq['8'],JSON.stringify(freq));
assert.ok(comp1>0&&comp1<5000,'los dos bloques con competenciales reciben el ejercicio competencial');
// decode: rechaza bloques que el escenario no produce, etiqueta, escenario no autorizado, códigos v1 y alterados
const idx0=R.draw(),c0=R.encode(idx0).replaceAll('-','');
const conBloques=(c,bs)=>{const s=c.slice(0,3)+bs.map(b=>PAU.AB[Number(b)-1]).join('')+c.slice(7,-1);return s+PAU.AB[[...s].reduce((a,ch,i)=>a+(PAU.AB.indexOf(ch)+1)*(i+3),7)%32]};
const bs0=R.bloquesDe(idx0);
assert.equal(R.decode(conBloques(c0,[bs0[0],bs0[0],bs0[2],bs0[3]])),null,'bloques repetidos');
const noComp=['2','4','5','6','7'].filter(b=>!bs0.includes(b))[0];
assert.equal(R.decode(conBloques(c0,[bs0[0],bs0[1],noComp,bs0[3]])),null,'competencial en un bloque sin problemas marcados');
assert.equal(R.decode('28'+c0.slice(2)),null,'otra etiqueta');
assert.equal(R.decode(c0.slice(0,2)+'A'+c0.slice(3)),null,'escenario 0 (no autorizado)');
assert.equal(R.decode('ABCD-EFGH'),null,'código v1');
for(let i=0;i<c0.length;i++){const alt=c0.slice(0,i)+(c0[i]==='A'?'B':'A')+c0.slice(i+1);assert.equal(R.decode(alt),null,'alterado '+i)}
assert.throws(()=>R.encode([0,...idx0.slice(1)]),/mal formado/);
// sin sorteo: los bloques del escenario y solo ellos
const fijo={...conv8,escenarios:[{...conv8.escenarios[1],sorteo:undefined,bloques:['2','4','1','5']}]};delete fijo.escenarios[0].sorteo;
const RF=PAU.convocatoria(fijo,d8,{rng:seq(3)});
for(let k=0;k<200;k++){const idx=RF.draw();eq([...RF.bloquesDe(idx)],['2','4','1','5']);eq([...RF.decode(RF.encode(idx))],[...idx])}
// errores: sin escenario autorizado, sorteo desconocido, esquema desconocido; v1 conserva makeExam con codigoMax 14
assert.throws(()=>PAU.convocatoria({...conv8,escenarios:[conv8.escenarios[0]]},d8),/ningún escenario autorizado/);
assert.throws(()=>PAU.convocatoria({...conv8,escenarios:[{...conv8.escenarios[1],sorteo:'uniforme'}]},d8),/no admitido/);
assert.throws(()=>PAU.convocatoria({...conv8,esquema:3},d8),/esquema 3/);
// imposible: competencial sin ningún bloque con problemas marcados → RangeError tras los intentos
assert.throws(()=>PAU.convocatoria({...conv8,competenciales:{}},d8,{rng:seq(1)}).draw(),/sorteos de bloques/);
console.log('✔ PAU_CONV.convocatoria (PR-08): esquema 2 con sorteo ponderado (5000 exámenes: bloques distintos, competencial en bloque marcado, peso, ida y vuelta), bloques fijos, decode estricto y errores');
}

// ---------------------------------------------------------------- PR-12: motor v2 de unidades (pau_auto.js)
// Sin opciones, pau_auto es el de 2025-26 (lo cubren test_pau_v1 y correccion.json). Con {motor:'v2'}: catálogo con los
// prefijos de pico a tera sobre la unidad raíz; número de la unidad pedida con otro prefijo → bueno + error de unidad;
// unidad equivalente bien convertida → buena con aviso; otra magnitud o sin unidad → error de unidad, como en v1.
{
const CL=JSON.parse(readFileSync('src/tei2/pau_claves.json','utf8'));
const wU={PAU_DATA:{units:CL.units,wrong:CL.wrong}};
vm.runInNewContext(readFileSync('src/core/js/pau_auto.js','utf8'),{window:wU,console,Math,JSON,Object,Array,String,Number,Map,Set,isFinite,Function});
const AU=wU.PAU_AUTO,V2={motor:'v2',equivalentes:'aviso'};
const L1=[...AU.unitList({m:'energia'},'s')],L2=[...AU.unitList({m:'energia'},'s',V2)];
assert.ok(!L1.includes('TJ')&&!L1.includes('pJ'),'v1 sin prefijos nuevos');
for(const u of ['pJ','nJ','µJ','mJ','cJ','dJ','daJ','hJ','kJ','MJ','GJ','TJ','J','Wh','kWh','cal','kcal'])assert.ok(L2.includes(u),'v2 incluye '+u);
assert.equal(L2.filter(u=>u==='kJ').length,1,'sin duplicados');
assert.deepEqual([...AU.unitList({m:'temp'},'s',V2)].sort(),[...AU.unitList({m:'temp'},'s')].sort(),'temperatura sin prefijos');
assert.deepEqual([...AU.unitList({m:'energia'},'s')],L1,'v1 estable');
const prob=(u,m,f)=>({parts:[{l:'a',p:2.5}],k:{d:{},p:{a:[{t:'num',l:'R',f,u,m}]}}});
const g=(p,val,uu,o)=>{const r=AU.grade(p,'0|a',{'0|a|a|0':val,'0|a|a|0|u':uu},'S',o);return {ok:r.parts.a.mark===1,u:r.units,msg:r.parts.a.fields[0].msg}};
const E=prob('J','energia','5000'),Tm=prob('°C','temp','25'),Pk=prob('kW','potencia','2.5');
let r=g(E,'5000','J',V2);assert.ok(r.ok&&r.u===0&&!/aviso/.test(r.msg),'unidad pedida');
r=g(E,'5','kJ',V2);assert.ok(r.ok&&r.u===0&&/aviso: unidad equivalente/.test(r.msg),'equivalente con aviso');
r=g(E,'5','kJ');assert.ok(r.ok&&r.u===0&&!/aviso/.test(r.msg),'v1: equivalente sin aviso (como 2025-26)');
r=g(E,'5','kJ',{motor:'v2',equivalentes:'pendiente'});assert.ok(r.ok&&r.u===0&&!/aviso/.test(r.msg),'v2 con equivalentes pendiente: se acepta sin aviso');
r=g(E,'5000','kJ',V2);assert.ok(r.ok&&r.u===1&&/prefijo o unidad sin convertir/.test(r.msg),'prefijo equivocado: bueno + error de unidad');
r=g(E,'5000','kJ');assert.ok(!r.ok&&r.u===0,'v1: prefijo equivocado = número mal (como 2025-26)');
r=g(E,'5000','TJ',V2);assert.ok(r.ok&&r.u===1,'prefijo nuevo (TJ) también');
r=g(E,'0.005','MJ',V2);assert.ok(r.ok&&r.u===0&&/aviso/.test(r.msg),'MJ convertido');
r=g(E,'5000','W',V2);assert.ok(r.ok&&r.u===1&&/no es de esta magnitud/.test(r.msg),'otra magnitud: error de unidad');
r=g(E,'5000','',V2);assert.ok(r.ok&&r.u===1&&/falta la unidad/.test(r.msg),'sin unidad: error de unidad');
r=g(E,'4000','J',V2);assert.ok(!r.ok&&r.u===0,'número mal');
r=g(E,'4','kJ',V2);assert.ok(!r.ok&&r.u===0,'número mal en otra unidad');
r=g(Tm,'298.15','K',V2);assert.ok(r.ok&&r.u===0&&/aviso/.test(r.msg),'temperatura equivalente');
r=g(Pk,'2500','W',V2);assert.ok(r.ok&&r.u===0&&/aviso/.test(r.msg),'kW pedido, W convertido');
r=g(Pk,'2.5','MW',V2);assert.ok(r.ok&&r.u===1,'kW pedido, MW sin convertir');
const h=AU.formHtml(E,'0|a',{},'S',V2);assert.ok(h.includes('>TJ<')&&!AU.formHtml(E,'0|a',{},'S').includes('>TJ<'),'el desplegable v2 lleva TJ; el v1, no');
console.log('✔ PAU_AUTO v2 (PR-12): catálogo pico–tera sin duplicados, prefijo equivocado = error de unidad con el valor bueno, equivalentes con aviso, otra magnitud o sin unidad = error; sin opciones, igual que 2025-26');
}
