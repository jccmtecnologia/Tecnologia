/* ===== Impresión · contenido propio del laboratorio de textos y presentaciones ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
procesador:()=>`${FIGS('capasF')}<p>Salto de página, tabla, lista, encabezado: cada cosa con su herramienta, no con espacios ni «Intro».</p>`,
estilosT:()=>`${FIGS('esSi')}${eq('a mano = títulos · cambios · segundos')}<p>Título 1, capítulos. Título 2, apartados. El índice sale de los estilos.</p>`,
pagina:()=>`${FIGS('hoBien')}${eq('ancho útil = 21 − 2 · margen')}<p>11 o 12 puntos, interlineado de 1,1 a 1,5, márgenes de 2 a 3 cm.</p>`,
revisar:()=>`${FIGS('corrF')}<p>Corrector, voz alta, vista de lejos y otra persona.</p>`,
diapositiva:()=>`${FIGS('diBien')}<p>Una idea, pocas palabras, buen contraste y una imagen que explique.</p>`,
fondo:()=>`${FIGS('auEj')}${eq('altura mínima de la letra = distancia / 200')}<p>Sin cuentas: 24 puntos o más.</p>`,
contar:()=>`${FIGS('chEj')}${eq('segundos = palabras / ritmo · 60 + 5 · diapositivas')}<p>Ensaya en voz alta y con reloj.</p>`,
formatosT:()=>`${FIGS('famF')}<p>Para editar, ODT, DOCX, ODP o PPTX. Para entregar, PDF.</p>`,
accesible:()=>`${FIGS('lecF')}<p>Títulos con estilo, texto alternativo, enlaces claros y nada que dependa solo del color.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['Títulos en negrita, sin estilo','índice vacío'],['1500 palabras, 400 por página','4 páginas'],['A4 con márgenes de 3 cm','15 cm de ancho'],['Última fila a 6 m','letra de 3 cm'],['360 palabras a 120 por minuto','3 minutos']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Desarrollo Digital · Bloque C</div><h1>Textos y presentaciones</h1><p class="pr-sub">Estilos, índice, maquetación, corrección, diapositivas, exposición, formatos y accesibilidad.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.capasF()}<div class="pr-strip"><div><b>Ordenar</b>títulos con estilo</div><div><b>Leer</b>letra, líneas y contraste</div><div><b>Entregar</b>el formato que toca</div></div></div>
 <div class="pr-foot">Material didáctico original para Desarrollo Digital, 2.º de ESO (Castilla-La Mancha). Guía, personas y archivos inventados.</div></div>`};
return {RES,cover,figCaps:{capasF:'Tres capas de un documento.',esSi:'Una guía con estilos.',hoBien:'Una página legible.',corrF:'Límites del corrector.',diBien:'Una diapositiva clara.',auEj:'La última fila.',chEj:'Duración de una charla.',famF:'Familias de formatos.',lecF:'Lo que dice un lector de pantalla.'},
 resIntro:'<h2>Ficha · Textos y presentaciones</h2><p>Bloque C (primera parte) de Desarrollo Digital, 2.º de ESO. Criterio 3.1.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Textos y presentaciones · Desarrollo Digital · Castilla-La Mancha',mapHead:'Saber'};
};
