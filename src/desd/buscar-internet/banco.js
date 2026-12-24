/* ===== Banco de problemas · buscar en internet (2 por simulación; resultados comprobados con un modelo independiente en tools/test_desd_bus.py) ===== */
(function(){
const P=(id,t,enun,aps,sol,res)=>({id,t,res,html:`<details data-bp="${id}"><summary>Problema ${id} · ${t} <span class="pts">2,5 p</span></summary><p><b>Enunciado.</b> ${enun}</p><ol type="a">${aps.map(a=>`<li>${a}</li>`).join('')}</ol><h4>Solución</h4><div class="eqb">${sol}</div></details>`});
LAB.banco={
 intro:'<p>Dos problemas por simulación, con apartados puntuados (2,5 puntos en total) y solución razonada. Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>',
 groups:[
 {k:'buscar',n:'Simulación 1 · Buscar',d:'La sierra que corta y la búsqueda que mejora.',p:[
  P('1.1','La sierra que corta','Hugo busca «sierra» para saber qué tipos de sierra de mano hay en el taller. Le salen montañas y pueblos.',['(1 p) Escribe una búsqueda mejor, con más palabras.','(0,75 p) Escribe otra que use el signo menos.','(0,75 p) ¿Cómo pedirías solo archivos PDF?'],
   'a) Por ejemplo: <b>tipos sierra mano madera</b>, o <b>"sierra de mano"</b><br>b) Por ejemplo: <b>sierra herramienta -montaña -pueblo</b><br>c) Añadiendo <b>filetype:pdf</b>','más palabras o comillas; -montaña; filetype:pdf'),
  P('1.2','La búsqueda que mejora','La primera búsqueda de Nora da 40 resultados y sirven 8. Añade comillas y salen 10, de los que sirven 7. En total existen 8 páginas útiles.',['(1 p) ¿Qué precisión tiene cada búsqueda?','(0,75 p) ¿Qué porcentaje de las útiles encuentra la segunda?','(0,75 p) ¿Cuál es mejor? ¿Por qué?'],
   'a) 8/40 · 100 = <b>20 %</b> · 7/10 · 100 = <b>70 %</b><br>b) 7/8 · 100 = <b>87,5 %</b><br>c) La <b>segunda</b>: pierde una página, pero evita revisar 32 que no sirven','20 % y 70 %; 87,5 %; la segunda')]},
 {k:'ajustar',n:'Simulación 2 · Ajustar y comparar',d:'El cartel urgente y los dos buscadores.',p:[
  P('2.1','El cartel urgente','Eva necesita una foto de un molino para un cartel grande. La primera que encuentra sale borrosa, es de otro país y no dice si se puede usar.',['(1,5 p) ¿Qué tres ajustes debería cambiar?','(1 p) Encuentra una con licencia. ¿Qué tiene que mirar antes de usarla?'],
   'a) El <b>tamaño</b> (grande), la <b>región</b> o las palabras del lugar, y los <b>derechos de uso</b><br>b) La <b>página de origen</b>: el autor y las condiciones de la licencia','tamaño, región y derechos; página de origen'),
  P('2.2','Dos buscadores','Leo mira los 10 primeros resultados de dos buscadores. Coinciden 4. En el primero sirven 5, y en el segundo, 6. De las que coinciden, sirven 3.',['(0,75 p) ¿Cuántas páginas distintas ha visto?','(1 p) ¿Cuántas útiles distintas tiene?','(0,75 p) ¿Cuántas útiles ha ganado al mirar también el primero?'],
   'a) 10 + 10 − 4 = <b>16 páginas</b><br>b) 5 + 6 − 3 = <b>8 útiles</b><br>c) 8 − 6 = <b>2 más</b> que solo con el segundo','16; 8; 2')]},
 {k:'comprobar',n:'Simulación 3 · Comprobar',d:'La noticia que asusta y la foto de la manifestación.',p:[
  P('3.1','La noticia que asusta','Llega al grupo: «URGENTE: mañana cierran todos los colegios. Pásalo antes de que lo borren». No dice quién lo decide ni enlaza a nada.',['(1 p) Señala dos señales de alarma.','(1 p) ¿Qué dos comprobaciones harías primero?','(0,5 p) Si cada persona lo reenvía a 4, ¿cuántos mensajes hay en la tercera ronda?'],
   'a) Mete <b>prisa</b>, pide <b>reenviarlo</b>, dice que <b>lo van a borrar</b> y no da <b>ninguna fuente</b> (valen dos)<br>b) Mirar la <b>web del centro</b> o de la administración que lo decide, y si lo cuentan <b>otros medios</b><br>c) 4 · 4 · 4 = <b>64 mensajes</b>','prisa, reenviar, sin fuente; web oficial y otros medios; 64'),
  P('3.2','La foto de la fiesta','En una plaza de 80 metros de largo hay 200 personas. Una foto recoge solo 20 metros, donde hay 120.',['(1 p) ¿Cuántas personas hay por metro en toda la plaza? ¿Y en la foto?','(0,75 p) ¿Qué impresión da la foto?','(0,75 p) ¿Cómo comprobarías cuánta gente fue?'],
   'a) 200/80 = <b>2,5 personas por metro</b> · 120/20 = <b>6 personas por metro</b><br>b) Que la plaza estaba <b>más llena</b> de lo que estaba<br>c) Con <b>otras fotos</b> del mismo momento, un vídeo o el dato de quien lo organizó','2,5 y 6; más llena; otras fotos')]},
 {k:'citar',n:'Simulación 4 · Usar con permiso',d:'La canción del vídeo y el resumen sospechoso.',p:[
  P('4.1','La canción del vídeo','El grupo quiere poner música en un vídeo que verá todo el mundo. Encuentra tres canciones: A, sin licencia indicada; B, con licencia CC BY-NC; C, con licencia CC BY-ND. No van a ganar dinero, y necesitan acortar la canción.',['(1,25 p) ¿Cuál pueden usar? ¿Por qué no las otras?','(0,75 p) ¿Qué tienen que poner en el vídeo?','(0,5 p) ¿Qué cambiaría si vendieran el vídeo?'],
   'a) La <b>B</b>. La A exige pedir permiso, y la C no se puede cambiar, ni siquiera acortar<br>b) El <b>autor</b>, el título, el enlace y la licencia<br>c) Tampoco valdría la B: <b>NC</b> no permite ganar dinero','B; autor, título, enlace y licencia; tampoco la B'),
  P('4.2','El resumen sospechoso','Un resumen tiene 150 palabras. 45 están copiadas sin comillas, y 15 más, entre comillas y con su cita.',['(1 p) ¿Qué porcentaje está copiado sin comillas?','(0,75 p) ¿Cuántas palabras son propias?','(0,75 p) ¿Qué harías con las 45?'],
   'a) 45/150 · 100 = <b>30 %</b><br>b) 150 − 45 − 15 = <b>90 palabras</b><br>c) <b>Contarlas con otras palabras</b> o, si hace falta el texto exacto, ponerlas entre comillas; en los dos casos, citando','30 %; 90; reescribir o entrecomillar, y citar')]}
 ]};
})();
