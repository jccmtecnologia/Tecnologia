/* ===== Retos y test · configuración y generadores del laboratorio de programación ===== */
LAB.quiz=function(h){
const {pick}=h,ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'editor',n:'1 · Editor',ic:'⌨️'},{k:'flujo',n:'2 · Diagramas',ic:'🔀'},{k:'alg',n:'3 · Algoritmos',ic:'📊'},{k:'depura',n:'4 · Depuración',ic:'🐞'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',editor:'Simulación 1 · Editor y ejecución',flujo:'Simulación 2 · Diagramas de flujo',alg:'Simulación 3 · Algoritmos',depura:'Simulación 4 · Pruebas y depuración',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,editor:3,flujo:3,alg:2,depura:2,calculos:2};
const rng=(a,b,c)=>{const v=[];for(let i=a;c>0?i<b:i>b;i+=c)v.push(i);return v};
const fact=n=>n<2?1:n*fact(n-1);
const mcd=(a,b)=>{let k=0;while(b){[a,b]=[b,a%b];k++}return [a,k]};
const CH={
editor:[
 ()=>{const a=ri(10,60),b=ri(2,9),c=ri(2,5);
  return{t:`¿Cuánto valen <b class="mono">${a} // ${b}</b> y <b class="mono">${a} % ${b} * ${c}</b>?`,
  f:[{l:a+' // '+b,u:'',a:Math.floor(a/b)},{l:a+' % '+b+' * '+c,u:'',a:(a%b)*c}],s:`${a} // ${b} = ${Math.floor(a/b)} · ${a} % ${b} = ${a%b} y por ${c} da ${(a%b)*c}`}},
 ()=>{const a=ri(0,5),b=a+ri(5,25),c=ri(1,4),v=rng(a,b,c);
  return{t:`¿Cuántas vueltas da <b class="mono">for i in range(${a}, ${b}, ${c})</b> y cuánto vale la suma de todos los i?`,
  f:[{l:'Vueltas',u:'',a:v.length},{l:'Suma',u:'',a:v.reduce((s,x)=>s+x,0)}],s:`i = ${v.join(', ')} · ${v.length} vueltas · suma ${v.reduce((s,x)=>s+x,0)}`}},
 ()=>{const k=pick([2,3,5]),L=pick([50,100,500,1000,5000]);let x=1,n=0;while(x<=L){x*=k;n++}
  return{t:`Tras <b class="mono">x = 1</b> y <b class="mono">while x &lt;= ${L}: x = x * ${k}</b>, ¿cuántas vueltas da el bucle y con qué valor termina x?`,
  f:[{l:'Vueltas',u:'',a:n},{l:'x final',u:'',a:x}],s:`x = ${k}^${n} = ${x} es la primera potencia mayor que ${L}: ${n} vueltas`}}],
flujo:[
 ()=>{const n=ri(3,40);return{t:`Recorre el diagrama «Suma de 1 a n» con n = <b>${n}</b>. ¿Qué escribe? ¿Cuántas veces se evalúa la decisión «i &lt;= n»?`,
  f:[{l:'Salida',u:'',a:n*(n+1)/2},{l:'Decisiones',u:'',a:n+1}],s:`s = ${n} · ${n+1} / 2 = ${n*(n+1)/2} · la decisión se evalúa ${n} veces con «sí» y 1 con «no»`}},
 ()=>{const n=ri(2,10);return{t:`Recorre el diagrama «Factorial de n» con n = <b>${n}</b>. ¿Qué escribe? ¿Cuántas vueltas da el bucle?`,
  f:[{l:'Salida',u:'',a:fact(n)},{l:'Vueltas',u:'',a:n-1}],s:`${n}! = ${fact(n)} · el bucle da ${n-1} vueltas (de n = ${n} a n = 2)`}},
 ()=>{const g=ri(2,12),a=g*ri(2,20),b=g*ri(1,15),r=mcd(a,b);return{t:`Recorre el diagrama de Euclides con a = <b>${a}</b> y b = <b>${b}</b>. ¿Qué escribe y cuántas vueltas da?`,
  f:[{l:'MCD',u:'',a:r[0]},{l:'Vueltas',u:'',a:r[1]}],s:`MCD(${a}, ${b}) = ${r[0]} en ${r[1]} división${r[1]===1?'':'es'}`}}],
alg:[
 ()=>{const n=pick([10,50,100,500,1000,4096,10000,1e6]);return{t:`En una lista ordenada de <b>${n.toLocaleString('es-ES')}</b> elementos, ¿cuántas comparaciones hace como máximo una búsqueda lineal y cuántas una binaria?`,
  f:[{l:'Lineal',u:'',a:ALG.maxLineal(n)},{l:'Binaria',u:'',a:ALG.maxBinaria(n)}],s:`lineal: ${n} · binaria: ⌊log₂ ${n}⌋ + 1 = ${ALG.maxBinaria(n)}`}},
 ()=>{const n=ri(4,60);return{t:`¿Cuántas comparaciones y cuántas pasadas hace el método de la burbuja con <b>${n}</b> elementos?`,
  f:[{l:'Comparaciones',u:'',a:ALG.compsOrden(n)},{l:'Pasadas',u:'',a:n-1}],s:`${n} · ${n-1} / 2 = ${ALG.compsOrden(n)} comparaciones en ${n-1} pasadas`}},
 ()=>{const a=[...Array(5)].map(()=>ri(1,30));return{t:`¿Cuántos intercambios hace el método de la burbuja al ordenar <b class="mono">${a.join(', ')}</b>? ¿Cuál es el último número tras la primera pasada?`,
  f:[{l:'Intercambios',u:'',a:ALG.burbuja(a).swaps},{l:'Último tras la 1.ª pasada',u:'',a:ALG.burbuja(a).pasadas[0][4]}],s:`tantos intercambios como pares desordenados: ${ALG.burbuja(a).swaps} · tras la primera pasada el mayor, ${Math.max(...a)}, queda al final`}}],
depura:[
 ()=>{const n=ri(4,30);return{t:`La función de suma con el error <b class="mono">range(1, n)</b> recibe n = <b>${n}</b>. ¿Qué devuelve? ¿Qué debería devolver?`,
  f:[{l:'Devuelve',u:'',a:(n-1)*n/2},{l:'Debería',u:'',a:n*(n+1)/2}],s:`range(1, ${n}) suma de 1 a ${n-1} = ${(n-1)*n/2}; con range(1, ${n} + 1) sería ${n*(n+1)/2}`}},
 ()=>{const n=ri(10,60),k=ri(2,7);let i=0,v=0;while(i<n){i+=k;v++}return{t:`Con <b class="mono">i = 0</b> y <b class="mono">while i &lt; ${n}: i = i + ${k}</b>, ¿cuántas vueltas da y con qué valor termina i?`,
  f:[{l:'Vueltas',u:'',a:v},{l:'i final',u:'',a:i}],s:`i = ${k}, ${2*k} … hasta ${i} ≥ ${n}: ${v} vueltas`}},
 ()=>{const a=ri(11,99),b=ri(2,9);return{t:`Un programa calcula la media con <b class="mono">${a} // ${b}</b> en lugar de <b class="mono">${a} / ${b}</b>. ¿Qué obtiene y qué debería obtener?`,
  f:[{l:'Obtiene',u:'',a:Math.floor(a/b)},{l:'Debería',u:'',a:a/b}],s:`${a} // ${b} = ${Math.floor(a/b)} (división entera) · ${a} / ${b} = ${(a/b).toFixed(4).replace('.',',')}: es un error lógico`}}],
calculos:[
 ()=>{const a=ri(0,10),c=pick([2,3,4,5]),b=a+ri(8,40),v=rng(a,b,c);return{t:`¿Cuántos valores da <b class="mono">range(${a}, ${b}, ${c})</b> y cuál es el último?`,
  f:[{l:'Valores',u:'',a:v.length},{l:'Último',u:'',a:v[v.length-1]}],s:`${v.join(', ')}`}},
 ()=>{const e=pick([['A and B',1],['A or B',3],['A and not B',1],['not A or B',3],['A != B',2],['not (A and B)',3]]);return{t:`¿En cuántas de las cuatro filas de la tabla de verdad es True <b class="mono">${e[0]}</b>? ¿Y en cuántas es False?`,
  f:[{l:'True',u:'',a:e[1]},{l:'False',u:'',a:4-e[1]}],s:`${e[0]}: ${e[1]} filas True y ${4-e[1]} False`}},
 ()=>{const a=ri(20,999),b=ri(2,40);return{t:`Calcula <b class="mono">${a} // ${b}</b> y <b class="mono">${a} % ${b}</b>, y comprueba que ${b} · cociente + resto = ${a}.`,
  f:[{l:'Cociente',u:'',a:Math.floor(a/b)},{l:'Resto',u:'',a:a%b}],s:`${a} = ${b} · ${Math.floor(a/b)} + ${a%b}`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'editor',tolNote:'Se admite un 1 % de error. '};
};
