/* ===== Banco de preguntas tipo test · programación creativa ===== */
LAB.quizBank=(function(){
const q=(q,ok,b,c,e)=>({q,a:[ok,b,c],c:0,e});
return {
teoria:[
q('Programar es…','Dar órdenes a una máquina, en un orden','Usar muchos programas','Escribir muy deprisa','Y en un lenguaje que la máquina entienda.'),
q('En un programa escrito en texto, el espacio de la izquierda indica…','Qué órdenes van dentro de otra','Que falta una palabra','El color del bloque','En Python es obligatorio.'),
q('Una variable sirve para…','Recordar un dato','Mover el ratón','Cambiar de idioma','Los puntos o las vidas, por ejemplo.'),
q('Un algoritmo es…','Una serie de pasos ordenados para resolver algo','Un tipo de ordenador','Un fallo del programa','Se puede escribir incluso antes de tocar el ordenador.'),
q('Tu programa falla. Lo primero es…','Ejecutarlo paso a paso y ver dónde se tuerce','Borrarlo entero','Cambiar cinco cosas a la vez','Busca la primera orden que hace algo raro.'),
q('Un evento es…','Algo que ocurre y pone en marcha un programa','Una fiesta en el escenario','Un tipo de disfraz','Pulsar ▶, tocar un personaje, recibir un aviso…'),
q('Partes del proyecto de otra persona. Tienes que…','Decir de quién es y qué has cambiado','Borrar su nombre','No contárselo a nadie','Y comprobar que su licencia lo permite.'),
q('Un asistente de IA te da un programa. Antes de entregarlo…','Lo entiendo, lo pruebo y digo que lo he usado','Lo entrego sin mirarlo','Le cambio los colores','Se equivoca a menudo. Y mandan las normas de tu centro.'),
q('En un proyecto público no debes poner…','Tu nombre completo, tu cara ni tu centro','Un título','Instrucciones','Lo puede ver cualquiera.'),
q('Que un juego se entienda también sin sonido…','Ayuda a quien no puede oírlo','No sirve de nada','Lo hace más lento','Añade textos o señales que se vean.')],
escenario:[
q('El sitio en el que ves moverse a los personajes es…','El escenario','La paleta','El programa','La paleta guarda los bloques.'),
q('El punto (0, 0) está…','En el centro del escenario','Arriba, a la izquierda','Abajo, a la derecha','Al menos, en este laboratorio y en muchos entornos de bloques.'),
q('Lumi está en x: −100. Se encuentra…','A la izquierda del centro','A la derecha del centro','Justo en el centro','Las x negativas quedan a la izquierda.'),
q('Para que un personaje suba…','Sumo a y','Sumo a x','Resto a x','La y dice cuánto está arriba o abajo.'),
q('«Ve a x: 50» deja al personaje…','En x: 50, esté donde esté','50 puntos más a la derecha','50 puntos más arriba','Para moverlo desde donde está, «suma a x».'),
q('Lumi está en x: 30 y suma −50. Acaba en…','x: −20','x: 80','x: −50','30 − 50.'),
q('«Siguiente disfraz» es un bloque de…','Apariencia','Movimiento','Control','Cambia el dibujo, no el sitio.'),
q('Quieres que algo pase al tocar a Lumi. Empiezas por un bloque de…','Eventos','Sonido','Datos','Dice cuándo se pone en marcha el programa.'),
q('Dos personajes con programa propio…','Funcionan a la vez','Esperan siempre su turno','Solo puede usarse uno','Si uno tiene que esperar al otro, usa un aviso.'),
q('Un marcador de puntos se hace con…','Una variable','Un disfraz','Una nota','Cada acierto le suma algo.')],
orden:[
q('Las órdenes de un programa se cumplen…','De arriba abajo, de una en una','Todas a la vez','De la más corta a la más larga','Salvo que una condición o un bucle cambien el camino.'),
q('«Suma 40 a x» y después «ve a x: 0». Acaba en…','x: 0','x: 40','x: −40','La última orden lo coloca en 0.'),
q('Una traza es…','Una tabla con lo que vale cada cosa tras cada orden','La línea que deja el ratón','Un tipo de bucle','Sirve para entender y para encontrar fallos.'),
q('«Si es de noche y hay ruido» se cumple…','Solo cuando pasan las dos cosas','Cuando pasa cualquiera','Cuando no pasa ninguna','«Y» pide las dos.'),
q('«Si llueve o hace frío» se cumple…','Con una de las dos, o con ambas','Solo con las dos','Nunca','«O» pide al menos una.'),
q('Con dos preguntas de sí o no hay que probar…','4 casos','2 casos','3 casos','2 · 2.'),
q('No sabes cuántos pasos faltan para la pared. Usas…','Repite hasta que toca el borde','Repite 10 veces','Repite siempre','Sabes cuándo parar, pero no cuántas veces.'),
q('Sales de 0 y sumas 30 hasta que x sea igual a 100. El programa…','No para nunca','Para en 100','Para en 90','90, 120… Se salta el 100.'),
q('«Repite 3 veces» con «repite 5 veces» dentro. Lo de dentro se hace…','15 veces','8 veces','5 veces','3 · 5.'),
q('En «si… si no…», las órdenes del «si no» se cumplen…','Cuando la condición no se cumple','Siempre','Después de las del «si»','Va por un camino o por el otro.')],
animar:[
q('Para que parezca que Lumi vuela, el programa…','Alterna disfraces mientras la mueve','La hace más grande','Cambia el fondo','Moverse, cambiar de disfraz y esperar.'),
q('Una animación va a tirones. Pruebas a…','Dar saltos más cortos y seguidos','Dar saltos más largos','Quitar los disfraces','Más saltos por segundo, y más pequeños.'),
q('Si la espera es de 0,1 s, hay…','10 saltos por segundo','1 salto por segundo','100 saltos por segundo','1/0,1.'),
q('Saltos de 5 puntos, 20 por segundo: la velocidad es…','100 puntos por segundo','25 puntos por segundo','4 puntos por segundo','5 · 20.'),
q('6 notas de 0,5 s duran…','3 s','12 s','6,5 s','6 · 0,5.'),
q('Do Re Do Re Do Re Do Re. El patrón es…','Do Re','Do Do Re Re','Re Re','Se repite 4 veces.'),
q('Bruno tiene que contestar justo cuando llega Lumi. Lo más seguro es…','Que Lumi le mande un aviso','Que Bruno espere 3 segundos','Cruzar los dedos','Funciona aunque cambies lo que tarda Lumi.'),
q('Sin ninguna espera, un personaje que cruza el escenario…','Puede ir tan rápido que casi no se vea','Se queda quieto','Cambia de color','El ordenador es muy rápido.'),
q('Para usar un dibujo de internet en tu juego…','Busco uno con licencia y nombro a quien lo hizo','Cojo el primero que sale','Recorto la firma','Los personajes famosos tienen dueño.'),
q('Los destellos rápidos de pantalla completa…','Hay que evitarlos: pueden hacer daño','Mejoran cualquier juego','Gastan menos','No más de tres por segundo.')],
equipo:[
q('Dos programas hacen lo mismo. Antes que el más corto, elijo…','El que funciona siempre y se entiende','El más largo','El que tiene más colores','Corto está bien, pero no es lo primero.'),
q('Un trozo de 5 bloques se repite 8 veces. Con «repite» son…','6 bloques','40 bloques','13 bloques','5 + 1.'),
q('La ventaja de crear un bloque propio es que…','Lo escribes una vez y lo usas donde quieras','El ordenador va más rápido','No hace falta probarlo','Y, si hay que corregirlo, se corrige en un solo sitio.'),
q('Antes de un cambio grande…','Guardo una versión','Borro la versión anterior','Apago el ordenador','Si sale mal, vuelvo atrás.'),
q('Dos personas cambian la misma parte a la vez. Lo normal es que…','Se pierda el trabajo de una','Quede el doble de bien','No pase nada','Es mejor repartir las partes.'),
q('Un comentario en un programa sirve para…','Explicar a las personas para qué es cada parte','Que el ordenador vaya más rápido','Poner nota','El ordenador no lo tiene en cuenta.'),
q('El mejor nombre para la variable que cuenta las vidas es…','vidas','cosa2','x1','Se entiende sin preguntar.'),
q('Las tareas A (2 sesiones) y B (3) pueden hacerse a la vez. Con dos personas tardáis…','3 sesiones','5 sesiones','1 sesión','Manda la más larga.'),
q('Conviene que el juego lo pruebe…','Alguien que no lo haya programado','Solo quien lo ha programado','Nadie, para no estropearlo','Usa el juego como nadie esperaba, y así salen los fallos.'),
q('El programa de un compañero tiene un fallo. Le digo…','«Aquí Bruno no se para. ¿Lo miramos?»','«Eres malísimo»','Nada, y que se apañe','Se habla del programa, no de la persona.')]
};
})();
