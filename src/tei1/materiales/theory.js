/* ===== Recorrido teórico B · Materiales y fabricación ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const GRP=['Punto de partida','Los materiales','Selección, sostenibilidad y calidad','Fabricación y seguridad','Práctica y consulta'];
const SABERES=[
 ['Materiales técnicos: clasificación por familias','clasificacion','propiedades','propiedades','t'],
 ['Propiedades mecánicas, térmicas, eléctricas y ecológicas','propiedades','propiedades','propiedades','p'],
 ['Nuevos materiales','nuevos','propiedades','teoria','t'],
 ['Selección de materiales y aplicaciones características','seleccion','seleccion','seleccion','p'],
 ['Criterios de sostenibilidad y ciclo de vida del producto','sostenibilidad','ciclo','ciclo','p'],
 ['Metrología, normalización y control de calidad','calidad','calidad','calidad','p'],
 ['Técnicas de fabricación','tecnicas','fabricacion','teoria','t'],
 ['Prototipado rápido y bajo demanda. Fabricación digital','digital','fabricacion','fabricacion','p'],
 ['Normas de seguridad e higiene en el trabajo','seguridad','fabricacion','fabricacion','t']];
const SEC=[
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre el bloque B (<b>Materiales y fabricación</b>) de <b>Tecnología e Ingeniería I</b> en Castilla-La Mancha, con el ciclo de vida y el control de calidad del producto, que el currículo recoge en el saber A.02. Se relaciona con los criterios de evaluación de la competencia específica 2:</p>
<ul><li><b>2.1</b>: determinar el ciclo de vida de un producto, planificando y aplicando medidas de control de calidad en sus distintas etapas, con estrategias de mejora continua.</li>
<li><b>2.2</b>: seleccionar los materiales, tradicionales o de nueva generación, adecuados para fabricar productos de calidad, según sus características técnicas y con criterios de sostenibilidad.</li>
<li><b>2.3</b>: fabricar modelos o prototipos con las técnicas de fabricación más adecuadas y con los criterios técnicos y de sostenibilidad necesarios.</li></ul>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Es un laboratorio de <b>1.º de Bachillerato</b>: no hay prueba de acceso asociada, por lo que no incluye simulacro.</li>
<li>Los ensayos de tracción, dureza y resiliencia y los tratamientos térmicos se estudian en Tecnología e Ingeniería II. Aquí se trabajan la clasificación, las propiedades, la selección, la sostenibilidad, la calidad, la fabricación y la seguridad.</li>
<li>Las propiedades, precios y huellas de carbono de la tabla son <b>valores orientativos y redondeados</b> para comparar materiales. En un proyecto real se consulta la ficha técnica del fabricante.</li>
<li>El laboratorio divide los saberes en unidades didácticas como propuesta de trabajo, no como división oficial.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Familias y propiedades de los materiales (simulación 1).</li><li>Nuevos materiales.</li><li>Selección con criterios técnicos y de sostenibilidad (simulación 2).</li><li>Ciclo de vida y huella de carbono (simulación 3).</li><li>Calidad y metrología (simulación 4).</li><li>Técnicas de fabricación, fabricación digital y seguridad (simulación 5).</li><li>Cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa de saberes</h4><!--MAPA-->`,go:{tab:'propiedades',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'clasificacion',g:1,t:'Materiales técnicos: clasificación',html:()=>`
<p>Un <b>material técnico</b> es una materia prima transformada para fabricar productos. Se agrupan en familias con propiedades parecidas porque comparten el tipo de enlace y la estructura interna:</p>
${kf(FIG.familias(),'Las siete familias de materiales técnicos que usa el laboratorio.')}
${tbl(['Familia','Rasgos','Ejemplos y aplicaciones'],[
['Metales férreos','Hierro como base; resistentes, tenaces y baratos; se oxidan (salvo el inoxidable); magnéticos','Acero de construcción, inoxidable de cocina, fundición de bancadas'],
['Metales no férreos','Sin hierro; más ligeros (Al, Ti) o mejores conductores (Cu); resisten mejor la corrosión','Perfiles de aluminio, cables de cobre, implantes de titanio'],
['Polímeros termoplásticos','Se ablandan con el calor y se pueden remoldear: se reciclan fundiéndolos','Envases de PET y PEAD, carcasas de ABS, piezas impresas en PLA'],
['Polímeros termoestables','Curan de forma irreversible: no se funden, se queman','Resinas epoxi, baquelita de enchufes, matrices de compuestos'],
['Madera y derivados','Natural, renovable y anisótropa (sus propiedades dependen de la dirección de la fibra)','Estructuras, muebles, tableros contrachapados y de fibras'],
['Cerámicos y vidrios','Muy duros, rígidos y resistentes al calor, pero frágiles','Vidrio, porcelana, alúmina de aislantes y herramientas'],
['Materiales compuestos','Unión de una matriz y un refuerzo que suma lo mejor de cada uno','Fibra de vidrio de cascos de barco, fibra de carbono de bicicletas']])}
${tip('Los <b>materiales textiles</b> y los <b>pétreos</b> (piedra, hormigón) completan la clasificación habitual; no aparecen en la tabla del laboratorio porque no se usan en sus cálculos.')}`,go:{tab:'propiedades',l:'Comparar materiales en la Simulación 1',quiz:'propiedades'},k:'B.01'},
{id:'propiedades',g:1,t:'Propiedades de los materiales',html:()=>`
<p>Las <b>propiedades</b> describen cómo responde un material a las acciones externas. Las que más se usan para elegir un material son:</p>
${tbl(['Tipo','Propiedad','Qué indica'],[
['Física','Densidad ρ (kg/m³)','Masa por unidad de volumen: decide el peso de la pieza'],
['Mecánica','Módulo de elasticidad E (GPa)','Rigidez: cuánto se deforma bajo carga en la zona elástica'],
['Mecánica','Resistencia σ (MPa)','Tensión que soporta sin deformarse permanentemente (o sin romper, si es frágil)'],
['Mecánica','Dureza, tenacidad, fragilidad','Resistencia al rayado, energía que absorbe antes de romper, rotura sin deformación previa'],
['Térmica','Conductividad k (W/(m·K))','Facilidad para conducir el calor: disipadores frente a aislantes'],
['Eléctrica','Resistividad','Conductores (metales) frente a aislantes (polímeros, cerámicos)'],
['Química','Resistencia a la corrosión y a la oxidación','Durabilidad en el ambiente de trabajo'],
['Ecológica','Huella de CO₂, reciclabilidad, toxicidad','Impacto ambiental en todo el ciclo de vida']])}
<p>En la zona elástica la deformación es proporcional a la tensión (<b>ley de Hooke</b>):</p>
${eq('σ = F / A &nbsp;(MPa = N/mm²) &nbsp;·&nbsp; ε = ΔL / L₀ &nbsp;·&nbsp; σ = E · ε')}
<p>Muchas veces importa más la propiedad <b>por unidad de masa</b>: la <b>rigidez específica E/ρ</b> y la <b>resistencia específica σ/ρ</b>. El acero y el aluminio tienen casi la misma E/ρ (unos 26 MJ/kg): una pieza de aluminio igual de rígida pesa casi lo mismo, pero ocupa unas tres veces más volumen.</p>
${kf(FIG.ashby(),'Mapa de materiales: los grupos de cada familia ocupan zonas distintas del plano E–ρ.')}`,go:{tab:'propiedades',l:'Ver las propiedades en la Simulación 1',quiz:'propiedades'},k:'B.01'},
{id:'nuevos',g:1,t:'Nuevos materiales',html:()=>`
<p>Los <b>materiales de nueva generación</b> se diseñan para una función concreta o para reducir el impacto ambiental:</p>
${tbl(['Grupo','Ejemplos','Ventaja'],[
['Compuestos avanzados','Fibra de carbono con epoxi (CFRP), fibra de aramida','Resistencia específica muy alta: aeronáutica, deporte, automoción'],
['Bioplásticos','PLA (ácido poliláctico) de almidón de maíz o caña','Origen renovable; algunos son compostables en planta industrial'],
['Materiales inteligentes','Aleaciones con memoria de forma (níquel-titanio), piezoeléctricos, materiales electrocrómicos','Cambian de forma, generan tensión eléctrica o cambian de color ante un estímulo'],
['Nanomateriales','Grafeno, nanotubos de carbono, recubrimientos nanoestructurados','Propiedades eléctricas, mecánicas o superficiales excepcionales'],
['Biomateriales','Titanio y cerámicas biocompatibles, hidrogeles','Compatibles con los tejidos vivos: implantes y prótesis'],
['Metamateriales y espumas metálicas','Estructuras reticulares impresas en 3D','Ligereza y absorción de energía con geometrías diseñadas']])}
${warn('«Nuevo» no significa «sostenible». La fibra de carbono ahorra masa, pero su huella por kilo es alta y es difícil de reciclar; un bioplástico sólo es ventajoso si se gestiona bien al final de su vida.')}`,go:{tab:'propiedades',l:'Comparar el PLA y el CFRP',quiz:'teoria'},k:'B.01'},
{id:'seleccion',g:2,t:'Selección de materiales',html:()=>`
<p>Elegir un material es un proceso ordenado:</p>
<ol><li><b>Función</b>: qué debe hacer la pieza (soportar una carga, conducir el calor, aislar…).</li><li><b>Requisitos</b>: condiciones que no se pueden incumplir (resistencia, rigidez, temperatura, ambiente).</li><li><b>Objetivo</b>: lo que se quiere minimizar (masa, coste, huella).</li><li><b>Restricciones</b> de fabricación, de disponibilidad y de normativa. Por ejemplo, los materiales <b>frágiles</b> (vidrio, cerámicas) se descartan para piezas a tracción o flexión, porque rompen sin deformarse antes.</li></ol>
<p>Para un <b>tirante</b> de longitud L con una carga F, coeficiente de seguridad n y alargamiento máximo δ, la sección debe cumplir dos condiciones y se toma la mayor:</p>
${eq('A<sub>resistencia</sub> = n · F / σ &nbsp;·&nbsp; A<sub>rigidez</sub> = F · L / (E · δ) &nbsp;·&nbsp; A = máx(A<sub>r</sub>, A<sub>k</sub>) &nbsp;·&nbsp; m = ρ · A · L')}
<p>Para una <b>ménsula</b> de sección cuadrada b × b con la carga en el extremo:</p>
${eq('σ = 6·F·L / b³ ⇒ b<sub>r</sub> = ∛(6·n·F·L/σ) &nbsp;·&nbsp; flecha = 4·F·L³/(E·b⁴) ⇒ b<sub>k</sub> = ⁴√(4·F·L³/(E·δ))')}
${ev('Tirante de 2 m con 10 kN, n = 2 y δ = 1 mm: el acero necesita 95,24 mm² (manda la rigidez) y pesa 1,50 kg; el aluminio necesita 289,86 mm² y pesa 1,57 kg. En la ménsula de 500 mm con 200 N, el pino pesa 0,56 kg y el aluminio 1,15 kg: a flexión, la madera es muy eficiente.')}
<p>Para combinar varios objetivos se da un peso a cada uno y se puntúa cada material con su valor relativo al mejor. Cambiar los pesos cambia el ganador: la decisión depende de las prioridades del proyecto.</p>`,go:{tab:'seleccion',l:'Seleccionar en la Simulación 2',quiz:'seleccion'},k:'B.02'},
{id:'sostenibilidad',g:2,t:'Sostenibilidad y ciclo de vida del producto',html:()=>`
<p>El <b>ciclo de vida</b> de un producto recorre todas sus etapas: obtención de materias primas, diseño y fabricación, distribución y comercialización, uso y mantenimiento, y fin de vida (reutilización, reciclaje, valorización o vertedero). El <b>análisis de ciclo de vida</b> (ACV) cuantifica el impacto ambiental de cada etapa; aquí se usa un indicador sencillo, la <b>huella de carbono</b> en kg de CO₂ equivalente.</p>
${eq('Huella = m·[(1−r)·c + r·c·k<sub>rec</sub>] + m·e·f + (m/1000)·D·f<sub>T</sub> + P·h·años·f/1000 − m·r<sub>fin</sub>·c·(1−k<sub>rec</sub>)')}
${kf(FIG.acvEj(),'Carcasa de aluminio de 2 kg, mecanizada, que consume 20 W durante 1000 h al año y 5 años.')}
<p>Criterios de sostenibilidad al elegir un material y un proceso:</p>
<ul><li>Menos material (diseño ligero) y materiales de <b>menor huella</b> o <b>renovables</b>.</li><li><b>Contenido reciclado</b>: reciclar aluminio necesita sólo una pequeña parte de la energía que cuesta obtenerlo del mineral (en la tabla del laboratorio, su huella es un 7 % de la del primario).</li><li><b>Diseño para el desmontaje</b> y el reciclaje: evitar mezclas de materiales inseparables.</li><li>Procesos con <b>poco desperdicio</b> y fabricación cercana.</li><li>Productos <b>eficientes</b> en su uso, que suele ser la fase dominante de los aparatos eléctricos.</li></ul>
${tip('La <b>economía circular</b> resume estas ideas en reducir, reutilizar, reparar, reacondicionar, reciclar y recuperar, para que los materiales vuelvan al ciclo en lugar de acabar como residuo.')}`,go:{tab:'ciclo',l:'Calcular la huella en la Simulación 3',quiz:'ciclo'},k:'B.01'},
{id:'calidad',g:2,t:'Calidad, metrología y normalización',html:()=>`
<p>La <b>calidad</b> es el grado en que un producto cumple sus requisitos. Se planifica en todas las etapas del ciclo de vida (diseño, compras, fabricación, comercialización) y se mejora de forma continua con el ciclo <b>planificar, hacer, verificar y actuar</b>.</p>
<p>La <b>metrología</b> es la ciencia de la medida. Cada cota de un plano lleva una <b>tolerancia</b>: la pieza es válida si su medida queda entre el límite inferior (LSI) y el superior (LSS). Un <b>pie de rey</b> mide con una apreciación de 0,1, 0,05 o 0,02 mm gracias a su nonio:</p>
${eq('apreciación = 1 / n &nbsp;(mm) &nbsp;·&nbsp; lectura = L₀ + k · apreciación')}
${kf(FIG.nonioEj(),'Nonio de 20 divisiones: 23 mm en la regla y coincide la división 7, así que se leen 23,35 mm.')}
<p>En el <b>control estadístico</b> se mide una muestra y se calcula la capacidad del proceso:</p>
${eq('x̄ = Σx / n &nbsp;·&nbsp; s = √[Σ(x − x̄)² / (n − 1)] &nbsp;·&nbsp; Cp = (LSS − LSI) / 6s &nbsp;·&nbsp; Cpk = mín(LSS − x̄, x̄ − LSI) / 3s')}
${kf(FIG.histEj(),'Muestra de 30 ejes de 20 ± 0,05 mm con σ = 0,01 mm.')}
${tbl(['Cpk','Interpretación habitual'],[['≥ 1,33','Proceso capaz'],['1 a 1,33','Proceso justo: hay que vigilarlo'],['< 1','Proceso no capaz: produce piezas fuera de tolerancia']])}
<p>La <b>normalización</b> fija reglas comunes (dimensiones, ensayos, representación, gestión). En España las normas son <b>UNE</b>; en Europa, <b>EN</b>, y en el mundo, <b>ISO</b>. La familia ISO 9000 trata de la gestión de la calidad.</p>`,go:{tab:'calidad',l:'Controlar una serie en la Simulación 4',quiz:'calidad'}},
{id:'tecnicas',g:3,t:'Técnicas de fabricación',html:()=>`
${tbl(['Grupo','Técnicas','Uso típico'],[
['Conformación por moldeo','Fundición en arena o en coquilla, moldeo por inyección, soplado, extrusión','Piezas de forma compleja; grandes series de plástico'],
['Conformación por deformación','Laminación, forja, estampación, plegado, embutición','Chapas, perfiles y piezas metálicas resistentes'],
['Arranque de material','Torneado, fresado, taladrado, corte por láser, por chorro de agua o por plasma','Precisión y acabado; piezas únicas o series cortas'],
['Fabricación aditiva','Impresión 3D por extrusión (FDM), resina (SLA), sinterizado de polvo (SLS)','Prototipos, piezas a medida y geometrías imposibles por otros medios'],
['Unión','Soldadura, remachado, atornillado, adhesivos, encajes','Montaje de conjuntos']])}
<p>La técnica se elige por el <b>material</b>, la <b>geometría</b>, la <b>precisión</b>, el <b>número de piezas</b> y el <b>coste</b>. Con un coste fijo C<sub>f</sub> (utillaje, molde, programación) y un coste por pieza c<sub>u</sub>, el coste total es C = C<sub>f</sub> + c<sub>u</sub>·N, y dos técnicas cuestan lo mismo en el <b>punto de equilibrio</b>:</p>
${eq('N* = (C<sub>f2</sub> − C<sub>f1</sub>) / (c<sub>u1</sub> − c<sub>u2</sub>)')}
${kf(FIG.eqEj(),'Impresión 3D frente a moldeo por inyección para una pieza pequeña (costes orientativos).')}`,go:{tab:'fabricacion',l:'Comparar técnicas en la Simulación 5',quiz:'fabricacion'},k:'B.03'},
{id:'digital',g:3,t:'Prototipado rápido y fabricación digital',html:()=>`
<p>La <b>fabricación digital</b> parte de un modelo CAD y lo convierte en instrucciones para la máquina (CAM): código G para una fresadora o una impresora, vectores para una cortadora láser. Permite el <b>prototipado rápido</b> (probar un diseño en horas) y la <b>fabricación bajo demanda</b> (sólo lo que se pide, sin almacén, a veces cerca del cliente).</p>
<p>En la impresión 3D por extrusión (<b>FDM</b>), el programa de laminado divide la pieza en capas, imprime las paredes macizas y el interior con un relleno parcial. Un modelo sencillo del material que se gasta:</p>
${eq('V<sub>paredes</sub> ≈ mín(V, S · perímetros · ancho) &nbsp;·&nbsp; V<sub>impreso</sub> = V<sub>paredes</sub> + (V − V<sub>paredes</sub>) · relleno &nbsp;·&nbsp; t = V<sub>impreso</sub> / caudal')}
${kf(FIG.capasEj(),'Prisma de 40 × 20 × 10 mm con capas de 0,2 mm.')}
${tbl(['Parámetro','Si aumenta…'],[['Relleno','Más resistencia, más material y más tiempo'],['Altura de capa','Menos tiempo, peor acabado y escalonado visible'],['Perímetros','Paredes más resistentes, más material'],['Orientación','Cambia la resistencia: las capas se separan con más facilidad que el hilo']])}
${tip('Diseñar para fabricar: evitar voladizos de más de unos 45º sin soporte, apoyar la pieza sobre su cara más grande y dejar holguras de unas décimas entre piezas que encajan.')}`,go:{tab:'fabricacion',l:'Presupuestar una impresión en la Simulación 5',quiz:'fabricacion'},k:'B.03'},
{id:'seguridad',g:3,t:'Seguridad e higiene en el trabajo',html:()=>`
<p>Toda actividad de fabricación tiene <b>riesgos</b> que se previenen en este orden: eliminarlos en el diseño del proceso, protegerse con medidas colectivas (carcasas, extracción, enclavamientos) y, por último, con <b>equipos de protección individual</b> (EPI).</p>
${tbl(['Riesgo','Ejemplos','Prevención'],[
['Mecánico','Atrapamiento, cortes, proyección de virutas','Carcasas, pelo recogido, sin prendas sueltas ni guantes cerca de piezas que giran, gafas'],
['Térmico','Boquillas, cama caliente, soldador','Soportes, esperar a que se enfríe, guantes adecuados'],
['Químico','Vapores, polvo, resinas, humos del láser','Ventilación y extracción, mascarilla con filtro, guantes de nitrilo, ficha de seguridad'],
['Eléctrico','Contacto con partes en tensión','Equipos en buen estado, nunca manipular con tensión'],
['Radiación','Haz láser','Tapa cerrada con enclavamiento'],
['Incendio','Material que arde en el láser o la impresora','No dejar la máquina sola, extintor adecuado']])}
<p>La <b>señalización</b> de seguridad usa colores y formas normalizados: obligación (círculo azul), prohibición (círculo rojo tachado), advertencia (triángulo amarillo), salvamento (verde) y lucha contra incendios (rojo). La <b>higiene</b> incluye mantener el puesto ordenado y limpio, lavarse las manos tras manipular productos y no comer en el taller.</p>`,go:{tab:'fabricacion',l:'Revisar los riesgos en la Simulación 5',quiz:'fabricacion'},k:'B.04'},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · ¿Cuánto pesa, cuánto cuesta y qué huella tiene una pieza de 240 cm³ de aluminio?',`<div class="eqb">m = 2700 · 240·10⁻⁶ = <b>0,648 kg</b> · coste = 0,648 · 3 = <b>1,94 €</b> · huella = 0,648 · 9 = <b>5,83 kg CO₂e</b></div>`)}
${det('2 · Un tirante de acero (σ = 275 MPa) soporta 20 kN con n = 2. ¿Qué sección y qué diámetro necesita?',`<div class="eqb">A = 2 · 20000 / 275 = <b>145,45 mm²</b> · d = √(4·145,45/π) = <b>13,61 mm</b></div>`)}
${det('3 · Una barra de 50 mm² y 1 m de acero (E = 210 GPa) soporta 5000 N. ¿Cuánto se alarga?',`<div class="eqb">σ = 5000/50 = <b>100 MPa</b> · ε = 100/210000 = 0,000476 · ΔL = 0,000476 · 1000 = <b>0,476 mm</b></div>`)}
${det('4 · Una cota de 20 ± 0,05 mm se fabrica con x̄ = 20,01 mm y s = 0,01 mm. ¿Es capaz el proceso?',`<div class="eqb">Cp = 0,10 / 0,06 = <b>1,67</b> · Cpk = mín(20,05 − 20,01; 20,01 − 19,95) / 0,03 = 0,04 / 0,03 = <b>1,33</b>: capaz, en el límite. Conviene centrar la media.</div>`)}
${det('5 · Imprimir una pieza cuesta 3 € y moldearla por inyección 0,40 €, con un molde de 4000 €. ¿Desde cuántas piezas compensa el molde?',`<div class="eqb">N* = (4000 − 0) / (3 − 0,4) = <b>1538,5</b>: a partir de <b>1539 piezas</b>.</div>`)}
${det('6 · Con un pie de rey de 20 divisiones, el cero del nonio pasa de 23 mm y coincide la división 7. ¿Qué mide?',`<div class="eqb">apreciación = 1/20 = 0,05 mm · lectura = 23 + 7 · 0,05 = <b>23,35 mm</b></div>`)}
${det('7 · ¿Cuánto CO₂ se ahorra fabricando 10 kg de aluminio con un 60 % reciclado (huella del reciclado: 7 % de la del primario)?',`<div class="eqb">primario: 10 · 9 = 90 kg · con reciclado: 10 · (0,4 · 9 + 0,6 · 0,63) = <b>39,78 kg CO₂e</b> · ahorro = <b>55,8 %</b></div>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Masa, coste y huella','m = ρ·V · coste = m·precio · huella = m·c'],
['Tensión y deformación','σ = F/A · ε = ΔL/L₀ · σ = E·ε'],
['Propiedades específicas','E/ρ (rigidez) · σ/ρ (resistencia)'],
['Tirante','A = máx(n·F/σ, F·L/(E·δ)) · m = ρ·A·L'],
['Ménsula cuadrada','b = máx(∛(6·n·F·L/σ), ⁴√(4·F·L³/(E·δ))) · m = ρ·b²·L'],
['Ciclo de vida','materia prima + fabricación + transporte + uso − crédito del reciclaje final'],
['Calidad','Cp = (LSS − LSI)/6s · Cpk = mín(LSS − x̄, x̄ − LSI)/3s · capaz si Cpk ≥ 1,33'],
['Pie de rey','apreciación = 1/n · lectura = L₀ + k·apreciación'],
['Impresión 3D','V impreso = V paredes + (V − V paredes)·relleno · t = V impreso/caudal'],
['Punto de equilibrio','N* = (C<sub>f2</sub> − C<sub>f1</sub>)/(c<sub>u1</sub> − c<sub>u2</sub>)']])}`}
];
return {GRP,SABERES,SEC};
};
