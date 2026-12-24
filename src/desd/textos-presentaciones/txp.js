/* ===== Motor del laboratorio de textos y presentaciones (funciones puras, sin DOM) =====
   La guía del huerto, las personas y los archivos son inventados. No guarda lo que se escribe. */
const TXP=(function(){
const aciertos=(l,r)=>l.reduce((n,c,i)=>n+(r[i]===c[1]?1:0),0);
const r9=x=>+x.toFixed(9);
/* ---------- 1 · Estilos ---------- */
const HER=[['Que el índice se haga solo y se pueda actualizar','est','El programa reúne lo que tiene estilo de título.'],['Que cada capítulo empiece en otra página','sal','Con muchos «Intro» se descoloca en cuanto añades una línea.'],['Que el número de página salga en todas','pie','Lo que se escribe ahí se repite solo.'],['Cambiar «lechuga» por «espinaca» en toda la guía','bus','Repasa el resultado: puede cambiar algo que no querías.'],['Comparar el riego, la luz y la siembra de cinco plantas','tab','Filas para las plantas y columnas para los datos.'],['Explicar, paso a paso, cómo se prepara un semillero','lis','El orden importa, y los números se corrigen solos.'],['Ver qué ha cambiado tu compañera y decidir si lo aceptas','con','Cada cambio queda marcado, con su autora.'],['Aclarar una palabra difícil sin cortar la frase','not','Un numerito lleva a la explicación, abajo.']];
const NHER=[['bus','buscar y reemplazar'],['con','control de cambios'],['pie','encabezado y pie de página'],['est','estilos de título'],['lis','lista numerada'],['not','nota al pie'],['sal','salto de página'],['tab','tabla']];
const EST=['Texto normal','Título 1','Título 2'];
/* guía del huerto: [texto, estilo que le va (null: párrafo largo, siempre normal), letras] */
const DOC=[['Preparar la tierra',1],['',null,1800],['Qué herramientas hacen falta',2],['',null,1200],['Sembrar',1],['',null,1500],['En semillero',2],['',null,2600],['¡Ojo con las heladas de abril!',0],['Directamente en la tierra',2],['',null,1900],['Cuidar y recoger',1],['',null,2100]];
const LIN=DOC.filter(d=>d[1]!=null);
/* e estilo de cada línea, p tamaño de letra, s cada Título 1 en página nueva. Página de 500/p líneas y 900/p letras por línea */
function indice({e,p,s}){const L=Math.floor(500/p),C=Math.floor(900/p),seg=[],ent=[];let pg=1,li=0,j=0;
 DOC.forEach(([t,b,ch])=>{const k=b==null?0:e[j++];let n=ch?Math.ceil(ch/C):k===1?3:k===2?2:1;
  if(k){if((k===1&&s&&li>0)||li+n+1>L){pg++;li=0}ent.push({t,k,pg});seg.push({pg,li,n,k,ch:0});li+=n}
  else while(n){if(li===L){pg++;li=0}const q=Math.min(n,L-li);seg.push({pg,li,n:q,k:0,ch:ch||0});li+=q;n-=q}});
 const bien=LIN.map((d,i)=>d[1]===e[i]),hue=ent.length>0&&ent[0].k===2,sob=LIN.some((d,i)=>!d[1]&&e[i]),fal=LIN.filter((d,i)=>d[1]&&!e[i]).length;
 return {L,C,pg,seg,ent,ok:bien.filter(Boolean).length,bien,fal,e:!ent.length?'vacio':hue?'hueco':sob?'sobra':fal?'falta':bien.every(Boolean)?'bien':'nivel'}}
/* n títulos, m cambios de aspecto. A mano, 10 s por título y cambio; con estilos, 10 s por título una vez y 15 s por cambio */
const SEG=10,CAM=15;
const tiempo=({n,m})=>{const a=n*m*SEG,b=n*SEG+m*CAM;return {a,b,d:a-b,e:a>b?'estilos':a<b?'mano':'igual'}};
/* ---------- 2 · Maquetar ---------- */
const PAR=[520,430,610,380,560,470],PT=28.35;
const FUE=['Una, sencilla','Una, muy adornada','Cuatro distintas'],ALI=['A la izquierda','Justificado','Centrado'],ENF=['Negrita en palabras clave','Todo en mayúsculas','Negrita, subrayado y colores'];
/* p tamaño (pt), i interlineado, m márgenes (cm), f letra, a alineación, r cómo se destaca. Las mayúsculas ocupan un 30 % más */
function hoja({p,i,m,f,a,r}){const w=(21-2*m)*PT,h=(29.7-2*m)*PT,cpl=Math.floor(r9(w/(p*(r===1?.65:.5)))),cap=r9(h/(p*i)),lin=[];let pg=1,y=2;
 PAR.forEach(ch=>{const n=Math.ceil(ch/cpl);if(y)y+=.5;for(let k=0;k<n;k++){if(y+1>cap+1e-9){pg++;y=0}lin.push({pg,y,w:k<n-1?1:(ch-(n-1)*cpl)/cpl});y+=1}});
 const q=[p>=11&&p<=12,i>=1.1&&i<=1.5,m>=2&&m<=3,a!==2,f===0,r===0],lee=q.every(Boolean);return {cpl,cap,lin,pg,q,n:q.filter(Boolean).length,e:lee?(pg===1?'bien':'larga'):pg===1?'apretada':'mal'}}
/* texto con diez palabras dudosas: v falta que ve el corrector, o falta que no ve, f está bien y la subraya, b está bien */
const COR=['El jueves ',['fuímos','v','fuimos','No lleva tilde.'],' al huerto de ',['Valdemolino','f','','Es el nombre de un pueblo. Si lo añades al diccionario, deja de subrayarlo.'],'. ¡',['Valla','o','Vaya','Una valla es una cerca.'],' sorpresa! Ya ',['había','b','','Se dice «había tres brotes», no «habían».'],' tres brotes. Rocío ',['Peñalver','f','','Es un apellido.'],' ha ',['echo','o','hecho','Del verbo «hacer», con hache. «Echo» es de «echar».'],' un cartel. ',['Tanbién','v','También','Delante de «b» se escribe «m».'],' midió la tierra: ',['diez','b','','Está bien.'],' metros. Mañana vamos ',['haber','o','a ver','«A ver» es mirar. «Haber» es otro verbo.'],' cómo están los ',['tomates','b','','Está bien.'],'.'];
const PAL=COR.filter(x=>typeof x!=='string');
function corrige(on){const c=(k,v)=>PAL.map((x,i)=>i).filter(i=>k.includes(PAL[i][1])&&on[i]===v),h=c('vo',true),f=c('vo',false),s=c('fb',true);return {h,f,s,oc:f.filter(i=>PAL[i][1]==='o').length,e:s.length?'sobra':f.length?'falta':'bien'}}
/* ---------- 3 · Presentar ---------- */
const TIT='¿Cuánta agua necesita el huerto?';
const BOR=[['El párrafo entero','El agua es muy importante para el huerto, porque sin agua las plantas no pueden crecer. En primavera hay que regar dos veces por semana, y en verano, todos los días, mejor al amanecer o al anochecer, porque a mediodía se evapora mucha agua antes de llegar a las raíces. Además, si ponemos paja alrededor de las plantas, la tierra se mantiene húmeda más tiempo y gastamos menos.'],['Seis líneas','El agua hace crecer las plantas\nEn primavera, dos riegos por semana\nEn verano, un riego cada día\nMejor al amanecer o al anochecer\nA mediodía se evapora mucha agua\nLa paja mantiene la tierra húmeda más tiempo'],['Tres ideas','Primavera: 2 riegos por semana\nVerano: 1 riego al día\nPaja en el suelo: menos agua'],['Una frase','Regar al amanecer ahorra agua'],['Escribir la mía','']];
const TEM=[['Negro sobre blanco','#111111','#ffffff'],['Amarillo sobre blanco','#f2c200','#ffffff'],['Blanco sobre azul oscuro','#ffffff','#12305a'],['Rojo sobre verde','#d01818','#2f8f3f']];
const lum=c=>{const v=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const contraste=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const IMA=['Ninguna','Una que explica la idea','Una que solo adorna'];
const MAXP=40,MINL=24,ALTO=400;
/* diapositiva de 960 × 540 puntos. t texto (una idea por línea), p tamaño, c tema, i imagen. Letra media de 0,52 veces el tamaño */
function diapo({t,p,c,i}){const W=i?500:880,C=Math.floor(r9(W/(.52*p)))-2,id=t.split('\n').map(s=>s.trim().split(/\s+/).filter(Boolean)).filter(l=>l.length),lin=[];
 id.forEach(l=>{let s='',pri=true;const sal=()=>{lin.push({t:s,pri});pri=false;s=''};l.forEach(w=>{while(w.length>C){if(s)sal();s=w.slice(0,C);w=w.slice(C);sal()}if(!w)return;if(s&&s.length+1+w.length>C)sal();s+=(s?' ':'')+w});if(s)sal()});
 const n=(t.match(/[\p{L}\p{N}]+/gu)||[]).length,cap=Math.floor(r9(ALTO/(1.2*p))),k=contraste(TEM[c][1],TEM[c][2]);
 return {lin,n,id:id.length,cap,k,e:!n?'vacia':lin.length>cap?'nocabe':n>MAXP?'texto':p<MINL?'letra':k<4.5?'color':i===2?'adorno':'bien'}}
/* p tamaño de letra, h alto de la pantalla (m), d distancia (m). Una mayúscula mide 0,7 veces el tamaño */
const LEJ=200,COM=120;
function lectura({p,h,d}){const cm=p*.7/540*h*100,r=r9(d*100/cm);return {cm,r,eq:r*12*.7*2.54/72,min:Math.ceil(r9(540*d/LEJ/(.7*h))),com:Math.ceil(r9(540*d/COM/(.7*h))),e:r>LEJ?'no':r>COM?'justo':'bien'}}
/* w palabras del guion, v palabras por minuto, s diapositivas, t minutos. Cada cambio de diapositiva cuesta 5 s */
const PAU=5;
function charla({w,v,s,t}){const d=r9(w/v*60+PAU*s),x=t*60;return {d,x,por:d/s,sob:x-d,w80:Math.floor(r9((x-PAU*s)*v/60)),e:d>x?'larga':v>150?'deprisa':d/s<20?'muchas':d<.8*x?'corta':'bien'}}
/* ---------- 4 · Guardar y compartir ---------- */
const FOR=[['La presentación que mañana acabará tu compañera','odp','Se puede seguir editando.'],['La guía terminada, para la copistería','pdf','Conserva las páginas, las letras y las imágenes en su sitio.'],['La guía a medias, para que la revise otro grupo','odt','Permite corregir y usar el control de cambios.'],['Tu voz explicando el riego, para ponerla en una diapositiva','mp3','Es sonido y ocupa poco.'],['Una foto de los tomates','jpg','Va bien para fotos: ocupa poco y apenas se nota la pérdida.'],['Una captura de pantalla con letras pequeñas','png','No pierde calidad, así que las letras quedan nítidas.'],['El vídeo de una semilla que brota','mp4','Se abre en casi cualquier aparato.'],['Unas notas sin formato, que se abran en cualquier sitio','txt','Solo guarda letras: ni negritas ni imágenes.']];
const NFOR=[['jpg','JPG'],['mp3','MP3'],['mp4','MP4'],['odp','ODP o PPTX'],['odt','ODT o DOCX'],['pdf','PDF'],['png','PNG'],['txt','TXT']];
const NEC=[['e','Que lo puedan cambiar','cambiarlo con comodidad'],['v','Que se vea igual en todas partes','verlo siempre igual'],['i','Que lleve imágenes','las imágenes'],['b','Que se pueda buscar una palabra','buscar palabras'],['a','Que se abra sin el programa','abrirlo sin el programa'],['s','Que suene y se mueva','el sonido y las animaciones']];
const OBJ=[{n:'La guía (documento)',f:[['ODT o DOCX','eib'],['PDF','viba'],['TXT','eba'],['JPG, una imagen por página','via']]},{n:'La charla (presentación)',f:[['ODP o PPTX','eibs'],['PDF','viba'],['MP4, como vídeo','vias'],['JPG, una imagen por diapositiva','via']]}];
/* o objeto, on lo que se necesita. Un documento de texto no pide sonido */
function formato({o,on}){const F=OBJ[o].f,q=NEC.filter((x,i)=>on[i]&&(o||x[0]!=='s')),fal=F.map(f=>q.filter(x=>!f[1].includes(x[0]))),si=F.map((_,i)=>i).filter(i=>!fal[i].length);let par=null;
 if(!si.length)for(let i=0;i<F.length&&!par;i++)for(let j=i+1;j<F.length&&!par;j++)if(q.every(x=>F[i][1].includes(x[0])||F[j][1].includes(x[0])))par=[i,j];
 return {fal,si,par,n:q.length,e:!q.length?'nada':!si.length?'dos':si.length===1?'una':'varias'}}
/* cinco partes de la guía: opciones [texto, correcta, lo que dice un lector de pantalla, motivo] */
const ACC=[['Título del apartado',[['Letra grande y en negrita',0,'«Cuidar y recoger».','Suena como una frase más: no se puede saltar de título en título.'],['Estilo «Título 1»',1,'«Cuidar y recoger, título de nivel uno».','Se puede ir de un título a otro.'],['Mayúsculas y subrayado',0,'«CUIDAR Y RECOGER».','Parece un título, pero el programa no lo sabe.']]],
 ['Texto alternativo de la foto',[['foto_0231.jpg',0,'«Imagen, foto cero dos tres uno punto jota pe ge».','El nombre del archivo no dice qué se ve.'],['Imagen',0,'«Imagen, imagen».','Eso ya lo dice el lector.'],['Dos alumnas riegan las tomateras',1,'«Imagen, dos alumnas riegan las tomateras».','Cuenta lo que se ve y lo que importa.']]],
 ['Enlace al calendario',[['Calendario de riego',1,'«Enlace, calendario de riego».','Se sabe adónde lleva sin leer el resto.'],['Pulsa aquí',0,'«Enlace, pulsa aquí».','¿Aquí? No dice adónde va.'],['La dirección completa',0,'«Enlace, hache te te pe ese, dos puntos, barra, barra…».','Es larguísima de escuchar.']]],
 ['Aviso de las heladas',[['Solo en rojo',0,'«Tapad las plantas».','El lector no dice el color, y hay quien no distingue el rojo.'],['En gris claro',0,'«Tapad las plantas».','Casi no se ve.'],['En rojo y con la palabra «Importante»',1,'«Importante: tapad las plantas».','El aviso no depende solo del color.']]],
 ['Datos de las plantas',[['Una foto de la tabla',0,'«Imagen».','No se puede leer, ni copiar, ni ampliar bien.'],['Tabla con fila de encabezado',1,'«Tabla de seis filas y tres columnas. Planta, riego, luz».','El lector puede anunciar cada columna.'],['Columnas hechas con espacios',0,'«Tomate dos sol lechuga uno sombra».','Los datos se mezclan.']]]];
const accede=r=>{const ok=ACC.map((a,i)=>!!a[1][r[i]][1]);return {ok,n:ok.filter(Boolean).length}};
return {aciertos,HER,NHER,EST,DOC,LIN,indice,SEG,CAM,tiempo,PAR,FUE,ALI,ENF,hoja,COR,PAL,corrige,TIT,BOR,TEM,contraste,IMA,MAXP,MINL,diapo,LEJ,COM,lectura,PAU,charla,FOR,NFOR,NEC,OBJ,formato,ACC,accede}})();
