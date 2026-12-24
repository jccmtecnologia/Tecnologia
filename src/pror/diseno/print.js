/* ===== Impresión · contenido propio del laboratorio de diseño 3D y fabricación digital ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
cad:()=>`${FIGS('cadena')}<p>Medir, hacer un boceto y pensar cómo se fabricará. Después, modelar.</p>`,
operaciones:()=>`${FIGS('opera')}<p>Sumar, restar e intersecar, en orden.</p>`,
vistas:()=>`${FIGS('viEj')}<p>Alzado, planta debajo y perfil izquierdo a la derecha. A trazos, lo oculto.</p>`,
cotas:()=>`${eq('medida en el dibujo = medida real · dibujo/realidad')}<p>En la cota, siempre la medida real, una sola vez y en milímetros.</p>`,
stl:()=>`<p>STL: malla cerrada de triángulos, sin unidades. Guardar siempre el archivo original del CAD.</p>`,
impresion:()=>`${FIGS('capEj')}${eq('capas = altura/grosor de capa')}`,
orientacion:()=>`${FIGS('orEj')}<p>Hasta 45° se sostiene sola. Cara plana y grande en la cama; fuerza a lo largo de las capas.</p>`,
relleno:()=>`<p>PLA, fácil; PETG, más tenaz; TPU, flexible; ABS, resiste calor. Más paredes refuerzan mejor que más relleno.</p>${eq('masa = volumen · densidad')}`,
corte:()=>`${tbl2(['Máquina','Para qué'],[['Láser','planchas finas de madera, cartón o metacrilato'],['Fresadora','madera, plástico y aluminio blando'],['Plóter de corte','vinilo y papel']])}<p>Nunca PVC ni vinilo con láser.</p>`,
pestanas:()=>`${FIGS('coEj')}${eq('juego sin compensar = 2 · ancho de corte')}`,
ajustes:()=>`${FIGS('ajEj')}${eq('agujero en el dibujo = eje + holgura + lo que encoge')}`,
fallos:()=>`<p>Vigilar la primera capa, cambiar un solo ajuste cada vez y apuntarlo.</p>`,
seguridad:()=>`<p>No tocar boquilla ni cama calientes; ventilar; láser con tapa cerrada, extracción y vigilancia.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['Caja de 40 × 30 × 20 con paredes de 2','7,15 cm³'],['150 mm a escala 1:2','75 mm; cota, 150'],['24 mm con capas de 0,2 y 0,3','120 y 80 capas'],['Duplicar las medidas','8 veces más volumen'],['Eje de 5 mm que gira','5,5 mm en el dibujo'],['Ancho de corte de 0,15 mm','0,3 mm de juego']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Proyectos de Robótica · Bloque B</div><h1>Diseño 3D y fabricación digital</h1><p class="pr-sub">Modelar, leer planos, imprimir en 3D, cortar y encajar.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.pzEj()}<div class="pr-strip"><div><b>Diseñar</b>formas, vistas y cotas</div><div><b>Fabricar</b>impresión y corte</div><div><b>Encajar</b>holguras y pruebas</div></div></div>
 <div class="pr-foot">Material didáctico original para Proyectos de Robótica, optativa de 4.º de ESO (Castilla-La Mancha). Tiempos, pesos y precios orientativos.</div></div>`};
return {RES,cover,figCaps:{cadena:'De la idea a la pieza.',opera:'Sumar, restar e intersecar.',viEj:'Vistas del soporte del sensor.',capEj:'Una capa, con paredes y relleno.',orEj:'La posición decide los soportes.',coEj:'Caja con pestañas.',ajEj:'Holgura entre eje y agujero.'},
 resIntro:'<h2>Ficha · Diseño 3D y fabricación digital</h2><p>Bloque B de Proyectos de Robótica, 4.º de ESO. Criterio 2.2.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Diseño 3D y fabricación digital · Proyectos de Robótica · Castilla-La Mancha',mapHead:'Saber'};
};
