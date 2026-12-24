/* ===== Banco de preguntas tipo test · imagen, sonido y vídeo ===== */
LAB.quizBank=(function(){
const q=(q,ok,b,c,e)=>({q,a:[ok,b,c],c:0,e});
return {
teoria:[
q('Un píxel es…','Un punto de la imagen con un solo color','Un tipo de cámara','Un programa de dibujo','La foto es una cuadrícula de píxeles.'),
q('En el modelo de rojo, verde y azul, (255, 255, 255) es…','Blanco','Negro','Gris oscuro','Los tres colores al máximo.'),
q('Un logotipo que hay que ampliar mucho conviene tenerlo en…','SVG','JPG','GIF','Es vectorial: siempre se ve nítido.'),
q('Antes de retocar una foto, lo primero es…','Hacer una copia','Subir el color','Borrar el original','Así siempre puedes volver atrás.'),
q('Un fotograma es…','Cada una de las fotos que forman un vídeo','Un efecto de sonido','El marco de una pantalla','Unos 24 o 30 por segundo dan sensación de movimiento.'),
q('Para compartir una grabación de voz sin que pese mucho se usa…','MP3','WAV','PNG','WAV no pierde nada, pero pesa mucho más.'),
q('El formato de vídeo que se abre casi en todas partes es…','MP4','SVG','WAV','WEBM también se usa, sobre todo en la web.'),
q('Poner la cara de alguien en otra foto, «en broma»…','Puede hacer daño y ser un delito','Es un retoque como otro','Está bien si es gracioso','No se hace con nadie.'),
q('Para grabar a una persona, la luz debe estar…','Delante de ella','Detrás de ella','Apagada','Detrás, sale oscura: a contraluz.'),
q('Los subtítulos sirven…','A las personas sordas y a muchas más','Solo a quien no sabe leer','Solo para rellenar','También a quien aprende el idioma o no puede poner el sonido.')],
imagen:[
q('El histograma se amontona a la izquierda. La foto está…','Oscura','Demasiado clara','Bien de luz','La izquierda es el negro.'),
q('Para separar más los tonos claros de los oscuros se sube…','El contraste','El tamaño','La duración','El brillo mueve todos los tonos a la vez.'),
q('Si estiras una foto 4:3 hasta llenar una pantalla 16:9…','Se deforma','Gana calidad','Pesa la mitad','Es mejor recortar o dejar bandas.'),
q('Al ampliar una foto pequeña…','Se ve borrosa, porque faltan píxeles','Aparecen detalles nuevos','Se convierte en PNG','El programa se inventa los que faltan.'),
q('Para guardar una captura de pantalla con letras, lo mejor es…','PNG','JPG con poca calidad','MP4','No pierde nada.'),
q('Los cuadros que aparecen en una foto muy comprimida se deben a…','Guardar en JPG con poca calidad','Guardar en PNG','Usar mucha luz','JPG trabaja por bloques.'),
q('Una zona blanca del todo, ya guardada…','No se recupera bajando el brillo','Vuelve al bajar el contraste','Se arregla en PNG','Ahí ya no hay detalle.'),
q('¿Qué tiene más píxeles?','Una foto de 2000 × 1500','Una de 1000 × 750','Una de 1500 × 1000','Tres millones.'),
q('PNG reduce mucho…','Un dibujo de colores lisos','La foto de un bosque','Una canción','Aprovecha los píxeles iguales seguidos.'),
q('Según la regla de los tercios, lo importante va…','Cerca de las líneas que dividen la foto en tres','Siempre en una esquina','Fuera de la foto','Suele quedar más interesante que en el centro.')],
sonido:[
q('En la onda, un silencio se ve…','Casi plano','Muy alto','De otro idioma','Cuanto más fuerte, más alta es la onda.'),
q('Si el volumen pasa del 100 %, el sonido…','Se distorsiona','Se oye mejor','Dura más','Lo que se pasa queda cortado.'),
q('Se oye un golpe entre dos frases. Lo más fácil es…','Silenciar ese trozo','Subir todo el volumen','Borrar las dos frases','Lo demás no se mueve.'),
q('Un fundido de entrada hace que el volumen…','Suba poco a poco','Suba de golpe','Desaparezca','Evita un principio brusco.'),
q('Para que se entienda la voz, la música debe ir…','Bastante más baja','Igual de alta','Más alta','Unas cuatro veces más baja es una buena guía.'),
q('Cada sonido va en su pista para…','Cambiar su volumen por separado','Que pese menos','Que suene uno detrás de otro','Las pistas suenan a la vez.'),
q('Si el punto más alto llega al 25 %, puedes subir el volumen…','4 veces','25 veces','2 veces','100/25.'),
q('El sonido sin pérdida, para editar, se guarda en…','WAV','MP3','JPG','Pesa más, pero conserva todo.'),
q('La mejor manera de tener buen sonido es…','Grabar cerca y sin ruido','Arreglarlo todo después','Poner música alta','Lo mal grabado se arregla mal.'),
q('Para poner música en un vídeo del instituto busco…','Una con licencia libre, y nombro a su autor','La canción más famosa','Cualquiera de mi móvil','Tenerla no te da permiso para publicarla.')],
video:[
q('Montar un vídeo es…','Elegir, cortar y ordenar planos','Grabarlo todo seguido','Cambiarle el nombre','Casi todo lo grabado se queda fuera.'),
q('La línea de tiempo muestra…','El orden y la duración de los planos','La hora a la que grabaste','El peso del archivo','También las pistas de sonido.'),
q('Para una cámara lenta suave hay que grabar con…','Más fotogramas por segundo','Menos fotogramas por segundo','Menos luz','Así hay fotos de sobra para ir despacio.'),
q('Un vídeo a 30 por segundo, puesto al 50 %, enseña…','15 imágenes por segundo','60 imágenes por segundo','30 imágenes por segundo','Se nota a saltos.'),
q('3 segundos a 60 fotogramas por segundo son…','180 fotogramas','20 fotogramas','63 fotogramas','60 · 3.'),
q('El plano que enseña todo el sitio es el…','General','Primer plano','De detalle','Sirve para situar.'),
q('Para verlo en la pantalla de clase, grabo con el móvil…','Horizontal','Vertical','Girándolo sin parar','La pantalla es apaisada.'),
q('Un fundido entre dos planos suele indicar que…','Ha pasado un tiempo','Hay un error','Empieza la música','Lo normal es el corte directo.'),
q('Un subtítulo de 60 letras necesita al menos…','4 segundos','1 segundo','15 segundos','60/15.'),
q('Un subtítulo cómodo ocupa…','Una o dos líneas','Cuatro líneas','Media pantalla','Si es más largo, se parte.')],
publicar:[
q('El archivo del proyecto de un editor…','Solo recuerda dónde están los vídeos','Lleva dentro todo el vídeo','Se abre en cualquier móvil','Para entregar, hay que exportar.'),
q('Grabaste en 1080p y exportas en 4K. Consigues…','Un archivo más pesado, sin más detalle','Mucha más calidad','Un archivo más ligero','No se puede añadir lo que no se grabó.'),
q('Si el vídeo no cabe en el aula virtual…','Bajo la calidad o lo acorto','Le cambio el nombre','Lo grabo más largo','El peso depende de la calidad y del tiempo.'),
q('80 segundos a 8 megabits por segundo pesan…','80 MB','640 MB','10 MB','8 · 80/8.'),
q('Un compañero dice que no quiere salir en el vídeo…','Quito ese plano o uso otro','Lo publico, que sale poco','Lo publico sin decírselo','Es su imagen y él decide.'),
q('Para publicar un vídeo en el que se reconoce a menores hace falta…','Permiso de las familias y del centro','Que el vídeo sea corto','Nada, si es bonito','Y que ellos también quieran.'),
q('Una foto del móvil puede guardar, sin que se vea…','El lugar donde se hizo','Tu contraseña','Lo que pensabas','Quita la ubicación antes de publicarla.'),
q('Música con licencia CC BY: puedo usarla si…','Digo quién la ha hecho','Pago siempre','Le cambio el título','BY significa «reconocimiento».'),
q('Los destellos rápidos en un vídeo…','Pueden provocar una crisis a algunas personas','Son buenos para los ojos','Reducen el peso','Nunca más de tres por segundo.'),
q('El dibujo de una compañera para la portada…','Le pido permiso antes','Es de todos','Lo uso y borro su firma','Ella es la autora.')]
};
})();
