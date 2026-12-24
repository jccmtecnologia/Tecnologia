/* ===== Retos y test · configuración y generadores del laboratorio de electricidad ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'circuito',n:'1 · Circuito',ic:'💡'},{k:'ohm',n:'2 · Ohm y consumo',ic:'📏'},{k:'montajes',n:'3 · Serie y paralelo',ic:'🔀'},{k:'control',n:'4 · Interruptores',ic:'🎚️'},{k:'electronica',n:'5 · LED y transistor',ic:'🌙'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',circuito:'Simulación 1 · El circuito',ohm:'Simulación 2 · Ley de Ohm y consumo',montajes:'Simulación 3 · Serie, paralelo y mixto',control:'Simulación 4 · Interruptores, conmutadores e inversor',electronica:'Simulación 5 · LED y luz nocturna',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,circuito:3,ohm:3,montajes:3,control:3,electronica:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const N1='<span class="niv n1">1.º</span> ',N3='<span class="niv n3">3.º</span> ',sube=ELD.sube;
const CH={
circuito:[
 ()=>{const n=pick([1,2,3,4]),R=pick([15,20,30,50]),V=1.5*n;
  return{t:N1+`Una lámpara de <b>${R} Ω</b> se conecta a <b>${n}</b> ${n===1?'pila':'pilas en fila'} de <b>1,5 V</b>. ¿Qué tensión hay? ¿Qué intensidad pasa, en miliamperios?`,
  f:[{l:'Tensión',u:'V',a:V},{l:'Intensidad',u:'mA',a:V/R*1000}],s:`${n} · 1,5 = ${nf(V)} V · ${nf(V)}/${R} = ${nf(V/R*1000)} mA`}},
 ()=>{const n=pick([3,4,5,6]),V=1.5*(n-2);
  return{t:N1+`En un portapilas hay <b>${n} pilas</b> de <b>1,5 V</b> en fila, pero <b>una</b> está al revés. ¿Qué tensión da el conjunto? ¿Cuánta se pierde respecto a ponerlas bien?`,
  f:[{l:'Tensión',u:'V',a:V},{l:'Se pierde',u:'V',a:3}],s:`${n-1} · 1,5 − 1,5 = ${nf(V)} V · la pila invertida no suma y además resta: 3 V menos`}},
 ()=>{const V=pick([3,4.5,6]),L=pick([15,20,30]),m=pick([5,15,25]);
  return{t:N1+`Una mina de lápiz de <b>${m} Ω</b> se pone en serie con una lámpara de <b>${L} Ω</b> y una pila de <b>${nf(V)} V</b>. ¿Qué resistencia hay en total? ¿Qué intensidad pasa, en miliamperios?`,
  f:[{l:'Resistencia',u:'Ω',a:L+m,ex:1},{l:'Intensidad',u:'mA',a:V/(L+m)*1000}],s:`${L} + ${m} = ${L+m} Ω · ${nf(V)}/${L+m} = ${nf(V/(L+m)*1000)} mA`}}],
ohm:[
 ()=>{const V=pick([4.5,6,9,12]),R=pick([20,30,50,60,100]);
  return{t:N1+`Una resistencia de <b>${R} Ω</b> se conecta a <b>${nf(V)} V</b>. ¿Qué intensidad pasa, en miliamperios? ¿Y si la tensión se reduce a la mitad?`,
  f:[{l:'Intensidad',u:'mA',a:V/R*1000},{l:'Con la mitad',u:'mA',a:V/R*500}],s:`${nf(V)}/${R} = ${nf(V/R*1000)} mA · la mitad: ${nf(V/R*500)} mA`}},
 ()=>{const w=pick([[60,5],[100,4],[1500,2],[2000,.5],[9,6]]),d=pick([10,30]),p=pick([.15,.2,.25]),E=w[0]*w[1]*d/1000;
  return{t:N3+`Un aparato de <b>${nf(w[0])} W</b> funciona <b>${nf(w[1])} h</b> al día durante <b>${d} días</b>. La energía cuesta <b>${nf(p)} €/kWh</b>. ¿Cuántos kWh gasta? ¿Cuánto cuesta?`,
  f:[{l:'Energía',u:'kWh',a:E},{l:'Coste',u:'€',a:E*p,tol:.006}],s:`${nf(w[0])} · ${nf(w[1])} · ${d}/1000 = ${nf(E,3)} kWh · ${nf(E,3)} · ${nf(p)} = ${nf(E*p,3)} €`}},
 ()=>{const a=pick([[1500,'un calefactor'],[2000,'un secador'],[2200,'un hervidor']]),b=pick([[65,'un portátil'],[100,'un televisor'],[200,'una consola']]),P=a[0]+b[0];
  return{t:N3+`En una regleta de <b>3500 W</b>, a <b>230 V</b>, hay ${a[1]} de <b>${nf(a[0])} W</b> y ${b[1]} de <b>${nf(b[0])} W</b>. ¿Qué intensidad total pasa? ¿Cuántos vatios quedan libres?`,
  f:[{l:'Intensidad',u:'A',a:P/230},{l:'Quedan',u:'W',a:3500-P,ex:1}],s:`${nf(P)}/230 = ${nf(P/230)} A · 3500 − ${nf(P)} = ${nf(3500-P)} W`}}],
montajes:[
 ()=>{const R=[pick([10,20,30]),pick([20,30,40]),pick([10,50,60])],V=pick([6,9,12]),s=R[0]+R[1]+R[2];
  return{t:N1+`Tres lámparas de <b>${R[0]} Ω</b>, <b>${R[1]} Ω</b> y <b>${R[2]} Ω</b> están <b>en serie</b> con una pila de <b>${V} V</b>. ¿Qué intensidad pasa, en miliamperios? ¿Qué tensión recibe la primera?`,
  f:[{l:'Intensidad',u:'mA',a:V/s*1000},{l:'Tensión',u:'V',a:V/s*R[0]}],s:`${V}/${s} = ${nf(V/s*1000)} mA · ${R[0]} · ${nf(V/s,4)} = ${nf(V/s*R[0])} V`}},
 ()=>{const [a,b]=pick([[20,30],[30,60],[40,60],[20,80],[30,30]]),V=pick([6,9,12]);
  return{t:N1+`Dos lámparas de <b>${a} Ω</b> y <b>${b} Ω</b> están <b>en paralelo</b> con una pila de <b>${V} V</b>. ¿Qué intensidad pasa por la primera? ¿Y en total? En miliamperios.`,
  f:[{l:'La primera',u:'mA',a:V/a*1000},{l:'Total',u:'mA',a:(V/a+V/b)*1000}],s:`${V}/${a} = ${nf(V/a*1000)} mA · ${V}/${b} = ${nf(V/b*1000)} mA · suman ${nf((V/a+V/b)*1000)} mA`}},
 ()=>{const a=pick([10,20,30]),[b,c]=pick([[20,30],[30,60],[40,60],[20,20]]),V=pick([6,9,12]),p=b*c/(b+c),q=a+p;
  return{t:N3+`Una resistencia de <b>${a} Ω</b> está en serie con otras dos, de <b>${b} Ω</b> y <b>${c} Ω</b>, que están en paralelo entre sí. La pila es de <b>${V} V</b>. ¿Cuál es la resistencia equivalente? ¿Qué intensidad da la pila, en miliamperios?`,
  f:[{l:'Equivalente',u:'Ω',a:q},{l:'Intensidad',u:'mA',a:V/q*1000}],s:`${b}·${c}/${b+c} = ${nf(p)} Ω · ${a} + ${nf(p)} = ${nf(q)} Ω · ${V}/${nf(q)} = ${nf(V/q*1000)} mA`}}],
control:[
 ()=>{const n=pick([2,3,4]),s=pick([0,1]),t=2**n;
  return{t:N1+`Un timbre tiene <b>${n} pulsadores</b> conectados <b>${s?'en serie':'en paralelo'}</b>. ¿Cuántas combinaciones distintas hay de pulsadores apretados o sueltos? ¿En cuántas suena?`,
  f:[{l:'Combinaciones',u:'',a:t,ex:1},{l:'Suena en',u:'',a:s?1:t-1,ex:1}],s:s?`2<sup>${n}</sup> = ${t} · en serie, solo con todos apretados: 1`:`2<sup>${n}</sup> = ${t} · en paralelo, siempre que haya alguno: ${t} − 1 = ${t-1}`}},
 ()=>{const n=pick([3,4,5,6]);
  return{t:N3+`Se quiere mandar una lámpara desde <b>${n} sitios</b>. ¿Cuántos conmutadores hacen falta? ¿Y cuántos cruzamientos?`,
  f:[{l:'Conmutadores',u:'',a:2,ex:1},{l:'Cruzamientos',u:'',a:n-2,ex:1}],s:`siempre 2 conmutadores en los extremos · ${n} − 2 = ${n-2} cruzamientos en medio`}},
 ()=>{const a=pick([0,1]),b=pick([0,1]),n=pick([3,4,5,6,7]),on=a===b,f=n%2?!on:on;
  return{t:N3+`Una escalera tiene dos conmutadores, <b>A = ${a}</b> y <b>B = ${b}</b>. La luz luce si están iguales. ¿Está encendida ahora? Después, distintas personas los mueven <b>${n} veces</b> en total, de uno en uno. ¿Y al final? (1, encendida; 0, apagada)`,
  f:[{l:'Ahora',u:'',a:on?1:0,ex:1},{l:'Al final',u:'',a:f?1:0,ex:1}],s:`${on?'iguales: 1':'distintos: 0'} · cada movimiento cambia la luz; ${n} es ${n%2?'impar: queda al contrario':'par: queda como estaba'}`}}],
electronica:[
 ()=>{const V=pick([4.5,6,9,12]),[n,f]=pick([['rojo',1.8],['verde',2.1],['azul',3]]),i=pick([8,10,15]),R=(V-f)/i*1000,e=sube(R);
  return{t:N3+`Un LED <b>${n}</b> de <b>${nf(f)} V</b> se conecta a <b>${nf(V)} V</b> y se quieren <b>${i} mA</b>. ¿Qué resistencia hace falta? ¿Cuál es el valor E12 superior?`,
  f:[{l:'Calculada',u:'Ω',a:R},{l:'E12',u:'Ω',a:e,ex:1}],s:`(${nf(V)} − ${nf(f)})/${nf(i/1000,3)} = ${nf(R)} Ω → ${nf(e,0)} Ω`}},
 ()=>{const V=pick([5,6,9]),[n,f]=pick([['rojo',1.8],['amarillo',2],['blanco',3]]),R=pick([220,330,470,680]),i=(V-f)/R;
  return{t:N3+`Un LED <b>${n}</b> de <b>${nf(f)} V</b> lleva una resistencia de <b>${R} Ω</b> y una fuente de <b>${V} V</b>. ¿Qué tensión hay en la resistencia? ¿Qué intensidad pasa, en miliamperios?`,
  f:[{l:'Tensión',u:'V',a:V-f},{l:'Intensidad',u:'mA',a:i*1000}],s:`${V} − ${nf(f)} = ${nf(V-f)} V · ${nf(V-f)}/${R} = ${nf(i*1000)} mA`}},
 ()=>{const R=pick([10,22,33,47]),l=pick([1,2,5,20,50]),v=6*l/(R+l);
  return{t:N3+`En la luz nocturna, a <b>6 V</b>, la resistencia de arriba es de <b>${R} kΩ</b> y la LDR vale <b>${l} kΩ</b>. Sin contar el transistor, ¿qué tensión hay en la base? ¿Conduce el transistor? (1, sí; 0, no; necesita 0,7 V)`,
  f:[{l:'Tensión',u:'V',a:v},{l:'¿Conduce?',u:'',a:v>=.7?1:0,ex:1}],s:`6 · ${l}/(${R} + ${l}) = ${nf(v)} V, ${v>=.7?'que llega a 0,7 V: conduce':'menos de 0,7 V: no conduce'}`}}],
calculos:[
 ()=>{const R=pick([20,30,45,60]),I=pick([100,150,200,300]);
  return{t:N1+`Por una lámpara de <b>${R} Ω</b> pasan <b>${I} mA</b>. ¿Cuántos amperios son? ¿Qué tensión tiene la pila?`,
  f:[{l:'Intensidad',u:'A',a:I/1000},{l:'Tensión',u:'V',a:R*I/1000}],s:`${I}/1000 = ${nf(I/1000,3)} A · ${R} · ${nf(I/1000,3)} = ${nf(R*I/1000)} V`}},
 ()=>{const R=pick(ELD.E12.filter(r=>r>=100&&r<=1e5)),[a,b,m]=ELD.bandas(R),C=k=>ELD.COL[k][0];
  return{t:N3+`Una resistencia tiene las bandas <b>${C(a)}</b>, <b>${C(b)}</b>, <b>${C(m)}</b> y <b>dorada</b> (±5 %). ¿Cuál es su valor? ¿Cuál es el mínimo permitido?`,
  f:[{l:'Valor',u:'Ω',a:R},{l:'Mínimo',u:'Ω',a:R*.95,tol:R*.002}],s:`${a}${b}·10<sup>${m}</sup> = ${nf(R,0)} Ω · ·0,95 = ${nf(R*.95)} Ω`}},
 ()=>{const V=pick([4.5,6,9,12]),I=pick([200,250,400,500]);
  return{t:N3+`Un motor recibe <b>${nf(V)} V</b> y pide <b>${I} mA</b>. ¿Qué potencia tiene? ¿Cuánta energía gasta en 5 horas, en vatios hora?`,
  f:[{l:'Potencia',u:'W',a:V*I/1000},{l:'Energía',u:'Wh',a:V*I/200}],s:`${nf(V)} · ${nf(I/1000,3)} = ${nf(V*I/1000,3)} W · ${nf(V*I/1000,3)} · 5 = ${nf(V*I/200,3)} Wh`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'circuito',tolNote:'Se admite un 1 % de error. '};
};
