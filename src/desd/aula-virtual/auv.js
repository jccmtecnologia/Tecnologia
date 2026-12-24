/* ===== Motor del laboratorio de aula virtual (funciones puras, sin DOM) =====
   Aula, personas y mensajes inventados. No usa ni guarda contraseñas: las de muestra se sortean y no se conservan. */
const AUV=(function(){
const aciertos=(l,r)=>l.reduce((n,c,i)=>n+(r[i]===c[1]?1:0),0);
/* ---------- 1 · Entrar ---------- */
const ACC=[['Escribes tu usuario y algo que solo sabes tú','usu','Es el método más común. Todo depende de que la contraseña sea buena.'],['Entras una vez y ya tienes abiertos el correo, los documentos y el aula','uni','Una sola llave para todo: cómoda, pero hay que protegerla muy bien.'],['Después de la contraseña, te pide un código que sale en una aplicación','dos','Aunque alguien sepa tu contraseña, le falta el código.'],['La profesora reparte una clave para apuntarse a su curso','mat','Se usa una vez y te apunta al curso. No sustituye a tu contraseña.'],['En la tableta de clase, enseñas a la cámara una tarjeta con cuadros','qr','Quien tenga la tarjeta puede entrar: cuídala como una llave.'],['Desbloqueas tu portátil con el dedo','pin','Abre el equipo. Después, cada aplicación decide si te pide algo más.'],['Miras la portada de un curso abierto sin identificarte','inv','Puedes mirar, pero no entregar ni escribir.'],['Pulsas «Entrar con la cuenta del instituto» y no creas ninguna clave nueva','uni','El aula se fía de la cuenta que ya tienes.']];
const NACC=[['mat','clave de matriculación'],['uni','cuenta única del centro'],['qr','código QR personal'],['inv','entrada como invitado'],['pin','PIN o huella del equipo'],['dos','segundo paso'],['usu','usuario y contraseña']];
/* contraseñas: N posibilidades de cada forma de inventarla. Cantidades orientativas */
const NOMB=1000,ANOS=100,DICC=50000,TRUC=1000,LISTA=2000,ROBO=1e6,WEB=240,DIA=86400,ANO=365*DIA;
const FOR=[['nom','Un nombre y un año'],['cam','Una palabra con cambios'],['azar','Caracteres al azar'],['pal','Palabras al azar']];
const ALF=[[10,'solo cifras'],[26,'minúsculas'],[62,'mayúsculas, minúsculas y cifras']];
/* f forma, L caracteres, S símbolos distintos, n palabras, r repetida, d segundo paso */
function clave({f,L,S,n,r,d}){const N=f==='nom'?NOMB*ANOS:f==='cam'?DICC*TRUC:f==='azar'?S**L:LISTA**n,t=N/ROBO,w=N/WEB*DIA,niv=t<DIA?0:t<100*ANO?1:2;
 return {N,t,w,niv,e:niv===2?(r?'repe':'fuerte'):niv===1?'media':'floja',d:!!d,r:!!r}}
const PALS=['tejado','limón','cometa','rana','tambor','nube','calcetín','puente','trigo','faro','molino','violín','pizarra','cactus','manta','brújula','queso','farola','erizo','barca'];
/* s: función que devuelve un número entre 0 y 1. Solo para la muestra */
function muestra({f,L,S,n},s){const c='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',k=S===10?[0,10]:S===26?[10,36]:[0,62];
 if(f==='nom')return ['lucia2013','hugo2012','vega2013'][Math.floor(s()*3)];if(f==='cam')return ['P4l0m4!','F4mil1a1','M4dr1d!!'][Math.floor(s()*3)];
 if(f==='azar')return Array.from({length:L},()=>c[k[0]+Math.floor(s()*(k[1]-k[0]))]).join('');
 return Array.from({length:n},()=>PALS[Math.floor(s()*PALS.length)]).join('-')}
/* recuperar: [pregunta, [opción, tipo, consecuencia]…]; tipo b bien, r riesgo, m no entras */
const REC=[
 ['1 · No recuerdas la contraseña. ¿Por dónde empiezas?',[['Pruebo claves hasta que salga','m','Tras varios fallos, la cuenta se bloquea un rato.'],['Pulso «He olvidado mi contraseña» en la página del aula','b','Es la vía prevista, y no pasa nada por usarla.'],['Abro un enlace para recuperarla que me ha llegado por un chat','r','Puede llevar a una página falsa que se quede con tus datos.']]],
 ['2 · Te pide tu usuario y tampoco lo recuerdas.',[['Lo pregunto en el instituto','b','El centro puede decírtelo tras comprobar quién eres.'],['Le pido a un compañero que me deje su cuenta','r','Lo que hagas quedará a su nombre, y tú conocerás su clave.'],['Me hago una cuenta nueva','m','Está vacía: no tiene tus cursos ni tus entregas.']]],
 ['3 · Llega un correo con un enlace que caduca en 30 minutos.',[['Se lo reenvío a un amigo para que lo haga él','r','Quien tenga el enlace puede poner la contraseña que quiera.'],['Lo dejo para mañana','m','El enlace habrá caducado. Habrá que pedir otro.'],['Compruebo el remitente y la dirección, y lo abro ahora','b','Tú lo has pedido, viene de quien esperabas y sigue vigente.']]],
 ['4 · Toca elegir la contraseña nueva.',[['Cierro la página: ya lo haré','m','No se ha cambiado nada.'],['Una larga y distinta de las demás','b','Si roban otra de tus claves, esta no cae.'],['La misma del videojuego, que me la sé','r','Si roban los datos del juego, entran también aquí.']]],
 ['5 · Ya has entrado. ¿Y ahora?',[['La guardo en un gestor de contraseñas','b','No dependes de tu memoria y nadie más la ve.'],['La apunto en una nota pegada a la pantalla','r','La lee cualquiera que pase por delante.'],['Se la digo a mi mejor amiga, por si acaso','r','Una clave que saben dos personas ya no es secreta.']]]];
function recupera(r){const t=REC.map((p,i)=>p[1][r[i]][1]),c=t.indexOf('m'),ri=t.filter(x=>x==='r').length;return {t,corte:c,ri,bien:t.filter(x=>x==='b').length,e:c>=0?'fuera':ri?'riesgo':'bien'}}
/* ---------- 2 · Encontrar y entregar ---------- */
/* aula: id → [nombre, icono, hijos o texto] */
const curso=(p,n,ic,av,te,ta,fo,ca)=>({[p]:[n,ic,[p+'av',p+'te',p+'ta',p+'fo',p+'ca']],[p+'av']:['Tablón de avisos','📌',av],[p+'te']:['Temas y materiales','📚',te],[p+'ta']:['Tareas','📝',ta],[p+'fo']:['Foro de dudas','💬',fo],[p+'ca']:['Calificaciones','📊',ca]});
const AULA={ini:['Inicio','🏠',['dd','le','fq','cal','men']],
 ...curso('dd','Desarrollo Digital','💻',['a1','a2'],['a3','a4'],['a5','a6'],['a7'],['a8']),...curso('le','Lengua Castellana','📖',['b1'],['b2','b3'],['b4'],['b5'],['b6']),...curso('fq','Física y Química','🧪',['c1'],['c2'],['c3'],['c4','c5'],['c6']),
 cal:['Calendario','📅',['k1','k2','k3']],men:['Mensajes','✉️',['m1','m2']],
 a1:['Cambio de aula el jueves','📄','El jueves la clase será en el aula de informática 2, junto a la biblioteca.'],a2:['Bienvenida al curso','📄','Aquí iremos publicando los avisos. Revisadlo cada semana.'],
 a3:['Tema 1 · El aula virtual','📄','Apuntes en PDF y un vídeo con subtítulos.'],a4:['Tema 2 · Buscar en internet','📄','Se abrirá la semana que viene.'],
 a5:['Cartel del club de lectura','📄','Se entrega el viernes 16, hasta las 23:59. En PDF, de 10 MB como máximo.'],a6:['Póster sobre las contraseñas','📄','Entregado el día 2. Mira la nota en Calificaciones.'],
 a7:['¿Qué tamaño tiene el cartel?','📄','Respuesta de Marta: «Tamaño A3, en vertical».'],a8:['Póster sobre las contraseñas: nota y comentario','📄','Nota: 8. «Muy claro. Para la próxima, cita de dónde sale el dibujo».'],
 b1:['Visita de una escritora','📄','El día 20 nos visita la autora del libro. Preparad dos preguntas.'],b2:['Tema 1 · El cuento','📄','Apuntes y tres cuentos cortos.'],b3:['Tema 2 · Lectura en PDF','📄','El primer capítulo del libro, para descargar.'],
 b4:['Reseña del libro','📄','Se entrega el lunes 19. Entre 150 y 200 palabras.'],b5:['¿Sirve cualquier edición?','📄','Respuesta de Pablo: «Sí, cualquiera».'],b6:['Dictado','📄','Nota: 7. «Repasa las tildes de los interrogativos».'],
 c1:['Traed la bata','📄','El martes hay práctica en el laboratorio.'],c2:['Tema 1 · Medir','📄','Apuntes, ejercicios y soluciones.'],c3:['Ejercicios de cambio de unidades','📄','Se entregan el miércoles 14, en una foto que se lea bien.'],
 c4:['Duda con el ejercicio 4','📄','Respuesta de Nora: «Pasa primero los kilómetros a metros». A Irene, la profesora, le parece bien.'],c5:['¿Entra la notación científica?','📄','Respuesta de Irene: «No, en este tema no».'],c6:['Práctica de densidad','📄','Nota: 9. «Buen trabajo en equipo».'],
 k1:['Miércoles 14 · Ejercicios de cambio de unidades','📄','Física y Química. Hasta las 23:59.'],k2:['Viernes 16 · Cartel del club de lectura','📄','Desarrollo Digital. Hasta las 23:59.'],k3:['Lunes 19 · Reseña del libro','📄','Lengua Castellana. Hasta las 23:59.'],
 m1:['Laura, tu tutora · Autorización','📄','«Hola, Vega: ¿puedes traer firmada la autorización de la excursión? Gracias».'],m2:['Leo · ¿Quedamos?','📄','«¿Hacemos juntos el cartel?».']};
/* misiones: [pregunta, hojas donde está la respuesta, respuesta] */
const MIS=[['¿Qué día se entrega el cartel del club de lectura?',['a5','k2'],'El viernes 16, hasta las 23:59.'],['¿Dónde es la clase del jueves de Desarrollo Digital?',['a1'],'En el aula de informática 2.'],['¿Qué te ha comentado la profesora sobre tu póster?',['a8'],'Que cites de dónde sale el dibujo.'],['Encuentra la lectura del tema 2 de Lengua.',['b3'],'Es el primer capítulo del libro, en PDF.'],['¿Ha resuelto alguien la duda del ejercicio 4 de Física y Química?',['c4'],'Sí: hay que pasar primero los kilómetros a metros.'],['Tu tutora te ha escrito. ¿Qué necesita?',['m1'],'La autorización de la excursión, firmada.']];
const hoja=k=>typeof AULA[k][2]==='string';
/* camino más corto desde el inicio, contando clics */
function camino(met){let c=[['ini']];const v=new Set(['ini']);while(c.length){const p=c.shift(),u=p[p.length-1];if(met.includes(u))return p;if(!hoja(u))AULA[u][2].forEach(h=>{if(!v.has(h)){v.add(h);c.push([...p,h])}})}return null}
/* tareas: [nombre, formatos, MB máximos]; archivos: [nombre, formato, MB, tarea a la que responde; −1, ninguna de estas] */
const TAR=[['Cartel del club de lectura',['PDF'],10],['Vídeo de presentación',['MP4'],200],['Hoja de gastos de la excursión',['ODS','XLSX'],5]];
const ARH=[['cartel_vega_v2.pdf','PDF',4,0],['cartel_vega_v2.odg','ODG',18,0],['cartel_imprenta.pdf','PDF',45,0],['presentacion_vega.mp4','MP4',150,1],['presentacion_vega.mov','MOV',190,1],['gastos_vega.ods','ODS',1,2],['foto_gastos.jpg','JPG',6,2],['resena_lengua.pdf','PDF',2,-1]];
const SIT=[['buz','En el buzón de la tarea, y pulso «Enviar»'],['bor','En el buzón, pero lo dejo como borrador'],['for','En el foro del curso'],['men','Por mensaje a un compañero']];
/* t tarea, a archivo, s sitio, m minutos que faltan para el cierre, v Mb/s */
function entrega({t,a,s,m,v}){const T=TAR[t],A=ARH[a],min=A[2]*8/v/60,q={sitio:s==='buz',tarea:A[3]===t,formato:T[1].includes(A[1]),peso:A[2]<=T[2],hora:min<=m},sob=m-min;
 return {q,min,sob,n:Object.values(q).filter(Boolean).length,e:s==='bor'?'borrador':s!=='buz'?'sitio':!q.formato||!q.peso?'rechaza':!q.tarea?'otra':!q.hora?'tarde':sob<10?'pelos':'bien'}}
/* ---------- 3 · Configurar ---------- */
const VER=['Solo yo','El profesorado','Mi clase','Cualquiera'];
/* campo: [nombre, mínimo, máximo aconsejado, motivo] */
const CAM=[['Nombre y apellidos',2,2,'Tu clase y tus profesores tienen que saber quién eres; fuera del centro, no.'],['Foto o avatar',0,2,'Es opcional. Un dibujo también vale.'],['Correo del instituto',1,2,'Sirve para trabajar. Publicado en internet, atrae mensajes no deseados.'],['Teléfono personal',0,0,'El centro ya lo tiene en secretaría. En el perfil no hace falta.'],['Fecha de nacimiento',0,0,'Es un dato personal que se usa para suplantar a la gente.'],['Aficiones',0,2,'Ayudan a hacer grupo. Cuenta solo lo que dirías en voz alta en clase.']];
function perfil(v){const ex=CAM.map((_,i)=>i).filter(i=>v[i]>CAM[i][2]),oc=CAM.map((_,i)=>i).filter(i=>v[i]<CAM[i][1]);return {ex,oc,pub:v.filter(x=>x===3).length,ok:CAM.length-ex.length-oc.length,e:ex.length?'mucho':oc.length?'poco':'bien'}}
const COL=[['Negro sobre blanco','#1a1a1a','#ffffff'],['Blanco sobre azul oscuro','#ffffff','#10243e'],['Marrón sobre crema','#3b2a1a','#fbf3e0'],['Gris sobre blanco','#8a8a8a','#ffffff'],['Amarillo sobre blanco','#e6c300','#ffffff'],['Rojo sobre verde','#c62828','#2e7d32']];
/* contraste según las pautas WCAG 2: luminancia relativa y cociente */
const lum=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((s,c,i)=>s+c*[.2126,.7152,.0722][i],0);
const contraste=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const ALTO=600;
/* c colores, p tamaño en px, i interlineado, w ancho de la columna en px */
function lectura({c,p,i,w}){const k=contraste(COL[c][1],COL[c][2]),min=p>=24?3:4.5,car=Math.floor(+(w/(p*.5)).toFixed(9)),lin=Math.floor(+(ALTO/(p*i)).toFixed(9)),q=[k>=min,p>=16,i>=1.5,car<=80];return {k,min,car,lin,q,n:q.filter(Boolean).length,e:!q[0]?'color':q.every(Boolean)?'bien':'casi'}}
/* agenda de diez días de clase: [tarea, día de entrega, minutos] */
const AGT=[['Lectura',3,40],['Problemas',4,60],['Cartel',5,90],['Cuestionario',8,30],['Vídeo',10,150]],DIAS=['L','M','X','J','V','L','M','X','J','V'];
const ORD=[['ven','Primero lo que vence antes'],['ult','Primero lo último que ha llegado']];
/* n días de antelación del aviso, m minutos al día, o orden */
function agenda({n,m,o}){const q=AGT.map(a=>a[2]),fin=AGT.map(()=>0),g=AGT.map(()=>DIAS.map(()=>0)),ini=AGT.map(a=>Math.max(1,a[1]-n));
 for(let d=1;d<=DIAS.length;d++){let r=m;const l=AGT.map((_,i)=>i).filter(i=>q[i]>0&&ini[i]<=d&&d<=AGT[i][1]);
  l.sort((a,b)=>(o==='ven'?AGT[a][1]-AGT[b][1]:ini[b]-ini[a])||a-b);
  l.forEach(i=>{const x=Math.min(r,q[i]);if(x>0){g[i][d-1]=x;q[i]-=x;r-=x;if(!q[i])fin[i]=d}})}
 const ok=fin.map(f=>f>0),h=ok.filter(Boolean).length,dia=DIAS.map((_,d)=>g.reduce((s,f)=>s+f[d],0)),mar=h?Math.min(...AGT.map((a,i)=>ok[i]?a[1]-fin[i]:99)):null;return {g,fin,ini,ok,h,dia,max:Math.max(...dia),falta:q.reduce((a,b)=>a+b,0),mar,e:h<AGT.length?'no':mar>=1?'bien':'justo'}}
/* ---------- 4 · Comunicarse ---------- */
const CAN=[['No entiendes un ejercicio y seguro que no eres la única persona','for','La respuesta sirve a toda la clase y se queda escrita.'],['No entiendes por qué tienes esa nota','pri','Tu nota es cosa tuya: no se habla de ella en público.'],['Hay que repartir las partes de un trabajo entre cuatro','gru','Solo interesa a quienes lo hacéis.'],['Quieres explicar algo del archivo que acabas de entregar','com','Quien corrige lo leerá junto a tu trabajo.'],['Ves que alguien de la clase recibe burlas','tut','No lo dejes en un chat. Hay que contarlo cuanto antes y a quien puede pararlo.'],['Vas a faltar a un examen por una cita médica','pri','La salud es un dato personal: no va al foro.'],['Has encontrado un vídeo que explica muy bien el tema','for','Compartir recursos es una buena forma de participar.'],['Queréis quedar para ensayar la exposición','gru','No llenes de avisos a quien no participa.']];
const NCAN=[['gru','chat del grupo de trabajo'],['com','comentario en la entrega'],['for','foro de dudas del curso'],['tut','hablar con la tutora'],['pri','mensaje privado al profesorado']];
const PAR=['Asunto','Saludo','Qué pasa','Qué pides','Despedida'];
/* mensajes: tipo b bien, c poco claro, f falta de respeto */
const MSJ=[{n:'A Marta, la profesora: un archivo no se abre',p:[
  [['Hola','c'],['No puedo abrir la lectura del tema 2','b'],['¡¡URGENTE!! CONTESTA YA','f']],
  [['Buenas tardes, Marta:','b'],['Oye, tú:','f'],['(sin saludo)','c']],
  [['Has subido mal el archivo, como siempre.','f'],['No me va.','c'],['Al abrir la lectura me sale «archivo dañado». Me pasa en el portátil y en la tableta.','b']],
  [['A ver qué se hace.','c'],['¿Podrías subirla otra vez o decirme otra forma de leerla?','b'],['Arréglalo hoy mismo.','f']],
  [['Gracias. Un saludo, Vega, de 2.º B','b'],['Así no hay quien estudie.','f'],['(sin firma)','c']]]},
 {n:'Al grupo: hay que repartir el cartel',p:[
  [['Reparto del cartel: elegid parte antes del miércoles','b'],['SOIS UNOS VAGOS','f'],['Cosas','c']],
  [['A ver si espabiláis:','f'],['(sin saludo)','c'],['Hola a todos y a todas:','b']],
  [['Falta un montón.','c'],['Quedan tres días y faltan el texto, las imágenes y la revisión.','b'],['Al final lo voy a hacer yo todo, como siempre.','f']],
  [['Yo escribo el texto. ¿Qué parte preferís cada uno?','b'],['Quien no trabaje, fuera del grupo.','f'],['Que alguien haga algo.','c']],
  [['Y no quiero excusas.','f'],['(sin firma)','c'],['Si alguien no puede, que lo diga y lo arreglamos. Gracias, Vega','b']]]}];
function mensaje(s,r){const t=MSJ[s].p.map((o,i)=>o[r[i]][1]),c=t.filter(x=>x==='c').length,f=t.filter(x=>x==='f').length;return {t,c,f,b:5-c-f,e:f?'molesta':c?'corto':'bien'}}
/* hilo del foro: [quién, qué dice, [respuesta, cambio de temperatura, consecuencia]…] */
const HIL=[['Leo','«El cartel de vuestro grupo está copiado de internet».',[['¡El copión eres tú!',3,'Leo se enfada y contesta peor.'],['(No contesto)',1,'Hay quien empieza a creérselo.'],['Las imágenes son libres y citamos la fuente abajo. ¿Te lo enseño?',-2,'Leo mira la fuente.']]],
 ['Sara','«Jajaja, os han pillado».',[['Jajaja',1,'La broma sigue.'],['Sara, si ves algo mal, dinos qué es y lo corregimos.',-2,'Sara deja la broma.'],['Tú cállate.',3,'Entra más gente a discutir.']]],
 ['Leo','«Pues yo no veo ninguna fuente».',[['Tienes razón: está muy pequeña. La ponemos más grande. Gracias.',-2,'Leo da un «me gusta».'],['Cómprate unas gafas.',3,'Leo se siente ridiculizado.'],['Mira mejor.',1,'Leo insiste.']]],
 ['Alguien','sube una foto de Leo con una frase para reírse de él.',[['Me salgo del foro.',1,'La foto sigue ahí.'],['La comparto.',3,'Ahora la ve mucha más gente, y tú has participado.'],['Aviso a Marta y pido que la quiten.',-2,'Marta la retira y habla con la clase.']]]];
const T0=4;
function hilo(r){let t=T0;const l=[t];HIL.forEach((h,i)=>{t=Math.min(10,Math.max(0,t+h[2][r[i]][1]));l.push(t)});return {l,t,max:Math.max(...l),cal:r.filter((x,i)=>HIL[i][2][x][1]<0).length,e:t<=1?'calma':t<=5?'tensa':'fuego'}}
return {aciertos,ACC,NACC,ROBO,WEB,LISTA,DIA,ANO,FOR,ALF,clave,muestra,REC,recupera,AULA,MIS,hoja,camino,TAR,ARH,SIT,entrega,VER,CAM,perfil,COL,contraste,ALTO,lectura,AGT,DIAS,ORD,agenda,CAN,NCAN,PAR,MSJ,mensaje,HIL,T0,hilo}})();
