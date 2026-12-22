/* ===== Retos y test · configuración y generadores del laboratorio de transformación digital ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'objetivos',n:'1 · Objetivos',ic:'🎯'},{k:'encaje',n:'2 · Encaje',ic:'🧩'},{k:'plan',n:'3 · Plan',ic:'📅'},{k:'riesgos',n:'4 · Riesgos',ic:'🛡️'},{k:'memoria',n:'5 · Equipo',ic:'👥'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',objetivos:'Simulación 1 · Objetivos y áreas',encaje:'Simulación 2 · Encaje e integración',plan:'Simulación 3 · Plan y cuentas',riesgos:'Simulación 4 · Datos y brechas',memoria:'Simulación 5 · Equipo y memoria',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,objetivos:3,encaje:3,plan:3,riesgos:3,memoria:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const mez=a=>{a=a.slice();const r=[];while(a.length){const x=pick(a);r.push(x);a.splice(a.indexOf(x),1)}return r};
const CH={
objetivos:[
 ()=>{const w=[pick([4,6,8]),pick([3,5]),pick([2,7])],i=[pick([1,2,3]),pick([0,1,2]),pick([1,3])],n=pick([0,1]),m=pick([3,4]),s=w[0]+w[1]+w[2],u=w[0]*i[0]+w[1]*i[1]+w[2]*i[2],im=u/(3*s)*100;
  return{t:`Tres objetivos pesan <b>${w.join(', ')}</b>. Un área influye en ellos <b>${i.join(', ')}</b> (de 0 a 3), está en el nivel <b>${n}</b> y debe llegar al <b>${m}</b>. Calcula su importancia (%) y su prioridad.`,
  f:[{l:'Importancia',u:'%',a:im},{l:'Prioridad',u:'',a:im*(m-n)/4}],s:`${u}/(3·${s}) = ${nf(im)} % · ${nf(im)}·${m-n}/4 = ${nf(im*(m-n)/4)}`}},
 ()=>{const a=pick([20,30,40]),b=a-pick([5,8,12]),q=pick([20000,50000,80000]),r=pick([4,5,6]),z=pick([1,2,3]),c=pick([3,8,12]);
  return{t:`El plazo baja de <b>${a}</b> a <b>${b}</b> días y los rechazos, del <b>${r} %</b> al <b>${z} %</b> de <b>${nf(q,0)}</b> piezas al año, a <b>${c} €</b> cada una. ¿Qué porcentaje se reduce el plazo? ¿Cuánto se ahorra al año en rechazos?`,
  f:[{l:'Plazo',u:'%',a:(a-b)/a*100},{l:'Ahorro',u:'€',a:q*(r-z)/100*c}],s:`${a-b}/${a} = ${nf((a-b)/a*100)} % · ${nf(q,0)}·${nf((r-z)/100)}·${c} = ${nf(q*(r-z)/100*c,0)} €`}},
 ()=>{const l=mez(PTD.FRASES).slice(0,5),n=l.filter(x=>x[1]==='ok').length,e=l.filter(x=>x[1]==='he').length;
  return{t:`De estas cinco frases, ¿cuántas son objetivos bien escritos (qué, cuánto y cuándo)? ¿Cuántas son herramientas y no objetivos? ${l.map((c,i)=>`<b>${i+1})</b> ${c[0]}`).join('. ')}.`,
  f:[{l:'Bien escritos',u:'',a:n,ex:1},{l:'Herramientas',u:'',a:e,ex:1}],s:l.map((c,i)=>`${i+1}) ${{ok:'bien',ci:'falta la cifra',pl:'falta el plazo',he:'herramienta'}[c[1]]}`).join(' · ')}}],
encaje:[
 ()=>{const d=pick([200,400,600]),m=pick([3,5,6]),e=pick([1,2,5]),c=pick([10,20,30]),h=d*m/60;
  return{t:`Cada mes se copian a mano <b>${d}</b> documentos. Cada uno lleva <b>${m} min</b> y el <b>${e} %</b> acaba con un error de <b>${c} €</b>. La hora cuesta 22 €. ¿Cuántas horas son al mes? ¿Cuánto cuesta en total al mes?`,
  f:[{l:'Horas',u:'h',a:h},{l:'Coste',u:'€',a:h*22+d*e/100*c}],s:`${d}·${m}/60 = ${nf(h)} h · ${nf(h)}·22 + ${nf(d*e/100)}·${c} = ${nf(h*22+d*e/100*c)} €`}},
 ()=>{const n=pick([3,5,9]),a=pick([3,4,6]),p=pick([2000,2500,3000]),x=n*p,y=9000+900*a;
  return{t:`Hay que unir <b>${a}</b> áreas con <b>${n}</b> conexiones de <b>${p} €</b>. La alternativa es una plataforma de 9000 € más 900 € por área. Calcula el coste de cada opción.`,
  f:[{l:'Una a una',u:'€',a:x},{l:'Plataforma',u:'€',a:y}],s:`${n}·${p} = ${nf(x,0)} € · 9000 + 900·${a} = ${nf(y,0)} € → ${x<y?'una a una':'plataforma'}`}},
 ()=>{const d=pick([500,1200,2000]),g=pick([5,10,20]),Y=pick([2,3,5]),f=d*(1+g/100)**Y;
  return{t:`Una empresa mueve <b>${d}</b> documentos al mes y crece un <b>${g} %</b> al año. ¿Cuántos moverá dentro de <b>${Y} años</b>? ¿Qué porcentaje habrá aumentado?`,
  f:[{l:'Documentos',u:'',a:f},{l:'Aumento',u:'%',a:(f/d-1)*100}],s:`${d}·${nf(1+g/100)}<sup>${Y}</sup> = ${nf(f)} · +${nf((f/d-1)*100)} %`}}],
plan:[
 ()=>{const a=pick([3,4,5]),b=pick([5,6,8]),c=pick([2,4,7]),d=pick([3,4]),f=Math.max(a+b,c)+d;
  return{t:`Tareas (semanas): A (<b>${a}</b>); B (<b>${b}</b>), que necesita A; C (<b>${c}</b>); D (<b>${d}</b>), que necesita B y C. ¿Cuánto dura el proyecto? ¿Qué margen tiene C?`,
  f:[{l:'Duración',u:'semanas',a:f,ex:1},{l:'Margen de C',u:'semanas',a:a+b-c,ex:1}],s:`B acaba en ${a+b} y C en ${c}: D va de ${a+b} a ${f} · margen = ${a+b} − ${c} = ${a+b-c}`}},
 ()=>{const m=pick([2,4,6]),r=m+pick([-2,0,1,3]),x=Math.max(0,r-m),t=pick([20,27,34]);
  return{t:`Un proyecto dura <b>${t}</b> semanas. Una tarea con <b>${m}</b> semanas de margen se retrasa <b>${r}</b>. ¿Cuántas semanas se retrasa el final? ¿Cuánto dura ahora el proyecto?`,
  f:[{l:'Retraso',u:'semanas',a:x,ex:1},{l:'Duración',u:'semanas',a:t+x,ex:1}],s:`máx(0; ${r} − ${m}) = ${x} · ${t} + ${x} = ${t+x}`}},
 ()=>{const I=pick([40000,60000,90000]),a=pick([30000,40000]),u=pick([60,80,100]),m=10,q=a*u/100-I*m/100;
  return{t:`Un proyecto cuesta <b>${nf(I,0)} €</b> y promete ahorrar <b>${nf(a,0)} €/año</b>. Se aprovecha el <b>${u} %</b> y su mantenimiento anual es el <b>${m} %</b> del coste. ¿Cuál es el ahorro neto? ¿En cuántos meses se recupera?`,
  f:[{l:'Ahorro neto',u:'€/año',a:q},{l:'Recuperación',u:'meses',a:I/q*12}],s:`${nf(a,0)}·${nf(u/100)} − ${nf(I*m/100,0)} = ${nf(q,0)} € · ${nf(I,0)}/${nf(q,0)}·12 = ${nf(I/q*12)} meses`}}],
riesgos:[
 ()=>{const p=pick([3,4,5]),i=pick([3,4,5]),a=pick([0,1,2]),b=pick([1,2]);
  return{t:`Una brecha tiene probabilidad <b>${p}</b> e impacto <b>${i}</b>. Una medida baja la probabilidad <b>${a}</b> ${a===1?'punto':'puntos'} y el impacto <b>${b}</b>. ¿Qué riesgo había y cuál queda?`,
  f:[{l:'Antes',u:'',a:p*i,ex:1},{l:'Después',u:'',a:(p-a)*(i-b),ex:1}],s:`${p}·${i} = ${p*i} · ${p-a}·${i-b} = ${(p-a)*(i-b)}`}},
 ()=>{const t=pick([6,8,10]),l=mez([[2,5],[4,4],[3,3],[1,5],[4,5],[2,3],[3,4],[2,2]]).slice(0,5),r=l.map(x=>x[0]*x[1]);
  return{t:`La dirección acepta un riesgo de hasta <b>${t}</b>. Cinco áreas tienen (probabilidad × impacto): <b>${l.map(x=>x.join('×')).join('; ')}</b>. ¿Cuántas superan el límite? ¿Cuál es el riesgo más alto?`,
  f:[{l:'Superan',u:'',a:r.filter(x=>x>t).length,ex:1},{l:'Más alto',u:'',a:Math.max(...r),ex:1}],s:`${r.join('; ')} → ${r.filter(x=>x>t).length} por encima de ${t}; máximo ${Math.max(...r)}`}},
 ()=>{const n=pick([10,20,50]),b=pick([8,16]),s=pick([10,60]),d=n*b*86400/1e6;
  return{t:`<b>${n}</b> sensores envían <b>${b} bytes</b> por segundo cada uno. ¿Cuántos megabytes son al día? ¿Y si solo se guarda una media cada <b>${s} segundos</b>?`,
  f:[{l:'Todo',u:'MB',a:d},{l:'Medias',u:'MB',a:d/s,tol:Math.max(.005,d/s*.01)}],s:`${n}·${b}·86 400/10⁶ = ${nf(d)} MB · /${s} = ${nf(d/s)} MB`}}],
memoria:[
 ()=>{const g=[pick([0,1]),pick([1,2]),pick([0,1,2])],h=pick([20,30,40]),e=pick([20,22,25]),s=g[0]+g[1]+g[2];
  return{t:`A tres personas les faltan <b>${g.join(', ')}</b> niveles para su función. Subir un nivel lleva <b>${h} horas</b> y la hora cuesta <b>${e} €</b>. ¿Cuántas horas de formación hacen falta? ¿Cuánto cuestan?`,
  f:[{l:'Horas',u:'h',a:s*h},{l:'Coste',u:'€',a:s*h*e}],s:`${s}·${h} = ${s*h} h · ·${e} = ${nf(s*h*e,0)} €`}},
 ()=>{const a=pick([6,8,10]),b=pick([4,6]),m=pick([8,10,12]);
  return{t:`Una persona lleva dos funciones del proyecto: <b>${a}</b> y <b>${b}</b> horas por semana. Puede dedicar <b>${m}</b>. ¿Cuántas horas suma? ¿Cuántas le sobran respecto a su límite (0 si ninguna)?`,
  f:[{l:'Suma',u:'h',a:a+b,ex:1},{l:'Exceso',u:'h',a:Math.max(0,a+b-m),ex:1}],s:`${a} + ${b} = ${a+b} h · ${a+b>m?`exceso de ${a+b-m} h: hay que repartir`:'cabe en su límite'}`}},
 ()=>{const o=pick([4,5,6]),m=o+pick([1,2,3]),p=m+pick([3,6,9]),r=PTD.pert(o,m,p);
  return{t:`Una tarea puede durar <b>${o}</b> semanas (mejor caso), <b>${m}</b> (más probable) o <b>${p}</b> (peor caso). Calcula la duración esperada y la desviación (PERT).`,
  f:[{l:'Esperada',u:'semanas',a:r.e},{l:'Desviación',u:'semanas',a:r.s}],s:`(${o} + 4·${m} + ${p})/6 = ${nf(r.e)} · (${p} − ${o})/6 = ${nf(r.s)}`}}],
calculos:[
 ()=>{const a=pick([12,20,36]),b=pick([8,10,11]),n=a*b/pick([2,4]);
  return{t:`Un indicador vale <b>${nf(n)}</b> al empezar y debe mejorar un <b>${b} %</b>, bajando. ¿Qué valor hay que alcanzar? ¿Cuánto hay que bajar?`,
  f:[{l:'Meta',u:'',a:n*(1-b/100)},{l:'Bajada',u:'',a:n*b/100}],s:`${nf(n)}·${nf(1-b/100)} = ${nf(n*(1-b/100))} · ${nf(n)}·${nf(b/100)} = ${nf(n*b/100)}`}},
 ()=>{const p=pick([2000,2500,3000]),a=pick([5,6,7]),y=9000+900*a;
  return{t:`Una plataforma para <b>${a}</b> áreas cuesta 9000 € más 900 € por área. Cada conexión suelta cuesta <b>${p} €</b>. ¿Cuánto cuesta la plataforma? ¿Desde cuántas conexiones sale más barata?`,
  f:[{l:'Plataforma',u:'€',a:y},{l:'Conexiones',u:'',a:Math.floor(y/p+1e-9)+1,ex:1}],s:`${nf(y,0)} € · ${nf(y,0)}/${p} = ${nf(y/p)} → ${Math.floor(y/p+1e-9)+1}`}},
 ()=>{const I=pick([30000,50000]),q=pick([12000,15000,20000]),Y=pick([3,5]);
  return{t:`Un proyecto de <b>${nf(I,0)} €</b> deja un ahorro neto de <b>${nf(q,0)} €/año</b>. ¿En cuántos meses se recupera? ¿Qué resultado deja en <b>${Y} años</b> (negativo si hay pérdidas)?`,
  f:[{l:'Recuperación',u:'meses',a:I/q*12},{l:'Resultado',u:'€',a:q*Y-I,tol:Math.max(1,Math.abs(q*Y-I)*.01)}],s:`${nf(I,0)}/${nf(q,0)}·12 = ${nf(I/q*12)} meses · ${nf(q*Y,0)} − ${nf(I,0)} = ${nf(q*Y-I,0)} €`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'objetivos',tolNote:'Se admite un 1 % de error. '};
};
