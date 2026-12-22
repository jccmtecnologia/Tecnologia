/* ===== Motor del laboratorio de datos y su protección (funciones puras, sin DOM) =====
   Modelos simplificados y didácticos. Las empresas y los datos son ficticios; precios, probabilidades y pérdidas son orientativos. */
const DAT=(function(){
/* ---------- 1 · Del dato a la información ---------- */
const FASES=[['cap','Captura'],['alm','Almacenamiento'],['tra','Tratamiento'],['uso','Uso'],['com','Compartición'],['arc','Archivo'],['eli','Eliminación']];
const CASOS=[
 ['Un sensor mide la temperatura de un horno cada segundo','cap','El dato nace en este momento.'],
 ['Las medidas se guardan en una base de datos con su fecha y hora','alm','Se conservan para poder usarlas.'],
 ['Se corrigen unidades y se quitan las lecturas repetidas','tra','Se prepara el dato para que sea fiable.'],
 ['La encargada decide bajar el horno 5 °C al ver la tendencia','uso','El dato se convierte en una decisión.'],
 ['Se envía al cliente el certificado del tratamiento térmico','com','La información sale hacia otra organización.'],
 ['Los registros de hace tres años pasan a un soporte barato','arc','Ya no se usan a diario, pero hay que conservarlos.'],
 ['Se destruyen de forma segura los datos de un antiguo empleado al terminar el plazo legal','eli','Guardar sin necesidad es un riesgo.']];
const aciertos=(l,r)=>l.reduce((n,c,i)=>n+(r[i]===c[1]?1:0),0);
function rnd(seed){let a=seed>>>0;return ()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
const gauss=g=>Math.sqrt(-2*Math.log(Math.max(g(),1e-12)))*Math.cos(2*Math.PI*g());
/* Lecturas de un horno a 180 °C: {h: minuto, v: °C o null}. Con fallos: vacías, repetidas y valores imposibles (999 o 0) */
function lecturas({n,f,seed}){const g=rnd(seed),l=[];for(let i=0;i<n;i++){const u=g(),v=Math.round((180+3*gauss(g))*10)/10;
  if(u<f*.35)l.push({h:i,v:null});else if(u<f*.7)l.push({h:i,v:g()<.5?999:0});else if(u<f){l.push({h:i,v});l.push({h:i,v})}else l.push({h:i,v})}return l}
function limpia(l,{vac,rep,ran,lo,hi}){const vis=new Set();return l.filter(x=>{if(rep){if(vis.has(x.h))return false;vis.add(x.h)}if(x.v===null)return !vac;return !(ran&&(x.v<lo||x.v>hi))})}
/* una lectura vacía que no se quita cuenta como 0, como haría una hoja de cálculo mal preparada */
function resume(l){const v=l.map(x=>x.v===null?0:x.v),n=v.length;if(!n)return {n:0,me:null,mn:null,mx:null,s:null};const me=v.reduce((a,b)=>a+b,0)/n;return {n,me,mn:Math.min(...v),mx:Math.max(...v),s:Math.sqrt(v.reduce((a,b)=>a+(b-me)**2,0)/n)}}
/* ---------- 2 · Big data: volumen, velocidad y variedad ---------- (MB/s por disco; año de 365 días) */
const DISCO=200;
function grande({se,fr,ca,kb,ip,do_,hc,T}){
 const a=se*fr*16*86400/1e9,b=ca*ip*60*24*kb/1e6,c=do_*.5/1000,d=a+b+c,tot=d*365,lee=d*1000/DISCO/60;
 return {a,b,c,d,tb:tot/1000,ev:se*fr+ca*ip/60+do_/86400,pe:a/d,no:1-a/d,lee,nodos:Math.max(1,Math.ceil(lee/T-1e-9)),cap:hc/d*1000}}
/* ---------- 3 · Ciencia de datos ---------- */
const ETAPAS=['Definir la pregunta','Reunir los datos','Limpiar y preparar','Explorar','Construir el modelo','Evaluar el modelo','Poner en marcha y vigilar'];
/* Consumo diario = base + e·piezas + ruido; algunos días hay una fuga de aire que añade kWh, y otros, la línea está parada */
function dias({base,e,ru,fuga,seed}){const g=rnd(seed),l=[];for(let d=1;d<=40;d++){const par=d%10===0,p=par?0:Math.round(400+800*g()),r=ru*gauss(g),f=d>=31&&!par&&g()<.7?fuga:0;l.push({d,p,k:Math.round(Math.max(0,(par?base*.2:base+e*p)+r+f)*10)/10,par})}return l}
function recta(l){const n=l.length,mx=l.reduce((s,q)=>s+q.p,0)/n,my=l.reduce((s,q)=>s+q.k,0)/n;let a=0,b=0,c=0;for(const q of l){a+=(q.p-mx)*(q.k-my);b+=(q.p-mx)**2;c+=(q.k-my)**2}const m=a/b,o=my-m*mx;return {m,o,r2:a*a/(b*c),n,s:Math.sqrt(l.reduce((s,q)=>s+(q.k-o-m*q.p)**2,0)/n)}}
/* Se ajusta con los días 1–30 y se vigilan los días 31–40 */
function vigila(l,{sin,k,eur}){const tr=l.filter(q=>q.d<=30&&!(sin&&q.par)),r=recta(tr),nu=l.filter(q=>q.d>30&&!(sin&&q.par)).map(q=>({...q,es:r.o+r.m*q.p,ex:q.k-r.o-r.m*q.p})),al=nu.filter(q=>q.ex>k*r.s),ex=al.reduce((s,q)=>s+q.ex,0);return {...r,nu,al,ex,eur:ex*eur}}
/* ---------- 4 · Almacenaje en la nube: €/GB·mes, €/GB leído ---------- */
const NIV={cal:['Frecuente',.02,0,'inmediato'],fri:['Esporádico',.01,.01,'inmediato'],arc:['Archivo',.002,.02,'varias horas']};
function guarda({G,le,rep,cr,Y,inm}){const o={};for(const k in NIV){const [,c,q]=NIV[k];o[k]=G*rep*c+G*le*q}const mej=Object.keys(o).filter(k=>!(inm&&k==='arc')).reduce((a,b)=>o[b]<o[a]-1e-12?b:a),fin=G*(1+cr)**Y;return {o,mej,fin}}
function copia({G,ch,cad,ret,v,eur}){ /* completa semanal + incrementales cada «cad» horas; se guardan «ret» semanas */
 const inc=Math.ceil(168/cad)-1,sem=G+G*ch/24*cad*inc,tot=sem*ret;return {inc,sem,tot,coste:tot*eur,rpo:cad,rto:(G+G*ch/24*cad*inc)*8000/v/3600}}
const regla=({n,so,fu,des,pr})=>[n>=3,so,fu,des,pr];
/* ---------- 5 · Seguridad y regulación ---------- */
const PER=[
 ['Temperatura de un horno','no','No se refiere a ninguna persona.'],
 ['Nombre y correo de un técnico','si','Identifica a una persona.'],
 ['Huella dactilar para fichar','es','Dato biométrico que identifica a una persona: tiene protección reforzada.'],
 ['Matrícula del coche de un proveedor particular','si','Permite llegar a identificar a una persona.'],
 ['Parte de baja por enfermedad','es','Es un dato de salud.'],
 ['Piezas fabricadas por la línea en un turno de 30 personas','no','Es un total y no permite señalar a nadie.'],
 ['Piezas por hora de la operaria del puesto 4','si','Aunque no figure el nombre, se sabe quién es.'],
 ['Afiliación sindical de la plantilla','es','Es una de las categorías especiales.']];
/* Amenazas: pérdida por incidente (€) y veces al año */
const AME=[['Programa de secuestro (ransomware)',60000,.2],['Correo fraudulento (phishing)',8000,1.2],['Robo o pérdida de un portátil',5000,.5],['Error humano que borra datos',6000,.8]];
/* Medidas: id, nombre, ámbito, coste anual y factor que queda de cada amenaza */
const MED=[
 {id:'cop',n:'Copias probadas y una desconectada',z:'sistema',c:1800,f:[.3,1,.8,.15]},
 {id:'mfa',n:'Verificación en dos pasos',z:'equipo',c:600,f:[.6,.4,1,1]},
 {id:'act',n:'Actualizaciones y antivirus',z:'equipo',c:900,f:[.6,.8,1,1]},
 {id:'cif',n:'Cifrado de los portátiles',z:'equipo',c:300,f:[1,1,.25,1]},
 {id:'seg',n:'Red segmentada y cortafuegos',z:'sistema',c:2500,f:[.5,1,1,1]},
 {id:'for',n:'Formación de la plantilla',z:'global',c:1200,f:[.7,.5,.8,.6]},
 {id:'per',n:'Permisos mínimos',z:'global',c:400,f:[.8,.9,1,.6]},
 {id:'pla',n:'Plan de respuesta a incidentes',z:'global',c:1000,f:[.7,.8,.9,.8]}];
function riesgo(sel){const m=MED.filter(x=>sel.includes(x.id)),l=AME.map((a,i)=>a[1]*a[2]*m.reduce((p,x)=>p*x.f[i],1)),ini=AME.reduce((s,a)=>s+a[1]*a[2],0),res=l.reduce((a,b)=>a+b,0),c=m.reduce((s,x)=>s+x.c,0);return {l,ini,res,c,tot:res+c,ah:ini-res-c}}
function mejor(P){let b=null;for(let i=0;i<1<<MED.length;i++){const s=MED.filter((_,j)=>i>>j&1).map(x=>x.id),r=riesgo(s);if(r.c<=P&&(!b||r.tot<b.tot-1e-9))b=Object.assign(r,{sel:s})}return b}
return {FASES,CASOS,aciertos,lecturas,limpia,resume,DISCO,grande,ETAPAS,dias,recta,vigila,NIV,guarda,copia,regla,PER,AME,MED,riesgo,mejor}})();
