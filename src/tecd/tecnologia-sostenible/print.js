/* ===== Impresión · contenido propio del laboratorio de tecnología sostenible ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
historia:()=>`${FIGS('lineaF')}<p>Cada avance aporta algo y tiene consecuencias. Pregunta: ¿qué resuelve?, ¿qué cambia?, ¿quién sale perdiendo?</p>`,
crear:()=>`${FIGS('ideaF')}<p>SCAMPER: sustituir, combinar, adaptar, cambiar, otro uso, quitar y hacerlo al revés.</p>`,
investigar:()=>`${FIGS('justaF')}<p>Pregunta, hipótesis, ensayo, medida y conclusión.</p>`,
difusionT:()=>`${FIGS('difuEj')}${eq('nuevos = (p + q · N/total) · (total − N)')}<p>(3.º) Pioneros primero; después, por imitación.</p>`,
obsolescencia:()=>`<p>Tecnológica, de software, por falta de repuestos, por diseño y percibida (por moda).</p>`,
reparar:()=>`${FIGS('escaleraF')}${eq('coste por año = precio / años de uso')}<p>Garantía legal en España: 3 años en productos nuevos.</p>`,
circularT:()=>`${FIGS('circEj')}${eq('nuevos al año = personas / años que duran')}<p>(3.º) Alargar la vida evita fabricar; reciclar recupera una parte.</p>`,
impactos:()=>`${FIGS('impaF')}${eq('CO₂ por persona = g/km · km · 2 / personas')}`,
reboteT:()=>`${FIGS('rebEj')}${eq('rebote (%) = (real − previsto) / (antes − previsto) · 100')}<p>(3.º) Gastar menos por uso no sirve si se usa mucho más.</p>`,
emergentesT:()=>`<p>IA, internet de las cosas, impresión 3D, realidad aumentada, drones, biotecnología, hidrógeno renovable y materiales inteligentes. Pregunta qué hacen, qué datos recogen y qué pasa si fallan.</p>`,
etica:()=>`${FIGS('eticaEj')}<p>Que se pueda no significa que se deba.</p>`,
brechaT:()=>`${FIGS('puntosBien')}<p>(3.º) Cobertura, aparato, saber usarlo y accesibilidad. Las barreras se acumulan: deja siempre otra vía.</p>`,
odsT:()=>`${FIGS('odsF')}${eq('ahorro (%) = lo que se ahorra / lo que se gastaba · 100')}`,
metas:()=>`${FIGS('ritEj')}${eq('ritmo = (último − primero) / años')}<p>(3.º) Mide resultados, no actividades.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['Color y tapa a la vez','no se puede saber'],['40 € en 2 años; 90 € en 6','20 y 15 € al año'],['170 g/km, 6 km, 4 personas','510 g'],['Previsto 200, real 150','rebote del 25 %'],['600 personas, 4 y 6 años','150 y 100 móviles'],['Del 30 al 45 % en 5 años','60 % en otros 5']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología y Digitalización · Bloque E</div><h1>Tecnología sostenible</h1><p class="pr-sub">Inventos, investigación, obsolescencia, impacto, ética, brecha digital y Objetivos de Desarrollo Sostenible.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.patasF()}<div class="pr-strip"><div><b>Que sirva</b>inventar y probar</div><div><b>Que dure</b>cuidar y reparar</div><div><b>Que llegue a todos</b>ética y datos</div></div></div>
 <div class="pr-foot">Material didáctico original para Tecnología y Digitalización, 1.º y 3.º de ESO (Castilla-La Mancha). Consumos, precios y emisiones orientativos.</div></div>`};
return {RES,cover,figCaps:{lineaF:'Siete cambios que marcaron una época.',ideaF:'De la idea a la difusión.',justaF:'Una sola cosa cada vez.',difuEj:'Curva de difusión.',escaleraF:'De mejor a peor.',circEj:'Circuito de los móviles.',impaF:'Las seis casillas.',rebEj:'Antes, previsto y real.',eticaEj:'Seis condiciones.',puntosBien:'Talleres y ventanilla.',odsF:'Los 17 objetivos.',ritEj:'Lo medido y la previsión.'},
 resIntro:'<h2>Ficha · Tecnología sostenible</h2><p>Bloque E de Tecnología y Digitalización, 1.º y 3.º de ESO. Criterios 7.1 y 7.2.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Tecnología sostenible · Tecnología y Digitalización · Castilla-La Mancha',mapHead:'Saber'};
};
