/* ===== Retos y test · configuración y generadores del laboratorio de tecnología sostenible ===== */
LAB.quiz=function(h){
const {pick}=h,nf=KIT.nf,ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'huella',n:'1 · Huella de carbono',ic:'👣'},{k:'informe',n:'2 · Informe ecosocial',ic:'📝'},{k:'matriz',n:'3 · Matriz de impactos',ic:'🧮'},
 {k:'calculos',n:'Calculadora',ic:'🔢'},{k:'evau',n:'Simulacro PAU',ic:'🎓'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',huella:'Simulación 1 · Huella de carbono',informe:'Simulación 2 · Informe ecosocial',matriz:'Simulación 3 · Matriz de impactos',calculos:'Calculadora',evau:'Simulacro PAU · Cuestiones del bloque G',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,huella:3,informe:4,matriz:3,calculos:2};
const MATS=[['alu',2],['acero',2],['pet',2.5],['vidrio',1],['papel',1],['cobre',4]];
const CH={
huella:[
 ()=>{const [m]=pick(MATS),k=pick([.2,.5,1,1.5,2,4]),t=pick([.5,1,2,5]),d=pick([200,500,800,1500]),mo=pick(['camion','tren','barco']),f=SO.MAT[m][1],ft=SO.TR[mo][1],em=k*f,et=t*d*ft;
  return{t:`Se fabrican piezas con <b>${nf(k,2)} kg</b> de ${SO.MAT[m][0].toLowerCase()} (factor ${nf(f,2)} kg CO₂e/kg) y se envía un lote de <b>${nf(t,2)} t</b> a <b>${d} km</b> en ${SO.TR[mo][0].toLowerCase()} (${nf(ft,3)} kg CO₂e/(t·km)). Calcula la huella del material de una pieza y la del transporte del lote.`,
  f:[{l:'Material',u:'kg CO₂e',a:em},{l:'Transporte',u:'kg CO₂e',a:et}],s:`Material: ${nf(k,2)} × ${nf(f,2)} = ${nf(em,3)} kg CO₂e · transporte: ${nf(t,2)} t × ${d} km × ${nf(ft,3)} = ${nf(et,3)} kg CO₂e`}},
 ()=>{const P=pick([40,60,100,150,500,1000]),hh=pick([2,4,6,8]),d=pick([30,100,365]),fe=pick([.1,.15,.2,.3]),E=P*hh*d/1000;
  return{t:`Un equipo de <b>${P} W</b> funciona <b>${hh} h</b> al día durante <b>${d}</b> días. El factor de emisión de la red es <b>${nf(fe,2)} kg CO₂e/kWh</b>. Calcula la energía y la huella.`,
  f:[{l:'Energía',u:'kWh',a:E},{l:'Huella',u:'kg CO₂e',a:E*fe}],s:`E = ${P} × ${hh} × ${d} = ${nf(P*hh*d,0)} Wh = ${nf(E,2)} kWh · huella = ${nf(E,2)} × ${nf(fe,2)} = ${nf(E*fe,3)} kg CO₂e`}},
 ()=>{const F=pick([.4,.6,.8,1.2,2]),u=pick([1,2,3]),d=pick([10,12,15,20]),n=F*1000/(d-u);
  return{t:`Fabricar, transportar y desechar un vaso reutilizable supone <b>${nf(F,2)} kg CO₂e</b>, y cada lavado <b>${u} g CO₂e</b>. Cada vaso desechable emite <b>${d} g CO₂e</b>. ¿A partir de cuántos usos compensa el reutilizable? ¿Cuánto se ahorra si se usa 500 veces?`,
  f:[{l:'Usos para compensar',u:'',a:n},{l:'Ahorro en 500 usos',u:'kg CO₂e',a:(500*d-F*1000-500*u)/1000,tol:.01}],s:`N = ${nf(F*1000,0)} g / (${d} − ${u}) g = ${nf(n,2)} usos · ahorro = 500·${d} − (${nf(F*1000,0)} + 500·${u}) = ${nf(500*d-F*1000-500*u,0)} g = ${nf((500*d-F*1000-500*u)/1000,3)} kg CO₂e`}}],
informe:[
 ()=>{const v=[...Array(4)].map(()=>[ri(-6,-1),ri(1,6)]),p=[ri(2,8),ri(2,8)],tn=v.reduce((a,[m,i])=>a+m*i,0),tp=p[0]*p[1];
  return{t:`En el informe de un proyecto se valoran cuatro impactos negativos (magnitud/importancia): ${v.map(([m,i])=>`<b>${m}/${i}</b>`).join(', ')} y uno positivo: <b>+${p[0]}/${p[1]}</b>. Calcula la suma de los negativos (M·I), el valor del positivo y el balance.`,
  f:[{l:'Negativos',u:'',a:tn,ex:1},{l:'Positivo',u:'',a:tp,ex:1},{l:'Balance',u:'',a:tn+tp,ex:1}],s:`Negativos: ${v.map(([m,i])=>`(${m})·${i}`).join(' + ')} = ${tn} · positivo: ${p[0]}·${p[1]} = ${tp} · balance = ${tn+tp}`}},
 ()=>{const E=pick([300,500,600,800]),P=pick([300,400,450,550]),hs=pick([1400,1600,1800]),fe=pick([.1,.15,.25]),Ea=P*hs/1000;
  return{t:`Para justificar en un informe una instalación solar, se estudia un panel de <b>${P} W</b> pico que necesitó <b>${E} kWh</b> para fabricarse, en un lugar con <b>${hs}</b> horas solares pico al año. Calcula la producción anual, los años para amortizar su energía y el CO₂ evitado al año (factor ${nf(fe,2)} kg CO₂e/kWh).`,
  f:[{l:'Producción',u:'kWh/año',a:Ea},{l:'Amortización',u:'años',a:E/Ea},{l:'CO₂ evitado',u:'kg/año',a:Ea*fe}],s:`E = ${nf(P/1000,2)} kW × ${hs} h = ${nf(Ea,1)} kWh/año · ${E}/${nf(Ea,1)} = ${nf(E/Ea,3)} años · ${nf(Ea,1)} × ${nf(fe,2)} = ${nf(Ea*fe,2)} kg CO₂e/año`}}],
matriz:[
 ()=>{const v={IN:pick([1,2,4,8]),EX:pick([1,2,4,8]),MO:pick([1,2,4]),PE:pick([1,2,4]),RV:pick([1,2,4]),SI:pick([1,2,4]),AC:pick([1,4]),EF:pick([1,4]),PR:pick([1,2,4]),MC:pick([1,2,4,8])},I=SO.conesa(v),cat=['Compatible','Moderado','Severo','Crítico'].indexOf(SO.conesaCat(I).split(' ')[0]);
  return{t:`Valora con el método de Conesa un impacto negativo con IN = ${v.IN}, EX = ${v.EX}, MO = ${v.MO}, PE = ${v.PE}, RV = ${v.RV}, SI = ${v.SI}, AC = ${v.AC}, EF = ${v.EF}, PR = ${v.PR} y MC = ${v.MC}. ¿Cuánto vale |I|? Indica la categoría con un número: 1 compatible, 2 moderado, 3 severo, 4 crítico.`,
  f:[{l:'|I|',u:'',a:I,ex:1},{l:'Categoría (1-4)',u:'',a:cat+1,ex:1}],s:`I = −(3·${v.IN} + 2·${v.EX} + ${v.MO} + ${v.PE} + ${v.RV} + ${v.SI} + ${v.AC} + ${v.EF} + ${v.PR} + ${v.MC}) = −${I} ⇒ ${SO.conesaCat(I).toLowerCase()} (${cat+1})`}},
 ()=>{const c=[...Array(3)].map(()=>[ri(-8,8)||1,ri(1,8)]),tot=c.reduce((a,[m,i])=>a+m*i,0);
  return{t:`En la columna «Obras» de una matriz de impactos hay tres celdas (magnitud/importancia): ${c.map(([m,i])=>`<b>${m>0?'+':''}${m}/${i}</b>`).join(', ')}. ¿Cuánto vale el total de la columna? ¿Y la celda de mayor valor absoluto?`,
  f:[{l:'Total',u:'',a:tot,ex:1},{l:'Mayor |M·I|',u:'',a:Math.max(...c.map(([m,i])=>Math.abs(m*i))),ex:1}],s:`Total = ${c.map(([m,i])=>`(${m})·${i}`).join(' + ')} = ${tot} · mayor |M·I| = ${Math.max(...c.map(([m,i])=>Math.abs(m*i)))}`}}],
calculos:[
 ()=>{const k=pick([1,2,5,10]),f1=SO.MAT.alu[1],f2=SO.MAT.alur[1];return{t:`¿Cuánto CO₂e se evita al fabricar una pieza de <b>${k} kg</b> con aluminio reciclado (${nf(f2,2)} kg CO₂e/kg) en lugar de primario (${nf(f1,2)} kg CO₂e/kg)? ¿Qué porcentaje supone?`,
  f:[{l:'Ahorro',u:'kg CO₂e',a:k*(f1-f2)},{l:'Porcentaje',u:'%',a:(1-f2/f1)*100}],s:`${k} × (${nf(f1,2)} − ${nf(f2,2)}) = ${nf(k*(f1-f2),2)} kg CO₂e · ${nf(f1-f2,2)}/${nf(f1,2)} = ${nf((1-f2/f1)*100,2)} %`}},
 ()=>{const e=pick([3,4.5,6,9,12]);return{t:`Un trayecto en coche emite <b>${nf(e,1)} kg CO₂e</b>. Si un turismo emite 0,15 kg CO₂e/km, ¿cuántos kilómetros son? ¿Cuánto se evitaría haciendo 200 veces ese trayecto en bicicleta?`,
  f:[{l:'Distancia',u:'km',a:e/.15},{l:'Evitado',u:'kg CO₂e',a:e*200}],s:`${nf(e,1)}/0,15 = ${nf(e/.15,2)} km · 200 × ${nf(e,1)} = ${nf(e*200,1)} kg CO₂e`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'huella',
 evauIntro:'<p>En la PAU de Castilla-La Mancha, el bloque G entra junto a los bloques A y E con un peso de <b>5 sobre 100</b>, y solo con preguntas de teoría: impacto social y ambiental, evaluación de impacto ambiental y evaluación ambiental estratégica. Aquí tienes cuestiones con el formato del examen y algún cálculo de huella y de valoración de impactos.</p>',
 evauTag:'4 variantes',evauHint:'Responde como en el examen: define, clasifica y pon ejemplos. ',tolNote:'Se admite un 1 % de error. '};
};
