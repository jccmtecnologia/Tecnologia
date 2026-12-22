/* ===== Impresión · contenido propio del laboratorio de programación y robótica ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
algoritmo:()=>`<p>Lista ordenada de pasos claros que resuelve un problema y termina. Ningún paso puede ir antes que otro del que depende.</p>`,
diagramas:()=>`${FIGS('simbolosF')}${FIGS('pasEj')}`,
estructuras:()=>`${FIGS('estruc')}${eq('giro = 360°/lados')}`,
variables:()=>`${FIGS('rosEj')}<p>(3.º) Variable: caja con nombre. lado = lado + 10 guarda el valor aumentado.</p>`,
apps:()=>`<p>Cuando ocurra un <b>evento</b>, haz una <b>acción</b>. Comprueba siempre los límites. Pide solo los permisos necesarios.</p>`,
ia:()=>`${FIGS('iaEj')}${FIGS('iaEj2')}<p>(3.º) Aprende de ejemplos. Hacen falta variados, y otros nuevos para examinarla.</p>`,
iauso:()=>`<p>(3.º) Comprueba los datos, no escribas información personal y di que la has usado. Ayuda en ciberseguridad: 017.</p>`,
controlT:()=>`${FIGS('lazo')}${FIGS('diaEj2')}<p>(3.º) Histéresis: un umbral para encender y otro para apagar.</p>`,
placa:()=>`<p>(3.º) setup( ) una vez; loop( ) sin parar. analogRead: 0 a 1023. analogWrite: 0 a 255.</p>`,
iot:()=>`${FIGS('redEj')}<p>(3.º) Lo que afecta a la seguridad no debe depender de internet.</p>`,
robotT:()=>`${FIGS('partes')}${FIGS('sensoresR')}`,
mover:()=>`${eq('una vuelta = π · diámetro · a ciegas = velocidad/lecturas por segundo')}<p>(3.º) Primera prueba con las ruedas en el aire.</p>`,
error:()=>`<p>Repetir el fallo, comparar, sospechar de una línea, cambiar una sola cosa y probar todos los casos, también los del borde.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['Octógono','45°'],['Repite 5: avanza 10, salta 10','10 órdenes y 50 cm'],['Tres preguntas','8 casos'],['Brillo 80 y cuatro toques','120, o 100 con límite'],['45 aciertos de 60','75 %; 50 fallos en 200'],['30 cm/s y 10 lecturas/s','3 cm a ciegas']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología y Digitalización · Bloque C</div><h1>Programación y robótica</h1><p class="pr-sub">Algoritmos, bloques, apps, inteligencia artificial, control, robots y depuración.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.lazo()}<div class="pr-strip"><div><b>1.º</b>algoritmos, bloques y eventos</div><div><b>1.º</b>control, sigue-líneas y errores</div><div><b>3.º</b>variables, IA, placa y red</div></div></div>
 <div class="pr-foot">Material didáctico original para Tecnología y Digitalización, 1.º y 3.º de ESO (Castilla-La Mancha). Modelos simplificados; placa y robot virtuales.</div></div>`};
return {RES,cover,figCaps:{simbolosF:'Símbolos de un diagrama de flujo.',pasEj:'La luz del pasillo.',estruc:'Secuencia, condición y repetición.',rosEj:'Rosetón de seis cuadrados.',iaEj:'Con ejemplos muy parecidos: 5 de 12.',iaEj2:'Con ejemplos variados: 10 de 12.',lazo:'Sensor, programa y actuador.',diaEj2:'La luz del porche con margen.',redEj:'El camino de los mensajes.',partes:'Partes de un robot.',sensoresR:'Regla del sigue-líneas.'},
 resIntro:'<h2>Ficha · Programación y robótica</h2><p>Bloque C de Tecnología y Digitalización, 1.º y 3.º de ESO. Criterios 5.1, 5.2 y 5.3.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Programación y robótica · Tecnología y Digitalización · Castilla-La Mancha',mapHead:'Saber'};
};
