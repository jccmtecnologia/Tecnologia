/* ===== Retos y test · configuración y generadores del laboratorio de materiales y fabricación ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'propiedades',n:'1 · Propiedades',ic:'🧪'},{k:'seleccion',n:'2 · Selección',ic:'⚖️'},{k:'ciclo',n:'3 · Ciclo de vida',ic:'♻️'},{k:'calidad',n:'4 · Calidad',ic:'📏'},{k:'fabricacion',n:'5 · Fabricación',ic:'🏭'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',propiedades:'Simulación 1 · Propiedades y clasificación',seleccion:'Simulación 2 · Selección de materiales',ciclo:'Simulación 3 · Ciclo de vida',calidad:'Simulación 4 · Control de calidad y metrología',fabricacion:'Simulación 5 · Fabricación digital y seguridad',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,propiedades:3,seleccion:3,ciclo:3,calidad:3,fabricacion:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const M=id=>MAT.get(id),nom=id=>M(id).n.split(' (')[0];
const CH={
propiedades:[
 ()=>{const id=pick(['acero','aluminio','cobre','pla','abs','pino','vidrio']),V=pick([50,120,250,400,800]),x=MAT.pieza(id,V),m=M(id);
  return{t:`Una pieza de <b>${nom(id)}</b> (ρ = ${nf(m.rho,0)} kg/m³, ${nf(m.precio,2)} €/kg) tiene un volumen de <b>${V} cm³</b>. Calcula su masa (kg) y el coste del material (€).`,
  f:[{l:'Masa',u:'kg',a:x.masa},{l:'Coste',u:'€',a:x.coste}],s:`m = ρ·V = ${nf(m.rho,0)}·${V}·10⁻⁶ = ${nf(x.masa,4)} kg · coste = ${nf(x.masa,4)}·${nf(m.precio,2)} = ${nf(x.coste,3)} €`}},
 ()=>{const id=pick(['acero','aluminio','titanio','cfrp','gfrp','pino','alumina']),x=MAT.props(id);
  return{t:`El <b>${nom(id)}</b> tiene ρ = ${nf(x.rho,0)} kg/m³, E = ${nf(x.E,1)} GPa y σ = ${nf(x.sy,0)} MPa. Calcula su rigidez específica E/ρ (MJ/kg) y su resistencia específica σ/ρ (kJ/kg).`,
  f:[{l:'E/ρ',u:'MJ/kg',a:x.Esp},{l:'σ/ρ',u:'kJ/kg',a:x.Ssp}],s:`E/ρ = ${nf(x.E,1)}·1000/${nf(x.rho,0)} = ${nf(x.Esp,3)} MJ/kg · σ/ρ = ${nf(x.sy,0)}·1000/${nf(x.rho,0)} = ${nf(x.Ssp,3)} kJ/kg`}},
 ()=>{const id=pick(['acero','aluminio','cobre','pead','pino']),kg=pick([0.5,1,2,5]),m=M(id),V=kg/m.rho*1e6;
  return{t:`¿Qué volumen ocupan <b>${nf(kg,1)} kg</b> de <b>${nom(id)}</b> (ρ = ${nf(m.rho,0)} kg/m³)? Calcula también su huella con ${nf(m.co2,2)} kg CO₂e/kg.`,
  f:[{l:'Volumen',u:'cm³',a:V},{l:'Huella',u:'kg CO₂e',a:kg*m.co2}],s:`V = m/ρ = ${nf(kg,1)}/${nf(m.rho,0)} m³ = ${nf(V,2)} cm³ · huella = ${nf(kg,1)}·${nf(m.co2,2)} = ${nf(kg*m.co2,3)} kg CO₂e`}}],
seleccion:[
 ()=>{const id=pick(['acero','aluminio','titanio','cfrp']),F=pick([5,10,20,30]),L=pick([1,2,3]),d=pick([1,2]),n=pick([1.5,2,2.5]),x=MAT.tirante({id,F,L,d,n}),m=M(id);
  return{t:`Un tirante de <b>${nom(id)}</b> (σ = ${nf(m.sy,0)} MPa, E = ${nf(m.E,0)} GPa) de <b>${L} m</b> soporta <b>${F} kN</b> con n = <b>${nf(n,1)}</b> y un alargamiento máximo de <b>${d} mm</b>. Calcula la sección por resistencia y por rigidez (mm²).`,
  f:[{l:'A por resistencia',u:'mm²',a:x.Ar},{l:'A por rigidez',u:'mm²',a:x.Ak}],s:`A<sub>r</sub> = ${nf(n,1)}·${F*1000}/${nf(m.sy,0)} = ${nf(x.Ar,2)} mm² · A<sub>k</sub> = ${F*1000}·${L*1000}/(${nf(m.E*1000,0)}·${d}) = ${nf(x.Ak,2)} mm² · manda la ${x.manda}`}},
 ()=>{const id=pick(['acero','aluminio']),F=pick([10,15,20]),L=2,d=1,n=2,x=MAT.tirante({id,F,L,d,n}),m=M(id);
  return{t:`Un tirante de <b>${nom(id)}</b> (σ = ${nf(m.sy,0)} MPa, E = ${nf(m.E,0)} GPa, ρ = ${nf(m.rho,0)} kg/m³) de 2 m soporta <b>${F} kN</b> con n = 2 y δ = 1 mm. Calcula la sección necesaria (mm²) y su masa (kg).`,
  f:[{l:'Sección',u:'mm²',a:x.A},{l:'Masa',u:'kg',a:x.masa}],s:`A = máx(${nf(x.Ar,2)}; ${nf(x.Ak,2)}) = ${nf(x.A,2)} mm² · m = ${nf(m.rho,0)}·${nf(x.A,2)}·10⁻⁶·2 = ${nf(x.masa,3)} kg`}},
 ()=>{const id=pick(['pino','aluminio','acero']),F=pick([100,200,300]),L=pick([300,400,500]),d=pick([1,2,3]),x=MAT.voladizo({id,F,L,d,n:2}),m=M(id);
  return{t:`Una ménsula cuadrada de <b>${nom(id)}</b> (E = ${nf(m.E,0)} GPa) de <b>${L} mm</b> lleva <b>${F} N</b> en el extremo y su flecha no debe pasar de <b>${d} mm</b>. Calcula el lado mínimo por rigidez b = ⁴√(4·F·L³/(E·δ)) (mm).`,
  f:[{l:'Lado por rigidez',u:'mm',a:x.bk}],s:`b = ⁴√(4·${F}·${L}³/(${nf(m.E*1000,0)}·${d})) = ${nf(x.bk,3)} mm`}}],
ciclo:[
 ()=>{const id=pick(['aluminio','acero','pla','abs']),m=pick([1,2,5]),r=pick([.25,.5,.75]),x=M(id),h=m*((1-r)*x.co2+r*x.co2*x.krec);
  return{t:`Un producto lleva <b>${m} kg</b> de <b>${nom(id)}</b> (${nf(x.co2,2)} kg CO₂e/kg; el reciclado emite el ${nf(x.krec*100,0)} %) con un <b>${nf(r*100,0)} %</b> de material reciclado. Calcula la huella de la materia prima con y sin reciclado (kg CO₂e).`,
  f:[{l:'Sin reciclado',u:'kg CO₂e',a:m*x.co2},{l:'Con reciclado',u:'kg CO₂e',a:h}],s:`sin reciclado = ${m}·${nf(x.co2,2)} = ${nf(m*x.co2,3)} kg · con reciclado = ${m}·[${nf(1-r,2)}·${nf(x.co2,2)} + ${nf(r,2)}·${nf(x.co2*x.krec,3)}] = ${nf(h,3)} kg`}},
 ()=>{const P=pick([5,10,40,100]),h=pick([500,1000,2000]),a=pick([3,5,10]),f=pick([.1,.15,.25]),E=P*h*a/1000;
  return{t:`Un aparato de <b>${P} W</b> funciona <b>${h} h</b> al año durante <b>${a} años</b>, con una red de <b>${nf(f,2)} kg CO₂e/kWh</b>. Calcula la energía consumida (kWh) y la huella de la fase de uso (kg CO₂e).`,
  f:[{l:'Energía',u:'kWh',a:E},{l:'Huella de uso',u:'kg CO₂e',a:E*f}],s:`E = ${P}·${h}·${a}/1000 = ${nf(E,2)} kWh · huella = ${nf(E,2)}·${nf(f,2)} = ${nf(E*f,3)} kg CO₂e`}},
 ()=>{const m=pick([2,5,20]),D=pick([500,1500,8000]),k=pick(['camion','barco','avion']),t=MAT.TRANS[k],v=m/1000*D*t[1];
  return{t:`Un producto de <b>${m} kg</b> recorre <b>${D} km</b> en <b>${t[0].toLowerCase()}</b> (${nf(t[1],3)} kg CO₂e por tonelada y kilómetro). Calcula la huella del transporte (kg CO₂e).`,
  f:[{l:'Huella del transporte',u:'kg CO₂e',a:v}],s:`huella = (${m}/1000)·${D}·${nf(t[1],3)} = ${nf(v,4)} kg CO₂e`}}],
calidad:[
 ()=>{const t=pick([.05,.1]),s=pick([.008,.01,.015]),dx=pick([0,.005,.01,-.01]),me=20+dx,Cp=2*t/(6*s),Cpk=Math.min(20+t-me,me-20+t)/(3*s);
  return{t:`Una cota de <b>20 ± ${nf(t,2)} mm</b> se fabrica con una media de <b>${nf(me,3)} mm</b> y una desviación típica de <b>${nf(s,3)} mm</b>. Calcula Cp y Cpk.`,
  f:[{l:'Cp',u:'',a:Cp},{l:'Cpk',u:'',a:Cpk}],s:`Cp = 2·${nf(t,2)}/(6·${nf(s,3)}) = ${nf(Cp,3)} · Cpk = mín(${nf(20+t-me,3)}; ${nf(me-20+t,3)})/(3·${nf(s,3)}) = ${nf(Cpk,3)}`}},
 ()=>{const n=pick([10,20,50]),L0=pick([7,18,36,52,91]),k=pick([3,4,6,7,8,9]),x=MAT.nonio({L0,n,k});
  return{t:`Un pie de rey tiene un nonio de <b>${n} divisiones</b>. El cero del nonio queda pasado el <b>${L0} mm</b> de la regla y coincide la división <b>${k}</b>. Calcula la apreciación y la lectura (mm).`,
  f:[{l:'Apreciación',u:'mm',a:x.a,tol:.0005},{l:'Lectura',u:'mm',a:x.lect,tol:.005}],s:`apreciación = 1/${n} = ${nf(x.a,2)} mm · lectura = ${L0} + ${k}·${nf(x.a,2)} = ${nf(x.lect,2)} mm`}},
 ()=>{const b=pick([10,12.5,25]),xs=pick([[.02,-.01,0,.01,-.02],[.01,.03,-.02,0,-.01],[-.01,.02,.01,-.03,.01]]).map(d=>Math.round((b+d)*1000)/1000),c=MAT.control(xs,b,.05);
  return{t:`Se miden cinco piezas: <b>${xs.map(x=>nf(x,3)).join('; ')}</b> mm. Calcula la media y la desviación típica muestral (mm).`,
  f:[{l:'Media',u:'mm',a:c.me,tol:.0005},{l:'Desviación típica',u:'mm',a:c.s,tol:.0005}],s:`x̄ = ${nf(c.me,4)} mm · s = √[Σ(x − x̄)²/4] = ${nf(c.s,5)} mm`}}],
fabricacion:[
 ()=>{const a=pick([20,30,40]),b=pick([20,30]),c=pick([10,20]),rell=pick([.1,.2,.3]),x=MAT.fdm({forma:'prisma',a,b,c,rell,capa:.2,per:2,ancho:.4,caudal:8,rho:1.24,precio:20,P:120,maq:1.5});
  return{t:`Se imprime un prisma de <b>${a} × ${b} × ${c} mm</b> con 2 perímetros de 0,4 mm y un relleno del <b>${nf(rell*100,0)} %</b>. Con V<sub>paredes</sub> = S·2·0,4, calcula el volumen impreso (cm³) y la masa de PLA (g) con 1,24 g/cm³.`,
  f:[{l:'Volumen impreso',u:'cm³',a:x.Vf/1000},{l:'Masa',u:'g',a:x.masa}],s:`V = ${nf(x.V,0)} mm³ · S = ${nf(x.S,0)} mm² · V<sub>paredes</sub> = ${nf(x.Vp,0)} mm³ · V<sub>impreso</sub> = ${nf(x.Vp,0)} + ${nf(x.V-x.Vp,0)}·${nf(rell,1)} = ${nf(x.Vf,0)} mm³ · m = ${nf(x.masa,3)} g`}},
 ()=>{const Cf1=pick([0,30,120]),cu1=pick([3,5,8]),Cf2=pick([2000,4000,6000]),cu2=pick([.3,.4,.6]),N=(Cf2-Cf1)/(cu1-cu2);
  return{t:`La técnica 1 cuesta <b>${Cf1} €</b> fijos y <b>${nf(cu1,2)} €</b> por pieza; la técnica 2, <b>${Cf2} €</b> de molde y <b>${nf(cu2,2)} €</b> por pieza. Calcula el punto de equilibrio N*.`,
  f:[{l:'N*',u:'piezas',a:N}],s:`N* = (${Cf2} − ${Cf1})/(${nf(cu1,2)} − ${nf(cu2,2)}) = ${nf(N,2)} piezas`}},
 ()=>{const Cf=pick([120,300,4000]),cu=pick([.5,2,8]),N=pick([50,200,1000]),C=Cf+cu*N;
  return{t:`Una técnica tiene <b>${Cf} €</b> de coste fijo y <b>${nf(cu,2)} €</b> por pieza. Calcula el coste total y el coste por pieza de una serie de <b>${N}</b> piezas (€).`,
  f:[{l:'Coste total',u:'€',a:C},{l:'Coste por pieza',u:'€',a:C/N}],s:`C = ${Cf} + ${nf(cu,2)}·${N} = ${nf(C,2)} € · por pieza = ${nf(C,2)}/${N} = ${nf(C/N,3)} €`}}],
calculos:[
 ()=>{const F=pick([2000,5000,8000]),A=pick([20,50,80]),E=pick([69,110,210]),L=pick([500,1000,2000]),s=F/A,dL=s/(E*1000)*L;
  return{t:`Una barra de <b>${A} mm²</b> y <b>${L} mm</b> (E = ${E} GPa) soporta <b>${F} N</b>. Calcula la tensión (MPa) y el alargamiento (mm).`,
  f:[{l:'Tensión',u:'MPa',a:s},{l:'Alargamiento',u:'mm',a:dL,tol:.002}],s:`σ = ${F}/${A} = ${nf(s,2)} MPa · ΔL = σ·L/E = ${nf(s,2)}·${L}/${E*1000} = ${nf(dL,4)} mm`}},
 ()=>{const id=pick(['acero','aluminio','inox']),F=pick([5,10,20,40]),n=pick([1.5,2,3]),m=M(id),A=n*F*1000/m.sy,d=Math.sqrt(4*A/Math.PI);
  return{t:`Una barra redonda de <b>${nom(id)}</b> (σ = ${nf(m.sy,0)} MPa) soporta <b>${F} kN</b> con n = <b>${nf(n,1)}</b>. Calcula la sección (mm²) y el diámetro mínimos (mm).`,
  f:[{l:'Sección',u:'mm²',a:A},{l:'Diámetro',u:'mm',a:d}],s:`A = ${nf(n,1)}·${F*1000}/${nf(m.sy,0)} = ${nf(A,2)} mm² · d = √(4A/π) = ${nf(d,3)} mm`}},
 ()=>{const id=pick(['aluminio','acero','pla']),r=pick([30,50,80]),x=M(id),ah=r/100*(1-x.krec)*100;
  return{t:`Si la huella del <b>${nom(id)}</b> reciclado es el <b>${nf(x.krec*100,0)} %</b> de la del primario, ¿qué porcentaje de la huella de la materia prima se ahorra con un <b>${r} %</b> de contenido reciclado?`,
  f:[{l:'Ahorro',u:'%',a:ah}],s:`ahorro = r·(1 − k<sub>rec</sub>) = ${nf(r/100,2)}·${nf(1-x.krec,2)} = ${nf(ah,2)} %`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'propiedades',tolNote:'Se admite un 1 % de error. '};
};
