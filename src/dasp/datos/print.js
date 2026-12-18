/* ===== Impresión · contenido propio del laboratorio de datos y su protección ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
dato:()=>`${FIGS('escalera')}<p>Calidad: exactitud, completitud, unicidad, validez, actualidad y coherencia.</p>`,
ciclo:()=>`${FIGS('ciclo')}`,
bigdata:()=>`<p>Volumen, velocidad, variedad, veracidad y valor. Datos estructurados, semiestructurados y no estructurados. Se procesan en paralelo.</p>`,
relacion:()=>`${FIGS('conjuntos')}`,
ciencia:()=>`${FIGS('nubeEj')}<p>Pregunta, datos, limpieza, exploración, modelo, evaluación y puesta en marcha.</p>${eq('exceso = real − (a + b · piezas)')}`,
objetivos:()=>`<p>Describir, diagnosticar, predecir y recomendar.</p>`,
nube:()=>`${eq('coste = GB · copias · precio + GB leídos · precio de lectura')}<p>Clasificar, elegir nivel, cifrar, dar permisos, copiar y programar el borrado. Regla 3-2-1 con una copia desconectada y 0 errores.</p>`,
cloud:()=>`<p>Almacenar sin prever, procesar en paralelo y compartir con permisos. La empresa sigue siendo responsable.</p>`,
amenazas:()=>`<p>Confidencialidad, integridad y disponibilidad. Secuestro de datos, correo fraudulento, robo, error y avería.</p>${eq('pérdida anual = pérdida por incidente · veces al año')}`,
proteger:()=>`${FIGS('ambitos')}<p>Incidente: avisar, aislar según el plan, conservar, recuperar y notificar.</p>`,
norma:()=>`<p>RGPD, LOPDGDD, NIS2, Reglamento de Datos y Reglamento de IA (consulta: diciembre de 2026). Brecha con riesgo para las personas: notificar como máximo en 72 horas.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['50 sensores · 16 B · 10/s','0,6912 GB al día'],['6 TB a 200 MB/s','8,33 h; 9 equipos para 1 h'],['800 piezas y 790 kWh','exceso de 90 kWh'],['3000 GB, 20 % anual, 4 años','6220,8 GB'],['Copias frente a secuestro','ahorro de 6600 €/año']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Digitalización aplicada a los sectores productivos · RA5</div><h1>Datos y su protección</h1><p class="pr-sub">Ciclo de vida, big data, ciencia de datos, nube, ciberseguridad y regulación.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.ciclo()}<div class="pr-strip"><div><b>Información</b>dato + contexto</div><div><b>Copias</b>3-2-1-1-0</div><div><b>Riesgo</b>pérdida · frecuencia</div></div></div>
 <div class="pr-foot">Material didáctico original para el módulo 1665, 1.º CFGS Mecatrónica Industrial (Castilla-La Mancha). Empresas y datos ficticios. No es asesoramiento jurídico. Catálogo curricular en borrador (v0.1.0).</div></div>`};
return {RES,cover,figCaps:{escalera:'Del dato a la decisión.',ciclo:'Ciclo de vida del dato.',conjuntos:'IA, aprendizaje automático y profundo, y big data.',nubeEj:'Consumo frente a producción.',ambitos:'Ámbitos de la ciberseguridad.'},
 resIntro:'<h2>Ficha · Datos y su protección</h2><p>RA5 del módulo 1665, criterios 5.a a 5.i.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Datos y su protección · Módulo 1665 · Castilla-La Mancha',mapHead:'Criterio'};
};
