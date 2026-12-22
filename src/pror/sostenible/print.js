/* ===== Impresión · contenido propio del laboratorio de robótica sostenible ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
ciclo:()=>`${FIGS('vida')}${eq('huella = Σ (cantidad · factor de emisión)')}<p>Se compara el mismo servicio durante los mismos años.</p>`,
elegir:()=>`${eq('huella de la pieza = masa necesaria · factor')}<p>Con varios criterios, matriz de decisión. Los pesos se eligen antes.</p>`,
erres:()=>`${FIGS('erres')}`,
residuos:()=>`<p>Baterías y aparatos electrónicos, al punto limpio. Una batería hinchada se aparta, sin cargarla ni pincharla.</p>`,
consumo:()=>`${FIGS('enEj')}${eq('panel = energía diaria/(horas de sol · 0,75)')}`,
automatismos:()=>`${FIGS('lazo')}<p>Medir antes de actuar y volver a medir después.</p>`,
aprovechar:()=>`${FIGS('coEj')}${eq('aprovechamiento = superficie útil/total · 100')}`,
celda:()=>`${eq('fabricadas = buenas/(1 − rechazo)')}<p>Apagar entre series, trayectorias suaves y robot del tamaño justo.</p>`,
rebote:()=>`<p>Cada unidad gasta menos, pero el total puede subir. Tres patas: ambiental, social y económica.</p>`,
objetivos:()=>`${tbl2(['Uso de la IA','ODS'],[['Tratar solo la mala hierba','2'],['Avisar de fugas de agua','6'],['Predecir el sol','7'],['Ajustar semáforos','11'],['Separar envases','12'],['Seguir especies','15']])}`,
predecir:()=>`${FIGS('ruEj')}<p>El sensor mira el presente; la predicción, el ritmo.</p>`,
coste:()=>`${FIGS('baEj')}${eq('días = entrenar/(ahorro − gasto diario)')}`,
fuentes:()=>`<p>¿Quién?, ¿cuándo?, ¿cómo lo sabe?, ¿qué gana?, ¿quién más lo confirma?</p>${FIGS('daEj')}`,
critica:()=>`<p>Ante un mensaje «verde»: ¿falta una fase?, ¿respecto a qué?, ¿dónde están los datos? Conclusión: «conviene si…».</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['Chasis de 0,6 kg, nuevo y reciclado','5,4 y 0,36 kg de CO₂'],['32 kg al fabricar y 1,4 al año: 4 u 8 años','9,4 o 5,4 kg al año'],['3 W en reposo todo el año','26,28 kWh'],['60 Wh al día, 5 h de sol','panel de 16 W'],['8 piezas de 230 × 150 en 800 × 450','76,7 %'],['450 buenas con un 10 % malas','500 piezas'],['240 kWh, ahorro neto de 4,8 al día','50 días'],['Un dato diez veces mayor','mejor la mediana']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Proyectos de Robótica · Bloque F</div><h1>Robótica sostenible</h1><p class="pr-sub">Robots que duran, gastan poco y merecen la pena.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.vida()}<div class="pr-strip"><div><b>Diseñar</b>para durar y reparar</div><div><b>Fabricar</b>con menos</div><div><b>Investigar</b>con fuentes fiables</div></div></div>
 <div class="pr-foot">Material didáctico original para Proyectos de Robótica, optativa de 4.º de ESO (Castilla-La Mancha). Factores de emisión orientativos y casos inventados.</div></div>`};
return {RES,cover,figCaps:{vida:'Ciclo de vida de un robot.',erres:'Las cinco erres, en orden.',enEj:'Gasto en marcha y en reposo, y lo que da el panel.',lazo:'Riego con medida y previsión.',coEj:'Piezas giradas para aprovechar la plancha.',ruEj:'Ruta de un día: solo los contenedores necesarios.',baEj:'Energía ahorrada, descontando el entrenamiento.',daEj:'Cuatro fuentes independientes coinciden.'},
 resIntro:'<h2>Ficha · Robótica sostenible</h2><p>Bloque F de Proyectos de Robótica, 4.º de ESO. Criterios 5.1 y 5.2.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Robótica sostenible · Proyectos de Robótica · Castilla-La Mancha',mapHead:'Saber'};
};
