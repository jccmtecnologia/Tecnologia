/* ===== Impresión · contenido propio del laboratorio de programación ===== */
LAB.print=function(h){
const {eq,tip,warn,ev,tbl2,FIGS}=h;
const RES={
fundamentos:()=>`<p>Variable: nombre con un valor. Tipos: int, float, str, bool. Lenguajes interpretados (se traducen al ejecutar) y compilados (se traducen antes).</p>${eq('a = (a // b)·b + (a % b) · «/» da float')}`,
desarrollo:()=>`${FIGS('ciclo')}<p>Editar, traducir (compilar o interpretar), ejecutar, probar y depurar; si una prueba falla, se vuelve a editar.</p>`,
traza:()=>`<p>La traza registra la línea ejecutada y el estado de las variables tras cada paso. Se parte de un estado inicial y se predice el estado final.</p>`,
control:()=>`<p>Secuencia, selección (if, elif, else) y repetición (while, for). Un bucle necesita una condición que acabe siendo falsa.</p>`,
depuracion:()=>`<p>Errores de sintaxis, de ejecución y lógicos. Una prueba compara el resultado esperado con el obtenido. Las funciones modularizan: se prueban por separado.</p>`,
iot:()=>`${FIGS('mqtt')}<p>Dispositivo conectado: sensor + programa + red. MQTT publica y se suscribe a temas mediante un broker; QoS 0, 1 y 2.</p>`,
protocolos:()=>`${FIGS('trama')}${eq('bits por trama = 1 + d + P + S · t = bits / baudios')}<p>UART (asíncrono, 2 hilos de datos), I2C (2 hilos con direcciones), SPI (4 hilos, rápido).</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['47 // 6 y 47 % 6','7 y 5'],['181 en binario','10110101'],['Estado final del bucle con a = 100','a = 6, k = 4'],['Trama 8N1 a 9600 baudios','10 bits · 1,04 ms por byte']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología e Ingeniería I · E · Programación</div><h1>Programación textual</h1><p class="pr-sub">Variables, tipos, traza de programas, pruebas y depuración, internet de las cosas y protocolos de comunicación.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.ciclo()}<div class="pr-strip"><div><b>Tipos</b>int · float · str · bool</div><div><b>Traza</b>estado inicial → final</div><div><b>UART</b>t = bits / baudios</div></div></div>
 <div class="pr-foot">Material didáctico original del laboratorio de programación de Tecnología e Ingeniería I (Castilla-La Mancha). Currículo: Decreto 83/2022, bloque E.</div></div>`};
return {RES,cover,figCaps:{ciclo:'Ciclo de desarrollo de un programa.',mqtt:'Publicación y suscripción MQTT.',trama:'Trama serie 8N1.'},
 resIntro:'<h2>Ficha · Programación</h2><p>Bloque E de Tecnología e Ingeniería I, criterio 5.3.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Programación · Tecnología e Ingeniería I · Castilla-La Mancha',mapHead:'Saber básico'};
};
