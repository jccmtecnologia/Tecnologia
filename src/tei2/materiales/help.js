/* ===== Ayuda didáctica · textos del laboratorio de materiales y ensayos ===== */
LAB.help=(function(){
const V={
 ecMet:{n:'Metal',s:'—',u:'—',c:'n',t:'Cada metal cristaliza en una red concreta a temperatura ambiente. Su radio atómico R y su masa molar M permiten calcular el parámetro de red y la densidad.'},
 ecRot:{n:'Giro de la celda',s:'θ',u:'°',c:'q',t:'Gira la celda para ver qué átomos están en contacto: en la BCC, a lo largo de la diagonal del cubo; en la FCC, a lo largo de la diagonal de una cara.'},
 trMat:{n:'Material de la probeta',s:'—',u:'—',c:'n',t:'Cada material tiene su módulo E, su límite elástico σₑ, su resistencia σᵣ y su ductilidad. La fundición gris es frágil: rompe casi sin deformarse.'},
 trD0:{n:'Diámetro inicial',s:'d₀',u:'mm',c:'p',t:'Con él se calcula la sección inicial S₀ = π·d₀²/4. Una probeta más gruesa necesita más fuerza, pero el diagrama σ–ε es el mismo.'},
 trL0:{n:'Longitud inicial',s:'L₀',u:'mm',c:'p',t:'Distancia entre las marcas. ε = ΔL/L₀ no depende de L₀; en las probetas proporcionales L₀ = 5,65·√S₀.'},
 trE:{n:'Avance del ensayo',s:'—',u:'%',c:'t',t:'Cuánto se ha estirado la probeta. Los primeros pasos ocupan la zona elástica, ampliada para que se vea bien.'},
 duMat:{n:'Material ensayado',s:'—',u:'—',c:'n',t:'Su dureza decide el tamaño de la huella. Para materiales blandos se usa una constante K menor.'},
 duD:{n:'Diámetro de la bola',s:'D',u:'mm',c:'p',t:'Bola de acero templado o de metal duro. La normal es la de 10 mm; para piezas delgadas se usan bolas pequeñas.'},
 duK:{n:'Constante de ensayo',s:'K',u:'kp/mm²',c:'e',t:'Fija la carga: P = K·D². Se elige según el material para que la huella quede entre 0,25·D y 0,6·D.'},
 duP:{n:'Carga Vickers',s:'P',u:'kp',c:'e',t:'Fuerza con la que se presiona la pirámide de diamante. La dureza no depende de la carga elegida.'},
 duT:{n:'Tiempo de aplicación',s:'t',u:'s',c:'t',t:'Entre 10 y 30 s. Forma parte de la expresión normalizada.'},
 chMat:{n:'Material de la probeta',s:'—',u:'—',c:'n',t:'Los aceros BCC pierden tenacidad por debajo de su temperatura de transición; los FCC no.'},
 chT:{n:'Temperatura de la probeta',s:'T',u:'°C',c:'t',t:'Se enfría o calienta la probeta antes del golpe para ensayarla en sus condiciones de servicio.'},
 chM:{n:'Masa del péndulo',s:'m',u:'kg',c:'p',t:'Junto con L y α fija la energía inicial m·g·L·(1 − cos α).'},
 chL:{n:'Longitud del brazo',s:'L',u:'m',c:'p',t:'Distancia del eje al centro de la maza.'},
 chA:{n:'Ángulo inicial',s:'α',u:'°',c:'q',t:'Medido desde la vertical de reposo. Cuanto mayor, más altura y más energía inicial.'},
 ttTime:{n:'Tiempo de tratamiento',s:'t',u:'h',c:'t',t:'En los termoquímicos, la profundidad de la capa crece con √t: para el doble de capa hace falta cuatro veces más tiempo.'}
};
const KPI={};
const THEO={estructura:'redes',traccion:'diagrama',dureza:'brinell',charpy:'charpy',tratamientos:'termicos',calculos:'metodo'};
const H={
estructura:{icon:'⚛️',title:'Simulación 1 · Estructura cristalina y propiedades',
 intro:`<p>Los metales se ordenan en <b>celdas unidad</b>. Elige un metal: verás su red (BCC o FCC), cuántos átomos le corresponden a cada celda, su parámetro de red, el factor de empaquetamiento y la densidad calculada.</p><h4>Cómo usarla</h4><ol><li>Cambia entre «Red», «Esferas en contacto» y «Átomos cortados» para entender por qué hay 2 o 4 átomos por celda.</li><li>Gira la celda y localiza la diagonal en la que los átomos se tocan.</li><li>Compara la densidad calculada con la real del metal.</li><li>Abajo, pulsa cada propiedad mecánica para ver su animación y qué materiales destacan en ella.</li></ol>`,
 vars:['ecMet','ecRot'],
 tech:`<div class="eqb">BCC: a = 4R/√3 · n = 2 · FCC: a = 2√2·R · n = 4<br>FE = n·(4/3)πR³/a³ · ρ = n·M/(N<sub>A</sub>·a³)</div>`},
traccion:{icon:'📈',title:'Simulación 2 · Ensayo de tracción',
 intro:`<p>La máquina estira la probeta y dibuja la curva <b>σ–ε</b>. Los valores de los materiales son orientativos, pero las curvas tienen la forma real de cada uno.</p><h4>Cómo usarla</h4><ol><li>Pulsa «Ensayar» y observa las zonas: elástica, fluencia (en el S275), plástica y estricción.</li><li>Para el ensayo en la zona elástica y pulsa «Descargar aquí»: la probeta vuelve a su longitud.</li><li>Repite en la zona plástica: al descargar, queda deformación permanente.</li><li>Compara el acero con el aluminio (menor E: más pendiente baja) y con la fundición (frágil).</li></ol>`,
 vars:['trMat','trD0','trL0','trE'],
 tech:`<div class="eqb">σ = F/S₀ · ε = ΔL/L₀ · σ = E·ε · A = (L<sub>u</sub> − L₀)/L₀ · Z = (S₀ − S<sub>u</sub>)/S₀</div><p>La curva usa un modelo de Ramberg-Osgood ajustado para que el límite convencional del 0,2 % coincida con σₑ; el S275 tiene escalón de fluencia.</p>`},
dureza:{icon:'💎',title:'Simulación 3 · Ensayos de dureza',
 intro:`<p>Tres ensayos de penetración. En <b>Brinell</b> y <b>Vickers</b> se mide el tamaño de la huella; en <b>Rockwell</b>, su profundidad.</p><ol><li>En Brinell, elige la bola y la constante K: si la huella sale de 0,25·D–0,6·D, el ensayo no vale.</li><li>Desactiva «Mostrar la medida» y calcula tú la dureza con la huella; compruébala.</li><li>En Rockwell sigue los tres pasos (precarga, carga total, se retira la carga) y mira qué escala sirve para cada material.</li></ol>`,
 vars:['duMat','duD','duK','duP','duT'],
 tech:`<div class="eqb">HB = 2P/[π·D·(D − √(D² − d²))] · P = K·D² · HV = 1,8544·P/d² · HRC = 100 − e/0,002 · HRB = 130 − e/0,002</div>`},
charpy:{icon:'🔨',title:'Simulación 4 · Péndulo de Charpy',
 intro:`<p>El péndulo parte del ángulo α, rompe la probeta entallada y sube hasta β. La diferencia de energía potencial es la energía absorbida.</p><ol><li>Suelta el péndulo con el S275 a 20 °C y anota β y la resiliencia.</li><li>Baja la temperatura a −60 °C: el acero BCC se vuelve frágil.</li><li>Repite con el inoxidable austenítico (FCC): apenas cambia.</li><li>Si la energía del péndulo no basta, la probeta no rompe: sube m, L o α.</li></ol>`,
 vars:['chMat','chT','chM','chL','chA'],
 tech:`<div class="eqb">E = m·g·L·(cos β − cos α) · ρ = E/S</div><p>La energía frente a la temperatura sigue una curva en tangente hiperbólica, típica de la transición dúctil-frágil.</p>`},
tratamientos:{icon:'🔥',title:'Simulación 5 · Tratamientos',
 intro:`<p>Elige la familia y el tratamiento y pulsa «Aplicar». Verás el ciclo temperatura-tiempo, la sección de la pieza y cómo cambian la dureza, la tenacidad, la ductilidad y las tensiones internas.</p><ol><li>Compara temple y recocido: el mismo calentamiento, distinto enfriamiento.</li><li>Aplica un revenido y mira qué gana y qué pierde el acero templado.</li><li>En los termoquímicos, cambia el tiempo y observa cómo crece la capa.</li></ol>`,
 vars:['ttTime'],
 tech:`<p>Las barras son cualitativas (0 = muy bajo, 1 = muy alto) respecto a un acero de partida. Profundidad de capa: e ≈ k·√t.</p>`},
calculos:{icon:'🧮',title:'Calculadora',
 intro:`<p>Introduce los datos (admite coma decimal) y obtén cada resultado con su fórmula, su desarrollo y su <b>unidad</b>. Los valores iniciales de la tracción son los del modelo de examen de la UCLM.</p>`,vars:[],tech:''},
teoria:{icon:'📖',title:'Recorrido teórico · Materiales y ensayos',
 intro:`<p>Teoría ordenada según los saberes básicos de Castilla-La Mancha, con la ficha del Ejercicio 4 de la PAU, problemas resueltos y formulario. Marca cada apartado como estudiado para ver tu progreso, y descarga los apuntes en PDF.</p>`,vars:[],tech:''},
retos:{icon:'🏆',title:'Retos y test',
 intro:`<p>Elige un laboratorio y haz su test (al menos 10 preguntas) y sus retos con datos aleatorios. El <b>Simulacro PAU</b> reproduce el Ejercicio 4 competencial (tracción, Hooke, Brinell o Charpy) con un selector de unidad en cada resultado y la penalización por unidades de la UCLM.</p>`,vars:[],tech:''}
};
return {V,KPI,THEO,H};
})();
