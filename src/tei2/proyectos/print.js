/* ===== Impresión · contenido propio del laboratorio de proyectos de investigación y desarrollo ===== */
LAB.print=function(h){
const {eq,tip,warn,ev,tbl2,FIGS}=h;
const RES={
equipo:()=>`${tbl2(['Estrategia','Idea'],[['Metas y roles claros','Qué se quiere y quién hace qué'],['Comunicación abierta','Compartir, escuchar, avisar de problemas'],['Resolución de conflictos','Pronto, con hechos, buscando lo mejor para el proyecto'],['Reconocimiento de logros','Celebrar y agradecer']])}<p>El error es parte del aprendizaje; las emociones se nombran y se hablan.</p>`,
tecnicas:()=>`${tbl2(['Técnica','Para qué'],[['Tormenta de ideas','Muchas ideas sin críticas'],['Ishikawa','Causas de un problema (6 M)'],['Mapa de empatía','Entender al usuario'],['OKR','Objetivo + resultados clave medibles'],['Kanban','Visualizar y limitar el trabajo'],['Retrospectiva','Qué fue bien, qué mejorar, qué cambiar']])}${eq('progreso KR = (actual − inicio)/(meta − inicio)')}`,
agil:()=>`${FIGS('cascadaAgil')}<p>Ciclos cortos con entregas que funcionan y retroalimentación. Principios: colaboración, retroalimentación continua, adaptabilidad, autoorganización y mejora continua.</p>`,
kanban:()=>`${FIGS('tablero')}${eq('plazo medio = WIP / rendimiento')}`,
scrum:()=>`<p>Roles: propietario del producto, Scrum Master, desarrolladores. Eventos: sprint, planificación, reunión diaria, revisión, retrospectiva. Artefactos: pila del producto, pila del sprint, incremento.</p>${eq('sprints = ⌈puntos / velocidad⌉')}`,
planificacion:()=>`${eq('ES = máx EF pred. · EF = ES + d · LF = mín LS suc. · LS = LF − d · H = LS − ES')}<p>Camino crítico: holgura cero; fija la duración.</p>`,
pert:()=>`${eq('tₑ = (o + 4m + p)/6 · σ = (p − o)/6')}`,
documentos:()=>`${FIGS('documentos')}<p>Memoria, planos, pliego de condiciones, presupuesto y anexos.</p>`,
presupuesto:()=>`${eq('PEM = Σ u·p · PEC = PEM·(1 + GG + BI) · total = PEC·(1 + IVA)')}`,
difusion:()=>`<p>Citar evita el plagio. UNE-ISO 690: APELLIDOS, Nombre. <i>Título</i>. Lugar: Editorial, año. APA: Apellidos, I. (año). <i>Título</i>. Editorial. Licencias Creative Commons: BY, NC, ND, SA.</p>`,
metodo:()=>`<p>Define, enumera los elementos y pon un ejemplo de un proyecto concreto.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['Estrategias de equipo','Metas y roles, comunicación, conflictos, logros'],['Ishikawa','Problema en la cabeza, causas por categorías'],['Ágil','Ciclos cortos + cinco principios'],['OKR','(82 − 40)/(100 − 40) = 0,7']])}`,
banco:()=>`<p>Tres problemas por simulación, con apartados puntuados (2,5 p). Resultados para comprobar; el desarrollo completo está en la versión extendida.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología e Ingeniería II · A · Proyectos de investigación y desarrollo</div><h1>Proyectos de investigación y desarrollo</h1><p class="pr-sub">Trabajo en equipo, metodologías ágiles, planificación y documentación técnica, adaptado a la PAU de Castilla-La Mancha.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.cascadaAgil()}<div class="pr-strip"><div><b>Equipo</b>metas y roles · comunicación<br>conflictos · logros<br>Ishikawa · OKR · empatía</div><div><b>Ágil</b>Kanban · Scrum<br>colaboración · retroalimentación<br>adaptabilidad · mejora</div><div><b>Proyecto</b>Gantt · camino crítico<br>memoria · planos · pliego<br>presupuesto · referencias</div></div></div>
 <div class="pr-foot">${ext?'Antes de entregar: ¿has definido cada técnica? ¿has puesto un ejemplo? ¿has nombrado todos los elementos que pide el enunciado?<br>':''}Material didáctico original del Laboratorio de Proyectos de Investigación y Desarrollo. Los criterios de la PAU proceden del documento informativo de la UCLM: compruébalos con la convocatoria vigente.</div></div>`};
return {RES,cover,figCaps:{cascadaAgil:'Gestión tradicional y ágil.',tablero:'Tablero Kanban.',scrumCiclo:'Ciclo de Scrum.',documentos:'Documentos de un proyecto técnico.'},
 resIntro:'<h2>Ficha de la PAU · Proyectos de investigación y desarrollo</h2><p>Bloque A, peso 5/100 junto a los bloques E y G. Solo teoría: estrategias y técnicas de trabajo en equipo y método ágil. Criterios 1.1, 1.2 y 1.3.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Laboratorio de Proyectos de Investigación y Desarrollo · Tecnología e Ingeniería II · Castilla-La Mancha',mapHead:'Saber básico'};
};
