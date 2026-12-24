/* ===== Banco de problemas · imagen, sonido y vídeo (2 por simulación; resultados comprobados con un modelo independiente en tools/test_desd_isv.py) ===== */
(function(){
const P=(id,t,enun,aps,sol,res)=>({id,t,res,html:`<details data-bp="${id}"><summary>Problema ${id} · ${t} <span class="pts">2,5 p</span></summary><p><b>Enunciado.</b> ${enun}</p><ol type="a">${aps.map(a=>`<li>${a}</li>`).join('')}</ol><h4>Solución</h4><div class="eqb">${sol}</div></details>`});
LAB.banco={
 intro:'<p>Dos problemas por simulación, con apartados puntuados (2,5 puntos en total) y solución razonada. Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>',
 groups:[
 {k:'imagen',n:'Simulación 1 · Imagen',d:'La foto cuadrada y las fotos del humedal.',p:[
  P('1.1','La foto cuadrada','El blog pide una foto de 800 × 800 píxeles. Vega tiene una de 4000 × 3000.',['(1 p) ¿Qué trozo cuadrado, lo más grande posible, puede recortar? ¿Qué parte de la foto pierde?','(1 p) ¿Entre cuánto tiene que dividir después el tamaño?','(0,5 p) ¿Se verá borrosa? ¿Por qué?'],
   'a) <b>3000 × 3000</b>. Queda 3000/4000 = 75 %, así que pierde el <b>25 %</b><br>b) 3000/800 = <b>3,75</b><br>c) <b>No</b>: la reduce, y le sobran píxeles','3000 × 3000 y 25 %; 3,75; no'),
  P('1.2','Las fotos del humedal','El grupo tiene 12 fotos de 4,5 MB. Una está a contraluz. Al subirle mucho el brillo, el sol y las nubes quedan blancos del todo.',['(0,75 p) ¿Cómo se ve el histograma de la foto a contraluz?','(0,75 p) ¿Se recuperan las nubes si la guardan así y luego bajan el brillo?','(1 p) Guardan todas en JPG y se quedan en el 20 %. ¿Cuánto ocupaban antes y cuánto ahora?'],
   'a) Amontonado a la <b>izquierda</b>, en los tonos oscuros<br>b) <b>No</b>: en las zonas blancas del todo ya no hay detalle<br>c) 12 · 4,5 = <b>54 MB</b>; 54 · 0,2 = <b>10,8 MB</b>','a la izquierda; no; 54 MB y 10,8 MB')]},
 {k:'sonido',n:'Simulación 2 · Sonido',d:'El portazo y la música que tapa.',p:[
  P('2.1','El portazo','Una grabación dura 45 segundos, con 3 de silencio al principio y 2 al final. La voz llega al 40 % y hay un portazo al 95 %.',['(0,75 p) ¿Cuánto dura al cortar los silencios?','(1 p) ¿Por cuánto se puede multiplicar el volumen con el portazo? ¿Y si lo silencian?','(0,75 p) ¿A cuánto llegaría la voz en cada caso?'],
   'a) 45 − 3 − 2 = <b>40 s</b><br>b) 100/95 = <b>1,05</b>; 100/40 = <b>2,5</b><br>c) 40 · 1,05 = <b>42 %</b>; 40 · 2,5 = <b>100 %</b>','40 s; 1,05 y 2,5; 42 % y 100 %'),
  P('2.2','La música que tapa','En un vídeo, la voz está al 80 % y la música, al 60 %.',['(0,75 p) ¿Qué pasa cuando suenan juntas?','(0,75 p) ¿Cuál es el máximo para la música, según la regla de la cuarta parte?','(1 p) El editor puede bajar la música al 30 % de su volumen cuando alguien habla. ¿Basta con eso?'],
   'a) 80 + 60 = <b>140 %</b>: se distorsiona, y la música tapa la voz<br>b) 80/4 = <b>20 %</b><br>c) 60 · 0,3 = <b>18 %</b>. Sí: no llega a 20, y 80 + 18 = <b>98 %</b>','140 %; 20 %; sí, 18 %')]},
 {k:'video',n:'Simulación 3 · Vídeo',d:'El tráiler y el vuelo a cámara lenta.',p:[
  P('3.1','El tráiler','Hugo tiene cinco planos de 4, 14, 20, 12 y 5 segundos. El vídeo no puede pasar de 30.',['(0,75 p) ¿Cuánto duran todos juntos?','(1 p) Deja 6 segundos, como mucho, en cada plano. ¿Cuánto dura ahora?','(0,75 p) ¿Y si une los planos con fundidos de 1 segundo?'],
   'a) 4 + 14 + 20 + 12 + 5 = <b>55 s</b><br>b) 4 + 6 + 6 + 6 + 5 = <b>27 s</b><br>c) Hay 4 uniones: 27 − 4 = <b>23 s</b>','55 s; 27 s; 23 s'),
  P('3.2','El vuelo a cámara lenta','Rocío graba el vuelo de la garza durante 3 segundos, a 120 fotogramas por segundo.',['(0,5 p) ¿Cuántos fotogramas tiene?','(1 p) Lo pone al 25 % de velocidad. ¿Cuánto dura? ¿Cuántas imágenes por segundo se ven?','(1 p) ¿Y al 10 %? ¿Se verá bien?'],
   'a) 120 · 3 = <b>360 fotogramas</b><br>b) 3 · 100/25 = <b>12 s</b>; 120 · 0,25 = <b>30 por segundo</b><br>c) Dura 3 · 100/10 = <b>30 s</b>, con 120 · 0,1 = <b>12 por segundo</b>: va a saltos','360; 12 s y 30; 30 s y 12, a saltos')]},
 {k:'publicar',n:'Simulación 4 · Publicar',d:'Cabe o no cabe, y lo último antes de publicar.',p:[
  P('4.1','Cabe o no cabe','El vídeo final dura 90 segundos. En 1080p usa 8,2 megabits por segundo, y en 480p, 2,7.',['(1 p) ¿Cuánto pesa en 1080p? ¿Cabe en el aula virtual, que admite 100 MB?','(1 p) ¿Cuánto pesa en 480p? ¿Cabe en un mensaje de 16 MB?','(0,5 p) ¿Cuántos segundos enteros cabrían en ese mensaje, en 480p?'],
   'a) 8,2 · 90/8 = <b>92,25 MB</b>: sí cabe<br>b) 2,7 · 90/8 = <b>30,4 MB</b>: no cabe<br>c) 16 · 8/2,7 = 47,4 → <b>47 s</b>','92,25 MB, sí; 30,4 MB, no; 47 s'),
  P('4.2','Lo último antes de publicar','Leo repasa el vídeo: lleva una canción famosa, se reconoce a dos compañeros, y uno de ellos no ha traído la autorización. Un subtítulo de 72 letras está 3 segundos en pantalla.',['(1 p) ¿Qué hace con la canción y con los compañeros?','(1 p) ¿Da tiempo a leer el subtítulo? ¿Cuánto necesita?','(0,5 p) La foto de la portada se hizo en casa de Leo. ¿Qué debe revisar?'],
   'a) Cambia la canción por otra con <b>licencia libre</b>. Quita el plano del compañero sin autorización, y publica el otro solo si también quiere<br>b) <b>No</b>: 72/15 = <b>4,8 s</b><br>c) Que la foto no guarde la <b>ubicación</b>','otra con licencia; quitar el plano; 4,8 s; la ubicación')]}
 ]};
})();
