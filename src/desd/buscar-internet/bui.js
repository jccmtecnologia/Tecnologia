/* ===== Motor del laboratorio de buscar en internet (funciones puras, sin DOM) =====
   Páginas, buscadores, noticias y personas inventados. No se conecta a internet ni guarda lo que se escribe. */
const BUI=(function(){
const aciertos=(l,r)=>l.reduce((n,c,i)=>n+(r[i]===c[1]?1:0),0);
/* ---------- 1 · Buscar ---------- */
const HER=[['Saber cuánto se tarda andando de tu casa a la biblioteca','map','Calcula la ruta y el tiempo.'],['Comprobar si la biblioteca tiene un libro y si está prestado','cat','Es la única que sabe lo que hay en sus estanterías.'],['Averiguar de dónde ha salido una foto que te han enviado','img','Busca copias de esa misma foto en otras páginas.'],['Tener una primera idea de quién fue una científica','enc','Resume el tema y enlaza a otras fuentes.'],['Encontrar un estudio sobre las cigüeñas, con sus datos','aca','Reúne trabajos de investigación.'],['Encontrar páginas de todo tipo sobre las fiestas de tu pueblo','gen','Es lo más amplio: mezcla webs, noticias e imágenes.'],['Pedir que te expliquen con otras palabras algo que no entiendes','ia','Redacta respuestas, pero puede inventar datos. Compruébalos en otra fuente.'],['Ver qué autobús pasa cerca y dónde está la parada','map','También muestra paradas y horarios, si están publicados.']];
const NHER=[['ia','asistente de inteligencia artificial'],['aca','buscador académico'],['gen','buscador general'],['img','búsqueda por imagen'],['cat','catálogo de la biblioteca'],['enc','enciclopedia en línea'],['map','mapa en línea']];
/* páginas del buscador simulado: [título, texto, dominio, tipo, año] */
const PAG=[
 ['El ratón de campo','Qué come el ratón de campo y dónde vive','naturaleza.example','web',2024],
 ['Huellas de ratón de campo','Fotografía de unas huellas en la nieve','naturaleza.example','imagen',2022],
 ['Cuidar un ratón en casa','Jaula, agua y compañía para tu ratón','mascotas.example','web',2025],
 ['Ratón sin cable en oferta','Compra tu ratón de ordenador con envío gratis','tienda.example','web',2026],
 ['Limpiar el ratón del ordenador','Cómo limpiar un ratón de ordenador que va a saltos','taller.example','web',2023],
 ['El primer ratón de ordenador','Historia del ratón de ordenador, con dibujos','museo.example','pdf',2019],
 ['Cigüeñas en la torre','La cigüeña blanca hace su nido en la torre del pueblo','pueblo.example','web',2026],
 ['Censo de cigüeña blanca 2024','Datos por provincias del censo de cigüeña blanca','ciencia.example','pdf',2024],
 ['Censo de cigüeña blanca 2004','Datos por provincias del censo de cigüeña blanca','ciencia.example','pdf',2004],
 ['La cigüeña en los cuentos','Por qué se dice que la cigüeña trae a los bebés','cuentos.example','web',2018],
 ['Hotel La Cigüeña','Habitaciones con desayuno en el centro del pueblo','hotel.example','web',2026],
 ['Cómo funciona un molino de viento','Las aspas mueven la piedra que muele el trigo','museo.example','web',2021],
 ['Vídeo: un molino por dentro','Así giran las piedras de un molino de viento','museo.example','video',2020],
 ['Ruta de los molinos','Plano de la ruta a pie por cuatro molinos de viento','turismo.example','pdf',2025],
 ['Molinillo de café en oferta','Compra un molinillo con envío gratis','tienda.example','web',2026],
 ['Parque eólico: los molinos de viento de hoy','Los aerogeneradores producen electricidad','energia.example','web',2025],
 ['Pan de pueblo','Receta con harina de trigo molida a piedra','cocina.example','web',2022],
 ['Fiestas del pueblo','Programa de las fiestas, con ruta de tapas','pueblo.example','pdf',2026]];
/* búsquedas pedidas: [encargo, páginas que sirven, pista] */
const ENC=[['Qué come y qué rastro deja un ratón de campo',[0,1],'Hay ratones de muchos tipos. Escribe las tres palabras seguidas, entre comillas.'],
 ['Cómo limpiar un ratón de ordenador',[4],'Usa el verbo: es la palabra que distingue lo que buscas.'],
 ['El censo de cigüeña blanca más reciente',[7],'Busca el censo y limita la fecha.'],
 ['La cigüeña como ave: ni hoteles ni cuentos',[6,7,8],'Quita con el signo menos las palabras que sobran.'],
 ['Todo lo que tiene el museo sobre molinos',[11,12],'Limita la búsqueda a museo.example.'],
 ['El plano en PDF de la ruta de los molinos',[13],'Pide el tipo de archivo.']];
const VAC=new Set(['a','al','con','de','del','el','en','la','las','lo','los','o','para','por','que','se','su','un','una','unas','unos','y']);
const lim=s=>s.toLowerCase().normalize('NFD').replace(/(n)\u0303/g,'ñ').replace(/[\u0300-\u036f]/g,'');
/* palabras sin tildes y sin la «s» final, para que «molinos» encuentre «molino» */
const pal=s=>(lim(s).match(/[a-z0-9ñ]+/g)||[]).map(w=>w.length>3&&w.endsWith('s')?w.slice(0,-1):w);
const sigue=(t,f)=>{for(let i=0;i+f.length<=t.length;i++)if(f.every((w,j)=>t[i+j]===w))return true;return false};
/* consulta → grupos que hay que cumplir (dentro de cada grupo, basta uno) y exclusiones */
function analiza(q){const t=[];const re=/(-?)(?:"([^"]*)"|(site|filetype):(\S+)|([^\s"]+))/gi;let m;
 const s=q.replace(/[«»“”]/g,'"').replace(/(^|\s)[−–](?=\S)/g,'$1-');while((m=re.exec(s))){const no=m[1]==='-';
  if(m[2]!=null){const w=pal(m[2]);if(w.length)t.push({k:'frase',w,no})}else if(m[3])t.push({k:m[3].toLowerCase()==='site'?'sitio':'tipo',v:lim(m[4]),no});
  else if(m[5]==='OR'&&!no)t.push({k:'OR'});else{const e=lim(m[5]);if(VAC.has(e))continue;pal(m[5]).forEach(w=>t.push({k:'pal',w,no}))}}
 const si=[],no=[];let une=false;t.forEach(x=>{if(x.k==='OR'){une=si.length>0;return}if(x.no)no.push(x);else if(une&&si.length)si[si.length-1].push(x);else si.push([x]);une=false});return {si,no}}
function casa(p,x){const a=pal(p[0]),b=pal(p[1]);if(x.k==='pal')return a.includes(x.w)||b.includes(x.w);if(x.k==='frase')return sigue(a,x.w)||sigue(b,x.w);if(x.k==='sitio')return p[2]===x.v||p[2].endsWith('.'+x.v);return p[3]===x.v}
/* q consulta, d año mínimo (0: cualquiera), e encargo. Ordena por palabras en el título, en el texto y fecha */
function busca({q,d,e}){const c=analiza(q),vac=!c.si.length,ps=c.si.flat().filter(x=>x.k==='pal'||x.k==='frase').flatMap(x=>[].concat(x.w));
 const r=vac?[]:PAG.map((p,i)=>i).filter(i=>PAG[i][4]>=d&&c.si.every(g=>g.some(x=>casa(PAG[i],x)))&&!c.no.some(x=>casa(PAG[i],x)));
 const pt=i=>{const a=pal(PAG[i][0]),b=pal(PAG[i][1]);return ps.reduce((s,w)=>s+(a.includes(w)?3:0)+(b.includes(w)?1:0),0)};r.sort((x,y)=>pt(y)-pt(x)||PAG[y][4]-PAG[x][4]||x-y);
 const R=ENC[e][1],u=r.filter(i=>R.includes(i)).length;return {r,u,rel:R.length,pre:r.length?u/r.length*100:0,exh:u/R.length*100,vac,e:vac?'vacia':!r.length?'nada':u<R.length?'falta':u===r.length?'clava':u*2>=r.length?'bien':'ruido'}}
/* orden de los resultados: señales de 0 a 10 [página, coincidencia, enlaces, actualidad] */
const ORD=[['Estudio de una universidad',9,5,3],['Noticia de hoy',6,4,10],['Página muy enlazada, con un error',5,10,4],['Blog de una aficionada',8,2,7],['Vídeo de moda',3,9,8],['Enciclopedia',7,8,6]];
function orden({c,l,a}){const s=c+l+a,pt=ORD.map(p=>s?(p[1]*c+p[2]*l+p[3]*a)/s:0),o=ORD.map((_,i)=>i).sort((x,y)=>Math.abs(pt[y]-pt[x])>1e-9?pt[y]-pt[x]:x-y);return {o,pt,pos:o.indexOf(0)+1,s}}
/* ---------- 2 · Ajustar y comparar ---------- */
const AJU=[['Solo salen páginas en inglés y las necesitas en español','idi','Se elige en qué idiomas buscar.'],['Buscas «biblioteca municipal» y sale la de otro país','reg','La región da prioridad a lo que está cerca.'],['Quieres noticias de esta semana, no de hace años','fec','Se limita a la última hora, semana, año o entre dos fechas.'],['Vais a proyectar la búsqueda y no queréis imágenes violentas o para adultos','fil','Reduce mucho ese contenido, aunque puede fallar.'],['Necesitas una foto que se pueda poner en la web de clase','der','Muestra obras con licencia. Aun así, léela en su página.'],['Buscaste zapatillas una vez y ahora te salen en todas partes','his','Se puede borrar el historial y desactivar la personalización.'],['La foto se ve borrosa en el cartel','tam','Pide imágenes grandes.'],['Quieres una hoja de cálculo con los datos, no un artículo','tip','También sirve el operador filetype:.']];
const NAJU=[['der','derechos de uso'],['fec','fecha'],['fil','filtro de contenido'],['his','historial y personalización'],['idi','idioma'],['reg','región'],['tam','tamaño de la imagen'],['tip','tipo de archivo']];
/* tres buscadores inventados. Cada letra es una página; U, las que sirven */
const MOT=['Lupa','Faro','Brújula'];
const CON=[['cigüeña blanca','ABCDEF',['APBCQDRS','BAEPTCUF','ABCPDQVW']],['molinos de viento','ABCDE',['PAQBCRST','ABCUPQVW','DAPEXYBQ']],['ratón de campo','ABC',['PQRASTBU','ABPQRCST','APBQCRST']]];
/* q consulta, x e y buscadores, k resultados que se miran */
function compara({q,x,y,k}){const C=CON[q],a=[...C[2][x].slice(0,k)],b=[...C[2][y].slice(0,k)],ut=l=>l.filter(z=>C[1].includes(z)),com=a.filter(z=>b.includes(z)),tod=[...new Set([...a,...b])],n=ut(tod).length,m=Math.max(ut(a).length,ut(b).length);
 return {a,b,ua:ut(a).length,ub:ut(b).length,com,tod:tod.length,n,gana:n-m,e:x===y?'igual':n>m?'suma':'nada'}}
/* ---------- 3 · Comprobar ---------- */
/* encargo: fuentes [texto, tipo, motivo]; s fiable y útil, i fiable pero no sirve, d no es fiable */
const FUE=[
 {n:'¿A qué hora abre hoy la biblioteca?',f:[['Ficha en un directorio de empresas, sin fecha','d','No se sabe cuándo se escribió ni quién la revisa.'],['Web del ayuntamiento, actualizada este mes','s','Es quien decide el horario, y está al día.'],['Estudio sobre los hábitos de lectura','i','Es serio, pero no habla de horarios.'],['Comentario en un foro de hace cuatro años','d','El horario puede haber cambiado.'],['Foto de hoy del cartel de la puerta','s','Es información directa y reciente.'],['Artículo de enciclopedia sobre las bibliotecas','i','Explica qué son, no cuándo abre la tuya.']]},
 {n:'¿Cuántas cigüeñas hay en la provincia?',f:[['Vídeo: «¡Hay millones de cigüeñas!»','d','Exagera y no dice de dónde sale el dato.'],['Informe del último censo, con el método y la fecha','s','Explica cómo se contaron.'],['Cuento infantil sobre una cigüeña','i','Es un buen libro, pero no da datos.'],['Blog sin autor con una cifra sin explicar','d','No se puede comprobar.'],['Datos abiertos de la administración','s','Son públicos y se pueden revisar.'],['Guía para distinguir aves','i','Sirve para reconocerlas, no para contarlas.']]},
 {n:'¿Qué opina la gente del nuevo carril bici?',f:[['Encuesta vecinal, con las preguntas y el número de respuestas','s','Recoge opiniones y explica cómo.'],['Plano técnico del carril','i','Es exacto, pero no dice qué opina nadie.'],['Folleto de la empresa que lo ha construido','d','Tiene interés en que parezca bueno.'],['Entrevistas vuestras a diez personas','s','Es información de primera mano. Contad que son solo diez.'],['Comentario anónimo con mil «me gusta»','d','Es una sola opinión, por mucho que guste.'],['Normas de circulación','i','Dicen cómo usarlo, no si gusta.']]}];
function fuentes({e,on}){const F=FUE[e].f,c=k=>F.map((f,i)=>f[1]===k&&on[i]?i:-1).filter(i=>i>=0),s=c('s'),d=c('d'),i=c('i');return {s,d,i,fal:F.map((f,j)=>f[1]==='s'&&!on[j]?j:-1).filter(j=>j>=0),n:on.filter(Boolean).length,e:d.length?'mal':i.length?'inutil':s.length<2?'falta':'bien'}}
const VER=['Es cierta','Es falsa','Es real, pero de otro momento o lugar','Parte de algo real, pero lo exagera'];
const PIS=[['Leer la noticia entera',2],['Mirar la fecha y el lugar',1],['Ir a la fuente original',4],['Buscar la imagen',3],['Ver si otros medios lo cuentan',3],['Mirar cuánto se ha compartido',1]];
/* rumor: [titular, veredicto, [pista, veredictos que siguen siendo posibles]…, conclusión] */
const RUM=[
 ['«¡Nieva en la playa en pleno agosto!»',2,[['Solo hay una foto y una frase','0123'],['No pone ni la fecha ni el lugar','0123'],['Quien hizo la foto dice que es de un enero','2'],['La misma foto está en una página de hace seis años','2'],['Ningún medio habla de nieve estos días','12'],['Cuarenta mil veces','0123']],'La foto es auténtica, pero de otro invierno.'],
 ['«El instituto cierra el lunes por una avería de agua»',0,[['Explica qué avería es y hasta cuándo','03'],['Es de hoy y nombra tu instituto','013'],['El mismo aviso está en la web del centro','0'],['No lleva imagen','0123'],['El ayuntamiento avisa del mismo corte de agua','03'],['Doce veces','0123']],'Lo confirma quien puede decidirlo. Se ha compartido poco y es cierta.'],
 ['«Un estudio demuestra que dormir poco mejora las notas»',3,[['El texto habla de 14 personas y de un juego de memoria, no de notas','13'],['Es de este mes','013'],['El estudio existe, pero dice que hacen falta más datos','3'],['Es una foto de archivo','0123'],['Tres medios copian el titular, sin añadir nada','0123'],['Nueve mil veces','0123']],'El titular promete más de lo que dice el estudio. Dormir bien sigue siendo importante.'],
 ['«Regalan mil móviles a quien reenvíe este mensaje»',1,[['Pide tu teléfono y reenviarlo a diez contactos','13'],['No dice hasta cuándo ni con qué condiciones','123'],['La marca dice en su web que no hay ningún sorteo','1'],['El logotipo está copiado y mal recortado','13'],['Una web de verificación explicó este engaño el mes pasado','1'],['Dos millones de veces','0123']],'Es un engaño para reunir números de teléfono.']];
/* c rumor, h pistas vistas, d veredicto propuesto o null */
function rumor({c,h,d}){const R=RUM[c],pos=VER.map((_,i)=>i).filter(i=>h.every((s,j)=>!s||R[2][j][1].includes(i))),min=PIS.reduce((s,p,j)=>s+(h[j]?p[1]:0),0);return {pos,min,n:h.filter(Boolean).length,e:d==null?null:!pos.includes(d)?'no':d===R[1]?(pos.length===1?'seguro':'quiza'):'prisa'}}
/* encuadre: posición horizontal de 20 personas en una plaza de 600 */
const PLZ=600,GEN=[318,330,341,352,361,370,379,390,401,410,419,430,441,452,45,118,205,262,520,574];
function encuadre({x,w}){const a=Math.min(x,PLZ-w),n=GEN.filter(g=>g>=a&&g<=a+w).length,den=n/w*100,real=GEN.length/PLZ*100,r=+(den/real).toFixed(9);return {a,n,den,real,r,e:w===PLZ?'toda':r>=1.8?'llena':r<=.5?'vacia':'parecida'}}
/* ---------- 4 · Usar con permiso ---------- */
/* obra: [nombre, condiciones: l libre, b citar, s compartir igual, d sin cambios, n sin dinero, r todos los derechos] */
const OBR=[['Foto en dominio público','l'],['Foto con licencia CC BY','b'],['Dibujo con licencia CC BY-SA','bs'],['Mapa con licencia CC BY-ND','bd'],['Canción con licencia CC BY-NC','bn'],['Foto sin licencia indicada','r']];
/* m la cambias, g ganas dinero, c citas al autor, s publicas con la misma licencia */
function permiso({m,g,c,s}){return OBR.map(([,k])=>{const f=[];if(k==='r')return ['pedir permiso'];if(k.includes('b')&&!c)f.push('citar a su autor');if(k.includes('s')&&m&&!s)f.push('publicar con la misma licencia');if(k.includes('d')&&m)f.push('no cambiarla');if(k.includes('n')&&g)f.push('no ganar dinero');return f})}
const CAM=['Autoría','Año','Título','Sitio web','Fecha de consulta'];
/* ficha: página que se cita y opciones [texto, correcta, motivo] de cada parte */
const FIC=[{n:'Página con autora',web:'avesdeciudad.example',tit:'Así construye su nido la cigüeña',pie:'Ana Robles · Publicado el 12 de marzo de 2025',url:'https://avesdeciudad.example/nido',hoy:'16 de enero de 2026',c:[
  [['avesdeciudad.example',0,'Eso es la dirección. La autora firma al pie.'],['Robles, A.',1,'Apellido e inicial de quien lo ha escrito.'],['Internet',0,'Internet no es quien lo ha escrito.']],
  [['2026',0,'Es el año en que lo has leído.'],['s. f.',0,'Sí tiene fecha: mira debajo del título.'],['2025',1,'El año de publicación.']],
  [['Así construye su nido la cigüeña',1,'El título, tal como aparece.'],['Cigüeñas',0,'Es el tema, no el título.'],['Página web',0,'No permite encontrarla.']],
  [['Buscador',0,'El buscador solo te ha llevado hasta ella.'],['Aves de Ciudad',1,'El nombre del sitio donde está publicada.'],['Ana Robles',0,'Es la autora, no el sitio.']],
  [['Consulta: 12 de marzo de 2025',0,'Ese día se publicó.'],['(no la pongo)',0,'Las páginas cambian: conviene decir cuándo la leíste.'],['Consulta: 16 de enero de 2026',1,'El día en que la has leído.']]]},
 {n:'Página de un museo, sin fecha',web:'museodelmolino.example',tit:'La maquinaria de un molino',pie:'© Museo del Molino',url:'https://museodelmolino.example/maquinaria',hoy:'20 de enero de 2026',c:[
  [['Anónimo',0,'No firma nadie, pero se sabe quién responde de ella.'],['Museo del Molino',1,'Si no firma una persona, vale la institución.'],['El molinero',0,'No aparece en la página.']],
  [['s. f.',1,'Significa «sin fecha». Es mejor que inventarla.'],['2026',0,'No sabes si se publicó ese año.'],['1605',0,'No aparece en la página.']],
  [['Molinos',0,'Es el tema, no el título.'],['museodelmolino.example',0,'Es la dirección.'],['La maquinaria de un molino',1,'El título, tal como aparece.']],
  [['Web del Museo del Molino',1,'El sitio donde está publicada.'],['Google',0,'El buscador no es la fuente.'],['(no lo pongo)',0,'Ayuda a saber de dónde sale.']],
  [['Consulta: 20 de enero de 2026',1,'Sin fecha de publicación, este dato importa aún más.'],['Consulta: hace poco',0,'Hay que poner el día.'],['(no la pongo)',0,'Las páginas cambian: conviene decir cuándo la leíste.']]]}];
function cita(p,r){const F=FIC[p],k=F.c.map((o,i)=>o[r[i]]);return {ok:k.map(x=>!!x[1]),n:k.filter(x=>x[1]).length,mot:k.map(x=>x[2])}}
/* resumen: palabras del texto propio que forman tramos de 4 o más iguales al original */
const ORI='Las cigüeñas blancas construyen su nido en lugares altos, como torres y tejados. Lo usan varios años seguidos y cada primavera le añaden ramas. Por eso un nido viejo puede pesar cientos de kilos y dañar el edificio.';
const BOR=[['Copiar y pegar','Las cigüeñas blancas construyen su nido en lugares altos, como torres y tejados. Lo usan varios años seguidos y cada primavera le añaden ramas.'],['Cambiar tres palabras','Las cigüeñas blancas hacen su nido en lugares altos, como torres y campanarios. Lo usan varios años seguidos y cada primavera le ponen ramas.'],['Una cita entre comillas','Los nidos son un problema para algunas iglesias. Según Ana Robles, «un nido viejo puede pesar cientos de kilos», así que a veces hay que retirarlo con cuidado.'],['Con tus palabras','El nido de la cigüeña crece con el tiempo, porque la pareja vuelve a él y lo refuerza. Cuando pesa demasiado, el tejado que lo sostiene corre peligro.'],['Escribir el mío','']];
const TRA=4;
function resumen(t){const P=/[\p{L}\p{N}]+/gu,o=(ORI.match(P)||[]).map(lim),w=[];let m;const com=[];const rq=/«[^»]*»|"[^"]*"|“[^”]*”/g;while((m=rq.exec(t)))com.push([m.index,m.index+m[0].length]);
 while((m=P.exec(t)))w.push({i:m.index,f:m.index+m[0].length,t:lim(m[0]),q:com.some(c=>m.index>c[0]&&m.index<c[1])});
 const c=w.map(()=>false);for(let i=0;i+TRA<=w.length;i++)for(let j=0;j+TRA<=o.length;j++){let k=0;while(k<TRA&&w[i+k].t===o[j+k]&&!w[i+k].q)k++;if(k===TRA)for(k=0;k<TRA;k++)c[i+k]=true}
 const n=w.length,co=c.filter(Boolean).length,ci=w.filter(x=>x.q).length,p=n?co/n*100:0;return {w,c,n,co,ci,p,e:n<10?'corto':p>=40?'copia':p>=15?'parecido':ci*2>n?'cita':'bien'}}
return {aciertos,HER,NHER,PAG,ENC,analiza,busca,ORD,orden,AJU,NAJU,MOT,CON,compara,FUE,fuentes,VER,PIS,RUM,rumor,PLZ,GEN,encuadre,OBR,permiso,CAM,FIC,cita,ORI,BOR,TRA,resumen,pal}})();
