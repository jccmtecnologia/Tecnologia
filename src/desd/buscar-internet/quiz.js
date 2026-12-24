/* ===== Retos y test · configuración y generadores del laboratorio de buscar en internet ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'buscar',n:'1 · Buscar',ic:'🔎'},{k:'ajustar',n:'2 · Ajustar',ic:'⚙️'},{k:'comprobar',n:'3 · Comprobar',ic:'🕵️'},{k:'citar',n:'4 · Permisos',ic:'©️'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',buscar:'Simulación 1 · Buscar',ajustar:'Simulación 2 · Ajustar y comparar',comprobar:'Simulación 3 · Comprobar',citar:'Simulación 4 · Usar con permiso',general:'Prueba general'};
const GENERAL_PLAN={teoria:4,buscar:4,ajustar:4,comprobar:4,citar:4};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const CH={
buscar:[
 ()=>{const r=pick([10,20,25,40,50]),u=pick([4,5,8,10]);
  return{t:`Una búsqueda da <b>${r} resultados</b> y sirven <b>${u}</b>. ¿Qué precisión tiene? ¿Cuántos resultados sobran?`,
  f:[{l:'Precisión',u:'%',a:u/r*100},{l:'Sobran',u:'',a:r-u,ex:1}],s:`${u}/${r} · 100 = ${nf(u/r*100)} % · ${r} − ${u} = ${r-u}`}},
 ()=>{const t=pick([8,10,16,20]),e=pick([2,4,6,8]);
  return{t:`Sobre un tema existen <b>${t} páginas útiles</b>, y tu búsqueda encuentra <b>${e}</b>. ¿Qué porcentaje has encontrado? ¿Cuántas te faltan?`,
  f:[{l:'Encontradas',u:'%',a:e/t*100},{l:'Faltan',u:'',a:t-e,ex:1}],s:`${e}/${t} · 100 = ${nf(e/t*100)} % · ${t} − ${e} = ${t-e}`}},
 ()=>{const r=pick([60,90,120,240]),s=pick([10,15,20]),m=pick([6,10,12]);
  return{t:`Revisar cada resultado cuesta <b>${s} segundos</b>. ¿Cuántos minutos tardas con <b>${r} resultados</b>? Si con comillas quedan <b>${m}</b>, ¿cuántos minutos ahorras?`,
  f:[{l:'Al principio',u:'min',a:r*s/60},{l:'Ahorro',u:'min',a:(r-m)*s/60}],s:`${r} · ${s}/60 = ${nf(r*s/60)} min · (${r} − ${m}) · ${s}/60 = ${nf((r-m)*s/60)} min`}}],
ajustar:[
 ()=>{const a=pick([8,10,12]),b=pick([10,15,20]),c=pick([2,3,5]);
  return{t:`Un buscador te da <b>${a} páginas</b> y otro, <b>${b}</b>. Coinciden <b>${c}</b>. ¿Cuántas distintas hay? ¿Cuántas añade el segundo?`,
  f:[{l:'Distintas',u:'',a:a+b-c,ex:1},{l:'Añade',u:'',a:b-c,ex:1}],s:`${a} + ${b} − ${c} = ${a+b-c} · ${b} − ${c} = ${b-c}`}},
 ()=>{const r=pick([10,20]),p=pick([2,3,4]);
  return{t:`De los <b>${r} primeros resultados</b>, <b>${p}</b> son anuncios. ¿Qué porcentaje es? ¿Cuántos resultados no son anuncios?`,
  f:[{l:'Anuncios',u:'%',a:p/r*100},{l:'Sin anuncio',u:'',a:r-p,ex:1}],s:`${p}/${r} · 100 = ${nf(p/r*100)} % · ${r} − ${p} = ${r-p}`}},
 ()=>{const t=pick([200,400,500]),q=pick([20,25,40]),d=pick([10,50]);
  return{t:`Una búsqueda de imágenes da <b>${t} fotos</b>. El <b>${q} %</b> tiene licencia para reutilizarla. ¿Cuántas son? De ellas, el <b>${d} %</b> es de tamaño grande. ¿Cuántas quedan?`,
  f:[{l:'Con licencia',u:'',a:t*q/100},{l:'Y grandes',u:'',a:t*q/100*d/100}],s:`${t} · ${q}/100 = ${nf(t*q/100)} · ${nf(t*q/100)} · ${d}/100 = ${nf(t*q*d/10000)}`}}],
comprobar:[
 ()=>{const p=pick([2,3,4,5,10]),r=pick([3,4]);
  return{t:`Cada persona reenvía un rumor a otras <b>${p}</b>. ¿Cuántos mensajes se envían en la ronda <b>${r}</b>? ¿Y en la ronda siguiente?`,
  f:[{l:'Esa ronda',u:'',a:p**r,ex:1},{l:'La siguiente',u:'',a:p**(r+1),ex:1}],s:`${p} elevado a ${r} = ${nf(p**r)} · por ${p} = ${nf(p**(r+1))}`}},
 ()=>{const l=pick([50,80,100]),n=pick([100,200,400]),f=pick([10,20]),g=pick([60,80]);
  return{t:`En una calle de <b>${l} metros</b> hay <b>${n} personas</b>. Una foto recoge <b>${f} metros</b> con <b>${g} personas</b>. ¿Cuántas hay por metro en la calle? ¿Y en la foto?`,
  f:[{l:'Calle',u:'',a:n/l},{l:'Foto',u:'',a:g/f}],s:`${n}/${l} = ${nf(n/l)} · ${g}/${f} = ${nf(g/f)} personas por metro`}},
 ()=>{const m=pick([12,15,20]),c=pick([6,8,9]);
  return{t:`<b>${m} páginas</b> dan el mismo dato, pero <b>${c}</b> lo han copiado de una de las demás, que lo dice por su cuenta. ¿Cuántas páginas lo dicen por su cuenta? ¿Qué porcentaje de las páginas son copias?`,
  f:[{l:'Por su cuenta',u:'',a:m-c,ex:1},{l:'Copias',u:'%',a:c/m*100}],s:`${m} − ${c} = ${m-c} · ${c}/${m} · 100 = ${nf(c/m*100)} %`}}],
citar:[
 ()=>{const t=pick([80,120,150,200]),c=pick([12,18,30]);
  return{t:`Un texto de <b>${t} palabras</b> tiene <b>${c}</b> copiadas sin comillas. ¿Qué porcentaje es copia? ¿Cuántas palabras son propias?`,
  f:[{l:'Copia',u:'%',a:c/t*100},{l:'Propias',u:'',a:t-c,ex:1}],s:`${c}/${t} · 100 = ${nf(c/t*100)} % · ${t} − ${c} = ${t-c}`}},
 ()=>{const f=pick([10,20,30]),b=pick([20,40,50]),d=pick([10,30]);
  return{t:`En una carpeta hay <b>${f} fotos</b>. El <b>${b} %</b> tiene licencia CC BY; el <b>${d} %</b> es de dominio público, y el resto no indica licencia. ¿Cuántas puedes usar citando a su autor o sin condiciones? ¿Para cuántas hay que pedir permiso?`,
  f:[{l:'Puedes usar',u:'',a:f*(b+d)/100},{l:'Pedir permiso',u:'',a:f-f*(b+d)/100}],s:`${f} · (${b} + ${d})/100 = ${nf(f*(b+d)/100)} · ${f} − ${nf(f*(b+d)/100)} = ${nf(f-f*(b+d)/100)}`}},
 ()=>{const n=pick([5,6,8,10]),p=pick([4,5]),k=pick([1,2,3]);
  return{t:`Un trabajo usa <b>${n} fuentes</b>. Cada cita completa tiene <b>${p} partes</b>. En <b>${k}</b> de las fuentes falta la fecha de consulta. ¿Cuántas partes debería haber en total? ¿Cuántas hay?`,
  f:[{l:'Debería haber',u:'',a:n*p,ex:1},{l:'Hay',u:'',a:n*p-k,ex:1}],s:`${n} · ${p} = ${n*p} · ${n*p} − ${k} = ${n*p-k}`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'buscar',tolNote:'Se admite un 1 % de error. '};
};
