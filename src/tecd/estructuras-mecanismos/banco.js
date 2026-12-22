/* ===== Banco de problemas · estructuras y mecanismos (2 por simulación; resultados comprobados con un modelo independiente en tools/test_tecd_est.py) ===== */
(function(){
const P=(id,t,niv,enun,aps,sol,res)=>({id,t,res,html:`<details data-bp="${id}"><summary>Problema ${id} · ${t} <span class="niv n${niv}">${niv===1?'Base · 1.º':'Ampliación · 3.º'}</span> <span class="pts">2,5 p</span></summary><p><b>Enunciado.</b> ${enun}</p><ol type="a">${aps.map(a=>`<li>${a}</li>`).join('')}</ol><h4>Solución</h4><div class="eqb">${sol}</div></details>`});
LAB.banco={
 intro:'<p>Dos problemas por simulación, con apartados puntuados (2,5 puntos en total), nivel y solución razonada. Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>',
 groups:[
 {k:'esfuerzos',n:'Simulación 1 · Esfuerzos y perfiles',d:'Del columpio al porche.',p:[
  P('1.1','El columpio del patio',1,'Un columpio cuelga de una barra horizontal con dos cadenas. La barra se apoya en dos postes.',['(1 p) ¿Qué esfuerzo soportan las cadenas? ¿Y los postes?','(0,75 p) ¿Y la barra horizontal?','(0,75 p) En la barra, ¿qué cara se estira y cuál se comprime?'],
   'a) Cadenas: <b>tracción</b> · postes: <b>compresión</b><br>b) <b>Flexión</b><br>c) Se estira la de <b>abajo</b> y se comprime la de <b>arriba</b>','tracción y compresión; flexión; abajo y arriba'),
  P('1.2','El listón de canto',3,'Un listón de 10 mm × 30 mm sirve de viga. Se puede poner tumbado (30 de ancho y 10 de alto) o de canto (10 de ancho y 30 de alto).',['(1 p) Calcula el momento de inercia, I = b · h³/12, en las dos posiciones.','(0,75 p) ¿Cuántas veces más rígido es de canto?','(0,75 p) Se pone de canto, pero con el doble de distancia entre apoyos. ¿Cuántas veces se comba más que antes?'],
   'a) Tumbado: 30·10³/12 = <b>2500 mm⁴</b> · de canto: 10·30³/12 = <b>22 500 mm⁴</b><br>b) 22 500/2500 = <b>9 veces</b><br>c) 2³ = <b>8 veces</b>','2500 y 22 500 mm⁴; 9; 8')]},
 {k:'estabilidad',n:'Simulación 2 · Torres y triángulos',d:'Lastre y diagonales.',p:[
  P('2.1','La valla de listones',1,'Una valla tiene tres huecos cuadrados seguidos, con 8 nudos y 10 listones.',['(1 p) ¿Cuántas diagonales hacen falta como mínimo para que no se deforme?','(0,75 p) Comprueba el total con la regla barras = 2 · nudos − 3.','(0,75 p) Alguien pone dos diagonales en el primer hueco y una en el segundo. ¿Es rígida?'],
   'a) Una por hueco: <b>3</b><br>b) 2·8 − 3 = <b>13</b> = 10 + 3: cuadra<br>c) <b>No</b>: el tercer hueco se sigue deformando, aunque haya 13 barras','3; 13; no'),
  P('2.2','La torre con lastre',3,'Una torre de 500 g tiene el centro de gravedad a 40 cm y una base de 16 cm de ancho.',['(1 p) ¿A partir de qué ángulo vuelca?','(1 p) Se añade un lastre de 500 g a 2 cm del suelo. ¿A qué altura queda el nuevo centro de gravedad?','(0,5 p) ¿Cuál es ahora el ángulo de vuelco?'],
   'a) tan α = 8/40 = 0,2 → <b>11,31°</b><br>b) (500·40 + 500·2)/1000 = <b>21 cm</b><br>c) tan α = 8/21 → <b>20,85°</b>','11,31°; 21 cm; 20,85°')]},
 {k:'palancas',n:'Simulación 3 · Palancas y poleas',d:'Fuerza a cambio de recorrido.',p:[
  P('3.1','Mover la roca',1,'Una roca de 900 N está a 30 cm del apoyo de una barra. Empujas al otro lado, a 1,5 m del apoyo.',['(1 p) ¿Qué fuerza haces?','(0,75 p) ¿De qué género es la palanca?','(0,75 p) Si solo puedes hacer 150 N, ¿a qué distancia tendrías que empujar?'],
   'a) 900·30/150 = <b>180 N</b> (1,5 m = 150 cm)<br>b) De <b>primer género</b>: el apoyo está en medio<br>c) 900·30/150 = <b>180 cm</b>','180 N; primer género; 180 cm'),
  P('3.2','El polipasto del taller',3,'Se quiere subir un motor de 120 kg a 1,5 m de altura con un polipasto de 3 poleas móviles.',['(1 p) ¿Qué peso tiene y qué fuerza hay que hacer?','(0,75 p) ¿Cuánta cuerda se recoge?','(0,75 p) Calcula el trabajo con y sin polipasto (fuerza · recorrido).'],
   'a) 120·9,8 = <b>1176 N</b> · 1176/6 = <b>196 N</b><br>b) 6·1,5 = <b>9 m</b><br>c) 196·9 = <b>1764 J</b> · 1176·1,5 = <b>1764 J</b>: el mismo','1176 y 196 N; 9 m; 1764 J en los dos')]},
 {k:'giro',n:'Simulación 4 · Transmitir el giro',d:'Bicicletas y reductoras.',p:[
  P('4.1','La bicicleta',1,'Una bicicleta tiene un plato de 48 dientes y un piñón de 16. Pedaleas a 60 vueltas por minuto.',['(1 p) ¿A cuántas rpm gira la rueda trasera?','(0,75 p) ¿Cuál es la relación de transmisión? ¿Es un reductor o un multiplicador?','(0,75 p) Para subir una cuesta cambias a un piñón de 32. ¿A cuántas rpm gira ahora la rueda?'],
   'a) 60·48/16 = <b>180 rpm</b><br>b) i = 48/16 = <b>3</b>: <b>multiplicador</b><br>c) 60·48/32 = <b>90 rpm</b>: más despacio, pero con más fuerza','180 rpm; 3, multiplicador; 90 rpm'),
  P('4.2','La reductora del molino',3,'Las aspas de un molino de maqueta deben girar a 60 rpm. El motor gira a 3000 rpm y lleva un piñón de 8 dientes que mueve una rueda de 40. En el eje de esa rueda va otro piñón de 10 dientes.',['(1 p) ¿A cuántas rpm gira el eje intermedio?','(1 p) ¿Cuántos dientes debe tener la última rueda?','(0,5 p) ¿Cuál es la relación total?'],
   'a) 3000·8/40 = <b>600 rpm</b><br>b) 600·10/Z = 60 → Z = <b>100 dientes</b><br>c) 60/3000 = 1/50 = <b>0,02</b>','600 rpm; 100 dientes; 0,02')]},
 {k:'movimiento',n:'Simulación 5 · Cambiar el movimiento',d:'La puerta y el ascensor.',p:[
  P('5.1','La puerta corredera',1,'La puerta de la maqueta se mueve con un piñón de 20 mm de diámetro y una cremallera. Tiene que recorrer 12 cm.',['(1 p) ¿Cuánto avanza en cada vuelta?','(0,75 p) ¿Cuántas vueltas hacen falta?','(0,75 p) Con un tornillo de 2 mm de paso, ¿cuántas vueltas harían falta?'],
   'a) π·20 = <b>62,83 mm</b><br>b) 120/62,83 = <b>1,91 vueltas</b><br>c) 120/2 = <b>60 vueltas</b>','62,83 mm; 1,91; 60'),
  P('5.2','El ascensor',3,'Un motor de 5000 rpm mueve, con un tornillo sin fin y una rueda de 40 dientes, un tambor de 8 mm de diámetro que recoge el hilo de la cabina.',['(1 p) ¿A cuántas rpm gira el tambor?','(1 p) ¿A qué velocidad sube la cabina, en cm/s?','(0,5 p) ¿Cuánto tarda en subir 30 cm?'],
   'a) 5000/40 = <b>125 rpm</b><br>b) π·8·125/60 = 52,36 mm/s = <b>5,24 cm/s</b><br>c) 30/5,236 = <b>5,73 s</b>','125 rpm; 5,24 cm/s; 5,73 s')]}
 ]};
})();
