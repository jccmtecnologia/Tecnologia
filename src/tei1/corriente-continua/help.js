/* ===== Ayuda didáctica · textos del laboratorio de corriente continua ===== */
LAB.help=(function(){
const V={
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
const THEO={ohm:'ohm',asoc:'serie',calculos:'formulario'};
const H={
ohm:{icon:'⚡',title:'Simulación 1 · Ley de Ohm',intro:`<p>Una pila alimenta una resistencia. Cambia la tensión y la resistencia y observa la intensidad, la potencia y el punto de funcionamiento sobre la recta V-I.</p>`,vars:['ohV','ohR'],tech:`<div class="eqb">I = V / R · P = V·I = I²·R = V²/R · E = P·t · Q = R·I²·t</div>`},
asoc:{icon:'🔀',title:'Simulación 2 · Asociación de resistencias',intro:`<p>Elige serie, paralelo o una mixta. Se calcula la resistencia equivalente y el reparto de tensión, intensidad y potencia en cada resistencia. La potencia de la fuente coincide con la suma de las potencias de las resistencias.</p>`,vars:['asTopo','asV','asR1','asR2','asR3'],tech:`<div class="eqb">serie: R = ΣR, misma I · paralelo: 1/R = Σ1/R, misma V · mixta: se reduce por partes</div>`},
calculos:{icon:'🧮',title:'Calculadora',intro:`<p>Seis cálculos con su desarrollo: Ohm, resistencia de un conductor, energía y coste, divisor de tensión, serie y paralelo, y balance de un motor de corriente continua.</p>`,vars:['c1v','c1i','c1r','c2m','c2l','c2s','c3p','c3h','c3d','c3e','c4v','c4a','c4b','c5l','c6v','c6i','c6r','c6m','c6n'],tech:`<div class="eqb">R = ρ·L/S · V₂ = V·R₂/(R₁+R₂) · V = E′ + Rᵢ·I · η = P<sub>útil</sub>/P<sub>abs</sub> · M = P<sub>útil</sub>/ω</div>`},
teoria:{icon:'📖',title:'Recorrido teórico D',intro:`<p>Teoría del bloque D de Tecnología e Ingeniería I dedicada a corriente continua: magnitudes, Ohm, potencia, asociaciones, Kirchhoff y motor de c.c., con cuestiones resueltas y banco de problemas.</p>`,vars:[],tech:''},
retos:{icon:'🏆',title:'Retos y test',intro:`<p>Tests de al menos 10 preguntas y retos con datos aleatorios por simulación, y una prueba general que mezcla todo.</p>`,vars:[],tech:''}};
return {V,KPI,THEO,H};
})();
