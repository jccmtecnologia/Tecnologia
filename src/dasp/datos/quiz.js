/* ===== Retos y test · configuración y generadores del laboratorio de datos y su protección ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'informacion',n:'1 · Dato e información',ic:'🔎'},{k:'bigdata',n:'2 · Big data',ic:'🌊'},{k:'ciencia',n:'3 · Ciencia de datos',ic:'🧪'},{k:'guardar',n:'4 · Guardar',ic:'💾'},{k:'seguridad',n:'5 · Seguridad',ic:'🛡️'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',informacion:'Simulación 1 · Del dato a la información',bigdata:'Simulación 2 · Big data',ciencia:'Simulación 3 · Ciencia de datos',guardar:'Simulación 4 · Guardar en la nube',seguridad:'Simulación 5 · Seguridad y regulación',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,informacion:3,bigdata:3,ciencia:3,guardar:3,seguridad:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const mez=a=>{a=a.slice();const r=[];while(a.length){const x=pick(a);r.push(x);a.splice(a.indexOf(x),1)}return r};
const CH={
informacion:[
 ()=>{const b=[pick([178,179,180]),pick([180,181,182]),pick([179,181,183]),pick([177,180,184])],x=pick([999,0]),m=b.reduce((s,v)=>s+v,0)/4;
  return{t:`Un horno a 180 °C envía cinco lecturas: <b>${mez([...b,x]).join('; ')}</b> °C. Una es un código de error (0 o 999). Calcula la media con las cinco y la media correcta (°C).`,
  f:[{l:'Con las cinco',u:'°C',a:(m*4+x)/5},{l:'Correcta',u:'°C',a:m,tol:.5}],s:`(${b.join(' + ')} + ${x})/5 = ${nf((m*4+x)/5)} · sin el ${x}: ${nf(m)} °C`}},
 ()=>{const n=pick([60,120,240]),v=pick([3,6,9]),f=pick([2,5,8]),ok=n-v-f;
  return{t:`En <b>${n}</b> minutos se espera una lectura por minuto. Hay <b>${v}</b> vacías y <b>${f}</b> con valores imposibles. ¿Cuántas sirven? ¿Cuál es la completitud (%)?`,
  f:[{l:'Válidas',u:'',a:ok,ex:1},{l:'Completitud',u:'%',a:ok/n*100}],s:`${n} − ${v} − ${f} = ${ok} · ${ok}/${n} = ${nf(ok/n*100)} %`}},
 ()=>{const l=mez(DAT.CASOS).slice(0,4),i=pick([0,1,2,3]),N=DAT.FASES.map(f=>f[0]);
  return{t:`Numera las fases del ciclo de vida del dato: 1 captura, 2 almacenamiento, 3 tratamiento, 4 uso, 5 compartición, 6 archivo y 7 eliminación. ¿Qué número corresponde a esta situación? «<b>${l[i][0]}</b>»`,
  f:[{l:'Fase',u:'',a:N.indexOf(l[i][1])+1,ex:1}],s:`Fase ${N.indexOf(l[i][1])+1}: ${DAT.FASES[N.indexOf(l[i][1])][1].toLowerCase()}. ${l[i][2]}`}}],
bigdata:[
 ()=>{const c=pick([1,2,4]),i=pick([10,20,30]),k=pick([200,500,1000]),d=c*i*1440*k/1e6;
  return{t:`<b>${c}</b> ${c===1?'cámara hace':'cámaras hacen'} <b>${i}</b> imágenes por minuto de <b>${k} kB</b> cada una, las 24 horas. ¿Cuántos gigabytes son al día y cuántos terabytes al año (365 días)?`,
  f:[{l:'Al día',u:'GB',a:d},{l:'Al año',u:'TB',a:d*.365}],s:`${c}·${i}·1440·${k}/10⁶ = ${nf(d)} GB · ·365/1000 = ${nf(d*.365)} TB`}},
 ()=>{const a=pick([1,2,5]),b=pick([10,20,45]),c=pick([.5,1,2]),t=a+b+c;
  return{t:`Una planta genera al día <b>${a} GB</b> de lecturas, <b>${b} GB</b> de imágenes y <b>${nf(c)} GB</b> de documentos escaneados. ¿Qué porcentaje es no estructurado? ¿En cuántos días se llena un disco de <b>2 TB</b>?`,
  f:[{l:'No estructurado',u:'%',a:(b+c)/t*100},{l:'Días',u:'',a:2000/t}],s:`(${b} + ${nf(c)})/${nf(t)} = ${nf((b+c)/t*100)} % · 2000/${nf(t)} = ${nf(2000/t)} días`}},
 ()=>{const T=pick([2,4,9]),v=pick([100,200,250]),h=pick([.5,1,2]),t=T*1e6/v/3600;
  return{t:`Hay que leer <b>${T} TB</b> con equipos que leen <b>${v} MB/s</b>. ¿Cuántas horas tarda uno? ¿Cuántos hacen falta en paralelo para acabar en <b>${nf(h)} h</b>?`,
  f:[{l:'Uno solo',u:'h',a:t},{l:'Equipos',u:'',a:Math.ceil(t/h-1e-9),ex:1}],s:`${T}·10⁶/${v}/3600 = ${nf(t)} h · ${nf(t)}/${nf(h)} → ${Math.ceil(t/h-1e-9)}`}}],
ciencia:[
 ()=>{const a=pick([200,300,400]),b=pick([.4,.5,.6]),p=pick([500,800,1000]),x=pick([40,70,120]),e=a+b*p;
  return{t:`El consumo normal es kWh = <b>${a}</b> + <b>${nf(b)}</b> · piezas. Un día se fabrican <b>${p}</b> piezas y se gastan <b>${nf(e+x)} kWh</b>. Calcula el consumo esperado y el exceso.`,
  f:[{l:'Esperado',u:'kWh',a:e},{l:'Exceso',u:'kWh',a:x}],s:`${a} + ${nf(b)}·${p} = ${nf(e)} · ${nf(e+x)} − ${nf(e)} = ${x} kWh`}},
 ()=>{const x=[200,400,600],y=[pick([180,200]),pick([290,310]),pick([400,430])],r=DAT.recta(x.map((p,i)=>({p,k:y[i]})));
  return{t:`Tres días: <b>200</b>, <b>400</b> y <b>600</b> piezas, con <b>${y.join('</b>, <b>')}</b> kWh. Calcula la pendiente y el término fijo de la recta de mínimos cuadrados.`,
  f:[{l:'Pendiente',u:'kWh/pieza',a:r.m,tol:.002},{l:'Fijo',u:'kWh',a:r.o}],s:`x̄ = 400 · ȳ = ${nf(y.reduce((a,b)=>a+b)/3)} · b = ${nf(r.m,4)} · a = ${nf(r.o)}`}},
 ()=>{const s=pick([8,12,15,20]),k=pick([2,3]),ex=mez([10,25,40,55,70,90]).slice(0,5),n=ex.filter(e=>e>k*s).length;
  return{t:`El error típico de un modelo es de <b>${s} kWh</b> y se avisa si el exceso supera <b>${k}</b> errores típicos. Cinco días tienen excesos de <b>${ex.join('; ')}</b> kWh. ¿Cuál es el límite? ¿Cuántos avisos hay?`,
  f:[{l:'Límite',u:'kWh',a:k*s,ex:1},{l:'Avisos',u:'',a:n,ex:1}],s:`${k}·${s} = ${k*s} kWh · superan el límite: ${ex.filter(e=>e>k*s).join('; ')||'ninguno'} (${n})`}}],
guardar:[
 ()=>{const G=pick([1000,2000,5000]),c=pick([1,2,3]),l=pick([5,20,50]),r=DAT.guarda({G,le:l/100,rep:c,cr:0,Y:1,inm:false});
  return{t:`Se guardan <b>${G} GB</b> con <b>${c}</b> ${c===1?'copia':'copias'} y se lee el <b>${l} %</b> al mes. Calcula el coste en el nivel frecuente (0,02 €/GB) y en el esporádico (0,01 €/GB más 0,01 €/GB leído).`,
  f:[{l:'Frecuente',u:'€/mes',a:r.o.cal},{l:'Esporádico',u:'€/mes',a:r.o.fri}],s:`${G}·${c}·0,02 = ${nf(r.o.cal)} € · ${G}·${c}·0,01 + ${G*l/100}·0,01 = ${nf(r.o.fri)} €`}},
 ()=>{const G=pick([200,500,800]),ch=pick([1,2,5]),cad=pick([12,24]),r=DAT.copia({G,ch:ch/100,cad,ret:1,v:100,eur:0});
  return{t:`Se hace una copia completa semanal de <b>${G} GB</b> y una incremental cada <b>${cad} h</b>. Cada día cambia el <b>${ch} %</b>. ¿Cuántas incrementales hay por semana? ¿Cuánto ocupa la semana (GB)?`,
  f:[{l:'Incrementales',u:'',a:r.inc,ex:1},{l:'Semana',u:'GB',a:r.sem}],s:`168/${cad} − 1 = ${r.inc} · ${G} + ${r.inc}·${nf(G*ch/100/24*cad)} = ${nf(r.sem)} GB`}},
 ()=>{const G=pick([300,600,1200]),v=pick([100,200,500]);
  return{t:`Hay que recuperar <b>${G} GB</b> desde la nube a <b>${v} Mbit/s</b>. ¿Cuántas horas se tarda? ¿Y si se parte de un disco local a <b>100 MB/s</b>?`,
  f:[{l:'Desde la nube',u:'h',a:G*8000/v/3600},{l:'Disco local',u:'h',a:G*1000/100/3600,tol:.02}],s:`${G}·8000/${v} s = ${nf(G*8000/v/3600)} h · ${G}·1000/100 s = ${nf(G*10/3600)} h`}}],
seguridad:[
 ()=>{const p=pick([5000,20000,60000]),f=pick([.1,.25,.5]),r=pick([50,70,80]),c=pick([300,600,900]),a=p*f;
  return{t:`Un incidente costaría <b>${nf(p)} €</b> y se espera <b>${nf(f)}</b> veces al año. Una medida de <b>${c} €/año</b> reduce la pérdida un <b>${r} %</b>. Calcula la pérdida anual esperada sin ella y el ahorro neto (negativo si no compensa).`,
  f:[{l:'Pérdida',u:'€/año',a},{l:'Ahorro neto',u:'€/año',a:a*r/100-c,tol:Math.max(1,Math.abs(a*r/100-c)*.01)}],s:`${nf(p)}·${nf(f)} = ${nf(a)} € · ${nf(a)}·${nf(r/100)} − ${c} = ${nf(a*r/100-c)} €`}},
 ()=>{const l=mez(DAT.PER).slice(0,5),n=l.filter(x=>x[1]!=='no').length,e=l.filter(x=>x[1]==='es').length;
  return{t:`De estos cinco datos, ¿cuántos son personales (incluidas las categorías especiales)? ¿Cuántos son de categoría especial? ${l.map((c,i)=>`<b>${i+1})</b> ${c[0]}`).join('. ')}.`,
  f:[{l:'Personales',u:'',a:n,ex:1},{l:'Categoría especial',u:'',a:e,ex:1}],s:l.map((c,i)=>`${i+1}) ${{no:'no personal',si:'personal',es:'especial'}[c[1]]}`).join(' · ')}},
 ()=>{const a=pick([8000,12000,20000]),f1=pick([.3,.4,.5]),f2=pick([.5,.6,.8]);
  return{t:`Una amenaza causa <b>${nf(a)} €</b> de pérdida anual esperada. Una primera medida deja el <b>${f1*100} %</b> y una segunda, independiente, el <b>${f2*100} %</b> de lo que quede. ¿Qué pérdida permanece con las dos? ¿Qué porcentaje se ha reducido?`,
  f:[{l:'Permanece',u:'€/año',a:a*f1*f2},{l:'Reducción',u:'%',a:(1-f1*f2)*100}],s:`${nf(a)}·${nf(f1)}·${nf(f2)} = ${nf(a*f1*f2)} € · 1 − ${nf(f1*f2)} = ${nf((1-f1*f2)*100)} %`}}],
calculos:[
 ()=>{const n=pick([20,50,100]),b=pick([8,16]),f=pick([1,5,10]),q=n*b*f;
  return{t:`<b>${n}</b> sensores envían <b>${f}</b> lecturas por segundo de <b>${b} bytes</b>. ¿Qué caudal producen (B/s) y cuántos gigabytes al día?`,
  f:[{l:'Caudal',u:'B/s',a:q},{l:'Al día',u:'GB',a:q*86400/1e9,tol:Math.max(.002,q*86400/1e11)}],s:`${n}·${b}·${f} = ${nf(q)} B/s · ·86 400/10⁹ = ${nf(q*86400/1e9,4)} GB`}},
 ()=>{const G=pick([500,1000,4000]),r=pick([10,25,40]),Y=pick([2,3,5]),f=G*(1+r/100)**Y;
  return{t:`Una empresa guarda <b>${G} GB</b> y crece un <b>${r} %</b> al año. ¿Cuántos gigabytes tendrá en <b>${Y} años</b>? ¿Por cuánto se habrá multiplicado?`,
  f:[{l:'En el futuro',u:'GB',a:f},{l:'Factor',u:'veces',a:f/G}],s:`${G}·${nf(1+r/100)}<sup>${Y}</sup> = ${nf(f)} GB · factor ${nf(f/G)}`}},
 ()=>{const c=pick([4,8,12,24]),e=pick([6,10,25]),co=pick([25,30]);
  return{t:`Se hace una copia cada <b>${c} h</b>. En el peor caso, <b>${e}</b> personas tendrían que repetir todo el trabajo desde la última copia, a <b>${co} €/h</b>. ¿Cuál es el RPO (h) y cuánto costaría repetirlo (€)?`,
  f:[{l:'RPO',u:'h',a:c,ex:1},{l:'Coste',u:'€',a:c*e*co}],s:`RPO = ${c} h · ${c}·${e}·${co} = ${nf(c*e*co)} € (si se trabaja sin parar)`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'informacion',tolNote:'Se admite un 1 % de error. '};
};
