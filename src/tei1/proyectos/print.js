/* ===== Impresión · contenido propio del laboratorio de proyectos ===== */
LAB.print=function(h){
const {eq,tip,warn,ev,tbl2,FIGS}=h;
const RES={
gestion:()=>`${FIGS('ganttEj')}${eq('ES = máx(EF precedentes) · EF = ES + d · LS = LF − d · holgura = LS − ES')}<p>Fases del proyecto: identificación, diseño, planificación, construcción, evaluación y difusión.</p>`,
agil:()=>`${eq('velocidad = media de puntos por sprint · sprints = ⌈pendientes/velocidad⌉')}<p>Pila del producto, historias de usuario, sprints, revisión y retrospectiva. Roles, escucha activa y decisiones razonadas.</p>`,
ideacion:()=>`${FIGS('dt')}${eq('nota = Σ peso·puntuación / Σ pesos')}<p>Fuentes fiables, análisis de objetos y referencias.</p>`,
emprendimiento:()=>`${FIGS('pmEj')}${eq('Q* = CF/(p − cv) · beneficio = Q·(p − cv) − CF · margen de seguridad = (Q − Q*)/Q')}`,
ciclo:()=>`${FIGS('cicloEj')}${eq('N(t) = M/(1 + e<sup>−k(t − t₀)</sup>)')}${FIGS('pdca')}`,
logistica:()=>`${eq('Q* = √(2·D·S/H) · coste = (D/Q)·S + (Q/2 + SS)·H · punto de pedido = D/365·plazo + SS')}<p>Compras, almacén, transporte y distribución; justo a tiempo.</p>`,
normalizacion:()=>`${FIGS('ajEj')}${eq('J<sub>máx</sub> = ES − ei · J<sub>mín</sub> = EI − es · escala = dibujo/real')}${FIGS('formatos')}`,
grafica:()=>`${FIGS('bloques')}${eq('Δx = r·cos α · Δy = r·sen α · área = ½·|Σ(xᵢyᵢ₊₁ − xᵢ₊₁yᵢ)|')}<p>Boceto, croquis, plano, esquema y diagrama funcional. CAD, CAE y CAM.</p>`,
comunicacion:()=>`${eq('píxeles = cm/2,54·ppp · bytes = píxeles·bits/8 · colores = 2<sup>bits</sup>')}<p>Memoria técnica, herramientas digitales y presentación del proyecto.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['Gantt de cuatro tareas','10 días; holgura de C = 2'],['Velocidad 18, 24 y 21','8 sprints, 16 semanas'],['Punto muerto 4000/(25 − 9)','250 unidades'],['Lote económico','632,46 piezas'],['H7/g6 de 25 mm','juego de 7 a 41 µm'],['Foto de 10 × 15 cm a 300 ppp','6,28 MB']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología e Ingeniería I · A · Proyectos de investigación y desarrollo</div><h1>Proyectos de investigación y desarrollo</h1><p class="pr-sub">Planificación, ideación y viabilidad, producto y mercado, normalización, expresión gráfica y herramientas digitales.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.dt()}<div class="pr-strip"><div><b>Gantt</b>holgura = LS − ES</div><div><b>Viabilidad</b>Q* = CF/(p − cv)</div><div><b>Ajuste</b>J<sub>máx</sub> = ES − ei</div></div></div>
 <div class="pr-foot">Material didáctico original del laboratorio de proyectos de Tecnología e Ingeniería I (Castilla-La Mancha). Los modelos son simplificados y los costes, los precios y las demandas, orientativos. Catálogo curricular publicado (v0.2.0).</div></div>`};
return {RES,cover,figCaps:{ganttEj:'Diagrama de Gantt del proyecto de la Simulación 1.',dt:'Fases del Design Thinking.',pmEj:'Punto muerto: CF = 6000 €, cv = 12 €, p = 30 €.',cicloEj:'Ciclo de vida comercial.',pdca:'Ciclo PDCA de mejora continua.',ajEj:'Ajuste H7/g6 de 25 mm.',formatos:'Formatos de la serie A.',bloques:'Diagrama funcional de un cargador solar.'},
 resIntro:'<h2>Ficha · Proyectos de investigación y desarrollo</h2><p>Bloque A de Tecnología e Ingeniería I, criterios 1.1 a 1.5, 3.1 y 3.2.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Proyectos de investigación y desarrollo · Tecnología e Ingeniería I · Castilla-La Mancha',mapHead:'Saber básico'};
};
