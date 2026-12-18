/* ===== Motor del laboratorio de sistemas en la nube (funciones puras, sin DOM) =====
   Modelos simplificados y didácticos. Las empresas son ficticias y los precios, potencias, latencias y horas son orientativos. */
const NUB=(function(){
/* ---------- 1 · Modelos de servicio ---------- */
const CASOS=[
 ['Correo electrónico de empresa que se usa desde el navegador','s','Es una aplicación terminada.'],
 ['Servidores virtuales vacíos en los que instalas el sistema operativo','i','Solo alquilas infraestructura.'],
 ['Plataforma en la que subes tu programa y ella lo ejecuta','p','El proveedor pone el entorno y tú, la aplicación.'],
 ['GMAO contratada por usuario y mes','s','Usas el programa; no lo instalas.'],
 ['Base de datos gestionada: creas las tablas y el proveedor la actualiza','p','El proveedor mantiene el motor y tú lo usas para tu aplicación.'],
 ['Discos virtuales que conectas a tus máquinas virtuales','i','Es almacenamiento básico.'],
 ['Suite de ofimática en línea','s','Es un programa completo a través de la red.'],
 ['Servicio que recibe los mensajes de tus sensores y te deja programar qué hacer con ellos','p','Es una pieza para construir tu aplicación.'],
 ['Red virtual con sus direcciones y su cortafuegos','i','Es infraestructura de red.']];
/* capas: nombre y horas de administración al mes por aplicación */
const CAPAS=[['Edificio, energía y red',1],['Servidores y discos',2],['Virtualización',1],['Sistema operativo',3],['Base de datos y entorno',3],['Aplicación',4],['Datos, usuarios y permisos',2]];
const MOD={propio:['Servidor propio',0],iaas:['IaaS · infraestructura',3],paas:['PaaS · plataforma',5],saas:['SaaS · aplicación',6]}; /* primera capa que gestiona el cliente */
const aciertos=(l,r)=>l.reduce((n,c,i)=>n+(r[i]===c[1]?1:0),0);
function reparto(m,{n,ch}){const k=MOD[m][1],h=CAPAS.slice(k).reduce((s,c)=>s+c[1],0),t=CAPAS.reduce((s,c)=>s+c[1],0);return {tuyas:7-k,prov:k,h:h*n,coste:h*n*ch,red:1-h/t}}
/* ---------- 2 · Servidor propio o nube con demanda variable (meses de 30 días) ---------- */
function costes({b,p,hp,res,ci,cm,cu,M}){
 p=Math.max(p,b);const n=Math.ceil(p*(1+res)-1e-9),uh=p*hp+b*(24-hp),ela=uh*30*cu,fija=p*24*30*cu,om=n*cm,dif=ela-om;
 return {p,n,uh,uso:uh/(24*n),ela,fija,om,ini:n*ci,tp:n*ci+om*M,te:ela*M,tf:fija*M,eq:dif>0?n*ci/dif:null,ah:fija>0?1-ela/fija:0}}
/* ---------- 3 · Dónde procesar ----------
   tiempo = latencia + transmisión + cálculo (ms). Potencia en millones de operaciones por segundo. */
const NIV=[['mist','Mist · en el sensor',50],['edge','Edge · junto a la máquina',2000],['fog','Fog · servidor de planta',20000],['nube','Nube · centro de datos',500000]];
const V_EDGE=50; /* Mbit/s entre el sensor y el equipo de borde */
function tiempos({D,op,vp,vi,lat,int}){
 const L=[0,2,5,lat],V=[null,V_EDGE,vp,vi];
 return NIV.map((x,i)=>{const tx=V[i]?D*8/V[i]:0,tc=op/x[2]*1000;return {id:x[0],lat:L[i],tx,tc,t:L[i]+tx+tc,disp:i<3||int}})}
function coloca(l,plazo){let alto=-1,rap=-1;l.forEach((x,i)=>{if(!x.disp)return;if(x.t<=plazo+1e-9)alto=i;if(rap<0||x.t<l[rap].t)rap=i});return {alto,rap}}
/* ---------- 4 · Filtrar en el borde ---------- resumen: 4 valores por sensor (mínimo, media, máximo y número de lecturas) */
const MES=2592000;
function borde({N,B,f,Te,pe,V,eur,hc,mem}){
 const bruto=N*B*f,env=N*4*B/(Te*60)+pe*bruto,vl=V*1000/8,cola=env*3600*hc,cap=mem*1e6,rec=vl>env?Math.min(cola,cap)/(vl-env)/60:null;
 return {bruto,env,red:1-env/bruto,gb0:bruto*MES/1e9,gb1:env*MES/1e9,c0:bruto*MES/1e9*eur,c1:env*MES/1e9*eur,cabe0:bruto<=vl,cabe1:env<=vl,cola:cola/1e6,aguanta:cap/env/3600,pierde:Math.max(0,cola-cap)/1e6,rec}}
/* ---------- 5 · Sistemas conectados ---------- */
function enlaces({m,k,h,q,ch}){const d=m*k,c=m+k;return {d,c,hd:d*h,hc:c*h,ah:(d-c)*h*ch,nd:m,ent:m*k*q}}
function conexion({a1,a2,an,al}){const c=1-(1-a1)*(1-a2),s=c*an;return {c,s,h:8760*(1-s),hl:8760*(1-al)}}
/* ---------- Calculadora ---------- */
const subida=({G,v})=>({s:G*8000/v});
const fibra=km=>2*km/200; /* ida y vuelta en ms a 200 000 km/s */
return {CASOS,CAPAS,MOD,aciertos,reparto,costes,NIV,V_EDGE,tiempos,coloca,borde,enlaces,conexion,subida,fibra}})();
