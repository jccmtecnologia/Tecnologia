/* ===== Banco de problemas · electrónica para robots (2 por simulación; resultados comprobados con un modelo independiente en tools/test_pror_ele.py) ===== */
(function(){
const P=(id,t,enun,aps,sol,res)=>({id,t,res,html:`<details data-bp="${id}"><summary>Problema ${id} · ${t} <span class="pts">2,5 p</span></summary><p><b>Enunciado.</b> ${enun}</p><ol type="a">${aps.map(a=>`<li>${a}</li>`).join('')}</ol><h4>Solución</h4><div class="eqb">${sol}</div></details>`});
LAB.banco={
 intro:'<p>Dos problemas por simulación, con apartados puntuados (2,5 puntos en total) y solución razonada. Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>',
 groups:[
 {k:'senales',n:'Simulación 1 · Señales',d:'Conversión y muestreo.',p:[
  P('1.1','¿Qué lee Rocinante?','Un sensor de distancia entrega 3,2 V a una placa con convertidor de 10 bits y referencia de 5 V.',['(1 p) ¿Cuánto mide cada escalón y qué código lee?','(0,75 p) ¿Qué tensión «cree» tener la placa?','(0,75 p) Otra placa tiene 12 bits y 3,3 V de referencia. ¿Cuánto mide su escalón? ¿Se le puede conectar una señal de 4 V?'],
   'a) 5/1024 = <b>4,88 mV</b> · 3,2/5·1024 = 655,36 → <b>655</b><br>b) 655·5/1024 = <b>3,198 V</b><br>c) 3,3/4096 = <b>0,81 mV</b>, seis veces más fino. <b>No</b>: 4 V superan la referencia y podrían dañarla','4,88 mV y 655; 3,198 V; 0,81 mV, no'),
  P('1.2','La rueda que parecía parada','Una rueda desequilibrada vibra 8 veces por segundo y un sensor la vigila.',['(0,75 p) ¿Cuántas muestras por segundo hacen falta como mínimo para contar las vibraciones?','(1 p) Con 10 muestras por segundo, ¿qué frecuencia parece tener?','(0,75 p) Con 80 muestras por segundo y 10 bits, ¿cuántos bits se guardan en un minuto?'],
   'a) Más de 2·8 = <b>16</b><br>b) |8 − 10| = <b>2 Hz</b>: una vibración lenta que no existe<br>c) 80·10·60 = <b>48 000 bits</b> (6000 bytes)','más de 16; 2 Hz; 48 000 bits')]},
 {k:'led',n:'Simulación 2 · LED y símbolos',d:'Resistencia, potencia y límite del pin.',p:[
  P('2.1','El faro rojo','Un LED rojo (1,8 V) se conecta a 5 V y se quieren 10 mA.',['(1 p) Calcula la resistencia y elige el valor E12 superior.','(0,75 p) ¿Qué corriente pasa en realidad?','(0,75 p) ¿Qué potencia gasta la resistencia? ¿Basta con una de 0,25 W?'],
   'a) (5 − 1,8)/0,010 = <b>320 Ω</b> → <b>330 Ω</b><br>b) 3,2/330 = <b>9,7 mA</b><br>c) 3,2²/330 = <b>31,03 mW</b>: sobra','320 → 330 Ω; 9,7 mA; 31,03 mW'),
  P('2.2','Tres luces azules','Rocinante lleva tres LED azules de 3 V y la placa da 5 V por cada pin.',['(0,75 p) ¿Lucirán los tres en serie en un pin?','(1 p) Se ponen en paralelo, cada uno con su resistencia para 10 mA. ¿Qué valor E12 corresponde y qué corriente pasa por cada LED?','(0,75 p) ¿Puede un solo pin con los tres? Propón una solución.'],
   'a) Piden 9 V y hay 5 V: <b>no lucen</b><br>b) (5 − 3)/0,010 = 200 Ω → <b>220 Ω</b> → <b>9,09 mA</b><br>c) 3·9,09 = <b>27,27 mA</b> &gt; 20 mA: no. Un pin para cada LED o un transistor','no; 220 Ω y 9,09 mA; 27,27 mA, no')]},
 {k:'sensor',n:'Simulación 3 · Sensores que deciden',d:'Divisor, umbral y margen.',p:[
  P('3.1','Encender los faros','Una LDR vale 1 kΩ con luz y 20 kΩ a oscuras. Va entre 5 V y A0; entre A0 y masa hay 4,7 kΩ. Convertidor de 10 bits.',['(1 p) Calcula la tensión en A0 en los dos casos.','(1 p) ¿Qué lee la placa?','(0,5 p) Propón un umbral en el punto medio de las dos lecturas.'],
   'a) Luz: 5·4,7/5,7 = <b>4,12 V</b> · oscuridad: 5·4,7/24,7 = <b>0,95 V</b><br>b) <b>844</b> y <b>194</b><br>c) (844 + 194)/2 = <b>519</b>: si la lectura baja de 519, faros encendidos','4,12 y 0,95 V; 844 y 194; 519'),
  P('3.2','El faro que parpadea','Al anochecer se leen, por orden: 512, 498, 505, 497, 503, 490 y 480. El faro se enciende si la lectura es menor que 500.',['(1 p) Sin margen, ¿cuántas veces cambia de estado el faro?','(1 p) Ahora solo se apaga si la lectura llega a 520. ¿Cuántas veces cambia?','(0,5 p) ¿Cómo se llama esa técnica?'],
   'a) Apagado, encendido, apagado, encendido, apagado, encendido, encendido: <b>5 cambios</b><br>b) Se enciende con 498 y ya no vuelve a 520: <b>1 cambio</b><br>c) <b>Histéresis</b>','5 cambios; 1 cambio; histéresis')]},
 {k:'motor',n:'Simulación 4 · Motor y transistor',d:'Base, saturación y calor.',p:[
  P('4.1','Que arranque Rocinante','Un motor pide 300 mA. El transistor tiene β = 100 y lo manda un pin de 5 V (V<sub>BE</sub> = 0,7 V).',['(0,75 p) ¿Qué corriente mínima necesita la base?','(1 p) Con un margen de 3, calcula la resistencia y elige el valor E12 inferior.','(0,75 p) ¿Respeta el límite de 20 mA del pin?'],
   'a) 300/100 = <b>3 mA</b><br>b) 3·3 = 9 mA · 4,3/0,009 = <b>477,78 Ω</b> → <b>470 Ω</b> (el inferior, para no quedarse corto)<br>c) 4,3/470 = <b>9,15 mA</b>: <b>sí</b>','3 mA; 470 Ω; 9,15 mA, sí'),
  P('4.2','El transistor que quemaba','Alguien montó 4,7 kΩ en la base. El motor equivale a 20 Ω y su fuente es de 6 V. β = 100 y pin de 5 V.',['(1 p) Calcula las corrientes de base y de colector.','(0,75 p) ¿Qué tensión reciben el motor y el transistor?','(0,75 p) ¿Cuánto calor produce el transistor? Compáralo con los 58 mW que daría saturado.'],
   'a) 4,3/4700 = <b>0,915 mA</b> · 100·0,915 = <b>91,49 mA</b><br>b) Motor: 20·0,09149 = <b>1,83 V</b> · transistor: 6 − 1,83 = <b>4,17 V</b><br>c) 4,17·91,49 = <b>381,53 mW</b>, más de seis veces más, y el motor casi no gira','0,915 y 91,49 mA; 1,83 y 4,17 V; 381,53 mW')]},
 {k:'logica',n:'Simulación 5 · Puertas lógicas y averías',d:'De la frase a la tabla.',p:[
  P('5.1','Permiso para avanzar','El robot avanza si la marcha está pulsada (A = 1), no hay obstáculo (B = 0) y la batería no está baja (C = 0).',['(1 p) Escribe la expresión.','(0,75 p) ¿En cuántas de las ocho filas avanza?','(0,75 p) ¿Cuántas puertas de dos entradas y cuántas NO hacen falta?'],
   'a) X = A Y (NO B) Y (NO C)<br>b) Solo en A = 1, B = 0, C = 0: <b>1 fila</b><br>c) <b>2 puertas Y y 2 puertas NO</b>','A·NO B·NO C; 1 fila; 2 Y y 2 NO'),
  P('5.2','La alarma del aula taller','La alarma suena si se abre la puerta (A = 1) o la ventana (B = 1), siempre que esté conectada (C = 1).',['(1 p) Escribe la expresión y di en cuántas filas suena.','(1 p) Si por error se monta una XOR en lugar de la puerta O, ¿en cuántas filas suena?','(0,5 p) ¿Qué caso peligroso se escapa?'],
   'a) X = (A O B) Y C: <b>3 filas</b><br>b) X = (A XOR B) Y C: <b>2 filas</b><br>c) A = 1, B = 1, C = 1: con puerta y ventana abiertas a la vez, <b>no suena</b>','3 filas; 2 filas; 1, 1, 1')]}
 ]};
})();
