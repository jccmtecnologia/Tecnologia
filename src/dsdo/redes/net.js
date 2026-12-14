/* ===== Motor del laboratorio de redes: direcciones IPv4, subredes, red doméstica, velocidad y datos IoT =====
   Funciones puras: las usan las simulaciones, la calculadora, los retos y el banco. tools/test_dsdo_redes.py las compara
   con modelos independientes en Python (módulo ipaddress). */
const NET=(function(){
const parse=s=>{const m=String(s==null?'':s).trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);if(!m)return null;
 const o=m.slice(1).map(Number);return o.every(x=>x>=0&&x<=255)?o:null};
const toInt=o=>((o[0]<<24)>>>0)+(o[1]<<16)+(o[2]<<8)+o[3];
const fromInt=n=>[n>>>24&255,n>>>16&255,n>>>8&255,n&255];
const str=o=>o.join('.');
const maskInt=p=>p===0?0:(0xFFFFFFFF<<(32-p))>>>0;
const mask=p=>fromInt(maskInt(p));
/* prefijo de una máscara escrita con puntos (null si no es una máscara válida: unos seguidos de ceros) */
function prefixOf(s){const o=parse(s);if(!o)return null;const n=toInt(o);let p=0;while(p<32&&(n>>>(31-p)&1))p++;return maskInt(p)===n?p:null}
const bin8=x=>x.toString(2).padStart(8,'0');
const bin=o=>o.map(bin8).join('.');
/* tipo de dirección (RFC 1918, bucle local, enlace local) */
function tipo(o){const [a,b]=o;
 if(a===10||(a===172&&b>=16&&b<=31)||(a===192&&b===168))return 'privada';
 if(a===127)return 'bucle local';if(a===169&&b===254)return 'enlace local (APIPA)';if(a===0)return 'reservada';
 if(a>=224)return a<240?'multidifusión':'reservada';return 'pública'}
/* datos de la subred de una dirección con prefijo p (de 8 a 30) */
function info(o,p){const m=maskInt(p),n=toInt(o),red=(n&m)>>>0,bc=(red|(~m>>>0))>>>0,tot=2**(32-p);
 return {ip:o,p,mask:fromInt(m),red:fromInt(red),bc:fromInt(bc),first:fromInt(red+1),last:fromInt(bc-1),total:tot,hosts:tot-2,tipo:tipo(o),
  esRed:n===red,esBc:n===bc}}
const sameNet=(a,b,p)=>((toInt(a)^toInt(b))&maskInt(p))===0;
/* prefijo más largo (subred más pequeña) que admite n equipos */
function prefixFor(n){for(let p=30;p>=1;p--)if(2**(32-p)-2>=n)return p;return null}

/* ---------- red doméstica: router con DHCP y dispositivos con IP automática o fija ---------- */
/* r = {ip, p, ini, fin} (ini y fin: último octeto del rango DHCP); devs = [{n, modo:'dhcp'|'fija', ip, gw}] */
function diagnostico(r,devs){
 const rip=parse(r.ip),ri=rip?info(rip,r.p):null,out=[];
 if(!ri||ri.esRed||ri.esBc)return {ok:false,err:'La dirección del router no es válida para esa máscara.',devs:[]};
 if(!(r.ini>=1&&r.fin>=r.ini&&r.fin<=254))return {ok:false,err:'El rango DHCP no es válido.',devs:[]};
 const base=ri.red.slice(0,3),pool=[];
 if(r.p>=24)for(let k=r.ini;k<=r.fin;k++){const a=base.concat([k]);if(sameNet(a,rip,r.p)&&toInt(a)!==toInt(rip)&&toInt(a)>toInt(ri.red)&&toInt(a)<toInt(ri.bc))pool.push(a)}
 const fijas=devs.filter(d=>d.modo==='fija').map(d=>parse(d.ip)).filter(Boolean).map(toInt);
 const libres=pool.filter(a=>!fijas.includes(toInt(a)));let k=0;
 const asign=devs.map(d=>d.modo==='dhcp'?(libres[k]?libres[k++]:null):parse(d.ip));
 devs.forEach((d,i)=>{const a=asign[i];let est,msg;
  if(d.modo==='dhcp'){
   if(!a){est='sin red';msg='El servidor DHCP no tiene direcciones libres: amplía el rango.'}
   else{est='internet';msg='Recibe del router su IP, la máscara, la puerta de enlace y el DNS.'}}
  else{const g=parse(d.gw);
   if(!a){est='sin red';msg='La dirección no tiene el formato correcto (cuatro números de 0 a 255).'}
   else if(!sameNet(a,rip,r.p)){est='sin red';msg='Está fuera de la red del router: no puede comunicarse con él.'}
   else if(toInt(a)===toInt(ri.red)||toInt(a)===toInt(ri.bc)){est='sin red';msg='Es la dirección de red o la de difusión: no se puede asignar a un equipo.'}
   else if(toInt(a)===toInt(rip)||asign.some((b,j)=>j!==i&&b&&toInt(b)===toInt(a))){est='conflicto';msg='Conflicto de IP: otro equipo usa la misma dirección.'}
   else if(!g||toInt(g)!==toInt(rip)){est='local';msg='Puerta de enlace incorrecta: llega a la red local, pero no sale a internet.'}
   else if(pool.some(b=>toInt(b)===toInt(a))){est='aviso';msg='Funciona, pero está dentro del rango DHCP: el router podría dársela también a otro equipo.'}
   else{est='internet';msg='Configuración fija correcta y fuera del rango DHCP.'}}
  out.push({n:d.n,modo:d.modo,ip:a?str(a):'—',est,msg})});
 return {ok:true,router:ri,pool:pool.length,devs:out,
  internet:out.filter(d=>d.est==='internet'||d.est==='aviso').length}}

/* ---------- velocidad, servicios en línea y transferencias ---------- */
/* unidades de datos en bytes; las del SI son decimales y las de la IEC (KiB, MiB…) binarias */
const U={bit:1/8,B:1,kB:1e3,MB:1e6,GB:1e9,TB:1e12,KiB:1024,MiB:1024**2,GiB:1024**3,TiB:1024**4};
const conv=(v,de,a)=>v*U[de]/U[a];
/* tiempo (s) para transferir un archivo: tamaño en bytes y velocidad en Mbit/s */
const tiempo=(bytes,mbps)=>bytes*8/(mbps*1e6);
/* tasas orientativas de cada servicio (Mbit/s de bajada) */
const SERV={sd:['Vídeo SD (480p)',3],hd:['Vídeo HD (1080p)',5],uhd:['Vídeo 4K',25],llamada:['Videollamada',3],juego:['Juego en línea',3],musica:['Música',0.32]};
/* datos consumidos en GB a una tasa en Mbit/s durante h horas */
const consumo=(mbps,h)=>mbps*1e6*h*3600/8/1e9;
/* reparto de la conexión entre los servicios simultáneos: n = {sd:2, hd:1, …} */
function reparto(bajada,n){const usado=Object.keys(SERV).reduce((s,k)=>s+(n[k]||0)*SERV[k][1],0);return {usado,libre:bajada-usado,uso:usado/bajada*100,satura:usado>bajada}}
const hms=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+' h ':'')+(h||m?m+' min ':'')+x+' s'};

/* ---------- IoT: volumen de datos y monitorización ---------- */
/* mensajes al día, bytes al día y tasa media (bit/s) de una red de sensores */
function iot(sens,intervalo,bytes){const msg=sens*86400/intervalo;return {msg,dia:msg*bytes,mes:msg*bytes*30,bps:sens*bytes*8/intervalo}}
/* lectura simulada de temperatura (ºC) del sensor en la muestra i, con n muestras en 24 h (sinusoide diaria + ruido fijo) */
const lectura=(i,n,base,amp)=>base+amp*Math.sin(2*Math.PI*(i*24/n-9)/24)+0.8*Math.sin(i*12.9898);
function serie(n,base,amp,umbral){const v=[];for(let i=0;i<n;i++)v.push(lectura(i,n,base,amp));
 const alarm=v.filter(x=>x>umbral).length;return {v,min:Math.min(...v),max:Math.max(...v),media:v.reduce((a,b)=>a+b,0)/n,alarm}}
return {parse,toInt,fromInt,str,mask,maskInt,prefixOf,bin,bin8,tipo,info,sameNet,prefixFor,diagnostico,U,conv,tiempo,SERV,consumo,reparto,hms,iot,lectura,serie}})();
