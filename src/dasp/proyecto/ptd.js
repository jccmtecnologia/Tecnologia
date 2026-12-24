/* ===== Motor del laboratorio de transformación digital (funciones puras, sin DOM) =====
   Una empresa ficticia recorre todo el laboratorio. Costes, ahorros, niveles y riesgos son inventados para el ejercicio. */
const PTD=(function(){
const AREAS=[['ven','Ventas'],['com','Compras y almacén'],['ofi','Oficina técnica'],['fab','Fabricación'],['cal','Calidad'],['man','Mantenimiento'],['adm','Administración']];
const NOM=Object.fromEntries(AREAS),aciertos=(l,r)=>l.reduce((n,c,i)=>n+(r[i]===c[1]?1:0),0);
/* ---------- 1 · Objetivos y prioridades ---------- */
const TOBJ=[['ok','un objetivo bien escrito'],['ci','un deseo: le falta una cifra'],['pl','incompleto: le falta el plazo'],['he','una herramienta, no un objetivo']];
const FRASES=[
 ['Reducir el plazo de entrega de 30 a 22 días antes de diciembre de 2027','ok','Dice qué, cuánto y cuándo.'],
 ['Mejorar mucho la calidad este año','ci','«Mucho» no se puede medir.'],
 ['Bajar un 15 % el consumo eléctrico','pl','¿Para cuándo?'],
 ['Comprar un robot colaborativo en marzo','he','¿Para qué se compra? Eso sería el objetivo.'],
 ['Pasar del 4 % al 2 % de piezas rechazadas en 18 meses','ok','Se podrá comprobar si se ha cumplido.'],
 ['Vender más en Portugal en dos años','ci','Tiene plazo, pero no dice cuánto.'],
 ['Instalar un ERP antes del verano','he','Es un medio. Falta decir qué debe mejorar.'],
 ['Conseguir 10 clientes nuevos','pl','Tiene cifra, pero no plazo.']];
const OBJ=['Plazo de entrega','Calidad','Coste','Sostenibilidad'];
/* influencia de cada área en cada objetivo (0 nada – 3 mucho) y nivel digital actual (0 papel – 4 conectada y con análisis) */
const IMP={ven:[2,0,1,0],com:[3,1,2,1],ofi:[2,2,1,1],fab:[3,2,3,3],cal:[1,3,2,1],man:[2,2,2,3],adm:[0,0,1,1]};
const NIV={ven:2,com:1,ofi:3,fab:1,cal:1,man:0,adm:2};
function prior(w,meta){const s=w.reduce((a,b)=>a+b,0);return AREAS.map(([k,n])=>{const im=s?IMP[k].reduce((a,x,i)=>a+x*w[i],0)/(3*s):0,d=Math.max(0,meta-NIV[k]);return {k,n,im:im*100,d,p:im*d/4*100}}).sort((a,b)=>Math.abs(b.p-a.p)>1e-9?b.p-a.p:Math.abs(b.im-a.im)>1e-9?b.im-a.im:AREAS.findIndex(q=>q[0]===a.k)-AREAS.findIndex(q=>q[0]===b.k))}
/* ---------- 2 · Encaje e integración: documentos que pasan de un área a otra cada mes ---------- */
const FLU=[['ven','ofi','pedido con especificaciones',120],['ofi','com','lista de materiales',120],['ofi','fab','planos',120],['com','fab','material disponible',300],['fab','cal','piezas por controlar',400],['cal','ven','certificado de calidad',120],['fab','man','aviso de avería',60],['man','com','petición de repuestos',40],['fab','adm','horas trabajadas',500],['ven','adm','pedido para facturar',120],['com','adm','factura de proveedor',160]];
const HORA=22,PLF=9000,PLA=900; /* €/h · plataforma: coste fijo y por área conectada */
function encaje({dig,tipo,min,err,ce,cx,g,Y}){const es=FLU.map(([a,b])=>dig.includes(a)&&dig.includes(b)?(tipo==='no'?'isla':'auto'):'papel'),f={auto:0,isla:.5,papel:1};let t=0,eq=0,au=0;FLU.forEach((q,i)=>{t+=q[3];eq+=q[3]*f[es[i]];if(es[i]==='auto')au+=q[3]});
 const pares=FLU.filter(([a,b])=>dig.includes(a)&&dig.includes(b)).length,con=new Set(FLU.filter(([a,b])=>dig.includes(a)&&dig.includes(b)).flatMap(q=>[q[0],q[1]])).size;
 const h=eq*min/60,e=eq*err,m=h*HORA+e*ce,m0=t*min/60*HORA+t*err*ce,cp=pares*cx,cl=pares?PLF+con*PLA:0,inv=tipo==='pun'?cp:tipo==='pla'?cl:0,ah=m0-m;
 return {es,t,au,h,e,m,m0,ah,pares,con,cp,cl,inv,mes:inv&&ah>1e-9?inv/ah:null,fut:h*Math.pow(1+g,Y)}}
/* ---------- 3 · Plan: tareas [id, nombre, semanas, requisitos, coste, ahorro mensual] ---------- */
const TAR=[['red','Red y seguridad de planta',4,[],9000,0],['cur','Formación inicial',3,[],4000,0],['sen','Sensores en 12 máquinas',6,['red'],14000,300],['nub','Datos en la nube y copias',3,['red'],3000,0],['erp','ERP: ventas, compras y almacén',12,['cur'],32000,1500],['gma','Mantenimiento digital (GMAO)',5,['sen','cur'],8000,600],['mes','Seguimiento de la producción (MES)',8,['sen','erp'],24000,1400],['ctl','Calidad digital',4,['mes'],9000,500],['cua','Cuadro de mando',3,['mes','nub','gma'],5000,400]];
function plan({ret,sem,serie}){const d=Object.fromEntries(TAR.map(t=>[t[0],t[2]+(t[0]===ret?sem:0)])),i={},f={},lf={};let z=0;
 TAR.forEach(([k,,,r])=>{i[k]=serie?z:Math.max(0,...r.map(q=>f[q]));f[k]=i[k]+d[k];z=f[k]});const fin=Math.max(...Object.values(f));
 [...TAR].reverse().forEach(([k],n,l)=>{const s=serie?(n?[l[n-1][0]]:[]):TAR.filter(t=>t[3].includes(k)).map(t=>t[0]);lf[k]=Math.min(fin,...s.map(q=>lf[q]-d[q]))});
 return {fin,l:TAR.map(t=>({k:t[0],n:t[1],d:d[t[0]],i:i[t[0]],f:f[t[0]],h:lf[t[0]]-f[t[0]]}))}}
function caja(p,u,mt){const c=t=>TAR.reduce((s,q,j)=>{const x=p.l[j];return s-(x.i<=t?q[4]:0)+Math.max(0,t-x.f)*(q[5]*12/52*u-q[4]*mt/52)},0),y=[];for(let t=0;t<=260;t++)y.push(c(t));let rec=null;for(let t=p.fin;t<=520;t++)if(c(t)>=-1e-6){rec=t;break}return {y,min:Math.min(...y),rec,cin:y[260],tot:TAR.reduce((s,q)=>s+q[4],0)}}
/* ---------- 4 · Datos y brechas de seguridad ---------- */
const TTR=[['tr','respuesta inmediata en planta'],['di','análisis periódico'],['ar','archivo con plazo'],['no','no guardarlo o borrarlo']];
const DATOS=[
 ['Temperatura del husillo, para parar antes de una avería','tr','Esperar a un informe llegaría tarde.'],
 ['Consumo eléctrico de cada máquina, para buscar ahorros','di','Interesa la evolución de semanas, no cada segundo.'],
 ['Certificados de calidad que el cliente puede pedir durante años','ar','Se consultan poco, pero hay que conservarlos.'],
 ['Grabación continua del puesto para saber quién habla con quién','no','No es necesaria y vulnera la intimidad de la plantilla.'],
 ['Rechazos por turno y referencia, para decidir mejoras','di','Se analizan por semanas o por lotes.'],
 ['Currículums de candidaturas de hace ocho años','no','Son datos personales que ya no tienen un fin.'],
 ['Presión de la pinza del robot mientras sujeta la pieza','tr','Si cae, hay que actuar en milisegundos.']];
/* área: [brecha, probabilidad, impacto, medida, baja probabilidad, baja impacto, €/año] */
const BRE={ven:['Se pierde un portátil con ofertas y clientes',3,3,'Cifrar el disco y exigir dos pasos',0,2,300],com:['Un correo falso cambia la cuenta de un proveedor',4,4,'Confirmar por teléfono los cambios de cuenta',3,0,100],ofi:['Planos de clientes en una carpeta abierta a todos',4,3,'Permisos por proyecto',2,0,400],fab:['Un virus pasa de la oficina a los autómatas',2,5,'Separar la red de planta',1,0,2500],cal:['Alguien cambia un certificado sin dejar rastro',2,4,'Firma y registro de cambios',1,0,500],man:['El acceso remoto del fabricante está siempre abierto',4,5,'Abrir el acceso solo cuando haga falta y registrarlo',3,0,200],adm:['Un programa de secuestro cifra nóminas y contabilidad',3,5,'Copias desconectadas y probadas',0,3,1800]};
const CURSO=1200; /* formación de toda la plantilla: baja 1 punto la probabilidad en todas las áreas */
function brechas(sel){const g=sel.includes('glo');return {l:AREAS.map(([k,n])=>{const b=BRE[k],s=sel.includes(k),p=Math.max(1,b[1]-(s?b[4]:0)-(g?1:0)),i=Math.max(1,b[2]-(s?b[5]:0));return {k,n,p0:b[1],i0:b[2],r0:b[1]*b[2],p,i,r:p*i}}),c:AREAS.reduce((s,[k])=>s+(sel.includes(k)?BRE[k][6]:0),0)+(g?CURSO:0)}}
function minima(tope){const ks=[...AREAS.map(a=>a[0]),'glo'];let b=null;for(let m=0;m<256;m++){const s=ks.filter((_,i)=>m>>i&1),r=brechas(s);if(r.l.every(x=>x.r<=tope)&&(!b||r.c<b.c))b={sel:s,c:r.c}}return b}
/* ---------- 5 · Personas: nivel de cada una (0–4) en cada función ---------- */
const FUN=[['Dirección del proyecto',8],['Datos y aplicaciones',6],['Sensores y máquinas',10],['Redes y seguridad',6],['Formación y acompañamiento',4]];
const GEN=[['Nuria · producción',[3,1,2,0,2]],['Iván · mantenimiento',[1,1,4,1,1]],['Lucía · oficina técnica',[2,2,1,1,2]],['Omar · informática',[1,3,0,2,1]],['Teresa · calidad',[2,2,1,0,2]],['Hugo · administración',[1,2,0,1,1]]];
function equipo(a,{niv,hn,eur,max}){const g=a.map((q,j)=>q<0?null:Math.max(0,niv-GEN[q][1][j])),car=GEN.map((_,q)=>a.reduce((s,x,j)=>s+(x===q?FUN[j][1]:0),0)),h=g.reduce((s,x)=>s+(x||0),0)*hn;return {g,car,h,c:h*eur,list:g.filter(x=>x===0).length,vac:g.filter(x=>x===null).length,sob:car.filter(x=>x>max).length,per:car.filter(x=>x>0).length}}
function mejorE(o){let b=null;const a=[0,0,0,0,0];for(let m=0;m<7776;m++){let x=m;for(let j=0;j<5;j++){a[j]=x%6;x=Math.floor(x/6)}const r=equipo(a,o);if(!r.sob&&(!b||r.h<b.h||r.h===b.h&&r.per>b.per))b={a:a.slice(),h:r.h,per:r.per}}return b}
const pert=(o,m,p)=>({e:(o+4*m+p)/6,s:(p-o)/6});
return {AREAS,NOM,aciertos,TOBJ,FRASES,OBJ,IMP,NIV,prior,FLU,HORA,PLF,PLA,encaje,TAR,plan,caja,TTR,DATOS,BRE,CURSO,brechas,minima,FUN,GEN,equipo,mejorE,pert}})();
