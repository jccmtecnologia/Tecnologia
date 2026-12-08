/* ===== Ayuda didáctica · textos del laboratorio de mecanismos ===== */
LAB.help=(function(){
const V={
 plN:{n:'Velocidad de entrada',s:'n₁',u:'rpm',c:'w',t:'Revoluciones por minuto de la polea motriz.'},
 plD1:{n:'Diámetro de la polea motriz',s:'D₁',u:'mm',c:'p',t:'Polea unida al motor. Con la conducida fija, una motriz mayor da más velocidad de salida.'},
 plD2:{n:'Diámetro de la polea conducida',s:'D₂',u:'mm',c:'p',t:'Polea que recibe el movimiento. Una conducida mayor reduce la velocidad y aumenta el par.'},
 plM:{n:'Par de entrada',s:'M₁',u:'N·m',c:'t',t:'Momento que aplica el motor al eje de la polea motriz.'},
 plEta:{n:'Rendimiento',s:'η',u:'%',c:'e',t:'Fracción de la potencia que llega a la salida; el resto se pierde por rozamiento.'},
 plC:{n:'Distancia entre ejes',s:'C',u:'mm',c:'p',t:'Separación entre los centros de las dos poleas; sirve para estimar la longitud de la correa.'},
 enTipo:{n:'Tipo',s:'—',u:'—',c:'n',t:'Par de engranajes o tren compuesto de dos etapas.'},
 enZ1:{n:'Dientes de la rueda 1',s:'z₁',u:'—',c:'p',t:'Rueda motriz de la primera etapa.'},
 enZ2:{n:'Dientes de la rueda 2',s:'z₂',u:'—',c:'p',t:'Rueda conducida de la primera etapa.'},
 enZ3:{n:'Dientes de la rueda 3',s:'z₃',u:'—',c:'p',t:'Rueda motriz de la segunda etapa, en el mismo eje que la 2.'},
 enZ4:{n:'Dientes de la rueda 4',s:'z₄',u:'—',c:'p',t:'Rueda conducida de la segunda etapa.'},
 enM:{n:'Módulo',s:'m',u:'mm',c:'p',t:'Tamaño del diente. Dos ruedas sólo engranan si tienen el mismo módulo.'},
 enN:{n:'Velocidad de entrada',s:'n₁',u:'rpm',c:'w',t:'Velocidad de la primera rueda.'},
 enMo:{n:'Par de entrada',s:'M₁',u:'N·m',c:'t',t:'Momento en el eje de entrada.'},
 enEta:{n:'Rendimiento por engrane',s:'η',u:'%',c:'e',t:'Cada pareja que engrana pierde algo de potencia por rozamiento.'},
 sfE:{n:'Entradas del tornillo',s:'z₁',u:'—',c:'p',t:'Número de hélices del tornillo; una entrada avanza un diente de la corona por vuelta.'},
 sfZ:{n:'Dientes de la corona',s:'Z',u:'—',c:'p',t:'Número de dientes de la rueda que engrana con el tornillo.'},
 sfN:{n:'Velocidad del tornillo',s:'n',u:'rpm',c:'w',t:'Velocidad del eje de entrada.'},
 sfM:{n:'Par de entrada',s:'M₁',u:'N·m',c:'t',t:'Momento en el eje del tornillo.'},
 sfEta:{n:'Rendimiento',s:'η',u:'%',c:'e',t:'Suele ser bajo por el rozamiento; si es menor del 50 % el mecanismo suele ser irreversible.'},
 mvTipo:{n:'Mecanismo',s:'—',u:'—',c:'n',t:'Piñón-cremallera, tornillo-tuerca o biela-manivela.'},
 mvM:{n:'Módulo',s:'m',u:'mm',c:'p',t:'Tamaño del diente del piñón y de la cremallera.'},
 mvZ:{n:'Dientes del piñón',s:'z',u:'—',c:'p',t:'Cuántos más dientes, más avanza la cremallera por vuelta.'},
 mvP:{n:'Paso del tornillo',s:'p',u:'mm',c:'p',t:'Distancia que avanza la tuerca en una vuelta de una entrada.'},
 mvE:{n:'Entradas',s:'e',u:'—',c:'p',t:'Número de hélices del tornillo; multiplica el avance por vuelta.'},
 mvN:{n:'Velocidad de giro',s:'n',u:'rpm',c:'w',t:'Revoluciones por minuto del piñón o del tornillo.'},
 mvR:{n:'Radio de la manivela',s:'r',u:'mm',c:'p',t:'La carrera del émbolo vale el doble.'},
 mvL:{n:'Longitud de la biela',s:'L',u:'mm',c:'p',t:'Debe ser mayor que el radio de la manivela.'},
 mvT:{n:'Ángulo de la manivela',s:'θ',u:'º',c:'t',t:'Posición de la manivela respecto a la horizontal; 0º y 180º son los puntos muertos.'},
 c1a:{n:'Polea o rueda motriz',s:'D₁ o z₁',u:'mm o —',c:'p',t:'Diámetro de la polea o número de dientes de la rueda motriz.'},c1b:{n:'Polea o rueda conducida',s:'D₂ o z₂',u:'mm o —',c:'p',t:'Diámetro o número de dientes de la conducida.'},c1n:{n:'Velocidad de entrada',s:'n₁',u:'rpm',c:'w',t:'Velocidad de la motriz.'},
 c2p:{n:'Potencia',s:'P',u:'W',c:'p',t:'Déjala vacía si quieres calcularla.'},c2n:{n:'Velocidad',s:'n',u:'rpm',c:'w',t:'Déjala vacía si quieres calcularla.'},c2m:{n:'Par',s:'M',u:'N·m',c:'t',t:'Déjalo vacío si quieres calcularlo.'},
 c3m:{n:'Módulo',s:'m',u:'mm',c:'p',t:'Tamaño del diente.'},c3a:{n:'Dientes de la rueda 1',s:'z₁',u:'—',c:'p',t:'Rueda motriz.'},c3b:{n:'Dientes de la rueda 2',s:'z₂',u:'—',c:'p',t:'Rueda conducida.'},
 c4l:{n:'Lista de dientes',s:'z',u:'—',c:'p',t:'Números de dientes separados por punto y coma, por parejas (motriz; conducida; motriz; conducida…).'},c4n:{n:'Velocidad de entrada',s:'n₁',u:'rpm',c:'w',t:'Velocidad de la primera rueda.'},
 c5t:{n:'Mecanismo',s:'—',u:'—',c:'n',t:'Piñón-cremallera o tornillo-tuerca.'},c5a:{n:'Módulo o paso',s:'m / p',u:'mm',c:'p',t:'Módulo del piñón o paso del tornillo.'},c5b:{n:'Dientes o entradas',s:'z / e',u:'—',c:'p',t:'Número de dientes del piñón o de entradas del tornillo.'},c5n:{n:'Velocidad de giro',s:'n',u:'rpm',c:'w',t:'Revoluciones por minuto.'},
 c6r:{n:'Radio de la manivela',s:'r',u:'mm',c:'p',t:'Longitud de la manivela.'},c6l:{n:'Longitud de la biela',s:'L',u:'mm',c:'p',t:'Debe ser mayor que r.'},c6t:{n:'Ángulo',s:'θ',u:'º',c:'t',t:'Entre 0º y 360º.'}};
const KPI={};
const THEO={poleas:'poleas',engranajes:'engranajes',sinfin:'sinfin',movimiento:'lineal',calculos:'formulario'};
const H={
poleas:{icon:'🔄',title:'Simulación 1 · Poleas y correa',intro:`<p>Una polea motriz arrastra a otra conducida con una correa. Cambia los diámetros y observa la velocidad y el par de salida, la velocidad de la correa y su longitud aproximada.</p>`,vars:['plN','plD1','plD2','plM','plEta','plC'],tech:`<div class="eqb">i = n₂/n₁ = D₁/D₂ · M₂ = η·M₁/i · P₂ = η·P₁ · v = π·D₁·n₁/60 · L ≈ 2C + π(D₁+D₂)/2 + (D₂−D₁)²/4C</div>`},
engranajes:{icon:'⚙️',title:'Simulación 2 · Engranajes',intro:`<p>Un par de ruedas dentadas o un tren compuesto de dos etapas. Se calculan la relación, la velocidad y el par de salida y, para el par, los diámetros y la distancia entre ejes.</p>`,vars:['enTipo','enZ1','enZ2','enZ3','enZ4','enM','enN','enMo','enEta'],tech:`<div class="eqb">d = m·z · a = m(z₁+z₂)/2 · i = z₁/z₂ · tren: i = (z₁/z₂)(z₃/z₄) · M₂ = η<sup>k</sup>·M₁/i</div>`},
sinfin:{icon:'🐛',title:'Simulación 3 · Tornillo sin fin y corona',intro:`<p>Un tornillo sin fin mueve una corona con el eje cruzado a 90º. Se obtiene una gran reducción de velocidad en una sola etapa y se indica si el mecanismo es irreversible.</p>`,vars:['sfE','sfZ','sfN','sfM','sfEta'],tech:`<div class="eqb">i = z₁/Z · n₂ = n·z₁/Z · M₂ = η·M₁/i · irreversible (orientativo) si η &lt; 50 %</div>`},
movimiento:{icon:'↔️',title:'Simulación 4 · Transformación del movimiento',intro:`<p>Mecanismos que convierten un giro en un movimiento rectilíneo: piñón-cremallera, tornillo-tuerca y biela-manivela.</p>`,vars:['mvTipo','mvM','mvZ','mvP','mvE','mvN','mvR','mvL','mvT'],tech:`<div class="eqb">cremallera: avance = π·m·z · tornillo: avance = p·e · v = avance·n/60 · biela: x = r·cos θ + √(L² − r²·sen² θ), carrera = 2r</div>`},
calculos:{icon:'🧮',title:'Calculadora',intro:`<p>Seis cálculos con su desarrollo: relación de transmisión, par, potencia y velocidad, geometría de un engranaje, tren de engranajes, avance lineal y biela-manivela.</p>`,vars:['c1a','c1b','c1n','c2p','c2n','c2m','c3m','c3a','c3b','c4l','c4n','c5t','c5a','c5b','c5n','c6r','c6l','c6t'],tech:`<div class="eqb">i = D₁/D₂ = z₁/z₂ · P = M·ω · ω = 2π·n/60 · d = m·z · a = m(z₁+z₂)/2 · v = avance·n/60</div>`},
teoria:{icon:'📖',title:'Recorrido teórico C',intro:`<p>Teoría del bloque C de Tecnología e Ingeniería I dedicada a mecanismos: transmisión, poleas, engranajes, sin fin, transformación del movimiento, con cuestiones resueltas y banco de problemas.</p>`,vars:[],tech:''},
retos:{icon:'🏆',title:'Retos y test',intro:`<p>Tests de al menos 10 preguntas y retos con datos aleatorios por simulación, y una prueba general que mezcla todo.</p>`,vars:[],tech:''}};
return {V,KPI,THEO,H};
})();
