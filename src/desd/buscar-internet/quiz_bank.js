/* ===== Banco de preguntas tipo test · buscar en internet ===== */
LAB.quizBank=(function(){
const q=(q,ok,b,c,e)=>({q,a:[ok,b,c],c:0,e});
return {
teoria:[
q('Cuando buscas, el buscador consulta…','Un índice que ya tenía preparado','Todas las páginas de internet en ese momento','Solo las páginas que visitaste ayer','Lo prepara rastreando páginas todo el tiempo.'),
q('Que una página salga la primera significa que…','Encaja con lo que valora el buscador','Es la más verdadera','La ha revisado un experto','El orden no es una nota de calidad.'),
q('Un resultado con la etiqueta «Patrocinado» es…','Un anuncio','Una página oficial','Un resultado comprobado','Alguien ha pagado para que salga ahí.'),
q('Un asistente de inteligencia artificial puede…','Inventar datos con mucha seguridad','Garantizar que todo es cierto','Sustituir a cualquier fuente','Hay que comprobar lo que dice.'),
q('La ventana privada del navegador…','No guarda el historial en ese equipo','Te hace invisible en internet','Bloquea todos los bulos','La red y las webs pueden saber que has entrado.'),
q('Una fuente primaria es…','Quien ha vivido, medido o decidido algo','La primera que sale','La más antigua','Por ejemplo, la web del ayuntamiento para su horario.'),
q('Si no puedes comprobar una noticia…','No la compartes','La compartes por si acaso','La compartes con un emoji de duda','«Por si acaso» también es difundirla.'),
q('Una foto que está en internet…','Es de quien la hizo','Es de todo el mundo','Es del buscador','Hay que mirar su licencia.'),
q('Citar sirve para…','Reconocer a quien lo hizo y poder comprobarlo','Hacer más largo el trabajo','Evitar leer la fuente','Por eso lleva la dirección y la fecha de consulta.'),
q('Si buscando aparece algo que te hace sentir mal, conviene…','Cerrar la página y contárselo a una persona adulta de confianza','Seguir mirando','Enviárselo a tus amistades','No es culpa tuya. También puedes llamar al 116 111.')],
buscar:[
q('Para buscar tres palabras seguidas y en ese orden se usan…','Comillas','Paréntesis','Mayúsculas','"ratón de campo".'),
q('La búsqueda «cigüeña -hotel» da…','Páginas con cigüeña y sin la palabra hotel','Hoteles con cigüeñas','Páginas sobre hoteles','El signo menos quita resultados.'),
q('«molino site:museo.example» busca…','Molino, solo en ese sitio web','El museo más cercano','Páginas que hablan de museos','Limita el lugar donde se busca.'),
q('Para encontrar solo documentos PDF se añade…','filetype:pdf','"pdf"','-pdf','También se puede elegir en la búsqueda avanzada.'),
q('El operador OR sirve para…','Aceptar una palabra u otra','Exigir las dos','Quitar la segunda','Aumenta el número de resultados.'),
q('Si una búsqueda no da resultados, lo primero es…','Quitar condiciones y revisar la ortografía','Añadir más palabras','Cambiar de ordenador','Quizá has pedido demasiado.'),
q('Una búsqueda da 10 resultados y sirven 9. Su precisión es del…','90 %','9 %','10 %','9/10 · 100.'),
q('Para saber si un libro está disponible en la biblioteca, lo mejor es…','Su catálogo','Un buscador de imágenes','Un mapa','El catálogo dice si está prestado.'),
q('Para conocer el origen de una foto se usa…','La búsqueda por imagen','El buscador académico','El operador OR','Busca copias de esa misma foto.'),
q('¿Qué búsqueda es mejor para saber qué come un erizo?','qué come el erizo','erizo','animales','Usa las palabras que de verdad importan.')],
ajustar:[
q('Para ver solo noticias de esta semana se cambia…','La fecha','El tamaño','La región','Está en las herramientas o en la búsqueda avanzada.'),
q('Para encontrar fotos que puedas reutilizar se usa el ajuste de…','Derechos de uso','Idioma','Historial','Después hay que leer la licencia en su página.'),
q('El filtro de contenido…','Reduce el contenido violento o para adultos, pero puede fallar','Elimina todos los bulos','Traduce las páginas','Ayuda, aunque no es perfecto.'),
q('Si te salen siempre los mismos anuncios, puede deberse a…','Tu historial y la personalización','El tamaño de la pantalla','El idioma','Se puede borrar y desactivar.'),
q('Dos buscadores dan listas distintas porque…','Cada uno tiene su índice y su manera de ordenar','Uno de los dos está roto','Uno tiene más anuncios','Por eso conviene comparar.'),
q('Un buscador da 6 páginas y otro, 6. Coinciden 2. En total hay…','10 distintas','12 distintas','8 distintas','6 + 6 − 2.'),
q('Si el segundo buscador no añade nada útil, puedes…','Bajar más en la lista o cambiar las palabras','Dejar de buscar para siempre','Creer lo primero que salga','A veces lo útil está más abajo.'),
q('La región de búsqueda sirve para…','Dar prioridad a resultados de una zona','Buscar más deprisa','Ocultar tu nombre','Útil para horarios, tiendas o noticias locales.'),
q('Para un cartel grande hace falta una imagen…','De tamaño grande','Pequeña, para que cargue antes','En cualquier tamaño','Una pequeña se vería borrosa.'),
q('Al comparar dos listas de resultados hay que fijarse en…','Cuántos sirven y cuántos son distintos','Cuál tiene más colores','Cuál tarda menos','Lo importante es lo que aportan.')],
comprobar:[
q('Una fuente fiable que no responde a tu pregunta…','Se deja para otra ocasión','Se usa igual, porque es fiable','Es un bulo','Hace falta que sea fiable y útil.'),
q('Para conocer el horario de una biblioteca, la mejor fuente es…','Su web oficial, actualizada','Un foro antiguo','Una enciclopedia','Es quien decide el horario.'),
q('Diez páginas que copian el mismo texto cuentan como…','Una sola fuente','Diez fuentes','Cinco fuentes','Lo que vale es que lo comprueben por su cuenta.'),
q('Un mensaje que dice «pásalo antes de que lo borren»…','Mete prisa para que no lo compruebes','Es urgente de verdad','Lo envía una autoridad','La prisa es una señal de alarma.'),
q('Una foto real contada como si fuera de hoy, cuando es de hace años, está…','Fuera de contexto','Bien usada','Libre de derechos','Es una manera frecuente de engañar.'),
q('Que un mensaje se haya compartido un millón de veces significa que…','Se ha compartido mucho, nada más','Es cierto','Lo ha revisado mucha gente','La popularidad no es una prueba.'),
q('Un recorte puede engañar porque…','Deja fuera parte de lo que pasaba','Cambia los colores','Pesa menos','Hay que preguntarse qué no se ve.'),
q('El titular dice «demuestra» y el estudio dice «podría». El titular…','Exagera','Es correcto','Está fuera de contexto','Conviene leer más allá del titular.'),
q('Para juzgar una web desconocida, lo más útil es…','Salir de ella y buscar qué dicen otros','Mirar si es bonita','Fijarse en si acaba en .org','Casi cualquiera puede tener una web cuidada.'),
q('Has compartido un bulo sin querer. Lo mejor es…','Decirlo en el mismo sitio','Borrarlo y callar','Compartir otro','Así lo sabe quien lo leyó.')],
citar:[
q('La licencia CC BY pide…','Citar a quien la hizo','Pagar','No usarla en clase','BY significa «reconocimiento».'),
q('Las letras ND en una licencia significan…','No se puede cambiar la obra','No se puede compartir','No tiene autor','Hay que usarla tal cual.'),
q('Las letras NC en una licencia significan…','No se puede ganar dinero con ella','No hace falta citar','No caduca','NC: no comercial.'),
q('Si una foto no indica ninguna licencia…','Hay que pedir permiso','Se puede usar libremente','Es de dominio público','Lo normal es que tenga todos los derechos reservados.'),
q('Una página sin fecha se cita con…','s. f.','El año actual','Un año aproximado','Significa «sin fecha».'),
q('Si no firma ninguna persona, en la autoría se pone…','La institución responsable','«Internet»','El nombre del buscador','Por ejemplo, el museo dueño de la web.'),
q('Copiar una frase entre comillas y decir de quién es…','Es una cita correcta','Es plagio','Está prohibido siempre','Debe ser un fragmento breve.'),
q('Contar una idea con tus palabras…','También exige decir de dónde sale','No hace falta citarlo','Es plagio','La idea sigue siendo de otra persona.'),
q('Cambiar tres palabras de un párrafo copiado…','Sigue siendo una copia','Lo convierte en tuyo','Es una paráfrasis correcta','Hay que contarlo de otra manera.'),
q('La fecha de consulta se pone porque…','Las páginas cambian','Queda más bonito','Lo pide el buscador','Dice qué versión leíste.')]
};
})();
