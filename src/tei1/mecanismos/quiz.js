/* ===== Retos y test · configuración y generadores del laboratorio de mecanismos ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'poleas',n:'1 · Poleas',ic:'🔄'},{k:'engranajes',n:'2 · Engranajes',ic:'⚙️'},{k:'sinfin',n:'3 · Sin fin',ic:'🐛'},{k:'movimiento',n:'4 · Transformación',ic:'↔️'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',poleas:'Simulación 1 · Poleas y correa',engranajes:'Simulación 2 · Engranajes',sinfin:'Simulación 3 · Tornillo sin fin',movimiento:'Simulación 4 · Transformación del movimiento',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,poleas:3,engranajes:3,sinfin:3,movimiento:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const CH={
poleas:[
 ()=>{const n1=pick([900,1440,1500,2800]),d1=pick([40,50,60,80]),d2=pick([100,120,150,200]),i=d1/d2;
  return{t:`Una polea motriz de <b>${d1} mm</b> gira a <b>${n1} rpm</b> y arrastra con una correa a otra de <b>${d2} mm</b>. Calcula la relación de transmisión y la velocidad de la conducida (rpm).`,
  f:[{l:'Relación i',u:'',a:i},{l:'Velocidad de salida',u:'rpm',a:n1*i}],s:`i = D₁/D₂ = ${d1}/${d2} = ${nf(i,4)} · n₂ = ${n1} · ${nf(i,4)} = ${nf(n1*i,2)} rpm`}},
 ()=>{const n1=pick([1500,3000]),n2=pick([300,500,600,750]),d1=pick([40,50,60,100]),d2=d1*n1/n2;
  return{t:`Un motor gira a <b>${n1} rpm</b> con una polea de <b>${d1} mm</b>. Se quiere que el eje conducido gire a <b>${n2} rpm</b>. Calcula el diámetro de la polea conducida (mm) y la relación de transmisión.`,
  f:[{l:'Diámetro D₂',u:'mm',a:d2},{l:'Relación i',u:'',a:n2/n1}],s:`n₁·D₁ = n₂·D₂ ⇒ D₂ = ${n1}·${d1}/${n2} = ${nf(d2,2)} mm · i = ${n2}/${n1} = ${nf(n2/n1,4)}`}},
 ()=>{const n1=pick([720,960,1440]),d1=pick([50,80,100]),d2=pick([150,200,250]),M1=pick([1,2,3,5]),eta=pick([.85,.9,.95]),x=MEC.polea({n1,d1,d2,M1,eta,C:400});
  return{t:`Una transmisión por correa tiene poleas de <b>${d1} mm</b> (motriz, <b>${n1} rpm</b>) y <b>${d2} mm</b>. El par de entrada es <b>${M1} N·m</b> y el rendimiento del <b>${nf(eta*100,0)} %</b>. Calcula el par de salida (N·m) y la velocidad de la correa (m/s).`,
  f:[{l:'Par de salida',u:'N·m',a:x.M2},{l:'Velocidad de la correa',u:'m/s',a:x.v}],s:`i = ${d1}/${d2} = ${nf(x.i,4)} · M₂ = η·M₁/i = ${nf(eta,2)}·${M1}/${nf(x.i,4)} = ${nf(x.M2,3)} N·m · v = π·${nf(d1/1000,3)}·${n1}/60 = ${nf(x.v,3)} m/s`}}],
engranajes:[
 ()=>{const m=pick([1.5,2,2.5,3]),z1=pick([16,18,20,24]),z2=pick([40,48,60,72]),x=MEC.engr({m,z1,z2,n1:1,M1:1,eta:1});
  return{t:`Dos engranajes de módulo <b>${nf(m,1)} mm</b> tienen <b>${z1}</b> y <b>${z2}</b> dientes. Calcula sus diámetros primitivos (mm) y la distancia entre ejes (mm).`,
  f:[{l:'Diámetro d₁',u:'mm',a:x.d1},{l:'Diámetro d₂',u:'mm',a:x.d2},{l:'Distancia entre ejes',u:'mm',a:x.a}],s:`d = m·z: d₁ = ${nf(x.d1,2)} mm · d₂ = ${nf(x.d2,2)} mm · a = (d₁ + d₂)/2 = ${nf(x.a,2)} mm`}},
 ()=>{const z1=pick([12,15,18,20,24]),z2=pick([36,45,60,72]),n1=pick([600,900,1200,1800]),i=z1/z2;
  return{t:`Una rueda motriz de <b>${z1} dientes</b> que gira a <b>${n1} rpm</b> engrana con una conducida de <b>${z2} dientes</b>. Calcula la relación de transmisión y la velocidad de la conducida (rpm).`,
  f:[{l:'Relación i',u:'',a:i},{l:'Velocidad de salida',u:'rpm',a:n1*i}],s:`i = z₁/z₂ = ${z1}/${z2} = ${nf(i,4)} · n₂ = ${n1} · ${nf(i,4)} = ${nf(n1*i,2)} rpm (sentido contrario)`}},
 ()=>{const z=[pick([15,20,24]),pick([45,60,72]),pick([12,15,16]),pick([36,48,64])],n1=pick([1200,1800,2400]),x=MEC.tren(z,n1,1,1);
  return{t:`Un tren compuesto tiene las parejas <b>${z[0]}/${z[1]}</b> y <b>${z[2]}/${z[3]}</b> (motriz/conducida), con las ruedas 2 y 3 en el mismo eje. La entrada gira a <b>${n1} rpm</b>. Calcula la relación total y la velocidad de salida (rpm).`,
  f:[{l:'Relación total',u:'',a:x.i},{l:'Velocidad de salida',u:'rpm',a:x.n2}],s:`i = (${z[0]}/${z[1]})·(${z[2]}/${z[3]}) = ${nf(x.i,5)} · n = ${n1} · ${nf(x.i,5)} = ${nf(x.n2,2)} rpm (mismo sentido que la entrada)`}}],
sinfin:[
 ()=>{const e=pick([1,2,3]),Z=pick([30,40,48,60]),n=pick([900,1200,1500,3000]),x=MEC.sinfin({n,e,Z,M1:1,eta:1});
  return{t:`Un tornillo sin fin de <b>${e}</b> ${e===1?'entrada':'entradas'} mueve una corona de <b>${Z} dientes</b> y gira a <b>${n} rpm</b>. Calcula la relación de transmisión y la velocidad de la corona (rpm).`,
  f:[{l:'Relación i',u:'',a:x.i},{l:'Velocidad de la corona',u:'rpm',a:x.n2}],s:`i = z₁/Z = ${e}/${Z} = ${nf(x.i,5)} · n₂ = ${n}·${nf(x.i,5)} = ${nf(x.n2,3)} rpm`}},
 ()=>{const Z=pick([30,40,50,60]),n=pick([1200,1500,3000]),M1=pick([0.5,1,2]),eta=pick([.3,.4,.5]),x=MEC.sinfin({n,e:1,Z,M1,eta});
  return{t:`Un sin fin de una entrada mueve una corona de <b>${Z} dientes</b>. El tornillo gira a <b>${n} rpm</b> con un par de <b>${nf(M1,1)} N·m</b> y el rendimiento es del <b>${nf(eta*100,0)} %</b>. Calcula la reducción Z/z₁, la velocidad de la corona (rpm) y su par (N·m).`,
  f:[{l:'Reducción Z/z₁',u:'',a:x.red},{l:'Velocidad de la corona',u:'rpm',a:x.n2},{l:'Par de la corona',u:'N·m',a:x.M2}],s:`Z/z₁ = ${Z} · n₂ = ${n}/${Z} = ${nf(x.n2,3)} rpm · M₂ = η·M₁/i = ${nf(eta,2)}·${nf(M1,1)}·${Z} = ${nf(x.M2,3)} N·m`}},
 ()=>{const Z=pick([20,30,40]),n=pick([600,900,1200]),r=pick([.05,.08,.1,.15]),x=MEC.sinfin({n,e:1,Z,M1:1,eta:1}),v=MEC.w(x.n2)*r;
  return{t:`Un motor mueve, con un tornillo sin fin de una entrada, una corona de <b>${Z} dientes</b>. El motor gira a <b>${n} rpm</b> y en el eje de la corona hay un tambor de <b>${nf(r*100,0)} cm</b> de radio. Calcula la velocidad del tambor (rpm) y la velocidad de subida de la cuerda (m/s).`,
  f:[{l:'Velocidad del tambor',u:'rpm',a:x.n2},{l:'Velocidad de subida',u:'m/s',a:v}],s:`n₂ = ${n}/${Z} = ${nf(x.n2,3)} rpm · ω = 2π·${nf(x.n2,3)}/60 = ${nf(MEC.w(x.n2),4)} rad/s · v = ω·r = ${nf(MEC.w(x.n2),4)}·${nf(r,2)} = ${nf(v,4)} m/s`}}],
movimiento:[
 ()=>{const m=pick([1.5,2,2.5,3]),z=pick([12,16,20,24]),n=pick([30,60,90,120]),x=MEC.cremallera({m,z,n});
  return{t:`Un piñón de módulo <b>${nf(m,1)} mm</b> y <b>${z} dientes</b> gira a <b>${n} rpm</b> y mueve una cremallera. Calcula el avance de la cremallera por vuelta (mm) y su velocidad (mm/s).`,
  f:[{l:'Avance por vuelta',u:'mm',a:x.av},{l:'Velocidad',u:'mm/s',a:x.v}],s:`avance = π·m·z = π·${nf(m,1)}·${z} = ${nf(x.av,3)} mm · v = ${nf(x.av,3)}·${n}/60 = ${nf(x.v,3)} mm/s`}},
 ()=>{const p=pick([1,1.5,2,2.5,4]),e=pick([1,2]),n=pick([60,120,300,600]),x=MEC.tornillo({p,e,n});
  return{t:`Un tornillo de paso <b>${nf(p,1)} mm</b> y <b>${e}</b> ${e===1?'entrada':'entradas'} gira a <b>${n} rpm</b> y mueve una tuerca. Calcula el avance por vuelta (mm), la velocidad (mm/s) y el tiempo que tarda en recorrer 100 mm (s).`,
  f:[{l:'Avance por vuelta',u:'mm',a:x.av},{l:'Velocidad',u:'mm/s',a:x.v},{l:'Tiempo para 100 mm',u:'s',a:100/x.v}],s:`avance = p·e = ${nf(p,1)}·${e} = ${nf(x.av,2)} mm · v = ${nf(x.av,2)}·${n}/60 = ${nf(x.v,3)} mm/s · t = 100/${nf(x.v,3)} = ${nf(100/x.v,3)} s`}},
 ()=>{const r=pick([20,25,30,40]),Lb=pick([90,100,120,150]),th=pick([0,30,60,90,120,180]),x=MEC.biela({r,L:Lb,th});
  return{t:`En un mecanismo biela-manivela, la manivela mide <b>${r} mm</b> y la biela <b>${Lb} mm</b>. Calcula la carrera del émbolo (mm) y su posición cuando la manivela está a <b>${th}º</b> (mm).`,
  f:[{l:'Carrera',u:'mm',a:x.carrera},{l:'Posición x',u:'mm',a:x.x}],s:`carrera = 2·r = ${2*r} mm · x = ${r}·cos ${th}º + √(${Lb}² − ${r}²·sen² ${th}º) = ${nf(x.x,3)} mm`}}],
calculos:[
 ()=>{const n=pick([750,1000,1450,3000]),M=pick([1,2.5,5,10]),w=MEC.w(n);
  return{t:`Un eje gira a <b>${n} rpm</b> con un par de <b>${nf(M,1)} N·m</b>. Calcula su velocidad angular (rad/s) y su potencia (W).`,
  f:[{l:'Velocidad angular',u:'rad/s',a:w},{l:'Potencia',u:'W',a:M*w}],s:`ω = 2π·${n}/60 = ${nf(w,3)} rad/s · P = M·ω = ${nf(M,1)}·${nf(w,3)} = ${nf(M*w,2)} W`}},
 ()=>{const P=pick([200,500,750,1500]),n=pick([750,1000,1500,3000]),M=MEC.par(P,n);
  return{t:`Un motor de <b>${P} W</b> gira a <b>${n} rpm</b>. Calcula el par que entrega (N·m) y el par en el eje de salida de un reductor de relación 1/5 con rendimiento del 90 % (N·m).`,
  f:[{l:'Par del motor',u:'N·m',a:M},{l:'Par de salida',u:'N·m',a:.9*M*5}],s:`M₁ = P/ω = ${P}/${nf(MEC.w(n),3)} = ${nf(M,3)} N·m · M₂ = η·M₁/i = 0,9·${nf(M,3)}·5 = ${nf(.9*M*5,3)} N·m`}},
 ()=>{const d1=pick([60,80,100]),d2=pick([160,200,240]),C=pick([400,500,600]),x=MEC.polea({n1:1000,d1,d2,M1:1,eta:1,C});
  return{t:`Dos poleas de <b>${d1} mm</b> y <b>${d2} mm</b> están separadas <b>${C} mm</b> entre ejes. Calcula la longitud aproximada de la correa abierta (mm) con L ≈ 2C + π(D₁+D₂)/2 + (D₂−D₁)²/4C.`,
  f:[{l:'Longitud de la correa',u:'mm',a:x.L}],s:`L = 2·${C} + π·(${d1}+${d2})/2 + (${d2}−${d1})²/(4·${C}) = ${nf(x.L,2)} mm`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'poleas',tolNote:'Se admite un 1 % de error. '};
};
