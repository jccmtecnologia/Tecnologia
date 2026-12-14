/* ===== Retos y test · configuración y generadores del laboratorio de programación ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'tipos',n:'1 · Tipos y expresiones',ic:'🔤'},{k:'traza',n:'2 · Traza',ic:'👣'},{k:'depura',n:'3 · Depuración',ic:'🐞'},{k:'iot',n:'4 · IoT y protocolos',ic:'📡'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',tipos:'Simulación 1 · Variables, tipos y expresiones',traza:'Simulación 2 · Traza paso a paso',depura:'Simulación 3 · Pruebas, depuración y funciones',iot:'Simulación 4 · IoT y protocolos',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,tipos:3,traza:3,depura:3,iot:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const run=s=>PROG.run(s);
const CH={
tipos:[
 ()=>{const a=pick([17,23,38,47,59,71]),b=pick([3,4,5,6,7,9]);
  return{t:`En un programa, <code>a = ${a}</code> y <code>b = ${b}</code>. Calcula <code>a // b</code> y <code>a % b</code>.`,
  f:[{l:'a // b',u:'',a:Math.floor(a/b)},{l:'a % b',u:'',a:a%b}],s:`${a} = ${Math.floor(a/b)}·${b} + ${a%b} ⇒ a // b = ${Math.floor(a/b)} y a % b = ${a%b}`}},
 ()=>{const a=pick([2,3,4,5]),b=pick([2,3,4]),c=pick([2,3,5,6]),d=pick([2,3,4]),r=run(`r = ${a} + ${b} * ${c} ** 2 - ${d}`).vars.r[1];
  return{t:`Evalúa la expresión <code>${a} + ${b} * ${c} ** 2 - ${d}</code> respetando la precedencia de operadores.`,
  f:[{l:'Resultado',u:'',a:r}],s:`Primero ${c} ** 2 = ${c*c}; después ${b} · ${c*c} = ${b*c*c}; por último ${a} + ${b*c*c} − ${d} = ${r}`}},
 ()=>{const n=pick([37,90,115,181,200,233]);
  return{t:`Convierte el número decimal <b>${n}</b> a binario y calcula cuántos bits tiene su representación. Indica el número de unos de la representación binaria y el número de bits.`,
  f:[{l:'Unos en binario',u:'',a:n.toString(2).split('1').length-1},{l:'Número de bits',u:'',a:n.toString(2).length}],s:`${n} = ${n.toString(2)} (binario) ⇒ ${n.toString(2).length} bits y ${n.toString(2).split('1').length-1} unos`}}],
traza:[
 ()=>{const n=pick([4,5,6,7,8]),r=run(`n = ${n}\ns = 0\nfor i in range(1, n + 1):\n    s = s + i * i`).vars.s[1];
  return{t:`Programa: <code>n = ${n}; s = 0; for i in range(1, n + 1): s = s + i * i</code>. ¿Cuánto vale <code>s</code> al terminar?`,
  f:[{l:'s final',u:'',a:r}],s:`Suma de los cuadrados de 1 a ${n} = ${r}`}},
 ()=>{const a0=pick([40,64,100,150,200]),lim=pick([5,10]),p=`a = ${a0}\nk = 0\nwhile a > ${lim}:\n    a = a // 2\n    k += 1`,r=run(p).vars;
  return{t:`Programa: <code>a = ${a0}; k = 0; while a > ${lim}: a = a // 2; k += 1</code>. ¿Cuántas vueltas da el bucle y cuánto vale <code>a</code> al final?`,
  f:[{l:'Vueltas (k)',u:'',a:r.k[1]},{l:'a final',u:'',a:r.a[1]}],s:`Se divide entre 2 (división entera) mientras a > ${lim}: ${r.k[1]} vueltas y a = ${r.a[1]}`}},
 ()=>{const n=pick([5,6,8,9,10]),r=run(`n = ${n}\nc = 0\nfor i in range(1, n + 1):\n    if i % 3 == 0:\n        c += 1`).vars.c[1];
  return{t:`Programa: <code>n = ${n}; c = 0; for i in range(1, n + 1): if i % 3 == 0: c += 1</code>. ¿Cuánto vale <code>c</code> al terminar?`,
  f:[{l:'c final',u:'',a:r}],s:`Cuenta los múltiplos de 3 entre 1 y ${n}: ${r}`}}],
depura:[
 ()=>{const n=pick([3,4,5,6,8,10]),ok=n*(n+1)/2,mal=(n-1)*n/2;
  return{t:`La función <code>suma(n)</code> usa <code>for i in range(1, n)</code> para sumar de 1 a n. ¿Qué devuelve <code>suma(${n})</code> y cuál es el valor correcto?`,
  f:[{l:'Devuelve',u:'',a:mal},{l:'Valor correcto',u:'',a:ok}],s:`range(1, ${n}) no incluye ${n}: suma ${mal}. El valor correcto es ${n}·${n+1}/2 = ${ok}; se corrige con range(1, n + 1)`}},
 ()=>{const x=pick([2,3,5,7]),y=pick([4,6,9]),r=run(`def f(x):\n    return 2 * x + 1\nr = f(f(${x})) + ${y}`).vars.r[1];
  return{t:`Dada <code>def f(x): return 2 * x + 1</code>, calcula <code>f(f(${x})) + ${y}</code>.`,
  f:[{l:'Resultado',u:'',a:r}],s:`f(${x}) = ${2*x+1}; f(${2*x+1}) = ${2*(2*x+1)+1}; más ${y} = ${r}`}},
 ()=>{const n=pick([4,6,8]),k=pick([1,2,3,4]),tot=n,pas=n-k;
  return{t:`Una función supera ${pas} de ${tot} casos de prueba. Calcula el porcentaje de pruebas superadas y el número de pruebas que fallan.`,
  f:[{l:'Superadas',u:'%',a:pas/tot*100},{l:'Fallan',u:'',a:k}],s:`${pas}/${tot} = ${nf(pas/tot*100,1)} % superadas y ${k} fallan`}}],
iot:[
 ()=>{const bd=pick([4800,9600,19200,115200]),d=pick([7,8]),x=pick([1,2]),by=pick([50,100,500]),u=PROG.uart({baud:bd,datos:d,paridad:0,parada:x,bytes:by});
  return{t:`Una línea serie a <b>${nf(bd,0)} baudios</b> usa ${d} bits de datos, sin paridad y ${x} bit(s) de parada. Calcula los bits por trama y el tiempo (s) para enviar <b>${by}</b> bytes.`,
  f:[{l:'Bits por trama',u:'',a:u.bits},{l:'Tiempo total',u:'s',a:u.total}],s:`bits = 1 + ${d} + ${x} = ${u.bits} · t = ${by}·${u.bits}/${nf(bd,0)} = ${nf(u.total,4)} s`}},
 ()=>{const p=pick([8,12,16,24]),c=pick([40,52,60]),T=pick([10,30,60,120]),di=pick([7,30]),v=PROG.volumen({payload:p,cab:c,periodo:T,dias:di});
  return{t:`Un sensor envía un mensaje de <b>${p} B</b> de carga con <b>${c} B</b> de cabeceras cada <b>${T} s</b>. Calcula los mensajes al día y los bytes enviados en ${di} días.`,
  f:[{l:'Mensajes al día',u:'',a:v.msg},{l:'Bytes en el periodo',u:'B',a:v.bTot}],s:`mensajes = 86 400/${T} = ${v.msg} · bytes = ${v.msg}·${p + c}·${di} = ${nf(v.bTot,0)} B`}},
 ()=>{const b=pick([8,10,12,16]),vr=pick([3.3,5]),res=vr/2**b;
  return{t:`Un conversor analógico-digital de <b>${b} bits</b> tiene una referencia de <b>${nf(vr,1)} V</b>. Calcula su número de niveles y su resolución (mV).`,
  f:[{l:'Niveles',u:'',a:2**b},{l:'Resolución',u:'mV',a:res*1000}],s:`niveles = 2^${b} = ${2**b} · resolución = ${nf(vr,1)}/${2**b} = ${nf(res*1000,4)} mV`}}],
calculos:[
 ()=>{const n=pick([13,45,100,181,255]),h2=n.toString(16).toUpperCase();
  return{t:`Convierte <b>${n}</b> de decimal a hexadecimal. Indica el valor en decimal de cada dígito hexadecimal (el de mayor peso y el de menor peso).`,
  f:[{l:'Dígito de mayor peso',u:'',a:Math.floor(n/16)},{l:'Dígito de menor peso',u:'',a:n%16}],s:`${n} = ${Math.floor(n/16)}·16 + ${n%16} ⇒ hexadecimal ${h2}`}},
 ()=>{const bd=pick([9600,19200,38400]),by=pick([20,64,256]),x=pick([1,2]),bits=1+8+x;
  return{t:`A <b>${nf(bd,0)} baudios</b> con 8 bits de datos y ${x} bit(s) extra de paridad y parada, ¿cuánto tarda (ms) un byte y cuántos segundos hacen falta para ${by} bytes?`,
  f:[{l:'Tiempo por byte',u:'ms',a:bits/bd*1000},{l:'Tiempo total',u:'s',a:by*bits/bd}],s:`bits = 1 + 8 + ${x} = ${bits} · t = ${bits}/${nf(bd,0)} = ${nf(bits/bd*1000,3)} ms · total = ${nf(by*bits/bd,3)} s`}},
 ()=>{const b=pick([8,10,12]),vr=pick([3.3,5]),x=pick([0.5,1,1.65,2.5]),res=vr/2**b,cod=Math.floor(x/res);
  return{t:`Un conversor de <b>${b} bits</b> con referencia de <b>${nf(vr,1)} V</b> mide <b>${nf(x,2)} V</b>. ¿Qué código entero devuelve?`,
  f:[{l:'Código',u:'',a:cod}],s:`resolución = ${nf(vr,1)}/${2**b} = ${nf(res,6)} V · código = ⌊${nf(x,2)}/${nf(res,6)}⌋ = ${cod}`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'tipos',tolNote:'Se admite un 1 % de error. '};
};
