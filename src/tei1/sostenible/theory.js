/* ===== Recorrido teórico G · Tecnología sostenible ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const GRP=['Punto de partida','Energía y generación','Mercado y consumo','La vivienda','Práctica y consulta'];
const SABERES=[
 ['Energía, potencia y sistemas energéticos','energia','generacion','teoria','t'],
 ['Centrales eléctricas convencionales','centrales','generacion','generacion','p'],
 ['Energías renovables','renovables','generacion','generacion','p'],
 ['Sistema y mercado eléctrico','mercados','mercado','mercado','p'],
 ['Consumo sostenible, ahorro y suministros domésticos','consumo','consumo','consumo','p'],
 ['Instalación eléctrica de la vivienda','electrica','instalaciones','instalaciones','p'],
 ['Instalaciones de agua y climatización','clima','instalaciones','instalaciones','p'],
 ['Comunicaciones y domótica','domotica','instalaciones','teoria','t'],
 ['Eficiencia energética, autoconsumo y sostenibilidad','eficiencia','autoconsumo','autoconsumo','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre el bloque G (<b>Tecnología sostenible</b>) de <b>Tecnología e Ingeniería I</b> en Castilla-La Mancha. Se relaciona con los dos criterios de evaluación de la competencia específica 6:</p>
<ul><li><b>6.1</b>: evaluar los distintos sistemas de generación de energía eléctrica y mercados energéticos, estudiando sus características, calculando sus magnitudes y valorando su eficiencia.</li>
<li><b>6.2</b>: analizar las diferentes instalaciones de una vivienda desde el punto de vista de su eficiencia energética, buscando aquellas opciones más comprometidas con la sostenibilidad y fomentando un uso responsable de las mismas.</li></ul>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Es un laboratorio de <b>1.º de Bachillerato</b>: no hay prueba de acceso asociada, por lo que no incluye simulacro.</li>
<li>El análisis del ciclo de vida, la huella de carbono de un producto y la evaluación de impactos ambientales se trabajan en el laboratorio de Tecnología sostenible de Tecnología e Ingeniería II. Aquí el foco es la energía: cómo se genera, cómo se compra y cómo se usa en la vivienda.</li>
<li>Los circuitos eléctricos en corriente continua están en el laboratorio de Corriente continua (bloque D); aquí se aplican a la instalación de la vivienda.</li>
<li>Los <b>precios</b>, los <b>impuestos</b>, las <b>ofertas del mercado</b>, los <b>rendimientos</b> y los <b>factores de emisión</b> son valores <b>orientativos</b> para calcular: cambian con el tiempo y con la normativa vigente.</li>
<li>El laboratorio divide los saberes en unidades didácticas como propuesta de trabajo, no como división oficial.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Energía, potencia, rendimiento y fuentes de energía.</li><li>Centrales convencionales y renovables (simulación 1).</li><li>Sistema y mercado eléctrico, factura (simulación 2).</li><li>Consumo sostenible y ahorro (simulación 3).</li><li>Instalaciones de la vivienda: electricidad, agua, climatización, comunicaciones y domótica (simulación 4).</li><li>Eficiencia energética y autoconsumo (simulación 5).</li><li>Cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa de saberes</h4><!--MAPA-->`,go:{tab:'generacion',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'energia',g:1,t:'Energía, potencia y sistemas energéticos',html:()=>`
<p>La <b>energía</b> es la capacidad de producir un trabajo o un cambio. La <b>potencia</b> es la energía transformada por unidad de tiempo:</p>
${eq('P = E/t &nbsp;⇒&nbsp; E = P·t &nbsp;·&nbsp; 1 kWh = 1000 W · 3600 s = 3,6 MJ')}
${tbl(['Unidad','Equivalencia','Uso habitual'],[['julio (J)','unidad del SI','física'],['kilovatio hora (kWh)','3,6·10⁶ J','facturas, electrodomésticos'],['MWh, GWh, TWh','10³, 10⁶ y 10⁹ kWh','centrales y países'],['tonelada equivalente de petróleo (tep)','41,868 GJ ≈ 11 630 kWh','estadísticas energéticas']])}
<h4>Fuentes de energía</h4>
<ul><li><b>No renovables</b>: se agotan porque se consumen mucho más deprisa de lo que se forman. Combustibles fósiles (carbón, petróleo, gas natural) y uranio.</li>
<li><b>Renovables</b>: se regeneran de forma natural: solar, eólica, hidráulica, biomasa, geotérmica y marina.</li></ul>
<h4>Cadena energética y rendimiento</h4>
${kf(FIG.cadena(),'De la fuente primaria al uso final: cada transformación tiene pérdidas.')}
${eq('η = E<sub>útil</sub>/E<sub>consumida</sub> &nbsp;·&nbsp; η<sub>total</sub> = η₁ · η₂ · η₃ · …')}
${tip('Energía <b>primaria</b> es la que hay en la naturaleza (el gas, el viento); energía <b>final</b>, la que llega al usuario (la electricidad del enchufe); energía <b>útil</b>, la que realmente se aprovecha (la luz de la lámpara).')}
<p>Un <b>sistema energético</b> reúne la extracción, la transformación, el transporte, la distribución y el consumo de la energía de un territorio. Se valora por su seguridad de suministro, su coste y su impacto ambiental.</p>`,go:{tab:'generacion',l:'Calcular rendimientos en la Simulación 1',quiz:'teoria'},k:'G.01'},
{id:'centrales',g:1,t:'Centrales eléctricas convencionales',html:()=>`
<p>Casi todas las centrales mueven un <b>alternador</b> con una <b>turbina</b>. Lo que cambia es lo que mueve la turbina.</p>
${tbl(['Central','Funcionamiento','Rendimiento orientativo','Ventajas e inconvenientes'],[
['Térmica de carbón','La combustión calienta agua; el vapor mueve la turbina','35–40 %','Gestionable · muy emisora; en retirada en España'],
['Ciclo combinado de gas','Una turbina de gas y, con el calor de sus humos, una de vapor','50–60 %','Gestionable y flexible · emite CO₂ y depende del precio del gas'],
['Nuclear','La fisión del uranio calienta agua; el vapor mueve la turbina','33–35 %','Sin emisiones de CO₂ en la operación · residuos radiactivos, poca flexibilidad'],
['Cogeneración','Produce a la vez electricidad y calor útil para una industria','hasta 80 % (total)','Aprovecha el calor · depende de la actividad de la industria']])}
${kf(FIG.flujo(SOS.central({tipo:'termica',comb:'gas',P:400,eta:.55,horas:3000}),'termica'),'Ciclo combinado de 400 MW con η = 55 %: casi la mitad de la energía del gas se pierde como calor.')}
<h4>Magnitudes de una central</h4>
${eq('E = P·h &nbsp;·&nbsp; factor de capacidad = h/8760 &nbsp;·&nbsp; E<sub>primaria</sub> = E/η &nbsp;·&nbsp; CO₂ = E<sub>primaria</sub>·f')}
<p>Las <b>horas equivalentes</b> son las horas que la central tendría que funcionar a plena potencia para producir su energía anual. El factor de emisión f depende del combustible: unos 0,20 t CO₂/MWh el gas natural y 0,34 t CO₂/MWh el carbón (valores orientativos por MWh de combustible).</p>
${warn('Una central de carbón emite más del doble de CO₂ por kWh que un ciclo combinado: su combustible tiene más carbono y su rendimiento es menor.')}`,go:{tab:'generacion',l:'Comparar una central térmica en la Simulación 1',quiz:'generacion'},k:'G.01'},
{id:'renovables',g:1,t:'Energías renovables',html:()=>`
${tbl(['Fuente','Cómo se aprovecha','Magnitud clave'],[
['Hidráulica','El agua de un embalse cae y mueve una turbina. Con bombeo, almacena energía.','P = ρ·g·Q·H·η'],
['Eólica','El viento mueve las palas de un aerogenerador.','P = C<sub>p</sub>·½·ρ·A·v³'],
['Solar fotovoltaica','Las células de silicio convierten la luz en corriente continua; un inversor la pasa a alterna.','E = P<sub>pico</sub>·H·PR'],
['Solar térmica','Captadores que calientan agua (ACS) o, en centrales termosolares, vapor.','fracción solar'],
['Biomasa','Combustión de residuos forestales o agrícolas, pellets o biogás.','balance de CO₂ casi nulo si se repone'],
['Geotérmica','Calor del subsuelo; en viviendas, bombas de calor geotérmicas.','temperatura del terreno'],
['Marina','Mareas, olas y corrientes.','en desarrollo']])}
${kf(FIG.eolica(),'Curva de potencia de un aerogenerador: arranca a 3 m/s, crece con v³, se limita a su potencia nominal y se para a 25 m/s.')}
<h4>Límites y ventajas</h4>
<ul><li>El <b>límite de Betz</b>: un aerogenerador no puede aprovechar más del 59,3 % de la potencia del viento.</li>
<li>La eólica y la solar son <b>variables</b> y no gestionables: necesitan almacenamiento (bombeo, baterías), interconexiones y centrales de respaldo.</li>
<li>Su <b>factor de capacidad</b> es menor (unos 15–20 % la fotovoltaica y 25–35 % la eólica), pero su combustible es gratuito y no emiten CO₂ en la operación.</li></ul>
${tip('Fíjate en las unidades: una planta de 1 MWp con 1800 kWh/m² y PR = 0,8 produce 1 MW · 1800 h · 0,8 = 1440 MWh al año.')}`,go:{tab:'generacion',l:'Probar la eólica y la fotovoltaica en la Simulación 1',quiz:'generacion'},k:'G.02'},
{id:'mercados',g:2,t:'Sistema y mercado eléctrico',html:()=>`
${kf(FIG.sistema(),'Sistema eléctrico: la electricidad se genera, se eleva de tensión, se transporta, se distribuye y se consume.')}
<p>Actividades del <b>sistema eléctrico</b> español: <b>generación</b> (centrales, en competencia), <b>transporte</b> en alta tensión y <b>operación del sistema</b> (Red Eléctrica), <b>distribución</b> hasta los consumidores (distribuidoras de cada zona, que leen los contadores) y <b>comercialización</b> (venta a los clientes).</p>
<h4>El mercado mayorista</h4>
<p>En el <b>mercado diario</b>, para cada hora (o cuarto de hora) las centrales ofertan energía a un precio y las comercializadoras la piden. Las ofertas se ordenan de menor a mayor precio y se aceptan hasta cubrir la demanda: es la <b>casación</b>. La última oferta necesaria, la <b>marginal</b>, fija el precio que cobran todas las ofertas casadas.</p>
${kf(FIG.oferta(SOS.casacion({D:44000,viento:.35,sol:.4,gas:35,co2:70}),44000),'Hora de demanda alta con poco viento: el ciclo combinado marca el precio.')}
<ul><li>Las renovables y la nuclear ofertan barato porque su coste variable es pequeño.</li>
<li>El ciclo combinado oferta según el precio del gas y de los <b>derechos de emisión de CO₂</b>: precio ≈ (gas + 0,202·CO₂)/η.</li>
<li>Cuantas más horas cubren las renovables, más bajo es el precio medio y menores son las emisiones.</li></ul>
${warn('El modelo del laboratorio tiene siete ofertas orientativas. El mercado real tiene miles, ajustes posteriores (intradiarios, servicios de ajuste) y otras reglas.')}`,go:{tab:'mercado',l:'Casar una hora del mercado en la Simulación 2',quiz:'mercado'},k:'G.01'},
{id:'consumo',g:2,t:'Consumo sostenible, ahorro y suministros domésticos',html:()=>`
<h4>Suministros domésticos</h4>
<p>Una vivienda recibe <b>electricidad</b> (acometida, contador inteligente y cuadro), <b>agua</b> (acometida, contador y red interior) y, a veces, <b>gas natural</b> o gas envasado. Cada suministro tiene un contrato con una parte fija y otra variable según el consumo.</p>
<h4>La factura de la luz</h4>
${eq('Total = [P<sub>c</sub>·p<sub>pot</sub>·días + Σ kWh<sub>periodo</sub>·p<sub>periodo</sub>]·(1 + i<sub>eléctrico</sub>) + contador, más IVA')}
${tbl(['Concepto','De qué depende'],[['Término de potencia','Potencia contratada y días: se paga aunque no se consuma'],['Término de energía','kWh consumidos en punta, llano y valle'],['Impuesto eléctrico','Porcentaje de potencia + energía'],['Alquiler del contador','Días'],['IVA','Porcentaje de la suma anterior']])}
${kf(FIG.factura(SOS.factura({Pc:4.6,E:270,pu:.3,va:.4,d:0})),'Factura de un mes con 4,6 kW y 270 kWh (precios orientativos).')}
<h4>Técnicas y criterios de ahorro</h4>
<ul><li><b>Eficiencia</b>: equipos de clase energética alta, iluminación LED, aislamiento.</li>
<li><b>Hábitos</b>: apagar lo que no se usa, evitar el consumo en espera, temperaturas de 19–21 °C en invierno y 25–27 °C en verano.</li>
<li><b>Gestión</b>: desplazar consumos al valle, ajustar la potencia contratada, programar con domótica.</li>
<li><b>Criterio económico</b>: periodo de retorno = inversión/ahorro anual, y coste a lo largo de la vida útil (compra + energía + mantenimiento).</li></ul>
${kf(FIG.etiqueta(),'Etiqueta energética: escala de la A a la G.')}
${tip('El kWh más barato y más limpio es el que no se consume.')}`,go:{tab:'consumo',l:'Valorar un cambio de iluminación en la Simulación 3',quiz:'consumo'},k:'G.01'},
{id:'electrica',g:3,t:'Instalación eléctrica de la vivienda',html:()=>`
<p>La instalación de enlace (acometida, caja general de protección, contador) lleva la electricidad hasta el <b>cuadro general de mando y protección</b>, del que salen los circuitos interiores.</p>
${kf(FIG.cuadro(),'Cuadro general de una vivienda con electrificación básica (ITC-BT-25, valores habituales).')}
${tbl(['Elemento','Función'],[['ICP / IGA','Interruptor general: limita la potencia y protege toda la instalación'],['Diferencial (ID)','Corta si hay una fuga a tierra (30 mA): protege a las personas'],['PIA','Pequeño interruptor automático de cada circuito: protege el cable frente a sobrecargas y cortocircuitos'],['Toma de tierra','Conduce al terreno las fugas de las carcasas metálicas']])}
<h4>Cálculo de un circuito</h4>
${eq('I = P/(V·cos φ) &nbsp;·&nbsp; R = 2·L/(γ·S) &nbsp;·&nbsp; ΔU = R·I·cos φ &nbsp;·&nbsp; pérdidas = R·I²')}
<p>El PIA debe ser mayor o igual que la intensidad de uso y la sección, la mínima del circuito o mayor. La <b>caída de tensión</b> en los circuitos interiores no debe superar un 3 % (valor de referencia). Con más sección, menos resistencia, menos caída y menos pérdidas.</p>
${warn('Nunca se cambia un PIA por otro de más calibre para que «no salte»: el cable quedaría sin protección y podría calentarse hasta arder.')}`,go:{tab:'instalaciones',l:'Comprobar un circuito en la Simulación 4',quiz:'instalaciones'},k:'G.02'},
{id:'clima',g:3,t:'Instalaciones de agua y climatización',html:()=>`
<h4>Agua</h4>
<p>La instalación de <b>agua fría</b> parte del contador y llega a cada aparato; la de <b>agua caliente sanitaria (ACS)</b> sale del calentador, la caldera, el termo o la bomba de calor; la de <b>saneamiento</b> evacúa las aguas residuales y pluviales. Ahorran agua y energía los aireadores, las cisternas de doble descarga y la reutilización de aguas grises.</p>
${eq('Q<sub>ACS</sub> = m·c·ΔT = L·4,18·(55 − 10)/3600 kWh al día')}
<h4>Calefacción y refrigeración</h4>
<p>La vivienda pierde calor por la <b>envolvente</b> según su <b>transmitancia</b> U (W/m²·K) y por la ventilación. Un cálculo simplificado de la demanda anual usa los <b>grados-día</b> del lugar:</p>
${eq('P = U·A·ΔT &nbsp;·&nbsp; Q<sub>anual</sub> = U·A·GD·24/1000 kWh &nbsp;·&nbsp; E<sub>final</sub> = Q/η (o Q/COP)')}
${tbl(['Sistema','Rendimiento orientativo','Comentario'],[['Caldera de gas','0,9–1,05 (condensación)','Combustible fósil'],['Radiadores eléctricos','1','Simples, pero caros de usar'],['Bomba de calor (aerotermia)','COP 3–4','Toma calor del aire: da 3–4 kWh por cada kWh eléctrico; también refrigera'],['Biomasa','0,85–0,9','Renovable si el combustible es local y se repone'],['Solar térmica','fracción solar','Apoyo al ACS y a la calefacción']])}
${kf(FIG.clima(Object.keys(SOS.SIST).map(k=>({k,n:SOS.SIST[k].n,...SOS.clima({U:1.2,A:250,GD:2000,L:140,fs:0,sis:k})})),'bomba'),'Coste y emisiones anuales de cada sistema para una vivienda de ejemplo (valores orientativos).')}
${tip('Primero reducir la demanda (aislar, ventanas eficientes, protecciones solares) y después cubrirla con el sistema más eficiente.')}`,go:{tab:'instalaciones',l:'Comparar sistemas de calefacción en la Simulación 4',quiz:'instalaciones'},k:'G.02'},
{id:'domotica',g:3,t:'Comunicaciones y domótica',html:()=>`
<h4>Instalaciones de comunicación</h4>
<p>La <b>infraestructura común de telecomunicaciones (ICT)</b> de un edificio capta, distribuye y da acceso a la radio y la televisión, la telefonía y la banda ancha (fibra óptica, cable coaxial y par trenzado) hasta los registros de cada vivienda. Dentro de la vivienda, la red de datos se completa con cable y wifi.</p>
<h4>Domótica</h4>
<p>La <b>domótica</b> automatiza la vivienda con los mismos elementos que cualquier sistema de control: <b>sensores</b> (temperatura, presencia, luz, apertura de ventanas, fugas de agua o de gas), un <b>controlador</b> (centralita, pasarela o asistente) y <b>actuadores</b> (relés, válvulas, motores de persianas, termostatos).</p>
${tbl(['Función','Ejemplo','Efecto en la eficiencia'],[['Climatización','Termostato por zonas y horario; apaga si hay una ventana abierta','Reduce la demanda de calefacción y refrigeración'],['Iluminación','Sensores de presencia y de luz natural','Evita luces encendidas sin necesidad'],['Gestión de cargas','Pone la lavadora en valle o con sol propio','Abarata la factura y aumenta el autoconsumo'],['Persianas y toldos','Cierre automático con mucho sol en verano','Reduce las ganancias de calor'],['Seguridad','Detección de fugas de agua y gas, alarmas','Evita daños y desperdicio'],['Monitorización','Medida del consumo por circuitos','Detecta consumos anómalos y en espera']])}
${warn('Un sistema domótico también consume (centralita, sensores, conexión): su ahorro debe ser mayor que su propio consumo y su coste. Además, hay que proteger la red y los datos.')}`,go:{tab:'instalaciones',l:'Ir a las instalaciones de la Simulación 4',quiz:'teoria'},k:'G.02'},
{id:'eficiencia',g:3,t:'Eficiencia energética, autoconsumo y sostenibilidad',html:()=>`
<p>La <b>certificación energética</b> califica un edificio de la A a la G según su consumo de energía primaria no renovable y sus emisiones de CO₂. Es obligatoria para vender o alquilar. Los edificios nuevos deben ser de <b>consumo de energía casi nulo</b>: poca demanda y cubierta en buena parte con renovables.</p>
<h4>Autoconsumo fotovoltaico</h4>
${eq('Producción = P·h<sub>e</sub> · autoconsumo = mín(producción·s, consumo) · excedentes = producción − autoconsumo')}
${eq('Ahorro = autoconsumo·p<sub>compra</sub> + compensación · retorno = inversión/ahorro')}
${kf(FIG.meses(SOS.autoconsumo({kw:3,he:1500,C:3500,s:.45,pc:.15,pe:.05,ci:1200}),3500),'Instalación de 3 kWp: produce más en verano y la vivienda consume más en invierno.')}
<ul><li>La energía <b>autoconsumida</b> ahorra el precio de compra; la <b>excedentaria</b> se compensa a un precio mucho menor y, en la compensación simplificada, nunca por encima del coste de la energía comprada.</li>
<li>Para aprovechar más: dimensionar según el consumo, programar consumos al mediodía y, si compensa, añadir baterías.</li>
<li>Orientación sur e inclinación de unos 30–35° en España.</li></ul>
<h4>Sostenibilidad de las instalaciones</h4>
<p>Una instalación es más sostenible cuando reduce la demanda, usa la energía con eficiencia, la obtiene de fuentes renovables y la gestiona con responsabilidad. Se relaciona con los Objetivos de Desarrollo Sostenible 7 (energía asequible y no contaminante), 11 (ciudades sostenibles) y 13 (acción por el clima).</p>`,go:{tab:'autoconsumo',l:'Dimensionar un autoconsumo en la Simulación 5',quiz:'autoconsumo'},k:'G.02'},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · Una lámpara de 60 W está encendida 5 h al día. ¿Cuánta energía consume al día en kWh y en MJ?',`<div class="eqb">E = 60 · 5 = 300 Wh = <b>0,3 kWh</b> · 0,3 · 3,6 = <b>1,08 MJ</b></div>`)}
${det('2 · Una central hidráulica turbina 20 m³/s con un salto de 50 m y η = 90 %. ¿Qué potencia tiene?',`<div class="eqb">P = 1000 · 9,81 · 20 · 50 · 0,9 = 8 829 000 W = <b>8,83 MW</b></div>`)}
${det('3 · Un aerogenerador de 80 m de diámetro recibe viento de 10 m/s. Calcula la potencia del viento y la eléctrica con C<sub>p</sub> = 40 %.',`<div class="eqb">A = π · 80²/4 = 5026,55 m² · P<sub>viento</sub> = ½ · 1,225 · 5026,55 · 10³ = <b>3,08 MW</b> · P = 0,4 · 3,08 = <b>1,23 MW</b></div>`)}
${det('4 · Con el gas a 50 €/MWh y el CO₂ a 80 €/t, ¿a qué precio oferta un ciclo combinado (η = 0,55)?',`<div class="eqb">(50 + 80 · 0,202)/0,55 = 66,16/0,55 = <b>120,29 €/MWh</b></div>`)}
${det('5 · ¿Cuánto cuesta en un mes de 30 días el término de potencia de 4,6 kW a 0,08 €/kW·día?',`<div class="eqb">4,6 · 0,08 · 30 = <b>11,04 €</b> (sin impuestos), aunque no se consuma nada</div>`)}
${det('6 · Una mejora de 1000 € ahorra 250 € al año. ¿Cuál es su periodo de retorno?',`<div class="eqb">1000/250 = <b>4 años</b></div>`)}
${det('7 · Un receptor de 3000 W está a 20 m del cuadro con cable de 2,5 mm² (γ = 48). ¿Cumple la caída del 3 %?',`<div class="eqb">I = 3000/230 = <b>13,04 A</b> · ΔU = 2 · 20 · 13,04/(48 · 2,5) = <b>4,35 V</b> = <b>1,89 %</b>: cumple</div>`)}
${det('8 · Una bomba de calor con COP = 4 cubre una demanda de 8000 kWh. ¿Cuánta electricidad consume?',`<div class="eqb">8000/4 = <b>2000 kWh</b>: los otros 6000 kWh los toma del aire exterior</div>`)}
${det('9 · Una instalación de 5 kWp produce 1400 kWh/kWp. ¿Cuánta energía produce al año?',`<div class="eqb">5 · 1400 = <b>7000 kWh</b></div>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Energía y potencia','E = P·t · 1 kWh = 3,6 MJ · η = E<sub>útil</sub>/E<sub>consumida</sub> · η<sub>total</sub> = η₁·η₂·…'],
['Central','E = P·h · factor de capacidad = h/8760 · E<sub>primaria</sub> = E/η · CO₂ = E<sub>primaria</sub>·f'],
['Hidráulica','P = ρ·g·Q·H·η (ρ = 1000 kg/m³, g = 9,81 m/s²)'],
['Eólica','P = C<sub>p</sub>·½·ρ·A·v³, A = π·D²/4, C<sub>p</sub> ≤ 59,3 % (Betz)'],
['Fotovoltaica','E = P<sub>pico</sub>·H·PR · superficie = P<sub>pico</sub>/(η<sub>m</sub>·1 kW/m²)'],
['Mercado','precio = oferta marginal · ciclo combinado ≈ (gas + 0,202·CO₂)/η'],
['Factura','[potencia + energía]·(1 + impuesto) + contador; IVA sobre el total'],
['Ahorro','retorno = inversión/ahorro anual · CO₂ evitado = kWh ahorrados·f'],
['Circuito','I = P/(V·cos φ) · ΔU = 2·L·I·cos φ/(γ·S) ≤ 3 % · pérdidas = R·I²'],
['Climatización','P = U·A·ΔT · Q = U·A·GD·24/1000 · E = Q/η o Q/COP'],
['ACS','Q = L·4,18·ΔT/3600 kWh'],
['Autoconsumo','autoconsumo = mín(producción·s, consumo) · compensación ≤ coste de la energía comprada']])}`}
];
return {GRP,SABERES,SEC};
};
