/* ===== Motor del laboratorio de tecnologías habilitadoras digitales (funciones puras, sin DOM) =====
   Modelos simplificados y didácticos. Las empresas son ficticias y los costes, alcances, consumos y tiempos son orientativos. */
const THD=(function(){
/* ---------- 1 · Mapa de tecnologías: clave → nombre, características, planta, negocio y límite ---------- */
const TEC={
 iiot:{n:'Internet industrial de las cosas (IIoT)',c:'Sensores y máquinas conectados que envían datos de forma continua',p:'Medir vibración, temperatura o consumo',g:'Cobrar por uso y dar servicio a distancia',l:'Baterías, cobertura y más puntos que proteger'},
 bda:{n:'Big data y analítica',c:'Trata muchos datos, variados y rápidos, para encontrar patrones',p:'Relacionar parámetros y defectos',g:'Prever la demanda y ajustar precios',l:'Sin datos de calidad no hay buenas conclusiones'},
 ia:{n:'Inteligencia artificial',c:'Aprende de ejemplos para clasificar, predecir o generar',p:'Inspección visual y predicción de averías',g:'Asistentes, presupuestos y documentos',l:'Se equivoca: necesita supervisión y datos'},
 nub:{n:'Nube y computación en el borde',c:'Capacidad de cálculo y almacenamiento a demanda, lejos o cerca de la máquina',p:'Procesar cerca de la línea',g:'Compartir datos entre sedes sin servidores propios',l:'Depende de la conexión y del proveedor'},
 g5:{n:'Redes 5G',c:'Comunicación inalámbrica rápida, con poca latencia y muchos dispositivos',p:'Vehículos autoguiados y equipos móviles',g:'Conectar obras y equipos en la calle',l:'Coste y cobertura dentro de la nave'},
 cob:{n:'Robótica colaborativa',c:'Robots preparados para compartir espacio con personas, con fuerza o velocidad limitadas',p:'Atornillar, alimentar máquinas y paletizar',g:'Aceptar series cortas con cambios rápidos',l:'Exige evaluación de riesgos de cada aplicación'},
 adi:{n:'Fabricación aditiva',c:'Construye piezas capa a capa a partir de un modelo digital, sin utillaje',p:'Prototipos, utillajes y repuestos',g:'Piezas a medida y catálogo de repuestos digital',l:'Lenta y cara en series grandes'},
 gem:{n:'Gemelo digital',c:'Modelo virtual que recibe datos del equipo real y permite ensayar cambios',p:'Puesta en marcha virtual y ajuste de la línea',g:'Enseñar y validar el producto antes de fabricarlo',l:'Hay que mantenerlo igual que el equipo real'},
 rax:{n:'Realidad aumentada y virtual',c:'Superpone información a lo que se ve o crea un entorno simulado',p:'Guiar reparaciones y formar sin riesgo',g:'Asistencia remota y demostraciones',l:'Ergonomía de los visores y coste de los contenidos'},
 blo:{n:'Cadena de bloques',c:'Registro compartido en el que cada bloque lleva el resumen del anterior',p:'Certificar lotes y calibraciones',g:'Trazabilidad entre empresas que no se conocen',l:'No garantiza que el dato de entrada sea cierto'}};
const CASOS=[
 ['Saber cada minuto la vibración de 200 motores repartidos por la planta','iiot','Hace falta medir y enviar datos desde muchos puntos.'],
 ['Descubrir qué combinación de 40 parámetros aparece cuando hay defectos','bda','Se buscan patrones en muchos datos.'],
 ['Distinguir por la imagen las piezas con grietas, a partir de ejemplos','ia','El sistema aprende a clasificar con ejemplos.'],
 ['Que cinco plantas consulten los mismos planos sin comprar servidores','nub','Se contrata capacidad a demanda.'],
 ['Conectar sin cables vehículos que se mueven por una nave muy grande','g5','Necesitan movilidad, poca latencia y muchos dispositivos.'],
 ['Ayudar a una persona a atornillar sin separarla con una valla','cob','Persona y robot comparten el espacio, tras evaluar los riesgos.'],
 ['Fabricar dos repuestos de una máquina que ya no se vende','adi','Serie mínima y sin utillaje.'],
 ['Ensayar un cambio de velocidad de la línea antes de aplicarlo','gem','Se prueba en un modelo alimentado con datos reales.'],
 ['Ver sobre el motor real las instrucciones para desmontarlo','rax','La información se superpone a lo que se ve.'],
 ['Que varios proveedores registren un lote sin que nadie pueda cambiarlo después sin que se note','blo','Es un registro compartido y encadenado.']];
const OBJ={ave:['Reducir las averías',['iiot','bda','ia','gem','rax']],lan:['Acortar el lanzamiento de productos',['adi','gem','nub','rax']],ene:['Gastar menos energía y material',['iiot','bda','ia','gem','adi']],erg:['Mejorar la seguridad y la ergonomía',['cob','rax','gem']],ser:['Ofrecer servicios nuevos al cliente',['iiot','nub','bda','g5','rax']],tra:['Asegurar la trazabilidad',['iiot','blo','nub','bda']]};
const aciertos=(lista,r)=>lista.reduce((n,c,i)=>n+(r[i]===c[1]?1:0),0);
/* Lista de comprobación del informe: cinco condiciones */
function informe({emp,obj,sel,con}){
 const rel=sel.filter(t=>OBJ[obj][1].includes(t)),ok=[emp.trim().length>=3,sel.length>=2&&sel.length<=4,sel.length>0&&rel.length===sel.length,con.trim().length>=80,/planta/i.test(con)&&/negocio|cliente|oficina|venta/i.test(con)];
 return {rel,ok,n:ok.filter(Boolean).length}}
/* ---------- 2 · Nodo IIoT: comunicación y autonomía ----------
   alcance (m), caudal útil (bit/s), corriente al transmitir (mA), tiempo fijo de conexión (s), carga máxima (B), ciclo máximo */
const COM={
 cab:{n:'Cable Ethernet',al:100,v:1e8,i:0,t0:0,max:1e9,cic:1},
 wifi:{n:'Wifi',al:50,v:2e7,i:200,t0:2,max:1e9,cic:1},
 ble:{n:'Bluetooth de baja energía',al:50,v:2.5e5,i:10,t0:.1,max:1e9,cic:1},
 lora:{n:'LoRaWAN',al:3000,v:5000,i:40,t0:.05,max:200,cic:.01},
 movil:{n:'Red móvil para IoT',al:10000,v:5e4,i:150,t0:5,max:1e9,cic:1}};
function nodo(id,{R,D,T,Q,u,Is,cable}){
 const c=COM[id],aire=8*D/c.v,ton=c.t0+aire,per=T*60,ciclo=aire/per,falla=[];
 if(R>c.al)falla.push('alcance');if(D>c.max)falla.push('tamaño del mensaje');if(ciclo>c.cic)falla.push('tiempo de emisión');if(ton>per)falla.push('no da tiempo');if(id==='cab'&&!cable)falla.push('sin toma ni cable');
 const im=id==='cab'?null:(c.i*Math.min(ton,per)+Is/1000*Math.max(0,per-ton))/per,h=im?Q*u/im:null;
 return {id,aire,ton,ciclo,im,h,a:h===null?null:h/8760,falla,ok:!falla.length}}
/* Recomendada: el cable si se puede; si no, la viable de mayor autonomía */
function elige(p){const l=Object.keys(COM).map(id=>nodo(id,p)),v=l.filter(x=>x.ok);return {l,mejor:v.find(x=>x.id==='cab')||v.sort((a,b)=>b.a-a.a)[0]||null}}
/* ---------- 3 · Fabricación aditiva frente a fabricación con utillaje ---------- */
const MAT={pla:['PLA',1.24],pa:['Nailon PA12',1.01],al:['Aluminio',2.7],ac:['Acero inoxidable',7.9]};
const EXA=.05; /* material extra de la aditiva: soportes y purgas */
function aditiva({V,mat,p,q,ch,U,cu,n,w}){
 const m=V*MAT[mat][1]/1000,t=V/q,ca=m*(1+EXA)*p+t*ch,eq=ca>cu?U/(ca-cu):null;
 return {m,t,ca,cc:U/n+cu,ta:ca*n,tc:U+cu*n,eq,ra:m*EXA*n,rc:m*w*n,gana:ca*n<=U+cu*n?'a':'c'}}
/* Repuestos guardados frente a repuestos bajo demanda (archivo digital) */
const repuestos=({R,v,h,d,ca})=>({inm:R*v,alm:R*v*h,dig:d*ca,ah:R*v*h-d*ca});
/* ---------- 4 · Robótica colaborativa ---------- */
function celula({A,B,k,c,H,e,D}){ /* persona sola frente a persona y cobot en paralelo */
 const solo=A+B,cob=Math.max(A,B*k)+c,s=H*3600*e,takt=s/D;
 return {solo,cob,n0:Math.floor(s/solo+1e-9),n1:Math.floor(s/cob+1e-9),takt,mej:solo/cob-1,lim:A>=B*k?'persona':'cobot',esp:Math.abs(A-B*k)}}
/* Separación S = v_h·(T_r + T_s) + v_r·T_r + v_r·T_s/2 + C (mm, mm/s, s): frenado con deceleración constante */
function separa({vh,vr,Tr,Ts,C,d}){const a=vh*(Tr+Ts),b=vr*Tr,f=vr*Ts/2,S=a+b+f+C,vm=Math.max(0,(d-C-a)/(Tr+Ts/2));return {a,b,f,S,vm,ok:d>=S}}
/* ---------- 5 · Economía sostenible y nuevos mercados ----------
   Ventilador: con compuerta P = Pn·(0,6 + 0,4·φ); con variador P = Pn·φ³/0,96 (ley de afinidad) */
const pComp=(P,f)=>P*(.6+.4*f),pVar=(P,f)=>P*f*f*f/.96;
function ventila({P,h1,h2,f,dias,eur,fe}){const E0=dias*(h1*pComp(P,1)+h2*pComp(P,f)),E1=dias*(h1*pVar(P,1)+h2*pVar(P,f)),ah=E0-E1;return {p0:pComp(P,f),p1:pVar(P,f),E0,E1,ah,pc:ah/E0,eur:ah*eur,co2:ah*fe/1000}}
/* Vender el equipo o cobrar por el aire comprimido consumido */
function servicio({CE,PV,q,f,cm,M}){const ing=q*f,mn=ing-cm;return {ing,mn,ven:PV-CE,rec:mn>0?CE/mn:null,eq:mn>0?PV/mn:null,ser:-CE+mn*M,cli0:PV+cm*M,cli1:ing*M}}
/* ---------- Calculadora ---------- */
const autonomia=({Q,I0,I1,t,T})=>{const im=(I1*t+I0/1000*(T-t))/T;return {im,h:Q/im,d:Q/im/24}};
const aire=({D,v,n})=>({t:8*D/v,dia:n*8*D/v,c:n*8*D/v/864});
return {TEC,CASOS,OBJ,aciertos,informe,COM,nodo,elige,MAT,EXA,aditiva,repuestos,celula,separa,pComp,pVar,ventila,servicio,autonomia,aire}})();
