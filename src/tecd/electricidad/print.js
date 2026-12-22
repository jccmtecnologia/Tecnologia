/* ===== Impresión · contenido propio del laboratorio de electricidad ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
corriente:()=>`<p>Un circuito es un camino cerrado con generador, conductores, elementos de control y receptores. Por acuerdo, la corriente va del polo positivo al negativo.</p>${FIGS('circEj')}`,
simbolos:()=>`${FIGS('simbolos')}`,
materiales:()=>`<p>Conductores: metales y grafito. Aislantes: plástico, vidrio, goma y madera seca. Un hilo tiene más resistencia si es más largo o más fino.</p>`,
leyohm:()=>`${eq('I = V/R · V = R · I · R = V/I')}<p>1 A = 1000 mA.</p>`,
polimetro:()=>`${FIGS('polim')}`,
seriepar:()=>`${FIGS('serEj')}${FIGS('parEj')}<p>En serie se suman las tensiones y las resistencias. En paralelo se suman las intensidades.</p>`,
mixtos:()=>`${FIGS('mixEj')}<p>(3.º) Se simplifica por trozos: primero el paralelo, luego la serie.</p>`,
potencia:()=>`${eq('P = V · I · E = P · t')}<p>(3.º) Energía en kWh = vatios · horas/1000. Coste = kWh · precio.</p>`,
mando:()=>`<p>Contactos en serie: uno <b>y</b> otro. En paralelo: uno <b>o</b> otro. Pulsador NA: cierra al apretar. NC: abre al apretar.</p>`,
conmutar:()=>`${FIGS('escEj')}<p>(3.º) Dos conmutadores: la luz se manda desde dos sitios. Con cruzamientos, desde más. Un conmutador doble invierte el giro de un motor.</p>`,
led:()=>`${FIGS('ledEj')}${eq('R = (V − V<sub>LED</sub>)/I')}`,
transistor:()=>`${FIGS('nocEj')}<p>(3.º) A oscuras la LDR resiste mucho, la base llega a 0,7 V y el transistor conduce.</p>`,
montaje:()=>`<p>Esquema, montaje sin pila, repaso y conexión al final. Solo pilas: los 230 V de casa pueden matar. Emergencias: 112.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['30 Ω con 6 V','200 mA'],['50 Ω y 90 mA','4,5 V'],['Tres de 30 Ω en serie, 6 V','66,7 mA y 2 V'],['Las mismas en paralelo','600 mA'],['1500 W, 60 h, 0,20 €/kWh','90 kWh y 18 €'],['LED azul con 9 V y 10 mA','600 → 680 Ω']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología y Digitalización · Bloque A</div><h1>Electricidad y electrónica básica</h1><p class="pr-sub">Circuitos, ley de Ohm, serie y paralelo, control, consumo, LED y transistor.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.circEj()}<div class="pr-strip"><div><b>1.º</b>circuito, Ohm, serie y paralelo</div><div><b>3.º</b>consumo, mixtos y conmutadores</div><div><b>3.º</b>LED, sensor y transistor</div></div></div>
 <div class="pr-foot">Material didáctico original para Tecnología y Digitalización, 1.º y 3.º de ESO (Castilla-La Mancha). Modelos simplificados y valores orientativos.</div></div>`};
return {RES,cover,figCaps:{circEj:'Circuito con pilas, interruptor y lámpara.',simbolos:'Símbolos de los componentes.',polim:'Conexión del amperímetro y del voltímetro.',serEj:'Tres lámparas en serie.',parEj:'Tres lámparas en paralelo.',mixEj:'Circuito mixto.',escEj:'Luz de escalera.',ledEj:'LED con su resistencia.',nocEj:'Luz nocturna.'},
 resIntro:'<h2>Ficha · Electricidad y electrónica básica</h2><p>Bloque A de Tecnología y Digitalización, 1.º y 3.º de ESO. Criterios 3.1 y 3.2.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Electricidad y electrónica básica · Tecnología y Digitalización · Castilla-La Mancha',mapHead:'Saber'};
};
