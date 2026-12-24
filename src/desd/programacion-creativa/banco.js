/* ===== Banco de problemas · programación creativa (2 por simulación; resultados comprobados con un modelo independiente en tools/test_desd_prg.py) ===== */
(function(){
const P=(id,t,enun,aps,sol,res)=>({id,t,res,html:`<details data-bp="${id}"><summary>Problema ${id} · ${t} <span class="pts">2,5 p</span></summary><p><b>Enunciado.</b> ${enun}</p><ol type="a">${aps.map(a=>`<li>${a}</li>`).join('')}</ol><h4>Solución</h4><div class="eqb">${sol}</div></details>`});
LAB.banco={
 intro:'<p>Dos problemas por simulación, con apartados puntuados (2,5 puntos en total) y solución razonada. Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>',
 groups:[
 {k:'escenario',n:'Simulación 1 · Escenario',d:'La entrada de Lumi y el juego de los puntos.',p:[
  P('1.1','La entrada de Lumi','Lumi sale de x: −220, y: −60 y tiene que acabar en x: 100, y: 40. Quiere hacerlo en 8 saltos iguales.',['(1 p) ¿Cuánto suma a x en cada salto?','(0,75 p) ¿Y a y?','(0,75 p) ¿Dónde está después de 3 saltos?'],
   'a) De −220 a 100 hay 320: 320/8 = <b>40</b><br>b) De −60 a 40 hay 100: 100/8 = <b>12,5</b><br>c) x: −220 + 3 · 40 = <b>−100</b>; y: −60 + 3 · 12,5 = <b>−22,5</b>','40; 12,5; (−100, −22,5)'),
  P('1.2','El juego de los puntos','En un juego, tocar a Lumi suma 5 puntos y tocar a Bruno resta 2. Se gana con 30 puntos o más.',['(0,75 p) ¿Qué evento y qué variable hacen falta?','(1 p) Hugo toca 7 veces a Lumi y 3 a Bruno. ¿Cuántos puntos tiene? ¿Ha ganado?','(0,75 p) Sin tocar nunca a Bruno, ¿cuántos toques a Lumi bastan?'],
   'a) El evento <b>«al tocar»</b>, en los dos personajes, y la variable <b>puntos</b><br>b) 7 · 5 − 3 · 2 = <b>29 puntos</b>: no, le falta 1<br>c) 30/5 = <b>6 toques</b>','«al tocar» y puntos; 29, no; 6')]},
 {k:'orden',n:'Simulación 2 · Orden',d:'Una traza con bucles y la alarma del huerto.',p:[
  P('2.1','La traza del bucle','El programa es: «ve a x: −30; repite 4 veces: si x es mayor que 0, resta 20 a x; si no, suma 25 a x».',['(1,5 p) Haz la traza de x.','(0,5 p) ¿Cuántas veces entra por el «si no»?','(0,5 p) ¿Y si repite 5 veces? ¿Dónde acaba?'],
   'a) −30 → <b>−5</b> → <b>20</b> → <b>0</b> → <b>25</b><br>b) <b>3 veces</b>: con −30, con −5 y con 0, que no es mayor que 0<br>c) Desde 25 resta 20: acaba en <b>5</b>','−5, 20, 0, 25; 3; 5'),
  P('2.2','La alarma del huerto','La alarma tiene que sonar «si es de noche y hay movimiento, o si alguien pulsa el botón».',['(0,75 p) ¿Cuántos casos hay que probar?','(1 p) ¿En cuántos suena?','(0,75 p) Es de día, hay movimiento y nadie pulsa. ¿Suena?'],
   'a) Tres preguntas de sí o no: 2 · 2 · 2 = <b>8 casos</b><br>b) Con el botón pulsado, los 4 casos. Sin pulsar, solo 1: de noche y con movimiento. 4 + 1 = <b>5</b><br>c) <b>No</b>: falta que sea de noche','8; 5; no')]},
 {k:'animar',n:'Simulación 3 · Animación',d:'El vuelo de 3 segundos y la sintonía.',p:[
  P('3.1','El vuelo de 3 segundos','Lumi tiene que cruzar los 480 puntos del escenario en 3 segundos, con esperas de 0,05 s.',['(0,75 p) ¿Cuántos saltos da en total?','(1 p) ¿Cuántos puntos avanza en cada uno? ¿A qué velocidad va?','(0,75 p) Cambia de disfraz en cada salto, y tiene dos. ¿Cuántos aleteos completos hace?'],
   'a) 3/0,05 = <b>60 saltos</b><br>b) 480/60 = <b>8 puntos</b>; 480/3 = <b>160 puntos por segundo</b><br>c) 60/2 = <b>30 aleteos</b>','60; 8 y 160; 30'),
  P('3.2','La sintonía','La historia empieza con esta melodía: Do Mi Sol Mi Do Mi Sol Mi. Cada nota dura 0,3 s, y se toca 4 veces seguidas.',['(1 p) ¿Cuánto dura?','(1 p) ¿Cuál es el patrón? ¿Cuántas veces hay que repetirlo?','(0,5 p) ¿Cuántos bloques hacen falta con «repite»? ¿Y nota a nota?'],
   'a) 8 · 0,3 · 4 = <b>9,6 s</b><br>b) <b>Do Mi Sol Mi</b>; dos veces en cada vuelta: 2 · 4 = <b>8 veces</b><br>c) 4 + 1 = <b>5 bloques</b>; 8 · 4 = <b>32</b>','9,6 s; Do Mi Sol Mi, 8 veces; 5 y 32')]},
 {k:'equipo',n:'Simulación 4 · Equipo',d:'Dos soluciones y un plazo.',p:[
  P('4.1','Las estrellas','Para dibujar una estrella hacen falta 6 bloques. En el cielo hay 15.',['(0,75 p) ¿Cuántos bloques son copiando y pegando?','(0,75 p) ¿Y con «repite»? ¿Cuántos se ahorran?','(1 p) Hay que cambiar el tamaño de las estrellas, que es un número del trozo repetido. ¿Cuántos cambios son en cada solución?'],
   'a) 6 · 15 = <b>90 bloques</b><br>b) 6 + 1 = <b>7</b>; 90 − 7 = <b>83</b><br>c) Copiando, <b>15 cambios</b>; con «repite», <b>1</b>','90; 7 y 83; 15 y 1'),
  P('4.2','El plazo','El proyecto tiene seis tareas: guion (1 sesión), personajes (2, después del guion), fondos (1, después del guion), programar (2, después de los personajes), sonidos (1, después del guion) y juntarlo todo (1, al final).',['(0,75 p) ¿Cuántas sesiones de trabajo suman?','(1 p) Con tres personas, ¿cuál es el mínimo de sesiones? ¿Qué tareas lo marcan?','(0,75 p) ¿Bajaría con seis personas?'],
   'a) 1 + 2 + 1 + 2 + 1 + 1 = <b>8 sesiones</b><br>b) 1 + 2 + 2 + 1 = <b>6 sesiones</b>: guion, personajes, programar y juntar<br>c) <b>No</b>: esas cuatro van una detrás de otra, sean cuantas sean','8; 6; no')]}
 ]};
})();
