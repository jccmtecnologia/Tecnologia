/* ===== Recorrido teórico C.2 · contenido ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const GRP=['Punto de partida','Fundamentos','Principios','Transformaciones','Máquinas y Carnot','Refrigeración y calefacción','Motores','Práctica y consulta'];

/* Mapa de saberes básicos C.2 (según la información de la materia de la UCLM) */
const SABERES=[
 ['Transformaciones isócora, isóbara, isoterma y adiabática: definición y representación p–V','transf','ciclos','ciclos','t'],
 ['Primer y segundo principio de la termodinámica: enunciados y expresiones (U, Q, W)','principio1','motor','teoria','t'],
 ['Ciclo de Carnot: descripción, representación p–V (y T–s) y rendimiento','carnot','carnot','carnot','t'],
 ['Motor térmico: esquema con focos, Tc, Qc, Tf, Qf, W y rendimiento','maquinas','motor','motor','t'],
 ['Motores de combustión externa y de combustión interna','combustion','cuatro','cuatro','t'],
 ['Motores de combustión interna de 4 tiempos (MEP y MEC): cuatro fases y diagrama p–V','cuatro','cuatro','cuatro','t'],
 ['Ciclos de refrigeración: máquina frigorífica y bomba de calor','frigo','frio','frio','t'],
 ['Cálculos con el ciclo de Carnot (Tc, Tf, Qc, Qf, W, rendimiento)','deduc','carnot','carnot','p'],
 ['Cilindrada de un motor alternativo de uno o varios cilindros (D, L, z, relación de compresión)','geom','calculos','calculos','p'],
 ['Potencia, par, velocidad angular, energía útil, consumo y rendimiento','prest','calculos','calculos','p'],
 ['Cálculos de frigoríficas y bombas de calor con Carnot (Tc, Tf, Qc, Qf, W, eficiencia)','frigo','frio','frio','p']];

const SEC=[
/* ---------- 0 ---------- */
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre el <b>módulo C.2 · Máquinas térmicas</b> del bloque C (Sistemas mecánicos) de <b>Tecnología e Ingeniería II</b>. Cada apartado trae explicación, fórmulas, un aviso de <b>errores típicos en la PAU</b> y enlaces al laboratorio y al test correspondientes. Usa la notación de los saberes básicos: focos caliente y frío, <b>Tc, Qc, Tf, Qf, W</b>.</p>
<div class="evaubox evau2627"><b>📌 PAU 2026-27</b> (documento informativo de la UCLM para el curso 2026-27; más abajo, cómo era en 2025-26)
<ul>
<li><b>Bloque 3 · Máquinas térmicas (C.2):</b> peso orientativo de <b>20 sobre 100</b>.</li>
<li><b>Estructura del examen:</b> 4 ejercicios de 2,5 puntos. Dos tienen opción a o b, con las dos opciones del mismo bloque; los otros dos no tienen opciones y al menos uno es competencial. Los bloques cambian de un examen a otro y los de más peso salen más a menudo.</li>
<li><b>Ejercicios prácticos:</b> ciclo de Carnot (Tc, Tf, Qc, Qf, trabajo y rendimiento); cilindrada, diámetro, carrera y relación de compresión; potencia, par, velocidad angular, energía útil, consumo y rendimiento; frigoríficos y bombas de calor.</li><li><b>Solo teoría:</b> los procesos (isócoro, isobárico, isotermo y adiabático) y su diagrama p–V, los principios de la termodinámica, el ciclo de cuatro tiempos y los ciclos frigoríficos.</li>
<li><b>Unidades:</b> el error de unidad incluye el prefijo (de pico a tera). La penalización global es la misma que en 2025-26.</li>
<li><b>Para practicar:</b> en el simulacro PAU elige la convocatoria «2026-27 · provisional». Sus bloques se sortean por su peso; no es un examen modelo oficial.</li>
</ul></div>
<div class="evaubox"><b>📌 Cómo se evalúa en la PAU de Castilla-La Mancha</b> (según los documentos de la UCLM de los cursos 2023-24 y 2025-26)
<ul>
<li>El módulo C.2 tiene el <b>mayor peso orientativo</b> de la tabla de bloques (20), así que es de los que más probabilidad tienen de salir.</li>
<li><b>Estructura:</b> en 2025-26, 4 ejercicios de 2,5 puntos; los ejercicios 1, 2 y 3 tienen <b>opción a o b</b> y el 4 es competencial, sin opción. En 2023-24 eran 5 ejercicios con opción a/b y se elegían 4. En los modelos publicados, C.2 aparece en un ejercicio con opción a/b (el Ejercicio 1 en 2025-26; el Ejercicio 2 en 2023-24).</li>
<li><b>Tipos de ejercicio de C.2 en los modelos:</b> frigorífica (eficiencia, calor extraído y cedido, temperatura ambiente con Carnot), motor de varios cilindros (cilindrada, volumen de cámara, relación de compresión, par, trabajo), máquina ideal o real (rendimiento, fracción del de Carnot, calor absorbido) y congelador de Carnot.</li>
<li>El examen dura <b>1 h 30 min</b>. Calculadora tipo 1 o 2 (no tipos 3 y 4).</li>
<li><b>Escribe siempre las fórmulas</b> y razona. Se valoran el planteamiento, el desarrollo, la interpretación de resultados, el pensamiento crítico y la claridad. Indica la unidad y mantén las del enunciado, salvo que pidan el SI.</li>
<li><b>Unidades:</b> la penalización es global en el examen. 1 error: 0; 2 o 3: −0,25; 4 o 5: −0,5; 6 o más: −0,75.</li>
<li>Un resultado <b>encadenado</b> se da por bueno si el planteamiento es correcto y el error viene de un apartado anterior.</li>
<li>Si resuelves las dos opciones, <b>solo se corrige la primera</b> que aparezca.</li></ul>
<span class="muted">Comprueba siempre el documento vigente de tu convocatoria: estos datos pueden cambiar de un curso a otro.</span></div>
<h4>Mapa de saberes básicos de C.2</h4>
<p class="muted">Marca los que ya dominas. Se guarda en este dispositivo.</p>
${'<!--MAPA-->'}
<h4>Ruta recomendada</h4>
<ol><li><b>Fundamentos y principios</b> (secciones 1–4): unidades, calor, trabajo y balance de energía.</li><li><b>Transformaciones y Carnot</b> (5–8): el lenguaje del diagrama p–V y las fórmulas con temperaturas.</li><li><b>Refrigeración y bomba de calor</b> (9–10).</li><li><b>Motores</b> (11–15): cuatro tiempos, cilindrada, potencia, par y consumo.</li><li><b>Práctica</b> (16–19): problemas tipo PAU, ejercicios de los modelos oficiales de la UCLM, banco de 18 problemas (3 por laboratorio) y formulario.</li></ol>
${tip('Método para cualquier problema: <b>esquema → datos con unidades → fórmula → despeje → sustitución → resultado con unidad → comprobación</b>.')}`},
/* ---------- 1 ---------- */
{id:'magnitudes',g:1,t:'Magnitudes y unidades',html:()=>`
<p>Antes de estudiar máquinas conviene dominar cuatro magnitudes y sus unidades.</p>
<h4>Trabajo, calor y potencia</h4>
${eq('Trabajo mecánico: W = F · d      [J = N·m]<br>Trabajo de un gas: W = p · ΔV      [p en Pa, V en m³]<br>Calor sensible: Q = m · c · ΔT      [c en J/(kg·K)]<br>Cambio de fase: Q = m · L      [L en J/kg]<br>Potencia: P = E / t   ⇒   E = P · t      [W = J/s]')}
<ul><li>El <b>trabajo</b> y el <b>calor</b> son energía en tránsito y se miden en julios. La <b>potencia</b> mide con qué rapidez se transfiere esa energía.</li>
<li>El calor se transfiere por diferencia de temperatura. <b>No</b> es lo mismo que la temperatura ni que la energía interna.</li>
<li>Convenio: W &gt; 0 cuando el gas se expande (el sistema realiza trabajo) y W &lt; 0 cuando se comprime.</li></ul>
<h4>Temperatura absoluta</h4>
${eq('T (K) = t (°C) + 273,15')}
<p>Las <b>diferencias</b> de temperatura valen igual en K y en °C. Los <b>cocientes</b> (Carnot) exigen kelvin.</p>
<h4>Conversiones que se usan en los problemas</h4>
${tbl(['Magnitud','Equivalencia'],[['Energía','1 kWh = 3,6 MJ = 3 600 kJ · 1 cal = 4,184 J'],['Potencia','1 CV ≈ 735,5 W · 1 kcal/h ≈ 1,163 W (frigoría/hora)'],['Volumen','1 L = 1 dm³ = 10⁻³ m³ · 1 cm³ = 10⁻⁶ m³ · 1 cm³ = 1000 mm³'],['Presión','1 bar = 10⁵ Pa · 1 atm = 101 325 Pa'],['Tiempo','1 h = 3600 s · 1 min = 60 s'],['Velocidad angular','ω (rad/s) = 2π · n (rpm) / 60']])}
${ev('mezclar mm con cm, kJ con J o h con s es la fuente de errores de unidad más habitual. Escribe la unidad en cada paso.')}`,go:{tab:'calculos',l:'Calculadora técnica',quiz:'calculos'}},
/* ---------- 2 ---------- */
{id:'sistema',g:1,t:'Sistema, estado y gas ideal',html:()=>`
<h4>Sistema y entorno</h4>
<ul><li><b>Cerrado:</b> no intercambia materia, sí energía (el gas dentro de un cilindro con pistón).</li><li><b>Abierto:</b> intercambia materia y energía (una turbina, un compresor).</li><li><b>Aislado:</b> no intercambia ni materia ni energía.</li></ul>
<h4>Funciones de estado y de proceso</h4>
<p>La <b>presión p, el volumen V, la temperatura T y la energía interna U</b> dependen solo del estado del sistema (funciones de estado). El <b>calor Q</b> y el <b>trabajo W</b> dependen del proceso seguido: no son propiedades del gas, son energía que se transfiere.</p>
<h4>Gas ideal</h4>
${eq('p · V = n · R · T      R = 8,314 J/(mol·K)<br>p₁V₁/T₁ = p₂V₂/T₂      (cantidad de gas constante)<br>ΔU = n · cv · ΔT      cp − cv = R      γ = cp / cv')}
<p>Para el aire y otros gases diatómicos γ ≈ 1,4; para gases monoatómicos (He, Ar) γ ≈ 1,67. La energía interna de un gas ideal depende solo de la temperatura.</p>
${warn('Para que p·V salga en julios hay que usar p en <b>pascales</b> y V en <b>metros cúbicos</b>.')}`,go:{tab:'ciclos',l:'Simulación 2 · Ciclos',quiz:'teoria'}},
/* ---------- 3 ---------- */
{id:'principio1',g:2,t:'Primer principio y balance de energía',k:'Primer y segundo principio',html:()=>`
<p>El primer principio es la <b>conservación de la energía</b> aplicada a un sistema termodinámico.</p>
${eq('ΔU = Q − W')}
<p>Convenio: <b>Q &gt; 0</b> si entra calor al sistema y <b>W &gt; 0</b> si el sistema realiza trabajo. Con este convenio un motor recibe Q y entrega W.</p>
<h4>En un ciclo completo</h4>
<p>El gas vuelve al estado inicial, así que U recupera su valor: <b>ΔU = 0</b>. Entonces el calor neto coincide con el trabajo neto.</p>
${eq('ΔU(ciclo) = 0   ⇒   W = Qc − Qf')}
<p>En las máquinas se usan Qc, Qf y W como <b>magnitudes positivas</b>, y se indica con flechas hacia dónde va cada energía.</p>
${tbl(['Máquina','Balance'],[['Motor térmico','Qc = W + Qf'],['Frigorífica o bomba de calor','Qc = Qf + W']])}
<h4>Ejemplo</h4>
<p>Un gas recibe 500 J de calor y realiza 200 J de trabajo: ΔU = Q − W = 500 − 200 = <b>+300 J</b>; la energía interna aumenta (y con ella la temperatura).</p>
${ev('en un ciclo no digas que “Q = 0”. Lo que vale cero es ΔU; el calor neto es Qc − Qf y es igual al trabajo neto.')}`,go:{tab:'motor',l:'Simulación 1 · Motor térmico',quiz:'motor'}},
/* ---------- 4 ---------- */
{id:'principio2',g:2,t:'Segundo principio y reversibilidad',k:'Primer y segundo principio',html:()=>`
<p>El primer principio permitiría convertir todo el calor en trabajo. La experiencia dice que no se puede: el segundo principio pone el límite.</p>
<h4>Enunciados</h4>
<ul><li><b>Kelvin-Planck:</b> es imposible un motor que, funcionando cíclicamente con un único foco, convierta íntegramente en trabajo el calor que recibe. Siempre hay que ceder calor a un foco frío.</li>
<li><b>Clausius:</b> es imposible un proceso cuyo único resultado sea pasar calor de un cuerpo frío a otro más caliente. Para lograrlo hace falta consumir trabajo (frigorífico, bomba de calor).</li></ul>
<h4>Consecuencias</h4>
<ul><li>El rendimiento de un motor es siempre <b>menor que 1</b>: η &lt; 100 %.</li><li>Ninguna máquina real supera el rendimiento de una máquina reversible que trabaje entre los mismos focos (teorema de Carnot).</li></ul>
<h4>Reversibilidad</h4>
<p>Un proceso reversible es una idealización: sin rozamiento y con diferencias de temperatura infinitesimales. Las máquinas reales son <b>irreversibles</b> y por eso su rendimiento queda por debajo del de Carnot.</p>
<h4>Ampliación · entropía</h4>
<p>La entropía S mide el grado de irreversibilidad: dS = δQ/T en procesos reversibles. En un sistema aislado la entropía nunca disminuye, y en un ciclo reversible Qc/Tc = Qf/Tf.</p>
${tip('En el laboratorio, la simulación 1 avisa con “imposible” cuando tu motor supera el rendimiento de Carnot de sus focos.')}`,go:{tab:'motor',l:'Simulación 1 · Motor térmico',quiz:'teoria'}},
/* ---------- 5 ---------- */
{id:'transf',g:3,t:'Transformaciones termodinámicas en el diagrama p–V',k:'Transformaciones isócora, isóbara, isoterma y adiabática',html:()=>`
<p>En un diagrama p–V cada punto es un estado y cada línea una transformación. El <b>trabajo</b> de un gas es el <b>área bajo la curva</b>.</p>
${fig(FIG.transf(),'Las cuatro transformaciones en p–V.')}
${tbl(['Transformación','Condición','Trabajo W','Calor Q','Relación','En p–V'],[
['Isócora','V = cte','0','Q = ΔU = n·cv·ΔT','p/T = cte','Recta vertical'],
['Isóbara','p = cte','p·(V₂ − V₁)','Q = n·cp·ΔT','V/T = cte','Recta horizontal'],
['Isoterma','T = cte','n·R·T·ln(V₂/V₁)','Q = W (ΔU = 0)','p·V = cte','Hipérbola'],
['Adiabática','Q = 0','W = −ΔU = n·cv·(T₁ − T₂)','0','p·V^γ = cte · T·V^(γ−1) = cte','Curva más inclinada que la isoterma']])}
<h4>Cómo se interpretan</h4>
<ul><li><b>Isócora:</b> sin variación de volumen no hay trabajo; todo el calor cambia la energía interna.</li><li><b>Isóbara:</b> el calor se reparte entre aumentar U y hacer trabajo; por eso cp &gt; cv.</li><li><b>Isoterma:</b> la temperatura se mantiene porque entra o sale calor; ΔU = 0, luego Q = W.</li><li><b>Adiabática:</b> sin intercambio de calor; si el gas se expande se enfría y si se comprime se calienta.</li></ul>
<h4>Trabajo de un ciclo</h4>
<p>Es el <b>área encerrada</b>. Recorrido en <b>sentido horario</b> ⇒ W neto &gt; 0 (motor). Recorrido en <b>sentido antihorario</b> ⇒ W neto &lt; 0 (frigorífico o bomba de calor).</p>
${det('Ejemplo numérico: compresión adiabática del aire',`<p>El aire entra a 300 K y se comprime con una razón de volúmenes 8 (γ = 1,4): T₂ = T₁·8^0,4 = 300·2,297 ≈ <b>689 K</b>. Por eso en un motor Diésel basta comprimir aire para que el combustible se encienda solo.</p>`)}
${ev('al representar una transformación indica el sentido con una flecha, rotula los estados y escribe la condición (V = cte, p = cte…). La isoterma y la adiabática no se dibujan igual: la adiabática es más empinada.')}`,go:{tab:'ciclos',l:'Simulación 2 · Transformaciones aisladas',quiz:'ciclos'}},
/* ---------- 6 ---------- */
{id:'maquinas',g:4,t:'Motor térmico y máquinas inversas',k:'Concepto de motor térmico: focos, Tc, Qc, Tf, Qf, W y rendimiento',html:()=>`
<p>Una máquina térmica trabaja entre dos focos: uno caliente a <b>Tc</b> y otro frío a <b>Tf</b> (en kelvin, con Tc &gt; Tf).</p>
${fig(FIG.focos(),'Motor térmico, máquina frigorífica y bomba de calor: las flechas indican hacia dónde va cada energía.')}
${tbl(['','Motor térmico','Máquina frigorífica','Bomba de calor'],[
['Qué entra','Qc del foco caliente','W y Qf del foco frío','W y Qf del foco frío'],
['Qué sale','W y Qf al foco frío','Qc al foco caliente','Qc al foco caliente'],
['Objetivo','Obtener trabajo W','Extraer Qf','Entregar Qc'],
['Eficacia','η = W / Qc = 1 − Qf / Qc','COPF = Qf / W','COPBC = Qc / W'],
['Balance','Qc = W + Qf','Qc = Qf + W','Qc = Qf + W']])}
<p>Una máquina inversa (frigorífica o bomba) es un motor que funciona al revés: consume trabajo para llevar calor del foco frío al caliente. Con los mismos intercambios se cumple:</p>
${eq('COPBC = COPF + 1')}
<p>Si los datos vienen en potencias o por unidad de tiempo, las mismas fórmulas valen dividiendo cada energía entre el tiempo: Q̇c = Qc/t, Q̇f = Qf/t, P = W/t.</p>
${ev('en el esquema rotula siempre Tc, Qc, Tf, Qf y W con su sentido. El enunciado del modelo de examen lo pide en la parte de teoría.')}`,go:{tab:'motor',l:'Simulación 1 · Motor térmico',quiz:'motor'}},
/* ---------- 7 ---------- */
{id:'carnot',g:4,t:'Ciclo de Carnot',k:'Ciclo de Carnot: descripción, representación en p–V (y T–s) y rendimiento',html:()=>`
<p>El <b>ciclo de Carnot</b> es el ciclo reversible de máximo rendimiento entre dos focos. Está formado por <b>dos isotermas y dos adiabáticas</b>. Es un límite ideal, no un motor real.</p>
${fig(FIG.carnot(),'Ciclo de Carnot en p–V, recorrido 1 → 2 → 3 → 4 → 1 en sentido horario.')}
${tbl(['Etapa','Tipo','Calor','Trabajo','Temperatura'],[
['1 → 2','Expansión isoterma','Qc entra del foco caliente','W > 0 (W = Qc)','Tc constante'],
['2 → 3','Expansión adiabática','Q = 0','W > 0','Baja de Tc a Tf'],
['3 → 4','Compresión isoterma','Qf sale al foco frío','W < 0','Tf constante'],
['4 → 1','Compresión adiabática','Q = 0','W < 0','Sube de Tf a Tc']])}
<h4>Balance y rendimiento</h4>
${eq('W = Qc − Qf      η = W / Qc = 1 − Qf / Qc<br>Qc / Tc = Qf / Tf   ⇒   ηC = 1 − Tf / Tc      (temperaturas en K)')}
<h4>Ampliación · Diagrama T–s</h4>
<p>En un diagrama <b>temperatura–entropía</b> el ciclo de Carnot es un <b>rectángulo</b>: las isotermas son horizontales y las adiabáticas reversibles son verticales (la entropía s no cambia). El calor intercambiado en una isoterma es Q = T·Δs.</p>
${fig(FIG.carnotTS(),'Ciclo de Carnot en T–s: el área del rectángulo es el trabajo neto.')}
${eq('Qc = Tc·(s₂ − s₁)      Qf = Tf·(s₂ − s₁)      ⇒   Qc/Tc = Qf/Tf<br>W = Qc − Qf = (Tc − Tf)·(s₂ − s₁)      η = 1 − Tf/Tc')}
${tip('Así se justifica la relación Qc/Tc = Qf/Tf que usamos en las fórmulas de Carnot. El documento de la UCLM de 2023-24 cita la representación en p–v y T–s; el de 2025-26 solo menciona p–v. Domina primero el diagrama p–V.')}
<h4>Teorema de Carnot</h4>
<p>Ningún motor que trabaje entre los mismos focos supera el rendimiento de uno reversible, y todos los reversibles tienen el mismo rendimiento, que <b>no depende del gas</b>, solo de Tc y Tf. Para un mismo Qc, el máximo rendimiento da el máximo trabajo: Wmáx = Qc·(1 − Tf/Tc).</p>
<ul><li>Subir Tc o bajar Tf aumenta el rendimiento.</li><li>Si Tc = Tf no se obtiene trabajo.</li><li>η = 100 % exigiría Tf = 0 K, inalcanzable.</li></ul>
${ev('dibuja el ciclo en sentido horario, numera los estados, indica qué etapas son isotermas y cuáles adiabáticas, y escribe ηC = 1 − Tf/Tc con las temperaturas en kelvin.')}`,go:{tab:'carnot',l:'Simulación 3 · Carnot',quiz:'carnot'}},
/* ---------- 8 ---------- */
{id:'deduc',g:4,t:'De los calores a las temperaturas: fórmulas de Carnot',k:'Cálculos con el ciclo de Carnot (Tc, Tf, Qc, Qf, W, rendimiento)',html:()=>`
<p>Hay dos familias de fórmulas: las que usan <b>calores</b> (valen para cualquier máquina) y las que usan <b>temperaturas</b> (solo para una máquina de Carnot).</p>
<h4>Con calores (generales)</h4>
${eq('η = (Qc − Qf) / Qc = 1 − Qf / Qc<br>COPF = Qf / (Qc − Qf)<br>COPBC = Qc / (Qc − Qf)')}
<h4>Con temperaturas (solo Carnot)</h4>
<p>Como en un ciclo reversible Qf/Qc = Tf/Tc, se sustituye:</p>
${eq('ηC = 1 − Tf / Tc            Wmáx = Qc · (1 − Tf / Tc)<br>COPF,C = Tf / (Tc − Tf)       COPBC,C = Tc / (Tc − Tf)<br>Wmín,F = Qf · (Tc − Tf) / Tf   Wmín,BC = Qc · (Tc − Tf) / Tc')}
${det('Deducción del COP frigorífico de Carnot',`<p>COPF = Qf/(Qc − Qf) = 1/(Qc/Qf − 1). Con Qc/Qf = Tc/Tf: COPF = 1/(Tc/Tf − 1) = <b>Tf/(Tc − Tf)</b>.</p>`)}
<h4>Qué pasa al cambiar las temperaturas</h4>
<ul><li>Motor: aumenta η si <b>sube Tc</b> o <b>baja Tf</b>.</li><li>Frigorífico y bomba: el COP aumenta cuando <b>disminuye el salto Tc − Tf</b>.</li></ul>
<h4>Ejemplo resuelto · motor de Carnot</h4>
<p>Un motor de Carnot trabaja entre Tc = 800 K y Tf = 300 K y recibe Qc = 8000 kJ por ciclo.</p>
${eq('ηC = 1 − 300/800 = 0,625 (62,5 %)<br>W = ηC · Qc = 0,625 · 8000 = 5000 kJ<br>Qf = Qc − W = 8000 − 5000 = 3000 kJ     (comprobación: Qf = Qc·Tf/Tc = 3000 kJ)')}
${warn('Restas de temperaturas (Tc − Tf) pueden hacerse en °C, pero los <b>cocientes</b> Tf/Tc necesitan kelvin. Convierte antes de dividir.')}
${ev('es la parte más típica del ejercicio de Carnot: pasa a K, escribe la fórmula, sustituye y da el resultado con unidad. Si un apartado depende de otro y te equivocaste antes, el resultado encadenado cuenta si el planteamiento es correcto.')}`,go:{tab:'carnot',l:'Simulación 3 · Carnot',quiz:'carnot'}},
/* ---------- 9 ---------- */
{id:'frigo',g:5,t:'Máquina frigorífica',k:'Ciclos de refrigeración: máquina frigorífica',html:()=>`
<p>Una <b>máquina frigorífica</b> extrae calor Qf de un recinto frío y lo cede (Qc) al ambiente, a costa de consumir trabajo W.</p>
${fig(FIG.circuito(),'Circuito de compresión de vapor: el refrigerante cambia de fase para absorber y ceder calor.')}
<h4>Circuito</h4>
<ol><li><b>Evaporador:</b> el refrigerante a baja presión se evapora y absorbe Qf del recinto frío.</li><li><b>Compresor:</b> comprime el gas; consume W y sube su presión y temperatura.</li><li><b>Condensador:</b> el gas condensa y cede Qc al ambiente.</li><li><b>Válvula de expansión:</b> el líquido baja de presión y de temperatura.</li></ol>
<p>El circuito real <b>no</b> es un ciclo de Carnot: sirve para entender qué ocurre; el Carnot es el límite que no se puede superar.</p>
<h4>Eficiencia</h4>
${eq('COPF = Qf / W            COPF,C = Tf / (Tc − Tf)<br>Qc = Qf + W            W = Qc − Qf')}
<h4>Potencias y carga frigorífica</h4>
${eq('Q̇f = Qf / t      P = W / t      COPF = Q̇f / P      Q̇c = Q̇f + P<br>Calor a extraer de un producto: Q = m · c · ΔT   (+ m · L si cambia de fase)')}
${warn('La potencia <b>mínima</b> del compresor es W = Qf / COPF,C: se <b>divide</b> entre el COP, no se multiplica. Y los equipos reales no llegan al COP de Carnot (suelen quedarse entre el 30 % y el 60 %).')}
${ev('el modelo de examen pide la eficiencia, el calor extraído y cedido y la temperatura exterior mediante Carnot. Usa Tf del recinto frío y Tc del ambiente, ambas en kelvin.')}`,go:{tab:'frio',l:'Simulación 4 · Frigorífico',quiz:'frio'}},
/* ---------- 10 ---------- */
{id:'bomba',g:5,t:'Bomba de calor',k:'Ciclos de refrigeración: bomba de calor',html:()=>`
<p>La <b>bomba de calor</b> es la misma máquina vista con otro objetivo: calentar el recinto. Lo útil es <b>Qc</b>, el calor entregado al foco caliente; el foco frío es el aire exterior, el terreno o el agua.</p>
${eq('COPBC = Qc / W = 1 / (1 − Qf/Qc)            COPBC,C = Tc / (Tc − Tf)<br>COPBC = COPF + 1')}
<h4>Potencias y coste</h4>
${eq('Q̇c = COPBC · P            P = Q̇c / COPBC            Q̇f = Q̇c − P<br>Potencia mínima: P(mín) = Q̇c / COPBC,C        Coste = P · t · precio(€/kWh)')}
<p>El coste en la factura se calcula con la <b>energía eléctrica consumida</b> (W), no con el calor total entregado.</p>
<h4>Ejemplo rápido</h4>
<p>Una bomba de calor entrega 12 kW de calefacción con COPBC = 4: consume P = 12/4 = <b>3 kW</b> y toma 12 − 3 = <b>9 kW</b> del exterior.</p>
${tip('Muchos equipos de aire acondicionado son <b>reversibles</b> (válvula inversora): en verano funcionan como frigorífico y en invierno como bomba de calor. El ciclo sigue siendo irreversible; solo cambia qué calor te interesa.')}
${ev('no confundas COPF con COPBC: en la bomba el numerador es Qc; en el frigorífico, Qf.')}`,go:{tab:'frio',l:'Simulación 4 · Bomba de calor',quiz:'frio'}},
/* ---------- 11 ---------- */
{id:'combustion',g:6,t:'Motores de combustión externa e interna',k:'Motores de combustión externa e interna',html:()=>`
<h4>Combustión externa y combustión interna</h4>
${tbl(['','Combustión externa','Combustión interna'],[
['Dónde arde el combustible','Fuera del fluido de trabajo (caldera, hogar)','Dentro del propio cilindro'],
['Cómo llega el calor','A través de una superficie al fluido','Los gases de la combustión son el fluido que trabaja'],
['Ejemplos','Máquina y turbina de vapor, motor Stirling','Motor Otto, Diésel, turbina de gas, Wankel']])}
<h4>Motores de combustión interna alternativos</h4>
<ul><li><b>Motores de encendido provocado (MEP; ciclo Otto, gasolina):</b> una chispa de la bujía inicia la combustión de la mezcla aire-combustible.</li><li><b>Motores de encendido por compresión (MEC; ciclo Diésel, gasóleo):</b> se comprime solo aire y el combustible, al inyectarse, se autoenciende por la alta temperatura.</li><li><b>Dos tiempos o cuatro tiempos</b>, según las vueltas de cigüeñal por ciclo.</li></ul>
<h4>Elementos principales</h4>
<p><b>Bloque y cilindros, culata, pistón con segmentos, biela, cigüeñal, cárter, válvulas de admisión y escape con su árbol de levas, bujía (Otto), inyector (Diésel) y volante de inercia.</b></p>
<h4>Del combustible al eje</h4>
${eq('Energía suministrada: E = m(comb) · PCI      (PCI en kJ/kg)<br>η = energía útil / energía suministrada')}
${tip('El PCI (poder calorífico inferior) indica la energía que libera cada kilogramo de combustible al quemarse.')}`,go:{tab:'cuatro',l:'Simulación 5 · Cuatro tiempos',quiz:'cuatro'}},
/* ---------- 12 ---------- */
{id:'cuatro',g:6,t:'Motor de cuatro tiempos: fases y diagrama p–V',k:'Motores de combustión interna de 4 tiempos (MEP y MEC): cuatro fases y diagrama p–V',html:()=>`
<p>En un motor de <b>cuatro tiempos</b> el pistón hace cuatro carreras (dos subidas y dos bajadas) por ciclo, que equivalen a <b>dos vueltas del cigüeñal (720°)</b>. Solo una carrera produce trabajo.</p>
${tbl(['Tiempo','Pistón','Válvulas','Qué ocurre'],[
['1 · Admisión','Baja (PMS → PMI)','Admisión abierta, escape cerrada','Entra mezcla aire-combustible (Otto) o solo aire (Diésel), a p ≈ cte'],
['2 · Compresión','Sube','Ambas cerradas','Suben p y T. Al final salta la chispa (Otto) o se inyecta el gasóleo (Diésel)'],
['3 · Combustión y expansión','Baja','Ambas cerradas','Los gases empujan el pistón: <b>única carrera motriz</b>'],
['4 · Escape','Sube','Escape abierta','Se expulsan los gases quemados']])}
${fig(FIG.cuatro(),'Diagrama p–V ideal de los motores de cuatro tiempos Otto y Diésel.')}
<h4>Frecuencia de ciclos</h4>
${eq('4 tiempos: f = n / 120   (ciclos/s por cilindro, n en rpm)<br>2 tiempos: f = n / 60')}
<p>Por ejemplo, a 3000 rpm un cilindro de 4T hace 3000/120 = <b>25 carreras de expansión por segundo</b>.</p>
<h4>MEP (Otto) frente a MEC (Diésel)</h4>
${tbl(['','MEP · Otto','MEC · Diésel'],[['Admite','Mezcla aire-gasolina','Solo aire'],['Relación de compresión típica','≈ 8 – 12','≈ 14 – 22'],['Inicio de la combustión','Chispa de la bujía','Autoencendido por compresión'],['Calor del ciclo ideal','A volumen constante','A presión constante']])}
<h4>Coordinación y régimen de giro</h4>
<p>Solo una de cada cuatro carreras da trabajo; el <b>volante de inercia</b> y la coordinación de varios cilindros mantienen el giro. El árbol de levas gira a la mitad de velocidad que el cigüeñal.</p>
${ev('si te piden el diagrama p–V de un motor de 4 tiempos, dibuja las cuatro fases rotuladas y la flecha de sentido, e indica en cuál se realiza trabajo útil. En el modelo ideal, admisión y escape quedan sobre la misma línea a p ≈ p₁.')}`,go:{tab:'cuatro',l:'Simulación 5 · Cuatro tiempos',quiz:'cuatro'}},
/* ---------- 13 ---------- */
{id:'ottodiesel',g:6,t:'Ciclos ideales Otto y Diésel',ext:true,html:()=>`
<p>Los ciclos de <b>aire estándar</b> idealizan el motor real: masa fija de gas ideal, compresión y expansión adiabáticas reversibles, sin rozamiento y con calores específicos constantes.</p>
${eq('p·V^γ = cte      T·V^(γ−1) = cte      r = V(máx) / V(mín)')}
<h4>Ciclo Otto (calor a V = cte)</h4>
${eq('Qabs = m·cv·(T3 − T2)      Qced = m·cv·(T4 − T1)<br>η = 1 − 1 / r^(γ−1)')}
<h4>Ciclo Diésel (calor a p = cte)</h4>
${eq('Qabs = m·cp·(T3 − T2)      Qced = m·cv·(T4 − T1)      rc = V3 / V2<br>η = 1 − (1 / r^(γ−1)) · (rc^γ − 1) / (γ·(rc − 1))')}
<h4>Ejemplos</h4>
<ul><li>Otto con r = 10 y γ = 1,4: η = 1 − 1/10^0,4 ≈ <b>60,2 %</b>.</li><li>Diésel con r = 18, rc = 2 y γ = 1,4: η ≈ <b>63,2 %</b>.</li></ul>
${warn('Son rendimientos <b>ideales</b>. Un motor real rinde bastante menos (aprox. 25–45 %) por rozamientos, pérdidas de calor y combustión incompleta. A igual r el Otto ideal rinde más que el Diésel, pero el Diésel trabaja con r mucho mayores.')}
<p class="muted">Este apartado es una <b>ampliación</b> respecto a los saberes de C.2, que piden la representación p–V de los motores de 4 tiempos y no el cálculo de estos rendimientos.</p>`,go:{tab:'ciclos',l:'Simulación 2 · Otto y Diésel',quiz:'ciclos'}},
/* ---------- 14 ---------- */
{id:'geom',g:6,t:'Geometría del cilindro: cilindrada y relación de compresión',k:'Cálculo de la cilindrada de un motor alternativo',html:()=>`
<p>El <b>PMS</b> es la posición más alta del pistón (volumen mínimo, la cámara de combustión) y el <b>PMI</b> la más baja (volumen máximo). El volumen que barre el pistón entre ambos es la <b>cilindrada unitaria</b>.</p>
${eq('Cilindrada unitaria:   Vd = π · D² · L / 4      (D = diámetro o calibre, L = carrera)<br>Cilindrada total:      Vt = z · Vd            (z = número de cilindros)<br>Volúmenes:  Vmín = Vc    Vmáx = Vc + Vd<br>Relación de compresión:  r = (Vc + Vd) / Vc = Vmáx / Vmín<br>Volumen de la cámara:   Vc = Vd / (r − 1)')}
<p>Despejes útiles: L = 4·Vd / (π·D²) y D = √(4·Vd / (π·L)). La <b>velocidad media del pistón</b> es v = 2·L·n / 60, con L en m y n en rpm.</p>
<h4>Ejemplo</h4>
<p>Motor de 4 cilindros con D = 80 mm, L = 90 mm y r = 10 : 1.</p>
${eq('Vd = π·80²·90 / 4 = 452 389 mm³ = 452,4 cm³      (÷ 1000)<br>Vt = 4 · 452,4 = 1809,6 cm³<br>Vc = Vd / (r − 1) = 452,4 / 9 = 50,3 cm³')}
${ev('1 cm³ = 1000 mm³. Si D y L están en mm, el resultado sale en mm³ y hay que dividir entre 1000 para tener cm³. Es el apartado típico de la opción b del ejercicio (motor de varios cilindros).')}`,go:{tab:'calculos',l:'Calculadora · cilindrada',quiz:'calculos'}},
/* ---------- 15 ---------- */
{id:'prest',g:6,t:'Potencia, par, consumo y rendimiento',k:'Problemas de potencia, par, velocidad angular, energía útil, consumo y rendimiento',html:()=>`
<h4>Par y potencia en el eje</h4>
${eq('M = F · r            ω = 2π · n / 60      (n en rpm, ω en rad/s)<br>P = M · ω            M = P / ω            E(útil) = P · t')}
<p>Los datos de par, potencia y velocidad deben corresponder al <b>mismo régimen de giro</b>.</p>
<h4>Combustible y rendimiento</h4>
${eq('E(sum) = m(comb) · PCI            P(sum) = E(sum) / t<br>η = E(útil) / E(sum) = P(útil) / P(sum)      ⇒   P(útil) = η · P(sum)<br>m(comb) = P(útil) · t / (η · PCI)      V(comb) = m(comb) / ρ')}
<p>El <b>consumo específico</b> relaciona el combustible con la energía útil: b = m(comb) / E(útil); en kg/kWh, b = 3 600 000 / (η · PCI) con PCI en kJ/kg.</p>
<h4>Ejemplos</h4>
<ul><li>Par de 120 N·m a 2500 rpm: ω = 2π·2500/60 = 261,8 rad/s; P = 120·261,8 ≈ <b>31,4 kW</b>.</li>
<li>Un motor de 40 kW con η = 30 % y PCI = 42 000 kJ/kg: P(sum) = 40/0,30 = 133,3 kW; consumo = 133,3/42 000 kg/s ≈ <b>11,4 kg/h</b> (unos 13,6 L/h con ρ = 0,84 kg/L).</li></ul>
${warn('Antes de sustituir, pon la potencia en W (o kW), el tiempo en s (o h) y la velocidad en rad/s. Con ρ pasa de kg a litros: V = m / ρ.')}`,go:{tab:'calculos',l:'Calculadora · potencia',quiz:'calculos'}},
/* ---------- 16 ---------- */
{id:'problemas',g:7,t:'Problemas tipo PAU resueltos',ext:false,html:()=>`
<p>Intenta resolver cada problema <b>antes</b> de abrir la solución. El reparto de puntos es orientativo, similar al del modelo de examen de la UCLM (cada ejercicio vale 2,5 puntos).</p>
${tip('Método: esquema → datos con unidades → fórmula → despeje → sustitución → resultado con unidad → comprobación.')}
${det('Problema 1 · Motor de Carnot (Tc, Tf, Qc, Qf, W, η)',`
<p>Un motor térmico ideal (ciclo de Carnot) trabaja entre 800 K y 300 K y recibe 8000 kJ por ciclo. Calcula: a) su rendimiento; b) el trabajo por ciclo; c) el calor cedido al foco frío.</p>
${eq('a) η = 1 − Tf/Tc = 1 − 300/800 = 0,625 → 62,5 %<br>b) W = η·Qc = 0,625 · 8000 = 5000 kJ<br>c) Qf = Qc − W = 3000 kJ')}`)}
${det('Problema 2 · Refrigerador (opción a, estilo PAU)',`
<p>Un refrigerador mantiene su interior a −3 °C. En una hora extrae 5400 kJ del interior y consume 1800 kJ de energía eléctrica. Calcula: a) su eficiencia (COP) <span class="pts">[1 p]</span>; b) el calor que cede a la cocina en esa hora <span class="pts">[0,5 p]</span>; c) si fuera una máquina de Carnot con esa misma eficiencia, ¿a qué temperatura en °C estaría la cocina? <span class="pts">[1 p]</span></p>
${eq('a) COP = Qf / W = 5400 / 1800 = 3<br>b) Qc = Qf + W = 5400 + 1800 = 7200 kJ<br>c) Tf = −3 + 273,15 = 270,15 K<br>   COP = Tf / (Tc − Tf) → Tc = Tf · (1 + 1/COP) = 270,15 · (1 + 1/3) = 360,2 K<br>   t = 360,2 − 273,15 ≈ 87 °C')}
<p class="muted">Comentario: con la cocina a 27 °C el COP máximo sería 270,15/30 ≈ 9; el real de 3 es solo un 33 % del ideal.</p>`)}
${det('Problema 3 · Bomba de calor',`
<p>Una bomba de calor entrega 12 kW de calefacción a una vivienda a 21 °C con el exterior a 5 °C. Calcula: a) el COP máximo; b) la potencia eléctrica mínima; c) la potencia y el coste de 8 h de funcionamiento a 0,18 €/kWh si su COP real es el 45 % del máximo.</p>
${eq('Tc = 294,15 K     Tf = 278,15 K     Tc − Tf = 16 K<br>a) COPBC,máx = Tc/(Tc − Tf) = 294,15/16 ≈ 18,4<br>b) Pmín = Q̇c / COPBC,máx = 12 / 18,4 ≈ 0,65 kW<br>c) COP real = 0,45 · 18,4 ≈ 8,27 → P = 12 / 8,27 ≈ 1,45 kW<br>   E = 1,45 kW · 8 h = 11,6 kWh → coste = 11,6 · 0,18 ≈ 2,09 €')}`)}
${det('Problema 4 · Motor de tres cilindros (opción b, estilo PAU)',`
<p>Un motor alternativo de 3 cilindros tiene D = 72 mm, L = 82 mm y relación de compresión 10,5 : 1. Calcula: a) la cilindrada total en cm³ <span class="pts">[0,75 p]</span>; b) el volumen de la cámara de combustión de un cilindro <span class="pts">[0,75 p]</span>; c) el par motor si da 55 kW a 5000 rpm <span class="pts">[1 p]</span>.</p>
${eq('a) Vd = π·D²·L/4 = π·72²·82/4 = 333 863 mm³ = 333,9 cm³<br>   Vt = z·Vd = 3 · 333,9 = 1001,6 cm³<br>b) Vc = Vd/(r − 1) = 333,9 / 9,5 = 35,1 cm³<br>c) ω = 2π·5000/60 = 523,6 rad/s<br>   M = P/ω = 55 000 / 523,6 = 105 N·m')}`)}
${det('Problema 5 · Consumo y rendimiento de un motor Diésel',`
<p>Un motor Diésel entrega 90 kW al eje y consume 24 L/h de gasóleo (ρ = 0,84 kg/L; PCI = 42 000 kJ/kg). Calcula: a) la potencia suministrada por el combustible; b) el rendimiento; c) el consumo específico en g/kWh.</p>
${eq('m = 24 · 0,84 = 20,16 kg/h<br>a) P(sum) = m·PCI / t = 20,16 · 42 000 / 3600 = 235,2 kW<br>b) η = P(útil)/P(sum) = 90 / 235,2 = 0,383 → 38,3 %<br>c) b = m / P(útil) = 20,16 / 90 = 0,224 kg/kWh = 224 g/kWh')}`)}
<p class="muted">En el apartado de retos, el <b>Simulacro PAU</b> genera ejercicios nuevos con este mismo formato (opción a y opción b) y los corrige.</p>`,go:{tab:'retos',l:'Ir a Retos y test',quiz:'evau'}},
/* ---------- 17 ---------- */
{id:'modelos',g:7,t:'Ejercicios de los modelos oficiales de la UCLM',html:()=>`
<p>Estos seis ejercicios usan los <b>datos de los ejercicios de C.2 publicados por la UCLM</b> (modelos de 2023-24 y 2025-26). Los enunciados están reformulados y las soluciones son <b>elaboración propia</b>, no las oficiales. Usamos 273 K = 0 °C; si el enunciado de tu examen da otro valor, usa el suyo.</p>
${det('Modelo 2023-24 · Máquina de vapor real (fracción de Carnot)',`<p><b>Enunciado.</b> Una máquina de vapor trabaja entre 27 °C y 327 °C, cede 8000 cal al foco frío y su rendimiento es el 65 % del de Carnot. Calcula el rendimiento y el calor absorbido del foco caliente.</p>
${eq('Tf = 27 + 273 = 300 K      Tc = 327 + 273 = 600 K<br>ηC = 1 − 300/600 = 0,5      η = 0,65 · 0,5 = 0,325  (32,5 %)<br>η = 1 − Qf/Qc  ⇒  Qc = Qf/(1 − η) = 8000/0,675 = 11 852 cal ≈ 49,5 kJ (1 cal = 4,18 J)<br>W = Qc − Qf = 3852 cal ≈ 16,1 kJ      (comprobación: W/Qc = 0,325)')}
${ev('una máquina real rinde <b>menos</b> que Carnot: calcula siempre primero ηC y después aplica la fracción.')}`)}
${det('Modelo 2023-24 · Congelador de Carnot',`<p><b>Enunciado.</b> Un congelador funciona como máquina frigorífica de Carnot con una potencia de 145 W y mantiene su interior a −18 °C con una eficiencia de 7,5. Calcula la temperatura ambiente, el calor extraído del interior y el calor cedido al exterior (por segundo).</p>
${eq('Tf = −18 + 273 = 255 K<br>COP = Tf/(Tc − Tf)  ⇒  Tc = Tf·(1 + 1/COP) = 255 · 1,1333 = 289 K = 16 °C<br>Qf = COP · W = 7,5 · 145 = 1087,5 J/s<br>Qc = Qf + W = 1087,5 + 145 = 1232,5 J/s')}
${tip('Aquí 145 W es potencia: los calores salen en J/s (W). En una hora serían ×3600.')}`)}
${det('Modelo 2023-24 · Máquina térmica ideal',`<p><b>Enunciado.</b> Una máquina térmica ideal trabaja entre 200 °C y 50 °C. Calcula su rendimiento y la temperatura del foco caliente que daría un rendimiento del 50 %.</p>
${eq('Tc = 473 K      Tf = 323 K<br>η = 1 − 323/473 = 0,317  (31,7 %)<br>η = 0,5 = 1 − Tf/Tc′  ⇒  Tc′ = Tf/(1 − 0,5) = 646 K = 373 °C')}
${warn('Para mejorar el rendimiento hay que subir Tc (o bajar Tf). Mantén Tf fijo cuando el enunciado no diga lo contrario.')}`)}
${det('Modelo 2023-24 · Motor de cuatro tiempos (cilindro, relación de compresión, par y trabajo)',`<p><b>Enunciado.</b> Un motor de combustión interna tiene un pistón de 80 mm de diámetro, una carrera de 160 mm y una cámara de combustión de 75 cm³. Calcula el volumen del cilindro y la relación de compresión. Si es de 4 tiempos y desarrolla 100 kW a 4000 rpm, calcula el par motor y el trabajo en 1 hora.</p>
${eq('Vd = π·D²·L/4 = π·8²·16/4 = 804 cm³      (volumen desplazado por el pistón)<br>r = (Vc + Vd)/Vc = (75 + 804)/75 = 11,7<br>ω = 2π·4000/60 = 418,9 rad/s      M = P/ω = 100 000/418,9 = 238,7 N·m<br>W = P·t = 100 kW · 3600 s = 3,6·10⁸ J = 360 MJ  (= 100 kWh)')}
${tip('Si en tu examen «volumen del cilindro» se interpretara como Vd + Vc, serían 879 cm³. Explica qué estás calculando y usa D y L en cm.')}`)}
${det('Modelo 2025-26 · Refrigerador (opción a)',`<p><b>Enunciado.</b> Un refrigerador opera con una eficiencia de 2,5 y consume 750 W de potencia eléctrica; mantiene el interior a 4 °C. Calcula, en 90 s: a) la energía extraída del interior (1 punto); b) la energía liberada al exterior (0,5 puntos); c) la temperatura exterior si la eficiencia teórica fuese cuatro veces la real (1 punto).</p>
${eq('W = 750 · 90 = 67 500 J<br>a) Qf = COP · W = 2,5 · 67 500 = 168 750 J<br>b) Qc = Qf + W = 168 750 + 67 500 = 236 250 J<br>c) COP(teórico) = 4 · 2,5 = 10 ;  Tf = 4 + 273 = 277 K<br>COP = Tf/(Tc − Tf)  ⇒  Tc = Tf·(1 + 1/10) = 304,7 K ≈ 31,7 °C')}`)}
${det('Modelo 2025-26 · Motor de tres cilindros (opción b)',`<p><b>Enunciado.</b> Un motor de tres cilindros desarrolla 60 CV a 3500 rpm. Cada pistón tiene 55 mm de diámetro, la carrera es de 90 mm y la relación de compresión es 10:1. Calcula: a) la cilindrada del motor (0,75 puntos); b) el volumen de la cámara de combustión (0,75 puntos); c) el par motor (1 punto).</p>
${eq('a) Vd = π·5,5²·9/4 = 213,8 cm³ ;  Vt = 3 · 213,8 = 641,5 cm³<br>b) Vc = Vd/(r − 1) = 213,8/9 = 23,8 cm³  (por cilindro)<br>c) P = 60 · 735,5 = 44 130 W ;  ω = 2π·3500/60 = 366,5 rad/s<br>M = P/ω = 44 130/366,5 = 120,4 N·m')}
${ev('la cilindrada es del motor completo (z·Vd); el volumen de cámara se calcula por cilindro. Convierte CV a W antes de dividir por ω.')}`)}
<p class="muted">En Retos y test, el <b>Simulacro PAU</b> genera ejercicios nuevos con este estilo y los corrige.</p>`,go:{tab:'retos',l:'Ir a Retos y test',quiz:'evau'}},
/* ---------- 18 ---------- */
{id:'banco',g:7,t:'Banco de problemas tipo PAU (3 por laboratorio)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'evau'}},
/* ---------- 19 ---------- */
{id:'formulario',g:7,t:'Formulario y símbolos',html:()=>`
<p>Resumen de fórmulas. Todas las temperaturas de las fórmulas con cocientes deben estar en <b>kelvin</b>.</p>
${tbl(['Tema','Fórmulas'],[
['Primer principio','ΔU = Q − W · en un ciclo: W = Qc − Qf'],
['Gas ideal','p·V = n·R·T · R = 8,314 J/(mol·K) · cp − cv = R · γ = cp/cv'],
['Isócora','W = 0 · Q = n·cv·ΔT'],
['Isóbara','W = p·ΔV · Q = n·cp·ΔT'],
['Isoterma','ΔU = 0 · W = Q = n·R·T·ln(V₂/V₁)'],
['Adiabática','Q = 0 · W = −ΔU · p·V^γ = cte · T·V^(γ−1) = cte'],
['Motor térmico','η = W/Qc = 1 − Qf/Qc · Qc = W + Qf'],
['Frigorífica','COPF = Qf/W · Qc = Qf + W'],
['Bomba de calor','COPBC = Qc/W · COPBC = COPF + 1'],
['Carnot','ηC = 1 − Tf/Tc · Qc/Tc = Qf/Tf · COPF,C = Tf/(Tc − Tf) · COPBC,C = Tc/(Tc − Tf)'],
['Otto / Diésel (ampliación)','η(Otto) = 1 − 1/r^(γ−1) · η(Diésel) = 1 − (1/r^(γ−1))·(rc^γ − 1)/(γ·(rc − 1))'],
['Geometría','Vd = π·D²·L/4 · Vt = z·Vd · r = (Vc + Vd)/Vc · Vc = Vd/(r − 1)'],
['Prestaciones','ω = 2π·n/60 · P = M·ω · E = P·t · η = P(útil)/P(sum) · E(sum) = m·PCI'],
['Frecuencia de ciclos','4T: f = n/120 · 2T: f = n/60']])}
<h4>Símbolos</h4>
${tbl(['Símbolo','Significado','Unidad SI'],[['Tc, Tf','Temperatura del foco caliente y del foco frío','K'],['Qc, Qf','Calor cedido por el foco caliente al motor / intercambiado con el foco frío','J'],['W','Trabajo','J'],['η','Rendimiento','— (o %)'],['COP','Coeficiente de operación o eficiencia','—'],['p, V, T','Presión, volumen, temperatura','Pa, m³, K'],['γ','Coeficiente adiabático cp/cv','—'],['D, L, z','Diámetro, carrera y número de cilindros','m, m, —'],['r, rc','Relación de compresión y de corte','—'],['n, ω','Velocidad de giro (rpm) y velocidad angular (rad/s)','rpm, rad/s'],['M, P','Par motor y potencia','N·m, W'],['PCI','Poder calorífico inferior','J/kg']])}
${tip('Imprime esta página o guárdala como PDF para tenerla a mano. Repítelas con los tests hasta que te salgan sin mirar.')}`}
];
/* ---------- Estado y UI ---------- */
return {GRP,SABERES,SEC};
};
