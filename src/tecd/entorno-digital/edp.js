/* ===== Motor del laboratorio de entorno digital personal (funciones puras, sin DOM) =====
   Personas, cuentas, programas y averías inventados. No usa ni guarda contraseñas: las claves son letras. */
const EDP=(function(){
const aciertos=(l,r)=>l.reduce((n,c,i)=>n+(r[i]===c[1]?1:0),0);
/* ---------- 1 · El equipo ---------- */
const PIE=[['Ratón','ent','Lleva tus órdenes al ordenador.'],['Altavoz','sal','El ordenador lo usa para darte información.'],['Pantalla táctil','es','Muestra información y también recoge tus toques.'],['Procesador','pro','Ejecuta las instrucciones de los programas.'],['Disco SSD','alm','Guarda los datos aunque se apague el equipo.'],['Tarjeta wifi','com','Envía y recibe datos por radio.'],['Windows, Linux o Android','so','Maneja el hardware y deja que funcionen las aplicaciones.'],['Navegador web','app','Es un programa para una tarea concreta: ver páginas.']];
const NPIE=[['ent','hardware de entrada'],['sal','hardware de salida'],['es','hardware de entrada y salida'],['pro','hardware de proceso'],['alm','hardware de almacenamiento'],['com','hardware de comunicación'],['so','software: sistema operativo'],['app','software: aplicación']];
/* consulta: n nombre, q queja, pru [prueba, minutos], cau [causa, resultado de cada prueba, arreglo], cas causa oculta de cada caso */
const CON=[
 {n:'El vídeo no se oye',q:'«Le doy a reproducir y no se oye nada por los auriculares».',
  pru:[['Mirar el icono del volumen',1],['Reproducir otro vídeo en el navegador',1],['Abrir otro programa con sonido',2],['Mirar qué salida de sonido está elegida',1],['Probar con otros auriculares',2],['Reiniciar el equipo',5]],
  cau:[['El volumen está silenciado',['silenciado','no se oye','no se oye','los auriculares','no se oye','sigue igual'],'Quita el silencio y sube el volumen poco a poco.'],
   ['El vídeo se grabó sin sonido',['al 80 %','se oye','se oye','los auriculares','no se oye','sigue igual'],'El equipo está bien: pide otra copia del vídeo.'],
   ['El navegador está silenciado',['al 80 %','no se oye','se oye','los auriculares','no se oye','sigue igual'],'Activa el sonido del navegador en el mezclador de volumen.'],
   ['Los auriculares están rotos',['al 80 %','no se oye','no se oye','los auriculares','se oye','sigue igual'],'Cambia los auriculares y lleva los rotos al punto limpio.'],
   ['El sonido sale por otro aparato',['al 80 %','no se oye','no se oye','un altavoz Bluetooth','no se oye','sigue igual'],'Elige los auriculares como salida de sonido.'],
   ['El programa que maneja el sonido se ha bloqueado',['al 80 %','no se oye','no se oye','los auriculares','no se oye','ya se oye'],'Al reiniciar se ha arreglado. Si se repite, actualiza el controlador de sonido.']],cas:[3,0,5,1,4,2]},
 {n:'El portátil va muy lento',q:'«Desde ayer tarda muchísimo en todo».',
  pru:[['Mirar el espacio libre del disco',1],['Mirar cuánta memoria está ocupada',1],['Mirar qué programa usa más el procesador',1],['Acercar la mano a la rejilla de ventilación',1],['Trabajar sin conexión un momento',2],['Pasar el antivirus',15]],
  cau:[['El disco está lleno',['quedan 0,4 GB','55 %','ninguno destaca','aire templado','igual de lento','no encuentra nada'],'Borra lo que sobra o pásalo a otro disco, con copia.'],
   ['Hay demasiados programas abiertos',['quedan 90 GB','98 %','ninguno destaca','aire templado','igual de lento','no encuentra nada'],'Cierra programas y pestañas que no uses.'],
   ['Hay un programa malicioso',['quedan 90 GB','55 %','uno desconocido','aire templado','igual de lento','encuentra malware'],'Desconéctalo de la red, elimina el malware con el antivirus y cambia tus claves desde otro equipo.'],
   ['Está sobrecalentado',['quedan 90 GB','55 %','ninguno destaca','quema y apenas sale aire','igual de lento','no encuentra nada'],'Apágalo y pide que limpien la ventilación. No lo uses sobre la cama.'],
   ['Se está actualizando',['quedan 90 GB','55 %','el actualizador','aire templado','igual de lento','no encuentra nada'],'Déjalo terminar, enchufado a la corriente.'],
   ['La conexión a internet es mala',['quedan 90 GB','55 %','ninguno destaca','aire templado','va bien','no encuentra nada'],'El equipo está bien: acércate al router o avisa a la compañía.']],cas:[4,1,5,0,2,3]}];
/* c consulta, k caso, h pruebas hechas (true/false), d causa propuesta o null */
function averia({c,k,h,d}){const C=CON[c],re=C.cau[C.cas[k]],pos=C.cau.map((x,i)=>i).filter(i=>h.every((s,j)=>!s||C.cau[i][1][j]===re[1][j]));
 const min=C.pru.reduce((s,p,j)=>s+(h[j]?p[1]:0),0),bien=d===C.cas[k],e=d==null?null:bien?(pos.length===1?'seguro':'suerte'):pos.includes(d)?'cabe':'no';return {res:re[1],pos,min,n:h.filter(Boolean).length,e,arr:re[2]}}
/* memoria en MB, orientativa */
const SOM=3000,APP=[['Navegador con 10 pestañas',2000],['Videollamada',1000],['Hoja de cálculo',500],['Música',300],['Editor de fotos',2500],['CAD en 3D',3500],['Videojuego',6000]];
function memoria({M,on}){const u=SOM+APP.reduce((s,a,i)=>s+(on[i]?a[1]:0),0),T=M*1000;return {u,p:u/T*100,falta:Math.max(0,u-T),libre:Math.max(0,T-u),e:u*4<=T*3?'bien':u<=T?'justo':'lento'}}
/* ---------- 2 · Conexiones ---------- */
const TEC=[['Escuchar música con unos auriculares sin cable','bt','Poca distancia y poco gasto de batería.'],['Pagar el autobús acercando la tarjeta','nfc','Solo funciona a unos centímetros: así no se paga sin querer.'],['Conectar los portátiles de la clase a internet','wifi','Da servicio a muchos equipos en un edificio.'],['Mirar un mapa en internet en mitad del campo','mov','Las antenas de telefonía cubren kilómetros.'],['Que el móvil sepa en qué punto del mapa está','sat','Escucha a los satélites de GPS y Galileo; no necesita internet.'],['Un ordenador fijo que mueve archivos enormes','cab','Es lo más rápido y estable, y no se mueve.'],['Llevar internet desde la central hasta el barrio','fib','Manda la información con luz, muy deprisa y muy lejos.'],['Un teclado inalámbrico a un metro de la tableta','bt','Es para lo que nació: quitar cables cortos.']];
const NTEC=[['bt','Bluetooth'],['cab','cable de red (Ethernet)'],['fib','fibra óptica'],['mov','red móvil (4G o 5G)'],['nfc','NFC'],['sat','navegación por satélite'],['wifi','wifi']];
/* casa de 3 × 2 habitaciones de 4 × 4 m. Tabiques corrientes, y un muro de hormigón entre la segunda y la tercera columna */
const HAB=['Dormitorio','Baño','Taller','Salón','Cocina','Estudio'];
const BAN={2:{n:'2,4 GHz',f:2400,t:10,h:22,v:[80,40,10,0]},5:{n:'5 GHz',f:5000,t:15,h:30,v:[500,200,40,0]}};
function pot(a,b,k){const B=BAN[k],c1=a%3,c2=b%3,dc=Math.abs(c1-c2),dr=Math.abs((a/3|0)-(b/3|0)),d=a===b?1.5:4*Math.hypot(dc,dr),hor=Math.max(c1,c2)===2&&Math.min(c1,c2)<2?1:0;
 return 20-(20*Math.log10(d)+20*Math.log10(B.f)-27.55)-(dc-hor+dr)*B.t-hor*B.h}
const niv=p=>p>=-60?0:p>=-70?1:p>=-80?2:3,NIV=['muy buena','buena','débil','sin señal'];
/* r router, k banda, p repetidor (−1: no hay). El repetidor reparte a la mitad de velocidad */
function wifi({r,k,p}){const v=x=>BAN[k].v[niv(x)],pr=p<0?null:pot(r,p,k),va=p>=0&&p!==r&&pr>=-70;
 const l=HAB.map((_,i)=>{const a=pot(r,i,k),b=va?pot(p,i,k):-999;return b>a?{p:b,v:Math.min(v(pr),v(b))/2,rep:true}:{p:a,v:v(a),rep:false}}).map(o=>({...o,n:niv(o.p)}));
 const bu=l.filter(o=>o.n<2).length,peor=l.reduce((m,o,i)=>o.p<l[m].p?i:m,0);return {l,bu,peor,va,pr,e:bu===6?'toda':bu>=4?'casi':'mala'}}
/* T kB, C bytes de datos por paquete, q se pierde uno de cada q (0: ninguno), v Mb/s. Cabecera de 40 bytes */
const CAB=40;
function paquetes({T,C,q,v}){const B=T*1000,n=Math.ceil(B/C),ult=B-(n-1)*C,r=q?Math.floor(n/q):0,re=r*C-(r&&n%q===0?C-ult:0),tot=B+n*CAB+re+r*CAB;return {n,r,env:n+r,tot,ef:B/tot*100,ms:tot*8/v/1000}}
/* ---------- 3 · Herramientas ---------- */
const PER=['Cámara','Micrófono','Ubicación','Contactos','Archivos','Notificaciones'];
/* aplicación: [nombre, permisos necesarios, permisos opcionales, explicación] */
const APS=[['Calculadora',[],[],'Solo hace cuentas: no necesita nada tuyo.'],['Mapas para ir al instituto',[2],[1,5],'Sin ubicación no puede guiarte. El micrófono solo hace falta si le hablas.'],['Videollamadas de clase',[0,1],[4,5],'Necesita verte y oírte, mientras dura la llamada.'],['Escáner de apuntes',[0,4],[],'Hace la foto con la cámara y guarda el PDF.'],['Puzles sin conexión',[],[5],'Un puzle no necesita saber dónde estás ni a quién conoces.'],['Grabadora para el pódcast',[1,4],[],'Graba tu voz y la guarda en un archivo.']];
function permisos({a,on}){const [,nec,opt]=APS[a],si=PER.map((_,i)=>i).filter(i=>on[i]),f=nec.filter(i=>!on[i]),s=si.filter(i=>!nec.includes(i)&&!opt.includes(i)),o=si.filter(i=>opt.includes(i));return {f,s,o,n:si.length,e:f.length?'falta':s.length?'sobra':o.length?'opc':'justo'}}
/* avisos del aula virtual: [tipo, cuántos por semana, importancia] */
const AVI=[['Tareas nuevas y cambios de fecha',5,'imp'],['Mensajes del profesorado',3,'imp'],['Notas publicadas',2,'util'],['Foro de la clase',20,'util'],['Novedades y publicidad',15,'nada']];
const MOD=[['m','Al momento'],['r','En un resumen diario'],['n','Desactivado']],MAX=10,CTE=3;
function avisos(m){const int=AVI.reduce((s,a,i)=>s+(m[i]==='m'?a[1]:0),0),hay=(t,k)=>AVI.some((a,i)=>a[2]===t&&m[i]===k),per=AVI.reduce((s,a,i)=>s+(a[2]!=='nada'&&m[i]==='n'?a[1]:0),0);
 return {int,min:int*CTE,per,res:AVI.reduce((s,a,i)=>s+(m[i]==='r'?a[1]:0),0),e:hay('imp','n')?'pierde':hay('imp','r')?'tarde':int>MAX?'mucho':hay('util','n')?'util':'bien'}}
/* programas inventados: [nombre, licencia, sistemas, MB, funciona sin conexión, con publicidad, código abierto, tipo de precio, euros] */
const PRG=[['Trazo','libre','WML',400,1,0,1,'cero',0],['NubeFoto','gratuita con publicidad','WMLC',0,0,1,0,'cero',0],['PixelGo','gratuita, no libre','W',600,1,0,0,'cero',0],['FotoPro','de suscripción','WM',2800,1,0,0,'mes',12],['Estudio 30','de prueba: 30 días y después pago único','WM',900,1,0,0,'prueba',40]];
const SIS=[['W','Windows'],['M','macOS'],['L','Linux'],['C','ChromeOS (solo web)']];
const precio=(p,n,m)=>p[7]==='mes'?p[8]*n*m:p[7]==='prueba'?(m<=1?0:p[8]*n):0;
/* s sistema, off sin conexión, ad sin publicidad, ab código abierto, G MB libres, n equipos, m meses */
function programas({s,off,ad,ab,G,n,m}){const l=PRG.map(p=>({nom:p[0],sis:p[2].includes(s),esp:p[3]<=G,off:!off||!!p[4],ad:!ad||!p[5],ab:!ab||!!p[6],eur:precio(p,n,m)})).map(o=>({...o,ok:o.sis&&o.esp&&o.off&&o.ad&&o.ab})),v=l.filter(o=>o.ok);return {l,n:v.length,mej:v.length?v.reduce((a,b)=>b.eur<a.eur?b:a):null}}
/* ---------- 4 · Guardar ---------- */
const ARC=[['IMG_4512.jpg · la fachada terminada','fot','Las fotos, juntas y con la fecha en el nombre.'],['memoria_v03.odt · la que estás escribiendo','mem','El número de versión dice cuál es la última.'],['memoria_v02.odt · la de la semana pasada','ant','No se borra: puede hacer falta, pero no debe estorbar.'],['casa_plano_v02.pdf','pla','Es el plano que vale.'],['casa_plano_v02 (1).pdf · idéntico al anterior','pap','Es una descarga repetida: ocupa y confunde.'],['soporte_motor.stl','pla','Es el modelo en 3D de una pieza: va con los planos.'],['materiales_precios.ods','pre','Las cuentas, con el presupuesto.'],['ascensor_prueba.mp4','fot','Un vídeo de la maqueta, con las imágenes.']];
const NARC=[['fot','Fotos y vídeos'],['mem','Memoria'],['pla','Planos y piezas'],['pre','Presupuesto'],['ant','Versiones antiguas'],['pap','Papelera']];
const LUG={por:['Portátil','disco interno'],usb:['Pendrive de la mochila','memoria USB'],dis:['Disco externo en casa','disco externo'],ins:['Equipo del instituto','disco interno'],nub:['Nube','nube']};
const INC=[['Se rompe el portátil',()=>['por']],['Roban la mochila',()=>['por','usb']],['Incendio en casa',()=>['por','usb','dis']],['Borras la carpeta y te das cuenta una semana después',q=>q.nub==='sin'?['por','nub']:['por']],['Un ransomware cifra el portátil',q=>['por',...(q.enc?['dis']:[]),...(q.nub==='sin'?['nub']:[])]]];
/* usb, dis, ins: hay copia; enc: disco siempre enchufado; nub: no · sin (sincronizada, sin historial) · his (con historial) */
function copias(q){const t=['por',...['usb','dis','ins'].filter(k=>q[k]),...(q.nub!=='no'?['nub']:[])],so=new Set(t.map(k=>LUG[k][1])).size,fu=t.filter(k=>k==='ins'||k==='nub').length,r=INC.map(i=>{const p=i[1](q);return t.filter(k=>!p.includes(k))}),sal=r.filter(x=>x.length).length,regla=t.length>=3&&so>=2&&fu>=1;return {t,so,fu,r,sal,regla,e:regla?(sal===5?'bien':'casi'):'mal'}}
/* e estrategia (com, dif, inc), F GB de la completa, c GB que cambian cada día, d días desde la completa, v MB/s, x día cuya copia sale dañada (0: ninguna) */
function respaldo({e,F,c,d,v,x}){const tam=j=>j===0||e==='com'?F:e==='dif'?c*j:c,esp=Array.from({length:d+1},(_,j)=>tam(j)).reduce((a,b)=>a+b,0),mal=x>0&&x<=d,has=!mal?d:e==='inc'?x-1:x===d?d-1:d;
 const pz=e==='com'?[has]:e==='dif'?(has?[0,has]:[0]):Array.from({length:has+1},(_,j)=>j),rec=pz.reduce((s,j)=>s+tam(j),0);return {tam:Array.from({length:d+1},(_,j)=>tam(j)),esp,noche:tam(d),tn:tam(d)*1000/v,has,per:d-has,pz,rec,tr:rec*1000/v,mal}}
/* ---------- 5 · Seguridad y bienestar ---------- */
const AME=[['Un correo que imita al instituto te lleva a una web falsa para que escribas tu clave','phi','Entra siempre escribiendo tú la dirección.'],['Tus archivos aparecen cifrados y piden dinero por ellos','ran','Una copia desconectada te salva. Pagar no garantiza nada.'],['Un programa anota en secreto lo que escribes y lo envía','esp','Antivirus al día y programas solo de sitios oficiales.'],['Un programa se copia solo de un equipo a otro por la red','gus','Las actualizaciones cierran los fallos por los que entra.'],['Un juego pirata funciona, pero deja una puerta abierta','tro','Parece útil y no lo es solo: por eso lleva ese nombre.'],['Miles de equipos piden la misma web a la vez y la tumban','ddo','Los equipos infectados participan sin que nadie lo note.'],['Un programa prueba millones de claves hasta acertar','fue','Una clave larga y el segundo paso lo frenan.'],['Alguien abre un perfil con tu nombre y tu foto','sup','Guarda pruebas, denúncialo en la plataforma y cuéntalo.']];
const NAME=[['ddo','ataque de denegación de servicio'],['esp','programa espía (spyware)'],['fue','fuerza bruta'],['gus','gusano'],['phi','phishing'],['ran','ransomware'],['sup','suplantación de identidad'],['tro','troyano']];
const PAS=['Se lo cuento a una persona adulta de confianza','Guardo pruebas, sin enviárselas a nadie más','Bloqueo y denuncio en la plataforma','Pido que lo retiren','Contesto con insultos','Pago o hago lo que me piden','Se lo reenvío a mis amistades','Lo borro todo y no digo nada'];
/* situación: [título, relato, pasos imprescindibles, consejo] */
const SIT=[
 ['Burlas en un grupo','En un grupo de clase se ríen de Nora todos los días y le han puesto un mote.',[0,1,2],'Quien se burla es quien lo hace mal, no Nora. El centro tiene que saberlo para poder pararlo. Si tú solo lo lees, no participes y avisa.'],
 ['Amenazan con publicar una imagen','Alguien exige dinero a Leo y le amenaza con publicar una imagen íntima suya.',[0,1,2],'La culpa es de quien amenaza, nunca de Leo. Pagar no lo detiene: suelen pedir más. Se llama sextorsión, es un delito y se puede denunciar.'],
 ['Una foto sin permiso','Han subido una foto de Eva a una red social sin preguntarle.',[0,3],'Su imagen es suya. Primero se le pide a quien la subió; si no la quita, se denuncia en la plataforma. Si la imagen es íntima o violenta, existe el Canal prioritario de la Agencia Española de Protección de Datos.'],
 ['Un vídeo que no se olvida','A Hugo le ha aparecido un vídeo muy violento y no se lo quita de la cabeza.',[0,2],'No ha hecho nada malo. Hablarlo ayuda, y denunciar el vídeo evita que le salga a más gente. No hace falta volver a verlo ni guardarlo.'],
 ['Quiere quedar en secreto','Alguien a quien Sara solo conoce de un juego quiere verla y le pide que no lo cuente.',[0,1,2],'Que pida secreto ya es una señal de alarma. En internet cualquiera puede mentir sobre su edad. Sara no debe acudir a la cita.']];
function plan({s,on}){const nec=SIT[s][2],fal=nec.filter(i=>!on[i]),mal=[4,5,6,7].filter(i=>on[i]);return {fal,mal,hec:nec.length-fal.length,tot:nec.length,e:mal.length?'peor':fal.length?'falta':'bien'}}
const CTA=['Correo electrónico','Aula virtual','Juego en línea','Red social','Tienda'];
/* k clave de cada cuenta (una letra), f segundo paso, l servicio del que se filtran las claves */
function cuentas({k,f,l}){const via=CTA.map((_,i)=>k[i]===k[l]&&!f[i]?'clave':null);if(via[0])via.forEach((x,i)=>{if(!x&&!f[i])via[i]='correo'});const n=via.filter(Boolean).length;return {via,n,dis:new Set(k).size,cam:k.filter(x=>x===k[l]).length,e:n===0?'nadie':n===1?'una':'domino'}}
return {aciertos,PIE,NPIE,CON,averia,SOM,APP,memoria,TEC,NTEC,HAB,BAN,pot,niv,NIV,wifi,CAB,paquetes,PER,APS,permisos,AVI,MOD,MAX,CTE,avisos,PRG,SIS,precio,programas,ARC,NARC,LUG,INC,copias,respaldo,AME,NAME,PAS,SIT,plan,CTA,cuentas}})();
