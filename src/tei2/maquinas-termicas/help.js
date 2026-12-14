/* ===== Ayuda didáctica · textos del laboratorio ===== */
LAB.help=(function(){
/* Glosario de variables: id del control → ficha */
const V={
 qin:{n:'Calor recibido',s:'Qc',u:'kJ',c:'q',t:'Energía que el motor toma del foco caliente (la combustión, la caldera…). Es lo que “pagas” en combustible.'},
 qout:{n:'Calor cedido',s:'Qf',u:'kJ',c:'q',t:'Energía que el motor expulsa al foco frío (escape, radiador, ambiente). Nunca puede ser cero en una máquina real.'},
 mTH:{n:'Temperatura del foco caliente',s:'TH',u:'K',c:'t',t:'Temperatura de la fuente de calor. Se usa para calcular el límite de Carnot. Debe estar en kelvin.'},
 mTC:{n:'Temperatura del foco frío',s:'TC',u:'K',c:'t',t:'Temperatura del ambiente o sumidero al que se cede el calor. Cuanto más baja, mayor es el rendimiento máximo posible.'},
 W:{n:'Trabajo útil',s:'W',u:'kJ',c:'w',t:'Energía mecánica que entrega la máquina en un ciclo: W = Qc − Qf.',out:1},
 eta:{n:'Rendimiento',s:'η',u:'%',c:'e',t:'Fracción del calor recibido que se convierte en trabajo: η = W / Qc. Siempre es menor que 1 (100 %).',out:1},
 cycleType:{n:'Ciclo termodinámico',s:'—',u:'',c:'n',t:'Otto: calor a volumen constante (gasolina). Diésel: calor a presión constante. Carnot: el ciclo ideal de máximo rendimiento. Transformaciones: una sola evolución del gas para estudiarla aislada.'},
 gasSel:{n:'Gas de trabajo',s:'γ',u:'',c:'n',t:'Elige un gas típico. Cada gas tiene un γ distinto: aire 1,40; monoatómico (He, Ar) 1,67; CO₂ 1,29.'},
 gamma:{n:'Coeficiente adiabático',s:'γ',u:'—',c:'e',t:'γ = cp/cv. Indica cuánto se calienta un gas al comprimirlo sin intercambiar calor. A mayor γ, mayor rendimiento en Otto.'},
 compression:{n:'Relación de compresión',s:'r',u:'—',c:'p',t:'r = Vmáx / Vmín: cuántas veces se reduce el volumen al comprimir. En Otto, subir r aumenta η, pero favorece el “picado”.'},
 heatQ:{n:'Calor aportado',s:'Qc',u:'J',c:'q',t:'Calor que recibe el gas durante la combustión (ciclo Otto). Más calor ⇒ más presión y temperatura máximas y más trabajo.'},
 cutoff:{n:'Relación de corte',s:'rc',u:'—',c:'q',t:'rc = V3/V2: cuánto se expande el gas mientras se inyecta y quema el combustible a presión constante (Diésel).'},
 carnotTH:{n:'Foco caliente',s:'TH',u:'K',c:'q',t:'Temperatura de la isoterma de expansión (donde entra el calor).'},
 carnotTC:{n:'Foco frío',s:'TC',u:'K',c:'p',t:'Temperatura de la isoterma de compresión (donde se cede el calor).'},
 carnotRe:{n:'Relación de expansión isoterma',s:'V2/V1',u:'—',c:'e',t:'Cuánto se expande el gas durante la isoterma caliente. Cambia el tamaño del ciclo y el trabajo, pero no el rendimiento.'},
 transType:{n:'Transformación',s:'—',u:'',c:'n',t:'Isoterma (T = cte), adiabática (Q = 0), isócora (V = cte) o isobara (p = cte).'},
 transRatio:{n:'Razón de volumen',s:'ρ',u:'—',c:'e',t:'Relación entre el volumen inicial y el final de la transformación (o entre temperaturas en la isócora).'},
 tc:{n:'Foco caliente',s:'Tc',u:'K',c:'q',t:'Temperatura de la fuente de calor, en kelvin. Si te dan °C, súmale 273,15.'},
 tf:{n:'Foco frío',s:'Tf',u:'K',c:'p',t:'Temperatura del sumidero de calor, en kelvin.'},
 carnotEta:{n:'Rendimiento de Carnot',s:'ηC',u:'%',c:'w',t:'ηC = 1 − Tf/Tc. Es el máximo teórico: ninguna máquina real que trabaje entre esas temperaturas puede superarlo.',out:1},
 qf:{n:'Calor extraído del foco frío',s:'Qf',u:'kJ',c:'p',t:'Calor que la máquina retira del recinto frío (interior del frigorífico, exterior de la casa en una bomba de calor).'},
 wf:{n:'Trabajo consumido',s:'W',u:'kJ',c:'w',t:'Energía eléctrica o mecánica que gasta el compresor. Es lo que pagas en la factura.'},
 qc:{n:'Calor cedido al foco caliente',s:'Qc',u:'kJ',c:'q',t:'Qc = Qf + W. Es el calor que sale por el condensador (cocina, calefacción de la casa).',out:1},
 copf:{n:'COP frigorífico',s:'COPF',u:'—',c:'p',t:'COPF = Qf / W. Cuánto calor retiras por cada julio de trabajo.',out:1},
 copb:{n:'COP bomba de calor',s:'COPBC',u:'—',c:'q',t:'COPBC = Qc / W = COPF + 1. Cuánto calor entregas por cada julio de trabajo.',out:1},
 fTf:{n:'Temperatura del foco frío',s:'Tf',u:'K',c:'p',t:'Temperatura del recinto del que se extrae calor (interior del frigorífico o aire exterior).'},
 fTc:{n:'Temperatura del foco caliente',s:'Tc',u:'K',c:'q',t:'Temperatura a la que se cede el calor (cocina, interior de la casa).'},
 fGoal:{n:'Objetivo de la máquina',s:'—',u:'',c:'n',t:'Frigorífico: te interesa el calor extraído Qf. Bomba de calor: te interesa el calor entregado Qc. Es el mismo ciclo, mirado desde dos objetivos.'},
 fsType:{n:'Tipo de motor',s:'—',u:'',c:'n',t:'Otto (gasolina): chispa y mezcla aire-combustible. Diésel (gasóleo): se comprime solo aire y el combustible se autoenciende al inyectarse.'},
 fsR:{n:'Relación de compresión',s:'r',u:'—',c:'p',t:'Relación entre el volumen del cilindro en el PMI y en el PMS. Los Diésel usan valores más altos que los Otto.'},
 diam:{n:'Diámetro del cilindro (calibre)',s:'D',u:'mm',c:'p',t:'Diámetro interior del cilindro. Se mide en mm pero la cilindrada se expresa en cm³: ¡convierte!'},
 stroke:{n:'Carrera',s:'L',u:'mm',c:'e',t:'Distancia que recorre el pistón entre el PMS y el PMI. Es el doble del radio de la manivela.'},
 cyl:{n:'Número de cilindros',s:'z',u:'',c:'n',t:'Cilindrada total = z · Vu.'},
 vu:{n:'Volumen desplazado (cilindrada unitaria)',s:'Vu',u:'cm³',c:'p',t:'Volumen que barre el pistón entre PMS y PMI: Vu = (π·D²/4)·L.'},
 vc:{n:'Volumen de la cámara de combustión',s:'Vc',u:'cm³',c:'q',t:'Volumen que queda sobre el pistón en el PMS. Cuanto menor es, mayor es la relación de compresión.'},
 torque:{n:'Par motor',s:'M',u:'N·m',c:'e',t:'Momento de la fuerza que el motor ejerce en el cigüeñal.'},
 rpm:{n:'Velocidad de giro',s:'n',u:'rpm',c:'t',t:'Revoluciones por minuto. Para calcular se pasa a rad/s: ω = 2π·n/60.'},
 celsius:{n:'Temperatura en grados Celsius',s:'t',u:'°C',c:'e',t:'Se convierte a kelvin sumando 273,15. Un salto de 1 °C equivale a un salto de 1 K.'}
};
/* Entradas de glosario de las tarjetas KPI de la simulación 2 (por texto de etiqueta) */
const KPI={
 'Rendimiento térmico':{n:'Rendimiento térmico',s:'η',t:'Trabajo neto dividido por el calor absorbido: η = W / Qc.'},
 'Límite de Carnot':{n:'Límite de Carnot',s:'ηC',t:'Máximo rendimiento posible entre la temperatura máxima y la mínima del ciclo: 1 − Tmín/Tmáx.'},
 'Eficiencia 2ª ley':{n:'Eficiencia de segunda ley',s:'η/ηC',t:'Qué parte del máximo teórico consigue el ciclo. 100 % solo lo alcanza un ciclo reversible de Carnot.'},
 'Trabajo neto':{n:'Trabajo neto',s:'W',t:'Área encerrada por el ciclo en el diagrama P-V (∮ p·dV).'},
 'Presión máxima':{n:'Presión máxima',s:'Pmáx',t:'La mayor presión del ciclo; determina la resistencia que necesita el motor.'},
 'Temperatura máxima':{n:'Temperatura máxima',s:'Tmáx',t:'La temperatura más alta del gas; limita los materiales y favorece la formación de NOx.'},
 'Presión media efectiva':{n:'Presión media efectiva',s:'PME',t:'Presión constante equivalente que daría el mismo trabajo en una carrera: PME = W / Vu.'},
 'Calor absorbido / cedido':{n:'Balance de calor',s:'Qc / Qf',t:'Calor que entra y calor que sale. En el ciclo W = Qc − Qf.'}
};

const THEO={motor:'maquinas',ciclos:'transf',carnot:'carnot',frio:'frigo',cuatro:'cuatro',calculos:'geom'};
const H={
motor:{icon:'🔥',title:'Simulación 1 · Motor térmico',
 intro:`<p>Un motor térmico toma calor de un foco caliente, convierte una parte en trabajo y cede el resto a un foco frío. Esta simulación te deja elegir cuánto calor entra y cuánto sale, y calcula el trabajo y el rendimiento.</p>
 <h4>Cómo usarla</h4><ol><li>Mueve <b>Qcaliente</b> y <b>Qfrío</b> y mira cómo cambia el diagrama de flujo de energía (flechas más gruesas = más energía).</li><li>Observa el balance <b>Qc = W + Qf</b> junto al diagrama.</li><li>Cambia <b>TH</b> y <b>TC</b> y comprueba si tu motor respeta el límite de Carnot.</li></ol>
 <div class="tip">💡 Prueba: deja Qc fijo y baja Qf hasta casi cero. El rendimiento sube… pero el simulador te avisa de que supera a Carnot: es imposible.</div>`,
 vars:['qin','qout','mTH','mTC','W','eta'],
 tech:`<h4>Modelo</h4><p>Se aplica el primer principio a un ciclo completo. Al volver al estado inicial, la energía interna no cambia (ΔU = 0), de modo que el trabajo neto es la diferencia entre calor absorbido y cedido.</p>
 <div class="eqb">ΔU = 0 ⇒ W = Qc − Qf<br>η = W / Qc = 1 − Qf / Qc</div>
 <h4>Límite del segundo principio</h4><p>Con focos a TH y TC, ningún motor supera el de Carnot:</p><div class="eqb">η ≤ ηC = 1 − TC / TH   (temperaturas en K)</div>
 <p>Si tu combinación de Qc y Qf da η &gt; ηC, el simulador marca “imposible”: violaría el enunciado de Kelvin-Planck.</p>
 <div class="warn">⚠ Qf = 0 daría η = 100 %: no existe ningún motor así (Kelvin-Planck). Los motores reales rondan 25–40 % (gasolina), 35–45 % (Diésel) y hasta 60 % en ciclos combinados.</div>
 <h4>Hipótesis</h4><ul><li>Régimen cíclico estacionario, sin pérdidas mecánicas ni de fricción.</li><li>Los flujos Qc, Qf y W se toman como magnitudes positivas (convenio de máquinas).</li></ul>`},
ciclos:{icon:'📈',title:'Simulación 2 · Ciclos P-V y T-S',
 intro:`<p>Aquí ves un ciclo termodinámico desde tres puntos de vista a la vez: el gas moviéndose en el cilindro, el diagrama <b>P-V</b> (presión-volumen) y el diagrama <b>T-S</b> (temperatura-entropía). El punto rojo recorre ambos diagramas sincronizado con el pistón.</p>
 <h4>Cómo usarla</h4><ol><li>Elige un ciclo: <b>Otto</b>, <b>Diésel</b>, <b>Carnot</b> o una <b>transformación aislada</b>.</li><li>Ajusta r, γ y el calor y mira las tarjetas de resultados (η, Carnot, PME…).</li><li>Activa <b>Sombrear calor / trabajo</b>: el área del P-V es el trabajo; la del T-S, el calor.</li><li>Arrastra la barra <b>Posición en el ciclo</b> para recorrerlo paso a paso.</li></ol>
 <div class="tip">💡 Pulsa ⓘ junto a cada control, o toca una tarjeta de resultados, para ver qué significa.</div>`,
 vars:['cycleType','gasSel','gamma','compression','heatQ','cutoff','carnotTH','carnotTC','carnotRe','transType','transRatio'],
 tech:`<h4>Modelo de aire estándar</h4><p>El fluido es un gas ideal con calores específicos constantes y masa fija; la combustión se sustituye por un aporte de calor externo y el escape por un rechazo de calor. Estado 1: P₀ = 101 325 Pa, T₀ = 300 K, Vmáx = 0,5 L; R = 287,05 J/(kg·K).</p>
 <div class="eqb">p·V = m·R·T      cv = R/(γ−1)      cp = γ·R/(γ−1)</div>
 <h4>Ciclos</h4><ul><li><b>Otto:</b> 1→2 compresión adiabática · 2→3 calor a V = cte · 3→4 expansión adiabática · 4→1 calor cedido a V = cte.<div class="eqb">η = 1 − 1/r^(γ−1)</div></li>
 <li><b>Diésel:</b> el calor entra a p = cte (2→3), con relación de corte rc.<div class="eqb">η = 1 − (1/r^(γ−1))·(rc^γ − 1)/(γ·(rc − 1))</div></li>
 <li><b>Carnot:</b> dos isotermas y dos adiabáticas.<div class="eqb">η = 1 − TC/TH ; Qc = m·R·TH·ln(V2/V1)</div></li></ul>
 <h4>Transformaciones</h4><div class="eqb">Adiabática: p·V^γ = cte ; T·V^(γ−1) = cte<br>Isoterma: W = m·R·T·ln(V2/V1) ; Isobara: W = p·ΔV</div>
 <h4>Entropía</h4><div class="eqb">S − S₁ = m·( cv·ln(T/T₁) + R·ln(V/V₁) )</div>
 <p>Referida al estado 1. En T-S las adiabáticas reversibles son verticales (ΔS = 0) y las isotermas horizontales (Q = T·ΔS). El área del ciclo en T-S es Q neto = W neto.</p>
 <div class="warn">⚠ Es un modelo ideal: un motor real tiene fricción, pérdidas térmicas, combustión no instantánea y calores específicos que varían con T.</div>`},
carnot:{icon:'🌡️',title:'Simulación 3 · Límite de Carnot',
 intro:`<p>El ciclo de Carnot marca el techo teórico de cualquier motor: con dos focos a temperaturas dadas, ningún motor puede superar su rendimiento. Aquí moverás las temperaturas y verás cómo cambia ese límite, el ciclo en P-V / T-S y el flujo de energía.</p>
 <h4>Cómo usarla</h4><ol><li>Mueve <b>Tc</b> y <b>Tf</b>. Observa ηC.</li><li>Fíjate en el ciclo: sus dos isotermas están a Tc y Tf.</li><li>El flujo de energía supone un calor Qc = 1000 J y reparte el resto entre W y Qf.</li></ol>
 <div class="tip">💡 Compara: ¿qué mejora más el límite, subir Tc 100 K o bajar Tf 100 K?</div>`,
 vars:['tc','tf','carnotEta'],
 tech:`<h4>Rendimiento de Carnot</h4><div class="eqb">ηC = 1 − Tf / Tc      (T en kelvin)<br>Wmáx = Qc · ηC      Qf / Qc = Tf / Tc</div>
 <p>Surge de que, en un ciclo reversible, Qc/Tc = Qf/Tf (la entropía generada es cero). No depende del fluido de trabajo.</p>
 <h4>Etapas</h4><ul><li>1→2 Expansión isoterma a Tc: absorbe Qc.</li><li>2→3 Expansión adiabática: Tc → Tf.</li><li>3→4 Compresión isoterma a Tf: cede Qf.</li><li>4→1 Compresión adiabática: Tf → Tc.</li></ul>
 <div class="warn">⚠ Carnot es reversible, por tanto infinitamente lento y con potencia nula: sirve como referencia, no como motor práctico. ηC = 100 % exigiría Tf = 0 K (inalcanzable, tercer principio).</div>
 <p>Atención al error típico: usar °C. Con 327 °C y 27 °C hay que usar 600 K y 300 K: ηC = 50 %, no 91 %.</p>`},
frio:{icon:'❄️',title:'Simulación 4 · Frigorífico y bomba de calor',
 intro:`<p>Un frigorífico y una bomba de calor son <b>la misma máquina</b>: un motor térmico funcionando al revés. Consume trabajo para llevar calor de un sitio frío a otro caliente. Lo que cambia es lo que te interesa: enfriar (frigorífico) o calentar (bomba).</p>
 <h4>Cómo usarla</h4><ol><li>Cambia <b>Qf</b> y <b>W</b> y mira los dos COP.</li><li>En el panel inferior, ajusta las temperaturas Tf y Tc y el <b>objetivo</b> (frigorífico o bomba): se resalta la flecha útil.</li><li>Comprueba el veredicto: ¿tu COP respeta el máximo del ciclo de Carnot inverso?</li></ol>
 <div class="tip">💡 Un COP de 4 no “crea” energía: por cada 1 J de trabajo transportas 3 J de calor extra desde el exterior.</div>`,
 vars:['qf','wf','qc','copf','copb','fTf','fTc','fGoal'],
 tech:`<h4>Balance de energía (ΔU = 0)</h4><div class="eqb">Qc = Qf + W<br>COPF = Qf / W<br>COPBC = Qc / W = COPF + 1</div>
 <h4>Límite de Carnot inverso</h4><div class="eqb">COPF,máx = Tf / (Tc − Tf)<br>COPBC,máx = Tc / (Tc − Tf)</div>
 <p>Cuanto menor es la diferencia de temperaturas, mayor es el COP: por eso una bomba de calor rinde mejor en climas suaves y con suelo radiante a baja temperatura.</p>
 <div class="warn">⚠ Si tu COP supera el máximo de Carnot entre Tf y Tc, el veredicto marca “imposible”: violaría el segundo principio (enunciado de Clausius). Los equipos reales alcanzan 30–60 % del máximo.</div>
 <h4>Ciclo real</h4><p>Compresor → condensador → válvula de expansión → evaporador. Una válvula inversora permite que el aire acondicionado funcione como frigorífico en verano y como bomba de calor en invierno.</p>`},
cuatro:{icon:'⚙️',title:'Simulación 5 · Motor de cuatro tiempos',
 intro:`<p>Un motor alternativo de cuatro tiempos necesita <b>dos vueltas del cigüeñal (720°)</b> para completar un ciclo: admisión, compresión, expansión (combustión) y escape. Solo la expansión produce trabajo.</p>
 <h4>Cómo usarla</h4><ol><li>Elige <b>Otto</b> o <b>Diésel</b> y observa la chispa o la inyección.</li><li>Fíjate en las válvulas: cuándo se abre cada una.</li><li>Sigue el diagrama indicador P-V mientras gira el cigüeñal y cambia la relación de compresión.</li><li>Usa <b>+30°</b> o la velocidad 0,25× para estudiar una fase.</li></ol>
 <div class="tip">💡 El color del gas indica su temperatura: azul/verde frío, naranja/rojo caliente.</div>`,
 vars:['fsType','fsR'],
 tech:`<h4>Cinemática biela-manivela</h4><p>El pistón no se mueve de forma senoidal: su posición depende de la longitud de la biela. En la simulación se usa una relación biela/manivela de 3,5 y el ángulo se resuelve numéricamente.</p>
 <div class="eqb">x(θ) = R·(1 − cosθ) + L − √(L² − R²·sin²θ)    (L = biela, R = manivela)<br>Carrera = 2·R</div>
 <h4>Fases (720°)</h4><ul><li>0–180° Admisión (≈ p₁, válvula de admisión abierta).</li><li>180–360° Compresión adiabática.</li><li>360–540° Combustión + expansión.</li><li>540–720° Escape.</li></ul>
 <h4>Potencia indicada</h4><div class="eqb">Pi = PME · Vt · n / (2·60)   (el 2 es porque hay una expansión cada 2 vueltas)</div>
 <div class="warn">⚠ En el modelo ideal la admisión y el escape se dibujan en la misma línea a P ≈ P₁. En el motor real hay un “lazo de bombeo” y las válvulas se abren con avance y cierran con retraso (diagrama de distribución).</div>`},
calculos:{icon:'🧮',title:'Calculadora técnica',
 intro:`<p>Cuatro herramientas para resolver los cálculos típicos del tema, con <b>el desarrollo paso a paso</b> debajo de cada tarjeta. Los resultados cambian mientras escribes.</p>
 <h4>Cómo usarla</h4><ol><li>Cambia un dato: el resultado y los pasos se actualizan al instante.</li><li>Lee los pasos: muestran conversión de unidades, fórmula, sustitución y resultado.</li><li>Comprueba con tu propio cálculo a mano.</li></ol>
 <div class="tip">💡 Error más habitual: mezclar mm y cm. El diámetro viene en mm, pero la cilindrada se da en cm³ (1 cm³ = 1000 mm³).</div>`,
 vars:['diam','stroke','cyl','vu','vc','torque','rpm','celsius'],
 tech:`<h4>Fórmulas</h4><div class="eqb">Vu = (π·D²/4)·L      Vt = z·Vu<br>r = (Vu + Vc) / Vc      Vc = Vu / (r − 1)<br>ω = 2π·n / 60      P = M·ω      1 CV = 735,5 W<br>T(K) = t(°C) + 273,15</div>
 <h4>Unidades</h4><ul><li>1 cm³ = 1000 mm³ · 1 L = 1000 cm³.</li><li>La potencia sale en W; divide entre 1000 para kW y entre 735,5 para CV.</li><li>El par se expresa en N·m y la velocidad en rpm (se convierte a rad/s).</li></ul>`},
teoria:{icon:'📖',title:'Recorrido teórico · C.2',
 intro:`<p>Recorrido por el módulo <b>C.2 Máquinas térmicas</b> de Tecnología e Ingeniería II, pensado para la PAU de Castilla-La Mancha. Tiene explicación, fórmulas, esquemas y problemas resueltos.</p><ol><li>Empieza por la <b>ficha de la materia</b> y el <b>mapa de saberes</b>.</li><li>Sigue el índice en orden o salta al apartado que necesites.</li><li>Marca cada apartado como <b>estudiado</b> para ver tu progreso.</li><li>Usa los botones de cada apartado para ir al laboratorio y al test.</li></ol><div class="tip">💡 Las cajas rojas “Ojo en la PAU” resumen los criterios de corrección que afectan a cada tema.</div>`,
 vars:[],
 tech:`<p>Los saberes básicos y los criterios de la prueba proceden de la información de la materia publicada por la UCLM (cursos 2025-26 y 2026-27). Los apartados marcados como <b>Ampliación</b> van más allá de los saberes de C.2.</p><p>Las fórmulas usan la notación Tc, Qc, Tf, Qf y W. Consulta siempre el documento vigente de tu convocatoria.</p>`},
retos:{icon:'🏆',title:'Retos y test',
 intro:`<p>Aquí pones a prueba lo aprendido. Hay un <b>test de al menos 10 preguntas por laboratorio</b>, <b>retos de cálculo</b> con datos aleatorios (cada vez distintos) y una <b>prueba general</b> que mezcla todos los laboratorios.</p>
 <ol><li>Elige un laboratorio arriba.</li><li>Haz el test: recibes la explicación tras cada respuesta.</li><li>Resuelve los retos numéricos: se admite un pequeño margen de error (1 %).</li><li>Termina con la prueba general.</li></ol>
 <div class="tip">💡 Tu mejor nota por laboratorio se guarda en este dispositivo.</div>`,
 vars:[],
 tech:`<p>Las preguntas se mezclan en cada intento, igual que el orden de las respuestas. Los retos generan datos nuevos con el botón “Nuevo reto”.</p><p>Puntuación: nota sobre 10 = aciertos / preguntas · 10.</p>`}
};

/* ===== UI ===== */
return {V,KPI,THEO,H};
})();
