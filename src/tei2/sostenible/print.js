/* ===== Impresión · contenido propio del laboratorio de tecnología sostenible ===== */
LAB.print=function(h){
const {eq,tip,warn,ev,tbl2,FIGS}=h;
const RES={
impacto:()=>`${FIGS('tres')}<p>Impacto: cambio favorable o desfavorable que una acción produce en el medio o en la sociedad. Ambientales (aire, agua, suelo, biodiversidad, clima, ruido, paisaje, residuos) y sociales (empleo, salud, igualdad, accesibilidad). Positivo o negativo, directo o indirecto, temporal o permanente, reversible o irreversible, simple, acumulativo o sinérgico.</p>`,
acv:()=>`${FIGS('acv')}<p>Unidad funcional para comparar. Ecodiseño. Economía circular: reducir, reutilizar, reparar, reciclar. Eficiencia energética.</p>`,
huella:()=>`${eq('huella = Σ actividad × factor (kg CO₂e) · usos para compensar = fija / (desechable − reutilizable por uso)')}`,
eia:()=>`${FIGS('fasesEIA')}<p>Proyectos. Estudio de impacto ambiental (alternativas, inventario, impactos, medidas, vigilancia, síntesis). Ordinaria → declaración de impacto ambiental; simplificada → informe de impacto ambiental. Medidas preventivas, correctoras y compensatorias.</p>`,
eae:()=>`${FIGS('eiaEae')}`,
matriz:()=>`${eq('celda = M·I · I = ±(3IN + 2EX + MO + PE + RV + SI + AC + EF + PR + MC)')}<p>&lt; 25 compatible · 25-50 moderado · 50-75 severo · &gt; 75 crítico.</p>`,
ods:()=>`<p>Agenda 2030: 17 ODS. Contribución justificada con indicadores; cuidado con el lavado verde.</p>`,
informe:()=>`<p>Descripción, alternativas, impactos, valoración, medidas, ODS, seguimiento y conclusión.</p>`,
metodo:()=>`<p>Define, clasifica y pon ejemplos; en las comparaciones, objeto, momento, alcance y documentos.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['EIA y EAE','Proyectos frente a planes; declaraciones e informes'],['Impactos de un parque eólico','CO₂ evitado (+), aves (−), empleo (+), paisaje (−)'],['Medidas','Preventiva, correctora y compensatoria']])}`,
banco:()=>`<p>Tres problemas por simulación, con apartados puntuados (2,5 p). Resultados para comprobar; el desarrollo completo está en la versión extendida.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología e Ingeniería II · G · Tecnología sostenible</div><h1>Tecnología sostenible</h1><p class="pr-sub">Impacto social y ambiental, evaluación ambiental, huella de carbono y Objetivos de Desarrollo Sostenible, adaptado a la PAU de Castilla-La Mancha.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.acv()}<div class="pr-strip"><div><b>Impacto</b>ambiental · social<br>positivo · negativo<br>reversible · irreversible</div><div><b>Evaluación</b>EIA: proyectos<br>EAE: planes y programas<br>medidas · vigilancia</div><div><b>Medir</b>huella de carbono<br>matriz de impactos<br>importancia · ODS</div></div></div>
 <div class="pr-foot">${ext?'Antes de entregar: ¿has diferenciado proyecto y plan? ¿has dado ejemplos positivos y negativos? ¿has propuesto medidas?<br>':''}Material didáctico original del Laboratorio de Tecnología Sostenible. Los criterios de la PAU proceden del documento informativo de la UCLM: compruébalos con la convocatoria vigente.</div></div>`};
return {RES,cover,figCaps:{tres:'Dimensiones de la sostenibilidad.',acv:'Ciclo de vida de un producto.',fasesEIA:'Fases de la evaluación de impacto ambiental.',eiaEae:'EAE y EIA.'},
 resIntro:'<h2>Ficha de la PAU · Tecnología sostenible</h2><p>Bloque G, peso 5/100 junto a los bloques A y E. Solo teoría: impacto social y ambiental, EIA y EAE. Criterios 2.2 y 6.1.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Laboratorio de Tecnología Sostenible · Tecnología e Ingeniería II · Castilla-La Mancha',mapHead:'Saber básico'};
};
