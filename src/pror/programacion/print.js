/* ===== Impresión · contenido propio del laboratorio de programación de robots ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
pensar:()=>`<p>Descomponer, buscar patrones, abstraer y crear el algoritmo. Después, probar y mejorar.</p>`,
bloques:()=>`${FIGS('blEj')}<p>Bloques y código cuentan lo mismo. En Arduino, cada orden acaba en punto y coma y los grupos van entre llaves.</p>`,
algoritmo:()=>`${FIGS('estructuras')}<p>Un algoritmo es preciso, finito y correcto.</p>`,
flujo:()=>`${FIGS('simbolosF')}${FIGS('diaEj')}<p>La traza apunta el valor de las variables en cada paso.</p>`,
variables:()=>`${FIGS('ruedaEj')}<p>byte, 0 a 255; int, −32 768 a 32 767; long, unos ±2 147 millones; float, unas 7 cifras. Si no cabe, da la vuelta sin avisar.</p>`,
operadores:()=>`${eq('7 / 2 = 3 · 7 % 2 = 1 · == compara · = guarda')}<p>&amp;&amp;: las dos. ||: alguna. !: lo contrario.</p>`,
condicionales:()=>`<p>if, else if y else: se ejecuta solo el primer caso que se cumple. switch compara una variable con valores exactos.</p>`,
bucles:()=>`${FIGS('rejEj')}<p>for, si se sabe cuántas veces; while, si depende de lo que pase.</p>`,
funciones:()=>`<p>Un trozo de programa con nombre: se escribe una vez, recibe parámetros y puede devolver un valor.</p>`,
placa:()=>`${FIGS('placaEj')}<p>setup( ) una vez; loop( ) siempre. digitalRead y digitalWrite, 0 o 1; analogRead, 0 a 1023; analogWrite, 0 a 255.</p>`,
tiempo:()=>`${FIGS('tpEj')}<p>delay detiene la placa; millis( ) solo mira el reloj.</p>`,
depurar:()=>`<p>Repetir el fallo, mirar los datos, cambiar una sola cosa y volver a probar. Corregir antes el primer error de la lista.</p>`,
movil:()=>`<p>La app espera eventos: un clic, un cambio, un temporizador, un mensaje. Si se corta la conexión, el robot se para.</p>`,
mensajes:()=>`${FIGS('enEj')}${eq('tiempo = caracteres · 10/baudios')}`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['Bucles de 4 y 3','12 avances'],['30 000 + 10 000 en int','−25 536'],['17 / 5, 17 % 5 y 17 / 5.0','3, 2 y 3,4'],['map(700, 0, 1023, 0, 255)','174'],['Pulsación de 0,2 s y mirada cada 2 s','10 %'],['«A120;» a 9600 baudios','5,21 ms']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Proyectos de Robótica · Bloque D</div><h1>Programación de robots</h1><p class="pr-sub">Algoritmos, bloques, código, placa de control y app móvil.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.diaEj()}<div class="pr-strip"><div><b>Pensar</b>algoritmo y diagrama</div><div><b>Escribir</b>datos, bucles y funciones</div><div><b>Probar</b>placa, traza y mensajes</div></div></div>
 <div class="pr-foot">Material didáctico original para Proyectos de Robótica, optativa de 4.º de ESO (Castilla-La Mancha). Los tamaños de los tipos son los de un Arduino Uno.</div></div>`};
return {RES,cover,figCaps:{blEj:'El mismo programa con bloques y con código.',estructuras:'Secuencia, condicional y bucle.',simbolosF:'Símbolos de un diagrama de flujo.',diaEj:'Cargar cajas sin pasarse.',ruedaEj:'Desbordamiento de un int.',rejEj:'Un almacén y su meta.',placaEj:'Entradas y salidas de la placa.',tpEj:'Miradas al botón con delay y con millis.',enEj:'Mensaje de la app al robot.'},
 resIntro:'<h2>Ficha · Programación de robots</h2><p>Bloque D de Proyectos de Robótica, 4.º de ESO. Criterios 2.4, 3.1 y 3.2.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Programación de robots · Proyectos de Robótica · Castilla-La Mancha',mapHead:'Saber'};
};
