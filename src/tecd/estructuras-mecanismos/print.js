/* ===== Impresión · contenido propio del laboratorio de estructuras y mecanismos ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
esfuerzo:()=>`${FIGS('esfuerzos')}`,
elementos:()=>`${FIGS('elementos')}<p>Resistente (no se rompe), rígida (casi no se deforma) y estable (no vuelca).</p>`,
perfiles:()=>`${FIGS('perfEj')}<p>(3.º) La altura cuenta al cubo: I = b · h³/12.</p>`,
estable:()=>`<p>No vuelca si la vertical del centro de gravedad cae dentro de la base. Base ancha y peso abajo.</p>`,
triangulos:()=>`${FIGS('conTri')}${eq('diagonales = lados − 3 · barras = 2 · nudos − 3')}`,
mecanismos:()=>`<p>Transmiten (palanca, poleas, engranajes) o transforman (cremallera, tornillo, biela, leva). Lo que se gana en fuerza se pierde en recorrido.</p>`,
palanca:()=>`${FIGS('pal1')}${eq('F · b<sub>F</sub> = R · b<sub>R</sub>')}<p>1.er género, apoyo en medio; 2.º, resistencia; 3.º, fuerza.</p>`,
poleas:()=>`${FIGS('pmEj')}<p>Fija: F = R. Móvil: F = R/2. (3.º) Polipasto: F = R/(2n).</p>`,
transmision:()=>`${FIGS('engEj')}${eq('i = n₂/n₁ = D₁/D₂ = Z₁/Z₂')}`,
trenes:()=>`${FIGS('trenEj')}${eq('i = (Z₁/Z₂) · (Z₃/Z₄)')}`,
lineal:()=>`${FIGS('creEj')}<p>Cremallera: avance = π · D · vueltas. Tornillo: avance = paso · vueltas.</p>`,
vaiven:()=>`${FIGS('bieEj')}<p>(3.º) Biela y manivela: carrera = 2 · manivela. Leva excéntrica: carrera = 2 · excentricidad.</p>`,
construir:()=>`<p>Perfiles en U o en tubo, escuadras, una diagonal por hueco y el peso abajo. Ejes paralelos, poca holgura y prueba a mano antes de conectar el motor.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['Octógono','5 diagonales'],['Carretilla de 400 N','160 N'],['Poleas de 10 y 50 mm, 1500 rpm','300 rpm'],['Paso de 1,5 mm, 8 vueltas','12 mm'],['90 kg con 3 poleas móviles','147 N'],['Base de 12 cm y G a 15 cm','21,8°'],['Tren 8, 40, 10, 50','1/25']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología y Digitalización · Bloque A</div><h1>Estructuras y mecanismos</h1><p class="pr-sub">Esfuerzos, perfiles, estabilidad, triángulos, palancas, poleas, engranajes y ascensor.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.pueEj()}<div class="pr-strip"><div><b>Aguantar</b>esfuerzos y perfiles</div><div><b>No caerse</b>base y triángulos</div><div><b>Moverse</b>mecanismos</div></div></div>
 <div class="pr-foot">Material didáctico original para Tecnología y Digitalización, 1.º y 3.º de ESO (Castilla-La Mancha). Modelos simplificados y valores orientativos.</div></div>`};
return {RES,cover,figCaps:{esfuerzos:'Los cinco esfuerzos.',elementos:'Elementos de una estructura.',perfEj:'Rigidez de cuatro perfiles con la misma tira.',conTri:'Cuadrado con una diagonal.',pal1:'Palanca de primer género.',pmEj:'Polea móvil.',engEj:'Dos engranajes.',trenEj:'Tren de engranajes.',creEj:'Piñón y cremallera.',bieEj:'Biela y manivela.'},
 resIntro:'<h2>Ficha · Estructuras y mecanismos</h2><p>Bloque A de Tecnología y Digitalización, 1.º y 3.º de ESO. Criterios 3.1 y 3.2.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Estructuras y mecanismos · Tecnología y Digitalización · Castilla-La Mancha',mapHead:'Saber'};
};
