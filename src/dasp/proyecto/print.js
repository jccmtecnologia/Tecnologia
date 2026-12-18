/* ===== Impresión · contenido propio del laboratorio de transformación digital ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
proyecto:()=>`${FIGS('camino')}<p>Se empieza por un objetivo y se termina cuando se usa y se mide la mejora.</p>`,
objetivos:()=>`<p>Específico, medible, alcanzable, relevante y con plazo. Cada objetivo, con su indicador y su valor inicial.</p>`,
areas:()=>`${FIGS('capas')}`,
diagnostico:()=>`${eq('prioridad = importancia · (nivel deseado − nivel actual)/4')}<p>Niveles: 0 papel, 1 archivos sueltos, 2 programa propio, 3 conectada, 4 con análisis.</p>`,
tecnologias:()=>`<p>Objetivo → proceso → tecnología. Ventas: CRM; almacén: ERP y códigos; oficina técnica: CAD/CAM; fabricación: sensores y MES; calidad: visión; mantenimiento: GMAO; dirección: cuadro de mando.</p>`,
encaje:()=>`${FIGS('redEj')}${eq('horas al mes = documentos · minutos/60')}`,
integracion:()=>`${eq('una a una = n · precio · plataforma = fijo + áreas · precio')}<p>Antes de conectar, limpiar los datos maestros.</p>`,
futuro:()=>`${eq('valor · (1 + crecimiento)^años')}<p>Diseñar para el futuro y comprar para hoy.</p>`,
plan:()=>`${FIGS('ganEj')}${eq('margen 0 → tarea crítica · PERT = (o + 4m + p)/6')}`,
brechas:()=>`${FIGS('matEj')}<p>Riesgo = probabilidad · impacto. Reducir, evitar, traspasar o aceptar.</p>`,
datos:()=>`<p>Para cada dato: para qué, dónde, cuánto tiempo y quién lo usa. Recoger, limpiar, analizar, decidir y comprobar.</p>`,
personas:()=>`${eq('formación = Σ(nivel pedido − actual) · horas por nivel')}<p>¿Sabe? ¿Tiene tiempo? ¿Le hemos preguntado?</p>`,
memoria:()=>`<p>Objetivos, situación inicial, áreas y tecnologías, encaje, plan y presupuesto, seguridad y datos, personas y resultados. Cada cambio, unido a un objetivo.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['Importancia 60 %, del nivel 1 al 3','prioridad 30'],['300 documentos de 5 min al mes','6600 €/año'],['A (4) → B (6); C (3); D tras B y C','D empieza en la semana 10'],['PERT con 6, 9 y 18','10 semanas'],['Riesgo 3 · 5 con impacto −3','de 15 a 6']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Digitalización aplicada a los sectores productivos · RA6</div><h1>Proyecto de transformación digital</h1><p class="pr-sub">De los objetivos de la empresa a la memoria del proyecto.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.camino()}<div class="pr-strip"><div><b>Objetivo</b>qué, cuánto y cuándo</div><div><b>Encaje</b>escribir una vez</div><div><b>Plan</b>margen 0 = crítica</div></div></div>
 <div class="pr-foot">Material didáctico original para el módulo 1665, 1.º CFGS Mecatrónica Industrial (Castilla-La Mancha). Empresa, personas y datos ficticios. Catálogo curricular en borrador (v0.1.0).</div></div>`};
return {RES,cover,figCaps:{camino:'Fases del proyecto.',capas:'Capas que deben encajar.',redEj:'Documentos entre áreas.',ganEj:'Calendario y camino crítico.',matEj:'Matriz de riesgos inicial.'},
 resIntro:'<h2>Ficha · Proyecto de transformación digital</h2><p>RA6 del módulo 1665, criterios 6.a a 6.k.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Proyecto de transformación digital · Módulo 1665 · Castilla-La Mancha',mapHead:'Criterio'};
};
