/* ===== Retos y test · configuración y generadores del laboratorio de estructuras y mecanismos ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'esfuerzos',n:'1 · Esfuerzos',ic:'📦'},{k:'estabilidad',n:'2 · Torres',ic:'🔺'},{k:'palancas',n:'3 · Palancas',ic:'⚖️'},{k:'giro',n:'4 · Giro',ic:'⚙️'},{k:'movimiento',n:'5 · Movimiento',ic:'↔️'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',esfuerzos:'Simulación 1 · Esfuerzos y perfiles',estabilidad:'Simulación 2 · Torres y triángulos',palancas:'Simulación 3 · Palancas y poleas',giro:'Simulación 4 · Transmitir el giro',movimiento:'Simulación 5 · Cambiar el movimiento',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,esfuerzos:3,estabilidad:3,palancas:3,giro:3,movimiento:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const N1='<span class="niv n1">1.º</span> ',N3='<span class="niv n3">3.º</span> ',G=ESM.G,RAD=ESM.RAD;
const CH={
esfuerzos:[
 ()=>{const m=pick([20,45,60,80,150]),n=pick([2,3,4]);
  return{t:N1+`Una mesa sostiene una carga de <b>${m} kg</b> repartida por igual entre <b>${n} patas</b>. ¿Qué peso tiene la carga? ¿Qué fuerza de compresión recibe cada pata? (Usa 9,8 N/kg.)`,
  f:[{l:'Peso',u:'N',a:m*G},{l:'Cada pata',u:'N',a:m*G/n}],s:`${m} · 9,8 = ${nf(m*G)} N · ${nf(m*G)}/${n} = ${nf(m*G/n)} N`}},
 ()=>{const [b,x]=pick([[10,20],[10,30],[12,24],[15,30],[5,20]]),a=x*b**3/12,c=b*x**3/12;
  return{t:N3+`Un listón de <b>${b} mm × ${x} mm</b> se usa de viga. ¿Cuál es su momento de inercia puesto <b>de canto</b> (${b} de ancho y ${x} de alto)? ¿Cuántas veces es más rígido que tumbado?`,
  f:[{l:'De canto',u:'mm⁴',a:c},{l:'Veces',u:'',a:c/a}],s:`${b}·${x}³/12 = ${nf(c)} mm⁴ · tumbado: ${x}·${b}³/12 = ${nf(a)} · ${nf(c)}/${nf(a)} = ${nf(c/a)}`}},
 ()=>{const k=pick([2,3,4]),f=pick([.5,1,1.5,2]);
  return{t:N3+`Una viga se comba <b>${nf(f)} mm</b> con cierta carga. ¿Cuánto se comba si se multiplica por <b>${k}</b> la distancia entre apoyos? ¿Y si, con la distancia inicial, se multiplica por <b>${k}</b> la carga?`,
  f:[{l:'Con más distancia',u:'mm',a:f*k**3},{l:'Con más carga',u:'mm',a:f*k}],s:`la distancia cuenta al cubo: ${nf(f)} · ${k}³ = ${nf(f*k**3)} mm · la carga, en proporción: ${nf(f*k)} mm`}}],
estabilidad:[
 ()=>{const [n,t]=pick([[4,'cuadrado'],[5,'pentágono'],[6,'hexágono'],[7,'heptágono'],[8,'octógono'],[10,'decágono']]);
  return{t:N1+`Un <b>${t}</b> de listones, con <b>${n} lados</b>, se deforma. ¿Cuántas diagonales necesita como mínimo? ¿Cuántas barras tendrá entonces en total?`,
  f:[{l:'Diagonales',u:'',a:n-3,ex:1},{l:'Barras',u:'',a:2*n-3,ex:1}],s:`${n} − 3 = ${n-3} · ${n} + ${n-3} = 2 · ${n} − 3 = ${2*n-3}`}},
 ()=>{const c=pick([2,3,4,5,6]),n=2*c+2,b=3*c+1;
  return{t:N1+`Un puente tiene <b>${c} tramos cuadrados</b> seguidos: <b>${n} nudos</b> y <b>${b} barras</b>, sin diagonales. ¿Cuántas barras necesita en total para ser rígido? ¿Cuántas diagonales hay que añadir?`,
  f:[{l:'Barras',u:'',a:2*n-3,ex:1},{l:'Diagonales',u:'',a:c,ex:1}],s:`2 · ${n} − 3 = ${2*n-3} · ${2*n-3} − ${b} = ${c}, una por tramo`}},
 ()=>{const b=pick([10,12,16,20,24]),y=pick([15,20,25,30]);
  return{t:N3+`Una torre tiene una base de <b>${b} cm</b> y el centro de gravedad a <b>${y} cm</b> de altura. ¿A partir de qué ángulo vuelca? ¿A qué altura habría que bajar el centro de gravedad para que aguantara 45°?`,
  f:[{l:'Ángulo',u:'°',a:Math.atan(b/2/y)/RAD},{l:'Altura',u:'cm',a:b/2}],s:`tan α = ${b/2}/${y} → ${nf(Math.atan(b/2/y)/RAD)}° · con 45° la tangente es 1: altura = ${b/2} cm`}}],
palancas:[
 ()=>{const R=pick([200,300,450,600]),a=pick([10,20,30,40]),b=pick([60,80,100,120]);
  return{t:N1+`En una palanca, una resistencia de <b>${R} N</b> está a <b>${a} cm</b> del apoyo y la fuerza se hace a <b>${b} cm</b>. ¿Qué fuerza hace falta? ¿Cuántas veces se multiplica tu fuerza?`,
  f:[{l:'Fuerza',u:'N',a:R*a/b},{l:'Veces',u:'',a:b/a}],s:`${R}·${a}/${b} = ${nf(R*a/b)} N · ${b}/${a} = ${nf(b/a)}`}},
 ()=>{const m=pick([10,25,40,60]),y=pick([1,2,3]);
  return{t:N1+`Se sube una carga de <b>${m} kg</b> a <b>${y} m</b> con una <b>polea móvil</b>. ¿Qué fuerza hace falta? ¿Cuánta cuerda hay que recoger? (Usa 9,8 N/kg.)`,
  f:[{l:'Fuerza',u:'N',a:m*G/2},{l:'Cuerda',u:'m',a:2*y,ex:1}],s:`${m} · 9,8/2 = ${nf(m*G/2)} N · 2 · ${y} = ${2*y} m`}},
 ()=>{const m=pick([50,80,120,200]),n=pick([2,3,4]);
  return{t:N3+`Un polipasto tiene <b>${n} poleas móviles</b> y sube <b>${m} kg</b>. ¿Cuántos tramos de cuerda sujetan la carga? ¿Qué fuerza hace falta? (Usa 9,8 N/kg.)`,
  f:[{l:'Tramos',u:'',a:2*n,ex:1},{l:'Fuerza',u:'N',a:m*G/(2*n)}],s:`2 · ${n} = ${2*n} · ${m} · 9,8/${2*n} = ${nf(m*G/(2*n))} N`}}],
giro:[
 ()=>{const a=pick([10,15,20,30]),b=pick([40,50,60,75]),n=pick([300,600,1200,1500]);
  return{t:N1+`Una polea motriz de <b>${a} mm</b> gira a <b>${n} rpm</b> y mueve otra de <b>${b} mm</b>. ¿Cuál es la relación de transmisión (n₂/n₁)? ¿A cuántas rpm gira la segunda?`,
  f:[{l:'Relación',u:'',a:a/b},{l:'Salida',u:'rpm',a:n*a/b}],s:`${a}/${b} = ${nf(a/b,3)} · ${n} · ${a}/${b} = ${nf(n*a/b)} rpm`}},
 ()=>{const [a,b]=pick([[36,12],[48,16],[40,20],[44,11],[42,14]]),n=pick([50,60,70,80]);
  return{t:N1+`En una bicicleta, un plato de <b>${a} dientes</b> mueve un piñón de <b>${b}</b>. Si pedaleas a <b>${n} rpm</b>, ¿a cuántas gira la rueda? ¿Cuántas vueltas da la rueda por cada pedalada?`,
  f:[{l:'Rueda',u:'rpm',a:n*a/b,ex:1},{l:'Vueltas',u:'',a:a/b,ex:1}],s:`${n} · ${a}/${b} = ${nf(n*a/b)} rpm · ${a}/${b} = ${nf(a/b)}`}},
 ()=>{const z=[pick([8,10,12]),pick([30,40,48]),pick([10,12,15]),pick([45,50,60])],n=pick([1500,3000,4500]),i=z[0]*z[2]/z[1]/z[3];
  return{t:N3+`En un tren de engranajes, Z₁ = <b>${z[0]}</b>, Z₂ = <b>${z[1]}</b>, Z₃ = <b>${z[2]}</b> y Z₄ = <b>${z[3]}</b>. Entran <b>${n} rpm</b>. ¿A cuántas gira el eje intermedio? ¿Y la salida?`,
  f:[{l:'Intermedio',u:'rpm',a:n*z[0]/z[1]},{l:'Salida',u:'rpm',a:n*i}],s:`${n} · ${z[0]}/${z[1]} = ${nf(n*z[0]/z[1])} rpm · por ${z[2]}/${z[3]} = ${nf(n*i)} rpm`}}],
movimiento:[
 ()=>{const p=pick([1,1.5,2,4]),v=pick([5,8,12,20]);
  return{t:N1+`Un tornillo de <b>${nf(p)} mm</b> de paso da <b>${v} vueltas</b>. ¿Cuánto avanza la tuerca? ¿Cuántas vueltas harían falta para avanzar 60 mm?`,
  f:[{l:'Avance',u:'mm',a:p*v},{l:'Vueltas',u:'',a:60/p}],s:`${nf(p)} · ${v} = ${nf(p*v)} mm · 60/${nf(p)} = ${nf(60/p)}`}},
 ()=>{const d=pick([10,15,20,30]),v=pick([2,3,4]);
  return{t:N1+`Un piñón de <b>${d} mm</b> de diámetro da <b>${v} vueltas</b> sobre una cremallera. ¿Cuánto avanza en una vuelta? ¿Y en total?`,
  f:[{l:'Una vuelta',u:'mm',a:Math.PI*d},{l:'Total',u:'mm',a:Math.PI*d*v}],s:`π · ${d} = ${nf(Math.PI*d)} mm · por ${v} = ${nf(Math.PI*d*v)} mm`}},
 ()=>{const r=pick([12,18,25,40]),n=pick([30,60,120,300]);
  return{t:N3+`La manivela de una máquina mide <b>${r} mm</b> y gira a <b>${n} rpm</b>. ¿Cuál es la carrera del émbolo? ¿Cuántas idas y vueltas completas hace en un segundo?`,
  f:[{l:'Carrera',u:'mm',a:2*r,ex:1},{l:'Idas y vueltas',u:'',a:n/60}],s:`2 · ${r} = ${2*r} mm · ${n}/60 = ${nf(n/60)}`}}],
calculos:[
 ()=>{const F=pick([50,80,100]),R=pick([300,400,600]),a=pick([10,15,20]);
  return{t:N1+`Con una palanca solo puedes hacer <b>${F} N</b> y la resistencia, de <b>${R} N</b>, está a <b>${a} cm</b> del apoyo. ¿A qué distancia tienes que empujar? ¿Cuántas veces es mayor tu brazo?`,
  f:[{l:'Distancia',u:'cm',a:R*a/F},{l:'Veces',u:'',a:R/F}],s:`${R}·${a}/${F} = ${nf(R*a/F)} cm · ${R}/${F} = ${nf(R/F)}`}},
 ()=>{const n1=pick([900,1200,1500]),n2=pick([100,150,300]),a=pick([10,12,16]);
  return{t:N1+`Un motor gira a <b>${n1} rpm</b> con un piñón de <b>${a} dientes</b>. Se quiere una salida de <b>${n2} rpm</b>. ¿Cuál debe ser la relación (n₂/n₁)? ¿Cuántos dientes tendrá la rueda conducida?`,
  f:[{l:'Relación',u:'',a:n2/n1},{l:'Dientes',u:'',a:a*n1/n2,ex:1}],s:`${n2}/${n1} = ${nf(n2/n1,4)} · ${a} · ${n1}/${n2} = ${nf(a*n1/n2)}`}},
 ()=>{const z=pick([20,30,40,50]),d=pick([6,8,10,12]),v=Math.PI*d*5000/z/600;
  return{t:N3+`En el ascensor, el motor gira a <b>5000 rpm</b>, la reductora divide entre <b>${z}</b> y el tambor mide <b>${d} mm</b> de diámetro. ¿A cuántas rpm gira el tambor? ¿A qué velocidad sube la cabina, en cm/s?`,
  f:[{l:'Tambor',u:'rpm',a:5000/z},{l:'Velocidad',u:'cm/s',a:v}],s:`5000/${z} = ${nf(5000/z)} rpm · π · ${d} · ${nf(5000/z)}/60 = ${nf(v*10)} mm/s = ${nf(v)} cm/s`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'esfuerzos',tolNote:'Se admite un 1 % de error. '};
};
