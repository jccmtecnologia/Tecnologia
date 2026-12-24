/* ===== Retos y test · configuración y generadores del laboratorio de tecnología sostenible ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'generacion',n:'1 · Generación',ic:'⚡'},{k:'mercado',n:'2 · Mercado y factura',ic:'📊'},{k:'consumo',n:'3 · Consumo y ahorro',ic:'💡'},{k:'instalaciones',n:'4 · Instalaciones',ic:'🏠'},{k:'autoconsumo',n:'5 · Autoconsumo',ic:'☀️'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',generacion:'Simulación 1 · Centrales de generación',mercado:'Simulación 2 · Mercado eléctrico y factura',consumo:'Simulación 3 · Consumo sostenible y ahorro',instalaciones:'Simulación 4 · Instalaciones de la vivienda',autoconsumo:'Simulación 5 · Autoconsumo fotovoltaico',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,generacion:3,mercado:3,consumo:3,instalaciones:3,autoconsumo:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const CH={
generacion:[
 ()=>{const Q=pick([15,25,40,60,90]),H=pick([30,50,80,120,200]),eta=pick([.85,.88,.9]),h=pick([2000,2500,3000,3500]),r=SOS.central({tipo:'hidraulica',Q,H,eta,horas:h});
  return{t:`Una central hidráulica turbina <b>${Q} m³/s</b> con un salto neto de <b>${H} m</b> y un rendimiento del <b>${nf(eta*100,0)} %</b>. Funciona <b>${h} horas</b> equivalentes al año. Calcula su potencia (MW) y su energía anual (GWh).`,
  f:[{l:'Potencia',u:'MW',a:r.P},{l:'Energía',u:'GWh',a:r.E}],s:`P = 1000·9,81·${Q}·${H}·${nf(eta,2)} = ${nf(r.P,3)} MW · E = ${nf(r.P,3)}·${h}/1000 = ${nf(r.E,3)} GWh`}},
 ()=>{const D=pick([60,80,100,120]),v=pick([6,7,8,9,10]),Cp=pick([.35,.4,.45]),Pv=0.5*1.225*Math.PI*D*D/4*v**3/1e6;
  return{t:`Un aerogenerador de <b>${D} m</b> de diámetro recibe viento de <b>${v} m/s</b> y su coeficiente de potencia es <b>${nf(Cp*100,0)} %</b> (no llega a su potencia nominal). Calcula la potencia del viento y la potencia eléctrica (MW).`,
  f:[{l:'Potencia del viento',u:'MW',a:Pv},{l:'Potencia eléctrica',u:'MW',a:Cp*Pv}],s:`P<sub>viento</sub> = ½·1,225·π·${D}²/4·${v}³ = ${nf(Pv,3)} MW · P = ${nf(Cp,2)}·${nf(Pv,3)} = ${nf(Cp*Pv,3)} MW`}},
 ()=>{const comb=pick(['gas','carbon']),P=pick([200,300,400,500]),eta=comb==='gas'?pick([.5,.55,.58]):pick([.35,.38,.4]),h=pick([2000,3000,4000]),r=SOS.central({tipo:'termica',comb,P,eta,horas:h}),f=SOS.COMB[comb].f;
  return{t:`Una central de <b>${comb==='gas'?'ciclo combinado de gas':'carbón'}</b> de <b>${P} MW</b> y rendimiento <b>${nf(eta*100,0)} %</b> funciona ${h} horas equivalentes. Su combustible emite <b>${nf(f,3)} t CO₂/MWh</b>. Calcula la energía primaria (GWh) y las emisiones (kt CO₂).`,
  f:[{l:'Energía primaria',u:'GWh',a:r.Eprim},{l:'Emisiones',u:'kt',a:r.co2}],s:`E = ${P}·${h}/1000 = ${nf(r.E,2)} GWh · E<sub>primaria</sub> = ${nf(r.E,2)}/${nf(eta,2)} = ${nf(r.Eprim,3)} GWh · CO₂ = ${nf(r.Eprim,3)}·${nf(f,3)} = ${nf(r.co2,3)} kt`}}],
mercado:[
 ()=>{const gas=pick([20,35,50,80]),co2=pick([0,40,70,100]),p=(gas+co2*0.202)/SOS.ETA_CC;
  return{t:`Un ciclo combinado (η = 55 %, 0,202 t CO₂ por MWh de gas) compra el gas a <b>${gas} €/MWh</b> y los derechos de CO₂ a <b>${co2} €/t</b>. ¿A qué precio mínimo debe ofertar cada MWh eléctrico? ¿Qué parte se debe al CO₂ (€/MWh)?`,
  f:[{l:'Precio de oferta',u:'€/MWh',a:p},{l:'Parte del CO₂',u:'€/MWh',a:co2*0.202/SOS.ETA_CC}],s:`(${gas} + ${co2}·0,202)/0,55 = ${nf(p,2)} €/MWh · CO₂: ${nf(co2*0.202/SOS.ETA_CC,2)} €/MWh`}},
 ()=>{const Pc=pick([3.3,4.6,5.75]),E=pick([180,250,320,400]),pu=pick([.2,.3,.4]),va=pick([.3,.4,.5]),r=SOS.factura({Pc,E,pu,va,d:0});
  return{t:`Una vivienda tiene <b>${nf(Pc,2)} kW</b> contratados y consume <b>${E} kWh</b> en 30 días: ${nf(pu*100,0)} % en punta (0,20 €/kWh), ${nf(va*100,0)} % en valle (0,09 €/kWh) y el resto en llano (0,13 €/kWh). Potencia: 0,08 €/kW·día. Calcula el término de energía y el término de potencia (€).`,
  f:[{l:'Término de energía',u:'€',a:r.te},{l:'Término de potencia',u:'€',a:r.tp}],s:`energía = ${nf(E*pu,1)}·0,20 + ${nf(E*(1-pu-va),1)}·0,13 + ${nf(E*va,1)}·0,09 = ${nf(r.te,2)} € · potencia = ${nf(Pc,2)}·0,08·30 = ${nf(r.tp,2)} €`}},
 ()=>{const tp=pick([8,10,12]),te=pick([30,40,55,70]),iee=(tp+te)*0.051127,alq=0.81,iva=(tp+te+iee+alq)*0.21;
  return{t:`En una factura, el término de potencia es <b>${tp} €</b> y el de energía <b>${te} €</b>. El impuesto eléctrico es el 5,1127 % de su suma, el contador cuesta 0,81 € y el IVA es del 21 %. Calcula el impuesto eléctrico y el total (€).`,
  f:[{l:'Impuesto eléctrico',u:'€',a:iee},{l:'Total',u:'€',a:(tp+te+iee+alq)*1.21}],s:`impuesto = ${tp+te}·0,051127 = ${nf(iee,3)} € · base = ${nf(tp+te+iee+alq,3)} € · total = base·1,21 = ${nf((tp+te+iee+alq)*1.21,2)} €`}}],
consumo:[
 ()=>{const ks=['incandescente','halogena','compacta'],a=pick(ks),n=pick([6,8,10,12,15]),h=pick([2,3,4,5,6]),pr=pick([.12,.15,.18,.2]),r=SOS.lamparas({a,b:'led',n,h,pr,f:.15}),A=SOS.LAMP[a];
  return{t:`Se cambian <b>${n}</b> lámparas ${{incandescente:'incandescentes',halogena:'halógenas',compacta:'fluorescentes compactas'}[a]} de <b>${nf(A.P,1)} W</b> por LED de 8,5 W (4 € cada una). Están encendidas <b>${h} h</b> al día y la electricidad cuesta <b>${nf(pr,2)} €/kWh</b>. Calcula el ahorro anual (€) y el periodo de retorno (años).`,
  f:[{l:'Ahorro',u:'€/año',a:r.ah},{l:'Retorno',u:'años',a:r.ret}],s:`ahorro = ${n}·(${nf(A.P,1)} − 8,5)·${h}·365/1000·${nf(pr,2)} = ${nf(r.ah,2)} € · retorno = ${nf(r.inv,0)}/${nf(r.ah,2)} = ${nf(r.ret,3)} años`}},
 ()=>{const n=pick([5,8,10,12]),W=pick([1,2,3,5]),h=pick([16,20,22,24]),pr=pick([.15,.2]),r=SOS.espera({n,W,h,pr,f:.15});
  return{t:`En una casa hay <b>${n}</b> aparatos en espera de <b>${W} W</b> cada uno durante <b>${h} h</b> al día. Con la luz a ${nf(pr,2)} €/kWh, ¿cuánta energía (kWh/año) y cuánto dinero (€/año) se gastan?`,
  f:[{l:'Energía',u:'kWh/año',a:r.E},{l:'Coste',u:'€/año',a:r.c}],s:`E = ${n}·${W}·${h}·365/1000 = ${nf(r.E,2)} kWh · coste = ${nf(r.c,2)} €`}},
 ()=>{const P1=pick([1500,2000,2500]),P2=pick([400,600,800]),h=pick([500,800,1000,1200]),pr=pick([.15,.2]),f=pick([.12,.15,.2]),dE=(P1-P2)*h/1000;
  return{t:`Un equipo de <b>${P1} W</b> se sustituye por otro de <b>${P2} W</b> que hace lo mismo. Funciona <b>${h} h</b> al año. Con un factor de emisión de <b>${nf(f,2)} kg CO₂/kWh</b>, calcula la energía ahorrada (kWh/año) y el CO₂ evitado (kg/año).`,
  f:[{l:'Energía ahorrada',u:'kWh/año',a:dE},{l:'CO₂ evitado',u:'kg/año',a:dE*f}],s:`ΔE = (${P1} − ${P2})·${h}/1000 = ${nf(dE,2)} kWh · CO₂ = ${nf(dE,2)}·${nf(f,2)} = ${nf(dE*f,2)} kg`}}],
instalaciones:[
 ()=>{const P=pick([1500,2000,2300,3000,3450]),L=pick([10,15,20,25]),S=pick([1.5,2.5,4]),r=SOS.circuito({c:'C2',P,L,S,fp:1});
  return{t:`Un receptor resistivo de <b>${P} W</b> a 230 V está al final de un circuito de <b>${L} m</b> con cable de cobre de <b>${nf(S,1)} mm²</b> (γ = 48 m/Ω·mm²). Calcula la intensidad (A) y la caída de tensión (%).`,
  f:[{l:'Intensidad',u:'A',a:r.I},{l:'Caída de tensión',u:'%',a:r.pct}],s:`I = ${P}/230 = ${nf(r.I,3)} A · ΔU = 2·${L}·${nf(r.I,3)}/(48·${nf(S,1)}) = ${nf(r.dU,3)} V = ${nf(r.pct,3)} %`}},
 ()=>{const U=pick([.4,.6,.8,1.2,1.6]),A=pick([150,200,250,300]),GD=pick([1200,1600,2000,2500]),sis=pick(['gas','bomba','electrico']),S=SOS.SIST[sis],Q=U*A*GD*24/1000;
  return{t:`Una vivienda tiene U = <b>${nf(U,1)} W/m²·K</b>, A = <b>${A} m²</b> y está en un lugar de <b>${GD} grados-día</b>. La calefacción es de tipo «${S.n.toLowerCase()}» (${sis==='bomba'?'COP':'η'} = ${nf(S.r,2)}). Calcula la demanda de calefacción y la energía final (kWh/año).`,
  f:[{l:'Demanda',u:'kWh/año',a:Q},{l:'Energía final',u:'kWh/año',a:Q/S.r}],s:`Q = ${nf(U,1)}·${A}·${GD}·24/1000 = ${nf(Q,1)} kWh · E = ${nf(Q,1)}/${nf(S.r,2)} = ${nf(Q/S.r,1)} kWh`}},
 ()=>{const L=pick([80,100,120,150,200]),fs=pick([.4,.5,.6,.7]),Qa=L*4.18*45*365/3600;
  return{t:`Una familia gasta <b>${L} L/día</b> de agua caliente calentada de 10 a 55 °C. Unos captadores solares cubren el <b>${nf(fs*100,0)} %</b>. Calcula la energía anual del ACS y la que aporta el sol (kWh/año).`,
  f:[{l:'Energía del ACS',u:'kWh/año',a:Qa},{l:'Aporte solar',u:'kWh/año',a:Qa*fs}],s:`Q = ${L}·4,18·45·365/3600 = ${nf(Qa,1)} kWh · solar = ${nf(Qa,1)}·${nf(fs,2)} = ${nf(Qa*fs,1)} kWh`}}],
autoconsumo:[
 ()=>{const kw=pick([2,3,4,5,6]),he=pick([1300,1450,1600,1750]),s=pick([.35,.45,.55]),C=pick([3000,3500,4500]),r=SOS.autoconsumo({kw,he,C,s,pc:.15,pe:.05,ci:1200});
  return{t:`Una instalación de <b>${kw} kWp</b> produce <b>${he} kWh/kWp</b> al año y la vivienda autoconsume el <b>${nf(s*100,0)} %</b> de esa producción. El consumo anual es de ${C} kWh. Calcula la energía autoconsumida y los excedentes (kWh).`,
  f:[{l:'Autoconsumida',u:'kWh',a:r.auto},{l:'Excedentes',u:'kWh',a:r.exc}],s:`producción = ${kw}·${he} = ${nf(r.prod,0)} kWh · autoconsumo = mín(${nf(r.prod*s,1)}, ${C}) = ${nf(r.auto,1)} kWh · excedentes = ${nf(r.exc,1)} kWh`}},
 ()=>{const auto=pick([1500,2000,2500]),exc=pick([1000,2000,3000]),pc=pick([.14,.16,.18]),pe=pick([.04,.05,.06]),red=pick([1500,2000,2500]),comp=Math.min(exc*pe,red*pc),ah=auto*pc+comp;
  return{t:`Una vivienda autoconsume <b>${auto} kWh</b> al año, vierte <b>${exc} kWh</b> de excedentes compensados a ${nf(pe,2)} €/kWh y compra <b>${red} kWh</b> a ${nf(pc,2)} €/kWh. Calcula la compensación y el ahorro anual (€).`,
  f:[{l:'Compensación',u:'€',a:comp},{l:'Ahorro',u:'€',a:ah}],s:`compensación = mín(${exc}·${nf(pe,2)}, ${red}·${nf(pc,2)}) = ${nf(comp,2)} € · ahorro = ${auto}·${nf(pc,2)} + ${nf(comp,2)} = ${nf(ah,2)} €`}},
 ()=>{const kw=pick([3,4,5]),ci=pick([1000,1200,1400]),ah=pick([400,500,600,700]),inv=kw*ci;
  return{t:`Una instalación de <b>${kw} kWp</b> cuesta <b>${ci} €/kWp</b> y ahorra <b>${ah} €</b> al año. Calcula el periodo de retorno (años) y el balance a 25 años (€).`,
  f:[{l:'Retorno',u:'años',a:inv/ah},{l:'Balance',u:'€',a:25*ah-inv}],s:`inversión = ${inv} € · retorno = ${inv}/${ah} = ${nf(inv/ah,3)} años · balance = 25·${ah} − ${inv} = ${nf(25*ah-inv,0)} €`}}],
calculos:[
 ()=>{const P=pick([20,50,100,250]),fc=pick([.2,.25,.35,.5,.85]);
  return{t:`Una central de <b>${P} MW</b> tiene un factor de capacidad del <b>${nf(fc*100,0)} %</b>. Calcula sus horas equivalentes y su energía anual (GWh).`,
  f:[{l:'Horas',u:'h',a:fc*8760},{l:'Energía',u:'GWh',a:P*fc*8760/1000}],s:`h = ${nf(fc,2)}·8760 = ${nf(fc*8760,1)} h · E = ${P}·${nf(fc*8760,1)}/1000 = ${nf(P*fc*8760/1000,3)} GWh`}},
 ()=>{const U=pick([.5,.8,1,1.5]),A=pick([150,200,300]),dT=pick([15,20,25]);
  return{t:`Una vivienda con U = <b>${nf(U,1)} W/m²·K</b> y <b>${A} m²</b> de envolvente está a 20 °C con el exterior a ${20-dT} °C. ¿Qué potencia de calefacción necesita (W)? ¿Cuánta energía en 10 h (kWh)?`,
  f:[{l:'Potencia',u:'W',a:U*A*dT},{l:'Energía',u:'kWh',a:U*A*dT*10/1000}],s:`P = ${nf(U,1)}·${A}·${dT} = ${nf(U*A*dT,1)} W · E = ${nf(U*A*dT*10/1000,3)} kWh`}},
 ()=>{const eta=pick([.92,.95,.97]),etr=pick([.95,.97,.98]),etd=pick([.9,.93,.95]);
  return{t:`Una central tiene un rendimiento del <b>${nf(eta*100,0)} %</b>; el transporte, del <b>${nf(etr*100,0)} %</b>, y la distribución, del <b>${nf(etd*100,0)} %</b>. Calcula el rendimiento de la cadena (%) y la energía primaria necesaria para entregar 100 kWh.`,
  f:[{l:'Rendimiento total',u:'%',a:eta*etr*etd*100},{l:'Energía primaria',u:'kWh',a:100/(eta*etr*etd)}],s:`η = ${nf(eta,2)}·${nf(etr,2)}·${nf(etd,2)} = ${nf(eta*etr*etd*100,3)} % · E = 100/${nf(eta*etr*etd,4)} = ${nf(100/(eta*etr*etd),3)} kWh`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'generacion',tolNote:'Se admite un 1 % de error. '};
};
