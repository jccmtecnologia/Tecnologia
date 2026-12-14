/* ===== Retos y test · configuración y generadores del laboratorio de corriente alterna ===== */
LAB.quiz=function(h){
const {fmt,pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'onda',n:'1 · Onda senoidal',ic:'〰️'},{k:'receptores',n:'2 · R, L y C',ic:'🔌'},{k:'serie',n:'3 · RLC en serie',ic:'➰'},
 {k:'paralelo',n:'4 · Paralelo y mixtos',ic:'🔀'},{k:'potencias',n:'5 · Potencias y cos φ',ic:'📐'},{k:'trifasica',n:'6 · Trifásica',ic:'🔺'},{k:'calculos',n:'Calculadora',ic:'🧮'},
 {k:'evau',n:'Simulacro PAU',ic:'🎓'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',onda:'Simulación 1 · La onda senoidal',receptores:'Simulación 2 · Resistencia, bobina y condensador',serie:'Simulación 3 · Circuito RLC en serie',paralelo:'Simulación 4 · Paralelo y mixtos',
 potencias:'Simulación 5 · Potencias y factor de potencia',trifasica:'Simulación 6 · Sistemas trifásicos',calculos:'Calculadora',evau:'Simulacro PAU · Ejercicio de corriente alterna',general:'Prueba general'};
const GENERAL_PLAN={onda:3,receptores:3,serie:3,paralelo:3,potencias:3,trifasica:1,teoria:2,calculos:2};
const PI=Math.PI,D=180/PI,S2=Math.SQRT2,S3=Math.sqrt(3);
const tg=c=>Math.sqrt(1-c*c)/c;
/* cada reto: {t:enunciado html, f:[{l:etiqueta,u:unidad,a:respuesta}], s:solución html} */
const CH={
onda:[
 ()=>{const [V,f]=pick([[230,50],[120,60],[400,50],[24,50],[12,60],[127,60]]),Vm=V*S2,w=2*PI*f;
  return{t:`Una tensión alterna de <b>${V} V</b> eficaces y <b>${f} Hz</b>. Calcula su valor máximo, el periodo y la pulsación.`,
  f:[{l:'Valor máximo',u:'V',a:Vm},{l:'Periodo',u:'ms',a:1000/f},{l:'Pulsación',u:'rad/s',a:w}],
  s:`V<sub>máx</sub> = √2·${V} = ${fmt(Vm,2)} V · T = 1/${f} = ${fmt(1000/f,3)} ms · ω = 2π·${f} = ${fmt(w,2)} rad/s`}},
 ()=>{const vd=pick([5,10,20,50,100]),k=pick([2.2,2.4,2.6,2.8,3,3.2,3.4,3.6]),[td,n]=pick([[2,5],[2.5,8],[5,4],[5,5],[10,5],[2,10],[1,10]]),Vm=k*vd,T=td*n,f=1000/T;
  return{t:`En un osciloscopio con <b>${vd} V/div</b> y <b>${fmt(td,1)} ms/div</b>, una senoide sube <b>${fmt(k,1)} divisiones</b> desde el eje hasta el pico y un periodo ocupa <b>${n} divisiones</b>. Calcula el valor máximo, el eficaz y la frecuencia.`,
  f:[{l:'Valor máximo',u:'V',a:Vm},{l:'Valor eficaz',u:'V',a:Vm/S2},{l:'Frecuencia',u:'Hz',a:f}],
  s:`V<sub>máx</sub> = ${fmt(k,1)}·${vd} = ${fmt(Vm,1)} V · V<sub>ef</sub> = ${fmt(Vm,1)}/√2 = ${fmt(Vm/S2,2)} V · T = ${n}·${fmt(td,1)} = ${fmt(T,1)} ms ⇒ f = 1/T = ${fmt(f,2)} Hz`}},
 ()=>{const Vm=pick([100,150,200,311,325]),f=pick([50,60]),t=pick([1,1.5,2,3,4,6,7,9]),w=2*PI*f,v=Vm*Math.sin(w*t/1000);
  return{t:`Una tensión v(t) = <b>${Vm}·sen(2π·${f}·t)</b> V. Calcula el ángulo ω·t en grados y el valor instantáneo (con su signo) cuando t = <b>${fmt(t,1)} ms</b>.`,
  f:[{l:'Ángulo ω·t',u:'°',a:w*t/1000*D},{l:'Valor instantáneo',u:'V',a:v}],
  s:`ω·t = 2π·${f}·${fmt(t/1000,4)} = ${fmt(w*t/1000,4)} rad = ${fmt(w*t/1000*D,1)}° ⇒ v = ${Vm}·sen ${fmt(w*t/1000*D,1)}° = ${fmt(v,2)} V`}}],
receptores:[
 ()=>{const L=pick([20,50,80,100,150,200,300]),f=pick([50,60]),V=pick([12,24,110,230]),XL=2*PI*f*L/1000;
  return{t:`Una bobina ideal de <b>${L} mH</b> se conecta a <b>${V} V</b> y <b>${f} Hz</b>. Calcula su reactancia y la corriente.`,
  f:[{l:'Reactancia X<sub>L</sub>',u:'Ω',a:XL},{l:'Corriente',u:'A',a:V/XL}],s:`X<sub>L</sub> = 2π·${f}·${fmt(L/1000,3)} = ${fmt(XL,3)} Ω · I = ${V}/${fmt(XL,3)} = ${fmt(V/XL,4)} A (retrasada 90°)`}},
 ()=>{const C=pick([10,22,47,68,100,220]),f=pick([50,60]),V=pick([12,24,110,230]),XC=1/(2*PI*f*C*1e-6);
  return{t:`Un condensador de <b>${C} µF</b> se conecta a <b>${V} V</b> y <b>${f} Hz</b>. Calcula su reactancia y la corriente.`,
  f:[{l:'Reactancia X<sub>C</sub>',u:'Ω',a:XC},{l:'Corriente',u:'A',a:V/XC}],s:`X<sub>C</sub> = 1/(2π·${f}·${C}·10⁻⁶) = ${fmt(XC,3)} Ω · I = ${V}/${fmt(XC,3)} = ${fmt(V/XC,4)} A (adelantada 90°)`}},
 ()=>{const V=pick([24,48,110,230]),I=pick([0.5,1,1.5,2,2.5,4]),f=pick([50,60]),XL=V/I,L=XL/(2*PI*f);
  return{t:`Una bobina ideal conectada a <b>${V} V</b> y <b>${f} Hz</b> deja pasar <b>${fmt(I,1)} A</b>. Calcula su reactancia y su inductancia en mH.`,
  f:[{l:'Reactancia X<sub>L</sub>',u:'Ω',a:XL},{l:'Inductancia',u:'mH',a:L*1000}],s:`X<sub>L</sub> = V/I = ${V}/${fmt(I,1)} = ${fmt(XL,2)} Ω · L = X<sub>L</sub>/(2π·f) = ${fmt(L,5)} H = ${fmt(L*1000,2)} mH`}}],
serie:[
 ()=>{const R=pick([10,20,30,40,50]),L=pick([50,100,150,200]),f=50,V=pick([100,120,230]),XL=2*PI*f*L/1000,Z=Math.hypot(R,XL);
  return{t:`Una resistencia de <b>${R} Ω</b> y una bobina de <b>${L} mH</b> en serie se conectan a <b>${V} V</b> y <b>${f} Hz</b>. Calcula la impedancia, la corriente y el factor de potencia.`,
  f:[{l:'Impedancia',u:'Ω',a:Z},{l:'Corriente',u:'A',a:V/Z},{l:'Factor de potencia',u:'',a:R/Z}],
  s:`X<sub>L</sub> = ${fmt(XL,3)} Ω · Z = √(${R}² + ${fmt(XL,3)}²) = ${fmt(Z,3)} Ω · I = ${V}/${fmt(Z,3)} = ${fmt(V/Z,4)} A · cos φ = ${R}/${fmt(Z,3)} = ${fmt(R/Z,4)} (inductivo)`}},
 ()=>{const R=pick([6,8,12,15,20,30]),XL=pick([20,30,40,50]),XC=pick([5,10,12,15]),V=pick([100,200,230]),X=XL-XC,Z=Math.hypot(R,X),I=V/Z;
  return{t:`Un circuito RLC serie tiene R = <b>${R} Ω</b>, X<sub>L</sub> = <b>${XL} Ω</b> y X<sub>C</sub> = <b>${XC} Ω</b>, y se conecta a <b>${V} V</b>. Calcula Z, la corriente y la tensión en la bobina.`,
  f:[{l:'Impedancia',u:'Ω',a:Z},{l:'Corriente',u:'A',a:I},{l:'Tensión en la bobina',u:'V',a:I*XL}],
  s:`Z = √(${R}² + (${XL} − ${XC})²) = ${fmt(Z,3)} Ω · I = ${fmt(I,4)} A · V<sub>L</sub> = I·X<sub>L</sub> = ${fmt(I*XL,2)} V`}},
 ()=>{const L=pick([10,20,50,100,200]),C=pick([10,47,100,220,470]),R=pick([5,10,20]),V=pick([10,50,100]),f0=1/(2*PI*Math.sqrt(L/1000*C*1e-6));
  return{t:`Un RLC serie tiene R = <b>${R} Ω</b>, L = <b>${L} mH</b> y C = <b>${C} µF</b>. Calcula su frecuencia de resonancia y la corriente en resonancia con un generador de <b>${V} V</b>.`,
  f:[{l:'Frecuencia de resonancia',u:'Hz',a:f0},{l:'Corriente en resonancia',u:'A',a:V/R}],s:`f₀ = 1/(2π·√(${fmt(L/1000,3)}·${C}·10⁻⁶)) = ${fmt(f0,2)} Hz · en resonancia Z = R ⇒ I = ${V}/${R} = ${fmt(V/R,3)} A`}}],
paralelo:[
 ()=>{const V=pick([100,120,230]),R=pick([20,25,40,50,100]),XL=pick([20,30,40,50,80]),IR=V/R,IL=V/XL,I=Math.hypot(IR,IL);
  return{t:`Una resistencia de <b>${R} Ω</b> y una bobina ideal de <b>${XL} Ω</b> de reactancia están en paralelo a <b>${V} V</b>. Calcula la corriente de cada rama y la total.`,
  f:[{l:'I<sub>R</sub>',u:'A',a:IR},{l:'I<sub>L</sub>',u:'A',a:IL},{l:'Corriente total',u:'A',a:I}],s:`I<sub>R</sub> = ${V}/${R} = ${fmt(IR,3)} A · I<sub>L</sub> = ${V}/${XL} = ${fmt(IL,3)} A · I = √(I<sub>R</sub>² + I<sub>L</sub>²) = ${fmt(I,3)} A`}},
 ()=>{const V=pick([100,200,230]),R=pick([40,50,80,100]),XC=pick([25,40,50,100]),IR=V/R,IC=V/XC,I=Math.hypot(IR,IC);
  return{t:`Una resistencia de <b>${R} Ω</b> y un condensador de <b>${XC} Ω</b> de reactancia están en paralelo a <b>${V} V</b>. Calcula la corriente total, el factor de potencia y la impedancia equivalente.`,
  f:[{l:'Corriente total',u:'A',a:I},{l:'Factor de potencia',u:'',a:IR/I},{l:'Impedancia equivalente',u:'Ω',a:V/I}],s:`I<sub>R</sub> = ${fmt(IR,3)} A · I<sub>C</sub> = ${fmt(IC,3)} A · I = ${fmt(I,3)} A · cos φ = I<sub>R</sub>/I = ${fmt(IR/I,4)} (capacitivo) · Z = V/I = ${fmt(V/I,3)} Ω`}}],
potencias:[
 ()=>{const V=pick([230,400]),I=pick([2,5,8,10,15]),c=pick([0.6,0.7,0.75,0.8,0.85,0.9]),S=V*I;
  return{t:`Un receptor inductivo consume <b>${I} A</b> a <b>${V} V</b> con cos φ = <b>${fmt(c,2)}</b>. Calcula las potencias activa, reactiva y aparente.`,
  f:[{l:'Activa P',u:'W',a:S*c},{l:'Reactiva Q',u:'var',a:S*Math.sqrt(1-c*c)},{l:'Aparente S',u:'VA',a:S}],s:`S = V·I = ${S} VA · P = S·cos φ = ${fmt(S*c,1)} W · Q = S·sen φ = ${fmt(S*Math.sqrt(1-c*c),1)} var`}},
 ()=>{const P1=pick([2,3,4,5]),c1=pick([0.7,0.75,0.8]),P2=pick([1,2,3]),c2=pick([0.85,0.9,1]),Q=P1*1000*tg(c1)+P2*1000*tg(c2),P=(P1+P2)*1000;
  return{t:`Una instalación tiene un motor de <b>${P1} kW</b> con cos φ = <b>${fmt(c1,2)}</b> y otro receptor de <b>${P2} kW</b> con cos φ = <b>${fmt(c2,2)}</b> (inductivo). Calcula la potencia activa total, la reactiva total y el factor de potencia.`,
  f:[{l:'P total',u:'W',a:P},{l:'Q total',u:'var',a:Q},{l:'Factor de potencia',u:'',a:P/Math.hypot(P,Q)}],s:`P = ${P} W · Q = ${P1*1000}·tg(arccos ${fmt(c1,2)}) + ${P2*1000}·tg(arccos ${fmt(c2,2)}) = ${fmt(Q,1)} var · cos φ = P/√(P² + Q²) = ${fmt(P/Math.hypot(P,Q),4)}`}},
 ()=>{const P=pick([2000,5000,8000,10000,15000]),c1=pick([0.65,0.7,0.75,0.8]),c2=pick([0.9,0.95,0.98]),V=230,f=50,Qc=P*(tg(c1)-tg(c2)),C=Qc/(2*PI*f*V*V);
  return{t:`Una instalación de <b>${P} W</b> con cos φ = <b>${fmt(c1,2)}</b> (inductivo), a 230 V y 50 Hz, se quiere llevar a cos φ = <b>${fmt(c2,2)}</b>. Calcula la reactiva de la batería y su capacidad.`,
  f:[{l:'Q<sub>C</sub>',u:'var',a:Qc},{l:'Capacidad',u:'µF',a:C*1e6}],s:`Q<sub>C</sub> = P·(tg φ₁ − tg φ₂) = ${P}·(${fmt(tg(c1),4)} − ${fmt(tg(c2),4)}) = ${fmt(Qc,1)} var · C = Q<sub>C</sub>/(2π·50·230²) = ${fmt(C*1e6,2)} µF`}}],
trifasica:[
 ()=>{const R=pick([8,12,16,24,30]),X=pick([6,9,12,18,40]),Z=Math.hypot(R,X),VL=400,Vf=VL/S3,I=Vf/Z;
  return{t:`Tres impedancias de <b>${R} + j${X} Ω</b> se conectan en <b>estrella</b> a una red de <b>400 V</b>. Calcula la tensión de fase, la corriente de línea y la potencia activa.`,
  f:[{l:'Tensión de fase',u:'V',a:Vf},{l:'Corriente de línea',u:'A',a:I},{l:'Potencia activa',u:'W',a:S3*VL*I*R/Z}],s:`V<sub>f</sub> = 400/√3 = ${fmt(Vf,2)} V · Z = ${fmt(Z,3)} Ω · I<sub>L</sub> = I<sub>f</sub> = ${fmt(I,3)} A · P = √3·400·${fmt(I,3)}·${fmt(R/Z,4)} = ${fmt(S3*VL*I*R/Z,1)} W`}},
 ()=>{const P=pick([4000,5500,7500,11000,15000]),c=pick([0.8,0.82,0.85,0.88]),VL=400,I=P/(S3*VL*c);
  return{t:`Un motor trifásico absorbe <b>${P} W</b> de una red de <b>400 V</b> con cos φ = <b>${fmt(c,2)}</b>. Calcula la corriente de línea y la potencia aparente.`,
  f:[{l:'Corriente de línea',u:'A',a:I},{l:'Potencia aparente',u:'VA',a:P/c}],s:`I<sub>L</sub> = P/(√3·V<sub>L</sub>·cos φ) = ${P}/(√3·400·${fmt(c,2)}) = ${fmt(I,3)} A · S = P/cos φ = ${fmt(P/c,1)} VA`}}],
calculos:[
 ()=>{const a=pick([3,4,6,8,12,20,30]),b=pick([-40,-20,-15,-8,-4,4,6,9,16,25]),r=Math.hypot(a,b),ph=Math.atan2(b,a)*D;
  return{t:`Expresa la impedancia Z̄ = <b>${a} ${b<0?'−':'+'} j${Math.abs(b)} Ω</b> en forma polar: módulo y ángulo (con su signo).`,
  f:[{l:'Módulo',u:'Ω',a:r},{l:'Ángulo',u:'°',a:ph}],s:`r = √(${a}² + ${b}²) = ${fmt(r,3)} Ω · φ = arctg(${b}/${a}) = ${fmt(ph,2)}° ⇒ Z̄ = ${fmt(r,3)}∠${fmt(ph,2)}° Ω`}},
 ()=>{const V=pick([100,120,230]),Z=pick([10,20,25,50]),ph=pick([-60,-45,-30,30,36.87,45,60]);
  return{t:`Con V̄ = <b>${V}∠0° V</b> y Z̄ = <b>${Z}∠${fmt(ph,2)}° Ω</b>, calcula la corriente Ī = V̄/Z̄: módulo y ángulo (con su signo).`,
  f:[{l:'Módulo de I',u:'A',a:V/Z},{l:'Ángulo de I',u:'°',a:-ph}],s:`Ī = (${V}/${Z})∠(0° − ${fmt(ph,2)}°) = ${fmt(V/Z,3)}∠${fmt(-ph,2)}° A: para dividir, se dividen los módulos y se restan los ángulos.`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'onda',
 evauIntro:'<p>En la PAU de Castilla-La Mancha la corriente alterna (bloque D, peso orientativo 12 sobre 100) puede aparecer como <b>opción a o b</b> de cualquiera de los tres primeros ejercicios. Aquí tienes cuatro variantes con contexto real y datos aleatorios: un circuito RLC en serie, receptores en paralelo, las potencias de una instalación y la onda de un generador. Cada resultado numérico lleva su <b>selector de unidad</b>: se corrige el valor convertido y se cuentan los errores de unidades con el criterio de la UCLM.</p>',
 evauTag:'4 variantes',evauHint:'Resuelve el ejercicio como en el examen, con fórmulas y unidades. ',tolNote:'Se admite un 1 % de error. '};
};
