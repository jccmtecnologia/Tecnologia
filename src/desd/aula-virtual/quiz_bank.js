/* ===== Banco de preguntas tipo test · aula virtual ===== */
LAB.quizBank=(function(){
const q=(q,ok,b,c,e)=>({q,a:[ok,b,c],c:0,e});
return {
teoria:[
q('Un aula virtual sirve, sobre todo, para…','Reunir contenidos, tareas y comunicación de cada materia','Sustituir a la biblioteca','Guardar fotos personales','Cada materia tiene ahí su sitio.'),
q('El entorno personal de aprendizaje es…','El conjunto de herramientas con las que aprendes','La mesa donde estudias','Una asignatura','Aula virtual, correo, agenda, biblioteca, programas…'),
q('Un cambio de aula de última hora se publica en…','El tablón de avisos','El perfil','La rúbrica','Es la sección para lo que cambia.'),
q('El calendario del aula virtual…','Junta las fechas de todas las materias','Solo muestra los festivos','Corrige las tareas','Es un atajo para ver qué vence antes.'),
q('Una rúbrica explica…','Cómo se valora un trabajo','Quién lo ha hecho','Cuánto ocupa','Conviene leerla antes de empezar.'),
q('Al acabar en un ordenador compartido hay que…','Cerrar la sesión','Apagar la pantalla','Bajar el volumen','Quien llegue después entraría con tu cuenta.'),
q('¿Cuántos megabits son 1 megabyte?','8','1','1000','Por eso se multiplica por 8 al calcular el tiempo de subida.'),
q('Un PDF es buena opción para entregar porque…','Se ve igual en todos los equipos','Se puede editar siempre','No ocupa nada','Conserva la letra y la distribución de la página.'),
q('Lo que escribes en el aula virtual…','Queda guardado con tu nombre y la hora','Desaparece al cerrar','No lo puede leer nadie','Aunque lo borres, puede haber quedado registrado.'),
q('Si algo en la red te hace daño, lo primero es…','Contárselo a una persona adulta de confianza','Responder igual','Borrarlo todo y callar','También puedes llamar al 116 111, gratis y a cualquier hora.')],
entrar:[
q('La clave de matriculación sirve para…','Apuntarte a un curso','Cambiar tu contraseña','Borrar tu cuenta','La comparte toda la clase y se usa una vez.'),
q('Con una cuenta única del centro…','Entras una vez y se abren varios servicios','Cada servicio pide una clave distinta','No hace falta identificarse','Por eso hay que protegerla muy bien.'),
q('¿Qué combinación es un segundo paso de verdad?','Contraseña y código del móvil','Contraseña y PIN','Usuario y contraseña','Algo que sabes y algo que tienes: son de tipos distintos.'),
q('¿Cuál es la contraseña más fuerte?','Cinco palabras sorteadas','Tu nombre y el año en que naciste','Una palabra con la «a» cambiada por un 4','Un programa prueba primero nombres, fechas y cambios típicos.'),
q('Si añades una cifra a un PIN, las posibilidades…','Se multiplican por 10','Se duplican','Suben en 10','Cada posición tiene 10 opciones.'),
q('Repetir la misma contraseña es peligroso porque…','Si la roban en un sitio, vale en los demás','Se desgasta','Es más difícil de recordar','Aunque sea muy fuerte.'),
q('Has olvidado la contraseña. Lo correcto es…','Usar «He olvidado mi contraseña» en la página del aula','Probar hasta acertar','Crear otra cuenta','Tras varios fallos la cuenta suele bloquearse.'),
q('Te llega un correo para cambiar una contraseña que no has pedido. ¿Qué haces?','No pulso el enlace y entro yo en la página','Pulso rápido, antes de que caduque','Lo reenvío a mi clase','Puede ser un engaño.'),
q('Un gestor de contraseñas…','Las guarda protegidas y las recuerda por ti','Se las envía al profesorado','Las hace más cortas','Así puedes tener una distinta en cada sitio.'),
q('Una tarjeta con código QR para entrar se cuida…','Como una llave','Como un folleto','No hace falta cuidarla','Quien la tenga puede entrar.')],
aula:[
q('Para volver a la página anterior sin perderte usas…','La ruta que aparece arriba','El volumen','El perfil','Dice dónde estás y permite subir de nivel.'),
q('Tu trabajo aparece como «Borrador». Eso significa que…','Aún no está entregado','Está aprobado','Se ha borrado','Falta pulsar «Enviar».'),
q('¿Qué cuenta para saber si llegas a tiempo?','El momento en que la subida acaba','El momento en que empieza','El momento en que abres el aula','Un archivo grande puede tardar varios minutos.'),
q('Un archivo de 10 MB a 8 Mb/s tarda en subir…','10 s','8 s','80 s','10 · 8/8.'),
q('El buzón pide PDF y tienes un ODG. ¿Qué haces?','Exportarlo a PDF','Cambiarle el nombre a «.pdf»','Entregarlo igual','Cambiar el nombre no cambia el formato.'),
q('Antes de enviar un archivo conviene…','Abrirlo y mirar que es el bueno','Borrar el original','Subirlo tres veces','Es fácil confundirse de versión.'),
q('El vídeo pasa del tamaño máximo. Una solución es…','Comprimirlo o recortarlo','Mandárselo a un compañero','Esperar a otro día','El buzón rechaza lo que pesa de más.'),
q('El comentario del profesorado sirve para…','Saber qué mejorar la próxima vez','Decorar la nota','Nada, si has aprobado','Leerlo ayuda en el siguiente trabajo.'),
q('¿Dónde mirarías si una duda ya está resuelta?','En el foro del curso','En la papelera','En tu perfil','Las respuestas quedan escritas para todos.'),
q('En un documento compartido hay que…','Escribir tu parte sin borrar la de los demás','Cambiarlo todo a tu gusto','Hacer una copia y no decir nada','El historial permite recuperar cambios, pero es mejor no necesitarlo.')],
ajustes:[
q('¿Qué dato no hace falta en el perfil del aula?','El teléfono personal','El nombre','La clase','El centro ya lo tiene en secretaría.'),
q('Tu nombre debería verlo…','Tu clase y tu profesorado','Cualquiera en internet','Nadie','Quien trabaja contigo tiene que reconocerte.'),
q('El contraste mide la diferencia entre…','La luz del texto y la del fondo','Dos tipos de letra','El título y el texto','Con poco contraste cuesta leer.'),
q('¿Qué combinación se lee peor?','Amarillo sobre blanco','Negro sobre blanco','Blanco sobre azul oscuro','Los dos colores son muy claros.'),
q('Si agrandas la letra, en cada línea caben…','Menos letras','Más letras','Las mismas','Cada letra ocupa más sitio.'),
q('Los subtítulos de un vídeo ayudan…','A quien no oye bien y a quien está en un sitio ruidoso','Solo a quien estudia idiomas','A que pese menos','La accesibilidad beneficia a mucha gente.'),
q('Es mejor que el aviso de una tarea llegue…','Varios días antes','Una hora antes','Después de la fecha','Da tiempo a repartir el trabajo.'),
q('Con varias tareas pendientes, conviene empezar por…','La que vence antes','La más divertida','La última que ha llegado','Así es más fácil llegar a todas.'),
q('100 minutos de trabajo en 4 días son…','25 minutos al día','40 minutos al día','4 minutos al día','100/4.'),
q('Para poner la foto de una compañera en un trabajo…','Hay que pedirle permiso','Basta con que salga bien','Hay que recortarla','Su imagen es suya.')],
comunicar:[
q('Una duda que sirve a toda la clase va…','Al foro de dudas','Al chat de tu grupo','A un mensaje privado','La respuesta queda para todos.'),
q('Para hablar de tu nota usas…','Un mensaje privado','El foro','El tablón','Es un asunto personal.'),
q('El mejor asunto para un mensaje es…','No puedo abrir la lectura del tema 2','Hola','URGENTE','Dice de qué va antes de abrirlo.'),
q('ESCRIBIR TODO EN MAYÚSCULAS se interpreta como…','Gritar','Ser educado','Escribir más rápido','Además, cuesta más leerlo.'),
q('No estás de acuerdo con lo que dice alguien en el foro. Lo mejor es…','Explicar por qué, sin atacar a la persona','Llamarle ignorante','Poner solo un emoji de risa','Se critican las ideas.'),
q('Escribes a un profesor un domingo por la noche. Lo razonable es…','Esperar a que conteste en su horario','Escribirle cada diez minutos','Protestar en el foro','No contestar al momento no es una falta de respeto.'),
q('En una petición de ayuda conviene contar…','Qué has probado y qué ha salido','Solo que no funciona','Que es culpa de otro','Con datos se resuelve antes.'),
q('Alguien sube un montaje para burlarse de un compañero. ¿Qué haces?','No lo comparto y aviso a una persona adulta','Lo comparto solo con mis amigos','Pongo un «me gusta»','Compartirlo es participar en la burla.'),
q('«Yo tampoco lo sé», repetido doce veces en un chat…','Llena de avisos a todos y no ayuda','Resuelve la duda','Es obligatorio','Si no aportas nada, mejor no escribir.'),
q('Antes de enviar un mensaje con enfado conviene…','Esperar y volver a leerlo','Añadir más signos de exclamación','Mandarlo a más gente','Lo escrito se queda.')]
};
})();
