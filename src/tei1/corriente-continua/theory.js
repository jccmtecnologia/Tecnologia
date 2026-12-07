/* ===== Recorrido teórico D · Sistemas eléctricos y electrónicos · circuitos de corriente continua ===== */
LAB.theory=function(h){
const {eq,tip,warn,ev,tbl,fig,det}=h;
const kf=(svg,cap)=>`<div class="kfig">${fig(svg,cap)}</div>`;
const GRP=['Punto de partida','Magnitudes y ley de Ohm','Asociaciones y leyes de Kirchhoff','Máquinas de corriente continua','Práctica y consulta'];
const SABERES=[
 ['Magnitudes eléctricas: tensión, intensidad, resistencia y resistividad','magnitudes','ohm','teoria','t'],
 ['Ley de Ohm y recta característica V-I','ohm','ohm','ohm','p'],
 ['Potencia, energía y efecto Joule','potencia','ohm','ohm','p'],
 ['Asociación de resistencias en serie','serie','asoc','asoc','p'],
 ['Asociación en paralelo y mixta','paralelo','asoc','asoc','p'],
 ['Leyes de Kirchhoff y divisor de tensión','kirchhoff','calculos','calculos','t'],
 ['Máquinas eléctricas de corriente continua: motor y balance de potencias','motor','calculos','calculos','t'],
 ['Interpretación y representación esquemática de circuitos','resueltos','asoc','teoria','p']];
const R=(r)=>r.toLocaleString('es-ES',{maximumFractionDigits:3});
const SEC=[
{id:'inicio',g:0,t:'Ficha de la materia y ruta de estudio',html:()=>`
<p>Este recorrido cubre la parte de <b>circuitos y máquinas eléctricas de corriente continua</b> del bloque D (<b>Sistemas eléctricos y electrónicos</b>) de <b>Tecnología e Ingeniería I</b> en Castilla-La Mancha. Se relaciona con el criterio de evaluación <b>4.2</b>: resolver problemas asociados a sistemas e instalaciones eléctricas y electrónicas, aplicando fundamentos de corriente continua y máquinas eléctricas al desarrollo de montajes o simulaciones.</p>
<div class="evaubox"><b>📌 Alcance</b>
<ul><li>Es un laboratorio de <b>1.º de Bachillerato</b>: no hay prueba de acceso asociada, por lo que no incluye simulacro.</li>
<li>Los saberes del bloque D de TI I que cubre: circuitos y máquinas eléctricas de corriente continua, y su representación esquemática.</li>
<li>El catálogo curricular de la asignatura está en estado <b>borrador</b>, pendiente de la conformidad docente.</li></ul></div>
<h4>Ruta de estudio</h4>
<ol><li>Magnitudes y ley de Ohm (simulación 1).</li><li>Potencia, energía y efecto Joule.</li><li>Serie, paralelo y mixtas (simulación 2).</li><li>Kirchhoff, divisor de tensión y motor de corriente continua (calculadora).</li><li>Cuestiones resueltas, banco de problemas y test.</li></ol>
<h4>Mapa de saberes</h4><!--MAPA-->`,go:{tab:'ohm',l:'Empezar por la Simulación 1',quiz:'teoria'}},
{id:'magnitudes',g:1,t:'Tensión, intensidad, resistencia y resistividad',html:()=>`
<p>Una corriente eléctrica es un movimiento ordenado de cargas. En <b>corriente continua</b> (c.c.) el sentido no cambia con el tiempo: es la que dan las pilas, las baterías y las fuentes de alimentación.</p>
${tbl(['Magnitud','Símbolo','Unidad','Qué es','Se mide con'],[
['Tensión (diferencia de potencial)','V','voltio (V)','Lo que empuja a las cargas, energía por unidad de carga','Voltímetro, en paralelo'],
['Intensidad','I','amperio (A)','Carga que pasa por segundo: I = Q / t','Amperímetro, en serie'],
['Resistencia','R','ohmio (Ω)','Oposición de un elemento al paso de la corriente','Óhmetro, sin tensión en el circuito']])}
<p>La resistencia de un conductor depende de su material, de su longitud y de su sección:</p>
${eq('R = ρ · L / S &nbsp;&nbsp; (ρ en Ω·mm²/m, L en m, S en mm²)')}
<p>La <b>resistividad</b> ρ es propia de cada material: el cobre (≈ 0,0172 Ω·mm²/m a 20 ºC) conduce mejor que el aluminio (≈ 0,0282) o el hierro (≈ 0,10). Un conductor largo y fino resiste más.</p>
${tip('Para que un cable pierda poca tensión se aumenta su sección o se acorta su longitud. La calculadora de este laboratorio te deja comprobarlo.')}`,go:{tab:'calculos',l:'Calcular la resistencia de un conductor',quiz:'teoria'}},
{id:'ohm',g:1,t:'Ley de Ohm',html:()=>`
<p>En una resistencia, la tensión entre sus extremos y la intensidad que la atraviesa son <b>directamente proporcionales</b>; la constante de proporcionalidad es la resistencia.</p>
${eq('V = I · R &nbsp;·&nbsp; I = V / R &nbsp;·&nbsp; R = V / I')}
${kf(FIG.triangulo(),'Triángulo de la ley de Ohm: tapa la magnitud que buscas.')}
<p>La gráfica V-I de una resistencia es una <b>recta que pasa por el origen</b> y su pendiente es 1/R: con más resistencia, menos intensidad para la misma tensión.</p>
${kf(FIG.recta(100,12),'Recta V-I de una resistencia de 100 Ω: a 12 V circulan 120 mA.')}
${warn('La ley de Ohm vale para elementos óhmicos (resistencias a temperatura constante). Un diodo, un LED o una bombilla de filamento no dan una recta.')}`,go:{tab:'ohm',l:'Simulación 1 · Ley de Ohm',quiz:'ohm'}},
{id:'potencia',g:1,t:'Potencia, energía y efecto Joule',html:()=>`
<p>La <b>potencia</b> es la energía que se transforma por unidad de tiempo. En un receptor de c.c.:</p>
${eq('P = V · I = I² · R = V² / R &nbsp;(vatios, W)')}
<p>La <b>energía</b> es la potencia multiplicada por el tiempo: <b>E = P · t</b>. En la factura se mide en kWh (1 kWh = 1000 W durante 1 h = 3,6·10⁶ J).</p>
<p>El <b>efecto Joule</b> es el calor que se produce al circular corriente por una resistencia: <b>Q = R · I² · t</b> (julios). Es útil en una estufa y es una pérdida en un cable.</p>
${tbl(['Dato','Resultado'],[['Resistencia de 100 Ω a 12 V','I = 120 mA · P = 1,44 W'],['La misma a 24 V','I = 240 mA · P = 5,76 W (cuatro veces más)']])}
${tip('Si duplicas la tensión sobre una resistencia, la potencia se multiplica por 4, porque P = V² / R.')}`,go:{tab:'ohm',l:'Ver la potencia en la simulación',quiz:'ohm'}},
{id:'serie',g:2,t:'Asociación en serie',html:()=>`
<p>Dos o más elementos están en <b>serie</b> si se conectan uno a continuación del otro, de modo que la corriente sólo tiene un camino.</p>
${tbl(['','En serie'],[['Intensidad','La <b>misma</b> en todos: I = I₁ = I₂ = I₃'],['Tensión','Se <b>reparte</b>: V = V₁ + V₂ + V₃'],['Resistencia equivalente','R<sub>eq</sub> = R₁ + R₂ + R₃ (mayor que cualquiera)']])}
${kf(FIG.red('serie',CC.red('serie',12,100,220,330)),'Tres resistencias en serie conectadas a 12 V.')}
<p>Ejemplo con 12 V y 100, 220 y 330 Ω: R<sub>eq</sub> = 650 Ω; I = 12 / 650 = <b>18,5 mA</b>; las tensiones son 1,85 V, 4,06 V y 6,09 V, que suman 12 V.</p>
${warn('Si se rompe un elemento en serie, se corta todo el circuito (como en unas luces de Navidad antiguas).')}`,go:{tab:'asoc',l:'Simulación 2 · Asociación',quiz:'asoc'}},
{id:'paralelo',g:2,t:'Asociación en paralelo y mixta',html:()=>`
<p>Los elementos están en <b>paralelo</b> si todos se conectan entre los mismos dos puntos: cada uno tiene su propio camino.</p>
${tbl(['','En paralelo'],[['Tensión','La <b>misma</b> en todos: V = V₁ = V₂ = V₃'],['Intensidad','Se <b>reparte</b>: I = I₁ + I₂ + I₃'],['Resistencia equivalente','1/R<sub>eq</sub> = 1/R₁ + 1/R₂ + 1/R₃ (menor que la menor)']])}
<p>Para dos resistencias: <b>R<sub>eq</sub> = R₁·R₂ / (R₁ + R₂)</b>. Si son iguales, R<sub>eq</sub> = R / n.</p>
${kf(FIG.red('paralelo',CC.red('paralelo',12,100,200,300)),'Tres resistencias en paralelo conectadas a 12 V.')}
<h4>Asociación mixta</h4>
<p>Se resuelve <b>por partes</b>: se sustituye cada grupo en serie o en paralelo por su equivalente hasta quedar una sola resistencia; después se vuelve hacia atrás repartiendo tensiones e intensidades.</p>
${kf(FIG.red('mixta1',CC.red('mixta1',12,100,200,300)),'R₁ en serie con R₂ y R₃ en paralelo (12 V): R<sub>eq</sub> = 100 + 120 = 220 Ω, I = 54,5 mA.')}`,go:{tab:'asoc',l:'Probar la mixta en la simulación',quiz:'asoc'}},
{id:'kirchhoff',g:2,t:'Leyes de Kirchhoff y divisor de tensión',html:()=>`
<ul><li><b>Ley de los nudos:</b> la suma de las intensidades que entran en un nudo es igual a la suma de las que salen (ΣI<sub>entra</sub> = ΣI<sub>sale</sub>).</li>
<li><b>Ley de las mallas:</b> en una malla cerrada, la suma algebraica de las tensiones es cero (las subidas de las fuentes igualan las caídas en las resistencias).</li></ul>
<p>Del reparto de tensión en serie sale el <b>divisor de tensión</b>:</p>
${eq('V₂ = V · R₂ / (R₁ + R₂)')}
<p>Con 9 V, R₁ = 1 kΩ y R₂ = 2 kΩ: V₂ = 9 · 2000 / 3000 = <b>6 V</b> y V₁ = 3 V. Se usa para obtener una tensión menor o para leer sensores resistivos; la carga que se conecte a la salida lo modifica.</p>
${tip('Comprobación útil: la suma de las potencias de todas las resistencias debe ser igual a la potencia que entrega la fuente.')}`,go:{tab:'calculos',l:'Calculadora del divisor',quiz:'calculos'}},
{id:'motor',g:3,t:'Máquinas eléctricas de corriente continua',html:()=>`
<p>Una <b>máquina de corriente continua</b> convierte energía eléctrica en mecánica (<b>motor</b>) o al revés (<b>generador</b> o dinamo). Un motor se basa en la fuerza que aparece sobre un conductor con corriente dentro de un campo magnético (F = B·I·L).</p>
<p>Partes principales: el <b>inductor</b> o estátor, que crea el campo magnético (imanes o bobinas de excitación); el <b>inducido</b> o rotor, con las bobinas por las que circula la corriente; y el <b>colector con escobillas</b>, que invierte la corriente en el inducido para que el giro continúe.</p>
${kf(FIG.motor(),'Balance de potencias de un motor de corriente continua.')}
<p>Al girar, el inducido genera una <b>fuerza contraelectromotriz</b> E′ que se opone a la tensión aplicada. Con un modelo sencillo:</p>
${eq('V = E′ + Rᵢ·I &nbsp;·&nbsp; P<sub>abs</sub> = V·I &nbsp;·&nbsp; P<sub>útil</sub> = P<sub>abs</sub> − Rᵢ·I² − P<sub>mec</sub> &nbsp;·&nbsp; η = P<sub>útil</sub>/P<sub>abs</sub> &nbsp;·&nbsp; M = P<sub>útil</sub>/ω, ω = 2π·n/60')}
${tbl(['Tipo de motor','Excitación','Rasgo'],[['Excitación independiente','Alimentada aparte','Velocidad estable, fácil de regular con la tensión del inducido'],['Serie','En serie con el inducido','Par de arranque muy alto; se embala sin carga'],['Derivación (shunt)','En paralelo con el inducido','Velocidad casi constante con la carga']])}
<p>Para <b>invertir el giro</b> se invierte la polaridad del inducido (o de la excitación, pero no las dos a la vez). La velocidad se regula variando la tensión, por ejemplo con modulación por anchura de impulsos (PWM).</p>`,go:{tab:'calculos',l:'Balance del motor en la calculadora',quiz:'calculos'}},
{id:'resueltos',g:4,t:'Cuestiones resueltas',html:()=>`
${det('1 · Una resistencia de 220 Ω se conecta a 9 V. ¿Qué intensidad y qué potencia tiene?',`<div class="eqb">I = V / R = 9 / 220 = <b>40,9 mA</b> · P = V·I = 9 × 0,0409 = <b>0,368 W</b></div>`)}
${det('2 · R₁ = 100 Ω en serie con R₂ = 200 Ω y R₃ = 300 Ω en paralelo, a 12 V. Calcula la intensidad y la tensión del grupo en paralelo.',`<div class="eqb">R<sub>p</sub> = 200·300 / 500 = 120 Ω · R<sub>eq</sub> = 100 + 120 = 220 Ω<br>I = 12 / 220 = <b>54,5 mA</b> · V₁ = 5,45 V ⇒ V<sub>p</sub> = 12 − 5,45 = <b>6,55 V</b><br>I₂ = 6,55 / 200 = 32,7 mA · I₃ = 6,55 / 300 = 21,8 mA (suman 54,5 mA)</div>`)}
${det('3 · Un ventilador de 12 V consume 0,5 A y funciona 8 h al día durante 30 días. ¿Qué energía y qué coste (0,15 €/kWh)?',`<div class="eqb">P = 12 × 0,5 = 6 W · E = 6 × 8 × 30 = 1440 Wh = <b>1,44 kWh</b> · coste = 1,44 × 0,15 = <b>0,22 €</b></div>`)}
${det('4 · Un motor de 24 V absorbe 5 A, con Rᵢ = 0,8 Ω y 6 W de pérdidas mecánicas. Calcula su rendimiento.',`<div class="eqb">P<sub>abs</sub> = 24·5 = 120 W · P<sub>Joule</sub> = 0,8·5² = 20 W · P<sub>útil</sub> = 120 − 20 − 6 = 94 W<br>η = 94 / 120 = <b>78,3 %</b> · E′ = 24 − 0,8·5 = 20 V</div>`)}`},
{id:'banco',g:4,t:'Banco de problemas (2 por simulación)',html:()=>bancoHtml(),go:{tab:'retos',l:'Ir a Retos y test',quiz:'general'}},
{id:'formulario',g:4,t:'Resumen y fórmulas',html:()=>`
${tbl(['Tema','Resumen'],[
['Ohm','V = I·R · recta V-I por el origen'],
['Potencia y energía','P = V·I = I²·R = V²/R · E = P·t · Q = R·I²·t'],
['Resistencia de un cable','R = ρ·L/S'],
['Serie','Misma I · V = ΣV · R<sub>eq</sub> = ΣR'],
['Paralelo','Misma V · I = ΣI · 1/R<sub>eq</sub> = Σ1/R'],
['Kirchhoff','Nudos: ΣI entra = ΣI sale · Mallas: ΣV = 0'],
['Divisor de tensión','V₂ = V·R₂/(R₁ + R₂)'],
['Motor de c.c.','V = E′ + Rᵢ·I · η = P<sub>útil</sub>/P<sub>abs</sub> · M = P<sub>útil</sub>/ω']])}`}
];
return {GRP,SABERES,SEC};
};
