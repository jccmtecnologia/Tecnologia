/* ===== Recorrido teórico E · Seguridad digital ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const ej=(t,b)=>`<div class="tip">📝 <b>${t}.</b> ${b}</div>`;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const GRP=['Punto de partida','Seguridad en dispositivos','Autenticación y cifrado','Privacidad e identidad','Seguridad de las personas','Práctica y consulta'];
const SABERES=[
 ['Amenazas y software malicioso','amenazas','fraude','fraude','t'],
 ['Medidas de protección de los dispositivos','defensa','fraude','teoria','t'],
 ['Contraseñas y verificación en dos pasos','contrasenas','claves','claves','p'],
 ['Cifrado y funciones hash','cifrado','cifrado','cifrado','p'],
 ['Fraudes en la red: phishing y suplantación','fraudes','fraude','fraude','p'],
 ['Privacidad de los datos y configuración de redes sociales','privacidad','privacidad','privacidad','p'],
 ['Identidad, huella digital y reputación','huella','privacidad','privacidad','t'],
 ['Salud física y mental: hiperconexión y bienestar digital','bienestar','privacidad','teoria','p'],
 ['Situaciones de violencia en la red y dónde pedir ayuda','violencia','privacidad','teoria','t']];
const SEC=[
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre el bloque E, <b>Seguridad digital</b>, de <b>Desarrollo Digital</b>, materia optativa de 1.º de Bachillerato en Castilla-La Mancha (Decreto 83/2022). Se relaciona con los criterios <b>5.1</b> (medidas de seguridad preventivas y correctivas en los dispositivos), <b>5.2</b> (proteger los datos personales y la huella digital) y <b>5.3</b> (identificar los riesgos en la red y promover prácticas seguras para el bienestar físico y mental).</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Saberes del bloque E: <b>E.01</b> seguridad en dispositivos frente al software malicioso; <b>E.02</b> privacidad de los datos, identidad y huella digital, y configuración de redes sociales; <b>E.03</b> seguridad de las personas: hiperconexión, reputación y violencia en la red.</li>
<li>Las velocidades de ataque son <b>orientativas</b>. Todos los mensajes, marcas y dominios de las simulaciones son <b>inventados</b>.</li>
<li>Materia sin prueba de acceso asociada: el laboratorio no incluye simulacro.</li>
<li>El catálogo curricular de la materia está en <b>borrador</b>, pendiente de la conformidad docente. El laboratorio no depende de él.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Amenazas y defensa de los dispositivos.</li><li>Contraseñas y verificación en dos pasos (simulación 1).</li><li>Cifrado y funciones hash (simulación 2).</li><li>Fraudes y enlaces (simulación 3).</li><li>Privacidad, huella digital y bienestar (simulación 4).</li><li>Calculadora, cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa de saberes</h4><!--MAPA-->`,go:{tab:'claves',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'amenazas',g:1,t:'Amenazas y software malicioso',html:()=>`
${tbl(['Tipo','Qué hace'],[
['Virus y gusanos','Se copian a otros archivos (virus) o se propagan solos por la red (gusanos)'],
['Troyano','Se presenta como un programa útil y abre la puerta a un atacante'],
['Ransomware','Cifra los archivos y pide un rescate; las copias de seguridad son la mejor defensa'],
['Spyware y keylogger','Espía la actividad y registra lo que se teclea, incluidas las contraseñas'],
['Adware','Muestra publicidad no deseada y puede redirigir a sitios peligrosos'],
['Botnet','Red de equipos infectados que un atacante controla a distancia'],
['Cryptojacking','Usa el equipo para minar criptomonedas sin permiso: lo hace lento y gasta energía']])}
<p>Vías de entrada habituales: adjuntos y enlaces de correo, descargas de sitios no oficiales, memorias USB, aplicaciones con permisos excesivos y fallos de seguridad sin corregir.</p>`,go:{tab:'fraude',l:'Detectar fraudes en la Simulación 3',quiz:'fraude'},k:'E.01'},
{id:'defensa',g:1,t:'Medidas de protección de los dispositivos',html:()=>`
${kf(FIG.defensa(),'Varias capas de defensa: si una falla, otra frena el ataque.')}
<ul><li><b>Preventivas:</b> actualizar el sistema y las aplicaciones, antivirus activo, cortafuegos, descargar solo de tiendas oficiales, revisar permisos, bloqueo de pantalla y cifrado del dispositivo.</li>
<li><b>Correctivas:</b> desconectar de la red el equipo infectado, analizarlo, restaurar desde una copia de seguridad y cambiar las contraseñas desde otro dispositivo.</li></ul>
${tip('Copias de seguridad 3-2-1: tres copias, en dos soportes distintos y una fuera de casa. Una copia que está siempre conectada puede cifrarla también el ransomware.')}`,go:{tab:'fraude',l:'Ir a la Simulación 3',quiz:'teoria'},k:'E.01'},
{id:'contrasenas',g:2,t:'Contraseñas y verificación en dos pasos',html:()=>`
${eq('entropía (bits) = longitud · log₂ (tamaño del conjunto) · tiempo medio = 2<sup>bits</sup> / 2 / intentos por segundo')}
${kf(FIG.entropia(),'La longitud hace crecer la entropía más que añadir tipos de caracteres.')}
${ej('Ocho caracteres de letras y números','8 · log₂ 62 = 47,6 bits. A 10<sup>10</sup> intentos por segundo: 2<sup>47,6</sup> / 2 / 10<sup>10</sup> ≈ 3 horas. Con 16 caracteres serían 95,3 bits: decenas de miles de millones de años.')}
<ul><li>Larga (una frase de varias palabras), única para cada servicio y sin datos personales.</li><li>Un <b>gestor de contraseñas</b> las crea y las recuerda.</li><li>Las contraseñas comunes y los patrones (años, secuencias de teclado) se prueban primero: la entropía teórica no sirve si la contraseña está en un diccionario.</li></ul>
${kf(FIG.dosPasos(),'Factores de autenticación.')}`,go:{tab:'claves',l:'Medir contraseñas en la Simulación 1',quiz:'claves'},k:'E.01'},
{id:'cifrado',g:2,t:'Cifrado y funciones hash',html:()=>`
${kf(FIG.simetrico(),'Cifrado simétrico (una sola clave).')}
${kf(FIG.asimetrico(),'Cifrado asimétrico (clave pública y clave privada).')}
<p>El cifrado de César desplaza cada letra k posiciones: con el alfabeto de 27 letras solo hay 27 claves, y se rompe probándolas todas o con un <b>análisis de frecuencias</b> (en español, la letra más frecuente suele ser la E).</p>
${eq('C = (P + k) mod 27 · P = (C − k) mod 27')}
<p>Una <b>función hash</b> (SHA-256) convierte cualquier texto en un resumen de longitud fija. No se puede invertir, el mismo texto da siempre el mismo resumen y un cambio mínimo lo cambia por completo (<b>efecto avalancha</b>). Se usa para guardar contraseñas sin guardarlas en claro y para comprobar que un archivo no se ha modificado.</p>
${kf(FIG.avalanchaEj(),'«Pago de 10 euros» frente a «Pago de 18 euros».')}`,go:{tab:'cifrado',l:'Cifrar en la Simulación 2',quiz:'cifrado'},k:'E.02'},
{id:'fraudes',g:2,t:'Fraudes: phishing y suplantación',html:()=>`
${tbl(['Fraude','Cómo funciona'],[['Phishing','Correo o web que suplanta a una entidad para robar datos'],['Smishing y vishing','Lo mismo por SMS o por llamada'],['Suplantación de un conocido','«He cambiado de número, hazme un bizum»'],['Falsas tiendas y sorteos','Ofertas imposibles o premios que piden datos o un pago']])}
<p>Señales: urgencia o amenaza, premios no pedidos, peticiones de datos, contraseñas, códigos o pagos, faltas de ortografía y enlaces cuyo <b>dominio</b> no es el oficial. El dominio que manda son las dos últimas partes del nombre del servidor: en <i>banco-ejemplo.verificar.example</i> manda <i>verificar.example</i>, no el banco.</p>
${kf(FIG.enlaceAnat(),'El dominio que manda está justo antes de la primera barra.')}
${warn('Ninguna entidad seria te pedirá por mensaje tu contraseña ni el código que te llega al móvil. Ante la duda, entra tú en la web o la app oficial o llama al número de siempre.')}`,go:{tab:'fraude',l:'Analizar en la Simulación 3',quiz:'fraude'},k:'E.01'},
{id:'privacidad',g:3,t:'Privacidad de los datos',html:()=>`
<p>Los <b>datos personales</b> (nombre, imagen, ubicación, voz, contactos…) están protegidos por el Reglamento General de Protección de Datos y por la ley española de protección de datos. En España, desde los <b>14 años</b> se puede consentir por uno mismo el tratamiento de los datos; antes, deben hacerlo los padres o tutores.</p>
<ul><li>Revisar quién ve lo que publicas (perfil privado), la ubicación, las etiquetas y las aplicaciones con acceso a tu cuenta.</li><li>Leer los permisos antes de instalar una app: ¿necesita de verdad el micrófono o los contactos?</li><li>Ejercer tus derechos: acceder a tus datos, corregirlos, borrarlos u oponerte a su uso.</li></ul>
${kf(FIG.riesgoEj(),'Perfil público, con ubicación, sin verificación en dos pasos y con la contraseña reutilizada: 3 + 3 + 3 + 3 = 12 puntos, riesgo alto.')}`,go:{tab:'privacidad',l:'Revisar un perfil en la Simulación 4',quiz:'privacidad'},k:'E.02'},
{id:'huella',g:3,t:'Identidad, huella digital y reputación',html:()=>`
<p>La <b>identidad digital</b> es la imagen que los demás se forman de ti a partir de lo que hay en internet; la <b>huella digital</b>, el rastro que dejas: lo que publicas, lo que publican de ti y los datos que recogen los servicios. Es duradera: lo publicado se copia, se reenvía y se archiva.</p>
<ul><li>Antes de publicar: ¿me importaría que lo viera dentro de cinco años alguien que me va a contratar?</li><li>Búscate de vez en cuando en un buscador.</li><li>Puedes pedir la retirada de contenidos que te perjudican y ejercer el derecho de supresión.</li></ul>`,go:{tab:'privacidad',l:'Ir a la Simulación 4',quiz:'privacidad'},k:'E.02'},
{id:'bienestar',g:4,t:'Hiperconexión y bienestar digital',html:()=>`
<p>El uso excesivo de pantallas puede afectar al <b>sueño</b>, a la <b>concentración</b>, a la postura y la vista, y al tiempo para otras actividades. Las notificaciones constantes interrumpen y las aplicaciones se diseñan para engancharnos (desplazamiento infinito, reproducción automática, recompensas).</p>
${eq('interrupciones por hora = notificaciones al día / horas despierto')}
<ul><li>Silenciar notificaciones que no son importantes y usar los modos de concentración.</li><li>Dejar el móvil fuera del dormitorio y evitar pantallas antes de dormir.</li><li>Pausas para la vista y la postura; tiempo sin pantallas con otras personas.</li><li>Conocer tu uso real con las herramientas de bienestar digital del móvil.</li></ul>`,go:{tab:'privacidad',l:'Calcular tu tiempo de pantalla',quiz:'privacidad'},k:'E.03'},
{id:'violencia',g:4,t:'Violencia en la red y dónde pedir ayuda',html:()=>`
${tbl(['Situación','Qué es'],[['Ciberacoso','Acoso repetido entre iguales por medios digitales: insultos, exclusión, difusión de rumores o imágenes'],['Sextorsión','Chantaje con imágenes íntimas, reales o falsas'],['Grooming','Un adulto que se gana la confianza de un menor con fines sexuales'],['Suplantación de identidad','Crear perfiles o publicar en nombre de otra persona'],['Difusión de contenido sin permiso','Compartir fotos, vídeos o datos de otros, incluidos los manipulados con IA']])}
<p><b>Qué hacer:</b> no responder ni reenviar, guardar pruebas (capturas con fecha), bloquear y denunciar en la plataforma, y contarlo a una persona adulta de confianza o al centro educativo. Difundir imágenes íntimas de otra persona sin su permiso es delito.</p>
${tip('En España, el <b>017</b> es la línea gratuita y confidencial de ayuda en ciberseguridad (INCIBE). Ante un peligro inmediato, llama al <b>112</b>.')}`,go:{tab:'privacidad',l:'Ir a la Simulación 4',quiz:'teoria'},k:'E.03'},
{id:'resueltos',g:5,t:'Cuestiones resueltas',html:()=>`
${det('1 · ¿Cuántos bits tiene una contraseña de 8 letras minúsculas?',`<div class="eqb">8 · log₂ 26 = 8 · 4,70 = <b>37,6 bits</b></div>`)}
${det('2 · ¿Cuánto tarda de media un ataque a 40 bits con 10<sup>10</sup> intentos por segundo?',`<div class="eqb">2⁴⁰ / 2 / 10¹⁰ = <b>55 s</b></div>`)}
${det('3 · ¿Cuántas combinaciones tiene un PIN de 4 cifras? ¿Qué probabilidad hay de acertarlo en 3 intentos?',`<div class="eqb">10⁴ = <b>10 000</b> · 3 / 10 000 = <b>0,03 %</b></div>`)}
${det('4 · Cifra «HOLA» con César y clave 5.',`<div class="eqb">H→M, O→T, L→P, A→F ⇒ <b>MTPF</b> (con la Ñ en el alfabeto, la L pasa a P y no a Q)</div>`)}
${det('5 · ¿Qué dominio manda en https://www.banco-ejemplo.example@192.0.2.44/acceso?',`<div class="eqb">Lo que va antes de @ se ignora: el servidor real es <b>192.0.2.44</b>, una dirección IP. Es un fraude.</div>`)}
${det('6 · Con 4 horas de pantalla al día y 120 notificaciones en 16 horas despierto, ¿cuántas interrupciones hay por hora?',`<div class="eqb">120 / 16 = <b>7,5 por hora</b> (una cada 8 minutos) · 4 · 7 = <b>28 horas a la semana</b></div>`)}`},
{id:'banco',g:5,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:5,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Malware','virus, gusanos, troyanos, ransomware, spyware, adware, botnets'],
['Defensa','actualizar, antivirus, cortafuegos, permisos, copias 3-2-1'],
['Entropía','bits = L · log₂ N · t = 2<sup>bits</sup> / 2 / v'],
['Autenticación','algo que sabes, que tienes y que eres · dos pasos'],
['César','C = (P + k) mod 27 · 27 claves'],
['Hash','SHA-256: 256 bits, sin vuelta atrás, efecto avalancha'],
['Phishing','urgencia, premios, datos o pagos, dominio falso'],
['Privacidad','perfil privado, sin ubicación, revisar etiquetas y apps · consentimiento propio desde los 14 años'],
['Bienestar','silenciar, móvil fuera del dormitorio, pausas'],
['Ayuda','persona de confianza, centro educativo · 017 · 112']])}`}
];
return {GRP,SABERES,SEC};
};
