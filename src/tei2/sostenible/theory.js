/* ===== Recorrido teórico G · Tecnología sostenible · contenido ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const nf=KIT.nf,kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const GRP=['Punto de partida','Impacto social y ambiental','Ciclo de vida y huella','Evaluación ambiental','Sostenibilidad y ODS','Práctica y consulta'];
const SABERES=[
 ['Impacto social y ambiental de la tecnología: tipos de impactos','impacto','informe','teoria','t'],
 ['Ciclo de vida de un producto, ecodiseño y economía circular','acv','huella','huella','t'],
 ['Huella de carbono y eficiencia energética de materiales y procesos','huella','huella','huella','p'],
 ['Evaluación de impacto ambiental (EIA) de proyectos','eia','informe','informe','t'],
 ['Evaluación ambiental estratégica (EAE) de planes y programas','eae','informe','informe','t'],
 ['Identificación y valoración de impactos: matrices e importancia','matriz','matriz','matriz','p'],
 ['Objetivos de Desarrollo Sostenible: valoración crítica de la contribución de un proyecto','ods','informe','informe','t'],
 ['Informes de evaluación: estructura de un informe ecosocial','informe','informe','informe','t'],
 ['Las cuestiones del bloque G en la PAU','metodo','calculos','evau','p']];
const H1=SO.huella(SO.PROD.taza,.15),H0=SO.huella(SO.PROD.vasopapel,.15),N1=SO.amortiza(SO.PROD.taza,SO.PROD.vasopapel,.15);
const SEC=[
/* ---------- 0 ---------- */
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre el bloque G (<b>Tecnología sostenible</b>) de <b>Tecnología e Ingeniería II</b> en Castilla-La Mancha: el impacto social y ambiental de la tecnología, los informes de evaluación y la valoración crítica de la contribución de los proyectos a los Objetivos de Desarrollo Sostenible. Se relaciona con los criterios de evaluación <b>2.2</b> (valorar el impacto ambiental de materiales y procesos con informes sencillos) y <b>6.1</b> (analizar la responsabilidad social y la contribución a la sostenibilidad de la tecnología, incluida la eficiencia energética de materiales y procesos).</p>
<div class="evaubox evau2627"><b>📌 PAU 2026-27</b> (documento informativo de la UCLM para el curso 2026-27; más abajo, cómo era en 2025-26)
<ul>
<li><b>Bloque 8 · Proyectos, sistemas informáticos emergentes y tecnología sostenible (A.1, E.1 y G.1):</b> peso orientativo de <b>5 sobre 100</b>.</li>
<li><b>Solo teoría:</b> qué es el impacto social y ambiental, y la evaluación de impacto ambiental (EIA) y la evaluación ambiental estratégica (EAE).</li>
<li><b>En el simulacro:</b> este bloque no entra en el sorteo de la convocatoria 2026-27; se practica en este laboratorio.</li>
</ul></div>
<div class="evaubox"><b>📌 Cómo se evalúa en la PAU de Castilla-La Mancha</b> (según el documento informativo de la UCLM)
<ul>
<li><b>Peso:</b> los bloques A, E y G van juntos en el último bloque de la tabla de pesos, con <b>5 sobre 100</b> entre los tres.</li>
<li><b>Solo teoría:</b> no hay orientaciones para ejercicios prácticos de este bloque.</li>
<li><b>Contenidos:</b> impacto social y ambiental; <b>evaluación de impacto ambiental</b> (EIA) y <b>evaluación ambiental estratégica</b> (EAE).</li>
<li><b>Ampliación en este laboratorio:</b> huella de carbono, ciclo de vida, matriz de impactos, importancia de un impacto y ODS. Ayudan a entender y aplicar la teoría y enlazan con la valoración ambiental de los materiales (bloque B).</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Qué es un impacto y de qué tipos hay.</li><li>Ciclo de vida y huella de carbono (simulación 1).</li><li>EIA y EAE, e informe ecosocial (simulación 2).</li><li>Matriz de impactos e importancia (simulación 3).</li><li>Cuestiones resueltas, banco de problemas y simulacro.</li></ol>
<h4>Mapa de saberes</h4><!--MAPA-->`,go:{tab:'huella',l:'Empezar por la Simulación 1',quiz:'teoria'}},
/* ---------- 1 ---------- */
{id:'impacto',g:1,t:'Impacto social y ambiental de la tecnología',html:()=>`
<p>Un <b>impacto</b> es cualquier cambio, favorable o desfavorable, que una acción humana (un proyecto, un producto, una actividad) produce en el medio ambiente o en la sociedad. Se mide comparando la situación con el proyecto y sin él.</p>
${kf(FIG.tres(),'Las tres dimensiones de la sostenibilidad.')}
${tbl(['Tipo','Ejemplos'],[['<b>Ambiental</b>','Emisiones al aire y cambio climático, vertidos al agua, contaminación y ocupación del suelo, pérdida de biodiversidad, ruido, impacto sobre el paisaje, residuos, consumo de recursos'],['<b>Social</b>','Empleo, salud y seguridad, calidad de vida, igualdad y accesibilidad, brecha digital, desplazamiento de población, patrimonio cultural, condiciones laborales en la cadena de suministro'],['<b>Económico</b>','Coste, ahorro, actividad económica local, dependencia exterior']])}
<h4>Cómo se clasifican</h4>
${tbl(['Según…','Tipos'],[['Su efecto','Positivo (beneficioso) o negativo (perjudicial)'],['Su relación con la acción','Directo o indirecto'],['Su duración','Temporal o permanente'],['Su recuperación','Reversible o irreversible; recuperable o irrecuperable'],['Su extensión','Puntual, local, regional o global'],['Su combinación con otros','Simple, acumulativo o sinérgico (dos efectos juntos suman más que por separado)']])}
<p>La <b>responsabilidad social</b> de quien diseña tecnología consiste en anticipar estos efectos, elegir las alternativas con menos impacto, informar con transparencia y corregir lo que salga mal.</p>
${ev('Si te preguntan por los impactos de una tecnología, da ejemplos de los dos tipos (ambientales y sociales), positivos y negativos, y propón una medida para el negativo más importante.')}`,go:{tab:'informe',l:'Simulación 2 · Informe ecosocial',quiz:'teoria'}},
/* ---------- 2 ---------- */
{id:'acv',g:2,t:'Ciclo de vida, ecodiseño y economía circular',html:()=>`
<p>El <b>análisis de ciclo de vida</b> (ACV) estudia los impactos de un producto desde que se extraen sus materias primas hasta que se convierte en residuo («de la cuna a la tumba»). Así se evita mover el problema de una fase a otra: un coche eléctrico no emite al circular, pero su batería tiene una fabricación con más emisiones.</p>
${kf(FIG.acv(),'Fases del ciclo de vida de un producto.')}
<p>Para comparar productos se usa una <b>unidad funcional</b>: la función que cumplen, medida igual para todos (tomar un café, beber un litro de agua, iluminar una habitación durante una hora). No se compara un vaso con una taza, sino un café con otro café.</p>
<h4>Ecodiseño y economía circular</h4>
<ul><li><b>Ecodiseño:</b> tener en cuenta el impacto ambiental desde el diseño: menos material, materiales reciclados o renovables, menos energía de fabricación y de uso, larga duración, fácil reparación y desmontaje.</li><li><b>Economía circular:</b> mantener los productos y materiales en uso el mayor tiempo posible. Orden de prioridad: reducir, reutilizar, reparar, reciclar y, solo al final, valorizar energéticamente o eliminar.</li><li><b>Eficiencia energética:</b> obtener el mismo servicio con menos energía (motores eficientes, aislamiento, LED, recuperación de calor). Los materiales también tienen «energía incorporada»: el aluminio reciclado necesita alrededor de un 5 % de la energía del aluminio primario.</li></ul>`,go:{tab:'huella',l:'Simulación 1 · Huella de carbono',quiz:'huella'}},
/* ---------- 3 ---------- */
{id:'huella',g:2,ext:true,t:'Huella de carbono',html:()=>`
<p>La <b>huella de carbono</b> es la cantidad de gases de efecto invernadero que emite un producto, una actividad o una organización, expresada como la masa de CO₂ que produciría el mismo calentamiento: kilogramos de <b>CO₂ equivalente</b> (kg CO₂e). Se calcula multiplicando cada actividad por su <b>factor de emisión</b>:</p>
${eq('huella = Σ (dato de actividad × factor de emisión)<br>materiales: kg × kg CO₂e/kg · energía: kWh × kg CO₂e/kWh · transporte: t × km × kg CO₂e/(t·km)')}
<p>Ejemplo con los valores orientativos del laboratorio: una taza de cerámica de 300 g usada 1000 veces tiene una huella total de ${nf(H1.tot,2)} kg CO₂e, la mayor parte por el lavado: ${nf(H1.porUd*1000,1)} g por café. Un vaso de papel, ${nf(H0.porUd*1000,1)} g por café. La taza compensa a partir de unos <b>${nf(Math.ceil(N1),0)} usos</b>: un producto reutilizable solo es mejor si se reutiliza de verdad.</p>
${eq('usos para compensar = huella fija del reutilizable / (huella por uso del desechable − huella por uso del reutilizable)')}
${tip('El factor de emisión de la electricidad depende de cómo se genera: casi cero con energía renovable o nuclear y alrededor de 1 kg CO₂e/kWh con carbón. En la simulación 1 puedes cambiarlo y ver cómo cambia la comparación.')}
${warn('Los factores del laboratorio son orientativos para aprender a calcular. Un estudio real usa bases de datos verificadas y actualizadas, y normas como la ISO 14067 (huella de carbono de productos).')}`,go:{tab:'huella',l:'Simulación 1 · Huella de carbono',quiz:'huella'}},
/* ---------- 4 ---------- */
{id:'eia',g:3,t:'Evaluación de impacto ambiental (EIA)',html:()=>`
<p>La <b>evaluación de impacto ambiental</b> (EIA) es el procedimiento administrativo que analiza, antes de autorizar un <b>proyecto</b> concreto (una autovía, una presa, una planta industrial, una mina, una granja intensiva), los efectos significativos que puede tener sobre el medio ambiente, para evitarlos, reducirlos o compensarlos, o para no autorizarlo. En España la regula la <b>Ley 21/2013, de evaluación ambiental</b>, y en Castilla-La Mancha además su ley autonómica de evaluación ambiental.</p>
${tbl(['','EIA ordinaria','EIA simplificada'],[['Para…','Proyectos con efectos significativos (los de mayor envergadura, en una lista de la ley)','Proyectos de menor entidad (otra lista de la ley)'],['Termina con…','<b>Declaración de impacto ambiental</b> (DIA): si es favorable y con qué condiciones','<b>Informe de impacto ambiental</b>: si basta con él o hace falta la ordinaria']])}
${kf(FIG.fasesEIA({W:640}),'Fases de la evaluación de impacto ambiental ordinaria.')}
<h4>El estudio de impacto ambiental</h4>
<p>Lo redacta el promotor y contiene: descripción del proyecto; <b>examen de alternativas</b>, incluida la <b>alternativa cero</b> (no hacerlo), y justificación de la elegida; <b>inventario ambiental</b> (cómo está el medio antes); <b>identificación y valoración de impactos</b>; <b>medidas</b> preventivas, correctoras y compensatorias; <b>programa de vigilancia ambiental</b>; y un <b>documento de síntesis</b> en lenguaje comprensible.</p>
${tbl(['Medida','Cuándo actúa','Ejemplo'],[['Preventiva','Antes: evita el impacto','Cambiar el trazado para no cruzar un humedal'],['Correctora','Después: lo reduce','Pantallas acústicas junto a una carretera'],['Compensatoria','Compensa lo que no se puede evitar','Reforestar otra zona con la superficie talada']])}
${ev('Si preguntan qué es la EIA, di que es un procedimiento <b>previo</b> a la autorización de <b>proyectos</b>, para prevenir sus efectos sobre el medio ambiente, y cita su resultado: la declaración de impacto ambiental.')}`,go:{tab:'informe',l:'Simulación 2 · ¿EIA o EAE?',quiz:'informe'}},
/* ---------- 5 ---------- */
{id:'eae',g:3,t:'Evaluación ambiental estratégica (EAE)',html:()=>`
<p>La <b>evaluación ambiental estratégica</b> (EAE) se aplica a <b>planes y programas</b> que fijan el marco de futuros proyectos: planes de urbanismo, de transporte, energéticos, hidrológicos, de gestión de residuos o de desarrollo rural. Integra el medio ambiente en las decisiones desde el principio, cuando todavía se pueden elegir alternativas globales (por ejemplo, dónde puede crecer una ciudad).</p>
${kf(FIG.eiaEae(),'Evaluación ambiental estratégica y evaluación de impacto ambiental.')}
${tbl(['','EAE','EIA'],[['Se aplica a…','Planes y programas','Proyectos concretos'],['Momento','Antes de aprobar el plan','Antes de autorizar el proyecto'],['Documento del promotor','Estudio ambiental estratégico','Estudio de impacto ambiental'],['Resultado (ordinaria)','Declaración ambiental estratégica','Declaración de impacto ambiental'],['Resultado (simplificada)','Informe ambiental estratégico','Informe de impacto ambiental'],['Alcance','Global, alternativas estratégicas y efectos acumulados','Local, alternativas de diseño y ubicación']])}
<p>La EAE de un plan no sustituye a la EIA de los proyectos que se deriven de él: primero se evalúa el plan y después, uno a uno, sus proyectos.</p>
${warn('No confundas los nombres: «estratégica» va con planes y programas; «de impacto ambiental», con proyectos.')}`,go:{tab:'informe',l:'Simulación 2 · ¿EIA o EAE?',quiz:'informe'}},
/* ---------- 6 ---------- */
{id:'matriz',g:3,ext:true,t:'Identificar y valorar impactos: matrices e importancia',html:()=>`
<p>Una <b>matriz de impactos</b> cruza las <b>acciones</b> del proyecto (obras, funcionamiento, mantenimiento, desmantelamiento) con los <b>factores</b> del medio (aire, ruido, agua, suelo, flora, fauna, paisaje, población, economía). La más conocida es la <b>matriz de Leopold</b>. En cada cruce se anota la magnitud del efecto (de −10 a +10) y su importancia (de 1 a 10); sumando por filas y columnas se ve qué acciones perjudican más y qué factores sufren más.</p>
<h4>Importancia de un impacto (método de Conesa)</h4>
<p>Cada impacto significativo se valora con diez atributos:</p>
${eq('I = ±(3·IN + 2·EX + MO + PE + RV + SI + AC + EF + PR + MC)')}
${tbl(['Atributo','Valores'],[['IN · intensidad','1 baja · 2 media · 4 alta · 8 muy alta · 12 total'],['EX · extensión','1 puntual · 2 parcial · 4 extensa · 8 total (+4 si es crítica)'],['MO · momento','1 largo plazo · 2 medio · 4 inmediato (+4 si es crítico)'],['PE · persistencia','1 fugaz · 2 temporal · 4 permanente'],['RV · reversibilidad','1 corto plazo · 2 medio plazo · 4 irreversible'],['SI · sinergia','1 sin sinergia · 2 sinérgico · 4 muy sinérgico'],['AC · acumulación','1 simple · 4 acumulativo'],['EF · efecto','1 indirecto · 4 directo'],['PR · periodicidad','1 irregular · 2 periódico · 4 continuo'],['MC · recuperabilidad','1 inmediata · 2 a medio plazo · 4 mitigable · 8 irrecuperable']])}
<p>Escala de importancia (de 13 a 100): menos de 25, <b>compatible</b>; de 25 a 50, <b>moderado</b>; de 50 a 75, <b>severo</b>; más de 75, <b>crítico</b>. Ejemplo: IN = 4, EX = 2 y el resto suma 18 ⇒ I = 12 + 4 + 18 = 34, moderado.</p>`,go:{tab:'matriz',l:'Simulación 3 · Matriz de impactos',quiz:'matriz'}},
/* ---------- 7 ---------- */
{id:'ods',g:4,t:'Objetivos de Desarrollo Sostenible',html:()=>`
<p>La <b>Agenda 2030</b>, aprobada por las Naciones Unidas en 2015, fija <b>17 Objetivos de Desarrollo Sostenible</b> (ODS) para erradicar la pobreza, proteger el planeta y asegurar la prosperidad de todas las personas:</p>
${tbl(['ODS','','ODS',''],[...Array(9)].map((_,i)=>[`<b>${i+1}</b>`,SO.ODS[i],i+10<=17?`<b>${i+10}</b>`:'',i+10<=17?SO.ODS[i+9]:'']))}
<h4>Valoración crítica</h4>
<p>Relacionar un proyecto con los ODS exige explicar <b>cómo</b> contribuye y con qué datos, no solo pegar iconos. Una valoración crítica:</p>
<ul><li>Identifica los ODS a los que el proyecto contribuye de verdad y los que podría perjudicar (una presa da energía limpia, ODS 7, pero puede dañar ecosistemas, ODS 15).</li><li>Mide la contribución con indicadores (kWh renovables, toneladas de CO₂ evitadas, empleos creados).</li><li>Desconfía del <b>lavado verde</b> (<i>greenwashing</i>): presentar como sostenible algo que no lo es, exagerando un aspecto positivo y callando los negativos.</li></ul>
${tip('Los ODS más ligados a la tecnología son el 6 (agua), el 7 (energía), el 9 (industria, innovación e infraestructura), el 11 (ciudades), el 12 (producción y consumo responsables) y el 13 (acción por el clima).')}`,go:{tab:'informe',l:'Simulación 2 · Informe guiado',quiz:'informe'}},
/* ---------- 8 ---------- */
{id:'informe',g:4,t:'Cómo hacer un informe ecosocial sencillo',html:()=>`
<p>Un informe ecosocial valora un proyecto tecnológico desde el punto de vista ambiental y social. Sigue el esquema de un estudio de impacto, simplificado:</p>
<ol><li><b>Descripción</b> del proyecto y de su entorno.</li><li><b>Alternativas</b>, incluida la de no hacerlo, y por qué se elige una.</li><li><b>Impactos ambientales y sociales</b>, positivos y negativos, en cada fase (construcción, funcionamiento, desmantelamiento).</li><li><b>Valoración</b> de los impactos (matriz, importancia, huella de carbono).</li><li><b>Medidas</b> preventivas, correctoras y compensatorias.</li><li><b>Contribución a los ODS</b>, justificada.</li><li><b>Seguimiento</b>: indicadores y revisión.</li><li><b>Conclusión</b>: ¿es aceptable el proyecto? ¿con qué condiciones?</li></ol>
${warn('Un informe que solo tiene impactos positivos no es creíble. Lo que da valor al informe es reconocer los negativos y explicar cómo se reducen.')}`,go:{tab:'informe',l:'Simulación 2 · Informe guiado',quiz:'informe'}},
/* ---------- 9 ---------- */
{id:'metodo',g:5,t:'Las cuestiones del bloque G en la PAU',html:()=>`
<p>Las preguntas de este bloque son de <b>teoría</b>. Responde con definición, clasificación y ejemplo:</p>
${tbl(['Si preguntan…','No olvides'],[['Impacto social y ambiental','Definición, tipos (positivo y negativo, directo e indirecto…) y ejemplos de ambos'],['EIA','Procedimiento previo a autorizar proyectos; ordinaria y simplificada; estudio de impacto; declaración de impacto ambiental'],['EAE','Para planes y programas; estudio ambiental estratégico; declaración ambiental estratégica'],['Diferencias EIA y EAE','Objeto (proyecto o plan), momento, alcance y documentos'],['Medidas','Preventivas, correctoras y compensatorias, con un ejemplo de cada']])}`,go:{tab:'retos',l:'Ir a Retos y test',quiz:'evau'}},
/* ---------- 10 ---------- */
{id:'resueltos',g:5,t:'Cuestiones resueltas',html:()=>`
${det('Cuestión 1 · EIA y EAE (1 p)',`<p>Explica qué es la evaluación de impacto ambiental y en qué se diferencia de la evaluación ambiental estratégica.</p>${eq('EIA: procedimiento que, antes de autorizar un proyecto concreto, identifica y valora sus efectos sobre el medio ambiente y fija medidas para evitarlos, reducirlos o compensarlos; termina con la declaración de impacto ambiental (o un informe de impacto ambiental si es simplificada).<br>EAE: se aplica a planes y programas, antes de aprobarlos; termina con la declaración ambiental estratégica (o un informe ambiental estratégico). La EAE es más global y temprana; la EIA, concreta y local.')}`)}
${det('Cuestión 2 · Impacto social y ambiental (0,75 p)',`<p>Pon dos ejemplos de impacto ambiental y dos de impacto social de un parque eólico, indicando si son positivos o negativos.</p>${eq('Ambientales: reduce las emisiones de CO₂ al producir electricidad (+); mortalidad de aves por choque con las palas (−).<br>Sociales: empleo e ingresos para el municipio (+); impacto visual y ruido para los vecinos (−).')}`)}
${det('Cuestión 3 · Medidas (0,75 p)',`<p>Diferencia entre medidas preventivas, correctoras y compensatorias, con un ejemplo de cada.</p>${eq('Preventiva: evita el impacto antes de que se produzca (desviar el trazado de una carretera para no atravesar un bosque).<br>Correctora: reduce un impacto que se produce (pantallas acústicas).<br>Compensatoria: compensa lo que no se puede evitar (repoblar otra zona con la superficie talada).')}`)}`,go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
/* ---------- 11 ---------- */
{id:'banco',g:5,t:'Banco de problemas tipo PAU (3 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'evau'}},
/* ---------- 12 ---------- */
{id:'formulario',g:5,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Impacto','Cambio favorable o desfavorable · ambiental y social · positivo o negativo · directo o indirecto · temporal o permanente · reversible o irreversible'],
['Ciclo de vida','Materias primas → fabricación → distribución → uso → fin de vida · unidad funcional'],
['Huella de carbono','Σ actividad × factor (kg CO₂e) · usos para compensar = fija / (desechable − reutilizable por uso)'],
['EIA','Proyectos · estudio de impacto ambiental · declaración de impacto ambiental (ordinaria) o informe de impacto ambiental (simplificada)'],
['EAE','Planes y programas · estudio ambiental estratégico · declaración ambiental estratégica o informe ambiental estratégico'],
['Medidas','Preventivas (evitan) · correctoras (reducen) · compensatorias (compensan)'],
['Matriz','Acciones × factores · magnitud (−10…10) × importancia (1…10)'],
['Conesa','I = ±(3IN + 2EX + MO + PE + RV + SI + AC + EF + PR + MC) · &lt; 25 compatible · 25-50 moderado · 50-75 severo · &gt; 75 crítico'],
['ODS','17 objetivos de la Agenda 2030 · contribución justificada con indicadores · cuidado con el lavado verde']])}`}
];
return {GRP,SABERES,SEC};
};
