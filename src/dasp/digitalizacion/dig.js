/* ===== Motor del laboratorio de digitalización e IT/OT (funciones puras, sin DOM) =====
   Modelos simplificados y didácticos. Las empresas son ficticias y los costes, tiempos y tasas son orientativos. */
const DIG=(function(){
/* ---------- 1 · Digitalizar un proceso: partes de mantenimiento en papel o en una aplicación ----------
   Horas al mes = N·(tiempo por parte + tasa de error · tiempo de corrección)/60 · ahorro neto = horas ahorradas · coste − cuota */
function proceso({N,tp,tt,ep,td,ed,tc,ch,inv,cu,Y}){
 const hP=N*(tp+tt+ep*tc)/60,hD=N*(td+ed*tc)/60,dh=hP-hD,am=dh*ch-cu,neto=am*12*Y-inv;
 return {hP,hD,dh,red:hP>0?dh/hP:0,errP:N*ep,errD:N*ed,am,pay:am>0?inv/am:null,neto,roi:neto/inv}}
/* Casos para distinguir digitización (z), digitalización (d) y transformación digital (t) */
const CASOS=[
 ['Escanear los planos en papel del taller y guardarlos en PDF','z','El contenido pasa a formato digital, pero se trabaja igual que antes.'],
 ['Los partes de avería se rellenan en una tableta y avisan solos al técnico de guardia','d','El proceso de avisar y registrar cambia gracias a los datos digitales.'],
 ['El fabricante deja de vender compresores y cobra por el aire comprimido consumido, medido a distancia','t','Cambia el modelo de negocio y la relación con el cliente.'],
 ['Pasar a una hoja de cálculo las lecturas apuntadas a mano en un cuaderno','z','Solo se convierte un registro analógico en datos digitales.'],
 ['El almacén descuenta cada repuesto al leer su código y pide más al llegar al mínimo','d','El proceso de reposición se rediseña y se automatiza con los datos.'],
 ['Planta, almacén, ventas y proveedores comparten datos y la empresa se reorganiza por procesos','t','Afecta a toda la organización, no a un proceso aislado.']];
/* ---------- 2 · Entornos IT y OT ---------- */
const ELEM=[
 ['Autómata (PLC) de la línea de envasado','ot','Gobierna un proceso físico en tiempo real.'],
 ['Departamento de contabilidad y facturación','it','Trabaja con información de gestión, no con máquinas.'],
 ['Variador de frecuencia de una cinta','ot','Actúa directamente sobre un motor.'],
 ['Servidor de correo electrónico','it','Es un servicio de comunicación de la empresa.'],
 ['Pantalla SCADA de la sala de control','ot','Supervisa el proceso en planta.'],
 ['Departamento de recursos humanos','it','Gestiona datos de personas: contratos, nóminas y turnos.'],
 ['MES (gestión de las operaciones de fabricación)','fr','Está entre los dos: recibe órdenes del ERP y datos de la planta.'],
 ['Robot de paletizado','ot','Mueve cargas: es un equipo de producción.'],
 ['Departamento comercial con su CRM','it','Gestiona clientes y ofertas.'],
 ['Servidor de históricos que leen producción y dirección','fr','Publica datos de planta para la gestión: suele ir en una zona intermedia.']];
const aciertos=(lista,resp)=>lista.reduce((n,c,i)=>n+(resp[i]===c[1]?1:0),0);
/* Disponibilidad A = MTBF/(MTBF + MTTR). En serie se multiplican; duplicado en paralelo: 1 − (1 − A)² */
const disp=(b,r)=>b/(b+r),duplica=a=>1-(1-a)*(1-a),serie=l=>l.reduce((p,a)=>p*a,1);
function cadenaDisp({eq,red,H,c}){
 const A=eq.map(e=>disp(e.b,e.r)),Ae=A.map((a,i)=>i===red?duplica(a):a),As=serie(Ae),hp=H*(1-As);
 let peor=0;Ae.forEach((a,i)=>{if(a<Ae[peor]-1e-15)peor=i});
 return {A,Ae,As,hp,coste:hp*c,peor,sin:serie(A)}}
/* ---------- 3 · Cartera de tecnologías (miles de €): id, nombre, zona, coste, beneficio anual, requisitos ---------- */
const TEC=[
 {id:'sen',n:'Sensores IIoT en las máquinas',z:'planta',c:12,b:3,r:[]},
 {id:'sca',n:'SCADA de la línea',z:'planta',c:18,b:6,r:['sen']},
 {id:'mes',n:'MES (operaciones de fabricación)',z:'planta',c:30,b:14,r:['sca']},
 {id:'gem',n:'Gemelo digital de la línea',z:'planta',c:25,b:8,r:['sca']},
 {id:'gma',n:'GMAO (gestión del mantenimiento)',z:'planta',c:10,b:5,r:[]},
 {id:'pre',n:'Mantenimiento predictivo',z:'planta',c:15,b:9,r:['sen','gma']},
 {id:'erp',n:'ERP (gestión de la empresa)',z:'negocio',c:28,b:9,r:[]},
 {id:'crm',n:'CRM (gestión de clientes)',z:'negocio',c:8,b:3,r:[]},
 {id:'bi',n:'Cuadro de mando (BI)',z:'negocio',c:9,b:4.5,r:['erp']},
 {id:'por',n:'Portal de pedidos en línea',z:'negocio',c:14,b:6,r:['erp','crm']},
 {id:'int',n:'Integración MES–ERP',z:'ambas',c:12,b:10,r:['mes','erp']}];
/* Una tecnología solo da beneficio si todos sus requisitos están elegidos y activos; el coste se paga siempre. */
function cartera(sel,{P,Y}){
 const S=new Set(sel),act={};const on=id=>{if(id in act)return act[id];const t=TEC.find(x=>x.id===id);return act[id]=S.has(id)&&t.r.every(on)};
 let c=0,b=0,cp=0,cn=0;const faltan=[];
 for(const t of TEC)if(S.has(t.id)){c+=t.c;if(t.z==='planta')cp+=t.c;else if(t.z==='negocio')cn+=t.c;if(on(t.id))b+=t.b;else faltan.push(t.id)}
 return {c,b,cp,cn,n:S.size,faltan,valor:Y*b-c,pay:b>0?c/b:null,cabe:c<=P}}
/* Mejor cartera por búsqueda exhaustiva (2¹¹ combinaciones): mayor valor a Y años dentro del presupuesto; a igualdad, la más barata */
function mejor({P,Y}){
 let best=null;for(let m=0;m<1<<TEC.length;m++){const sel=TEC.filter((_,i)=>m>>i&1).map(t=>t.id),r=cartera(sel,{P,Y});
  if(!r.cabe||r.faltan.length)continue;if(!best||r.valor>best.valor+1e-9||(Math.abs(r.valor-best.valor)<=1e-9&&r.c<best.c))best=Object.assign(r,{sel})}
 return best}
/* ---------- 4 · Conexión IT/OT ----------
   A) Caudal (bit/s) y retraso máximo acumulado (s) en cada nivel. El MES guarda 3 valores por variable (mínimo, media y máximo)
   y el ERP recibe 5 indicadores por máquina. */
function flujo({m,v,B,T1,T2,T3,T4}){
 const n=m*v*B*8,t=[T1/1000,T2,T3*60,T4*3600],q=[n/t[0],n/t[1],3*n/t[2],m*5*B*8/t[3]],ret=[];
 t.reduce((s,x)=>{ret.push(s+x);return s+x},0);
 return {q,ret,peor:ret[3],media:ret[3]/2,gb:m*v*B*31536000/T2/1e9,red:q[0]/q[2]}}
const NIV=['Autómata (nivel 1)','SCADA (nivel 2)','MES (nivel 3)','ERP (nivel 4)'];
const FUN={eje:['Parar un eje al llegar al final de carrera',0.05],vel:['Corregir la velocidad de una cinta',0.5],avi:['Avisar al operario de una temperatura alta',60],rep:['Replanificar el turno tras una avería',7200],fac:['Facturar las piezas entregadas',172800]};
/* Nivel más alto que cumple el plazo: ahí hay más información para decidir. −1 si ninguno llega a tiempo. */
const decide=(ret,plazo)=>{let k=-1;ret.forEach((r,i)=>{if(r<=plazo+1e-9)k=i});return k};
/* B) Red: qué conexiones permite cada arquitectura y a qué equipos se llega saltando de uno a otro */
const NOD=[['rem','Portátil del proveedor','it'],['pc','PC de oficina','it'],['erp','Servidor ERP','it'],['his','Servidor de históricos','dmz'],['sca','SCADA','ot'],['plc','Autómata','ot'],['rob','Robot','ot']];
const ARQ={plana:'Red plana (todo conectado)',fw:'Cortafuegos entre IT y OT',dmz:'Zona intermedia (DMZ) con históricos'};
const CRUCE={fw:['erp>sca','sca>erp'],dmz:['rem>his','pc>his','erp>his','sca>his']};
function permite(arq,a,b){
 if(a===b)return false;if(arq==='plana')return true;
 const z=id=>{const x=NOD.find(n=>n[0]===id)[2];return arq==='fw'&&x==='dmz'?'ot':x};
 return z(a)===z(b)||CRUCE[arq].includes(a+'>'+b)}
function ruta(arq,a,b){ /* búsqueda en anchura: camino con menos saltos */
 const prev={[a]:null},q=[a];while(q.length){const x=q.shift();for(const [y] of NOD)if(!(y in prev)&&permite(arq,x,y)){prev[y]=x;q.push(y)}}
 const alc=Object.keys(prev).filter(x=>x!==a),ot=alc.filter(x=>NOD.find(n=>n[0]===x)[2]==='ot');
 let cam=null;if(a!==b&&b in prev){cam=[];for(let x=b;x!==null;x=prev[x])cam.unshift(x)}
 return {alc,ot,cam,saltos:cam?cam.length-1:null}}
/* ---------- 5 · De extremo a extremo ----------
   Seis etapas: [nombre, horas de trabajo, horas de espera, % de pedidos con error]. Digitalizar una etapa reduce su espera y
   sus errores; el traspaso entre dos etapas solo se acelera si las DOS son digitales y comparten los datos. Horas laborables. */
const ETA=[['Pedido',1,6,.04],['Planificación',2,8,.03],['Compras',2,16,.03],['Producción',12,10,.05],['Calidad',2,6,.02],['Expedición',3,8,.03]];
const TRD=0.1;
function cadena({on,fe,fr,tr,D,h}){
 let val=0,esp=0,bien=1,tras=0,k=0;
 ETA.forEach((e,i)=>{val+=e[1];esp+=e[2]*(on[i]?fe:1);bien*=1-e[3]*(on[i]?fr:1);if(i<5){const d=on[i]&&on[i+1];if(d)k++;tras+=d?TRD:tr}});
 const LT=Math.round((val+esp+tras)*1e9)/1e9; /* evita 44,0999… */return {val,esp,tras,LT,dias:LT/h,ef:val/LT,wip:D*LT/h,err:1-bien,k,n:on.filter(Boolean).length}}
/* ---------- Calculadora ---------- */
const retorno=({inv,ah,cu,Y})=>{const a=ah-cu,neto=a*Y-inv;return {a,pay:a>0?inv/a:null,neto,roi:neto/inv}};
const datos=({v,B,T})=>({q:v*B*8/T,gb:v*B*31536000/T/1e9});
const littlef=({val,LT,D,h})=>({ef:val/LT,wip:D*LT/h,dias:LT/h});
const errores=({n,p,N})=>{const P=1-Math.pow(1-p,n);return {P,N:N*P}};
return {proceso,CASOS,ELEM,aciertos,disp,duplica,serie,cadenaDisp,TEC,cartera,mejor,flujo,NIV,FUN,decide,NOD,ARQ,permite,ruta,ETA,TRD,cadena,retorno,datos,littlef,errores}})();
