/* ===== Banco de problemas · proyecto de robótica (2 por simulación; resultados comprobados con un modelo independiente en tools/test_pror_pry.py) ===== */
(function(){
const P=(id,t,enun,aps,sol,res)=>({id,t,res,html:`<details data-bp="${id}"><summary>Problema ${id} · ${t} <span class="pts">2,5 p</span></summary><p><b>Enunciado.</b> ${enun}</p><ol type="a">${aps.map(a=>`<li>${a}</li>`).join('')}</ol><h4>Solución</h4><div class="eqb">${sol}</div></details>`});
LAB.banco={
 intro:'<p>Dos problemas por simulación, con apartados puntuados (2,5 puntos en total) y solución razonada. Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>',
 groups:[
 {k:'ideas',n:'Simulación 1 · Ideas',d:'Mezclas y encuestas.',p:[
  P('1.1','La caja de mezclas','Un grupo escribe 5 necesidades, 4 sensores, 3 actuadores y 2 reglas.',['(1 p) ¿Cuántas mezclas salen?','(0,75 p) A una por minuto, ¿cuánto tardan en verlas todas?','(0,75 p) Solo encaja el 5 %. ¿Cuántas son?'],
   'a) 5·4·3·2 = <b>120 mezclas</b><br>b) 120 min = <b>2 h</b><br>c) 120·0,05 = <b>6 mezclas</b>','120; 2 h; 6'),
  P('1.2','¿Qué molesta más?','En una encuesta de 80 personas, 36 eligen el ruido del comedor, 24 el calor y 20 la luz del pasillo.',['(1 p) ¿Qué porcentaje elige cada problema?','(0,75 p) En el centro hay 600 personas. Si la muestra es buena, ¿a cuántas les molesta más el ruido?','(0,75 p) ¿Basta con esto para elegir el proyecto?'],
   'a) Ruido, 36/80 = <b>45 %</b>; calor, 24/80 = <b>30 %</b>; luz, 20/80 = <b>25 %</b><br>b) 600·0,45 = <b>270 personas</b><br>c) <b>No</b>: hay que ver también si es posible, sostenible y seguro','45, 30 y 25 %; 270; no')]},
 {k:'equipo',n:'Simulación 2 · Equipo',d:'Reparto y participación.',p:[
  P('2.1','Horas para todos','Seis tareas duran 5, 4, 3, 3, 2 y 1 horas. Son tres personas.',['(0,75 p) ¿Cuántas horas tocan a cada una?','(1 p) Busca un reparto exacto.','(0,75 p) Una persona enferma. ¿Cuánto hace ahora cada una de las otras dos? ¿Cuánto aumenta su trabajo?'],
   'a) 18/3 = <b>6 h</b><br>b) <b>5 + 1, 4 + 2 y 3 + 3</b><br>c) 18/2 = <b>9 h</b>, un <b>50 %</b> más: mejor recortar el proyecto','6 h; 5+1, 4+2, 3+3; 9 h, 50 %'),
  P('2.2','El turno de palabra','Una reunión dura 50 minutos. Los 10 últimos son para tomar acuerdos. Son 5 personas.',['(0,75 p) ¿Cuánto puede hablar cada una, a partes iguales?','(1 p) Dos personas han hablado 30 de los 40 minutos. ¿Qué parte es?','(0,75 p) ¿Qué parte les correspondía?'],
   'a) 40/5 = <b>8 min</b><br>b) 30/40 = <b>75 %</b><br>c) 2/5 = <b>40 %</b>: casi el doble de lo que les tocaba','8 min; 75 %; 40 %')]},
 {k:'plan',n:'Simulación 3 · Plan',d:'Cadena más larga y margen.',p:[
  P('3.1','¿Qué tarea manda?','A dura 2 sesiones. Después de A empiezan B (3) y C (5). Cuando acaban las dos, empieza D (2). Hay gente para hacer B y C a la vez.',['(1 p) ¿Cuánto dura el proyecto?','(0,75 p) ¿Cuánto se puede retrasar B sin afectar al final?','(0,75 p) La entrega es en la sesión 12. ¿Qué margen hay?'],
   'a) A + C + D = 2 + 5 + 2 = <b>9 sesiones</b><br>b) 5 − 3 = <b>2 sesiones</b><br>c) 12 − 9 = <b>3 sesiones</b>','9; 2; 3'),
  P('3.2','Del trabajo a las semanas','Un proyecto tiene 30 horas de trabajo. Son 4 personas, con 2 sesiones por semana de 0,75 h útiles.',['(1 p) ¿Cuántas sesiones hacen falta?','(0,75 p) ¿Y con un 20 % de margen?','(0,75 p) ¿Cuántas semanas son?'],
   'a) 30/(4·0,75) = <b>10 sesiones</b><br>b) 10·1,2 = <b>12 sesiones</b><br>c) 12/2 = <b>6 semanas</b>','10; 12; 6 semanas')]},
 {k:'prototipo',n:'Simulación 4 · Prototipo',d:'Modelo del aula y fiabilidad.',p:[
  P('4.1','El aula de música','Un aula de 180 m³ tiene 30 personas y todo cerrado. Cada una expulsa 0,018 m³ de CO₂ por hora. Al empezar hay 420 ppm. No se cuenta el aire que entra por las rendijas.',['(1 p) ¿Cuánto sube el CO₂ por minuto?','(0,75 p) ¿Cuánto tarda en llegar a 1000 ppm?','(0,75 p) ¿Cuánto habría a los 55 minutos?'],
   'a) 30·0,018/180·1 000 000/60 = <b>50 ppm/min</b><br>b) (1000 − 420)/50 = <b>11,6 min</b><br>c) 420 + 50·55 = <b>3170 ppm</b>','50 ppm/min; 11,6 min; 3170 ppm'),
  P('4.2','Cuatro piezas en cadena','Un automatismo tiene cuatro partes. Cada una funciona el 90 % de las veces.',['(1 p) ¿Con qué frecuencia funciona el conjunto?','(0,75 p) ¿Y si cada parte llega al 98 %?','(0,75 p) ¿Y si, con las partes del 90 %, se elimina una que no hacía falta?'],
   'a) 0,9⁴ = <b>65,6 %</b><br>b) 0,98⁴ = <b>92,2 %</b><br>c) 0,9³ = <b>72,9 %</b>: simplificar también mejora','65,6 %; 92,2 %; 72,9 %')]},
 {k:'presentar',n:'Simulación 5 · Presentar y mejorar',d:'Valoración y ensayos.',p:[
  P('5.1','¿Dónde mejorar?','Los criterios pesan 30, 20, 15, 20 y 15. El equipo saca 4, 3, 2, 3 y 2, sobre 4.',['(1 p) ¿Qué valoración tiene sobre 10?','(0,75 p) ¿Y si el tercer criterio sube de 2 a 4?','(0,75 p) ¿Y si, en cambio, el segundo sube de 3 a 4?'],
   'a) (120 + 60 + 30 + 60 + 30)/400·10 = <b>7,5</b><br>b) 330/400·10 = <b>8,25</b><br>c) 320/400·10 = <b>8</b>','7,5; 8,25; 8'),
  P('5.2','El ensayo general','En los primeros ensayos, la demostración salió bien 7 de 10 veces. Tras cambiar un conector, 27 de 30.',['(1 p) ¿Qué porcentaje sale bien antes y después?','(0,75 p) ¿Por cuánto se han dividido los fallos?','(0,75 p) ¿Qué probabilidad hay de que salga bien dos veces seguidas?'],
   'a) 7/10 = <b>70 %</b> y 27/30 = <b>90 %</b><br>b) Del 30 % al 10 %: <b>entre 3</b><br>c) 0,9·0,9 = <b>81 %</b>: conviene tener un vídeo preparado','70 y 90 %; entre 3; 81 %')]}
 ]};
})();
