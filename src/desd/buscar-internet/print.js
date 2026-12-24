/* ===== Impresión · contenido propio del laboratorio de buscar en internet ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
motores:()=>`${FIGS('motorF')}<p>El primero no es siempre el mejor. Los anuncios pagan por salir arriba.</p>`,
herramientas:()=>`<p>General, académico, catálogo, enciclopedia, mapa o imagen: cada pregunta, con la suya. Un asistente de IA puede inventar: compruébalo.</p>`,
operadores:()=>`${FIGS('bqBien')}${eq('precisión (%) = sirven / resultados · 100')}<p>"frase" · −palabra · OR · site: · filetype:</p>`,
avanzada:()=>`${FIGS('coEj')}${eq('distintas = primero + segundo − coinciden')}<p>Idioma, región, fecha, tamaño, derechos, filtro e historial.</p>`,
fuentesT:()=>`${FIGS('latF')}<p>Fiable y, además, útil para tu pregunta.</p>`,
verificar:()=>`${FIGS('verF')}<p>Para, lee entera, mira la fecha, ve a la fuente y busca otros medios. Si dudas, no lo compartas.</p>`,
imagenes:()=>`${FIGS('plLl')}<p>Pregunta qué queda fuera. Busca su origen con la búsqueda por imagen.</p>`,
permisos:()=>`${FIGS('licF')}<p>Sin licencia indicada, pide permiso.</p>`,
citarT:()=>`${FIGS('citaF')}${eq('copiado (%) = palabras copiadas / total · 100')}<p>Literal, entre comillas. Con tus palabras, también se cita.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['15 útiles de 20','75 %'],['10 y 8 páginas, 6 coinciden','12 distintas'],['Cinco medios que se copian','una sola fuente'],['Recortar una foto CC BY-ND','no se puede'],['10 reenvíos, ronda 3','1000 mensajes']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Desarrollo Digital · Bloque B</div><h1>Buscar en Internet</h1><p class="pr-sub">Buscadores, operadores, ajustes, fuentes, noticias, imágenes, licencias y citas.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.latF()}<div class="pr-strip"><div><b>Preguntar</b>pocas palabras, bien elegidas</div><div><b>Comprobar</b>quién, cuándo y pruebas</div><div><b>Citar</b>de quién es y dónde está</div></div></div>
 <div class="pr-foot">Material didáctico original para Desarrollo Digital, 2.º de ESO (Castilla-La Mancha). Páginas, noticias y personas inventadas.</div></div>`};
return {RES,cover,figCaps:{motorF:'Pasos de un buscador.',bqBien:'Una búsqueda exacta.',coEj:'Dos buscadores comparados.',latF:'Cuatro preguntas para una página.',verF:'Conclusiones posibles.',plLl:'Un recorte que engaña.',licF:'Permisos.',citaF:'Partes de una cita.'},
 resIntro:'<h2>Ficha · Buscar en Internet</h2><p>Bloque B de Desarrollo Digital, 2.º de ESO. Criterios 2.1, 2.2 y 2.3.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Buscar en Internet · Desarrollo Digital · Castilla-La Mancha',mapHead:'Saber'};
};
