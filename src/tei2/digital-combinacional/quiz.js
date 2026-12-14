/* ===== Retos y test · configuración y generadores del laboratorio de electrónica digital combinacional ===== */
LAB.quiz=function(h){
const {fmt,pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'numeracion',n:'1 · Numeración',ic:'🔢'},{k:'puertas',n:'2 · Puertas y Boole',ic:'🔌'},{k:'tabla',n:'3 · Del enunciado a la tabla',ic:'📋'},
 {k:'karnaugh',n:'4 · Karnaugh',ic:'🗺️'},{k:'diseno',n:'5 · Diseño con puertas',ic:'🧩'},{k:'bloques',n:'6 · Bloques',ic:'🧱'},{k:'calculos',n:'Calculadora',ic:'🧮'},
 {k:'evau',n:'Simulacro PAU',ic:'🎓'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',numeracion:'Simulación 1 · Sistemas de numeración',puertas:'Simulación 2 · Puertas lógicas y álgebra de Boole',tabla:'Simulación 3 · Del enunciado a la tabla',karnaugh:'Simulación 4 · Mapas de Karnaugh',
 diseno:'Simulación 5 · Diseño con puertas',bloques:'Simulación 6 · Bloques combinacionales',calculos:'Calculadora',evau:'Simulacro PAU · Ejercicio de electrónica digital',general:'Prueba general'};
const GENERAL_PLAN={numeracion:3,puertas:3,tabla:3,karnaugh:3,diseno:3,bloques:1,teoria:2,calculos:2};
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),bin=n=>n.toString(2),VS=['A','B','C','D'];
const rndF=n=>{for(;;){const tt=Array.from({length:1<<n},()=>Math.random()<.45?1:0),s=LG.split(tt);if(s.ones.length>=2&&s.zeros.length>=2)return {tt,s}}};
const sig=s=>`Σm(${s.ones.join(', ')})`;
/* cada reto: {t:enunciado html, f:[{l:etiqueta,u:unidad,a:respuesta,ex:exacta}], s:solución html} */
const CH={
numeracion:[
 ()=>{const n=ri(20,255);return{t:`Pasa el número decimal <b>${n}</b> a binario y a octal (escribe las cifras seguidas).`,f:[{l:'Binario',u:'',a:+bin(n),ex:1},{l:'Octal',u:'',a:+n.toString(8),ex:1}],
  s:`Divisiones sucesivas entre 2: ${LG.divs(n,2).map(d=>d.r).reverse().join('')} ⇒ ${bin(n)}₂ · grupos de 3 bits: ${bin(n).padStart(Math.ceil(bin(n).length/3)*3,'0').match(/.{3}/g).join(' ')} ⇒ ${n.toString(8)}₈`}},
 ()=>{const n=ri(16,255),hx=ri(16,255);return{t:`Pasa a decimal el número binario <b>${bin(n)}</b> y el hexadecimal <b>${LG.toBase(hx,16)}</b>.`,f:[{l:'Binario → decimal',u:'',a:n,ex:1},{l:'Hexadecimal → decimal',u:'',a:hx,ex:1}],
  s:`${bin(n).split('').map((c,i,a)=>c==='1'?2**(a.length-1-i):null).filter(x=>x!=null).join(' + ')} = ${n} · ${LG.toBase(hx,16).split('').map((c,i,a)=>`${LG.DIG.indexOf(c)}·16${i===a.length-1?'⁰':'¹'}`).join(' + ')} = ${hx}`}},
 ()=>{const a=ri(9,63),b=ri(9,63);return{t:`Suma en binario <b>${bin(a)}</b> + <b>${bin(b)}</b>. Da el resultado en binario y en decimal.`,f:[{l:'Suma en binario',u:'',a:+bin(a+b),ex:1},{l:'Suma en decimal',u:'',a:a+b,ex:1}],
  s:`${bin(a)} (${a}) + ${bin(b)} (${b}) = ${bin(a+b)} (${a+b})`}}],
puertas:[
 ()=>{const G=pick(['AND','OR','NAND','NOR','XOR','XNOR']),n=G.startsWith('X')?2:pick([2,3]),ins=Array.from({length:n},()=>ri(0,1)),G2=pick(['AND','OR','NAND','NOR']),ins2=[ri(0,1),ri(0,1)];
  return{t:`¿Qué salida dan una puerta <b>${G}</b> de ${n} entradas con ${ins.map((v,i)=>VS[i]+' = '+v).join(', ')} y una <b>${G2}</b> con A = ${ins2[0]} y B = ${ins2[1]}?`,f:[{l:`Salida de la ${G}`,u:'',a:LG.gate(G,ins),ex:1},{l:`Salida de la ${G2}`,u:'',a:LG.gate(G2,ins2),ex:1}],
  s:`${G}(${ins.join(', ')}) = ${LG.gate(G,ins)} · ${G2}(${ins2.join(', ')}) = ${LG.gate(G2,ins2)}`}},
 ()=>{const G=pick(['AND','OR','NAND','NOR','XOR']),n=G==='XOR'?pick([2,3]):pick([2,3,4]),N=2**n;let c=0;for(let k=0;k<N;k++)c+=LG.gate(G,LG.toBase(k,2).padStart(n,'0').split('').map(Number));
  return{t:`En la tabla de verdad de una puerta <b>${G}</b> de <b>${n}</b> entradas, ¿cuántas filas hay y en cuántas vale 1 la salida?`,f:[{l:'Filas',u:'',a:N,ex:1},{l:'Filas con salida 1',u:'',a:c,ex:1}],s:`2^${n} = ${N} filas · la salida vale 1 en ${c}`}}],
tabla:[
 ()=>{const n=pick([3,4]),{s}=rndF(n),k=ri(0,2**n-1),v=s.ones.includes(k)?1:0;return{t:`Una función de ${n} variables es F = <b>${sig(s)}</b>. ¿Cuántos maxtérminos tiene su segunda forma canónica? ¿Cuánto vale F en la fila ${k}?`,f:[{l:'Maxtérminos',u:'',a:s.zeros.length,ex:1},{l:`F en la fila ${k}`,u:'',a:v,ex:1}],
  s:`Hay 2^${n} = ${2**n} filas; ${s.ones.length} con 1 ⇒ ${s.zeros.length} maxtérminos: ΠM(${s.zeros.join(', ')}). La fila ${k} ${v?'está':'no está'} en la lista ⇒ F = ${v}.`}},
 ()=>{const e=pick(['AB+C',"A'B+C","AB'C+BC'","(A+B)C'",'A⊕B+C',"A'C+AB"]),tt=LG.table(LG.parse(e),['A','B','C']),s=LG.split(tt),idx=s.ones.reduce((a,b)=>a+b,0);
  return{t:`Escribe la tabla de verdad de F = <b>${LG.fmt(LG.parse(e),true)}</b> (A es el bit de más peso). ¿Cuántos mintérminos tiene? ¿Cuánto suman sus números?`,f:[{l:'Número de mintérminos',u:'',a:s.ones.length,ex:1},{l:'Suma de sus números',u:'',a:idx,ex:1}],s:`F = Σm(${s.ones.join(', ')}): ${s.ones.length} mintérminos que suman ${idx}.`}}],
karnaugh:[
 ()=>{const n=pick([3,4,4]),{s}=rndF(n),m=LG.minimize(s.ones,[],n),L=m.reduce((a,c)=>a+LG.cubeLits(c),0);return{t:`Simplifica con Karnaugh F = <b>${sig(s)}</b> (${n} variables). ¿Cuántos términos y cuántos literales tiene la expresión mínima en suma de productos?`,f:[{l:'Términos',u:'',a:m.length,ex:1},{l:'Literales',u:'',a:L,ex:1}],
  s:`F = ${LG.sopText(m,VS.slice(0,n),true)}: ${m.length} términos y ${L} literales.`}},
 ()=>{const n=pick([3,4]),k=pick(n===3?[1,2,4]:[1,2,4,8]);return{t:`En un mapa de Karnaugh de <b>${n}</b> variables, un grupo de <b>${k}</b> casilla${k>1?'s':''}, ¿cuántas variables elimina? ¿Cuántos literales tiene su término?`,f:[{l:'Variables eliminadas',u:'',a:Math.log2(k),ex:1},{l:'Literales del término',u:'',a:n-Math.log2(k),ex:1}],s:`2^${Math.log2(k)} = ${k} casillas eliminan ${Math.log2(k)} variable${k===2?'':'s'}: quedan ${n-Math.log2(k)} literales.`}}],
diseno:[
 ()=>{const n=pick([3,4]),{s}=rndF(n),m=LG.minimize(s.ones,[],n),N=LG.net(m,VS.slice(0,n),'nand'),c=LG.count(N).NAND||0;return{t:`Diseña con solo puertas NAND (en dos niveles, con las negaciones hechas con NAND de entradas unidas) la función F = <b>${sig(s)}</b>. ¿Cuántas puertas NAND hacen falta?`,f:[{l:'Puertas NAND',u:'',a:c,ex:1}],
  s:`F = ${LG.sopText(m,VS.slice(0,n),true)} ⇒ una NAND por cada producto (también los de una sola variable), una por cada variable negada y la NAND final: ${c} puertas.`}},
 ()=>{const k=pick([3,4,5,6]),m=pick([2,3,4]);return{t:`Una función necesita una AND de <b>${k}</b> entradas y una OR de <b>${m}</b> entradas. Si solo hay puertas de dos entradas, ¿cuántas AND y cuántas OR hacen falta?`,f:[{l:'AND de dos entradas',u:'',a:k-1,ex:1},{l:'OR de dos entradas',u:'',a:m-1,ex:1}],s:`Una puerta de k entradas se sustituye por k − 1 de dos entradas: ${k-1} AND y ${m-1} OR.`}}],
bloques:[
 ()=>{const n=pick([2,3,4]),d=pick([4,8,16]);return{t:`¿Cuántas salidas tiene un decodificador de <b>${n}</b> entradas? ¿Cuántas entradas de selección necesita un multiplexor de <b>${d}</b> datos?`,f:[{l:'Salidas del decodificador',u:'',a:2**n,ex:1},{l:'Entradas de selección',u:'',a:Math.log2(d),ex:1}],s:`Decodificador: 2^${n} = ${2**n} salidas · multiplexor: 2^s = ${d} ⇒ s = ${Math.log2(d)}`}},
 ()=>{const a=ri(0,1),b=ri(0,1),c=ri(0,1),t=a+b+c;return{t:`Un sumador completo recibe A = ${a}, B = ${b} y acarreo de entrada Cᵢ = ${c}. ¿Cuánto valen la suma S y el acarreo de salida Cₒ?`,f:[{l:'S',u:'',a:t&1,ex:1},{l:'Cₒ',u:'',a:t>>1,ex:1}],s:`${a} + ${b} + ${c} = ${t} = ${bin(t).padStart(2,'0')}₂ ⇒ S = ${t&1} y Cₒ = ${t>>1}`}}],
calculos:[
 ()=>{const n=ri(256,4095);return{t:`Pasa el número hexadecimal <b>${LG.toBase(n,16)}</b> a decimal.`,f:[{l:'Decimal',u:'',a:n,ex:1}],s:`${LG.toBase(n,16).split('').map((c,i,a)=>`${LG.DIG.indexOf(c)}·16^${a.length-1-i}`).join(' + ')} = ${n}`}},
 ()=>{const n=ri(2,6),N=ri(100,5000),b=bin(N).length;return{t:`¿Cuántas filas tiene la tabla de verdad de una función de <b>${n}</b> variables? ¿Cuántos bits hacen falta para escribir <b>${N}</b> en binario?`,f:[{l:'Filas',u:'',a:2**n,ex:1},{l:'Bits',u:'',a:b,ex:1}],s:`2^${n} = ${2**n} filas · 2^${b-1} = ${2**(b-1)} ≤ ${N} &lt; 2^${b} = ${2**b} ⇒ ${b} bits`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'numeracion',
 evauIntro:'<p>En la PAU de Castilla-La Mancha la electrónica digital (bloque D, peso orientativo 14 sobre 100) puede aparecer como <b>opción a o b</b> de cualquiera de los tres primeros ejercicios. Aquí tienes cuatro variantes con datos aleatorios: conversiones, un diseño a partir de un enunciado, una simplificación con indiferencias y el paso a puertas NAND. Escribes los números, la lista de mintérminos y la <b>función simplificada</b>, que se comprueba con su tabla de verdad.</p>',
 evauTag:'4 variantes',evauHint:'Resuelve el ejercicio como en el examen. ',tolNote:'Los números tienen que ser exactos. '};
};
