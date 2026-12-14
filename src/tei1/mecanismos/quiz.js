/* ===== Retos y test · configuración y generadores del laboratorio de mecanismos ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'poleas',n:'1 · Poleas',ic:'🔄'},{k:'engranajes',n:'2 · Engranajes',ic:'⚙️'},{k:'sinfin',n:'3 · Sin fin',ic:'🐛'},{k:'movimiento',n:'4 · Transformación',ic:'↔️'},{k:'diseno',n:'5 · Diseño y proyecto',ic:'🛠️'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',poleas:'Simulación 1 · Poleas y correa',engranajes:'Simulación 2 · Engranajes',sinfin:'Simulación 3 · Tornillo sin fin',movimiento:'Simulación 4 · Transformación del movimiento',diseno:'Simulación 5 · Soportes, diseño y proyecto',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,poleas:3,engranajes:3,sinfin:3,movimiento:3,diseno:3,calculos:3};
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
diseno:[
 ()=>{const F=pick([2,4,5,8,10]),d=pick([6,8,10,12]),n=pick([1,2]),t=pick([40,80,160]),x=MEC.union({F:F*1000,n,d,tadm:t});
  return{t:`Un pasador de <b>${d} mm</b> de diámetro une dos piezas con ${n===1?'cortadura simple':'cortadura doble'} y soporta una fuerza de <b>${F} kN</b>. La tensión admisible del material es de <b>${t} MPa</b>. Calcula la tensión cortante (MPa) y el coeficiente de seguridad.`,
  f:[{l:'Tensión cortante',u:'MPa',a:x.tau},{l:'Coeficiente de seguridad',u:'',a:x.cs}],s:`A = π·${d}²/4 = ${nf(x.A,2)} mm² · τ = F/(n·A) = ${F*1000}/(${n}·${nf(x.A,2)}) = ${nf(x.tau,2)} MPa · coeficiente = ${t}/${nf(x.tau,2)} = ${nf(x.cs,3)} ${x.ok?'(resiste)':'(no resiste)'}`}},
 ()=>{const q=pick([[1500,400],[1500,100],[1500,75],[1500,60],[3000,100],[3000,75],[3000,60],[3000,40]]),n1=q[0],n2=q[1],x=MEC.diseno({n1,n2,eta:.95});
  return{t:`Un motor gira a <b>${n1} rpm</b> y se necesita una salida de <b>${n2} rpm</b>. Se usan ruedas motrices de 20 dientes (o un sin fin de una entrada) y la solución recomendada según la reducción (una pareja hasta 5, dos etapas hasta 36, sin fin hasta 100). Calcula la relación real que se consigue y la velocidad real de salida (rpm).`,
  f:[{l:'Relación real',u:'',a:x.ir},{l:'Velocidad real',u:'rpm',a:x.n2r}],s:`i = ${n2}/${n1} = ${nf(n2/n1,5)} · R = ${nf(x.R,2)} ⇒ ${x.tipo==='una'?'una pareja':x.tipo==='dos'?'dos etapas':'sin fin'} con ${x.tipo==='sinfin'?'z₁ = 1 y Z = '+x.z2:'z₁ = '+x.z1+' y z₂ = '+x.z2+(x.tipo==='dos'?' en cada etapa':'')} · i real = ${nf(x.ir,5)} · n₂ = ${n1}·${nf(x.ir,5)} = ${nf(x.n2r,3)} rpm`}},
 ()=>{const m=pick([50,100,200,250]),v=pick([.1,.2,.25,.5]),r=pick([8,10,12,15,20]),x=MEC.elevador({m,v,r:r/100});
  return{t:`Un elevador sube una carga de <b>${m} kg</b> a <b>${nf(v,2)} m/s</b> con una cuerda enrollada en un tambor de <b>${r} cm</b> de radio (g = 9,81 m/s²). Calcula la velocidad del tambor (rpm), el par que debe vencer (N·m) y la potencia útil (W).`,
  f:[{l:'Velocidad del tambor',u:'rpm',a:x.nt},{l:'Par en el tambor',u:'N·m',a:x.Mt},{l:'Potencia útil',u:'W',a:x.Pu}],s:`n = 60·v/(2π·r) = 60·${nf(v,2)}/(2π·${nf(r/100,2)}) = ${nf(x.nt,3)} rpm · M = m·g·r = ${m}·9,81·${nf(r/100,2)} = ${nf(x.Mt,3)} N·m · P = m·g·v = ${m}·9,81·${nf(v,2)} = ${nf(x.Pu,2)} W`}},
 ()=>{const q=pick([[20,60],[15,60],[20,80]]),n1=1200,i=q[0]/q[1],base=n1*i,E=pick([[.01,.005,-.002],[-.01,-.004,.002],[.012,.008,.004],[-.006,-.008,-.002]]),m=E.map(e=>Math.round(base*(1+e)*100)/100),im=m.reduce((a,b)=>a+b,0)/3/n1,err=(im-i)/i*100;
  return{t:`En un ensayo de un reductor de ruedas <b>${q[0]}/${q[1]}</b> con la entrada a <b>${n1} rpm</b> se miden tres velocidades de salida: <b>${m.map(a=>nf(a,2)).join('</b>, <b>')} rpm</b>. Calcula la relación media medida y su error respecto a la relación teórica (%).`,
  f:[{l:'Relación media medida',u:'',a:im},{l:'Error respecto a la teórica',u:'%',a:err}],s:`i teórica = ${q[0]}/${q[1]} = ${nf(i,5)} · media de n₂ = ${nf(m.reduce((a,b)=>a+b,0)/3,3)} rpm · i medida = ${nf(im,5)} · error = (${nf(im,5)} − ${nf(i,5)})/${nf(i,5)} = ${nf(err,3)} %`}}],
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
