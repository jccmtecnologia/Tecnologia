/* ===== Impresión · contenido propio del laboratorio de programación creativa ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
entornoT:()=>`${FIGS('entorno')}<p>Eliges un bloque de la paleta, lo encajas en el programa, ejecutas y miras el escenario.</p>`,
coordenadas:()=>`${FIGS('esCua')}<p>x, a derecha e izquierda; y, arriba y abajo. «Ve a» coloca; «suma a» mueve.</p>`,
tipos:()=>`${tbl2(['Familia','Ejemplo'],[['Eventos','al tocar a Lumi'],['Movimiento','suma 30 a x'],['Apariencia','siguiente disfraz'],['Sonido','toca Sol'],['Control','repite 4 veces'],['Datos','suma 1 a los puntos']])}`,
secuencia:()=>`${FIGS('orden')}<p>De arriba abajo, de una en una. Si algo falla, haz una traza.</p>`,
condiciones:()=>`${FIGS('blSi')}<p>«Y»: las dos. «O»: al menos una. Prueba todos los casos.</p>`,
repeticiones:()=>`${FIGS('haBien')}${eq('x final = x de salida + veces · lo que sumas')}<p>Asegúrate de que la condición de parada llegará a cumplirse.</p>`,
animarT:()=>`${FIGS('anBien')}${eq('velocidad = puntos por salto / espera')}<p>Muévete un poco, cambia de disfraz, espera.</p>`,
eventos:()=>`${FIGS('avisos')}${eq('duración = notas · segundos · veces')}<p>Un evento pone en marcha un programa. Un aviso coordina a dos personajes.</p>`,
equipoT:()=>`${FIGS('agEj')}<p>Repartir, guardar versiones, probar y citar. Una solución: que funcione, se entienda, se cambie fácil y sea corta.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['−120, 6 veces 30','x: 60'],['5 veces, 4 notas','20 notas'],['Hasta x = 50, de 20 en 20','no para'],['Saltos de 12 cada 0,05 s','240 puntos por segundo'],['6 bloques, 9 veces','7 con «repite»']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Desarrollo Digital · Bloque D</div><h1>Programación creativa</h1><p class="pr-sub">Entorno, coordenadas, secuencia, condiciones, repeticiones, animación, sonido, eventos y trabajo en equipo.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.esIni()}<div class="pr-strip"><div><b>Orden</b>de arriba abajo</div><div><b>Decidir y repetir</b>sin copiar</div><div><b>Dar vida</b>mover, cambiar, sonar</div></div></div>
 <div class="pr-foot">Material didáctico original para Desarrollo Digital, 2.º de ESO (Castilla-La Mancha). Personajes inventados.</div></div>`};
return {RES,cover,figCaps:{entorno:'Partes de un entorno.',esCua:'El escenario con cuadrícula.',orden:'El orden importa.',blSi:'Si… si no…',haBien:'Repetir hasta pasar de 100.',anBien:'Saltos cortos y seguidos.',avisos:'Un aviso entre personajes.',agEj:'Un reparto de seis sesiones.'},
 resIntro:'<h2>Ficha · Programación creativa</h2><p>Bloque D de Desarrollo Digital, 2.º de ESO. Criterios 4.1, 4.2 y 4.3.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Programación creativa · Desarrollo Digital · Castilla-La Mancha',mapHead:'Saber'};
};
