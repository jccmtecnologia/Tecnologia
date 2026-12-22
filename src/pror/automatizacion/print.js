/* ===== Impresión · contenido propio del laboratorio de automatización y robótica ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
sensores:()=>`${FIGS('ecEj')}${eq('d = v · t/2 · v = 331,3 + 0,606 · T')}<p>Al elegir: alcance, resolución, exactitud y tiempo de respuesta.</p>`,
actuadores:()=>`${FIGS('enEj')}${eq('v = π · D · n/60')}<p>Motor de continua para girar, servo para ángulos, paso a paso para posiciones exactas.</p>`,
partes:()=>`${FIGS('partes')}<p>Un robot percibe, decide y actúa.</p>`,
gdl:()=>`${FIGS('brEj')}<p>Grado de libertad: movimiento independiente. En el espacio, 6. Alcance: de |L₁ − L₂| a L₁ + L₂.</p>`,
ruedas:()=>`${FIGS('trEj')}${eq('v = (v<sub>izq</sub> + v<sub>der</sub>)/2 · ω = (v<sub>der</sub> − v<sub>izq</sub>)/L · R = v/ω')}`,
posicion:()=>`<p>Relativos (odometría, giroscopio): rápidos, pero acumulan error. Absolutos (marcas, GPS): lo corrigen. Se combinan.</p>`,
control:()=>`${FIGS('lazo')}<p>Lazo abierto: no comprueba. Lazo cerrado: mide y corrige, con todo o nada o en proporción al error.</p>`,
construir:()=>`${FIGS('caEj')}<p>Probar cada parte por separado. Para buscar averías, seguir la cadena: sensor, entrada, programa, salida y actuador.</p>`,
seguridad:()=>`<p>Parada de emergencia independiente del programa; si falla algo, el robot se para; baterías de litio, sin golpes ni perforaciones.</p>`,
ia:()=>`${FIGS('kEj')}<p>k vecinos: votan los ejemplos más parecidos. Se evalúa con datos que no ha visto.</p>`,
bigdata:()=>`<p>Volumen, velocidad, variedad, veracidad y valor.</p>${eq('datos al día = robots · bytes · 86 400/segundos')}`,
comunicar:()=>`${tbl2(['Tecnología','Para qué'],[['USB, serie, I²C y SPI','con cable'],['Bluetooth','cerca y con poco gasto'],['Wi-Fi','muchos datos en un edificio'],['LoRa','lejos, con pocos datos']])}`,
iot:()=>`<p>Cosas, red, plataforma y aplicación.</p>${eq('horas = capacidad/consumo medio')}`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['Eco de 5800 µs a 20 °C','99,6 cm'],['200 cm a 0 °C, suponiendo 343 m/s','207,1 cm'],['1 m con rueda de 65 mm y 20 pulsos','98 pulsos'],['24 y 12 cm/s, 12 cm entre ruedas','radio de 18 cm'],['Tramos de 12 y 10 cm','de 2 a 22 cm'],['80 mA el 1 % del tiempo, 2000 mAh','unos 93 días']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Proyectos de Robótica · Bloque E</div><h1>Automatización y robótica</h1><p class="pr-sub">Sensores, automatismos, movimiento, inteligencia artificial y comunicación.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.partes()}<div class="pr-strip"><div><b>Medir</b>sensores y posición</div><div><b>Decidir</b>control y aprendizaje</div><div><b>Actuar</b>ruedas, brazos y mensajes</div></div></div>
 <div class="pr-foot">Material didáctico original para Proyectos de Robótica, optativa de 4.º de ESO (Castilla-La Mancha). Modelos simplificados y características orientativas.</div></div>`};
return {RES,cover,figCaps:{ecEj:'Medir una distancia con un eco.',enEj:'Rueda con codificador.',partes:'Partes de un robot.',brEj:'Brazo de dos articulaciones.',trEj:'Curva con dos ruedas a distinta velocidad.',lazo:'Control en lazo cerrado.',caEj:'Cadena de un automatismo.',kEj:'Clasificación con tres vecinas.'},
 resIntro:'<h2>Ficha · Automatización y robótica</h2><p>Bloque E de Proyectos de Robótica, 4.º de ESO. Criterios 2.1, 2.3 y 2.4.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Automatización y robótica · Proyectos de Robótica · Castilla-La Mancha',mapHead:'Saber'};
};
