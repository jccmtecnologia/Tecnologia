/* ===== Retos y test · configuración y generadores del laboratorio de neumática ===== */
LAB.quiz=function(h){
const {fmt,pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'principios',n:'1 · Principios',ic:'🧪'},{k:'aire',n:'2 · Aire comprimido',ic:'🏭'},{k:'cilindros',n:'3 · Cilindros',ic:'↔️'},{k:'valvulas',n:'4 · Válvulas',ic:'🔀'},
 {k:'circuitos',n:'5 · Circuitos',ic:'🔧'},{k:'hidraulica',n:'6 · Hidráulica',ic:'🛢️'},
 {k:'calculos',n:'Calculadora',ic:'🧮'},{k:'evau',n:'Simulacro PAU',ic:'🎓'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',principios:'Simulación 1 · Principios físicos',aire:'Simulación 2 · Aire comprimido',cilindros:'Simulación 3 · Cilindros',valvulas:'Simulación 4 · Válvulas',circuitos:'Simulación 5 · Circuitos',hidraulica:'Simulación 6 · Hidráulica',calculos:'Calculadora técnica',evau:'Simulacro PAU · Ejercicio de neumática',general:'Prueba general'};
const GENERAL_PLAN={principios:3,aire:3,cilindros:4,valvulas:3,circuitos:4,hidraulica:3,calculos:3,teoria:5};
const PI=Math.PI,AR=Dmm=>PI*(Dmm/1000)**2/4; /* área en m² a partir del diámetro en mm */
const SERIE=[20,25,32,40,50,63,80,100,125];
/* cada reto: {t:enunciado html, f:[{l:etiqueta,u:unidad,a:respuesta}], s:solución html} */
const CH={
principios:[
 ()=>{const F1=pick([100,150,200,250]),D1=pick([2,2.5,3]),k=pick([4,5,6,8]),D2=D1*k,x1=pick([8,10,12,15]),F2=F1*k*k,x2=x1/(k*k);
  return{t:`En una prensa hidráulica se aplican <b>${F1} N</b> sobre un émbolo de <b>${fmt(D1)} cm</b> de diámetro. El émbolo grande mide <b>${fmt(D2)} cm</b>. Calcula la fuerza que se obtiene y cuánto sube el émbolo grande si el pequeño baja <b>${x1} cm</b>.`,
  f:[{l:'Fuerza F₂',u:'N',a:F2},{l:'Recorrido x₂',u:'cm',a:x2}],
  s:`F₂ = F₁·(D₂/D₁)² = ${F1}·${k}² = ${fmt(F2,0)} N<br>x₂ = x₁·A₁/A₂ = ${x1}/${k*k} = ${fmt(x2,3)} cm`}},
 ()=>{const V1=pick([5,10,12,20,30]),p=pick([3,4,5,6,7,9]),V2=V1/(p+1);
  return{t:`Se comprimen <b>${V1} L</b> de aire libre hasta una presión de <b>${p} bar</b> (relativa) a temperatura constante. Calcula la presión absoluta final y el volumen final (1 bar = 1 atm).`,
  f:[{l:'Presión absoluta',u:'bar',a:p+1},{l:'Volumen final V₂',u:'L',a:V2}],
  s:`p₂ = ${p} + 1 = ${p+1} bar absolutos<br>V₂ = V₁·p₁/p₂ = ${V1}·1/${p+1} = ${fmt(V2,3)} L`}},
 ()=>{const p=pick([4,5,6,7,8]),A=pick([10,15,20,25,40]),F=p*1e5*A*1e-4;
  return{t:`Aire a <b>${p} bar</b> (relativos) actúa sobre una superficie de <b>${A} cm²</b>. Calcula la fuerza en newtons y la presión en pascales.`,
  f:[{l:'Fuerza',u:'N',a:F},{l:'Presión',u:'Pa',a:p*1e5}],
  s:`p = ${p} bar = ${fmt(p*1e5,0)} Pa ; A = ${A} cm² = ${fmt(A*1e-4,4)} m²<br>F = p·A = ${fmt(F,0)} N (o 10·p·A con bar y cm²)`}}],
cilindros:[
 ()=>{const D=pick([32,40,50,63]),p=pick([5,6,7,8]),r=pick([8,10,12]),m=pick([5,6,8]),F=p*1e5*AR(D),Fe=F*(1-(r+m)/100);
  return{t:`Un cilindro de simple efecto de <b>${D} mm</b> de diámetro trabaja a <b>${p} bar</b>. Las pérdidas son un <b>${r} %</b> por rozamiento y un <b>${m} %</b> por el muelle. Calcula la fuerza teórica y la efectiva de avance.`,
  f:[{l:'Fuerza teórica',u:'N',a:F},{l:'Fuerza efectiva',u:'N',a:Fe}],
  s:`A = π·${D/1000}²/4 = ${fmt(AR(D)*1e4,3)} cm²<br>F = p·A = ${fmt(p*1e5,0)}·${fmt(AR(D),7)} = ${fmt(F,1)} N<br>Fef = F·(1 − ${fmt((r+m)/100,2)}) = ${fmt(Fe,1)} N`}},
 ()=>{const D=pick([50,63,80,100]),d=pick([16,20,25]),p=pick([5,6,7]),r=pick([5,10]),A=AR(D),a=AR(d),Fa=p*1e5*A*(1-r/100),Fr=p*1e5*(A-a)*(1-r/100);
  return{t:`Un cilindro de doble efecto tiene un émbolo de <b>${D} mm</b> y un vástago de <b>${d} mm</b>. Trabaja a <b>${p} bar</b> con un <b>${r} %</b> de pérdidas por rozamiento. Calcula las fuerzas efectivas de avance y de retroceso.`,
  f:[{l:'Fuerza de avance',u:'N',a:Fa},{l:'Fuerza de retroceso',u:'N',a:Fr}],
  s:`A = ${fmt(A*1e4,3)} cm² ; A − a = π·(D² − d²)/4 = ${fmt((A-a)*1e4,3)} cm²<br>Fav = p·A·(1 − ${r/100}) = ${fmt(Fa,1)} N<br>Fret = p·(A − a)·(1 − ${r/100}) = ${fmt(Fr,1)} N`}},
 ()=>{const D=pick([25,32,40,50]),L=pick([50,100,150,200]),p=pick([5,6,7,8]),n=pick([10,12,15,20,30]),A=PI*(D/10)**2/4,V=A*(L/10)*(p+1),Q=V*n/1000;
  return{t:`Un cilindro de simple efecto de <b>${D} mm</b> de diámetro y <b>${L} mm</b> de carrera trabaja a <b>${p} bar</b> y hace <b>${n} ciclos por minuto</b>. Calcula el consumo por ciclo y por minuto en condiciones normales.`,
  f:[{l:'Consumo por ciclo',u:'cm³',a:V},{l:'Consumo',u:'L/min',a:Q}],
  s:`A = π·${D/10}²/4 = ${fmt(A,3)} cm²<br>V = A·L·(p + 1) = ${fmt(A,3)}·${L/10}·${p+1} = ${fmt(V,1)} cm³<br>Q = V·n = ${fmt(V*n,0)} cm³/min = ${fmt(Q,3)} L/min`}},
 ()=>{const D=pick([40,50,63,80]),d=pick([16,20,25]),L=pick([100,200,250,300]),p=pick([5,6,7]),n=pick([5,8,10,12]),A=PI*(D/10)**2/4,a=PI*(d/10)**2/4,V=(A+(A-a))*(L/10)*(p+1)/1000,Q=V*n;
  return{t:`Un cilindro de doble efecto (D = <b>${D} mm</b>, d = <b>${d} mm</b>, L = <b>${L} mm</b>) trabaja a <b>${p} bar</b> y hace <b>${n} ciclos/min</b>. Calcula el consumo de aire en condiciones normales.`,
  f:[{l:'Consumo por ciclo',u:'L',a:V},{l:'Consumo',u:'L/min',a:Q}],
  s:`A = ${fmt(A,3)} cm² ; A − a = ${fmt(A-a,3)} cm²<br>V = (A + (A − a))·L·(p + 1) = ${fmt(V*1000,1)} cm³ = ${fmt(V,3)} L<br>Q = V·n = ${fmt(Q,2)} L/min`}}],
calculos:[
 ()=>{const D=pick([32,40,50,63]),L=pick([10,15,20,25]),p=pick([5,6,7,8]),A=PI*(D/10)**2/4,V=Math.round(A*L*(p+1)),Ac=V/(L*(p+1)),Dc=Math.sqrt(4*Ac/PI)*10;
  return{t:`Un cilindro de simple efecto de <b>${L} cm</b> de carrera trabaja a <b>${p} bar</b> y consume <b>${fmt(V,0)} cm³</b> de aire en condiciones normales por ciclo. Calcula su área y su diámetro.`,
  f:[{l:'Área del émbolo',u:'cm²',a:Ac},{l:'Diámetro',u:'mm',a:Dc}],
  s:`A = V/(L·(p + 1)) = ${fmt(V,0)}/(${L}·${p+1}) = ${fmt(Ac,3)} cm²<br>D = √(4A/π) = ${fmt(Dc/10,3)} cm = ${fmt(Dc,1)} mm`}},
 ()=>{const D=pick([50,63,80,100]),p=pick([80,100,120,150]),Q=pick([10,15,20,25]),A=AR(D),F=p*1e5*A,v=Q/60000/A*100,P=p*1e5*Q/60000;
  return{t:`Un cilindro hidráulico de <b>${D} mm</b> de diámetro trabaja a <b>${p} bar</b> y recibe un caudal de <b>${Q} L/min</b>. Calcula la fuerza, la velocidad del vástago y la potencia hidráulica.`,
  f:[{l:'Fuerza',u:'kN',a:F/1000},{l:'Velocidad',u:'cm/s',a:v},{l:'Potencia',u:'W',a:P}],
  s:`A = ${fmt(A,6)} m² ; F = p·A = ${fmt(F,0)} N = ${fmt(F/1000,2)} kN<br>Q = ${Q}/60 000 = ${fmt(Q/60000,6)} m³/s ; v = Q/A = ${fmt(v/100,4)} m/s = ${fmt(v,2)} cm/s<br>P = p·Q = ${fmt(P,0)} W`}},
 ()=>{const V=pick([100,150,200,300,500]),p=pick([6,7,8,9]),c=pick([150,200,250,300,400]),Vf=V*(p+1),asp=Vf-V,t=asp/c;
  return{t:`Un depósito de <b>${V} L</b>, inicialmente a presión atmosférica, se llena hasta <b>${p} bar</b> (relativos) con un compresor de <b>${c} L/min</b> de aire libre. Calcula el aire libre que contiene lleno y el tiempo de llenado.`,
  f:[{l:'Aire libre en el depósito',u:'L',a:Vf},{l:'Tiempo de llenado',u:'min',a:t}],
  s:`Vcn = V·(p + 1) = ${V}·${p+1} = ${fmt(Vf,0)} L<br>Aspira Vcn − V = ${fmt(asp,0)} L (ya contenía ${V} L) ⇒ t = ${fmt(asp,0)}/${c} = ${fmt(t,2)} min`}}],
aire:[
 ()=>{const V=pick([100,150,200,250,300,500]),p=pick([6,7,8,9,10]),Vf=V*(p+1);
  return{t:`Un depósito de <b>${V} L</b> está a <b>${p} bar</b> de presión relativa. ¿Cuánto aire libre (en condiciones normales) contiene? ¿Cuánto aire libre ha tenido que aspirar el compresor si al principio estaba a presión atmosférica?`,
  f:[{l:'Aire libre contenido',u:'L',a:Vf},{l:'Aire aspirado',u:'L',a:Vf-V}],
  s:`Vcn = V·(p + 1) = ${V}·${p+1} = ${fmt(Vf,0)} L<br>Al principio ya contenía ${V} L de aire libre ⇒ aspira ${fmt(Vf,0)} − ${V} = ${fmt(Vf-V,0)} L`}},
 ()=>{const V=pick([150,200,250,300,400,500]),on=pick([5,6]),off=on+pick([1,2]),Qu=pick([80,100,120,150]),Qc=Qu+pick([60,100,150,200]),dV=V*(off-on),ton=dV/(Qc-Qu),toff=dV/Qu;
  return{t:`Un compresor de <b>${Qc} L/min</b> alimenta un depósito de <b>${V} L</b>. El presostato lo arranca a <b>${on} bar</b> y lo para a <b>${off} bar</b>. La instalación consume <b>${Qu} L/min</b> de aire libre. Calcula el aire útil entre arranque y parada, el tiempo en marcha y el tiempo parado de cada ciclo.`,
  f:[{l:'Aire útil ΔV',u:'L',a:dV},{l:'Tiempo en marcha',u:'min',a:ton},{l:'Tiempo parado',u:'min',a:toff}],
  s:`ΔV = V·(p<sub>off</sub> − p<sub>on</sub>) = ${V}·${off-on} = ${fmt(dV,0)} L<br>En marcha la presión sube con Qc − Qu: t<sub>on</sub> = ${fmt(dV,0)}/(${Qc} − ${Qu}) = ${fmt(ton,2)} min<br>Parado solo consume: t<sub>off</sub> = ${fmt(dV,0)}/${Qu} = ${fmt(toff,2)} min`}},
 ()=>{const Qu=pick([60,80,100,120,150,180]),Qc=pick([200,250,300,400]),V=pick([200,300,500]),on=6,off=8,dV=V*(off-on),ton=dV/(Qc-Qu),toff=dV/Qu,frac=Qu/Qc*100,arr=60/(ton+toff);
  return{t:`Una instalación consume <b>${Qu} L/min</b> de aire libre y la alimenta un compresor de <b>${Qc} L/min</b> con un depósito de <b>${V} L</b> regulado entre ${on} y ${off} bar. Calcula el porcentaje del tiempo que trabaja el compresor y el número de arranques por hora.`,
  f:[{l:'Tiempo de trabajo',u:'%',a:frac},{l:'Arranques por hora',u:'',a:arr}],
  s:`Fracción de trabajo = Qu/Qc = ${Qu}/${Qc} = ${fmt(frac,1)} %<br>ΔV = ${V}·${off-on} = ${dV} L ; t<sub>on</sub> = ${fmt(ton,2)} min ; t<sub>off</sub> = ${fmt(toff,2)} min<br>Arranques/h = 60/(t<sub>on</sub> + t<sub>off</sub>) = ${fmt(arr,2)}`}}],
hidraulica:[
 ()=>{const D=pick([50,63,80,100]),F=pick([20,30,40,50,60]),Q=pick([10,12,15,20,25]),A=AR(D),p=F*1000/A/1e5,v=Q/60000/A*100;
  return{t:`Un cilindro hidráulico de <b>${D} mm</b> de diámetro tiene que vencer una carga de <b>${F} kN</b> al avanzar. La bomba da <b>${Q} L/min</b>. Calcula la presión necesaria y la velocidad de avance.`,
  f:[{l:'Presión',u:'bar',a:p},{l:'Velocidad',u:'cm/s',a:v}],
  s:`A = π·${fmt(D/1000,3)}²/4 = ${fmt(A,6)} m²<br>p = F/A = ${F*1000}/${fmt(A,6)} = ${fmt(p*1e5,0)} Pa = ${fmt(p,1)} bar<br>v = Q/A = ${fmt(Q/60000,6)}/${fmt(A,6)} = ${fmt(v/100,4)} m/s = ${fmt(v,2)} cm/s`}},
 ()=>{const D=pick([63,80,100]),d=pick([28,36,40,45]),Q=pick([12,16,20,25]),L=pick([300,400,500]),A=AR(D),a=AR(d),va=Q/60000/A,vr=Q/60000/(A-a),T=L/1000/va+L/1000/vr;
  return{t:`Un cilindro hidráulico de doble efecto (D = <b>${D} mm</b>, d = <b>${d} mm</b>, carrera <b>${L} mm</b>) recibe <b>${Q} L/min</b>. Calcula las velocidades de avance y de retroceso y la duración de un ciclo completo.`,
  f:[{l:'Velocidad de avance',u:'cm/s',a:va*100},{l:'Velocidad de retroceso',u:'cm/s',a:vr*100},{l:'Tiempo de ciclo',u:'s',a:T}],
  s:`A = ${fmt(A*1e4,3)} cm² ; A − a = ${fmt((A-a)*1e4,3)} cm² ; Q = ${fmt(Q/60000*1e6,1)} cm³/s<br>v<sub>av</sub> = Q/A = ${fmt(va*100,2)} cm/s ; v<sub>ret</sub> = Q/(A − a) = ${fmt(vr*100,2)} cm/s<br>T = L/v<sub>av</sub> + L/v<sub>ret</sub> = ${fmt(L/1000/va,2)} + ${fmt(L/1000/vr,2)} = ${fmt(T,2)} s`}},
 ()=>{const p=pick([80,100,120,150,160]),Q=pick([10,15,20,30]),eta=pick([75,80,85,90]),D=pick([63,80,100]),Ph=p*1e5*Q/60000,Pm=Ph/(eta/100),Fm=p*1e5*AR(D)/1000;
  return{t:`La válvula limitadora de un circuito hidráulico está tarada a <b>${p} bar</b>. La bomba da <b>${Q} L/min</b> y el grupo motor-bomba tiene un rendimiento del <b>${eta} %</b>. El cilindro mide <b>${D} mm</b> de diámetro. Calcula la potencia hidráulica máxima, la potencia del motor y la fuerza máxima de avance.`,
  f:[{l:'Potencia hidráulica',u:'W',a:Ph},{l:'Potencia del motor',u:'W',a:Pm},{l:'Fuerza máxima',u:'kN',a:Fm}],
  s:`P = p·Q = ${fmt(p*1e5,0)}·${fmt(Q/60000,6)} = ${fmt(Ph,0)} W<br>P<sub>motor</sub> = P/η = ${fmt(Ph,0)}/${fmt(eta/100,2)} = ${fmt(Pm,0)} W<br>F<sub>máx</sub> = p·A = ${fmt(p*1e5,0)}·${fmt(AR(D),6)} = ${fmt(Fm*1000,0)} N = ${fmt(Fm,2)} kN`}}],
evau:[
 ()=>{const D=pick([32,40,50,63]),L=pick([15,20,25,30]),p=pick([6,7,8]),n=pick([10,12,15]),r=pick([10,12]),m=pick([5,6,8]);
  const A=PI*(D/10)**2/4,V=+(A*L*(p+1)/1000).toFixed(3),Q=V*n,Ac=V*1000/(L*(p+1)),Dc=Math.sqrt(4*Ac/PI)*10,F=p*1e5*Ac*1e-4,Fe=F*(1-(r+m)/100);
  return{title:'Modelo 2025-26 · Opción b · Cilindro de simple efecto',pts:true,t:`Un cilindro neumático de simple efecto tiene una carrera de <b>${L} cm</b> y una presión de operación de <b>${p} bar</b>. Consume <b>${fmt(V,3)} L</b> de aire en condiciones normales por ciclo (1 bar = 1 atm). Calcula: a) el consumo de aire en condiciones normales a <b>${n} ciclos por minuto</b>; b) el diámetro del cilindro; c) la fuerza efectiva de avance si las pérdidas por el muelle y por rozamiento son el <b>${m} %</b> y el <b>${r} %</b> de la fuerza teórica.`,
  f:[{l:'a) Consumo',u:'L/min',a:Q,p:.5},{l:'b) Diámetro',u:'mm',a:Dc,p:1},{l:'c) Fuerza efectiva',u:'N',a:Fe,p:1,alt:v=>p*1e5*PI*(v[1]/1000)**2/4*(1-(r+m)/100)}],
  s:`a) Q = V·n = ${fmt(V,3)}·${n} = ${fmt(Q,3)} L/min<br>b) V = A·L·(p + 1) ⇒ A = ${fmt(V*1000,0)} cm³/(${L} cm·${p+1}) = ${fmt(Ac,3)} cm² ; D = √(4A/π) = ${fmt(Dc,1)} mm<br>c) F = p·A = ${fmt(p*1e5,0)} Pa·${fmt(Ac*1e-4,7)} m² = ${fmt(F,1)} N ; Fef = F·(1 − ${fmt((r+m)/100,2)}) = ${fmt(Fe,1)} N`}},
 ()=>{const D=pick([50,63,80]),d=pick([16,20,25]),L=pick([200,250,300]),p=pick([5,6,7]),n=pick([6,8,10]),r=pick([5,10]);
  const A=AR(D),a=AR(d),Fa=p*1e5*A*(1-r/100),Fr=p*1e5*(A-a)*(1-r/100),Q=(A+(A-a))*(L/1000)*(p+1)*1000*n;
  return{title:'Opción b · Cilindro de doble efecto',pts:true,t:`Un cilindro de doble efecto tiene un émbolo de <b>${D} mm</b>, un vástago de <b>${d} mm</b> y una carrera de <b>${L} mm</b>. Trabaja a <b>${p} bar</b>, con un <b>${r} %</b> de pérdidas por rozamiento, y realiza <b>${n} ciclos por minuto</b>. Calcula: a) la fuerza efectiva de avance; b) la fuerza efectiva de retroceso; c) el consumo de aire en condiciones normales.`,
  f:[{l:'a) Fuerza de avance',u:'N',a:Fa,p:.75},{l:'b) Fuerza de retroceso',u:'N',a:Fr,p:.75},{l:'c) Consumo',u:'L/min',a:Q,p:1}],
  s:`A = ${fmt(A*1e4,3)} cm² ; a = ${fmt(a*1e4,3)} cm² ; A − a = ${fmt((A-a)*1e4,3)} cm²<br>a) Fav = p·A·(1 − ${r/100}) = ${fmt(Fa,1)} N<br>b) Fret = p·(A − a)·(1 − ${r/100}) = ${fmt(Fr,1)} N<br>c) V = (A + (A − a))·L·(p + 1) = ${fmt(Q/n,3)} L por ciclo ; Q = ${fmt(Q,2)} L/min`}},
 ()=>{const Fr=pick([800,1000,1200,1500,2000]),p=pick([6,7]),r=pick([10]),m=pick([5,6]),L=pick([5,8,10]),n=pick([20,30]);
  const k=1-(r+m)/100,Amin=Fr/(p*1e5*k),Dmin=Math.sqrt(4*Amin/PI)*1000,Dn=SERIE.find(x=>x>=Dmin)||125,Fn=p*1e5*AR(Dn)*k,Q=PI*(Dn/10)**2/4*L*(p+1)*n/1000;
  const nx=v=>SERIE.find(x=>x>=v[0]-1e-9)||125;
  return{title:'Opción b · Elegir el diámetro de un cilindro',pts:true,t:`Se necesita un cilindro de simple efecto que dé una fuerza efectiva de <b>${Fr} N</b> a <b>${p} bar</b>. Las pérdidas son un <b>${r} %</b> por rozamiento y un <b>${m} %</b> por el muelle. Calcula: a) el diámetro mínimo; b) la fuerza efectiva con el diámetro normalizado inmediatamente superior de la serie 20, 25, 32, 40, 50, 63, 80, 100, 125 mm; c) su consumo con <b>${L} cm</b> de carrera y <b>${n} ciclos/min</b>.`,
  f:[{l:'a) Diámetro mínimo',u:'mm',a:Dmin,p:1},{l:'b) Fuerza efectiva (normalizado)',u:'N',a:Fn,p:.75,alt:v=>p*1e5*AR(nx(v))*k},{l:'c) Consumo',u:'L/min',a:Q,p:.75,alt:v=>PI*(nx(v)/10)**2/4*L*(p+1)*n/1000}],
  s:`a) Fef = p·A·${fmt(k,2)} ⇒ A = ${Fr}/(${fmt(p*1e5,0)}·${fmt(k,2)}) = ${fmt(Amin*1e4,3)} cm² ⇒ D = ${fmt(Dmin,1)} mm<br>b) Se elige D = ${Dn} mm ⇒ Fef = ${fmt(p*1e5,0)}·${fmt(AR(Dn),7)}·${fmt(k,2)} = ${fmt(Fn,1)} N<br>c) V = A·L·(p + 1) = ${fmt(PI*(Dn/10)**2/4,3)}·${L}·${p+1} = ${fmt(Q/n*1000,1)} cm³ ; Q = ${fmt(Q,3)} L/min`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'principios',
 evauIntro:'<p>En la PAU de Castilla-La Mancha la neumática aparece en un ejercicio con <b>opción a o b</b> (en el modelo de 2025-26, el Ejercicio 3; en 2026-27 es el bloque 4 y sale cuando lo toca el sorteo de bloques). La <b>opción a</b> pide nombrar los elementos de un esquema y explicar su funcionamiento; la <b>opción b</b> es de cálculo. Aquí tienes las dos, con la puntuación de cada apartado (2,5 puntos cada una): primero un esquema aleatorio de la simulación de circuitos y después los ejercicios de cálculo con datos aleatorios.</p>',
 evauHint:'Resuelve cada ejercicio como en el examen. ',tolNote:'Se admite un 1 % de error. '};
};
