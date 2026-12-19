/* ===== Banco de problemas · automatización y robótica (2 por simulación; resultados comprobados con un modelo independiente en tools/test_pror_aut.py) ===== */
(function(){
const P=(id,t,enun,aps,sol,res)=>({id,t,res,html:`<details data-bp="${id}"><summary>Problema ${id} · ${t} <span class="pts">2,5 p</span></summary><p><b>Enunciado.</b> ${enun}</p><ol type="a">${aps.map(a=>`<li>${a}</li>`).join('')}</ol><h4>Solución</h4><div class="eqb">${sol}</div></details>`});
LAB.banco={
 intro:'<p>Dos problemas por simulación, con apartados puntuados (2,5 puntos en total) y solución razonada. Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>',
 groups:[
 {k:'sentidos',n:'Simulación 1 · Sensores y actuadores',d:'Ecos y codificadores.',p:[
  P('1.1','El patio helado','Rocinante mide una pared a 150 cm en el patio, a −5 °C. Su programa supone que el sonido va a 343 m/s.',['(1 p) ¿A qué velocidad va el sonido en realidad?','(1 p) ¿Cuánto tarda el eco?','(0,5 p) ¿Qué distancia calcula el programa?'],
   'a) 331,3 + 0,606·(−5) = <b>328,27 m/s</b><br>b) 2·1,5/328,27 = 0,009139 s = <b>9138,8 µs</b><br>c) 343·0,0091388/2 = 1,567 m = <b>156,7 cm</b>: 6,7 cm de más','328,27 m/s; 9138,8 µs; 156,7 cm'),
  P('1.2','Cuenta pasos','Una rueda de 70 mm de diámetro lleva un codificador de 16 pulsos por vuelta. En 4 segundos se cuentan 88 pulsos.',['(1 p) ¿Cuánto avanza el robot?','(0,75 p) ¿A qué velocidad media va?','(0,75 p) ¿Qué detalle mínimo tiene la medida?'],
   'a) 88/16 = 5,5 vueltas · π·7 = 21,99 cm → <b>120,95 cm</b><br>b) 120,95/4 = <b>30,24 cm/s</b><br>c) 219,91/16 = <b>13,74 mm</b> por pulso','120,95 cm; 30,24 cm/s; 13,74 mm')]},
 {k:'control',n:'Simulación 2 · Automatismos',d:'Del sensor al actuador.',p:[
  P('2.1','El ventilador proporcional','El programa del ventilador convierte lecturas de 560 a 760 en PWM de 0 a 255, con <code>map</code> y <code>constrain</code>.',['(1 p) ¿Qué PWM da una lectura de 650?','(0,75 p) ¿Y una de 800?','(0,75 p) El motor es de 6 V y el transistor se queda con 0,2 V. ¿Qué tensión media recibe con la lectura de 650?'],
   'a) (650 − 560)·255/200 = 114,75 → <b>114</b><br>b) constrain la deja en 760 → <b>255</b><br>c) 114/255·5,8 = <b>2,59 V</b>','114; 255; 2,59 V'),
  P('2.2','El faro que no luce','Es de noche. La placa lee 120 en A0 y el pin 9 está a 5 V, pero el LED no luce. El LED es rojo (1,8 V) y lleva 220 Ω.',['(0,75 p) ¿Funciona la parte del sensor? ¿Y el programa?','(1 p) ¿Qué corriente debería pasar por el LED?','(0,75 p) Se miden 5 V entre las patas del LED y 0 V en la resistencia. ¿Qué avería es?'],
   'a) <b>Las dos funcionan</b>: la lectura es baja y el pin da la orden<br>b) (5 − 1,8)/220 = <b>14,55 mA</b><br>c) No pasa corriente y toda la tensión cae en el LED: <b>LED al revés</b> (o roto)','funcionan; 14,55 mA; LED al revés')]},
 {k:'movimiento',n:'Simulación 3 · Robot de dos ruedas',d:'Curvas y giros.',p:[
  P('3.1','La rotonda','Un robot tiene 14 cm entre ruedas. La izquierda va a 25 cm/s y la derecha, a 18 cm/s.',['(1 p) ¿A qué velocidad avanza y hacia qué lado gira?','(1 p) ¿Qué radio tiene la curva?','(0,5 p) ¿Cuánto tarda en dar una vuelta completa?'],
   'a) (25 + 18)/2 = <b>21,5 cm/s</b>, hacia la <b>derecha</b><br>b) ω = 7/14 = 0,5 rad/s · R = 21,5/0,5 = <b>43 cm</b><br>c) 2π/0,5 = <b>12,57 s</b>','21,5 cm/s a la derecha; 43 cm; 12,57 s'),
  P('3.2','Aparcar de lado','Para girar en el sitio, una rueda va a 10 cm/s hacia delante y la otra, a 10 cm/s hacia atrás. Hay 15 cm entre ruedas.',['(1 p) ¿Cuánto recorre cada rueda para girar 180°?','(0,75 p) ¿Cuánto tarda?','(0,75 p) Si el programa espera 2,5 s, ¿cuántos grados gira?'],
   'a) 180/360·π·15 = <b>23,56 cm</b><br>b) 23,56/10 = <b>2,36 s</b><br>c) 25/(π·15)·360 = <b>190,99°</b>: se pasa casi 11°','23,56 cm; 2,36 s; 190,99°')]},
 {k:'brazo',n:'Simulación 4 · Brazo y grados de libertad',d:'Alcance y posición.',p:[
  P('4.1','¿Llega o no llega?','Un brazo plano tiene un primer tramo de 15 cm y un segundo de 9 cm.',['(0,75 p) ¿Entre qué distancias alcanza?','(1 p) ¿Alcanza una caja en (18; 12)?','(0,75 p) ¿Cuánto tendría que medir el segundo tramo, como mínimo, para alcanzar (24; 7)?'],
   'a) De 15 − 9 = <b>6</b> a 15 + 9 = <b>24 cm</b><br>b) √(18² + 12²) = <b>21,63 cm</b>: <b>sí</b><br>c) √(24² + 7²) = 25 cm → 25 − 15 = <b>10 cm</b>','6 a 24 cm; 21,63 cm, sí; 10 cm'),
  P('4.2','Dos ángulos','Un brazo de 10 + 10 cm tiene el hombro a 90° y el codo a −90°.',['(1 p) ¿Dónde está la pinza?','(0,75 p) ¿A qué distancia del hombro?','(0,75 p) ¿Cuántos grados de libertad tiene? ¿Y si se monta sobre una base que gira?'],
   'a) x = 10·cos 90° + 10·cos 0° = 10; y = 10·sen 90° + 10·sen 0° = 10 → <b>(10; 10)</b><br>b) √200 = <b>14,14 cm</b><br>c) <b>2</b>, y con la base, <b>3</b>','(10; 10); 14,14 cm; 2 y 3')]},
 {k:'red',n:'Simulación 5 · IA y comunicación',d:'Votaciones, datos y autonomía.',p:[
  P('5.1','La votación','Las cinco cajas más parecidas a una nueva son, de más a menos: libros, ropa, ropa, libros y ropa. En la prueba, el clasificador acierta 51 de 60 cajas.',['(1 p) ¿Qué decide con k = 1, con k = 3 y con k = 5?','(0,75 p) ¿Qué porcentaje de acierto tiene?','(0,75 p) ¿Por qué no se usa k = 4?'],
   'a) k = 1: <b>libros</b>; k = 3: <b>ropa</b> (2 a 1); k = 5: <b>ropa</b> (3 a 2)<br>b) 51/60 = <b>85 %</b><br>c) Con dos clases y un número par puede haber <b>empate</b>: aquí, 2 a 2','libros, ropa, ropa; 85 %; empate'),
  P('5.2','El huerto conectado','Doce sensores envían 40 bytes cada 5 minutos. Cada uno gasta 60 mA durante 3 segundos en cada envío y 0,05 mA el resto del tiempo.',['(1 p) ¿Cuántos mensajes y cuántos kilobytes se generan al día?','(1 p) ¿Cuál es el consumo medio de un sensor?','(0,5 p) ¿Cuántos días dura con 2400 mAh?'],
   'a) 12·288 = <b>3456 mensajes</b> · 40 bytes = <b>138,24 kB</b><br>b) 60·0,01 + 0,05·0,99 = <b>0,65 mA</b><br>c) 2400/0,6495/24 = <b>153,96 días</b>','3456 y 138,24 kB; 0,65 mA; 153,96 días')]}
 ]};
})();
