/* ===== Ayuda didáctica · textos del laboratorio de corriente continua ===== */
LAB.help=(function(){
const V={
 smSel:{n:'Nombre del símbolo',s:'—',u:'—',c:'n',t:'Elige el componente que representa el símbolo dibujado.'},
 meV:{n:'Tensión de la fuente',s:'V',u:'V',c:'e',t:'Tensión que da la pila a las dos resistencias en serie.'},
 meR1:{n:'Resistencia R₁',s:'R₁',u:'Ω',c:'p',t:'Primera resistencia en serie.'},
 meR2:{n:'Resistencia R₂',s:'R₂',u:'Ω',c:'p',t:'Segunda resistencia en serie; el voltímetro mide su tensión.'},
 meA:{n:'Amperímetro',s:'A',u:'—',c:'n',t:'Colócalo en serie (bien) o en paralelo con R₁ (mal: la cortocircuita).'},
 meVm:{n:'Voltímetro',s:'V',u:'—',c:'n',t:'Colócalo en paralelo con R₂ (bien) o en serie con R₂ (mal: corta la corriente).'},
 exR:{n:'Resistencia ensayada',s:'R',u:'Ω',c:'p',t:'Valor nominal de la resistencia que se mide. Cambiarlo borra la tabla.'},
 exV:{n:'Tensión aplicada',s:'V',u:'V',c:'e',t:'Tensión de cada medida. Toma varias con tensiones distintas.'},
 ldVs:{n:'Tensión de la fuente',s:'Vs',u:'V',c:'e',t:'Tensión de la fuente que alimenta los LED y su resistencia.'},
 ldN:{n:'LED en serie',s:'N',u:'—',c:'p',t:'Cuántos LED se conectan en serie; sus tensiones se suman.'},
 ldVf:{n:'Tensión de cada LED',s:'Vf',u:'V',c:'e',t:'Caída de tensión de un LED encendido; depende de su color.'},
 ldI:{n:'Intensidad del LED',s:'If',u:'mA',c:'t',t:'Intensidad con la que debe funcionar cada LED.'},
 ohV:{n:'Tensión de la pila',s:'V',u:'V',c:'e',t:'Diferencia de potencial que empuja a las cargas. Con la misma resistencia, más tensión da más intensidad.'},
 ohR:{n:'Resistencia',s:'R',u:'Ω',c:'p',t:'Oposición al paso de la corriente. Con la misma tensión, más resistencia da menos intensidad.'},
 asTopo:{n:'Conexión',s:'—',u:'—',c:'n',t:'Forma de conectar las tres resistencias: en serie, en paralelo o en una de las dos mixtas.'},
 asV:{n:'Tensión de la fuente',s:'V',u:'V',c:'e',t:'Tensión aplicada al conjunto de las tres resistencias.'},
 asR1:{n:'Resistencia R₁',s:'R₁',u:'Ω',c:'p',t:'Primera resistencia de la asociación.'},
 asR2:{n:'Resistencia R₂',s:'R₂',u:'Ω',c:'p',t:'Segunda resistencia de la asociación.'},
 asR3:{n:'Resistencia R₃',s:'R₃',u:'Ω',c:'p',t:'Tercera resistencia de la asociación.'},
 c1v:{n:'Tensión',s:'V',u:'V',c:'e',t:'Déjala vacía si quieres calcularla.'},c1i:{n:'Intensidad',s:'I',u:'A',c:'t',t:'En amperios. Déjala vacía si quieres calcularla.'},c1r:{n:'Resistencia',s:'R',u:'Ω',c:'p',t:'Déjala vacía si quieres calcularla.'},
 c2m:{n:'Material',s:'ρ',u:'Ω·mm²/m',c:'n',t:'Resistividad orientativa a 20 ºC.'},c2l:{n:'Longitud',s:'L',u:'m',c:'p',t:'Longitud total del conductor (ida y vuelta si hay retorno).'},c2s:{n:'Sección',s:'S',u:'mm²',c:'p',t:'Área de la sección transversal del conductor.'},
 c3p:{n:'Potencia',s:'P',u:'W',c:'p',t:'Potencia del aparato.'},c3h:{n:'Horas al día',s:'t',u:'h',c:'t',t:'Tiempo de funcionamiento diario.'},c3d:{n:'Días',s:'—',u:'—',c:'t',t:'Número de días.'},c3e:{n:'Precio de la energía',s:'—',u:'€/kWh',c:'p',t:'Precio por kilovatio hora.'},
 c4v:{n:'Tensión de entrada',s:'V',u:'V',c:'e',t:'Tensión aplicada al conjunto de R₁ y R₂.'},c4a:{n:'Resistencia R₁',s:'R₁',u:'Ω',c:'p',t:'Resistencia superior del divisor.'},c4b:{n:'Resistencia R₂',s:'R₂',u:'Ω',c:'p',t:'Resistencia sobre la que se toma la salida.'},
 c5l:{n:'Lista de resistencias',s:'R',u:'Ω',c:'p',t:'Valores separados por punto y coma; se calcula su asociación en serie y en paralelo.'},
 c6v:{n:'Tensión del motor',s:'V',u:'V',c:'e',t:'Tensión aplicada al inducido.'},c6i:{n:'Intensidad absorbida',s:'I',u:'A',c:'t',t:'Corriente del inducido.'},c6r:{n:'Resistencia del inducido',s:'Rᵢ',u:'Ω',c:'p',t:'Origina pérdidas por efecto Joule.'},c6m:{n:'Pérdidas mecánicas',s:'P<sub>m</sub>',u:'W',c:'q',t:'Rozamientos y ventilación.'},c6n:{n:'Velocidad',s:'n',u:'rpm',c:'w',t:'Revoluciones por minuto del eje.'}};
const KPI={};
const THEO={ohm:'ohm',asoc:'serie',esquemas:'esquemas',calculos:'formulario'};
const H={
ohm:{icon:'⚡',title:'Simulación 1 · Ley de Ohm',intro:`<p>Una pila alimenta una resistencia. Cambia la tensión y la resistencia y observa la intensidad, la potencia y el punto de funcionamiento sobre la recta V-I.</p>`,vars:['ohV','ohR'],tech:`<div class="eqb">I = V / R · P = V·I = I²·R = V²/R · E = P·t · Q = R·I²·t</div>`},
asoc:{icon:'🔀',title:'Simulación 2 · Asociación de resistencias',intro:`<p>Elige serie, paralelo o una mixta. Se calcula la resistencia equivalente y el reparto de tensión, intensidad y potencia en cada resistencia. La potencia de la fuente coincide con la suma de las potencias de las resistencias.</p>`,vars:['asTopo','asV','asR1','asR2','asR3'],tech:`<div class="eqb">serie: R = ΣR, misma I · paralelo: 1/R = Σ1/R, misma V · mixta: se reduce por partes</div>`},
esquemas:{icon:'📐',title:'Simulación 3 · Esquemas, ensayo y proyecto',intro:`<p>Cuatro apartados: reconocer símbolos normalizados, colocar el amperímetro y el voltímetro, hacer un ensayo simulado con toma de datos y dimensionar la resistencia de un LED.</p>`,vars:['smSel','meV','meR1','meR2','meA','meVm','exR','exV','ldVs','ldN','ldVf','ldI'],tech:`<div class="eqb">amperímetro en serie · voltímetro en paralelo · R media = media(V/I) · R = (Vs − N·Vf)/If · resistencia comercial E12 igual o superior</div>`},
calculos:{icon:'🧮',title:'Calculadora',intro:`<p>Seis cálculos con su desarrollo: Ohm, resistencia de un conductor, energía y coste, divisor de tensión, serie y paralelo, y balance de un motor de corriente continua.</p>`,vars:['c1v','c1i','c1r','c2m','c2l','c2s','c3p','c3h','c3d','c3e','c4v','c4a','c4b','c5l','c6v','c6i','c6r','c6m','c6n'],tech:`<div class="eqb">R = ρ·L/S · V₂ = V·R₂/(R₁+R₂) · V = E′ + Rᵢ·I · η = P<sub>útil</sub>/P<sub>abs</sub> · M = P<sub>útil</sub>/ω</div>`},
teoria:{icon:'📖',title:'Recorrido teórico D',intro:`<p>Teoría del bloque D de Tecnología e Ingeniería I dedicada a corriente continua: magnitudes, Ohm, potencia, asociaciones, Kirchhoff y motor de c.c., con cuestiones resueltas y banco de problemas.</p>`,vars:[],tech:''},
retos:{icon:'🏆',title:'Retos y test',intro:`<p>Tests de al menos 10 preguntas y retos con datos aleatorios por simulación, y una prueba general que mezcla todo.</p>`,vars:[],tech:''}};
return {V,KPI,THEO,H};
})();
