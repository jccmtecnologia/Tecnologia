/* ===== Impresión · contenido propio del laboratorio de comunicación y difusión de ideas ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
comunicar:()=>`${FIGS('proceso')}<p>Antes de empezar: quién lo lee, para qué y dónde. Di qué pieza, qué medida y en qué unidad.</p>`,
etiqueta:()=>`${FIGS('mensF')}<p>Correo: formal. Chat: grupo. Foro: toda la clase. Privado: una persona. Las mayúsculas equivalen a gritar.</p>`,
remoto:()=>`<p>(3.º) Un solo documento compartido, con historial. Con copias, la última borra los cambios de las demás.</p>`,
boceto:()=>`${FIGS('tresDib')}<p>Boceto: idea. Croquis: a mano y con cotas. Plano: a escala y con normas.</p>`,
vistasT:()=>`${FIGS('vistasEj')}<p>Planta debajo del alzado; perfil izquierdo a su derecha.</p>`,
perspectiva:()=>`${FIGS('persp')}<p>(3.º) Isométrica: ejes a 120° e iguales. Caballera: cara real y fondo reducido.</p>`,
escala:()=>`${eq('en el papel = medida real / n (escala 1 : n)')}<p>1 : n reduce, n : 1 amplía. Las cotas llevan siempre la medida real.</p>`,
acotacion:()=>`${FIGS('placaEj')}<p>(3.º) En milímetros, cada medida una vez, las pequeñas más cerca. Agujeros, por el centro y con ø.</p>`,
cad2:()=>`<p>Coordenadas (x, y). Un rectángulo va de (x, y) a (x + ancho, y + alto). Copiar, simetría y capas.</p>`,
cad3:()=>`${FIGS('revEj')}${eq('extruir: V = área · longitud')}${eq('revolucionar: V = área · 2 · π · r')}`,
esquemas:()=>`${FIGS('esquema')}<p>Un esquema enseña las conexiones, no la forma.</p>`,
documentos:()=>`${FIGS('memoF')}<p>PDF para entregar, ODT para editar, JPG fotos, PNG dibujos, SVG vectorial, STL impresión 3D, MP4 vídeo.</p>`,
difundir:()=>`<p>BY: autoría. NC: sin negocio. ND: sin cambios. SA: misma licencia. Sin licencia, se pide permiso.</p>${eq('ppp = píxeles / (cm / 2,54)')}`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['Pieza de 80 × 50 × 30: planta','80 × 30 mm'],['2 m a 1 : 20','100 mm'],['84 mm a 1 : 50','4,2 m'],['Perfil en L de 600 mm², 50 mm','30 cm³'],['25 cm a 300 ppp','2953 píxeles']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología y Digitalización · Bloque B</div><h1>Comunicación y difusión de ideas</h1><p class="pr-sub">Vocabulario, etiqueta digital, croquis, vistas, escalas, cotas, CAD, documentación, formatos y licencias.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.tresDib()}<div class="pr-strip"><div><b>Con palabras</b>mensajes claros</div><div><b>Con dibujos</b>vistas y cotas</div><div><b>Con archivos</b>CAD y publicación</div></div></div>
 <div class="pr-foot">Material didáctico original para Tecnología y Digitalización, 1.º y 3.º de ESO (Castilla-La Mancha). Personas y mensajes inventados.</div></div>`};
return {RES,cover,figCaps:{proceso:'Un documento para cada fase.',mensF:'Un mensaje malo y uno bueno.',tresDib:'Boceto, croquis y plano.',vistasEj:'Una escalera y sus vistas.',persp:'Isométrica y caballera.',placaEj:'Una placa bien acotada.',revEj:'Un tubo por revolución.',esquema:'Dibujo realista y esquema.',memoF:'Partes de la memoria.'},
 resIntro:'<h2>Ficha · Comunicación y difusión de ideas</h2><p>Bloque B de Tecnología y Digitalización, 1.º y 3.º de ESO. Criterios 4.1 y 6.2.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Comunicación y difusión de ideas · Tecnología y Digitalización · Castilla-La Mancha',mapHead:'Saber'};
};
