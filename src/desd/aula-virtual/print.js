/* ===== Impresión · contenido propio del laboratorio de aula virtual ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
entorno:()=>`${FIGS('partesF')}<p>Tablón: cambios. Temas: apuntes. Tareas y calendario: fechas. Foro: dudas. Calificaciones: comentarios.</p>`,
acceso:()=>`${FIGS('factF')}<p>En un equipo compartido, no guardes la contraseña y cierra la sesión.</p>`,
claves:()=>`${FIGS('clBien')}${eq('posibilidades = símbolos elevado a la longitud')}<p>Larga, al azar y distinta en cada sitio.</p>`,
recuperar:()=>`${FIGS('recEj')}<p>Desde la página oficial o en el centro. No pulses un enlace que no has pedido.</p>`,
contenidos:()=>`${FIGS('mapaF')}<p>La ruta de arriba dice dónde estás. El calendario es un atajo a las fechas.</p>`,
tareas:()=>`${FIGS('estadoF')}${eq('segundos de subida = MB · 8 / (Mb/s)')}<p>Un borrador no está entregado.</p>`,
ajustesT:()=>`${FIGS('perfBien')}<p>Contraste 4,5 o más, letra de 16 px, interlineado 1,5 y 80 letras por línea.</p>`,
agendaT:()=>`${FIGS('agEj')}${eq('minutos al día = trabajo total / días que quedan')}<p>Primero, lo que vence antes.</p>`,
comunica:()=>`${FIGS('mensF')}<p>Clase: foro. Grupo: chat. Personal: privado. Burlas: cuéntalo. ANAR 116 111 y 900 20 20 10 · 017 · 112.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['PIN de 6 cifras a 1000 por segundo','16,7 min'],['45 MB a 3 Mb/s','2 min'],['«Borrador»','no está entregado'],['640 px con letra de 16 px','80 letras por línea'],['120 min en 4 días','30 min al día']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Desarrollo Digital · Bloque A</div><h1>Aula virtual</h1><p class="pr-sub">Acceso, contraseñas, recuperación, contenidos, tareas, perfil, lectura, agenda y comunicación.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.partesF()}<div class="pr-strip"><div><b>Entrar</b>larga, al azar y distinta</div><div><b>Entregar</b>formato, tamaño y hora</div><div><b>Comunicar</b>claro y con respeto</div></div></div>
 <div class="pr-foot">Material didáctico original para Desarrollo Digital, 2.º de ESO (Castilla-La Mancha). Aula, personas y mensajes inventados.</div></div>`};
return {RES,cover,figCaps:{partesF:'Partes del aula.',factF:'Tres tipos de prueba.',clBien:'Cinco palabras al azar.',recEj:'Pasos para recuperar el acceso.',mapaF:'Mapa del aula.',estadoF:'Estados de una tarea.',perfBien:'Un perfil equilibrado.',agEj:'Aviso con tres días y 60 minutos diarios.',mensF:'Partes de un mensaje.'},
 resIntro:'<h2>Ficha · Aula virtual</h2><p>Bloque A de Desarrollo Digital, 2.º de ESO. Criterios 1.1, 1.2 y 1.3.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Aula virtual · Desarrollo Digital · Castilla-La Mancha',mapHead:'Saber'};
};
