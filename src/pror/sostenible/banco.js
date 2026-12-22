/* ===== Banco de problemas · robótica sostenible (2 por simulación; resultados comprobados con un modelo independiente en tools/test_pror_sos.py) ===== */
(function(){
const P=(id,t,enun,aps,sol,res)=>({id,t,res,html:`<details data-bp="${id}"><summary>Problema ${id} · ${t} <span class="pts">2,5 p</span></summary><p><b>Enunciado.</b> ${enun}</p><ol type="a">${aps.map(a=>`<li>${a}</li>`).join('')}</ol><h4>Solución</h4><div class="eqb">${sol}</div></details>`});
LAB.banco={
 intro:'<p>Dos problemas por simulación, con apartados puntuados (2,5 puntos en total) y solución razonada. Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>',
 groups:[
 {k:'materiales',n:'Simulación 1 · Materiales y vida útil',d:'Huella por fases y matriz de decisión.',p:[
  P('1.1','Dos robots de reparto','Fabricar el robot A supone 48 kg de CO₂ y dura 4 años. El B supone 60 kg, es reparable y dura 12 años. Los dos emiten 2 kg al año mientras se usan.',['(1 p) ¿Cuántos robots de cada tipo hacen falta para 12 años?','(1 p) ¿Qué huella total tiene cada opción?','(0,5 p) ¿Cuánto se ahorra con el B, en tanto por ciento?'],
   'a) A: 12/4 = <b>3 robots</b>. B: <b>1</b><br>b) A: 3·48 + 12·2 = <b>168 kg</b>. B: 60 + 24 = <b>84 kg</b><br>c) (168 − 84)/168 = <b>50 %</b>','3 y 1; 168 y 84 kg; 50 %'),
  P('1.2','La matriz del chasis','Se comparan dos materiales, con notas de 1 a 5. Contrachapado: huella 4, resistencia 3 y precio 3. Acero: huella 2, resistencia 5 y precio 5. Los pesos son 5, 3 y 2.',['(1 p) ¿Qué nota final tiene cada uno?','(0,5 p) ¿Cuál gana?','(1 p) ¿Y si los pesos fueran 2, 5 y 3?'],
   'a) Contrachapado: (4·5 + 3·3 + 3·2)/10 = <b>3,5</b>. Acero: (2·5 + 5·3 + 5·2)/10 = <b>3,5</b><br>b) <b>Empatan</b>: hace falta otro criterio<br>c) Contrachapado: (8 + 15 + 9)/10 = <b>3,2</b>. Acero: (4 + 25 + 15)/10 = <b>4,4</b>, gana el acero','3,5 y 3,5; empate; 3,2 y 4,4')]},
 {k:'energia',n:'Simulación 2 · Energía y agua',d:'Reposo, panel y riego.',p:[
  P('2.1','El robot que espera','Un robot de vigilancia trabaja 3 horas al día con 20 W. El resto del día espera con 4 W.',['(1 p) ¿Qué energía gasta al día?','(0,75 p) ¿Qué parte se va en la espera?','(0,75 p) ¿Cuánto gastaría si se durmiera con 0,1 W?'],
   'a) 20·3 + 4·21 = 60 + 84 = <b>144 Wh</b><br>b) 84/144 = <b>58,3 %</b><br>c) 60 + 0,1·21 = <b>62,1 Wh</b>','144 Wh; 58,3 %; 62,1 Wh'),
  P('2.2','El huerto con panel','El riego del huerto gasta 45 Wh al día. Hay 4 horas de sol pleno y unas pérdidas del 25 %. Cada riego usa 8 L.',['(1 p) ¿Qué potencia mínima debe tener el panel?','(0,75 p) Con reloj, riega cada día durante 30 días. ¿Cuánta agua gasta?','(0,75 p) Con sensor, riega 18 días. ¿Cuánta agua ahorra, en litros y en tanto por ciento?'],
   'a) 45/(4·0,75) = <b>15 W</b><br>b) 30·8 = <b>240 L</b><br>c) (30 − 18)·8 = <b>96 L</b>, un <b>40 %</b>','15 W; 240 L; 96 L, 40 %')]},
 {k:'fabrica',n:'Simulación 3 · Fabricar con menos',d:'Aprovechamiento, rechazos y energía.',p:[
  P('3.1','Ruedas de una plancha','De una plancha de 600 × 400 mm se cortan 18 cuadrados de 100 mm de lado, uno para cada rueda de 100 mm de diámetro.',['(0,75 p) ¿Qué parte de la plancha ocupan los cuadrados?','(1 p) ¿Qué parte acaba convertida en ruedas?','(0,75 p) ¿Cuántas planchas hacen falta para 100 ruedas?'],
   'a) 18·100²/(600·400) = <b>75 %</b><br>b) 18·π·50²/240 000 = <b>58,9 %</b><br>c) 100/18 = 5,6 → <b>6 planchas</b>','75 %; 58,9 %; 6'),
  P('3.2','La celda de soldadura','Se necesitan 950 piezas buenas. El robot rechaza el 5 %, hace 100 piezas por hora y gasta 3 kW trabajando.',['(1 p) ¿Cuántas piezas hay que fabricar?','(0,75 p) ¿Cuánta energía gasta mientras trabaja?','(0,75 p) Después espera 14 horas con 0,5 kW. ¿Cuánta energía más gasta?'],
   'a) 950/0,95 = <b>1000 piezas</b><br>b) 1000/100 = 10 h → 3·10 = <b>30 kWh</b><br>c) 0,5·14 = <b>7 kWh</b>, un 23 % más por no apagarlo','1000; 30 kWh; 7 kWh')]},
 {k:'ia',n:'Simulación 4 · IA para el planeta',d:'Rutas y balance.',p:[
  P('4.1','El camión con sensores','Un camión hacía 38 km cada dos días. Con predicción hace 462 km en 28 días. Emite 1,1 kg de CO₂ por kilómetro.',['(1 p) ¿Cuántos kilómetros hacía antes en 28 días?','(0,75 p) ¿Qué ahorro supone, en tanto por ciento?','(0,75 p) ¿Cuánto CO₂ se evita?'],
   'a) 28/2 = 14 rutas·38 = <b>532 km</b><br>b) (532 − 462)/532 = <b>13,2 %</b><br>c) 70·1,1 = <b>77 kg</b>','532 km; 13,2 %; 77 kg'),
  P('4.2','¿Modelo grande o pequeño?','El modelo grande gasta 1200 kWh en entrenarse y 3 Wh por consulta; ahorra 8 kWh al día. El pequeño, 60 kWh y 0,5 Wh; ahorra 7 kWh al día. Se hacen 1000 consultas diarias.',['(1 p) ¿Qué ahorro neto diario da cada uno?','(1 p) ¿Cuántos días tarda cada uno en compensar?','(0,5 p) ¿Cuál elegirías?'],
   'a) Grande: 8 − 3 = <b>5 kWh</b>. Pequeño: 7 − 0,5 = <b>6,5 kWh</b><br>b) Grande: 1200/5 = <b>240 días</b>. Pequeño: 60/6,5 = 9,2 → <b>10 días</b><br>c) <b>El pequeño</b>: compensa antes y, además, ahorra más cada día','5 y 6,5 kWh; 240 y 10 días; el pequeño')]},
 {k:'investigar',n:'Simulación 5 · Investigar con criterio',d:'Contrastar datos y mensajes.',p:[
  P('5.1','El dato que no encaja','Cinco páginas dan la vida de una batería en ciclos de carga: 480, 500, 510, 530 y 5000.',['(1 p) ¿Cuánto vale la media?','(0,5 p) ¿Y la mediana?','(1 p) ¿Qué dato revisarías y qué media queda sin él?'],
   'a) 7020/5 = <b>1404 ciclos</b><br>b) El valor del centro: <b>510 ciclos</b><br>c) El de 5000: es diez veces mayor. Sin él, 2020/4 = <b>505 ciclos</b>','1404; 510; 505'),
  P('5.2','«Un 60 % más ecológico»','Un anuncio dice que su robot es «un 60 % más ecológico». En la letra pequeña: emite 4 kg de CO₂ al año en uso, frente a los 10 del modelo anterior. Fabricar el nuevo supone 50 kg, y el anterior, 20. Los dos duran 5 años.',['(0,5 p) ¿De dónde sale el 60 %?','(1 p) ¿Qué huella total tiene cada uno?','(1 p) ¿Es verdad el anuncio?'],
   'a) (10 − 4)/10 = <b>60 %</b>, solo durante el uso<br>b) Nuevo: 50 + 5·4 = <b>70 kg</b>. Anterior: 20 + 5·10 = <b>70 kg</b><br>c) <b>No</b>: en todo el ciclo de vida empatan. El anuncio esconde la fabricación','60 % en el uso; 70 y 70 kg; no')]}
 ]};
})();
