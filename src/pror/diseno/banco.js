/* ===== Banco de problemas · diseño 3D y fabricación digital (2 por simulación; resultados comprobados con un modelo independiente en tools/test_pror_d3d.py) ===== */
(function(){
const P=(id,t,enun,aps,sol,res)=>({id,t,res,html:`<details data-bp="${id}"><summary>Problema ${id} · ${t} <span class="pts">2,5 p</span></summary><p><b>Enunciado.</b> ${enun}</p><ol type="a">${aps.map(a=>`<li>${a}</li>`).join('')}</ol><h4>Solución</h4><div class="eqb">${sol}</div></details>`});
LAB.banco={
 intro:'<p>Dos problemas por simulación, con apartados puntuados (2,5 puntos en total) y solución razonada. Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>',
 groups:[
 {k:'modelar',n:'Simulación 1 · Modelar',d:'Volúmenes por suma y resta.',p:[
  P('1.1','La placa del motor','Una placa de 60 × 40 × 5 mm lleva cuatro agujeros pasantes de 4 mm de diámetro.',['(0,75 p) ¿Qué operaciones usarías?','(1 p) ¿Qué volumen tiene?','(0,75 p) ¿Cuánto pesa maciza en PLA (1,24 g/cm³)?'],
   'a) Una caja a la que se <b>restan cuatro cilindros</b><br>b) 60·40·5 − 4·π·2²·5 = 12 000 − 251,33 = <b>11 748,67 mm³</b> = 11,75 cm³<br>c) 11,74867·1,24 = <b>14,57 g</b>','caja − 4 cilindros; 11 748,67 mm³; 14,57 g'),
  P('1.2','El doble de grande','Un soporte de 9,5 cm³ se amplía al doble en las tres direcciones.',['(1 p) ¿Qué volumen tiene ahora?','(0,75 p) ¿Cuánto cuesta el plástico si se imprime macizo en PLA de 20 €/kg?','(0,75 p) ¿Por cuánto se multiplica su superficie?'],
   'a) 9,5·2³ = <b>76 cm³</b><br>b) 76·1,24 = 94,24 g → 0,09424·20 = <b>1,88 €</b><br>c) 2² = <b>4</b>','76 cm³; 1,88 €; 4')]},
 {k:'vistas',n:'Simulación 2 · Vistas y cotas',d:'Correspondencia y escala.',p:[
  P('2.1','El plano del chasis','Un chasis mide 180 mm de ancho, 120 mm de fondo y 45 mm de alto.',['(0,75 p) ¿Qué medidas tiene el alzado a escala 1:2?','(1 p) ¿Y la planta y el perfil?','(0,75 p) ¿Qué números se escriben en las cotas?'],
   'a) <b>90 × 22,5 mm</b> (ancho × alto)<br>b) Planta: <b>90 × 60 mm</b> (ancho × fondo). Perfil: <b>60 × 22,5 mm</b> (fondo × alto)<br>c) Los reales: <b>180, 120 y 45</b>','90 × 22,5; 90 × 60 y 60 × 22,5; 180, 120 y 45'),
  P('2.2','La tuerca ampliada','Una tuerca de 8 mm de ancho se dibuja con 40 mm.',['(1 p) ¿A qué escala está?','(0,75 p) ¿Cuánto mide en ese dibujo su agujero de 4,2 mm?','(0,75 p) Una línea de 34 mm del dibujo, ¿cuánto mide en la pieza?'],
   'a) 40:8 = <b>5:1</b><br>b) 4,2·5 = <b>21 mm</b><br>c) 34/5 = <b>6,8 mm</b>','5:1; 21 mm; 6,8 mm')]},
 {k:'imprimir',n:'Simulación 3 · Imprimir en 3D',d:'Capas, material y tiempo.',p:[
  P('3.1','El soporte, capa a capa','Un soporte de 30 mm de alto se imprime con capas de 0,2 mm. Cada capa tarda 14 segundos de media.',['(0,75 p) ¿Cuántas capas tiene?','(0,75 p) ¿Cuánto tarda?','(1 p) Tumbado mide 12 mm de alto y cada capa tarda 22 s. ¿Cuánto tiempo se ahorra?'],
   'a) 30/0,2 = <b>150 capas</b><br>b) 150·14 = 2100 s = <b>35 min</b><br>c) 60 capas·22 = 1320 s = 22 min → se ahorran <b>13 min</b>','150; 35 min; 13 min'),
  P('3.2','¿Queda hilo?','Una pieza de 18 cm³ se imprime con el 40 % de material respecto a la maciza. PLA: 1,24 g/cm³. Hilo de 1,75 mm de diámetro.',['(1 p) ¿Cuántos gramos gasta?','(1 p) ¿Cuántos metros de hilo son?','(0,5 p) En la bobina quedan 50 g. ¿Cuántas piezas salen?'],
   'a) 18·0,4·1,24 = <b>8,93 g</b><br>b) 7,2 cm³/(π·0,0875²) = 299,34 cm = <b>2,99 m</b><br>c) 50/8,928 = 5,6 → <b>5 piezas</b>','8,93 g; 2,99 m; 5')]},
 {k:'cortar',n:'Simulación 4 · Cortar',d:'Pestañas, juego y tiempo.',p:[
  P('4.1','La caja de la batería','Una caja exterior de 90 × 60 × 40 mm se corta en contrachapado de 4 mm.',['(0,75 p) ¿Qué medidas tiene por dentro?','(1 p) En el lado de 90 mm hay 9 tramos iguales. ¿Cuánto mide cada uno y cuántas pestañas tiene la base en ese lado, si empieza y acaba con pestaña?','(0,75 p) ¿Qué profundidad tienen las pestañas?'],
   'a) 90 − 8, 60 − 8 y 40 − 8: <b>82 × 52 × 32 mm</b><br>b) 90/9 = <b>10 mm</b>; tramos 1, 3, 5, 7 y 9: <b>5 pestañas</b><br>c) La del grosor: <b>4 mm</b>','82 × 52 × 32; 10 mm y 5; 4 mm'),
  P('4.2','El juego de la pestaña','Un láser tiene un ancho de corte de 0,18 mm. Las pestañas se dibujan de 10 mm.',['(1 p) ¿Cuánto mide la pestaña cortada? ¿Y el hueco?','(0,75 p) ¿Qué juego queda?','(0,75 p) ¿De qué ancho hay que dibujar la pestaña para que no quede juego, si también se corrige el hueco?'],
   'a) 10 − 0,18 = <b>9,82 mm</b> y 10 + 0,18 = <b>10,18 mm</b><br>b) 10,18 − 9,82 = <b>0,36 mm</b><br>c) 10 + 0,18 = <b>10,18 mm</b> (y el hueco, 9,82)','9,82 y 10,18 mm; 0,36 mm; 10,18 mm')]},
 {k:'encajar',n:'Simulación 5 · Ajustes y fallos',d:'Holguras y decisiones.',p:[
  P('5.1','El eje de la rueda','Un eje mide 5,95 mm con el calibre. Los agujeros de la impresora encogen 0,25 mm.',['(1 p) ¿Qué diámetro se dibuja para que gire con 0,3 mm de holgura?','(0,75 p) Alguien dibujó 6 mm. ¿Qué holgura queda?','(0,75 p) ¿Entrará el eje?'],
   'a) 5,95 + 0,3 + 0,25 = <b>6,5 mm</b><br>b) (6 − 0,25) − 5,95 = <b>−0,2 mm</b><br>c) <b>No</b>: el agujero es más pequeño que el eje','6,5 mm; −0,2 mm; no'),
  P('5.2','¿Imprimir o cortar?','Hacen falta 12 chasis planos. Impresos tardan 95 min y gastan 42 g de PLA (20 €/kg) cada uno. Con láser tardan 2,5 min y gastan 0,9 € de contrachapado.',['(1 p) ¿Cuánto tiempo lleva cada opción?','(1 p) ¿Cuánto cuesta el material en cada caso?','(0,5 p) ¿Cuál elegirías?'],
   'a) Impresora: 12·95 = 1140 min = <b>19 h</b>. Láser: 12·2,5 = <b>30 min</b><br>b) Impresora: 12·0,042·20 = <b>10,08 €</b>. Láser: 12·0,9 = <b>10,8 €</b><br>c) <b>El láser</b>: el coste es casi igual y tarda 38 veces menos','19 h y 30 min; 10,08 y 10,8 €; láser')]}
 ]};
})();
