/* ===== Impresión · contenido propio del laboratorio de proyecto de robótica ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
necesidad:()=>`${eq('¿Cómo podríamos… para que… sin…?')}<p>Un buen problema dice qué pasa, a quién y cuándo, sin traer la solución.</p>`,
generar:()=>`${FIGS('abanico')}<p>SCAMPER: sustituir, combinar, adaptar, modificar, proponer otro uso, eliminar y reordenar.</p>`,
decidir:()=>`<p>Cuatro filtros: necesaria, posible, sostenible y segura. Se empieza por la versión más pequeña que ya sirve.</p>`,
sistema:()=>`${FIGS('ideaEj')}${FIGS('dosLim')}`,
colaborar:()=>`<p>Se colabora al idear y al unir; se coopera al construir. Horas parecidas, algo que se domina y algo que se aprende.</p>`,
convivir:()=>`<p>Escuchar, repetir, preguntar y opinar. Se critican las ideas, no las personas.</p>`,
planificar:()=>`${FIGS('plEj')}${eq('margen = entrega − final del plan')}`,
servir:()=>`<p>Pedir permiso, contar con quien lo va a usar, accesibilidad, sin grabar a nadie y con alguien que lo mantenga.</p>`,
motivar:()=>`<p>Un problema que importe, decidir en grupo, metas pequeñas y la palabra «todavía».</p>`,
atasco:()=>`<p>Dividir, explicar en voz alta, volver a la última versión buena, descansar o pedir ayuda. Un solo cambio cada vez.</p>`,
digital:()=>`<p>Versiones con fecha y una nota. Los asistentes de IA, para entender y siempre comprobando.</p>`,
simular:()=>`${FIGS('auEj')}<p>Un modelo simplifica: después hay que medir de verdad.</p>`,
probar:()=>`${tbl2(['Dónde buscar fallos','Ejemplo'],[['En los límites','justo 1000 ppm'],['En los extremos','cero, el máximo o el sensor suelto'],['Dos cosas a la vez','botón y aire limpio'],['Cuando debe recordar','entre los dos límites']])}${eq('fiabilidad total = producto de las de cada parte')}`,
contar:()=>`<p>Problema, solución, pruebas, sostenibilidad, equipo y próxima mejora. Para opinar: algo que funciona, algo que no se entiende y una propuesta.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['4, 5, 4 y 2 opciones','160 mezclas'],['24 h, 4 personas, 0,75 h por sesión','8 sesiones; 10 con margen'],['Plan de 14, retraso de 3 y entrega en la 18','1 sesión de margen'],['30 personas en 180 m³','50 ppm por minuto'],['3 partes al 90 %','72,9 %'],['«Mayor que» en lugar de «mayor o igual»','probar justo con 1000']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Proyectos de Robótica · Bloque A</div><h1>Proyecto de robótica</h1><p class="pr-sub">De un problema del centro a un sistema que funciona.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.ciclo()}<div class="pr-strip"><div><b>Idear</b>problema, ideas y elección</div><div><b>Hacer</b>equipo, plan y prototipo</div><div><b>Contar</b>pruebas, memoria y mejora</div></div></div>
 <div class="pr-foot">Material didáctico original para Proyectos de Robótica, optativa de 4.º de ESO (Castilla-La Mancha). Personas, tareas y datos inventados.</div></div>`};
return {RES,cover,figCaps:{abanico:'Primero se abren ideas y después se elige.',ideaEj:'Medir, decidir y actuar.',dosLim:'Dos límites: uno para encender y otro para apagar.',plEj:'Calendario del proyecto con tres personas.',auEj:'CO₂ de un aula con ventana automática.'},
 resIntro:'<h2>Ficha · Proyecto de robótica</h2><p>Bloque A de Proyectos de Robótica, 4.º de ESO. Criterios 1.1 y 1.2.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Proyecto de robótica · Proyectos de Robótica · Castilla-La Mancha',mapHead:'Saber'};
};
