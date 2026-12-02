/* ===== Retos y test · configuración y generadores del laboratorio de electrónica digital secuencial ===== */
LAB.quiz=function(h){
const {fmt,pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'biestables',n:'1 · Biestables',ic:'🔁'},{k:'cronogramas',n:'2 · Cronogramas',ic:'📈'},{k:'contadores',n:'3 · Contadores',ic:'🔢'},
 {k:'registros',n:'4 · Registros',ic:'➡️'},{k:'editor',n:'Editor',ic:'🛠️'},{k:'maquinas',n:'5 · Máquinas de estados',ic:'🧭'},{k:'calculos',n:'Calculadora',ic:'🧮'},
 {k:'evau',n:'Simulacro PAU',ic:'🎓'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',biestables:'Simulación 1 · Biestables',cronogramas:'Simulación 2 · Cronogramas',contadores:'Simulación 3 · Contadores',registros:'Simulación 4 · Registros de desplazamiento',
 editor:'Editor de circuitos secuenciales',maquinas:'Simulación 5 · Máquinas de estados',calculos:'Calculadora',evau:'Simulacro PAU · Electrónica secuencial',general:'Prueba general'};
const GENERAL_PLAN={biestables:4,cronogramas:3,contadores:3,registros:3,editor:2,maquinas:1,teoria:3,calculos:1};
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),rb=()=>Math.random()<.5?1:0,bin=(v,n)=>v.toString(2).padStart(n,'0');
const runFF=(t,q,seq)=>seq.map(i=>q=SQ.FF[t].f(q,i));
const act=(t,i)=>t==='RS'?(i.S?'set':i.R?'reset':'mantiene'):t==='D'?'copia D':t==='T'?(i.T?'bascula':'mantiene'):(i.J&&i.K?'bascula':i.J?'set':i.K?'reset':'mantiene');
const shiftR=(s,e,m)=>{const last=s[s.length-1],x=m==='anillo'?last:m==='johnson'?1-last:e;return [x,...s.slice(0,-1)]};
/* cada reto: {t:enunciado html, f:[{l:etiqueta,u:unidad,a:respuesta,ex:exacta}], s:solución html} */
const CH={
biestables:[
 ()=>{const q0=rb(),seq=[...Array(4)].map(()=>({J:rb(),K:rb()})),Q=runFF('JK',q0,seq);
  return{t:`Un biestable <b>JK</b> por flanco de subida tiene Q = ${q0} y recibe cuatro flancos con (J, K) = ${seq.map(i=>`(${i.J}, ${i.K})`).join(', ')}. ¿Cuánto vale Q después del 2.º flanco? ¿Y después del 4.º?`,
  f:[{l:'Q tras el 2.º flanco',u:'',a:Q[1],ex:1},{l:'Q tras el 4.º flanco',u:'',a:Q[3],ex:1}],s:seq.map((i,k)=>`${i.J}${i.K}: ${act('JK',i)} ⇒ ${Q[k]}`).join(' · ')}},
 ()=>{const seq=[...Array(5)].map(()=>{const c=ri(0,2);return {S:c===1?1:0,R:c===2?1:0}}),q0=rb(),Q=runFF('RS',q0,seq);
  return{t:`Un biestable <b>RS con puertas NOR</b> tiene Q = ${q0}. Se aplican, una tras otra, las combinaciones (S, R) = ${seq.map(i=>`(${i.S}, ${i.R})`).join(', ')}. ¿Cuánto valen Q y Q̅ al final?`,
  f:[{l:'Q',u:'',a:Q[4],ex:1},{l:'Q̅',u:'',a:1-Q[4],ex:1}],s:seq.map((i,k)=>`${i.S}${i.R}: ${act('RS',i)} ⇒ ${Q[k]}`).join(' · ')+` · Q̅ es siempre el contrario de Q.`}},
 ()=>{const q0=rb(),n=ri(3,9),f=pick([1,2,4,5,8,10,20,50])*1000;
  return{t:`Un biestable <b>T</b> con T = 1 fijo tiene Q = ${q0} y recibe <b>${n} flancos</b> de un reloj de <b>${fmt(f/1000,0)} kHz</b>. ¿Cuánto vale Q? ¿Qué frecuencia tiene Q?`,
  f:[{l:'Q',u:'',a:n%2?1-q0:q0,ex:1},{l:'Frecuencia de Q',u:'Hz',a:f/2}],s:`Con T = 1 bascula en cada flanco: ${n} cambios ⇒ ${n%2?'impar: Q se invierte':'par: Q vuelve a su valor'} ⇒ Q = ${n%2?1-q0:q0}. f<sub>Q</sub> = f/2 = ${fmt(f/2,0)} Hz.`}}],
cronogramas:[
 ()=>{const D=[...Array(6)].map(rb),Q=D.slice(),ch=Q.filter((v,k)=>v!==(k?Q[k-1]:0)).length;
  return{t:`Un biestable <b>D</b> por flanco de subida parte de Q = 0. En seis flancos seguidos, D vale (justo antes de cada flanco) ${D.join(', ')}. ¿Cuántas veces cambia Q? ¿Cuánto vale tras el 5.º flanco?`,
  f:[{l:'Cambios de Q',u:'',a:ch,ex:1},{l:'Q tras el 5.º flanco',u:'',a:Q[4],ex:1}],s:`Q copia D: ${Q.join(' ')} ⇒ partiendo de 0, ${ch} cambio${ch!==1?'s':''}.`}},
 ()=>{const T=[...Array(7)].map(rb),q0=rb(),Q=runFF('T',q0,T.map(t=>({T:t})));
  return{t:`Un biestable <b>T</b> por flanco de bajada parte de Q = ${q0}. En siete flancos de bajada, T vale ${T.join(', ')}. ¿Cuántas veces cambia Q? ¿Cuánto vale al final?`,
  f:[{l:'Cambios de Q',u:'',a:T.filter(x=>x).length,ex:1},{l:'Q final',u:'',a:Q[6],ex:1}],s:`Bascula con T = 1 y mantiene con T = 0: Q = ${Q.join(' ')}.`}}],
contadores:[
 ()=>{const N=pick([5,6,7,9,10,12,16,20,24,60]),p=ri(N+1,5*N);
  return{t:`Un contador ascendente de <b>módulo ${N}</b> parte de 0 y recibe <b>${p} pulsos</b>. ¿Cuántos biestables tiene? ¿En qué estado acaba (en decimal)?`,
  f:[{l:'Biestables',u:'',a:SQ.nFF(N),ex:1},{l:'Estado',u:'',a:p%N,ex:1}],s:`2<sup>${SQ.nFF(N)}</sup> = ${1<<SQ.nFF(N)} ≥ ${N} ⇒ ${SQ.nFF(N)} biestables. ${p} = ${Math.floor(p/N)}·${N} + ${p%N} ⇒ estado ${p%N} = ${bin(p%N,SQ.nFF(N))}₂.`}},
 ()=>{const n=ri(2,5),f=pick([1,2,4,8,16,32])*1000;
  return{t:`Un contador asíncrono de <b>${n} biestables</b> (módulo ${1<<n}) recibe un reloj de <b>${fmt(f/1000,0)} kHz</b>. ¿Qué frecuencia tienen Q0 y Q${n-1}?`,
  f:[{l:'Frecuencia de Q0',u:'Hz',a:f/2},{l:'Frecuencia de Q'+(n-1),u:'Hz',a:f/(1<<n)}],s:`Cada biestable divide entre 2: f(Q0) = f/2 = ${fmt(f/2,1)} Hz · f(Q${n-1}) = f/2<sup>${n}</sup> = ${fmt(f/(1<<n),3)} Hz.`}},
 ()=>{const n=ri(2,4),M=1<<n,p=ri(3,3*M),a=((-p)%M+M)%M;
  return{t:`Un contador <b>descendente</b> de ${n} biestables parte de 0 y recibe <b>${p} pulsos</b>. ¿En qué estado está? ¿Cuál es el valor más alto que alcanza?`,
  f:[{l:'Estado',u:'',a,ex:1},{l:'Valor más alto',u:'',a:M-1,ex:1}],s:`0 → ${M-1} → ${M-2} → … Tras ${p} pulsos: (−${p}) mod ${M} = ${a} = ${bin(a,n)}₂. El más alto es 2<sup>${n}</sup> − 1 = ${M-1}.`}}],
registros:[
 ()=>{const E=[...Array(4)].map(rb);let s=[0,0,0,0];E.forEach(e=>s=shiftR(s,e));const v=s.reduce((a,b,i)=>a+(b<<i),0);
  return{t:`Un registro de 4 bits que desplaza hacia la derecha (Q0 → Q1 → Q2 → Q3) parte de 0000 y recibe por E, en este orden, ${E.join(', ')}. ¿Cuánto vale Q0? ¿Qué número guarda Q3Q2Q1Q0 (en decimal)?`,
  f:[{l:'Q0',u:'',a:s[0],ex:1},{l:'Número Q3Q2Q1Q0',u:'',a:v,ex:1}],s:`El primer bit acaba en Q3 y el último en Q0: Q0Q1Q2Q3 = ${s.join('')} ⇒ Q3Q2Q1Q0 = ${s.slice().reverse().join('')}₂ = ${v}.`}},
 ()=>{const m=pick(['anillo','johnson']),n=ri(3,5),p=ri(2,12);let s=m==='anillo'?[1,...Array(n-1).fill(0)]:Array(n).fill(0);for(let k=0;k<p;k++)s=shiftR(s,0,m);const nst=m==='anillo'?n:2*n;
  return{t:`Un contador <b>${m==='anillo'?'en anillo':'Johnson'}</b> de ${n} biestables parte de ${m==='anillo'?'1'+'0'.repeat(n-1):'0'.repeat(n)} (Q0…Q${n-1}). ¿Cuántos estados distintos recorre? ¿Cuántos unos tiene tras ${p} pulsos?`,
  f:[{l:'Estados',u:'',a:nst,ex:1},{l:'Unos tras '+p+' pulsos',u:'',a:s.filter(x=>x).length,ex:1}],s:`${m==='anillo'?'El único 1 da la vuelta: n':'Entran unos y luego ceros: 2n'} = ${nst} estados. Tras ${p} pulsos: ${s.join('')}.`}},
 ()=>{const N=ri(1,7),k=ri(1,3),v=(N<<k)%16;
  return{t:`Un registro de 4 bits guarda N = <b>${N}</b> (${bin(N,4)}). Se desplaza <b>${k} vez${k>1?'es':''}</b> hacia el bit de más peso, entrando ceros. ¿Qué número guarda? ¿Se ha perdido algún 1 (1 = sí, 0 = no)?`,
  f:[{l:'Número',u:'',a:v,ex:1},{l:'¿Desbordamiento?',u:'',a:N<<k>=16?1:0,ex:1}],s:`Cada desplazamiento multiplica por 2: ${N}·2<sup>${k}</sup> = ${N<<k}${N<<k>=16?` no cabe en 4 bits: se queda ${bin(v,4)} = ${v}`:` = ${bin(v,4)}`}.`}}],
editor:[
 ()=>{const k=ri(2,5),f=pick([4,8,16,32,64])*1000;
  return{t:`Se encadenan <b>${k} biestables D</b>, cada uno con D = Q̅, y el reloj de cada uno sale del anterior (el primero recibe un reloj de ${fmt(f/1000,0)} kHz). ¿Qué frecuencia tiene la salida del último? ¿Por cuánto se ha dividido la frecuencia?`,
  f:[{l:'Frecuencia',u:'Hz',a:f/(1<<k)},{l:'Divisor',u:'',a:1<<k,ex:1}],s:`Cada biestable con D = Q̅ divide entre 2: f/2<sup>${k}</sup> = ${fmt(f/(1<<k),3)} Hz.`}}],
maquinas:[
 ()=>{const X=[...Array(9)].map(rb),m=SQ.MAQ.detector,st=SQ.mRun(m,X.map(x=>[x])).slice(1),Z=st.map(s=>m.S[s].o[0]);
  return{t:`El detector de la secuencia <b>1-0-1</b> (con solapamiento) parte de S0 y recibe X = ${X.join('')}. ¿Cuántas veces vale Z = 1? ¿Cuánto vale Z al final?`,
  f:[{l:'Detecciones',u:'',a:Z.filter(z=>z).length,ex:1},{l:'Z final',u:'',a:Z[8],ex:1}],s:`Estados: ${st.map(s=>m.S[s].n).join(', ')} ⇒ Z = ${Z.join('')}.`}},
 ()=>{const X=[...Array(8)].map(rb),P=X.reduce((a,x)=>a^x,0),ns=ri(3,12);
  return{t:`Un detector de paridad recibe X = ${X.join('')} partiendo del estado Par. ¿Cuánto vale la salida P al final? Otra máquina tiene <b>${ns} estados</b>: ¿cuántos biestables D necesita?`,
  f:[{l:'P',u:'',a:P,ex:1},{l:'Biestables',u:'',a:SQ.nFF(ns),ex:1}],s:`Hay ${X.filter(x=>x).length} unos ⇒ ${P?'impar: P = 1':'par: P = 0'}. 2<sup>${SQ.nFF(ns)}</sup> ≥ ${ns} ⇒ ${SQ.nFF(ns)} biestables.`}}],
calculos:[
 ()=>{const M=ri(3,15),n=SQ.nFF(M);
  return{t:`Se diseña un contador síncrono de <b>módulo ${M}</b>. ¿Cuántos biestables hacen falta? ¿Cuántos códigos quedan como indiferencias?`,
  f:[{l:'Biestables',u:'',a:n,ex:1},{l:'Indiferencias',u:'',a:(1<<n)-M,ex:1}],s:`2<sup>${n}</sup> = ${1<<n} ≥ ${M} ⇒ ${n} biestables; sobran ${1<<n} − ${M} = ${(1<<n)-M} códigos.`}},
 ()=>{const N=pick([6,10,12,24,60,100]),f=N*pick([5,10,20,50,100]),p=ri(N,4*N);
  return{t:`Un contador de módulo ${N} recibe un reloj de <b>${fmt(f,0)} Hz</b>. ¿Qué frecuencia tiene su salida de mayor peso? Si parte de 0, ¿en qué estado está tras ${p} pulsos?`,
  f:[{l:'Frecuencia',u:'Hz',a:f/N},{l:'Estado',u:'',a:p%N,ex:1}],s:`f/N = ${fmt(f,0)}/${N} = ${fmt(f/N,3)} Hz · ${p} mod ${N} = ${p%N}.`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'biestables',
 evauIntro:'<p>En la PAU de Castilla-La Mancha, de la electrónica secuencial se pregunta la <b>diferencia entre circuitos combinacionales y secuenciales</b>, dentro de un ejercicio de electrónica digital (bloque D, 14 sobre 100 con la parte combinacional). Aquí tienes cuatro variantes con datos aleatorios: esa pregunta de teoría con la clasificación de circuitos, un cronograma de un biestable, un contador y un registro. Se corrigen solas.</p>',
 evauTag:'4 variantes',evauHint:'Resuelve el ejercicio como en el examen. ',tolNote:'Los valores tienen que ser exactos; las frecuencias admiten un 1 % de error. '};
};
