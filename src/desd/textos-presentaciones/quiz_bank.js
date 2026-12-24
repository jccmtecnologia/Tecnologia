/* ===== Banco de preguntas tipo test · textos y presentaciones ===== */
LAB.quizBank=(function(){
const q=(q,ok,b,c,e)=>({q,a:[ok,b,c],c:0,e});
return {
teoria:[
q('Al hacer un trabajo, lo mejor es empezar por…','El contenido','El color de los títulos','La portada','Después, la estructura y, al final, el aspecto.'),
q('Un estilo es…','Un formato con nombre que se aplica de una vez','Una foto de fondo','Un tipo de impresora','Además, le dice al programa qué es cada línea.'),
q('Para empezar un capítulo en otra página se usa…','Un salto de página','La tecla «Intro» muchas veces','Un tamaño de letra mayor','Así no se descoloca al añadir texto.'),
q('El corrector ortográfico…','Ayuda, pero no lo ve todo','Encuentra todas las faltas','Entiende lo que quieres decir','Hay que leer el texto.'),
q('En una exposición, la diapositiva sirve para…','Acompañar a quien habla','Leer el guion en voz alta','Escribir todo lo que sabes','Las ideas, en la pantalla; la explicación, en tu voz.'),
q('Las notas del orador…','Las ve quien presenta','Las ve todo el público','Se borran al presentar','Ahí va lo que quieres recordar.'),
q('Un formato para entregar un documento terminado es…','PDF','ODT','MP3','Conserva las páginas tal como las ves.'),
q('La extensión de un archivo suele indicar…','Su formato','Su autor','Su tamaño','Son las letras tras el punto.'),
q('Un documento accesible es el que…','Puede usar cualquier persona','Pesa muy poco','No tiene contraseña','También quien no ve o ve poco.'),
q('Cambiar a mano «.odt» por «.pdf» en el nombre…','No convierte el archivo','Lo convierte en PDF','Lo hace más ligero','Hay que exportarlo desde el programa.')],
estilos:[
q('El índice automático se hace con…','Las líneas que tienen estilo de título','Las palabras en negrita','Las letras más grandes','Por eso la negrita no basta.'),
q('Si añades tres páginas al principio, los números del índice…','Se corrigen al actualizarlo','Hay que escribirlos otra vez','Ya no se pueden cambiar','Es la ventaja de que sea automático.'),
q('Un apartado dentro de un capítulo lleva…','Título 2','Título 1','Texto normal en negrita','El capítulo lleva Título 1.'),
q('«¡Ojo con las heladas!» en mitad de un texto es…','Una frase para destacar, no un título','Un Título 1','Un Título 2','Se pone en negrita o en un recuadro.'),
q('Quieres que los 20 títulos pasen de azul a verde. Con estilos cambias…','El estilo, una vez','Los 20 títulos, uno a uno','El color de la página','Todos cambian a la vez.'),
q('Para comparar cinco plantas con los mismos datos, lo mejor es…','Una tabla','Un párrafo largo','Cinco notas al pie','Filas para las plantas y columnas para los datos.'),
q('Para explicar los pasos de una receta se usa…','Una lista numerada','Una lista con puntos','Un encabezado','El orden importa.'),
q('El número de página se pone en…','El encabezado o el pie de página','Cada página, a mano','El índice','Se repite solo.'),
q('El botón ¶ sirve para…','Ver espacios, «Intro» y saltos','Borrar el documento','Imprimir','Ayuda a encontrar lo que descoloca el texto.'),
q('Para ver y aceptar lo que ha cambiado otra persona se usa…','El control de cambios','Buscar y reemplazar','El salto de página','Cada cambio queda marcado.')],
maquetar:[
q('Para el texto de un trabajo impreso, un buen tamaño es…','11 o 12 puntos','7 u 8 puntos','18 o 20 puntos','Salvo que te pidan otro.'),
q('Un párrafo largo se lee mejor…','Alineado a la izquierda','Centrado','En mayúsculas','El ojo encuentra siempre el principio de la línea.'),
q('¿Cuántos tipos de letra conviene usar?','Uno o dos','Cuatro o cinco','Uno en cada párrafo','Uno para el texto y, si acaso, otro para los títulos.'),
q('Un A4 mide…','21 × 29,7 cm','30 × 40 cm','15 × 21 cm','Es el folio habitual.'),
q('Con márgenes de 2 cm, el ancho para el texto en un A4 es de…','17 cm','19 cm','21 cm','21 − 2 · 2.'),
q('Si subes el interlineado, el texto…','Ocupa más','Ocupa menos','Cambia de letra','Las líneas se separan.'),
q('El corrector no subraya «valla» en «¡Valla susto!» porque…','La palabra existe','Está bien escrita ahí','Es un nombre propio','Lo correcto es «vaya».'),
q('El corrector subraya un apellido que está bien. ¿Qué haces?','Lo dejo o lo añado al diccionario','Lo cambio por lo que propone','Lo borro','No conoce todos los nombres.'),
q('Subrayar palabras en una página web confunde porque…','Parecen enlaces','No se ven','Pesan más','Mejor la negrita.'),
q('Si el trabajo se pasa por dos líneas, lo mejor es…','Quitar una frase que sobre','Poner la letra a 7 puntos','Dejar los márgenes a cero','Recortar suele mejorar el texto.')],
presentar:[
q('Una diapositiva con un párrafo entero…','Hace que lean y no te escuchen','Es más completa y mejor','Ahorra tener que ensayar','Es difícil leer y escuchar a la vez.'),
q('¿Qué combinación se lee mejor?','Blanco sobre azul oscuro','Amarillo sobre blanco','Rojo sobre verde','Tiene mucho contraste.'),
q('Para el texto de una diapositiva conviene una letra de…','24 puntos o más','12 puntos','8 puntos','Tiene que leerse desde el fondo.'),
q('Una imagen en la diapositiva debe…','Ayudar a entender la idea','Rellenar el hueco','Moverse siempre','Si no ayuda, distrae.'),
q('Si la última fila está a 10 metros, una mayúscula debe medir al menos…','5 cm','1 cm','50 cm','1000/200 = 5.'),
q('Si la charla no cabe en el tiempo que tienes…','Recorto el guion','Hablo más deprisa','No ensayo','Correr hace que no se te entienda.'),
q('Un guion de 240 palabras, a 120 por minuto, dura…','2 minutos','4 minutos','Medio minuto','240/120.'),
q('Para que todas las diapositivas tengan el mismo diseño se usa…','El patrón de diapositivas','El corrector','El salto de página','Es como los estilos de un documento.'),
q('La mejor manera de saber cuánto dura tu exposición es…','Ensayarla en voz alta con reloj','Contar las diapositivas','Leerla en silencio','Leyendo en silencio se va más deprisa.'),
q('La última diapositiva suele recoger…','Las fuentes utilizadas','El guion completo','Una animación larga','Con sus autores.')],
compartir:[
q('Tu compañera va a seguir escribiendo. Le envías…','El ODT o el DOCX','El PDF','Una foto de la pantalla','Necesita poder cambiarlo.'),
q('Una captura de pantalla con letras se guarda mejor en…','PNG','JPG','MP3','No pierde calidad y las letras quedan nítidas.'),
q('Para una foto del huerto en la web, lo habitual es…','JPG','TXT','ODP','Ocupa poco y conserva bien los colores.'),
q('Una grabación de voz se guarda en…','MP3','PNG','PDF','Es un formato de sonido.'),
q('Si pasas un documento con fotos a TXT…','Pierdes las fotos y el formato','Se ve igual','Pesa más','TXT solo guarda letras.'),
q('Quieres que lo puedan cambiar y que, además, se vea igual en todas partes. Envías…','Dos archivos: el editable y un PDF','Solo un TXT','Solo una imagen','Ningún formato lo tiene todo.'),
q('Al pasar una presentación animada a PDF…','Se suelen perder las animaciones','Se añade sonido','Se puede editar mejor','Si importan, expórtala como vídeo.'),
q('Un buen texto alternativo es…','«Dos alumnas riegan las tomateras»','«foto_0231.jpg»','«Imagen»','Dice lo que se ve.'),
q('El mejor texto para un enlace es…','«Calendario de riego»','«Pulsa aquí»','«Enlace»','Se entiende adónde lleva.'),
q('Un aviso escrito solo en rojo…','No lo distingue todo el mundo','Es el más accesible','Lo lee mejor un lector de pantalla','Añade una palabra, como «Importante».')]
};
})();
