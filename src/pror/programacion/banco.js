/* ===== Banco de problemas · programación de robots (2 por simulación; resultados comprobados con un modelo independiente en tools/test_pror_prg.py) ===== */
(function(){
const P=(id,t,enun,aps,sol,res)=>({id,t,res,html:`<details data-bp="${id}"><summary>Problema ${id} · ${t} <span class="pts">2,5 p</span></summary><p><b>Enunciado.</b> ${enun}</p><ol type="a">${aps.map(a=>`<li>${a}</li>`).join('')}</ol><h4>Solución</h4><div class="eqb">${sol}</div></details>`});
LAB.banco={
 intro:'<p>Dos problemas por simulación, con apartados puntuados (2,5 puntos en total) y solución razonada. Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>',
 groups:[
 {k:'bloques',n:'Simulación 1 · Bloques',d:'Contar acciones y ahorrar bloques.',p:[
  P('1.1','Vigilar el patio','Rocinante rodea un patio cuadrado: avanza 6 casillas, gira a la derecha y lo repite en los cuatro lados.',['(0,75 p) ¿Cuántos bloques hacen falta si se escriben todos, uno detrás de otro?','(1 p) ¿Y con dos bucles, uno dentro de otro?','(0,75 p) Cada casilla tarda 0,8 s y cada giro 0,5 s. ¿Cuánto dura la ronda?'],
   'a) 4·(6 + 1) = <b>28 bloques</b><br>b) Repite 4 [ repite 6 [ avanza ], gira ] = <b>4 bloques</b><br>c) 24·0,8 + 4·0,5 = <b>21,2 s</b>','28; 4; 21,2 s'),
  P('1.2','El programa que no termina','Un robot ejecuta: mientras no haya pared delante, gira a la derecha. Está en medio de una sala vacía.',['(1 p) ¿Qué hace el robot?','(0,75 p) ¿Qué orden falta dentro del bucle para que acabe?','(0,75 p) Con «avanza» dentro, la pared está a 9 casillas libres y cada una tarda 0,8 s. ¿Cuánto tarda en parar?'],
   'a) <b>Gira sin fin</b>: nada de lo que hace cambia la condición<br>b) <b>Avanza</b><br>c) 9·0,8 = <b>7,2 s</b>','bucle sin fin; avanza; 7,2 s')]},
 {k:'flujo',n:'Simulación 2 · Diagramas de flujo',d:'Trazas y casos límite.',p:[
  P('2.1','El montacargas','El diagrama de la carga de cajas recibe peso = 6 y máximo = 32.',['(1 p) ¿Cuántas cajas sube y cuánto pesan en total?','(0,75 p) ¿Cuántas veces se hace la pregunta?','(0,75 p) ¿Qué peso máximo permitiría subir una caja más?'],
   'a) 32/6 = 5,33 → <b>5 cajas</b>, 5·6 = <b>30 kg</b><br>b) Cinco «sí» y un «no»: <b>6 veces</b><br>c) 6·6 = <b>36 kg</b>, porque la pregunta admite la igualdad (≤)','5 cajas y 30 kg; 6; 36 kg'),
  P('2.2','El ventilador al revés','Alguien cambia el orden de las preguntas del ventilador: primero «¿T &gt; 24?» (motor = 120) y luego «¿T &gt; 28?» (motor = 255).',['(1 p) Con T = 31, ¿qué velocidad da el diagrama original? ¿Y el cambiado?','(0,75 p) ¿Alguna temperatura consigue 255 en el cambiado?','(0,75 p) Con el original, ¿qué da T = 28 exactos?'],
   'a) Original: <b>255</b>. Cambiado: <b>120</b>, porque la primera pregunta ya se cumple<br>b) <b>Ninguna</b>: toda temperatura mayor que 28 es también mayor que 24<br>c) 28 no es mayor que 28, pero sí mayor que 24: <b>120</b>','255 y 120; ninguna; 120')]},
 {k:'datos',n:'Simulación 3 · Datos y condiciones',d:'Desbordamiento, división entera y lógica.',p:[
  P('3.1','El cuentakilómetros','Rocinante cuenta los centímetros que recorre en una variable <code>int</code> de Arduino Uno. Avanza 25 cm cada segundo.',['(1 p) ¿A los cuántos segundos supera 32 767 por primera vez?','(0,75 p) ¿Qué número guarda en ese momento?','(0,75 p) ¿Cuántos días aguantaría con un <code>long</code> (hasta 2 147 483 647)?'],
   'a) 32 767/25 = 1310,68 → <b>1311 s</b> (unos 22 minutos)<br>b) 1311·25 = 32 775 → 32 775 − 65 536 = <b>−32 761</b><br>c) 2 147 483 647/25/86 400 = <b>994,21 días</b>','1311 s; −32 761; 994,21 días'),
  P('3.2','Minutos y segundos','Un robot lleva 1000 segundos funcionando y quiere enseñar el tiempo como minutos y segundos.',['(1 p) ¿Qué dan <code>1000 / 60</code> y <code>1000 % 60</code>?','(0,75 p) ¿Qué daría <code>1000 / 60.0</code>?','(0,75 p) La alarma suena si <code>minutos &gt;= 15 &amp;&amp; !(segundos &lt; 30)</code>. ¿Suena ahora?'],
   'a) <b>16</b> y <b>40</b>: 16 min y 40 s<br>b) <b>16,67</b><br>c) 16 ≥ 15 es 1; 40 &lt; 30 es 0 y negado, 1: <b>sí</b>','16 y 40; 16,67; sí')]},
 {k:'placa',n:'Simulación 4 · La placa',d:'Escalas y tiempos.',p:[
  P('4.1','Del sensor al motor','Un mando da lecturas de 0 a 1023 y regula un motor con <code>analogWrite</code>, de 0 a 255.',['(1 p) ¿Qué devuelve <code>map(400, 0, 1023, 0, 255)</code>?','(0,75 p) El motor no arranca con menos de 80. ¿Qué devuelve <code>map(400, 0, 1023, 80, 255)</code>?','(0,75 p) ¿Qué tensión media recibe en ese caso, con salidas de 5 V?'],
   'a) 400·255/1023 = 99,71 → <b>99</b><br>b) 400·175/1023 + 80 = 148,43 → <b>148</b><br>c) 148/255·5 = <b>2,9 V</b>','99; 148; 2,9 V'),
  P('4.2','El botón ignorado','Un programa enciende un LED 800 ms, lo apaga 700 ms con <code>delay</code> y después mira un botón. Cada pulsación dura 250 ms.',['(0,75 p) ¿Cada cuánto mira el botón?','(1 p) ¿Qué parte de las pulsaciones detecta, de media?','(0,75 p) Se cambia a <code>millis( )</code> con una mirada cada 10 ms. ¿Cuántas miradas coinciden con cada pulsación?'],
   'a) 800 + 700 = <b>1500 ms</b><br>b) 250/1500 = <b>16,67 %</b>: una de cada seis<br>c) 250/10 = <b>25 miradas</b>: no se escapa ninguna','1500 ms; 16,67 %; 25')]},
 {k:'movil',n:'Simulación 5 · App móvil',d:'Protocolo y ocupación del canal.',p:[
  P('5.1','El mando a 9600','La app envía mensajes de 5 caracteres, como «A120;», a 9600 baudios.',['(1 p) ¿Cuánto tarda cada mensaje?','(0,75 p) Si envía uno cada 20 ms, ¿qué parte del tiempo está ocupado el canal?','(0,75 p) ¿Cuántos mensajes por segundo caben como máximo?'],
   'a) 5·10/9600 = <b>5,21 ms</b><br>b) 5,21/20 = <b>26,04 %</b><br>c) 1000/5,2083 = <b>192 mensajes</b>','5,21 ms; 26,04 %; 192'),
  P('5.2','El robot que obedece tarde','Un deslizador envía 25 mensajes por segundo y el robot tarda 60 ms en atender cada uno. El canal va sobrado.',['(1 p) ¿Cuántos mensajes atiende por segundo?','(1 p) ¿Cuántos hay en cola a los 6 segundos?','(0,5 p) Si en ese momento se pulsa «parar», ¿cuánto tarda en obedecer?'],
   'a) 1000/60 = <b>16,67</b><br>b) (25 − 16,67)·6 = <b>50 mensajes</b><br>c) 50·0,060 = <b>3 s</b>: a 0,5 m/s recorrería 1,5 m más','16,67; 50; 3 s')]}
 ]};
})();
