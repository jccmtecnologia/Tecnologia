/* ===== Impresión · contenido propio del laboratorio de programación de dispositivos ===== */
LAB.print=function(h){
const {eq,tip,warn,ev,tbl2,FIGS}=h;
const RES={
herramientas:()=>`${FIGS('bloques')}<p>Bloques (Scratch, MakeCode), editores e IDE (Thonny, VS Code), entornos en línea, creadores de apps y control de versiones. Interpretado frente a compilado.</p>`,
lenguaje:()=>`<p>Sintaxis y semántica. Bloques con sangría tras «:», comentarios con #, palabras reservadas. Secuencia, selección y repetición.</p>`,
datos:()=>`${eq('( ) → ** → * / // % → + − → comparaciones → not → and → or')}<p>int, float, str, bool. = asigna; == compara.</p>`,
control:()=>`<p>if/elif/else; for … in range(a, b, c); while con condición que deje de cumplirse. Contador y acumulador.</p>`,
funciones:()=>`<p>def nombre(parámetros): … return. Variables locales. Funciones predefinidas y módulos.</p>`,
flujo:()=>`${FIGS('simbolos')}${FIGS('flujoEj')}`,
pseudocodigo:()=>`<p>Algoritmo con palabras (Leer, Mientras, Escribir) antes de escribirlo en un lenguaje.</p>`,
algoritmos:()=>`${FIGS('binariaEj')}${eq('lineal ≤ n · binaria ≤ ⌊log₂ n⌋ + 1 · burbuja y selección: n(n − 1)/2')}`,
diseno:()=>`${FIGS('ciclo')}<p>Análisis, diseño, codificación, pruebas y mantenimiento. Divide y vencerás.</p>`,
depuracion:()=>`<p>Errores de sintaxis, de ejecución y lógicos. Traza, print, depurador y casos de prueba con valores límite.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['17 // 5 + 17 % 5 * 2','7'],['range(2, 20, 3)','6 valores, suma 57'],['Binaria en 1000','10 comparaciones'],['Burbuja con 10','45 comparaciones'],['MCD(252, 105)','21']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Desarrollo Digital · D · Programación de dispositivos</div><h1>Programación de dispositivos</h1><p class="pr-sub">Herramientas, estructuras de un lenguaje, datos y operadores, condicionales, bucles y funciones, diagramas de flujo, algoritmos y depuración.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.flujoEj()}<div class="pr-strip"><div><b>Estructuras</b>secuencia · if · bucles</div><div><b>Búsqueda</b>⌊log₂ n⌋ + 1</div><div><b>Errores</b>sintaxis · ejecución · lógicos</div></div></div>
 <div class="pr-foot">Material didáctico original del laboratorio de programación de Desarrollo Digital (1.º Bachillerato, Castilla-La Mancha). Catálogo curricular en borrador, pendiente de la conformidad docente. Intérprete propio de un subconjunto de Python.</div></div>`};
return {RES,cover,figCaps:{bloques:'Programa por bloques y en texto.',simbolos:'Símbolos de los diagramas de flujo.',flujoEj:'Diagrama de la suma de 1 a n.',binariaEj:'Búsqueda binaria.',ciclo:'Ciclo de desarrollo.'},
 resIntro:'<h2>Ficha · Programación de dispositivos</h2><p>Bloque D de Desarrollo Digital (1.º Bachillerato), criterios 4.1 y 4.2.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Programación de dispositivos · Desarrollo Digital · Castilla-La Mancha',mapHead:'Saber básico'};
};
