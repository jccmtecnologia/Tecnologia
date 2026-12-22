/* ===== Retos y test · configuración y generadores del laboratorio de digitalización e IT/OT ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'proceso',n:'1 · Del papel al dato',ic:'📄'},{k:'entornos',n:'2 · IT y OT',ic:'🏢'},{k:'tecnologias',n:'3 · Planta y negocio',ic:'🧩'},{k:'conexion',n:'4 · Conexión',ic:'🔗'},{k:'cadena',n:'5 · Extremo a extremo',ic:'🏭'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',proceso:'Simulación 1 · Del papel al dato',entornos:'Simulación 2 · Entornos IT y OT',tecnologias:'Simulación 3 · Tecnologías de planta y de negocio',conexion:'Simulación 4 · Conexión IT/OT',cadena:'Simulación 5 · Extremo a extremo',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,proceso:3,entornos:3,tecnologias:3,conexion:3,cadena:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const T=id=>DIG.TEC.find(t=>t.id===id);
const CH={
proceso:[
 ()=>{const N=pick([200,300,450,600]),tp=pick([6,8,10]),tt=pick([3,4,5]),td=pick([2,3,4]),a=N*(tp+tt)/60,b=N*td/60;
  return{t:`Un taller tramita <b>${N}</b> partes al mes. En papel se tardan <b>${tp} min</b> en rellenar cada uno y <b>${tt} min</b> en pasarlo al ordenador; en una tableta, <b>${td} min</b> en total. Calcula las horas al mes en papel y las horas que libera la tableta.`,
  f:[{l:'En papel',u:'h',a},{l:'Liberadas',u:'h',a:a-b}],s:`papel = ${N}·${tp+tt}/60 = ${nf(a)} h · tableta = ${N}·${td}/60 = ${nf(b)} h · libera ${nf(a-b)} h`}},
 ()=>{const N=pick([250,400,500,800]),ep=pick([5,8,10,12]),ed=pick([1,2]),tc=pick([15,20,30]),x=N*ep/100,y=N*ed/100;
  return{t:`De <b>${N}</b> albaranes al mes, el <b>${ep} %</b> tiene errores en papel y el <b>${ed} %</b> en digital. Corregir uno lleva <b>${tc} min</b>. ¿Cuántos errores se evitan al mes y cuántas horas de corrección se ahorran?`,
  f:[{l:'Errores evitados',u:'',a:x-y},{l:'Horas ahorradas',u:'h',a:(x-y)*tc/60}],s:`${nf(x)} − ${nf(y)} = ${nf(x-y)} errores · ${nf(x-y)}·${tc}/60 = ${nf((x-y)*tc/60)} h`}},
 ()=>{const hh=pick([30,45,60,80]),c=pick([18,20,25]),cu=pick([60,90,120]),inv=pick([6000,9000,12000]),a=hh*c-cu;
  return{t:`Digitalizar un proceso libera <b>${hh} h</b> al mes a <b>${c} €/h</b>. La aplicación cuesta <b>${cu} €</b> al mes y la inversión es de <b>${nf(inv)} €</b>. Calcula el ahorro neto mensual y los meses de recuperación.`,
  f:[{l:'Ahorro neto',u:'€/mes',a},{l:'Recuperación',u:'meses',a:inv/a}],s:`ahorro = ${hh}·${c} − ${cu} = ${nf(a)} €/mes · ${nf(inv)}/${nf(a)} = ${nf(inv/a)} meses`}}],
entornos:[
 ()=>{const b=pick([1000,2000,4000,5000]),r=pick([8,12,20,40]),H=pick([4000,6000,8000]),A=DIG.disp(b,r);
  return{t:`Un SCADA tiene un MTBF de <b>${nf(b)} h</b> y un MTTR de <b>${r} h</b>. Calcula su disponibilidad (%) y las horas de parada previstas en <b>${nf(H)} h</b> de producción.`,
  f:[{l:'Disponibilidad',u:'%',a:A*100,tol:.011},{l:'Parada',u:'h',a:H*(1-A)}],s:`A = ${nf(b)}/${nf(b+r)} = ${nf(A*100,3)} % · parada = ${nf(H)}·(1 − A) = ${nf(H*(1-A),3)} h`}},
 ()=>{const l=[pick([99.9,99.5,99]),pick([99,98,97]),pick([99.8,96,95])],s=DIG.serie(l.map(x=>x/100))*100;
  return{t:`Para producir hacen falta a la vez un autómata (<b>${nf(l[0])} %</b>), una red (<b>${nf(l[1])} %</b>) y un servidor (<b>${nf(l[2])} %</b>). ¿Cuál es la disponibilidad del conjunto (%)?`,
  f:[{l:'Conjunto',u:'%',a:s,tol:.06}],s:`${l.map(x=>nf(x/100,4)).join(' · ')} = ${nf(s/100,5)} = ${nf(s,3)} %`}},
 ()=>{const a=pick([90,92,95,98]),d=DIG.duplica(a/100)*100,H=pick([2000,4000,6000]);
  return{t:`Un servidor tiene una disponibilidad del <b>${a} %</b>. Se instala otro igual, de modo que basta con que funcione uno. ¿Qué disponibilidad se consigue (%) y cuántas horas de parada se evitan en <b>${nf(H)} h</b>?`,
  f:[{l:'Disponibilidad',u:'%',a:d,tol:.011},{l:'Horas evitadas',u:'h',a:H*(d-a)/100}],s:`1 − ${nf(1-a/100,2)}² = ${nf(d,3)} % · evita ${nf(H)}·${nf((d-a)/100,4)} = ${nf(H*(d-a)/100)} h`}}],
tecnologias:[
 ()=>{const s=pick([['sen','sca'],['sen','gma','pre'],['sen','sca','mes'],['erp','bi'],['erp','crm','por']]),Y=pick([3,4,5,6]),r=DIG.cartera(s,{P:999,Y});
  return{t:`Una cartera incluye ${s.map(i=>`<b>${T(i).n}</b> (${nf(T(i).c)} k€, ${nf(T(i).b)} k€/año)`).join(', ')}. Todos los requisitos se cumplen. Calcula su coste y su valor en <b>${Y} años</b>, en k€.`,
  f:[{l:'Coste',u:'k€',a:r.c,ex:1},{l:'Valor',u:'k€',a:r.valor}],s:`coste = ${nf(r.c)} k€ · beneficio = ${nf(r.b)} k€/año · valor = ${Y}·${nf(r.b)} − ${nf(r.c)} = ${nf(r.valor)} k€`}},
 ()=>{const c=pick([24,30,36,45]),b=pick([8,9,12,15]);
  return{t:`Un proyecto de digitalización cuesta <b>${c} k€</b> y da <b>${b} k€</b> de beneficio al año. ¿En cuántos años se recupera? ¿Qué valor tiene a los <b>6 años</b> (k€)?`,
  f:[{l:'Recuperación',u:'años',a:c/b},{l:'Valor a 6 años',u:'k€',a:6*b-c}],s:`${c}/${b} = ${nf(c/b)} años · 6·${b} − ${c} = ${nf(6*b-c)} k€`}},
 ()=>{const s=pick([['sca','mes'],['pre','gma'],['bi','crm'],['por','crm'],['sen','mes'],['sen','pre']]),r=DIG.cartera(s,{P:999,Y:1});
  return{t:`Con los datos y los requisitos de la simulación 3, una empresa compra solo <b>${T(s[0]).n}</b> y <b>${T(s[1]).n}</b>. ¿Cuántas de las dos no darán beneficio por falta de requisitos? ¿Cuál es el beneficio anual (k€)?`,
  f:[{l:'Sin beneficio',u:'',a:r.faltan.length,ex:1},{l:'Beneficio anual',u:'k€',a:r.b,ex:1}],s:`Sin sus requisitos: ${r.faltan.map(i=>T(i).n).join('; ')} · beneficio = ${nf(r.b)} k€/año`}}],
conexion:[
 ()=>{const m=pick([5,8,12,20]),v=pick([10,20,25]),B=pick([2,4,8]),t=pick([.5,1,2,5]),q=m*v*B*8/t;
  return{t:`Un SCADA lee <b>${v}</b> variables de <b>${B} bytes</b> en cada una de <b>${m}</b> máquinas, cada <b>${nf(t)} s</b>. Calcula el caudal en kbit/s y los megabytes que guarda en un día.`,
  f:[{l:'Caudal',u:'kbit/s',a:q/1000},{l:'En un día',u:'MB',a:q/8*86400/1e6}],s:`${m}·${v}·${B}·8/${nf(t)} = ${nf(q)} bit/s = ${nf(q/1000,3)} kbit/s · ${nf(q/8)} B/s · 86 400 s = ${nf(q/8*86400/1e6)} MB`}},
 ()=>{const a=pick([1,2,5]),b=pick([5,10,15]),c=pick([1,4,8]);const p=a+b*60+c*3600;
  return{t:`El SCADA lee cada <b>${a} s</b>, el MES resume cada <b>${b} min</b> y el ERP recibe datos cada <b>${c} h</b>. Sin contar el autómata, ¿cuál es el retraso máximo hasta el MES (s) y hasta el ERP (min)?`,
  f:[{l:'Hasta el MES',u:'s',a:a+b*60},{l:'Hasta el ERP',u:'min',a:p/60}],s:`${a} + ${b}·60 = ${nf(a+b*60)} s · ${nf(a+b*60)} + ${c}·3600 = ${nf(p)} s = ${nf(p/60)} min`}},
 ()=>{const p=pick([20,30,40,50]),q=pick(['plana','fw']),b=pick(['sca','plc','rob']),r=DIG.ruta(q,'rem',b),n=DIG.NOD.find(x=>x[0]===b)[1];
  return{t:`El portátil infectado de un proveedor intenta llegar al equipo «<b>${n}</b>» en una red de tipo «<b>${DIG.ARQ[q]}</b>», con las conexiones de la simulación 4. Cada salto tiene un <b>${p} %</b> de éxito. ¿Cuántos saltos necesita y con qué probabilidad llega (%)?`,
  f:[{l:'Saltos',u:'',a:r.saltos,ex:1},{l:'Probabilidad',u:'%',a:Math.pow(p/100,r.saltos)*100}],s:`camino: ${r.cam.map(x=>DIG.NOD.find(y=>y[0]===x)[1]).join(' → ')} · ${nf(p/100)}<sup>${r.saltos}</sup> = ${nf(Math.pow(p/100,r.saltos)*100,3)} %`}}],
cadena:[
 ()=>{const v=pick([12,16,20,22]),e=pick([30,40,54]),n=pick([3,4,5]),t=pick([2,3,4]),L=v+e+n*t;
  return{t:`Un pedido tiene <b>${v} h</b> de trabajo útil, <b>${e} h</b> de esperas y <b>${n}</b> traspasos manuales de <b>${t} h</b>. Calcula el plazo y la eficiencia (%).`,
  f:[{l:'Plazo',u:'h',a:L},{l:'Eficiencia',u:'%',a:v/L*100}],s:`${v} + ${e} + ${n}·${t} = ${L} h · ${v}/${L} = ${nf(v/L*100)} %`}},
 ()=>{const D=pick([6,10,15,20]),L=pick([40,56,72,96]),h=8;
  return{t:`Entran <b>${D}</b> pedidos al día y el plazo es de <b>${L} h</b> laborables, con jornadas de <b>${h} h</b>. ¿Cuántos pedidos hay en curso? ¿Y si la digitalización reduce el plazo a la mitad?`,
  f:[{l:'En curso',u:'',a:D*L/h},{l:'Con medio plazo',u:'',a:D*L/h/2}],s:`${D}·${L}/${h} = ${nf(D*L/h)} · con medio plazo: ${nf(D*L/h/2)} pedidos`}},
 ()=>{const l=[pick([.02,.03,.04]),pick([.03,.05]),pick([.02,.04,.06])],P=1-l.reduce((a,x)=>a*(1-x),1);
  return{t:`Los datos de un pedido pasan por tres etapas, con un <b>${l.map(x=>nf(x*100)+' %').join(', un ')}</b> de errores. ¿Qué porcentaje de pedidos acaba con al menos un error? De <b>500</b> pedidos, ¿cuántos son?`,
  f:[{l:'Con error',u:'%',a:P*100},{l:'Pedidos',u:'',a:500*P}],s:`1 − ${l.map(x=>nf(1-x)).join('·')} = ${nf(P*100,3)} % · 500 pedidos: ${nf(500*P)}`}}],
calculos:[
 ()=>{const inv=pick([8000,12000,20000]),a=pick([5000,6500,9000]),cu=pick([400,500,1000]),Y=pick([3,4,5]),r=DIG.retorno({inv,ah:a,cu,Y});
  return{t:`Una inversión de <b>${nf(inv)} €</b> ahorra <b>${nf(a)} €</b> al año y tiene una cuota anual de <b>${nf(cu)} €</b>. Calcula el resultado en <b>${Y} años</b> (€) y el ROI (%).`,
  f:[{l:'Resultado',u:'€',a:r.neto},{l:'ROI',u:'%',a:r.roi*100}],s:`(${nf(a)} − ${nf(cu)})·${Y} − ${nf(inv)} = ${nf(r.neto)} € · ROI = ${nf(r.neto)}/${nf(inv)} = ${nf(r.roi*100)} %`}},
 ()=>{const n=pick([3,4,5,6]),p=pick([1,2,3,4]),r=DIG.errores({n,p:p/100,N:1000});
  return{t:`Un dato se teclea <b>${n}</b> veces, con un <b>${p} %</b> de error en cada una. ¿Qué probabilidad hay de que acabe con algún error (%)? ¿Cuántos errores se esperan en <b>1000</b> documentos?`,
  f:[{l:'Probabilidad',u:'%',a:r.P*100},{l:'Documentos',u:'',a:r.N}],s:`1 − (1 − ${nf(p/100)})<sup>${n}</sup> = ${nf(r.P*100,3)} % · ${nf(r.N)} documentos`}},
 ()=>{const v=pick([100,250,400,800]),B=pick([4,8]),t=pick([1,2,5,10]),r=DIG.datos({v,B,T:t});
  return{t:`Se registran <b>${v}</b> variables de <b>${B} bytes</b> cada <b>${t} s</b>. Calcula el caudal (bit/s) y los gigabytes en un año de 31 536 000 s.`,
  f:[{l:'Caudal',u:'bit/s',a:r.q},{l:'En un año',u:'GB',a:r.gb}],s:`${v}·${B}·8/${t} = ${nf(r.q)} bit/s · ${v}·${B}·31 536 000/${t} = ${nf(r.gb,3)} GB`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'proceso',tolNote:'Se admite un 1 % de error. '};
};
