/* ===== Retos y test · configuración y generadores del laboratorio de redes ===== */
LAB.quiz=function(h){
const {pick}=h,ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'ip',n:'1 · Direcciones IP',ic:'🔢'},{k:'casa',n:'2 · Red doméstica',ic:'🏠'},{k:'vel',n:'3 · Servicios y velocidad',ic:'📶'},{k:'iot',n:'4 · IoT y datos',ic:'🌡️'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',ip:'Simulación 1 · Direcciones IP y máscaras',casa:'Simulación 2 · Red doméstica',vel:'Simulación 3 · Servicios y velocidad',iot:'Simulación 4 · IoT: datos y monitorización',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,ip:3,casa:3,vel:2,iot:2,calculos:2};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const CH={
ip:[
 ()=>{const p=ri(20,30),h=32-p;
  return{t:`Una red tiene el prefijo <b>/${p}</b>. Calcula los bits de equipo y cuántos equipos admite.`,
  f:[{l:'Bits de equipo',u:'bits',a:h},{l:'Equipos',u:'',a:2**h-2}],s:`bits de equipo = 32 − ${p} = ${h} · equipos = 2^${h} − 2 = ${nf(2**h-2,0)}`}},
 ()=>{const p=ri(25,30),o=[192,168,ri(0,20),ri(1,254)],x=NET.info(o,p);
  return{t:`Un equipo tiene la dirección <b>${NET.str(o)}/${p}</b>. Escribe el último número de su dirección de red y el de su dirección de difusión.`,
  f:[{l:'Último octeto de la red',u:'',a:x.red[3]},{l:'Último octeto de la difusión',u:'',a:x.bc[3]}],s:`Bloque = 2^${32-p} = ${2**(32-p)} · red ${NET.str(x.red)} · difusión ${NET.str(x.bc)}`}},
 ()=>{const N=pick([6,10,14,25,30,50,60,100,120,200,250,500,1000]),p=NET.prefixFor(N);
  return{t:`Una red debe admitir <b>${N}</b> equipos. Calcula el prefijo más largo posible y cuántos equipos admite.`,
  f:[{l:'Prefijo',u:'',a:p},{l:'Equipos admitidos',u:'',a:2**(32-p)-2}],s:`menor h con 2^h − 2 ≥ ${N}: h = ${32-p} ⇒ /${p} · ${2**(32-p)-2} equipos`}}],
casa:[
 ()=>{const a=ri(2,120),b=a+ri(10,120);
  return{t:`El DHCP de un router 192.168.1.1/24 reparte de <b>.${a}</b> a <b>.${b}</b>. ¿Cuántas direcciones reparte y cuántas quedan para IP fijas sin contar la del router?`,
  f:[{l:'Direcciones DHCP',u:'',a:b-a+1},{l:'Libres para IP fijas',u:'',a:254-1-(b-a+1)}],s:`DHCP = ${b} − ${a} + 1 = ${b-a+1} · fijas = 254 − 1 − ${b-a+1} = ${254-1-(b-a+1)}`}},
 ()=>{const p=ri(26,29),hs=2**(32-p)-2,pool=ri(2,hs-2);
  return{t:`Un router está en una red <b>/${p}</b> y su DHCP reparte <b>${pool}</b> direcciones. ¿Cuántos equipos admite la red y cuántas direcciones quedan para IP fijas sin contar la del router?`,
  f:[{l:'Equipos de la red',u:'',a:hs},{l:'Libres para IP fijas',u:'',a:hs-1-pool}],s:`equipos = 2^${32-p} − 2 = ${hs} · fijas = ${hs} − 1 − ${pool} = ${hs-1-pool}`}},
 ()=>{const a=ri(2,50),pool=ri(3,12),n=pool+ri(1,6);
  return{t:`El DHCP de un router reparte de <b>.${a}</b> a <b>.${a+pool-1}</b>. Llegan <b>${n}</b> dispositivos que piden IP automática. ¿Cuántos reciben dirección y cuántos se quedan sin red?`,
  f:[{l:'Reciben IP',u:'',a:pool},{l:'Sin red',u:'',a:n-pool}],s:`El rango tiene ${pool} direcciones: reciben ${pool} y se quedan sin IP ${n-pool}.`}}],
vel:[
 ()=>{const G=pick([0.7,1.5,4,8,25,60]),v=pick([10,30,50,100,300,600,1000]),t=NET.tiempo(G*1e9,v);
  return{t:`¿Cuánto tarda en descargarse un archivo de <b>${nf(G,1)} GB</b> con <b>${v} Mbit/s</b>? Da el resultado en segundos y en minutos.`,
  f:[{l:'Tiempo',u:'s',a:t},{l:'Tiempo',u:'min',a:t/60}],s:`t = ${nf(G,1)}·10⁹ · 8 / ${v}·10⁶ = ${nf(t,2)} s = ${nf(t/60,2)} min`}},
 ()=>{const r=pick([3,5,8,15,25]),hd=pick([1,1.5,2,3]),d=pick([7,30]),g=NET.consumo(r,hd*d);
  return{t:`Un servicio de vídeo usa <b>${r} Mbit/s</b>. Se ve <b>${nf(hd,1)} h</b> al día durante <b>${d}</b> días. ¿Cuántos GB gasta en una hora y en total?`,
  f:[{l:'Por hora',u:'GB',a:NET.consumo(r,1)},{l:'Total',u:'GB',a:g}],s:`por hora = ${r}·10⁶·3600/8/10⁹ = ${nf(NET.consumo(r,1),3)} GB · total = ${nf(NET.consumo(r,1),3)} · ${nf(hd*d,1)} = ${nf(g,2)} GB`}},
 ()=>{const B=pick([50,100,300,600]),u=ri(0,4),d=ri(1,6),c=ri(0,4),x=NET.reparto(B,{uhd:u,hd:d,llamada:c});
  return{t:`Con <b>${B} Mbit/s</b> se ven <b>${u}</b> vídeos 4K (25 Mbit/s), <b>${d}</b> vídeos HD (5 Mbit/s) y hay <b>${c}</b> videollamadas (3 Mbit/s). Calcula la velocidad ocupada y el porcentaje de uso.`,
  f:[{l:'Ocupada',u:'Mbit/s',a:x.usado},{l:'Uso',u:'%',a:x.uso}],s:`ocupada = ${u}·25 + ${d}·5 + ${c}·3 = ${nf(x.usado,2)} Mbit/s · uso = ${nf(x.usado,2)} / ${B} = ${nf(x.uso,2)} %`}}],
iot:[
 ()=>{const S=ri(2,60),I=pick([30,60,120,300,600,900]),B=pick([50,80,100,150,200]),o=NET.iot(S,I,B);
  return{t:`<b>${S}</b> sensores envían <b>${B} bytes</b> cada <b>${I} s</b>. Calcula los mensajes al día y los datos al día (MB).`,
  f:[{l:'Mensajes al día',u:'',a:o.msg},{l:'Datos al día',u:'MB',a:o.dia/1e6}],s:`mensajes = ${S} · 86 400 / ${I} = ${nf(o.msg,0)} · datos = ${nf(o.msg,0)} · ${B} = ${nf(o.dia/1e6,4)} MB`}},
 ()=>{const S=ri(5,100),I=pick([60,300,600,900,3600]),B=pick([40,100,250]),o=NET.iot(S,I,B);
  return{t:`<b>${S}</b> sensores envían <b>${B} bytes</b> cada <b>${I} s</b>. Calcula la tasa media del sistema (bit/s) y los datos de un mes de 30 días (MB).`,
  f:[{l:'Tasa media',u:'bit/s',a:o.bps},{l:'Datos al mes',u:'MB',a:o.mes/1e6}],s:`tasa = ${S}·${B}·8/${I} = ${nf(o.bps,3)} bit/s · mes = ${nf(o.msg,0)}·${B}·30 = ${nf(o.mes/1e6,3)} MB`}},
 ()=>{const S=pick([10,20,40,50]),B=pick([100,200]),M=pick([1,2,5]),I=S*86400*B/(M*1e6);
  return{t:`<b>${S}</b> sensores envían mensajes de <b>${B} bytes</b>. Para no pasar de <b>${M} MB</b> al día, ¿cada cuántos segundos debe enviar cada sensor como mínimo? ¿Cuántos mensajes al día serían?`,
  f:[{l:'Intervalo',u:'s',a:I},{l:'Mensajes al día',u:'',a:M*1e6/B}],s:`Δt = ${S} · 86 400 · ${B} / ${M}·10⁶ = ${nf(I,2)} s · mensajes = ${M}·10⁶ / ${B} = ${nf(M*1e6/B,0)}`}}],
calculos:[
 ()=>{const v=pick([1,2,4,8,16,32,64]),r=NET.conv(v,'GB','MiB');
  return{t:`Un pendrive tiene <b>${v} GB</b>. ¿Cuántos MiB son y cuántos GiB?`,
  f:[{l:'MiB',u:'MiB',a:r},{l:'GiB',u:'GiB',a:NET.conv(v,'GB','GiB')}],s:`${v}·10⁹ / 2²⁰ = ${nf(r,2)} MiB · ${v}·10⁹ / 2³⁰ = ${nf(NET.conv(v,'GB','GiB'),3)} GiB`}},
 ()=>{const v=pick([10,50,100,300,600,1000]);
  return{t:`Una conexión de <b>${v} Mbit/s</b>, ¿cuántos MB por segundo descarga como máximo? ¿Cuántos GB en una hora?`,
  f:[{l:'Velocidad',u:'MB/s',a:v/8},{l:'En una hora',u:'GB',a:NET.consumo(v,1)}],s:`${v} / 8 = ${nf(v/8,3)} MB/s · ${nf(v/8,3)} · 3600 / 1000 = ${nf(NET.consumo(v,1),2)} GB`}},
 ()=>{const p=ri(16,30),x=NET.info([172,16,ri(0,255),ri(1,254)],p),m=NET.mask(p);
  return{t:`Escribe en decimal los octetos 3.º y 4.º de la máscara <b>/${p}</b> y el número de equipos de la red.`,
  f:[{l:'Tercer octeto',u:'',a:m[2]},{l:'Cuarto octeto',u:'',a:m[3]},{l:'Equipos',u:'',a:x.hosts}],s:`/${p} = ${NET.str(m)} · equipos = 2^${32-p} − 2 = ${nf(x.hosts,0)}`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'ip',tolNote:'Se admite un 1 % de error. '};
};
