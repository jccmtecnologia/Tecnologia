/* ===== Impresión · contenido propio del laboratorio de materiales y taller ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
origen:()=>`${FIGS('cadena')}<p>Familias: madera y derivados, metales, plásticos, pétreos y cerámicos, y textiles.</p>`,
propiedades:()=>`<p>Duro: no se raya. Tenaz: aguanta golpes. Frágil: se rompe de un golpe. Elástico: recupera la forma. Dúctil: hace hilos. Maleable: hace láminas.</p>`,
maderas:()=>`${FIGS('tableros')}<p>Contrachapado: láminas con la veta cruzada; no se abre.</p>`,
metales:()=>`<p>Férricos, con hierro: el imán atrae al acero común. No férricos: aluminio, cobre. Bronce = cobre + estaño. Latón = cobre + cinc.</p>`,
plasticos:()=>`${FIGS('plasF')}<p>Solo los termoplásticos se ablandan con calor y se vuelven a moldear.</p>`,
ensayos:()=>`${FIGS('densF')}${eq('densidad = masa / volumen')}`,
seleccion:()=>`<p>Primero, lo imprescindible. Después, tabla de pesos.</p>${eq('nota = suma de (peso · nota) / suma de pesos')}`,
residuos:()=>`${FIGS('conten')}<p>Reducir, reutilizar, reparar y, al final, reciclar. Pilas y aparatos, al punto limpio.</p>`,
huella:()=>`<p>(3.º) Huella = masa (kg) · huella por kilo. Usarlo el doble de veces la reduce a la mitad por uso.</p>`,
medida:()=>`${FIGS('calEj')}<p>Se mide en milímetros y se cuenta el ancho del corte. (3.º) Calibre: milímetros a la izquierda del 0 y décimas en la raya que coincide.</p>`,
herramientas:()=>`${FIGS('herr')}<p>Uniones desmontables: tornillo, tirafondo. Fijas: cola, remache, soldadura.</p>`,
seguridad:()=>`${FIGS('senales')}<p>Gafas, pelo recogido, pieza sujeta y sin guantes junto a máquinas que giran. En un accidente: parar, avisar y, si es grave, 112.</p>`,
digital:()=>`${eq('n = 1000 · v / (π · D)')}<p>Láser: corta planchas. Impresora 3D: añade capas. Nunca PVC en el láser.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['10 piezas de 120 × 100 en 500 × 300','80 %'],['59 g y 50 cm³','1,18 g/cm³, metacrilato'],['Notas 9, 6 y 4 con pesos 5, 3 y 2','7,1'],['150 g de aluminio, mitad reciclado','0,66 kg de CO₂e'],['Metacrilato, broca de 4 mm','1592 rpm']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología y Digitalización · Bloque A</div><h1>Materiales y taller</h1><p class="pr-sub">Familias, propiedades, ensayos, selección, residuos, huella, medida, herramientas, seguridad y fabricación digital.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.herr()}<div class="pr-strip"><div><b>Elegir</b>propiedades y criterios</div><div><b>Cuidar</b>residuos y huella</div><div><b>Hacer</b>con seguridad</div></div></div>
 <div class="pr-foot">Material didáctico original para Tecnología y Digitalización, 1.º y 3.º de ESO (Castilla-La Mancha). Valores orientativos. En el taller mandan las normas del centro.</div></div>`};
return {RES,cover,figCaps:{cadena:'De la naturaleza al producto.',tableros:'Cuatro tableros por el canto.',plasF:'Cadenas de los tres tipos de plástico.',densF:'Densidades orientativas.',conten:'Contenedores.',calEj:'Lectura de 23,4 mm.',herr:'Herramientas manuales.',senales:'Señales de seguridad.'},
 resIntro:'<h2>Ficha · Materiales y taller</h2><p>Bloque A de Tecnología y Digitalización, 1.º y 3.º de ESO. Criterios 2.2 y 3.1.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Materiales y taller · Tecnología y Digitalización · Castilla-La Mancha',mapHead:'Saber'};
};
