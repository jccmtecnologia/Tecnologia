/* ===== Retos y test · configuración y generadores del laboratorio de ciudadanía digital ===== */
LAB.quiz=function(h){
const {pick}=h,ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'bulos',n:'1 · Noticias y bulos',ic:'📰'},{k:'licencias',n:'2 · Licencias',ic:'©️'},{k:'ia',n:'3 · IA y sesgos',ic:'🤖'},{k:'tramites',n:'4 · Trámites y huella',ic:'🧾'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',bulos:'Simulación 1 · Noticias falsas y difusión',licencias:'Simulación 2 · Licencias y propiedad intelectual',ia:'Simulación 3 · Inteligencia artificial y sesgos',tramites:'Simulación 4 · Trámites, comercio y huella',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,bulos:3,licencias:3,ia:2,tramites:2,calculos:2};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const nEl=l=>CIU.elementos(l).length;
const CH={
bulos:[
 ()=>{const k=ri(2,12),p=ri(5,50),n=ri(2,6),d=CIU.difusion(k,p/100,n);return{t:`Un bulo llega a <b>${k}</b> contactos por envío y lo comparte el <b>${p} %</b>. Calcula R y cuántas personas lo ven en la ronda <b>${n}</b>.`,
  f:[{l:'R',u:'',a:d.R},{l:'Personas en la ronda '+n,u:'',a:d.pasos[n-1].ven}],s:`R = ${k} · ${nf(p/100,2)} = ${nf(d.R,3)} · ${k} · ${nf(d.R,3)}^${n-1} = ${nf(d.pasos[n-1].ven,3)}`}},
 ()=>{const k=ri(3,10),p=ri(15,40),v=ri(Math.max(1,Math.ceil((1-1/(k*p/100))*10)+1),9)*10,d=CIU.difusion(k,p/100,1,v/100);return{t:`Un bulo llega a <b>${k}</b> contactos por envío y lo compartiría el <b>${p} %</b>, pero el <b>${v} %</b> lo verifica antes y no lo comparte. Calcula R y el número máximo de personas que lo verán.`,
  f:[{l:'R',u:'',a:d.R},{l:'Máximo de personas',u:'',a:d.limite}],s:`R = ${k} · ${nf(p/100,2)} · ${nf(1-v/100,2)} = ${nf(d.R,3)} · ${k} / (1 − ${nf(d.R,3)}) = ${nf(d.limite,3)}`}},
 ()=>{const k=ri(2,8),p=ri(10,60),n=ri(2,5),d=CIU.difusion(k,p/100,n);return{t:`Con <b>${k}</b> contactos por envío y un <b>${p} %</b> que lo comparte, ¿cuántas personas han visto el bulo en total tras <b>${n}</b> rondas? ¿Y cuántas lo han compartido (incluida la que lo inventó)?`,
  f:[{l:'Lo han visto',u:'',a:d.vistas},{l:'Lo han compartido',u:'',a:d.comparten}],s:`suma de ${k} · R^i con R = ${nf(d.R,3)}: ${nf(d.vistas,3)} · compartido: ${nf(d.comparten,3)}`}}],
licencias:[
 ()=>{const a=pick(CIU.CC),b=pick(CIU.CC),r=CIU.combinar(a,b);return{t:`Se quiere mezclar una obra <b>${CIU.nombreCC(a)}</b> con otra <b>${CIU.nombreCC(b)}</b>. ¿Se puede (1 = sí, 0 = no)? ¿Cuántos elementos (BY, NC, ND, SA) tiene la licencia mínima del resultado (0 si no se puede o si es CC0)?`,
  f:[{l:'¿Se puede?',u:'',a:r.ok?1:0,ex:1},{l:'Elementos',u:'',a:r.ok?nEl(r.res):0,ex:1}],s:r.ok?`sí: ${CIU.nombreCC(r.res)}`:'no: '+r.motivo}},
 ()=>{const com=Math.random()<.5,dv=pick(['1','sa','0']),l=CIU.construir(com,dv!=='0',dv==='sa');return{t:`Una persona ${com?'permite':'no permite'} el uso comercial de su obra y ${dv==='1'?'permite las obras derivadas':dv==='sa'?'permite las obras derivadas si se comparten igual':'no permite obras derivadas'}. ¿Cuántos elementos tiene su licencia y qué posición ocupa en la lista CC0, BY, BY-SA, BY-NC, BY-NC-SA, BY-ND, BY-NC-ND (CC0 = 1)?`,
  f:[{l:'Elementos',u:'',a:nEl(l),ex:1},{l:'Posición',u:'',a:CIU.CC.indexOf(l)+1,ex:1}],s:`${CIU.nombreCC(l)}`}},
 ()=>{const a=pick(CIU.CC.slice(0,5)),b=pick(CIU.CC.slice(0,5)),c=pick(CIU.CC),r1=CIU.combinar(a,b),r=r1.ok?CIU.combinar(r1.res,c):r1;return{t:`Un vídeo mezcla tres obras: <b>${a}</b>, <b>${b}</b> y <b>${c}</b>. ¿Se puede (1 = sí, 0 = no)? ¿Cuántos elementos tiene la licencia mínima del vídeo (0 si no se puede o si es CC0)?`,
  f:[{l:'¿Se puede?',u:'',a:r.ok?1:0,ex:1},{l:'Elementos',u:'',a:r.ok?nEl(r.res):0,ex:1}],s:r.ok?`sí: ${CIU.nombreCC(r.res)}`:'no: '+r.motivo}}],
ia:[
 ()=>{const tp=ri(5,60),fp=ri(1,30),fn=ri(1,30),tn=ri(20,150),m=CIU.metricas({tp,fp,fn,tn});return{t:`Un detector obtiene VP = <b>${tp}</b>, FP = <b>${fp}</b>, FN = <b>${fn}</b> y VN = <b>${tn}</b>. Calcula su precisión y su exhaustividad (en %).`,
  f:[{l:'Precisión',u:'%',a:m.precision*100},{l:'Exhaustividad',u:'%',a:m.exhaustividad*100}],s:`${tp} / ${tp+fp} = ${nf(m.precision*100,2)} % · ${tp} / ${tp+fn} = ${nf(m.exhaustividad*100,2)} %`}},
 ()=>{const tp=ri(5,60),fp=ri(1,30),fn=ri(1,30),tn=ri(20,150),m=CIU.metricas({tp,fp,fn,tn});return{t:`Con VP = <b>${tp}</b>, FP = <b>${fp}</b>, FN = <b>${fn}</b> y VN = <b>${tn}</b>, calcula la exactitud y la tasa de falsos positivos (en %).`,
  f:[{l:'Exactitud',u:'%',a:m.exactitud*100},{l:'Falsos positivos',u:'%',a:m.fpr*100}],s:`(${tp} + ${tn}) / ${m.n} = ${nf(m.exactitud*100,2)} % · ${fp} / ${fp+tn} = ${nf(m.fpr*100,2)} %`}},
 ()=>{const na=ri(40,100),fa=ri(1,8),nb=ri(20,60),fb=ri(5,20);return{t:`Un detector marca como bulo <b>${fa}</b> de <b>${na}</b> mensajes legítimos del grupo A y <b>${fb}</b> de <b>${nb}</b> del grupo B. Calcula la tasa de falsos positivos del grupo B (%) y la brecha B − A (en puntos).`,
  f:[{l:'Falsos positivos B',u:'%',a:fb/nb*100},{l:'Brecha',u:'puntos',a:(fb/nb-fa/na)*100}],s:`B: ${fb} / ${nb} = ${nf(fb/nb*100,2)} % · A: ${fa} / ${na} = ${nf(fa/na*100,2)} % · brecha ${nf((fb/nb-fa/na)*100,2)}`}}],
tramites:[
 ()=>{const c=ri(1,6),p=ri(100,5000)/100,i=pick([21,10,4]),f=CIU.factura([{c,p,iva:i}]);return{t:`Se compran <b>${c}</b> unidades a <b>${nf(p,2)} €</b> sin IVA (IVA del <b>${i} %</b>). Calcula la base imponible y el total.`,
  f:[{l:'Base',u:'€',a:f.base},{l:'Total',u:'€',a:f.total}],s:`${c} · ${nf(p,2)} = ${nf(f.base,2)} € · + ${nf(f.cuota,2)} € de IVA = ${nf(f.total,2)} €`}},
 ()=>{const c1=ri(1,5),p1=ri(100,3000)/100,c2=ri(1,5),p2=ri(500,4000)/100,d=pick([0,5,10,15,20]),f=CIU.factura([{c:c1,p:p1,iva:21},{c:c2,p:p2,iva:4}],d);return{t:`Una compra tiene <b>${c1}</b> artículos a <b>${nf(p1,2)} €</b> (IVA 21 %) y <b>${c2}</b> libros a <b>${nf(p2,2)} €</b> (IVA 4 %), sin IVA y con un <b>${d} %</b> de descuento. Calcula la base imponible y la cuota total de IVA.`,
  f:[{l:'Base',u:'€',a:f.base},{l:'IVA',u:'€',a:f.cuota}],s:f.tipos.map(t=>`${t.iva} %: base ${nf(t.base,2)} €, cuota ${nf(t.cuota,2)} €`).join(' · ')}},
 ()=>{const hh=ri(1,8)/2,k=pick([.05,.08,.1,.15]),g=pick([100,150,200,250]),kwh=hh*365*k;return{t:`Una persona ve <b>${nf(hh,1)} h</b> de vídeo al día. Con un consumo de <b>${nf(k,2)} kWh/h</b> y <b>${g} g CO₂/kWh</b>, ¿cuántos kWh gasta al año y cuántos kg de CO₂ emite?`,
  f:[{l:'Energía',u:'kWh',a:kwh},{l:'Emisiones',u:'kg CO₂',a:kwh*g/1000}],s:`${nf(hh,1)} · 365 · ${nf(k,2)} = ${nf(kwh,3)} kWh · · ${g} / 1000 = ${nf(kwh*g/1000,3)} kg`}}],
calculos:[
 ()=>{const p=ri(150,1200),m=ri(40,90),v=ri(2,6);return{t:`Un móvil cuesta <b>${p} €</b> y su fabricación emitió <b>${m} kg CO₂</b>. Si se usa <b>${v}</b> años, ¿cuánto cuesta y cuánto CO₂ supone por año?`,
  f:[{l:'Coste',u:'€/año',a:p/v},{l:'Fabricación',u:'kg/año',a:m/v}],s:`${p} / ${v} = ${nf(p/v,3)} € · ${m} / ${v} = ${nf(m/v,3)} kg`}},
 ()=>{const p=ri(1000,20000)/100,d=pick([5,10,15,20,25,30]),i=pick([21,10,4]),f=CIU.factura([{c:1,p,iva:i}],d),f0=CIU.factura([{c:1,p,iva:i}]);return{t:`Un producto cuesta <b>${nf(p,2)} €</b> sin IVA (IVA del <b>${i} %</b>) y tiene un <b>${d} %</b> de descuento. ¿Cuánto se paga y cuánto se ahorra respecto al precio sin descuento?`,
  f:[{l:'Total',u:'€',a:f.total},{l:'Ahorro',u:'€',a:f0.total-f.total}],s:`${nf(p,2)} · ${nf(1-d/100,2)} · ${nf(1+i/100,2)} = ${nf(f.total,2)} € · ahorro ${nf(f0.total-f.total,2)} €`}},
 ()=>{const k=ri(3,12),p=ri(Math.ceil(100/k)+5,70),R=k*p/100;return{t:`Un bulo llega a <b>${k}</b> contactos por envío y lo comparte el <b>${p} %</b>. Calcula R y el porcentaje mínimo de contactos que debería verificarlo antes para que se apague.`,
  f:[{l:'R',u:'',a:R},{l:'Verificar más del',u:'%',a:(1-1/R)*100}],s:`R = ${nf(R,3)} · (1 − 1 / ${nf(R,3)}) · 100 = ${nf((1-1/R)*100,3)} %`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'bulos',tolNote:'Se admite un 1 % de error. '};
};
