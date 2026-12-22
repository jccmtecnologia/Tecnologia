/* ===== Impresión · contenido propio del laboratorio de electrónica para robots ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
senales:()=>`<p>Analógica: cualquier valor. Digital: unos pocos, normalmente 0 y 1. La digital resiste mejor el ruido; la analógica conserva los matices.</p>`,
conversion:()=>`${FIGS('muEj')}${eq('código = entero de V/V<sub>ref</sub> · 2ⁿ')}`,
pwm:()=>`${eq('tensión media = ciclo de trabajo · tensión alta')}<p>La corriente de cada pulso es la completa.</p>`,
ohm:()=>`${eq('V = R · I · P = V · I')}<p>En serie se suman las tensiones; en paralelo, las corrientes.</p>`,
simbolos:()=>`${FIGS('simbolos')}`,
led:()=>`${FIGS('ledEj')}${eq('R = (V − n · V<sub>LED</sub>)/I')}`,
divisor:()=>`${FIGS('divEj')}${eq('V = 5 · R<sub>abajo</sub>/(R<sub>arriba</sub> + R<sub>abajo</sub>)')}`,
umbral:()=>`${FIGS('paEj')}<p>Dos valores, uno para activar y otro para desactivar: histéresis.</p>`,
transistor:()=>`${FIGS('trEj')}${eq('I<sub>C</sub> = β · I<sub>B</sub>')}`,
puente:()=>`<p>Cuatro interruptores: S1 y S4, adelante; S3 y S2, atrás; S1 y S2 a la vez, cortocircuito.</p>`,
puertas:()=>`${FIGS('puertas')}`,
montaje:()=>`<p>Esquema, montaje sin tensión, repaso y conexión. Masa común siempre. Para buscar una avería, partir el circuito por la mitad y medir.</p>`,
simulacion:()=>`<p>Predecir, cambiar una sola cosa, probar los límites y comparar con el montaje. El modelo no incluye tolerancias, ruido ni malos contactos.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['3,2 V con 10 bits y 5 V','655'],['LED rojo a 5 V y 10 mA','320 → 330 Ω'],['Amarillo, violeta, rojo','4700 Ω'],['LDR de 1 y 20 kΩ con 4,7 kΩ','844 y 194'],['Motor de 300 mA, β = 100','470 Ω']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Proyectos de Robótica · Bloque C</div><h1>Electrónica para robots</h1><p class="pr-sub">Señales, LED, sensores, transistores, puertas lógicas y averías.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.ledEj()}<div class="pr-strip"><div><b>Sentir</b>sensor y divisor</div><div><b>Decidir</b>umbral y puertas</div><div><b>Actuar</b>transistor y motor</div></div></div>
 <div class="pr-foot">Material didáctico original para Proyectos de Robótica, optativa de 4.º de ESO (Castilla-La Mancha). Modelos simplificados y valores orientativos.</div></div>`};
return {RES,cover,figCaps:{muEj:'Señal y copia digital con 3 bits.',simbolos:'Símbolos de los componentes.',ledEj:'LED con su resistencia.',divEj:'LDR en un divisor.',paEj:'Umbral con margen.',trEj:'Motor con transistor y diodo.',puertas:'Puertas lógicas.'},
 resIntro:'<h2>Ficha · Electrónica para robots</h2><p>Bloque C de Proyectos de Robótica, 4.º de ESO. Criterios 2.1, 4.1 y 4.2.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Electrónica para robots · Proyectos de Robótica · Castilla-La Mancha',mapHead:'Saber'};
};
