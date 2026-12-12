/* ===== Recorrido teórico F · Ciudadanía digital ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const ej=(t,b)=>`<div class="tip">📝 <b>${t}.</b> ${b}</div>`;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const GRP=['Punto de partida','Interacción social en la red','Ética y legalidad','Inteligencia artificial','Administración y comercio','Sostenibilidad','Práctica y consulta'];
const SABERES=[
 ['Libertad de expresión y etiqueta digital','etiqueta','bulos','bulos','t'],
 ['Uso crítico de la información y detección de noticias falsas','bulos','bulos','bulos','p'],
 ['Propiedad intelectual y licencias de uso','propiedad','licencias','licencias','p'],
 ['Principios del software libre','libre','licencias','licencias','t'],
 ['Cesión de datos personales y obsolescencia programada','datos','tramites','teoria','t'],
 ['Inteligencia artificial: fundamentos','ia','ia','ia','t'],
 ['Sesgos del aprendizaje automático','sesgos','ia','ia','p'],
 ['Gestiones administrativas: servicios públicos en línea, registros y certificados','admin','tramites','teoria','t'],
 ['Comercio electrónico: facturas, pagos en línea y criptomonedas','comercio','tramites','tramites','p'],
 ['Huella de carbono digital','carbono','tramites','tramites','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre el bloque F, <b>Ciudadanía digital</b>, de <b>Desarrollo Digital</b>, materia optativa de 1.º de Bachillerato en Castilla-La Mancha (Decreto 83/2022). Se relaciona con los criterios <b>6.1</b> (uso ético de las herramientas y contenidos digitales, licencias, propiedad intelectual y sesgos en el manejo de datos), <b>6.2</b> (gestiones administrativas y comercio electrónico, brecha digital) y <b>6.3</b> (libertad de expresión y análisis crítico de los mensajes).</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Saberes del bloque F: <b>F.01</b> interacción social en la red, libertad de expresión, etiqueta digital y noticias falsas; <b>F.02</b> propiedad intelectual, licencias, cesión de datos, software libre y obsolescencia programada; <b>F.03</b> inteligencia artificial y sesgos del aprendizaje automático; <b>F.04</b> gestiones administrativas en línea; <b>F.05</b> comercio electrónico, pagos y criptomonedas; <b>F.06</b> huella de carbono digital.</li>
<li>Titulares, mensajes, comercios y lugares de las simulaciones son <b>inventados</b>; los consumos y emisiones son <b>orientativos</b> y cambian con el dispositivo, la red y el año.</li>
<li>El laboratorio explica conceptos generales; no sustituye el asesoramiento jurídico ni las indicaciones de cada administración.</li>
<li>Materia sin prueba de acceso asociada: el laboratorio no incluye simulacro. El catálogo curricular de la materia está en <b>borrador</b>, pendiente de la conformidad docente; el laboratorio no depende de él.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Etiqueta y noticias falsas (simulación 1).</li><li>Propiedad intelectual, licencias y software libre (simulación 2).</li><li>Datos personales y obsolescencia.</li><li>Inteligencia artificial y sesgos (simulación 3).</li><li>Trámites, comercio electrónico y huella de carbono (simulación 4).</li><li>Calculadora, cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa de saberes</h4><!--MAPA-->`,go:{tab:'bulos',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'etiqueta',g:1,t:'Libertad de expresión y etiqueta digital',html:()=>`
<p>La Constitución reconoce la <b>libertad de expresión</b> (artículo 20), con límites: el derecho al honor, a la intimidad y a la propia imagen (artículo 18) y la protección de la juventud y la infancia. En la red se aplican las mismas leyes que fuera de ella: insultar, acosar, amenazar o difundir imágenes de otra persona sin permiso puede tener consecuencias legales.</p>
<p>La <b>etiqueta digital</b> (<i>netiqueta</i>) son las normas de convivencia en línea:</p>
<ul><li>Trata a los demás como en persona; recuerda que detrás de cada perfil hay alguien.</li><li>Escribir todo en mayúsculas equivale a gritar.</li><li>Respeta el tema y el tono de cada espacio (un grupo de clase no es un chat de amigos).</li><li>Pide permiso antes de publicar fotos o datos de otras personas.</li><li>No reenvíes lo que no has comprobado.</li></ul>
${tip('Antes de publicar, piensa en tres preguntas: ¿es cierto?, ¿es necesario?, ¿es respetuoso?')}`,go:{tab:'bulos',l:'Ir a la Simulación 1',quiz:'teoria'},k:'F.01'},
{id:'bulos',g:1,t:'Uso crítico de la información y noticias falsas',html:()=>`
<p>Hay que distinguir entre <b>noticia</b> (hechos comprobables), <b>opinión</b> (una postura firmada), <b>sátira</b> (humor que exagera a propósito) y <b>bulo</b> (información falsa presentada como cierta, a menudo para engañar, asustar o ganar dinero con los clics).</p>
${tbl(['Señal de alerta','Qué hacer'],[['Urgencia, miedo o indignación («¡compártelo ya!»)','Pararse: las emociones fuertes nublan el juicio'],['Fuente anónima o «un amigo de un amigo»','Buscar quién lo publica y si es una fuente reconocida'],['Sin fecha o con imágenes antiguas','Buscar la fecha y hacer una búsqueda inversa de la imagen'],['Titular que no coincide con el texto','Leer la noticia completa, no solo el titular'],['Solo aparece en un sitio','Contrastar con medios y verificadores']])}
${kf(FIG.cascada(),'Cada persona que comparte lo enseña a k contactos.')}
<p>Un bulo se difunde como una cadena: si cada persona que lo comparte lo enseña a <b>k</b> contactos y cada uno lo reenvía con probabilidad <b>p</b>, el <b>número de reproducción</b> es R = k · p. Con R &gt; 1 crece en cada ronda; con R &lt; 1 se apaga.</p>
${eq('R = k · p · (1 − v) · en la ronda i lo ven k · R<sup>i−1</sup> personas')}
${kf(FIG.difusionEj(),'k = 5 y p = 30 %: R = 1,5.')}
${ej('Un bulo que crece','Con k = 5 y p = 0,3, R = 1,5: en 5 rondas lo ven 5 + 7,5 + 11,25 + 16,875 + 25,3125 = <b>65,9</b> personas. Si la mitad verifica antes de compartir (v = 50 %), R = 0,75 y en total no lo verán más de 5 / (1 − 0,75) = <b>20</b> personas. Basta con que verifique más del 1 − 1/1,5 = <b>33,3 %</b>.')}`,go:{tab:'bulos',l:'Frenar un bulo en la Simulación 1',quiz:'bulos'},k:'F.01'},
{id:'propiedad',g:2,t:'Propiedad intelectual y licencias',html:()=>`
<p>La <b>propiedad intelectual</b> protege las obras (textos, fotos, música, vídeos, programas…) desde que se crean, sin necesidad de registrarlas. Incluye <b>derechos morales</b> (que se reconozca la autoría y se respete la integridad de la obra, irrenunciables) y <b>derechos de explotación</b> (reproducir, distribuir, comunicar públicamente y transformar). En general duran toda la vida de la persona autora y 70 años más; después la obra pasa al <b>dominio público</b>.</p>
<p>Con una licencia <b>Creative Commons</b> la persona autora permite ciertos usos sin que haya que pedirle permiso cada vez:</p>
${tbl(['Elemento','Significado'],[['BY · Atribución','hay que citar a quien la creó (todas las licencias lo exigen)'],['NC · No comercial','no se puede usar para ganar dinero'],['ND · Sin obras derivadas','no se puede modificar ni mezclar'],['SA · Compartir igual','lo que hagas con ella debe llevar la misma licencia'],['CC0','renuncia a los derechos: como el dominio público']])}
${kf(FIG.ccEspectro(),'De más libre a más restrictiva.')}
${kf(FIG.ccEj(),'CC BY-NC-SA: atribución, no comercial y compartir igual.')}
${ej('Mezclar obras','Una foto CC BY y una canción CC BY-NC-SA se pueden mezclar en un vídeo, que debe llevar <b>CC BY-NC-SA</b>. Una obra CC BY-SA y otra CC BY-NC <b>no</b>: la primera exige compartir con BY-SA (que permite el uso comercial) y la segunda lo prohíbe.')}
${warn('Citar a la persona autora no da permiso para usar una obra con todos los derechos reservados (©). El «uso justo» o el derecho de cita tienen límites estrictos.')}`,go:{tab:'licencias',l:'Combinar licencias en la Simulación 2',quiz:'licencias'},k:'F.02'},
{id:'libre',g:2,t:'Software libre y licencias de software',html:()=>`
<p>El <b>software libre</b> garantiza cuatro libertades: <b>usar</b> el programa con cualquier fin, <b>estudiar</b> cómo funciona y modificarlo (para lo que hace falta el <b>código fuente</b>), <b>distribuir</b> copias y <b>distribuir versiones modificadas</b>. El <b>código abierto</b> (<i>open source</i>) pone el acento en las ventajas prácticas de compartir el código.</p>
${tbl(['Tipo','Qué permite','Ejemplos de licencia'],[['Libre con copyleft','modificar y redistribuir, pero las versiones deben seguir siendo libres','GPL'],['Libre permisivo','modificar y redistribuir, incluso dentro de programas cerrados','MIT, Apache'],['Propietario','usar según el contrato de licencia; sin acceso al código','licencias comerciales'],['Gratuito (freeware)','usarlo sin pagar, pero no modificarlo','—'],['Shareware','probarlo; después hay que pagar','—']])}
${tip('Gratis no es lo mismo que libre: un programa puede ser gratuito y no dejarte ver ni cambiar su código.')}`,go:{tab:'licencias',l:'Ir a la Simulación 2',quiz:'licencias'},k:'F.02'},
{id:'datos',g:2,t:'Cesión de datos personales y obsolescencia programada',html:()=>`
<p>Muchos servicios «gratuitos» se pagan con <b>datos personales</b>. Al aceptar unas condiciones, las cookies o los permisos de una app, cedes información que puede usarse para publicidad personalizada o venderse a terceros. El Reglamento General de Protección de Datos y la ley española de protección de datos exigen informar con claridad, pedir el consentimiento y permitir el acceso, la rectificación y la supresión de los datos.</p>
<ul><li>Lee qué datos pide un servicio y para qué; rechaza las cookies que no sean necesarias.</li><li>Concede a cada app solo los permisos que necesita.</li><li>Desconfía de los sorteos y test que piden muchos datos.</li></ul>
<p>La <b>obsolescencia programada</b> es diseñar un producto para que deje de funcionar o quede anticuado antes de lo necesario (baterías que no se pueden cambiar, piezas pegadas, actualizaciones que ralentizan, falta de repuestos). Genera <b>residuos electrónicos</b> y gasto. La Unión Europea ha aprobado normas que favorecen el <b>derecho a reparar</b>.</p>
${tip('Alargar la vida de un dispositivo es lo que más reduce su impacto: repara, actualiza, revende o recicla en un punto limpio.')}`,go:{tab:'tramites',l:'Calcular la huella de un móvil',quiz:'teoria'},k:'F.02'},
{id:'ia',g:3,t:'Inteligencia artificial: fundamentos',html:()=>`
<p>La <b>inteligencia artificial</b> (IA) estudia sistemas que realizan tareas que asociamos a la inteligencia: reconocer imágenes o voz, traducir, recomendar, generar textos o imágenes. Hoy la mayoría usan <b>aprendizaje automático</b>: en lugar de programar las reglas una a una, el sistema las <b>aprende de ejemplos</b>.</p>
${kf(FIG.cicloIA(),'Datos, entrenamiento, modelo y predicción.')}
${tbl(['Tipo de aprendizaje','Cómo aprende','Ejemplo'],[['Supervisado','con ejemplos etiquetados (entrada y respuesta correcta)','detectar correo basura'],['No supervisado','busca grupos o patrones sin etiquetas','agrupar clientes parecidos'],['Por refuerzo','prueba acciones y recibe premios o castigos','aprender a jugar'],['Redes neuronales profundas','muchas capas de neuronas artificiales','reconocimiento de imágenes, IA generativa']])}
<p>La <b>IA generativa</b> crea textos, imágenes o sonidos a partir de lo aprendido: puede inventar datos falsos con apariencia convincente, así que sus resultados se deben <b>revisar</b>. El Reglamento europeo de IA clasifica los sistemas según su riesgo y prohíbe algunos usos.</p>`,go:{tab:'ia',l:'Probar un detector en la Simulación 3',quiz:'ia'},k:'F.03'},
{id:'sesgos',g:3,t:'Sesgos del aprendizaje automático',html:()=>`
<p>Un modelo aprende de datos creados por personas. Si los datos son <b>incompletos o desequilibrados</b> (pocos ejemplos de un grupo) o reflejan <b>prejuicios</b> del pasado, el modelo los aprende y los repite a gran escala: es un <b>sesgo</b>. Por eso hay que medir los errores <b>por grupos</b>, no solo en total.</p>
${kf(FIG.matrizEj(),'Matriz de confusión del grupo B con umbral 0,5.')}
${eq('exactitud = (VP + VN) / total · precisión = VP / (VP + FP) · exhaustividad = VP / (VP + FN) · tasa de falsos positivos = FP / (FP + VN)')}
${kf(FIG.puntuacionesEj(),'Con pocos datos del grupo B, sus mensajes legítimos reciben puntuaciones más altas.')}
${ej('Un detector con sesgo','Con umbral 0,5: VP = 18, FP = 6, FN = 2 y VN = 14. Exactitud = 32 / 40 = <b>80 %</b>, precisión = 18 / 24 = <b>75 %</b>, exhaustividad = 18 / 20 = <b>90 %</b>. Pero marca como bulo el <b>10 %</b> de los mensajes legítimos del grupo A y el <b>50 %</b> de los del grupo B: una brecha de 40 puntos. Con datos equilibrados, los dos grupos quedan en el 10 %.')}
${warn('Subir el umbral reduce los falsos positivos, pero deja escapar más bulos: no corrige el sesgo, solo cambia qué error se comete. La solución está en los datos y en la supervisión humana.')}`,go:{tab:'ia',l:'Medir el sesgo en la Simulación 3',quiz:'ia'},k:'F.03'},
{id:'admin',g:4,t:'Gestiones administrativas en línea',html:()=>`
<p>Las administraciones ofrecen sus trámites en una <b>sede electrónica</b>: solicitar una beca, pedir cita, presentar un escrito en el <b>registro electrónico</b>, consultar notificaciones o descargar un <b>certificado oficial</b>. Para identificarse con seguridad se usa:</p>
${tbl(['Sistema','Qué es'],[['Certificado digital','archivo instalado en el dispositivo que identifica a la persona y permite firmar'],['DNI electrónico','el DNI con chip, con un lector o el móvil'],['Cl@ve','sistema de identificación con usuario y códigos de un solo uso'],['Firma electrónica','vincula un documento a quien lo firma y garantiza que no se ha modificado']])}
<p>Lo presentado en el registro electrónico tiene un <b>justificante</b> con fecha y hora. Los certificados descargados llevan un <b>código seguro de verificación</b> para comprobar que son auténticos.</p>
${warn('La <b>brecha digital</b> deja fuera a quien no tiene dispositivo, conexión o conocimientos. Las administraciones deben ofrecer ayuda y alternativas.')}
${tip('Entra siempre escribiendo tú la dirección oficial o desde la web del organismo: hay webs que imitan a la administración para cobrar por trámites gratuitos.')}`,go:{tab:'tramites',l:'Ir a la Simulación 4',quiz:'teoria'},k:'F.04'},
{id:'comercio',g:4,t:'Comercio electrónico: facturas, pagos y criptomonedas',html:()=>`
<p>Una <b>factura</b> recoge el número y la fecha, los datos de quien vende y de quien compra, la descripción de lo comprado, la <b>base imponible</b>, el <b>tipo y la cuota de IVA</b> y el total. En España el IVA general es del <b>21 %</b>, el reducido del <b>10 %</b> y el superreducido del <b>4 %</b>.</p>
${eq('base = Σ cantidad · precio · (1 − descuento) · cuota = base · tipo de IVA · total = base + cuota')}
${ej('Una compra en la papelería','4 cuadernos a 2,50 € y una mochila a 24,99 € (21 %), un libro a 12,50 € (4 %) y 2 zumos a 1,20 € (10 %). Bases: 34,99 €, 12,50 € y 2,40 €; cuotas: 7,35 €, 0,50 € y 0,24 €. Base imponible <b>49,89 €</b>, IVA <b>8,09 €</b>, total <b>57,98 €</b>.')}
<p><b>Pagos en línea</b>: tarjeta con confirmación en dos pasos, transferencia, pago desde el móvil o plataformas de pago. En las compras a distancia en la Unión Europea hay, en general, <b>14 días</b> para desistir. Compra en tiendas con datos de contacto claros, conexión segura y opiniones contrastadas.</p>
<p>Las <b>criptomonedas</b> son monedas digitales que se registran en una <b>cadena de bloques</b> (<i>blockchain</i>) compartida. No las emite ningún banco central, su valor cambia mucho (<b>volatilidad</b>) y, si se pierden las claves o se sufre una estafa, es muy difícil recuperarlas.</p>`,go:{tab:'tramites',l:'Revisar la factura de la Simulación 4',quiz:'tramites'},k:'F.05'},
{id:'carbono',g:5,t:'Huella de carbono digital',html:()=>`
<p>Lo digital no es inmaterial: los <b>centros de datos</b>, las <b>redes</b> y, sobre todo, la <b>fabricación de los dispositivos</b> consumen energía y materiales. La <b>huella de carbono</b> mide las emisiones de gases de efecto invernadero en kg de CO₂ equivalente.</p>
${eq('kg CO₂ al año = horas · 365 · kWh/h · g CO₂/kWh / 1000 + correos · 365 · g / 1000 + fabricación / vida útil')}
${kf(FIG.huellaEj(),'Ejemplo con valores orientativos.')}
${ej('Un año de hábitos digitales','2 h de vídeo al día con 0,08 kWh/h y 150 g CO₂/kWh: 2 · 365 · 0,08 · 150 / 1000 = <b>8,76 kg</b>; 20 correos al día a 4 g: <b>29,2 kg</b>; un móvil de 60 kg de fabricación usado 3 años: <b>20 kg</b> al año. Total: <b>57,96 kg CO₂</b>. Usarlo 5 años bajaría la fabricación a 12 kg al año.')}
<ul><li>Alarga la vida de los dispositivos y repara antes de comprar.</li><li>Baja la calidad del vídeo cuando no la necesites y descarga lo que vayas a ver muchas veces.</li><li>Borra archivos y correos que no necesitas de la nube.</li></ul>
<p class="muted">Los consumos y factores de emisión son orientativos y cambian con el dispositivo, la red y la forma de producir la electricidad.</p>`,go:{tab:'tramites',l:'Calcular tu huella en la Simulación 4',quiz:'tramites'},k:'F.06'},
{id:'resueltos',g:6,t:'Cuestiones resueltas',html:()=>`
${det('1 · Un bulo llega a 4 contactos por envío y lo comparte el 20 %. ¿Crece o se apaga?',`<div class="eqb">R = 4 · 0,2 = <b>0,8</b> &lt; 1: se apaga. En total lo verán como mucho 4 / (1 − 0,8) = <b>20</b> personas</div>`)}
${det('2 · ¿Se puede mezclar una obra CC BY-ND con otra CC BY?',`<div class="eqb"><b>No</b>: ND prohíbe las obras derivadas</div>`)}
${det('3 · ¿Qué licencia debe llevar la mezcla de una obra CC BY y otra CC BY-NC?',`<div class="eqb">Se suman las condiciones: <b>CC BY-NC</b> como mínimo</div>`)}
${det('4 · Un detector tiene VP = 30, FP = 10, FN = 5 y VN = 55. Calcula su precisión y su exhaustividad.',`<div class="eqb">precisión = 30 / 40 = <b>75 %</b> · exhaustividad = 30 / 35 = <b>85,71 %</b></div>`)}
${det('5 · Un libro cuesta 15 € sin IVA (4 %). ¿Cuánto se paga?',`<div class="eqb">15 · 1,04 = <b>15,60 €</b></div>`)}
${det('6 · ¿Cuántos kg de CO₂ al año suponen 3 h diarias de vídeo con 0,08 kWh/h y 150 g/kWh?',`<div class="eqb">3 · 365 · 0,08 · 150 / 1000 = <b>13,14 kg CO₂</b></div>`)}`},
{id:'banco',g:6,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:6,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Expresión','libertad con límites: honor, intimidad, propia imagen · netiqueta'],
['Bulos','urgencia, fuente anónima, sin fecha, solo en un sitio · R = k · p · (1 − v)'],
['Propiedad intelectual','derechos morales y de explotación · vida + 70 años · dominio público'],
['Creative Commons','BY, NC, ND, SA · mezcla = suma de condiciones · ND no se mezcla · SA exige su licencia'],
['Software','libre (4 libertades): copyleft (GPL) o permisivo (MIT, Apache) · propietario · freeware'],
['Datos y obsolescencia','consentimiento, permisos, cookies · reparar, alargar la vida útil'],
['IA','datos → entrenamiento → modelo → predicción · supervisado, no supervisado, refuerzo'],
['Métricas','exactitud, precisión = VP / (VP + FP), exhaustividad = VP / (VP + FN), FPR = FP / (FP + VN)'],
['Administración','sede electrónica, certificado digital, DNI electrónico, Cl@ve, registro, firma'],
['Comercio','base · (1 + IVA) · 21 %, 10 %, 4 % · 14 días de desistimiento · criptomonedas volátiles'],
['Huella','h · 365 · kWh/h · g/kWh / 1000 + fabricación / vida útil']])}`}
];
return {GRP,SABERES,SEC};
};
