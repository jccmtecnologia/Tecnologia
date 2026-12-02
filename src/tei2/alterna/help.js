/* ===== Ayuda didáctica · textos del laboratorio de corriente alterna ===== */
LAB.help=(function(){
const V={
 onPre:{n:'Fuente',s:'—',u:'—',c:'n',t:'Valores típicos: la red europea (230 V, 50 Hz), la americana (120 V, 60 Hz) o un generador de laboratorio. Los valores de la red son eficaces.'},
 onV:{n:'Valor máximo',s:'V<sub>máx</sub>',u:'V',c:'e',t:'Amplitud de la onda: el mayor valor que alcanza la tensión. El eficaz es V<sub>máx</sub>/√2.'},
 onF:{n:'Frecuencia',s:'f',u:'Hz',c:'t',t:'Ciclos por segundo. Con 50 Hz cada ciclo dura 20 ms. La pulsación es ω = 2π·f.'},
 onP:{n:'Fase inicial',s:'φ₀',u:'°',c:'q',t:'Ángulo del fasor en t = 0. Desplaza la onda en el tiempo sin cambiar su forma.'},
 onT:{n:'Instante',s:'t',u:'ms',c:'t',t:'Momento en el que se calcula el valor instantáneo v(t). Recorre dos periodos.'},
 onVd:{n:'Escala vertical',s:'—',u:'V/div',c:'p',t:'Voltios que vale cada división vertical de la pantalla del osciloscopio.'},
 onTd:{n:'Base de tiempos',s:'—',u:'ms/div',c:'p',t:'Tiempo que vale cada división horizontal. En automático se ajusta para ver unos dos periodos.'},
 reV:{n:'Tensión eficaz',s:'V',u:'V',c:'e',t:'Valor eficaz de la tensión aplicada al receptor.'},
 reF:{n:'Frecuencia',s:'f',u:'Hz',c:'t',t:'Cambia la reactancia de la bobina (crece con f) y la del condensador (baja con f). La resistencia no depende de ella.'},
 reR:{n:'Resistencia',s:'R',u:'Ω',c:'w',t:'Oposición al paso de la corriente que convierte la energía en calor.'},
 reL:{n:'Inductancia',s:'L',u:'mH',c:'n',t:'Coeficiente de autoinducción de la bobina. 1 mH = 10⁻³ H. X<sub>L</sub> = 2π·f·L.'},
 reC:{n:'Capacidad',s:'C',u:'µF',c:'p',t:'Carga que almacena el condensador por voltio. 1 µF = 10⁻⁶ F. X<sub>C</sub> = 1/(2π·f·C).'},
 seV:{n:'Tensión del generador',s:'V',u:'V',c:'e',t:'Valor eficaz de la tensión del generador del circuito.'},
 seF:{n:'Frecuencia',s:'f',u:'Hz',c:'t',t:'Al cambiarla cambian X<sub>L</sub> y X<sub>C</sub>. Cuando son iguales hay resonancia.'},
 seR:{n:'Resistencia',s:'R',u:'Ω',c:'w',t:'Única parte que consume potencia activa: P = I²·R. Limita la corriente en la resonancia.'},
 seL:{n:'Inductancia',s:'L',u:'mH',c:'n',t:'Bobina en serie. Desmarca «Hay bobina» para tener un circuito RC.'},
 seC:{n:'Capacidad',s:'C',u:'µF',c:'p',t:'Condensador en serie. Desmarca «Hay condensador» para tener un circuito RL.'},
 paV:{n:'Tensión del generador',s:'V',u:'V',c:'e',t:'En paralelo, es la tensión común de todas las ramas (en un circuito mixto, la del conjunto).'},
 paF:{n:'Frecuencia',s:'f',u:'Hz',c:'t',t:'Determina las reactancias de cada rama.'},
 paST:{n:'Tramo en serie',s:'Zₛ',u:'—',c:'n',t:'Elementos que van delante del grupo en paralelo en el circuito mixto.'},
 paSR:{n:'Resistencia del tramo serie',s:'Rₛ',u:'Ω',c:'w',t:'Resistencia en serie con el paralelo.'},
 paSL:{n:'Inductancia del tramo serie',s:'Lₛ',u:'mH',c:'n',t:'Bobina en serie con el paralelo.'},
 paSC:{n:'Capacidad del tramo serie',s:'Cₛ',u:'µF',c:'p',t:'Condensador en serie con el paralelo.'}
};
[1,2,3].forEach(k=>{const s='₁₂₃'[k-1];
 V['paT'+k]={n:'Elementos de la rama '+k,s:'Z'+s,u:'—',c:'n',t:'Qué hay en esta rama: una R, una L o una C, o varias en serie (una bobina real es R y L en serie).'};
 V['paR'+k]={n:'Resistencia de la rama '+k,s:'R'+s,u:'Ω',c:'w',t:'Parte resistiva de la impedancia de la rama.'};
 V['paL'+k]={n:'Inductancia de la rama '+k,s:'L'+s,u:'mH',c:'n',t:'X<sub>L</sub> = 2π·f·L: retrasa la corriente de la rama.'};
 V['paC'+k]={n:'Capacidad de la rama '+k,s:'C'+s,u:'µF',c:'p',t:'X<sub>C</sub> = 1/(2π·f·C): adelanta la corriente de la rama.'}});
Object.assign(V,{
 poV:{n:'Tensión de la red',s:'V',u:'V',c:'e',t:'Tensión eficaz de la instalación. La corriente de la línea es I = S/V.'},
 poF:{n:'Frecuencia de la red',s:'f',u:'Hz',c:'t',t:'Interviene en el cálculo de la capacidad de la batería: C = Q<sub>C</sub>/(2π·f·V²).'},
 poP1:{n:'Potencia del compresor',s:'P₁',u:'kW',c:'w',t:'Potencia activa que absorbe el motor.'},
 poC1:{n:'Factor de potencia del compresor',s:'cos φ₁',u:'—',c:'q',t:'Los motores tienen un factor de potencia inductivo, típicamente entre 0,7 y 0,9.'},
 poP2:{n:'Potencia del alumbrado y las estufas',s:'P₂',u:'kW',c:'w',t:'Receptores resistivos: cos φ = 1 y no piden reactiva.'},
 poP3:{n:'Potencia del taladro',s:'P₃',u:'kW',c:'w',t:'Potencia activa del segundo motor.'},
 poC3:{n:'Factor de potencia del taladro',s:'cos φ₃',u:'—',c:'q',t:'Un motor que trabaja con poca carga tiene peor factor de potencia.'},
 poCos2:{n:'Factor de potencia deseado',s:'cos φ₂',u:'—',c:'q',t:'Valor al que se quiere llevar la instalación con la batería de condensadores. Suele buscarse 0,95 o más.'},
 trVL:{n:'Tensión de línea',s:'V<sub>L</sub>',u:'V',c:'e',t:'Tensión entre dos fases. La de fase (entre fase y neutro) es V<sub>L</sub>/√3.'},
 trR:{n:'Resistencia por fase',s:'R',u:'Ω',c:'w',t:'Parte resistiva de cada una de las tres impedancias iguales de la carga.'},
 trX:{n:'Reactancia por fase',s:'X',u:'Ω',c:'n',t:'Parte inductiva de cada impedancia (un motor, por ejemplo).'},
 trT:{n:'Ángulo ω·t',s:'ω·t',u:'°',c:'t',t:'Instante del ciclo: los fasores giran y sus proyecciones son los valores instantáneos.'}});
const KPI={};
const THEO={onda:'magnitudes',receptores:'bobina',serie:'serie',paralelo:'paralelo',potencias:'potencias',trifasica:'trifasica',calculos:'metodo'};
const H={
onda:{icon:'〰️',title:'Simulación 1 · La onda senoidal',
 intro:`<p>La tensión alterna se describe con unas pocas magnitudes: valor máximo, eficaz y medio, periodo, frecuencia y pulsación. Aquí las ves en un <b>osciloscopio</b>, en un <b>fasor</b> que gira y en un <b>alternador</b>.</p><h4>Cómo usarla</h4><ol><li>Elige la red europea y lee en la pantalla el valor máximo (divisiones × V/div) y el periodo (divisiones × ms/div).</li><li>Pulsa «Girar» y mira cómo la proyección del fasor dibuja la senoide.</li><li>Mueve el instante t y comprueba el valor instantáneo en el desarrollo.</li><li>Pulsa «Reto: lee el osciloscopio»: se ocultan los valores y tienes que calcularlos tú.</li></ol>`,
 vars:['onPre','onV','onF','onP','onT','onVd','onTd'],
 tech:`<div class="eqb">v(t) = V<sub>máx</sub>·sen(ω·t + φ₀) · ω = 2π·f · T = 1/f<br>V<sub>ef</sub> = V<sub>máx</sub>/√2 · V<sub>med</sub> = 2·V<sub>máx</sub>/π · factor de forma π/(2√2) ≈ 1,11</div><p>El valor medio se calcula en un semiperiodo; en un periodo completo la media de una senoide es cero.</p>`},
receptores:{icon:'🔌',title:'Simulación 2 · Resistencia, bobina y condensador',
 intro:`<p>Cada receptor ideal, por separado, conectado a la misma tensión. Fíjate en el <b>desfase</b> entre la tensión (naranja) y la corriente (azul) y en cómo cambia la <b>reactancia</b> con la frecuencia.</p><ol><li>Con la resistencia, las dos ondas pasan por cero a la vez.</li><li>Con la bobina, la corriente llega a su máximo un cuarto de periodo más tarde.</li><li>Con el condensador, un cuarto de periodo antes.</li><li>Activa la potencia instantánea: con L o C su media es cero.</li></ol>`,
 vars:['reV','reF','reR','reL','reC'],
 tech:`<div class="eqb">R: I = V/R, φ = 0° · L: X<sub>L</sub> = ω·L, φ = +90° · C: X<sub>C</sub> = 1/(ω·C), φ = −90°</div><p>φ es el desfase de la tensión respecto a la corriente. Las escalas del osciloscopio se ajustan solas para que se vean las dos ondas.</p>`},
serie:{icon:'➰',title:'Simulación 3 · Circuito RLC en serie',
 intro:`<p>Un circuito de una malla con un generador, como los de la PAU. La corriente es común y se toma como referencia; las tensiones de R, L y C se suman como fasores.</p><ol><li>Compara V<sub>L</sub> y V<sub>C</sub> con la tensión del generador: pueden ser mayores.</li><li>Quita el condensador (RL) o la bobina (RC) y mira cómo cambia el triángulo.</li><li>Pulsa «Llevar a la resonancia»: Z = R y la corriente es máxima.</li><li>Activa el desarrollo con números complejos para ver la misma solución en forma binómica y polar.</li></ol>`,
 vars:['seV','seF','seR','seL','seC'],
 tech:`<div class="eqb">Z = √(R² + (X<sub>L</sub> − X<sub>C</sub>)²) · I = V/Z · cos φ = R/Z · f₀ = 1/(2π·√(L·C))</div><p>Receptores ideales; la resistencia de la bobina se incluye en R.</p>`},
paralelo:{icon:'🔀',title:'Simulación 4 · Circuitos en paralelo y mixtos',
 intro:`<p>Ramas en paralelo con la misma tensión; la corriente total es la suma fasorial de las corrientes de las ramas. En modo mixto, un tramo en serie va delante del paralelo.</p><ol><li>Pon una bobina real (R y L) en paralelo con un condensador: mira cómo baja la corriente total.</li><li>Compara la suma de los módulos de las corrientes con la corriente total.</li><li>Cambia el método del desarrollo: complejos o potencias (Boucherot).</li><li>Pasa a «Mixto» y observa la tensión del paralelo.</li></ol>`,
 vars:['paV','paF','paT1','paR1','paL1','paC1','paT2','paST'],
 tech:`<div class="eqb">Ī<sub>k</sub> = V̄/Z̄<sub>k</sub> · Ī = ΣĪ<sub>k</sub> · 1/Z̄<sub>p</sub> = Σ1/Z̄<sub>k</sub> · Z̄ = Z̄ₛ + Z̄<sub>p</sub> · S̄ = V̄·Ī*</div>`},
potencias:{icon:'📐',title:'Simulación 5 · Potencias y mejora del factor de potencia',
 intro:`<p>Una instalación con dos motores y receptores resistivos. Las potencias activas y reactivas se suman (Boucherot) y con ellas sale el triángulo de potencias de todo el taller.</p><ol><li>Desconecta los receptores uno a uno y mira cómo cambia el factor de potencia.</li><li>Elige el cos φ deseado: verás la reactiva y la capacidad de la batería.</li><li>Conecta la batería: la potencia activa no cambia, pero la corriente baja.</li></ol>`,
 vars:['poV','poF','poP1','poC1','poP2','poP3','poC3','poCos2'],
 tech:`<div class="eqb">Q = P·tg φ · S = √(P² + Q²) · cos φ = P/S · I = S/V<br>Q<sub>C</sub> = P·(tg φ₁ − tg φ₂) · C = Q<sub>C</sub>/(ω·V²)</div>`},
trifasica:{icon:'🔺',title:'Simulación 6 · Sistemas trifásicos (ampliación)',
 intro:`<p>Tres tensiones desfasadas 120° y una carga equilibrada conectada en estrella o en triángulo. No entra en la PAU de Castilla-La Mancha, pero explica la red de 400/230 V.</p><ol><li>Gira los fasores: la suma de las tres tensiones es siempre cero.</li><li>Compara la tensión de línea v₁₂ (discontinua) con la de fase: es √3 veces mayor.</li><li>Cambia de estrella a triángulo: la potencia se triplica.</li></ol>`,
 vars:['trVL','trR','trX','trT'],
 tech:`<div class="eqb">Y: V<sub>f</sub> = V<sub>L</sub>/√3, I<sub>L</sub> = I<sub>f</sub> · Δ: V<sub>f</sub> = V<sub>L</sub>, I<sub>L</sub> = √3·I<sub>f</sub> · P = √3·V<sub>L</sub>·I<sub>L</sub>·cos φ</div>`},
calculos:{icon:'🧮',title:'Calculadora',
 intro:`<p>Introduce los datos (admite coma decimal) y obtén cada resultado con su fórmula, su desarrollo y su <b>unidad</b>. La tarjeta de números complejos acepta la forma binómica (3+4j) y la polar (5∠53,13).</p>`,vars:[],tech:''},
teoria:{icon:'📖',title:'Recorrido teórico · Corriente alterna',
 intro:`<p>Teoría ordenada según los saberes básicos de Castilla-La Mancha, con lo que pide la PAU de la UCLM, problemas resueltos, banco de problemas y formulario. Marca cada apartado como estudiado para ver tu progreso y descarga los apuntes en PDF.</p>`,vars:[],tech:''},
retos:{icon:'🏆',title:'Retos y test',
 intro:`<p>Elige un laboratorio y haz su test (al menos 10 preguntas) y sus retos con datos aleatorios. El <b>Simulacro PAU</b> plantea un ejercicio completo de alterna (serie, paralelo, potencias u onda) con un selector de unidad en cada resultado y la penalización por unidades de la UCLM.</p>`,vars:[],tech:''}
};
return {V,KPI,THEO,H};
})();
