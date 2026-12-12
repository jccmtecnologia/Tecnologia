/* ===== Banco de problemas · ciudadanía digital (2 por simulación; resultados comprobados con ciu.js y modelos independientes en tools/test_dsdo_ciudadania.py) ===== */
(function(){
const P=(id,t,enun,aps,sol,res)=>({id,t,res,html:`<details data-bp="${id}"><summary>Problema ${id} · ${t} <span class="pts">2,5 p</span></summary><p><b>Enunciado.</b> ${enun}</p><ol type="a">${aps.map(a=>`<li>${a}</li>`).join('')}</ol><h4>Solución</h4><div class="eqb">${sol}</div></details>`});
LAB.banco={
 intro:'<p>Dos problemas por simulación, con apartados puntuados (2,5 puntos en total) y solución razonada. Los mensajes, comercios y datos son inventados; los valores de emisiones, orientativos. Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>',
 groups:[
 {k:'bulos',n:'Simulación 1 · Noticias falsas y difusión',d:'Número de reproducción y alcance.',p:[
  P('1.1','Una cadena de mensajes','Un bulo se reenvía a grupos de 8 contactos y lo comparte el 25 % de quienes lo reciben.',['(0,75 p) Calcula R. ¿Crece o se apaga?','(1 p) ¿Cuántas personas lo ven en la tercera ronda? ¿Y en total en las tres primeras?','(0,75 p) ¿Qué porcentaje de quienes lo reciben debería verificarlo antes para que se apague?'],
   'a) R = 8 · 0,25 = <b>2</b>: crece<br>b) 8 · 2² = <b>32</b> personas · 8 + 16 + 32 = <b>56</b> personas<br>c) Hace falta 8 · 0,25 · (1 − v) &lt; 1 ⇒ v &gt; 1 − 1/2 = <b>50 %</b>','R = 2; 32 y 56; 50 %'),
  P('1.2','Frenar un bulo','Otro bulo llega a 6 contactos por envío y lo comparte el 25 %.',['(1 p) ¿Cuántas rondas hacen falta para que lo hayan visto más de 100 personas?','(0,75 p) Si el 40 % lo verifica antes, ¿cuánto vale R?','(0,75 p) En ese caso, ¿cuántas personas lo verán como máximo?'],
   'a) R = 1,5 · vistas acumuladas: 6; 15; 28,5; 48,75; 79,13; 124,69 ⇒ <b>6 rondas</b><br>b) R = 6 · 0,25 · 0,6 = <b>0,9</b><br>c) 6 / (1 − 0,9) = <b>60 personas</b>','6 rondas; 0,9; 60')]},
 {k:'licencias',n:'Simulación 2 · Licencias y propiedad intelectual',d:'Creative Commons y mezclas.',p:[
  P('2.1','Un vídeo para clase','Para un vídeo se quieren usar una foto CC BY y una música CC BY-NC-SA.',['(1 p) ¿Se pueden mezclar? ¿Con qué licencia debe publicarse el vídeo?','(0,75 p) ¿Se podría añadir un texto con licencia CC BY-SA?','(0,75 p) ¿Y si la música fuera CC BY-ND?'],
   'a) <b>Sí</b>; la obra suma las condiciones: <b>CC BY-NC-SA 4.0</b><br>b) <b>No</b>: BY-SA exige compartir con BY-SA y BY-NC-SA, con BY-NC-SA<br>c) <b>No</b>: ND prohíbe las obras derivadas','sí, BY-NC-SA; no; no'),
  P('2.2','Elegir una licencia','Una alumna publica sus ilustraciones en internet.',['(0,75 p) Quiere que cualquiera pueda usarlas, incluso para vender, y modificarlas si comparte el resultado igual. ¿Qué licencia elige?','(1 p) Su compañero prefiere que nadie gane dinero con sus fotos ni las modifique. ¿Qué licencia elige?','(0,75 p) ¿Puede alguien hacer un montaje con las fotos del compañero?'],
   'a) <b>CC BY-SA 4.0</b><br>b) <b>CC BY-NC-ND 4.0</b><br>c) <b>No</b> sin su permiso: ND no permite obras derivadas (sí compartirlas tal cual, citando y sin uso comercial)','BY-SA; BY-NC-ND; no')]},
 {k:'ia',n:'Simulación 3 · Inteligencia artificial y sesgos',d:'Métricas y sesgo por grupos.',p:[
  P('3.1','Evaluar un detector','Un detector de bulos se prueba con 200 mensajes: VP = 40, FP = 10, FN = 10 y VN = 140.',['(0,75 p) Calcula la exactitud.','(1 p) Calcula la precisión y la exhaustividad.','(0,75 p) ¿Qué porcentaje de los mensajes legítimos marca como bulo?'],
   'a) (40 + 140) / 200 = <b>90 %</b><br>b) precisión = 40 / 50 = <b>80 %</b> · exhaustividad = 40 / 50 = <b>80 %</b><br>c) 10 / (10 + 140) = <b>6,67 %</b>','90 %; 80 % y 80 %; 6,67 %'),
  P('3.2','¿Trata igual a todos?','El mismo detector marca como bulo 3 de 60 mensajes legítimos del grupo A y 12 de 40 del grupo B.',['(1 p) Calcula la tasa de falsos positivos de cada grupo.','(0,75 p) ¿Cuál es la brecha entre grupos?','(0,75 p) Propón dos medidas para reducirla.'],
   'a) A: 3 / 60 = <b>5 %</b> · B: 12 / 40 = <b>30 %</b><br>b) 30 − 5 = <b>25 puntos</b><br>c) Entrenar con más ejemplos del grupo B (datos equilibrados), revisar las etiquetas y que una persona revise los casos marcados','5 % y 30 %; 25 puntos')]},
 {k:'tramites',n:'Simulación 4 · Trámites, comercio y huella',d:'Factura con IVA y huella digital.',p:[
  P('4.1','Una compra en línea','Se compran 3 camisetas a 12 € (IVA 21 %) y 2 libros a 18 € (IVA 4 %), precios sin IVA, con un 10 % de descuento.',['(1 p) Calcula la base imponible de cada tipo de IVA.','(0,75 p) Calcula la cuota de IVA de cada tipo.','(0,75 p) ¿Cuál es el total de la factura?'],
   'a) 21 %: 3 · 12 · 0,9 = <b>32,40 €</b> · 4 %: 2 · 18 · 0,9 = <b>32,40 €</b><br>b) 32,40 · 0,21 = <b>6,80 €</b> · 32,40 · 0,04 = <b>1,30 €</b><br>c) 64,80 + 8,10 = <b>72,90 €</b>','32,40 y 32,40 €; 6,80 y 1,30 €; 72,90 €'),
  P('4.2','La huella de un móvil','Una persona ve 4 h de vídeo al día (0,08 kWh/h, 150 g CO₂/kWh). Su móvil supuso 70 kg CO₂ al fabricarse.',['(0,75 p) ¿Cuántos kg CO₂ al año supone el vídeo?','(1 p) ¿Cuánta huella de fabricación le corresponde a cada año si cambia de móvil cada 2 años? ¿Y cada 4?','(0,75 p) ¿Cuánto ahorra al año alargando la vida del móvil?'],
   'a) 4 · 365 · 0,08 · 150 / 1000 = <b>17,52 kg CO₂</b><br>b) 70 / 2 = <b>35 kg</b> al año · 70 / 4 = <b>17,5 kg</b> al año<br>c) 35 − 17,5 = <b>17,5 kg CO₂</b> al año','17,52 kg; 35 y 17,5 kg; 17,5 kg')]}
 ]};
})();
