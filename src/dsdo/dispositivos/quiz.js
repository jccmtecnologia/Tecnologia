/* ===== Retos y test · configuración y generadores del laboratorio de dispositivos ===== */
LAB.quiz=function(h){
const {pick}=h,ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'arq',n:'1 · Arquitectura',ic:'🧠'},{k:'datos',n:'2 · Datos',ic:'💾'},{k:'montaje',n:'3 · Montaje y averías',ic:'🔧'},{k:'so',n:'4 · Sistemas operativos',ic:'🐧'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',arq:'Simulación 1 · Arquitectura y rendimiento',datos:'Simulación 2 · Datos y almacenamiento',montaje:'Simulación 3 · Montaje y averías',so:'Simulación 4 · Sistemas operativos',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,arq:3,datos:3,montaje:2,so:2,calculos:2};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const CH={
arq:[
 ()=>{const g=pick([2.4,3,3.2,3.6,4,4.5,5]),n=pick([2,4,6,8,12,16]),i=ri(2,6);
  return{t:`Un procesador de <b>${nf(g,1)} GHz</b> tiene <b>${n}</b> núcleos y completa <b>${i}</b> instrucciones por ciclo. Calcula su rendimiento teórico (GIPS) y el de un solo núcleo.`,
  f:[{l:'Rendimiento total',u:'GIPS',a:DEV.gips(g,n,i)},{l:'Un núcleo',u:'GIPS',a:DEV.gips(g,1,i)}],s:`${nf(g,1)} · ${n} · ${i} = ${nf(DEV.gips(g,n,i),2)} GIPS · un núcleo: ${nf(g,1)} · ${i} = ${nf(g*i,2)} GIPS`}},
 ()=>{const g=pick([1.6,2,2.5,3.2,4,5]);
  return{t:`¿Cuántos ciclos por segundo da un reloj de <b>${nf(g,1)} GHz</b> (en miles de millones) y cuánto dura cada ciclo (ns)?`,
  f:[{l:'Ciclos por segundo',u:'· 10⁹',a:g},{l:'Duración de un ciclo',u:'ns',a:1/g}],s:`${nf(g,1)} GHz = ${nf(g,1)} · 10⁹ ciclos/s · t = 1 / f = ${nf(1/g,4)} ns`}},
 ()=>{const m=pick([2400,2666,3200,3600,4800,5600,6000,6400]),c=pick([1,2]);
  return{t:`Calcula el ancho de banda de una memoria de <b>${m} MT/s</b> con <b>${c}</b> canal${c>1?'es':''} (GB/s) y el tiempo mínimo para leer 8 GB (s).`,
  f:[{l:'Ancho de banda',u:'GB/s',a:DEV.ramBW(m,c)},{l:'Tiempo',u:'s',a:8/DEV.ramBW(m,c)}],s:`${m} · 10⁶ · 8 · ${c} = ${nf(DEV.ramBW(m,c),2)} GB/s · t = 8 / ${nf(DEV.ramBW(m,c),2)} = ${nf(8/DEV.ramBW(m,c),4)} s`}}],
datos:[
 ()=>{const n=ri(20,4000),b=DEV.base(n);
  return{t:`¿Cuántos bits necesita el número <b>${n}</b> y cuál es el mayor número que se puede guardar con esos bits?`,
  f:[{l:'Bits',u:'',a:b.bits},{l:'Mayor número',u:'',a:2**b.bits-1}],s:`${n} = ${b.bin}₂ (${b.bits} bits) · mayor = 2^${b.bits} − 1 = ${2**b.bits-1}`}},
 ()=>{const r=pick([[1280,720],[1920,1080],[3840,2160],[4000,3000],[8000,6000]]),b=pick([8,16,24,32]),B=DEV.imagen(r[0],r[1],b);
  return{t:`¿Cuánto ocupa sin comprimir una imagen de <b>${r[0]} × ${r[1]}</b> píxeles con <b>${b}</b> bits por píxel? Da el resultado en MB y en MiB.`,
  f:[{l:'Tamaño',u:'MB',a:B/1e6},{l:'Tamaño',u:'MiB',a:B/2**20}],s:`${r[0]} · ${r[1]} · ${b} / 8 = ${nf(B,0)} B = ${nf(B/1e6,3)} MB = ${nf(B/2**20,3)} MiB`}},
 ()=>{const cap=pick([32,64,128,256]),rsv=ri(0,8),mb=pick([3,5,8,12,25]),n=DEV.caben(cap,rsv,mb*1e6);
  return{t:`En una memoria de <b>${cap} GB</b> el sistema reserva <b>${rsv} GB</b>. ¿Cuántos archivos de <b>${mb} MB</b> caben? ¿Cuántos GiB muestra el sistema para la capacidad total?`,
  f:[{l:'Archivos',u:'',a:n},{l:'Capacidad mostrada',u:'GiB',a:DEV.gib(cap)}],s:`(${cap} − ${rsv}) · 10⁹ / ${mb} · 10⁶ = ${nf((cap-rsv)*1e3/mb,2)} ⇒ ${n} · ${cap} · 10⁹ / 2³⁰ = ${nf(DEV.gib(cap),3)} GiB`}}],
montaje:[
 ()=>{const c=pick([65,105,125,170]),g=pick([0,115,160,220,320]),o=60,p=c+g+o;
  return{t:`Un equipo lleva un procesador de <b>${c} W</b>, una gráfica de <b>${g} W</b> y el resto consume <b>${o} W</b>. Calcula el consumo y la potencia con un margen del 30 %.`,
  f:[{l:'Consumo',u:'W',a:p},{l:'Con margen',u:'W',a:p*1.3}],s:`${c} + ${g} + ${o} = ${p} W · ${p} · 1,3 = ${nf(p*1.3,1)} W`}},
 ()=>{const c=pick([65,105,125]),g=pick([0,160,220,320]),x=DEV.potencia(c,g);
  return{t:`Procesador de <b>${c} W</b> y gráfica de <b>${g} W</b> (más ${DEV.OTROS} W del resto). Con un margen del 30 %, ¿qué fuente comercial eliges (350, 450, 550, 650, 750, 850, 1000 W)?`,
  f:[{l:'Fuente',u:'W',a:x.recomendada}],s:`(${c} + ${g} + ${DEV.OTROS}) · 1,3 = ${nf(x.margen,1)} W ⇒ ${x.recomendada} W`}},
 ()=>{const k=pick(Object.keys(DEV.IF)),gb=pick([5,10,25,50,100]),s=DEV.copia(gb*1e9,k);
  return{t:`¿Cuánto se tarda en copiar <b>${gb} GB</b> por <b>${DEV.IF[k][0]}</b>, con unos <b>${DEV.IF[k][2]} MB/s</b> reales? Da el resultado en segundos y en minutos.`,
  f:[{l:'Tiempo',u:'s',a:s},{l:'Tiempo',u:'min',a:s/60}],s:`t = ${gb} · 10⁹ / ${DEV.IF[k][2]} · 10⁶ = ${nf(s,2)} s = ${nf(s/60,3)} min`}}],
so:[
 ()=>{const o=[ri(4,7),ri(0,7),ri(0,7)].join(''),s=DEV.sim(o);
  return{t:`Escribe en octal, cifra a cifra, los permisos <b class="mono">${s}</b>.`,
  f:[{l:'Propietario',u:'',a:+o[0]},{l:'Grupo',u:'',a:+o[1]},{l:'Otros',u:'',a:+o[2]}],s:`${s.match(/.{3}/g).join(' · ')} ⇒ ${o}`}},
 ()=>{const gb=pick([32,64,128,256,512,1000,2000]);
  return{t:`Un disco se anuncia con <b>${gb} GB</b>. ¿Cuántos GiB muestra el sistema operativo? ¿Y cuántos MiB?`,
  f:[{l:'Capacidad mostrada',u:'GiB',a:DEV.gib(gb)},{l:'Capacidad',u:'MiB',a:gb*1e9/2**20}],s:`${gb} · 10⁹ / 2³⁰ = ${nf(DEV.gib(gb),3)} GiB · ${gb} · 10⁹ / 2²⁰ = ${nf(gb*1e9/2**20,1)} MiB`}},
 ()=>{const r=pick([2,4,6,8,16]),need=pick(Object.keys(DEV.SO)),s=DEV.SO[need];
  return{t:`<b>${s.n}</b> pide como mínimo ${s.ram} GB de RAM y ${s.disco} GB de disco. Un equipo tiene <b>${r} GB</b> de RAM. ¿Cuántos GB de RAM le faltan (0 si cumple)? ¿Cuántos GB mínimos de disco debe dejar libres?`,
  f:[{l:'RAM que falta',u:'GB',a:Math.max(0,s.ram-r)},{l:'Disco mínimo',u:'GB',a:s.disco}],s:`falta = máx(0, ${s.ram} − ${r}) = ${Math.max(0,s.ram-r)} GB · disco: ${s.disco} GB`}}],
calculos:[
 ()=>{const m=pick([3000,4000,4500,5000,6000]),v=pick([3.7,3.85,3.87]),w=pick([0.8,1,1.5,2,3]);
  return{t:`Una batería de <b>${m} mAh</b> y <b>${nf(v,2)} V</b> alimenta un dispositivo de <b>${nf(w,1)} W</b> de consumo medio. Calcula la energía (Wh) y la autonomía (h).`,
  f:[{l:'Energía',u:'Wh',a:DEV.wh(m,v)},{l:'Autonomía',u:'h',a:DEV.autonomia(m,v,w)}],s:`${m} · ${nf(v,2)} / 1000 = ${nf(DEV.wh(m,v),3)} Wh · ${nf(DEV.wh(m,v),3)} / ${nf(w,1)} = ${nf(DEV.autonomia(m,v,w),3)} h`}},
 ()=>{const n=ri(16,4095),hx=n.toString(16).toUpperCase();
  return{t:`Pasa a decimal el número hexadecimal <b class="mono">${hx}</b> y di cuántas cifras binarias tiene.`,
  f:[{l:'Decimal',u:'',a:n},{l:'Cifras binarias',u:'',a:DEV.bits(n)}],s:`${hx}₁₆ = ${n} = ${n.toString(2)}₂ (${DEV.bits(n)} cifras)`}},
 ()=>{const b=pick([8,16,24,32]);
  return{t:`¿Cuántos colores distintos se pueden representar con <b>${b}</b> bits por píxel? ¿Cuántos bytes ocupa cada píxel?`,
  f:[{l:'Colores',u:'',a:2**b},{l:'Bytes por píxel',u:'B',a:b/8}],s:`2^${b} = ${nf(2**b,0)} colores · ${b} / 8 = ${b/8} B`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'arq',tolNote:'Se admite un 1 % de error. '};
};
