/* ===== Impresión · contenido propio del laboratorio de imagen, sonido y vídeo ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
pixeles:()=>`${FIGS('pixF')}${eq('píxeles = ancho · alto')}<p>Cada píxel, tres números de 0 a 255: rojo, verde y azul.</p>`,
retocar:()=>`${FIGS('hiOs')}<p>Copia, recorte, brillo, contraste y color. Lo que queda blanco del todo no se recupera.</p>`,
encuadrar:()=>`${FIGS('trio')}${eq('alto nuevo = alto · ancho nuevo / ancho')}<p>Reducir es fácil; al ampliar se ve borroso.</p>`,
comprimirT:()=>`${FIGS('comF')}<p>JPG para fotos. PNG para dibujos, letras y capturas.</p>`,
sonidoT:()=>`${FIGS('onBien')}${eq('volumen máximo = 100 / punto más alto')}<p>Cortar, silenciar, amplificar y fundir.</p>`,
mezclarT:()=>`${FIGS('mzBien')}${eq('música, como mucho = voz / 4')}<p>Cada sonido, en su pista. La suma, 100 como mucho.</p>`,
grabar:()=>`${FIGS('caBien')}${eq('fotogramas = fotogramas por segundo · segundos')}<p>Por debajo de 24 por segundo, va a saltos.</p>`,
montar:()=>`${FIGS('liBien')}${eq('duración = suma de los planos − fundidos')}<p>Elegir, ordenar, cortar, añadir sonido y revisar.</p>`,
publicarT:()=>`${FIGS('exEj')}${eq('MB = megabits por segundo · segundos / 8')}<p>Permiso de las personas, música con licencia, sin ubicación y sin destellos.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['Foto de 3000 × 2000','6 megapíxeles'],['1600 × 1200, a 800 de ancho','600 de alto'],['Punto más alto, 50 %','2 veces más volumen'],['5 s a 60 por segundo','300 fotogramas'],['Subtítulo de 45 letras','3 segundos']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Desarrollo Digital · Bloque C</div><h1>Imagen, sonido y vídeo</h1><p class="pr-sub">Retoque, recorte, compresión, sonido, mezcla, montaje, cámara lenta, subtítulos y publicación.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.trio()}<div class="pr-strip"><div><b>Imagen</b>luz, forma y tamaño</div><div><b>Sonido</b>que se entienda la voz</div><div><b>Vídeo</b>elegir, cortar y ordenar</div></div></div>
 <div class="pr-foot">Material didáctico original para Desarrollo Digital, 2.º de ESO (Castilla-La Mancha). Fotos, sonidos y planos inventados.</div></div>`};
return {RES,cover,figCaps:{pixF:'Una imagen y sus píxeles.',hiOs:'Histograma de una foto oscura.',trio:'Estirar, recortar o encajar.',comF:'JPG y PNG.',onBien:'Una grabación limpia.',mzBien:'Voz y música.',caBien:'Cámara lenta suave.',liBien:'Un montaje de 27 segundos.',exEj:'Peso y límite.'},
 resIntro:'<h2>Ficha · Imagen, sonido y vídeo</h2><p>Bloque C (segunda parte) de Desarrollo Digital, 2.º de ESO. Criterios 3.1, 3.2 y 3.3.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Imagen, sonido y vídeo · Desarrollo Digital · Castilla-La Mancha',mapHead:'Saber'};
};
