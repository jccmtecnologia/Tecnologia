/* ===== Retos y test · configuración y generadores del laboratorio de materiales y ensayos ===== */
LAB.quiz=function(h){
const {fmt,pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'estructura',n:'1 · Estructura y propiedades',ic:'⚛️'},{k:'traccion',n:'2 · Ensayo de tracción',ic:'📈'},{k:'dureza',n:'3 · Dureza',ic:'💎'},
 {k:'charpy',n:'4 · Charpy',ic:'🔨'},{k:'tratamientos',n:'5 · Tratamientos',ic:'🔥'},{k:'calculos',n:'Calculadora',ic:'🧮'},{k:'evau',n:'Simulacro PAU',ic:'🎓'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',estructura:'Simulación 1 · Estructura y propiedades',traccion:'Simulación 2 · Ensayo de tracción',dureza:'Simulación 3 · Dureza',charpy:'Simulación 4 · Péndulo de Charpy',tratamientos:'Simulación 5 · Tratamientos',calculos:'Calculadora',evau:'Simulacro PAU · Ejercicio 4 de materiales',general:'Prueba general'};
const GENERAL_PLAN={estructura:3,traccion:4,dureza:3,charpy:3,tratamientos:3,teoria:2,calculos:2};
const NA=6.022e23,PI=Math.PI,rad=d=>d*PI/180;
/* cada reto: {t:enunciado html, f:[{l:etiqueta,u:unidad,a:respuesta}], s:solución html} */
const CH={
estructura:[
 ()=>{const m=pick([['wolframio (W)',.137,183.84],['cromo (Cr)',.125,52],['molibdeno (Mo)',.136,95.95],['hierro α',.124,55.85]]),a=4*m[1]/Math.sqrt(3),rho=2*m[2]/(NA*Math.pow(a*1e-7,3));
  return{t:`El ${m[0]} cristaliza en la red <b>BCC</b> con un radio atómico de <b>${fmt(m[1],3)} nm</b> y una masa molar de <b>${fmt(m[2],2)} g/mol</b>. Calcula el parámetro de red y la densidad.`,
  f:[{l:'Parámetro de red a',u:'nm',a},{l:'Densidad',u:'g/cm³',a:rho}],
  s:`BCC: a = 4R/√3 = 4·${fmt(m[1],3)}/√3 = ${fmt(a,4)} nm = ${fmt(a*10,4)}·10⁻⁸ cm<br>ρ = n·M/(N<sub>A</sub>·a³) = 2·${fmt(m[2],2)}/(6,022·10²³·(${fmt(a*10,4)}·10⁻⁸)³) = ${fmt(rho,2)} g/cm³`}},
 ()=>{const m=pick([['aluminio (Al)',.143,26.98],['cobre (Cu)',.128,63.55],['níquel (Ni)',.125,58.69],['oro (Au)',.144,196.97],['plata (Ag)',.144,107.87]]),a=2*Math.SQRT2*m[1],rho=4*m[2]/(NA*Math.pow(a*1e-7,3));
  return{t:`El ${m[0]} cristaliza en la red <b>FCC</b> con R = <b>${fmt(m[1],3)} nm</b> y M = <b>${fmt(m[2],2)} g/mol</b>. Calcula el parámetro de red y la densidad.`,
  f:[{l:'Parámetro de red a',u:'nm',a},{l:'Densidad',u:'g/cm³',a:rho}],
  s:`FCC: a = 2√2·R = 2√2·${fmt(m[1],3)} = ${fmt(a,4)} nm<br>ρ = 4·${fmt(m[2],2)}/(6,022·10²³·(${fmt(a*10,4)}·10⁻⁸)³) = ${fmt(rho,2)} g/cm³`}},
 ()=>{const r=pick(['BCC','FCC']),R=pick([.124,.128,.143]),a=r==='BCC'?4*R/Math.sqrt(3):2*Math.SQRT2*R,n=r==='BCC'?2:4,fe=n*4/3*PI*R**3/a**3;
  return{t:`Para una red <b>${r}</b> de átomos de radio ${fmt(R,3)} nm, calcula el número de átomos por celda y el factor de empaquetamiento.`,
  f:[{l:'Átomos por celda',u:'',a:n},{l:'Factor de empaquetamiento',u:'',a:fe}],
  s:`${r==='BCC'?'8·1/8 + 1 = 2':'8·1/8 + 6·1/2 = 4'} átomos · a = ${fmt(a,4)} nm<br>FE = n·(4/3)πR³/a³ = ${fmt(fe,3)} (no depende de R)`}}],
traccion:[
 ()=>{const d=pick([8,10,12,14,16]),F=pick([12000,15000,18000,22000,25000,30000]),L=pick([50,80,100]),se=pick([235,250,275,355]),S=PI*d*d/4,s=F/S,e=s/210000;
  return{t:`Una probeta de acero (E = 210 GPa) de <b>${d} mm</b> de diámetro y <b>${L} mm</b> entre marcas soporta <b>${F} N</b>. Calcula la tensión y, si trabaja en zona elástica (σₑ = ${se} MPa), el alargamiento.`,
  f:[{l:'Tensión',u:'MPa',a:s},{l:'Alargamiento ΔL',u:'mm',a:e*L}],
  s:`S₀ = π·${d}²/4 = ${fmt(S,2)} mm² ⇒ σ = ${F}/${fmt(S,2)} = ${fmt(s,1)} MPa ${s<=se?'≤':'&gt;'} ${se} MPa${s<=se?' (zona elástica)':' (¡ya no es elástica! el resultado de Hooke sería solo orientativo)'}<br>ε = σ/E = ${fmt(s,1)}/210 000 = ${fmt(e,6)} ⇒ ΔL = ε·L₀ = ${fmt(e*L,4)} mm`}},
 ()=>{const d=pick([10,12,15]),L=pick([50,100]),F=pick([10000,12000,14000]),dL=pick([.03,.04,.05,.06]),S=PI*d*d/4,s=F/S,e=dL/L,E=s/e/1000;
  return{t:`En la zona elástica de un ensayo, una probeta de <b>${d} mm</b> de diámetro y <b>${L} mm</b> de longitud se alarga <b>${fmt(dL,2)} mm</b> con <b>${F} N</b>. Calcula el módulo de elasticidad.`,
  f:[{l:'Módulo de elasticidad',u:'GPa',a:E}],
  s:`σ = ${F}/${fmt(S,2)} = ${fmt(s,2)} MPa · ε = ${fmt(dL,2)}/${L} = ${fmt(e,5)}<br>E = σ/ε = ${fmt(E*1000,0)} MPa = ${fmt(E,2)} GPa`}},
 ()=>{const d=pick([10,12]),L=pick([50,60]),Lu=L*pick([1.15,1.22,1.3,1.35]),du=d*pick([.5,.6,.7]),A=(Lu-L)/L*100,Z=(1-(du/d)**2)*100;
  return{t:`Una probeta de <b>d₀ = ${d} mm</b> y <b>L₀ = ${L} mm</b> rompe; al juntar los trozos, <b>L<sub>u</sub> = ${fmt(Lu,1)} mm</b> y el diámetro en la rotura es <b>${fmt(du,1)} mm</b>. Calcula el alargamiento de rotura y la estricción.`,
  f:[{l:'Alargamiento A',u:'%',a:A},{l:'Estricción Z',u:'%',a:Z}],
  s:`A = (${fmt(Lu,1)} − ${L})/${L}·100 = ${fmt(A,1)} %<br>Z = (S₀ − S<sub>u</sub>)/S₀·100 = (1 − (${fmt(du,1)}/${d})²)·100 = ${fmt(Z,1)} %`}},
 ()=>{const d=pick([10,12,16,20]),Fe=pick([18000,20000,25000,30000]),Fm=Math.round(Fe*pick([1.3,1.5,1.6])/100)*100,S=PI*d*d/4;
  return{t:`En el ensayo de una probeta de <b>${d} mm</b> de diámetro, el límite elástico se alcanza con <b>${Fe} N</b> y la carga máxima es de <b>${Fm} N</b>. Calcula σₑ y σᵣ.`,
  f:[{l:'Límite elástico',u:'MPa',a:Fe/S},{l:'Resistencia a la tracción',u:'MPa',a:Fm/S}],
  s:`S₀ = ${fmt(S,2)} mm² · σₑ = ${Fe}/${fmt(S,2)} = ${fmt(Fe/S,1)} MPa · σᵣ = ${Fm}/${fmt(S,2)} = ${fmt(Fm/S,1)} MPa`}}],
dureza:[
 ()=>{const D=10,K=pick([30,10]),P=K*D*D,d=pick(K===30?[3.5,3.8,4,4.2,4.5]:[3.2,3.6,4,4.4]),HB=2*P/(PI*D*(D-Math.sqrt(D*D-d*d)));
  return{t:`En un ensayo Brinell con bola de <b>${D} mm</b> y constante <b>K = ${K}</b> se mide una huella de <b>${fmt(d,2)} mm</b>. Calcula la carga y la dureza.`,
  f:[{l:'Carga P',u:'kp',a:P},{l:'Dureza',u:'HB',a:HB}],
  s:`P = K·D² = ${K}·${D}² = ${P} kp<br>HB = 2·${P}/[π·${D}·(${D} − √(${D}² − ${fmt(d,2)}²))] = ${fmt(HB,1)}`}},
 ()=>{const P=pick([10,30,50]),a=pick([.3,.4,.45,.5]),b=a+pick([0,.01,.02]),d=(a+b)/2,HV=1.8544*P/(d*d);
  return{t:`Un ensayo Vickers con <b>${P} kp</b> deja una huella de diagonales <b>${fmt(a,2)} mm</b> y <b>${fmt(b,2)} mm</b>. Calcula la dureza.`,
  f:[{l:'Dureza',u:'HV',a:HV}],s:`d = (${fmt(a,2)} + ${fmt(b,2)})/2 = ${fmt(d,3)} mm · HV = 1,8544·${P}/${fmt(d,3)}² = ${fmt(HV,1)}`}},
 ()=>{const sc=pick(['C','B']),e=sc==='C'?pick([.06,.07,.08,.1]):pick([.05,.08,.1,.12]),base=sc==='C'?100:130;
  return{t:`En un ensayo Rockwell <b>HR${sc}</b>, la penetración permanente es <b>e = ${fmt(e,3)} mm</b>. Calcula la dureza.`,
  f:[{l:'Dureza',u:'HR'+sc,a:base-e/.002}],s:`HR${sc} = ${base} − e/0,002 = ${base} − ${fmt(e,3)}/0,002 = ${fmt(base-e/.002,1)}`}},
 ()=>{const HB=pick([150,180,200,250]),D=pick([5,10]),K=30,P=K*D*D,k=2*P/(PI*D*HB),d=Math.sqrt(D*D-(D-k)**2);
  return{t:`Un acero de <b>${HB} HB</b> se ensaya con bola de <b>${D} mm</b> y K = 30. ¿Qué diámetro de huella se medirá? ¿Entre qué valores debe estar para que el ensayo sea válido (límite superior)?`,
  f:[{l:'Diámetro de la huella',u:'mm',a:d},{l:'Límite superior 0,6·D',u:'mm',a:.6*D}],
  s:`P = 30·${D}² = ${P} kp · D − √(D² − d²) = 2P/(π·D·HB) = ${fmt(k,4)} mm ⇒ d = √(D² − (D − ${fmt(k,4)})²) = ${fmt(d,3)} mm<br>Debe cumplir ${fmt(.25*D,2)} ≤ d ≤ ${fmt(.6*D,2)} mm`}}],
charpy:[
 ()=>{const m=pick([20,22,25,30]),L=pick([.8,.85,.9]),a=pick([140,150,160]),b=pick([40,55,70,85,100]),E=m*9.81*L*(Math.cos(rad(b))-Math.cos(rad(a)));
  return{t:`Un péndulo de Charpy de <b>${m} kg</b> y <b>${fmt(L,2)} m</b> se suelta desde <b>α = ${a}°</b> y sube hasta <b>β = ${b}°</b> (desde la vertical de reposo). Calcula la energía absorbida y la resiliencia (entalla en V, S = 80 mm²).`,
  f:[{l:'Energía absorbida',u:'J',a:E},{l:'Resiliencia',u:'J/cm²',a:E/.8}],
  s:`E = m·g·L·(cos β − cos α) = ${m}·9,81·${fmt(L,2)}·(cos ${b}° − cos ${a}°) = ${fmt(E,2)} J<br>ρ = ${fmt(E,2)}/0,8 cm² = ${fmt(E/.8,2)} J/cm²`}},
 ()=>{const m=pick([20,25]),L=pick([.8,1]),h0=pick([1.2,1.4,1.5]),h1=pick([.3,.5,.7]),E=m*9.81*(h0-h1);
  return{t:`La maza de un péndulo de <b>${m} kg</b> cae desde <b>${fmt(h0,2)} m</b> de altura y, tras romper una probeta con entalla en U (S = 50 mm²), sube hasta <b>${fmt(h1,2)} m</b>. Calcula la energía absorbida y la resiliencia en J/mm².`,
  f:[{l:'Energía absorbida',u:'J',a:E},{l:'Resiliencia',u:'J/mm²',a:E/50}],
  s:`E = m·g·(h − h′) = ${m}·9,81·(${fmt(h0,2)} − ${fmt(h1,2)}) = ${fmt(E,2)} J · ρ = ${fmt(E,2)}/50 = ${fmt(E/50,3)} J/mm²`}},
 ()=>{const m=pick([20,25,30]),L=pick([.8,.9,1]),a=pick([140,150,160]),E=m*9.81*L*(1-Math.cos(rad(a))),Ea=pick([60,90,120,150]),b=Math.acos(Math.cos(rad(a))+Ea/(m*9.81*L))*180/PI;
  return{t:`Un péndulo de <b>${m} kg</b> y <b>${fmt(L,2)} m</b> se suelta desde <b>α = ${a}°</b>. ¿Qué energía tiene al soltarlo? Si la probeta absorbe <b>${Ea} J</b>, ¿hasta qué ángulo β subirá?`,
  f:[{l:'Energía inicial',u:'J',a:E},{l:'Ángulo final β',u:'°',a:b}],
  s:`E₀ = m·g·L·(1 − cos α) = ${fmt(E,2)} J<br>cos β = cos α + E/(m·g·L) = ${fmt(Math.cos(rad(a)),4)} + ${Ea}/${fmt(m*9.81*L,2)} ⇒ β = ${fmt(b,1)}°`}}],
tratamientos:[
 ()=>{const e1=pick([.5,.6,.8,1]),t1=pick([4,6,8]),k=pick([2,3,4]),t2=t1*k*k;
  return{t:`En una cementación se consigue una capa de <b>${fmt(e1,1)} mm</b> en <b>${t1} h</b>. Si la profundidad crece con la raíz del tiempo, ¿cuántas horas hacen falta para una capa ${k} veces más profunda? ¿Qué espesor se alcanza en ese tiempo?`,
  f:[{l:'Tiempo',u:'h',a:t2},{l:'Espesor',u:'mm',a:e1*k}],
  s:`e = k·√t ⇒ e₂/e₁ = √(t₂/t₁) ⇒ t₂ = t₁·${k}² = ${t1}·${k*k} = ${t2} h · e₂ = ${fmt(e1*k,1)} mm`}},
 ()=>{const e1=pick([.2,.3,.4]),t1=pick([10,16,25]),t2=pick([36,49,64,100]),e2=e1*Math.sqrt(t2/t1);
  return{t:`Una nitruración de <b>${t1} h</b> deja una capa de <b>${fmt(e1,2)} mm</b>. ¿Qué espesor se obtendrá con <b>${t2} h</b>?`,
  f:[{l:'Espesor',u:'mm',a:e2}],s:`e₂ = e₁·√(t₂/t₁) = ${fmt(e1,2)}·√(${t2}/${t1}) = ${fmt(e2,3)} mm`}}],
calculos:[
 ()=>{const sig=pick([150,200,250,300]),n=pick([1.5,2,2.5,3]),F=pick([20000,30000,50000]),S=F/(sig/n),d=Math.sqrt(4*S/PI);
  return{t:`Un tirante debe soportar <b>${F} N</b>. El acero tiene σₑ = <b>${sig} MPa</b> y se usa un coeficiente de seguridad <b>n = ${fmt(n,1)}</b>. Calcula la tensión de trabajo y el diámetro mínimo.`,
  f:[{l:'Tensión de trabajo',u:'MPa',a:sig/n},{l:'Diámetro mínimo',u:'mm',a:d}],
  s:`σ<sub>t</sub> = σₑ/n = ${sig}/${fmt(n,1)} = ${fmt(sig/n,2)} MPa · S = F/σ<sub>t</sub> = ${fmt(S,2)} mm² ⇒ d = √(4S/π) = ${fmt(d,2)} mm`}},
 ()=>{const N=pick([2000,3000,5000,10000]),HBkp=pick([150,200,250]);
  return{t:`Expresa una fuerza de <b>${N} N</b> en kp y una dureza de <b>${HBkp} kp/mm²</b> en MPa (g = 9,81 m/s²).`,
  f:[{l:'Fuerza',u:'kp',a:N/9.81},{l:'Dureza',u:'MPa',a:HBkp*9.81}],
  s:`${N}/9,81 = ${fmt(N/9.81,2)} kp · ${HBkp}·9,81 = ${fmt(HBkp*9.81,1)} MPa (N/mm²)`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'estructura',
 evauIntro:'<p>En la PAU de Castilla-La Mancha los materiales aparecen en el <b>Ejercicio 4, competencial y obligatorio</b> (en el modelo de 2025-26, el cable de un puente colgante: tensión máxima, deformación permanente y alargamiento unitario; en 2026-27 son el bloque 1, que también puede salir como ejercicio con opciones). Aquí tienes cuatro variantes con contexto real (tracción, Hooke, Brinell y Charpy) y datos aleatorios. Cada resultado numérico lleva su <b>selector de unidad</b>: se corrige el valor convertido y se cuentan los errores de unidades con el criterio de la UCLM.</p>',
 evauTag:'4 variantes',evauHint:'Resuelve el ejercicio como en el examen, con fórmulas y unidades. ',tolNote:'Se admite un 1 % de error. '};
};
