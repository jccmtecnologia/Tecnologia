/* ===== Banco de problemas · corriente continua (2 por simulación; resultados comprobados con cc.js en tools/test_tei1_cc.py) ===== */
(function(){
const P=(id,t,enun,aps,sol,res)=>({id,t,res,html:`<details data-bp="${id}"><summary>Problema ${id} · ${t} <span class="pts">2,5 p</span></summary><p><b>Enunciado.</b> ${enun}</p><ol type="a">${aps.map(a=>`<li>${a}</li>`).join('')}</ol><h4>Solución</h4><div class="eqb">${sol}</div></details>`});
LAB.banco={
 intro:'<p>Dos problemas por simulación, con apartados puntuados (2,5 puntos en total) y solución razonada. Los enunciados son originales. Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>',
 groups:[
 {k:'ohm',n:'Simulación 1 · Ley de Ohm',d:'Intensidad, potencia y resistencia limitadora.',p:[
  P('1.1','Linterna','Una linterna lleva dos pilas que dan 4,5 V en total y una bombilla de 15 Ω.',['(1 p) Calcula la intensidad.','(0,75 p) Calcula la potencia de la bombilla.','(0,75 p) ¿Qué energía consume en 2 horas?'],
   'a) I = 4,5 / 15 = <b>0,3 A</b><br>b) P = 4,5 × 0,3 = <b>1,35 W</b><br>c) E = 1,35 × 2 = <b>2,7 Wh</b>','0,3 A; 1,35 W; 2,7 Wh'),
  P('1.2','Resistencia para un LED','Un LED de 2 V funciona con 20 mA. Se alimenta con una pila de 9 V a través de una resistencia en serie.',['(1 p) Calcula el valor de la resistencia.','(0,75 p) ¿Qué potencia disipa la resistencia?','(0,75 p) Si sólo hay resistencias de 390 Ω, ¿qué intensidad circula?'],
   'a) La resistencia soporta 9 − 2 = 7 V: R = 7 / 0,02 = <b>350 Ω</b><br>b) P = 7 × 0,02 = <b>0,14 W</b> (basta una de 1/4 W)<br>c) I = 7 / 390 = <b>17,9 mA</b> (un poco menos brillo, pero seguro)','350 Ω; 0,14 W; 17,9 mA')]},
 {k:'asoc',n:'Simulación 2 · Asociación de resistencias',d:'Serie, paralelo y mixtas.',p:[
  P('2.1','Tres resistencias en serie','Se conectan en serie R₁ = 100 Ω, R₂ = 220 Ω y R₃ = 330 Ω a una fuente de 12 V.',['(1 p) Calcula la resistencia equivalente y la intensidad.','(1 p) Calcula la tensión en cada resistencia.','(0,5 p) Comprueba que la suma de las tensiones es la de la fuente.'],
   'a) R<sub>eq</sub> = 100 + 220 + 330 = <b>650 Ω</b> · I = 12 / 650 = <b>18,46 mA</b><br>b) V₁ = 1,846 V · V₂ = 4,062 V · V₃ = 6,092 V<br>c) 1,846 + 4,062 + 6,092 = 12,0 V ✓','650 Ω; 18,46 mA; 1,85, 4,06 y 6,09 V'),
  P('2.2','Mixta con dos ramas','Entre los bornes de una fuente de 12 V se conectan R₁ = 120 Ω y R₂ = 240 Ω en paralelo, y a continuación R₃ = 80 Ω en serie con ese grupo.',['(1 p) Calcula la resistencia equivalente y la intensidad total.','(0,75 p) Calcula la tensión en el grupo en paralelo.','(0,75 p) Calcula la intensidad en R₁ y en R₂.'],
   'a) R<sub>p</sub> = 120·240 / 360 = 80 Ω · R<sub>eq</sub> = 80 + 80 = <b>160 Ω</b> · I = 12 / 160 = <b>75 mA</b><br>b) V<sub>p</sub> = 75 mA × 80 Ω = <b>6 V</b> (y V₃ = 6 V)<br>c) I₁ = 6 / 120 = <b>50 mA</b> · I₂ = 6 / 240 = <b>25 mA</b> (suman 75 mA)','160 Ω y 75 mA; 6 V; 50 mA y 25 mA')]},
 {k:'calculos',n:'Calculadora · conductores y motores',d:'Pérdidas en un cable y balance de un motor.',p:[
  P('3.1','Cable de alimentación','Una carga de 12 V consume 5 A y se alimenta con un cable de cobre (ρ = 0,0172 Ω·mm²/m) de 1,5 mm² de sección; entre ida y vuelta el cable mide 20 m.',['(1 p) Calcula la resistencia del cable.','(0,75 p) Calcula la caída de tensión en el cable.','(0,75 p) Calcula la potencia que se pierde en forma de calor.'],
   'a) R = 0,0172 · 20 / 1,5 = <b>0,229 Ω</b><br>b) ΔV = R·I = 0,229 × 5 = <b>1,147 V</b><br>c) P = R·I² = 0,229 × 25 = <b>5,73 W</b>','0,229 Ω; 1,147 V; 5,73 W'),
  P('3.2','Balance de un motor','Un motor de c.c. de 12 V absorbe 2 A. Su inducido tiene Rᵢ = 0,5 Ω, las pérdidas mecánicas son 1 W y gira a 3000 rpm.',['(0,75 p) Calcula la fuerza contraelectromotriz y la potencia absorbida.','(0,75 p) Calcula la potencia útil y el rendimiento.','(1 p) Calcula la velocidad angular y el par útil.'],
   'a) E′ = 12 − 0,5·2 = <b>11 V</b> · P<sub>abs</sub> = 12·2 = <b>24 W</b><br>b) P<sub>Joule</sub> = 0,5·2² = 2 W · P<sub>útil</sub> = 24 − 2 − 1 = <b>21 W</b> · η = 21/24 = <b>87,5 %</b><br>c) ω = 2π·3000/60 = <b>314,2 rad/s</b> · M = 21 / 314,2 = <b>0,0668 N·m</b>','11 V y 24 W; 21 W y 87,5 %; 314,2 rad/s y 0,0668 N·m')]},
 {k:'esquemas',n:'Simulación 3 · Esquemas, ensayo y proyecto',d:'Instrumentos de medida y resistencia limitadora de LED.',p:[
  P('4.1','Instrumentos en un circuito','Una fuente de 12 V alimenta una resistencia R₁ = 100 Ω en serie con R₂ = 200 Ω. Se mide con un amperímetro y un voltímetro.',['(1 p) Con el amperímetro en serie, calcula la intensidad.','(0,75 p) Calcula la lectura de un voltímetro colocado en paralelo con R₂.','(0,75 p) Si el amperímetro se pusiera por error en paralelo con R₁, ¿qué intensidad marcaría? ¿Qué le pasa a R₁?'],
   'a) I = 12 / (100 + 200) = <b>40 mA</b><br>b) V₂ = I · R₂ = 0,04 · 200 = <b>8 V</b><br>c) R₁ queda cortocircuitada y el amperímetro marca I = 12 / 200 = <b>60 mA</b>','40 mA; 8 V; 60 mA'),
  P('4.2','Luces de una maqueta','Dos LED de 2 V y 15 mA se conectan en serie a una fuente de 9 V con una resistencia limitadora.',['(1 p) Calcula la resistencia necesaria.','(0,75 p) Elige la resistencia comercial de la serie E12 y calcula la intensidad real.','(0,75 p) Calcula la potencia que disipa la resistencia comercial y su potencia normalizada.'],
   'a) V<sub>R</sub> = 9 − 2·2 = 5 V · R = 5 / 0,015 = <b>333,3 Ω</b><br>b) E12 igual o superior: <b>390 Ω</b> · I = 5 / 390 = <b>12,8 mA</b><br>c) P = 5 · 0,0128 = <b>64,1 mW</b>: sirve una de <b>1/4 W</b>','333,3 Ω; 390 Ω y 12,8 mA; 64,1 mW y 1/4 W')]}
 ]};
})();
