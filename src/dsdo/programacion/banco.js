/* ===== Banco de problemas · programación de dispositivos (2 por simulación; resultados comprobados con Python real en tools/test_dsdo_programacion.py) ===== */
(function(){
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const P=(id,t,enun,aps,sol,res)=>({id,t,res,html:`<details data-bp="${id}"><summary>Problema ${id} · ${t} <span class="pts">2,5 p</span></summary><p><b>Enunciado.</b> ${enun}</p><ol type="a">${aps.map(a=>`<li>${a}</li>`).join('')}</ol><h4>Solución</h4><div class="eqb">${sol}</div></details>`});
const C=s=>`<pre class="code">${esc(s)}</pre>`;
LAB.banco={
 intro:'<p>Dos problemas por simulación, con apartados puntuados (2,5 puntos en total) y solución razonada. Los enunciados son originales. Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>',
 groups:[
 {k:'editor',n:'Simulación 1 · Editor y ejecución',d:'Expresiones, bucles y traza.',p:[
  P('1.1','Expresiones y tipos','Evalúa estas expresiones de Python y di el tipo del resultado.',['(0,75 p) 2 ** 3 + 10 // 4','(1 p) 7 / 2 y 7 // 2','(0,75 p) 5 > 3 and not 2 == 2'],
   'a) 8 + 2 = <b>10</b> (int)<br>b) <b>3.5</b> (float) y <b>3</b> (int)<br>c) True and not True = <b>False</b> (bool)','10; 3.5 y 3; False'),
  P('1.2','Traza de un bucle','Sigue este programa:'+C('t = 0\nfor i in range(1, 6):\n    if i % 2 == 1:\n        t = t + i * i\nprint(t)'),['(0,75 p) ¿Qué valores toma i?','(1 p) ¿En qué vueltas cambia t y con qué valores?','(0,75 p) ¿Qué escribe el programa?'],
   'a) i = 1, 2, 3, 4, 5<br>b) Solo con i impar: t = 1, luego 1 + 9 = 10 y luego 10 + 25 = 35<br>c) Escribe <b>35</b>','1 a 5; 1, 10 y 35; 35')]},
 {k:'flujo',n:'Simulación 2 · Diagramas de flujo',d:'Recorrer diagramas y traducirlos.',p:[
  P('2.1','Factorial','Recorre el diagrama del factorial (f = 1; mientras n &gt; 1: f = f · n; n = n − 1) con n = 6.',['(1 p) Escribe los valores de f y n tras cada vuelta.','(0,75 p) ¿Cuántas veces se evalúa la decisión «n &gt; 1»?','(0,75 p) ¿Qué escribe?'],
   'a) (f, n): (6, 5), (30, 4), (120, 3), (360, 2), (720, 1)<br>b) 5 veces sí y 1 no: <b>6 veces</b><br>c) <b>720</b>','vueltas; 6; 720'),
  P('2.2','Máximo común divisor','Recorre el diagrama de Euclides (mientras b ≠ 0: r = a % b; a = b; b = r) con a = 84 y b = 36.',['(1 p) Escribe a, b y r en cada vuelta.','(0,75 p) ¿Cuántas vueltas da?','(0,75 p) ¿Qué escribe? Tradúcelo a un while de Python.'],
   'a) r = 12 (a = 36, b = 12) · r = 0 (a = 12, b = 0)<br>b) <b>2 vueltas</b><br>c) <b>12</b>. while b != 0: r = a % b; a = b; b = r, cada instrucción en su línea','vueltas; 2; 12')]},
 {k:'alg',n:'Simulación 3 · Algoritmos',d:'Ordenación y búsqueda.',p:[
  P('3.1','Ordenar por burbuja','Se ordena la lista 6, 2, 9, 4, 1 por el método de la burbuja.',['(1 p) Escribe la lista después de la primera pasada.','(0,75 p) ¿Cuántas comparaciones hace en total?','(0,75 p) ¿Cuántos intercambios hace?'],
   'a) 2, 6, 4, 1, <b>9</b><br>b) 5 · 4 / 2 = <b>10</b><br>c) Tantos como pares desordenados: <b>7</b>','2, 6, 4, 1, 9; 10; 7'),
  P('3.2','Buscar en una lista ordenada','Una lista ordenada tiene 500 nombres.',['(0,75 p) ¿Cuántas comparaciones hace como máximo una búsqueda lineal?','(1 p) ¿Y una binaria?','(0,75 p) Si la lista crece a 1000 nombres, ¿cuántas comparaciones más necesita la binaria en el peor caso?'],
   'a) <b>500</b><br>b) ⌊log₂ 500⌋ + 1 = 8 + 1 = <b>9</b><br>c) ⌊log₂ 1000⌋ + 1 = 10: solo <b>1 más</b>','500; 9; 1')]},
 {k:'depura',n:'Simulación 4 · Pruebas y depuración',d:'Casos de prueba y tipos de error.',p:[
  P('4.1','Suma con un error','Esta función debería sumar los números de 1 a n:'+C('def suma(n):\n    t = 0\n    for i in range(1, n):\n        t = t + i\n    return t'),['(0,75 p) ¿Qué devuelve suma(10)? ¿Qué debería devolver?','(1 p) ¿Qué tipo de error es? Corrígelo.','(0,75 p) Propón tres casos de prueba con su resultado esperado.'],
   'a) Devuelve <b>45</b>; debería devolver <b>55</b><br>b) Error <b>lógico</b>: range(1, n) no incluye n. Se cambia por range(1, n + 1)<br>c) suma(1) = 1, suma(0) = 0, suma(4) = 10','45 y 55; lógico; casos'),
  P('4.2','Tres errores','Clasifica el error de cada fragmento.',['(0,75 p) «for i in range(5)» sin «:» al final.','(1 p) «media = total / n» cuando n vale 0.','(0,75 p) Un while cuya condición nunca deja de cumplirse.'],
   'a) De <b>sintaxis</b>: el programa no arranca<br>b) De <b>ejecución</b>: división entre cero<br>c) De <b>ejecución</b> (bucle infinito): el programa no termina y hay que detenerlo','sintaxis; ejecución; ejecución')]}
 ]};
})();
