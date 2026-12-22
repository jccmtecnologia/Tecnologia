/* ===== Recorrido teórico · Bloque A.3 · Materiales y taller ===== */
LAB.theory=function(h){
const {eq,tip,warn,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const N1='<span class="niv n1">Base · 1.º</span>',N3='<span class="niv n3">Ampliación · 3.º</span>';
const sb=(s,n,t)=>`<p class="muted"><b>Saber A.0${s}</b> · ${t} ${n===1?N1:N3}</p>`;
const M=MTT.MAT,GRP=['Punto de partida','Los materiales','Elegir y cuidar','El taller','Práctica y consulta'];
const SABERES=[
 ['A.07 · De la materia prima al producto (1.º)','origen','familias','familias','p'],
 ['A.07 · Propiedades (1.º)','propiedades','elegir','elegir','p'],
 ['A.07 · Maderas y papel (1.º)','maderas','familias','familias','t'],
 ['A.07 · Metales (1.º)','metales','familias','familias','t'],
 ['A.07 · Plásticos y otros materiales (1.º)','plasticos','familias','familias','t'],
 ['A.07 · Ensayos y densidad (3.º)','ensayos','familias','familias','p'],
 ['A.07 · Elegir con criterios (3.º)','seleccion','elegir','elegir','p'],
 ['A.07 · Residuos y ciclo de vida (1.º)','residuos','impacto','impacto','p'],
 ['A.07 · Huella de carbono (3.º)','huella','impacto','impacto','p'],
 ['A.08 · Medir, marcar y despiezar (1.º) y calibre (3.º)','medida','medir','medir','p'],
 ['A.08 · Herramientas y uniones (1.º)','herramientas','taller','taller','p'],
 ['A.08 · Seguridad e higiene (1.º)','seguridad','taller','taller','p'],
 ['A.08 · Taladrar y fabricación digital (3.º)','digital','taller','taller','p']];
const SEC=[
{id:'inicio',g:0,t:'Ficha del laboratorio y ruta de estudio',html:()=>`
<p>Este laboratorio trabaja una parte del <b>bloque A, Proceso de resolución de problemas</b>, de Tecnología y Digitalización, materia de <b>1.º y 3.º de ESO</b> en Castilla-La Mancha (Decreto 82/2022, modificado por el Decreto 31/2024).</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Saberes <b>A.07</b> (materiales tecnológicos y su impacto ambiental) y <b>A.08</b> (herramientas, técnicas, introducción a la fabricación digital y normas de seguridad e higiene).</li>
<li>Criterios que más se trabajan: <b>2.2</b> (seleccionar, planificar y organizar materiales, herramientas y tareas) y <b>3.1</b> (fabricar con las herramientas y máquinas adecuadas y con seguridad).</li>
<li>El currículo es el mismo para los dos cursos. El reparto entre ${N1} y ${N3} es una propuesta de este laboratorio.</li></ul></div>
<h4>Ruta de 1.º</h4>
<ol><li>Las familias de materiales (simulación 1A).</li><li>Encargos para la casa (simulación 2A).</li><li>Residuos (simulación 3A).</li><li>Despiece (simulación 4A).</li><li>Herramientas y seguridad (simulación 5A y 5B).</li></ol>
<h4>Ruta de 3.º</h4>
<ol><li>Repasar lo anterior con la prueba general.</li><li>La muestra misteriosa (simulación 1B).</li><li>Decidir con una tabla (simulación 2B) y calcular la huella (simulación 3B).</li><li>El calibre (simulación 4B).</li><li>Velocidad del taladro, láser e impresora 3D (simulación 5B y 5C).</li></ol>
<h4>Mapa del laboratorio</h4><!--MAPA-->`,go:{tab:'familias',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'origen',g:1,t:'De la materia prima al producto',html:()=>`${sb(7,1,'de dónde sale cada cosa')}
<ul><li><b>Materia prima</b>: se saca de la naturaleza. Tronco, arena, mineral, petróleo, algodón.</li><li><b>Material</b>: la materia prima ya transformada, lista para usar. Tablero, vidrio, chapa.</li><li><b>Producto</b>: el objeto acabado, que cubre una necesidad. Estantería, ventana, lata.</li></ul>
${kf(FIG.cadena(),'Tres caminos de la naturaleza a tus manos.')}
<h4>Las cinco familias</h4>
${tbl(['Familia','De dónde viene','Ejemplos'],[['Madera y derivados','Árboles','Pino, contrachapado, papel, cartón'],['Metales','Minerales','Acero, aluminio, cobre'],['Plásticos','Sobre todo, petróleo; algunos, plantas','PP, PET, metacrilato, PLA'],['Pétreos y cerámicos','Rocas, arena y arcilla','Vidrio, ladrillo, hormigón, azulejo'],['Textiles','Plantas, animales o petróleo','Algodón, lana, poliéster']])}
${tip('Clasifica el <b>material</b>, no el objeto. Un cable tiene dos: cobre por dentro y plástico por fuera.')}`,go:{tab:'familias',l:'Clasificar objetos en la Simulación 1',quiz:'familias'}},
{id:'propiedades',g:1,t:'Propiedades: qué sabe hacer cada material',html:()=>`${sb(7,1,'cómo se comporta un material')}
${tbl(['Propiedad','Pregunta','Mucho','Poco'],[['Dureza','¿Se raya?','Vidrio','Pino'],['Tenacidad','¿Aguanta golpes?','Acero','Vidrio (es frágil)'],['Elasticidad','¿Recupera su forma?','Goma','Plastilina'],['Plasticidad','¿Se queda con la forma nueva?','Cobre, plastilina','Vidrio frío'],['Conductividad eléctrica','¿Pasa la corriente?','Cobre, aluminio','Plástico, madera seca'],['Conductividad térmica','¿Pasa el calor?','Metales','Corcho, madera'],['Transparencia','¿Se ve a través?','Vidrio, metacrilato','Metales, madera'],['Densidad','¿Pesa mucho para su tamaño?','Cobre, acero','Cartón, corcho']])}
${warn('<b>Duro</b> y <b>tenaz</b> no son lo mismo. El vidrio es muy duro, porque cuesta rayarlo, pero frágil: se rompe de un golpe.')}
<p>Dos propiedades de los metales salen mucho en el taller: son <b>dúctiles</b> si se pueden estirar en hilos y <b>maleables</b> si se pueden extender en láminas.</p>
${kf(FIG.casaEj(),'La ventana pide transparencia, resistencia a los golpes y corte fácil: metacrilato.')}`,go:{tab:'elegir',l:'Resolver los encargos en la Simulación 2',quiz:'elegir'}},
{id:'maderas',g:1,t:'Maderas y papel',html:()=>`${sb(7,1,'familia de la madera')}
<p>La madera es <b>renovable</b> si se plantan más árboles de los que se cortan. Es ligera, aislante y fácil de trabajar. A cambio, arde, se hincha con la humedad y se abre con facilidad en la dirección de la veta.</p>
<ul><li><b>Blandas</b>, de crecimiento rápido: pino, abeto, chopo.</li><li><b>Duras</b>, de crecimiento lento: roble, haya, nogal.</li></ul>
${kf(FIG.tableros(),'Así se ven cuatro tableros por el canto.')}
${tbl(['Tablero','Cómo se hace','Para qué va bien'],[['Contrachapado','Láminas pegadas con la veta cruzada','Maquetas y piezas finas: no se abre'],['Aglomerado','Virutas prensadas con cola','Muebles baratos'],['DM','Fibras muy finas prensadas con cola','Superficies lisas para pintar']])}
${warn('El polvo del DM es muy fino y lleva cola. Se corta y se lija con <b>aspiración</b> y mascarilla adecuada, y nunca se sopla.')}
<p>El <b>papel</b> y el <b>cartón</b> se hacen con la celulosa de la madera. El cartón ondulado lleva dentro una lámina en zigzag que le da rigidez con muy poco peso.</p>`,go:{tab:'familias',l:'Volver a la Simulación 1',quiz:'familias'}},
{id:'metales',g:1,t:'Metales',html:()=>`${sb(7,1,'familia de los metales')}
<p>Se obtienen de <b>minerales</b>. Brillan, conducen la electricidad y el calor y casi todos son tenaces, dúctiles y maleables. Una mezcla de un metal con otros elementos es una <b>aleación</b>.</p>
${tbl(['Metal','Es','Destaca por','Uso'],[['Acero','Hierro con un poco de carbono','Resistente y barato; se oxida','Tornillos, vigas, herramientas'],['Acero inoxidable','Acero con cromo','No se oxida con facilidad','Cubiertos'],['Aluminio','Metal ligero','Pesa un tercio que el acero','Ventanas, bicis, latas'],['Cobre','Metal rojizo','Conduce muy bien','Cables y pistas'],['Bronce','Cobre y estaño','Resiste el desgaste','Campanas, cojinetes'],['Latón','Cobre y cinc','Se trabaja bien','Grifos, llaves']])}
<ul><li><b>Férricos</b>: llevan hierro. Un imán atrae al acero común, aunque no a todos los inoxidables.</li><li><b>No férricos</b>: el resto. El imán no atrae ni al cobre ni al aluminio.</li></ul>
${tip('Los metales se pueden reciclar muchas veces. Hacer aluminio a partir de latas gasta en torno a <b>un 95 % menos de energía</b> que sacarlo del mineral.')}`,go:{tab:'familias',l:'Probar el imán en la Simulación 1',quiz:'familias'}},
{id:'plasticos',g:1,t:'Plásticos y otros materiales',html:()=>`${sb(7,1,'plásticos, pétreos y textiles')}
<p>Los <b>plásticos</b> están formados por cadenas muy largas. Son ligeros, aislantes e impermeables. Según cómo estén unidas sus cadenas, hay tres tipos:</p>
${kf(FIG.plasF(),'En rojo, los enlaces entre cadenas.')}
${tbl(['Tipo','Con calor','Ejemplos'],[['Termoplástico','Se ablanda y se puede moldear otra vez','PET, PP, PVC, metacrilato, PLA'],['Termoestable','No se ablanda; si se calienta mucho, se quema','Baquelita, melamina, resina epoxi'],['Elastómero','Es elástico; se degrada','Goma, neopreno, silicona']])}
<p>El <b>PLA</b> de las impresoras 3D se hace con plantas, como el maíz. Se degrada en plantas de compostaje <b>industrial</b>, pero no en la naturaleza ni en el compost de casa en un tiempo razonable.</p>
<h4>Pétreos y cerámicos</h4>
<p>Vidrio, ladrillo, azulejo, cemento y hormigón. Duros, frágiles y resistentes al calor. Aguantan muy bien la compresión y mal la tracción: por eso el hormigón se arma con barras de acero.</p>
<h4>Textiles</h4>
<p>Fibras naturales (algodón, lana, lino) o sintéticas (poliéster, nailon). La ropa sintética suelta <b>microplásticos</b> al lavarla.</p>`,go:{tab:'familias',l:'Volver a la Simulación 1',quiz:'familias'}},
{id:'ensayos',g:2,t:'Ensayos y densidad',html:()=>`${sb(7,3,'identificar un material')}
<p>Un <b>ensayo</b> es una prueba que da un dato. Con pocos ensayos bien elegidos se reconoce un material sin etiqueta.</p>
${kf(FIG.mesaEj(),'81 g y 30 cm³, se hunde, el imán no lo atrae y conduce: es aluminio.')}
<p>La <b>densidad</b> dice cuánta masa cabe en cada centímetro cúbico. No depende del tamaño de la pieza:</p>
${eq('densidad = masa / volumen')}
<p><b>Ejemplo.</b> 81/30 = <b>2,7 g/cm³</b>, la del aluminio.</p>
${kf(FIG.densF(),'Densidades orientativas. La línea marca la del agua, 1 g/cm³.')}
<p>Un cuerpo macizo <b>flota</b> en agua si su densidad es menor que 1 g/cm³.</p>
${kf(FIG.flota(),'Cuanto más cerca de 1, más se hunde el que flota.')}
${tip('Para medir el volumen de una pieza irregular, métela en una probeta con agua: lo que <b>sube</b> el agua es su volumen. 1 mL = 1 cm³.')}
${warn('Un barco de acero flota porque está <b>hueco</b>: lo que cuenta es la densidad del conjunto, aire incluido.')}`,go:{tab:'familias',l:'Identificar muestras en la Simulación 1',quiz:'familias'}},
{id:'seleccion',g:2,t:'Elegir con criterios',html:()=>`${sb(7,3,'decidir entre varios materiales')}
<p>Primero se descartan los que no cumplen lo <b>imprescindible</b>. Después se compara el resto según lo que <b>más importe</b>.</p>
<ol><li>Escribe las condiciones que no se pueden saltar.</li><li>Elige los criterios: peso, precio, huella, resistencia, aspecto, facilidad de trabajo.</li><li>Da a cada criterio un <b>peso</b>, según su importancia.</li><li>Pon nota a cada material, de 0 a 10.</li><li>Calcula la nota media ponderada.</li></ol>
${eq('nota = suma de (peso · nota) / suma de pesos')}
${kf(FIG.notasEj(),'Con los cuatro criterios igual de importantes gana el contrachapado.')}
<p><b>Ejemplo.</b> Un material saca 8 en ligereza (peso 3) y 5 en precio (peso 1): (3 · 8 + 1 · 5)/4 = <b>7,25</b>.</p>
${warn('El resultado depende de los pesos que elijas. La tabla no decide por ti: te obliga a <b>explicar</b> por qué has decidido algo.')}`,go:{tab:'elegir',l:'Cambiar los pesos en la Simulación 2',quiz:'elegir'}},
{id:'residuos',g:2,t:'Residuos y ciclo de vida',html:()=>`${sb(7,1,'impacto ambiental')}
<p>Un producto contamina desde que se saca la materia prima hasta que se tira. Ese recorrido completo es su <b>ciclo de vida</b>.</p>
${kf(FIG.ciclo(),'Si el final vuelve al principio, se gasta menos naturaleza.')}
<p>Por orden de importancia: <b>reducir</b>, <b>reutilizar</b> y <b>reparar</b>, y solo al final <b>reciclar</b>.</p>
${kf(FIG.conten(),'Colores habituales en España.')}
${tbl(['Residuo del taller','Qué hacer'],[['Retales grandes','Guardarlos para otra pieza'],['Cartón limpio','Contenedor azul'],['Botes de bebida y briks','Contenedor amarillo'],['Tarros y botellas de vidrio','Contenedor verde, sin tapa'],['Pilas, baterías, motores y placas','Punto limpio o de recogida'],['Restos de pintura, cola y disolvente','Punto limpio; nunca por el desagüe']])}
${warn('Un vaso roto o el cristal de una ventana <b>no</b> van al verde: ese contenedor es solo para envases de vidrio. Si dudas, consulta las normas de tu ayuntamiento.')}`,go:{tab:'impacto',l:'Separar residuos en la Simulación 3',quiz:'impacto'}},
{id:'huella',g:2,t:'Huella de carbono',html:()=>`${sb(7,3,'medir el impacto')}
<p>La <b>huella de carbono</b> suma los gases de efecto invernadero que se emiten. Se da en kilos de <b>CO₂ equivalente</b> (CO₂e).</p>
${eq('huella = masa (kg) · huella por kilo')}
${tbl(['Material','Nuevo','Reciclado'],MTT.HUE.map(k=>[M[k][0],nf(M[k][4],1),nf(M[k][5],1)]))}
<p class="muted">Kilos de CO₂e por kilo. Orientativos: cambian mucho según el país, la energía usada y el estudio.</p>
${kf(FIG.huellaEj(),'200 g de cada material, nuevo y usado un solo curso.')}
<p><b>Ejemplo.</b> Una pieza de 200 g de metacrilato nuevo: 0,2 · 5,5 = 1,1 kg = <b>1100 g</b>. Si se usa <b>4 cursos</b>, toca a 1100/4 = <b>275 g por curso</b>.</p>
${tip('Usar algo el doble de veces reduce a la mitad su huella por uso. Suele ayudar más que cambiar de material.')}
${warn('Comparar kilo a kilo engaña: para el mismo trabajo no hace falta la misma masa de cartón que de acero. Compara <b>la pieza terminada</b>.')}`,go:{tab:'impacto',l:'Reducir la huella en la Simulación 3',quiz:'impacto'}},
{id:'medida',g:3,t:'Medir, marcar y despiezar',html:()=>`${sb(8,1,'preparar el trabajo')}
<p>En el taller se mide en <b>milímetros</b>. Mide dos veces y corta una.</p>
${kf(FIG.reglaF(),'La pieza empieza en el 0 y no en el borde de la regla.')}
<ul><li><b>Escuadra</b>: para trazar a 90° y comprobar esquinas.</li><li><b>Lápiz</b> en madera, <b>punta de trazar</b> en metal, <b>rotulador</b> en plástico.</li><li><b>Compás</b> para arcos y <b>granete</b> para marcar en el metal dónde irá el taladro.</li></ul>
<h4>El despiece</h4>
<p>Es el dibujo de todas las piezas sobre el tablero. Deja entre ellas el <b>ancho del corte</b>: la sierra convierte en serrín uno o dos milímetros.</p>
${kf(FIG.desEj(),'Piezas de 150 × 90 mm con cortes de 2 mm: caben 3 y no 4 a lo largo.')}
${eq('aprovechado = superficie de las piezas / superficie del tablero · 100')}
<p>4 · 150 = 600 mm: parece que caben cuatro. Pero con tres cortes harían falta 606. Con piezas de 148 mm sí cabrían.</p>
<h4>El calibre ${N3}</h4>
<p>El <b>calibre</b> o pie de rey mide décimas de milímetro. Tiene una regla fija y otra móvil, el <b>nonio</b>.</p>
${kf(FIG.calEj(),'El 0 pasa de 23 y coincide la raya 4: 23,4 mm.')}
<ol><li>Milímetros: la última raya de la regla <b>a la izquierda del 0</b> del nonio.</li><li>Décimas: la raya del nonio que queda <b>alineada</b> con una de la regla.</li></ol>
${tip('Funciona porque las diez divisiones del nonio ocupan 9 mm: cada una mide 0,9 mm.')}`,go:{tab:'medir',l:'Hacer el despiece en la Simulación 4',quiz:'medir'}},
{id:'herramientas',g:3,t:'Herramientas y uniones',html:()=>`${sb(8,1,'técnicas de manipulación')}
${kf(FIG.herr(),'Tres sierras, una lima y un sargento.')}
${tbl(['Tarea','Madera','Metal','Plástico'],[['Marcar','Lápiz','Punta de trazar','Rotulador'],['Cortar','Serrucho, sierra de marquetería','Sierra de arco, tijera de chapa','Cúter en láminas finas, sierra de marquetería'],['Desgastar','Escofina y lija','Lima','Lima fina y lija de agua'],['Agujerear','Taladro','Granete y taladro','Taladro despacio'],['Dar forma','Prensar láminas','Doblar en el tornillo de banco','Calentar y doblar (termoplásticos)']])}
<h4>Uniones</h4>
${kf(FIG.uniones(),'Dos se desmontan y dos son fijas.')}
<ul><li><b>Desmontables</b>: tornillo con tuerca, tirafondo, bridas, encajes.</li><li><b>Fijas</b>: cola, remache, soldadura.</li></ul>
${tbl(['Pegamento','Une'],[['Cola blanca','Madera, papel y cartón; hay que sujetar mientras seca'],['Termofusible (pistola)','Casi todo, para montajes rápidos; quema'],['Cola de contacto','Superficies grandes; necesita ventilación'],['Adhesivo para metacrilato','Metacrilato; solo con el profesorado y ventilación']])}
${tip('Si piensas en reparar o reciclar el objeto, usa uniones <b>desmontables</b>.')}`,go:{tab:'taller',l:'Elegir herramientas en la Simulación 5',quiz:'taller'}},
{id:'seguridad',g:3,t:'Seguridad e higiene',html:()=>`${sb(8,1,'trabajar sin hacerse daño')}
<p>La seguridad empieza <b>antes</b> de coger la herramienta.</p>
${tbl(['Riesgo','Cómo evitarlo'],[['Virutas en los ojos','Gafas de protección siempre que se corte, taladre o lije'],['Que la máquina te enganche','Pelo recogido, sin colgantes ni mangas sueltas; sin guantes junto a piezas que giran'],['Cortes','Cortar hacia fuera del cuerpo y con la pieza sujeta'],['Quemaduras','No tocar el soldador, la pistola de cola ni la boquilla de la impresora'],['Polvo y humos','Aspiración, ventilación y mascarilla adecuada'],['Ruido','Protección auditiva'],['Tropiezos','Suelo seco y despejado']])}
<h4>Señales</h4>
${kf(FIG.senales(),'La forma y el color ya dicen de qué tipo es.')}
<h4>Higiene y orden</h4>
<ul><li>No se come ni se bebe en el taller.</li><li>Lávate las manos al terminar.</li><li>Limpia con cepillo o aspirador: soplar levanta polvo y virutas.</li><li>Cada herramienta, en su sitio y en buen estado.</li></ul>
<h4>Si ocurre un accidente</h4>
<ol><li><b>Para</b> la máquina y que nadie más se haga daño.</li><li><b>Avisa</b> al profesor o profesora. Si es grave, se llama al <b>112</b>.</li><li>No muevas a la persona herida salvo que siga en peligro.</li></ol>
${warn('¿Guantes? Sí para manejar chapas o vidrio, y los adecuados para productos químicos. <b>No</b> con el taladro ni con otras máquinas que giran.')}`,go:{tab:'taller',l:'Preparar el taladro en la Simulación 5',quiz:'taller'}},
{id:'digital',g:3,t:'Taladrar bien y fabricación digital',html:()=>`${sb(8,3,'máquinas del taller')}
<h4>La velocidad del taladro</h4>
<p>Cuanto más duro es el material y más gruesa la broca, <b>más despacio</b> se gira.</p>
${eq('n = 1000 · v / (π · D)')}
<p>n en rpm; v, la velocidad de corte, en m/min; D, el diámetro, en mm.</p>
${tbl(['Material','v orientativa (m/min)'],Object.values(MTT.COR).map(c=>[c[0],nf(c[1],0)]))}
<p><b>Ejemplo.</b> Acero con una broca de 6 mm: 1000 · 25/(π · 6) = <b>1326 rpm</b>.</p>
${kf(FIG.talEj(),'Todo listo para taladrar la chapa.')}
<h4>Fabricación digital</h4>
<p>Una máquina hace la pieza a partir de un <b>archivo</b>. El camino es siempre parecido: <b>diseñar</b> en CAD, <b>preparar</b> con el programa de la máquina, <b>fabricar</b> y <b>acabar</b>.</p>
${tbl(['Máquina','Qué hace','Va bien para'],[['Impresora 3D','Añade material capa a capa','Piezas con volumen y formas raras'],['Cortadora láser','Corta y graba planchas','Piezas planas, rápidas y precisas'],['Fresadora CNC','Quita material con una fresa','Madera gruesa y relieves'],['Plóter de corte','Corta con una cuchilla','Vinilo, papel y cartulina']])}
${kf(FIG.digEj(),'La misma pared: el láser recorre el contorno; la impresora rellena todo el volumen.')}
<p><b>Ejemplo.</b> Una pared de 100 × 60 × 3 mm.</p>
<ol><li>Láser: contorno de 320 mm a 30/3 = 10 mm/s → <b>32 s</b>.</li><li>Impresora: con un relleno del 20 % se deposita el 44 % del volumen, 7,92 cm³. A 8 mm³/s son 990 s = <b>16,5 min</b>.</li></ol>
${warn('En el láser <b>nunca</b> se corta PVC: desprende cloruro de hidrógeno, un gas tóxico que además corroe la máquina. Tampoco se deja solo mientras corta, porque el material puede arder.')}`,go:{tab:'taller',l:'Comparar máquinas en la Simulación 5',quiz:'taller'}},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · Ordena: mineral de hierro, tornillo, varilla de acero. ¿Cuál es la materia prima? (1.º)',`<p>El <b>mineral</b> es la materia prima; la <b>varilla</b>, el material, y el <b>tornillo</b>, el producto.</p>`)}
${det('2 · ¿Por qué se usa contrachapado y no pino macizo en una pieza fina de maqueta? (1.º)',`<p>Porque sus láminas tienen la veta <b>cruzada</b>: no se abre al cortar ni al clavar.</p>`)}
${det('3 · En un tablero de 500 × 300 mm se cortan 10 piezas de 120 × 100 mm. ¿Qué parte se aprovecha? (1.º)',`<div class="eqb">10 · 120 · 100/(500 · 300) = 120 000/150 000 = 0,8 = <b>80 %</b></div>`)}
${det('4 · Vas a taladrar y llevas guantes, gafas y el pelo suelto. ¿Qué cambias? (1.º)',`<p>Fuera los <b>guantes</b> y a <b>recoger el pelo</b>. Además, la pieza tiene que estar <b>sujeta</b>.</p>`)}
${det('5 · Una pieza de 59 g ocupa 50 cm³. ¿Flota? ¿Qué puede ser? (3.º)',`<div class="eqb">59/50 = <b>1,18 g/cm³</b></div><p>Se hunde. Encaja con el metacrilato.</p>`)}
${det('6 · Un material saca 9, 6 y 4 en tres criterios de pesos 5, 3 y 2. ¿Qué nota tiene? (3.º)',`<div class="eqb">(5 · 9 + 3 · 6 + 2 · 4)/10 = 71/10 = <b>7,1</b></div>`)}
${det('7 · Una pieza de aluminio de 150 g se fabrica con la mitad de material reciclado. ¿Cuál es su huella? (3.º)',`<div class="eqb">Por kilo: 0,5 · 8 + 0,5 · 0,8 = 4,4 · 0,15 · 4,4 = <b>0,66 kg de CO₂e</b></div>`)}
${det('8 · ¿A qué velocidad se taladra metacrilato con una broca de 4 mm? (3.º)',`<div class="eqb">1000 · 20/(π · 4) = <b>1592 rpm</b></div>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Camino','materia prima → material → producto'],
['Familias','madera, metales, plásticos, pétreos y cerámicos, textiles'],
['Duro y tenaz','duro: no se raya; tenaz: aguanta golpes'],
['Plásticos','termoplástico (se remoldea), termoestable (no), elastómero (elástico)'],
['Densidad','masa/volumen; flota en agua si es menor que 1 g/cm³'],
['Tabla de pesos','nota = suma de (peso · nota)/suma de pesos'],
['Residuos','reducir, reutilizar, reparar y, al final, reciclar'],
['Huella','masa (kg) · huella por kilo; por uso, se divide entre los usos'],
['Piezas en fila','(largo del tablero + corte)/(largo de la pieza + corte), sin decimales'],
['Aprovechado','superficie de las piezas/superficie del tablero · 100'],
['Calibre','milímetros a la izquierda del 0 + décimas de la raya que coincide'],
['Taladro seguro','gafas, pelo recogido, pieza sujeta y sin guantes'],
['Velocidad de giro','n = 1000 · v/(π · D)'],
['Láser','corta planchas: tiempo = contorno/velocidad'],
['Impresora 3D','añade capas: tiempo = volumen depositado/caudal'],
['Emergencia','parar, avisar y, si es grave, 112']])}`}
];
return {GRP,SABERES,SEC};
};
