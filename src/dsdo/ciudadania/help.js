/* ===== Ayuda didáctica · textos del laboratorio de ciudadanía digital ===== */
LAB.help=(function(){
const V={
 dfK:{n:'Contactos',s:'k',u:'personas',c:'p',t:'Personas que ven el mensaje cada vez que alguien lo comparte (un grupo, una historia, un reenvío).'},
 dfP:{n:'Probabilidad de compartir',s:'p',u:'%',c:'p',t:'De cada 100 contactos que lo ven, cuántos lo reenvían. Los bulos que dan miedo o indignan se comparten más.'},
 dfV:{n:'Verifican antes',s:'v',u:'%',c:'p',t:'Contactos que comprueban la información antes de compartirla y, al ver que es falsa, no la reenvían.'},
 dfN:{n:'Rondas',s:'n',u:'—',c:'t',t:'Número de veces que el mensaje salta de unas personas a otras.'},
 lcCom:{n:'Uso comercial',s:'NC',u:'—',c:'n',t:'Si no lo permites, la licencia incluye NC: nadie puede usar la obra para ganar dinero sin tu permiso.'},
 lcDer:{n:'Obras derivadas',s:'ND / SA',u:'—',c:'n',t:'ND prohíbe modificar la obra. SA permite modificarla si la obra nueva se comparte con la misma licencia.'},
 cbA:{n:'Licencia de la obra A',s:'—',u:'—',c:'n',t:'Licencia de la primera obra que quieres mezclar.'},cbB:{n:'Licencia de la obra B',s:'—',u:'—',c:'n',t:'Licencia de la segunda obra.'},
 iaU:{n:'Umbral',s:'u',u:'—',c:'p',t:'Puntuación a partir de la cual el detector marca un mensaje como bulo. Subirlo reduce los falsos positivos, pero deja pasar más bulos.'},
 iaD:{n:'Datos de entrenamiento',s:'—',u:'—',c:'n',t:'Con pocos ejemplos del grupo B, el modelo aprende peor ese grupo y se equivoca más con él. Con datos equilibrados, la brecha baja.'},
 fcD:{n:'Descuento',s:'d',u:'%',c:'p',t:'Descuento sobre el precio sin IVA de cada línea. El IVA se calcula después del descuento.'},
 hcH:{n:'Vídeo en streaming',s:'h',u:'h/día',c:'t',t:'Horas al día de vídeo por internet (series, plataformas, redes).'},hcC:{n:'Correos',s:'—',u:'al día',c:'p',t:'Correos electrónicos enviados y recibidos al día.'},
 hcK:{n:'Consumo del vídeo',s:'—',u:'kWh/h',c:'p',t:'Energía de los centros de datos, la red y el dispositivo por hora de vídeo. Orientativo: depende de la calidad y del dispositivo.'},
 hcF:{n:'Factor de emisión',s:'—',u:'g CO₂/kWh',c:'p',t:'Gramos de CO₂ por kWh de electricidad. Depende de cómo se genera la electricidad del país y del año (más renovables, menos emisiones).'},
 hcG:{n:'Por correo',s:'—',u:'g CO₂',c:'p',t:'Emisiones orientativas de un correo típico (más si lleva adjuntos grandes).'},
 hcM:{n:'Fabricación del móvil',s:'—',u:'kg CO₂',c:'p',t:'Emisiones de fabricar el dispositivo: suelen ser la mayor parte de su huella. Valor orientativo.'},
 hcV:{n:'Vida útil',s:'—',u:'años',c:'t',t:'Años que usas el dispositivo. Cuanto más dure, menos huella de fabricación por año.'},
 c1k:{n:'Contactos',s:'k',u:'—',c:'p',t:'Personas que lo ven por cada envío.'},c1p:{n:'Probabilidad',s:'p',u:'%',c:'p',t:'Porcentaje que lo comparte.'},c1n:{n:'Rondas',s:'n',u:'—',c:'t',t:'Rondas de reenvío.'},
 c2a:{n:'Obra A',s:'—',u:'—',c:'n',t:'Licencia de la primera obra.'},c2b:{n:'Obra B',s:'—',u:'—',c:'n',t:'Licencia de la segunda obra.'},
 c3tp:{n:'Verdaderos positivos',s:'VP',u:'—',c:'p',t:'Bulos detectados.'},c3fp:{n:'Falsos positivos',s:'FP',u:'—',c:'p',t:'Mensajes legítimos marcados como bulo.'},c3fn:{n:'Falsos negativos',s:'FN',u:'—',c:'p',t:'Bulos que se escapan.'},c3tn:{n:'Verdaderos negativos',s:'VN',u:'—',c:'p',t:'Mensajes legítimos bien clasificados.'},
 c4b:{n:'Base',s:'—',u:'€',c:'p',t:'Precio sin IVA.'},c4i:{n:'IVA',s:'—',u:'%',c:'p',t:'21 % general, 10 % reducido, 4 % superreducido.'},c4d:{n:'Descuento',s:'—',u:'%',c:'p',t:'Se aplica antes del IVA.'},
 c5h:{n:'Horas al día',s:'h',u:'h',c:'t',t:'Vídeo en streaming al día.'},c5k:{n:'kWh por hora',s:'—',u:'kWh/h',c:'p',t:'Consumo orientativo.'},c5f:{n:'Factor de emisión',s:'—',u:'g CO₂/kWh',c:'p',t:'Emisiones de la electricidad.'},
 c6p:{n:'Precio',s:'—',u:'€',c:'p',t:'Lo que cuesta el dispositivo.'},c6m:{n:'Fabricación',s:'—',u:'kg CO₂',c:'p',t:'Huella de fabricarlo.'},c6v:{n:'Años de uso',s:'—',u:'años',c:'t',t:'Vida útil.'}};
for(let i=0;i<4;i++){V['fcQ'+i]={n:'Cantidad',s:'—',u:'unidades',c:'p',t:'Unidades compradas de este producto.'};V['fcI'+i]={n:'Tipo de IVA',s:'—',u:'%',c:'n',t:'21 % general, 10 % reducido (alimentación, por ejemplo) y 4 % superreducido (libros, por ejemplo).'}}
const KPI={};
const THEO={bulos:'bulos',licencias:'propiedad',ia:'sesgos',tramites:'comercio',calculos:'formulario'};
const H={
bulos:{icon:'📰',title:'Simulación 1 · Noticias falsas y difusión',intro:`<p>Clasifica titulares inventados (bulo, noticia, opinión o sátira) y estudia cómo crece un bulo según los contactos, la probabilidad de compartirlo y cuánta gente lo verifica antes.</p>`,vars:['dfK','dfP','dfV','dfN'],tech:`<div class="eqb">R = k · p · (1 − v) · personas que lo ven en la ronda i = k · R<sup>i−1</sup> · total tras n rondas = k · (1 + R + … + R<sup>n−1</sup>) · si R &lt; 1, el total no pasa de k / (1 − R)</div>`},
licencias:{icon:'©️',title:'Simulación 2 · Licencias y propiedad intelectual',intro:`<p>Construye una licencia Creative Commons respondiendo a dos preguntas y comprueba qué pasa al mezclar dos obras con licencias distintas.</p>`,vars:['lcCom','lcDer','cbA','cbB'],tech:`<div class="eqb">BY atribución · NC no comercial · ND sin derivadas · SA compartir igual · la obra mezclada suma las condiciones de las dos · ND impide mezclar · SA exige que el resultado tenga exactamente esa licencia</div>`},
ia:{icon:'🤖',title:'Simulación 3 · Inteligencia artificial y sesgos',intro:`<p>Mueve el umbral de un detector automático de bulos y compara sus errores con mensajes en castellano (grupo A) y en otras lenguas (grupo B). Cambia los datos de entrenamiento para ver cómo se reduce el sesgo.</p>`,vars:['iaU','iaD'],tech:`<div class="eqb">exactitud = (VP + VN) / total · precisión = VP / (VP + FP) · exhaustividad = VP / (VP + FN) · tasa de falsos positivos = FP / (FP + VN) · brecha = FPR<sub>B</sub> − FPR<sub>A</sub></div>`},
tramites:{icon:'🧾',title:'Simulación 4 · Trámites, comercio y huella',intro:`<p>Cambia las cantidades, el tipo de IVA y el descuento de una factura inventada, y calcula la huella de carbono anual de tus hábitos digitales con valores orientativos.</p>`,vars:['fcQ0','fcI0','fcD','hcH','hcC','hcK','hcF','hcM','hcV'],tech:`<div class="eqb">base = Σ cantidad · precio · (1 − d) · cuota = base de cada tipo · tipo de IVA · total = base + cuota · huella = h · 365 · kWh/h · g/kWh / 1000 + correos · 365 · g / 1000 + fabricación / vida útil</div>`},
calculos:{icon:'🧮',title:'Calculadora',intro:`<p>Seis cálculos: difusión de un bulo, combinación de licencias, métricas de un clasificador, factura con IVA, huella del streaming y coste anual de un dispositivo.</p>`,vars:['c1k','c1p','c1n','c2a','c3tp','c3fp','c4b','c4i','c4d','c5h','c5f','c6p','c6v'],tech:`<div class="eqb">R = k · p · precisión = VP / (VP + FP) · total = base · (1 − d) · (1 + IVA) · kg CO₂ = h · 365 · kWh/h · g/kWh / 1000</div>`},
teoria:{icon:'📖',title:'Recorrido teórico F',intro:`<p>Teoría del bloque F de Desarrollo Digital: libertad de expresión y etiqueta, noticias falsas, propiedad intelectual y licencias, software libre, cesión de datos y obsolescencia programada, inteligencia artificial y sesgos, trámites y comercio electrónico, y huella de carbono digital.</p>`,vars:[],tech:''},
retos:{icon:'🏆',title:'Retos y test',intro:`<p>Tests de al menos 10 preguntas y retos con datos aleatorios por simulación, y una prueba general que mezcla todo.</p>`,vars:[],tech:''}};
return {V,KPI,THEO,H};
})();
