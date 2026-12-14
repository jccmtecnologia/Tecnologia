/* ===== Impresión · contenido propio del laboratorio de electrónica digital secuencial ===== */
LAB.print=function(h){
const {eq,tip,warn,ev,tbl2,FIGS}=h;const ov=x=>`<span class="ov">${x}</span>`;
const RES={
combsec:()=>`${FIGS('combSec')}${tbl2(['','Combinacional','Secuencial'],[['Salidas según','Entradas actuales','Entradas y estado'],['Memoria','No','Sí (biestables)'],['Ejemplos','Decodificador, MUX, sumador','Biestable, contador, registro']])}`,
reloj:()=>`<p>Síncronos: cambian con el reloj. Por nivel (mientras CLK = 1) o por flanco (▷ subida, ○▷ bajada). En el flanco cuentan las entradas de justo antes.</p>`,
rs:()=>`${tbl2(['S R','Q(t+1)'],[['0 0','Q (mantiene)'],['0 1','0 (reset)'],['1 0','1 (set)'],['1 1','prohibida']])}<p>Con NAND: entradas ${ov('S')} y ${ov('R')}, activas a 0.</p>`,
dff:()=>`${eq('D: Q(t+1) = D')}<p>Latch D: copia D mientras CLK = 1. Base de los registros.</p>`,
jk:()=>`${eq(`JK: 00 mantiene · 01 reset · 10 set · 11 bascula · Q(t+1) = J·${ov('Q')} + ${ov('K')}·Q · T: Q(t+1) = T ⊕ Q`)}`,
asincr:()=>`<p>${ov('PR')} = 0 ⇒ Q = 1 y ${ov('CLR')} = 0 ⇒ Q = 0, al momento y con prioridad sobre el reloj.</p>`,
cronos:()=>`<ol><li>Marca los flancos activos.</li><li>Lee las entradas justo antes.</li><li>Aplica la tabla al valor de Q.</li><li>Q constante entre flancos.</li></ol>`,
contasinc:()=>`<p>Reloj de cada biestable = salida del anterior (Q: ascendente con flanco de bajada). Módulo N: 2ⁿ ≥ N y NAND de las Q a 1 en N hacia ${ov('CLR')}.</p>`,
contsinc:()=>`<p>Reloj común; T<sub>i</sub> = Q<sub>0</sub>·…·Q<sub>i−1</sub>. Diseño: tabla de estados → excitación → Karnaugh.</p>`,
divisor:()=>`${eq('f(Q<sub>i</sub>) = f/2<sup>i+1</sup> · módulo N: f/N · 32 768 Hz / 2¹⁵ = 1 Hz')}`,
registros:()=>`${FIGS('tiposReg')}<p>n bits = n biestables D; n pulsos para cargar en serie.</p>`,
anillo:()=>`<p>Anillo: n estados · Johnson: 2n estados. Desplazar hacia el bit de más peso: ×2; hacia el de menos: ÷2.</p>`,
maquinas:()=>`<p>Moore: salidas según el estado; Mealy: según estado y entradas. Diseño con D: D<sub>i</sub> = bit i del estado siguiente; códigos libres = X.</p>`,
editor:()=>`<p>Divisor: D = ${ov('Q')} · T con D: D = T ⊕ Q · D con JK: J = D, K = ${ov('D')} · Johnson: ${ov('Q')} del último a la entrada.</p>`,
metodo:()=>`<p>Define los dos tipos, nombra memoria y realimentación, y pon ejemplos de cada uno.</p>`,
resueltos:()=>`${tbl2(['Problema','Resultado'],[['1 · Combinacional o secuencial','Sumador y decodificador: comb.; contador y registro: sec.'],['2 · Cronograma D','Q = 1 0 0 1 1 0'],['3 · Módulo 6','3 biestables; NAND de Q2 y Q1; estado 2; 500 Hz']])}`,
banco:()=>`<p>Tres problemas por simulación, con apartados puntuados (2,5 p). Resultados para comprobar; el desarrollo completo está en la versión extendida.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología e Ingeniería II · D · Electrónica digital secuencial</div><h1>Electrónica digital secuencial</h1><p class="pr-sub">Circuitos combinacionales y secuenciales, biestables RS, D, JK y T, cronogramas, contadores, registros y máquinas de estados, adaptado a la PAU de Castilla-La Mancha.</p><span class="pr-mode">${ext?'Versión extendida · apuntes completos':'Versión resumida · hoja de repaso'}</span></div>
 <div>${FIG.counterCirc({bits:3,tipo:'asinc',dir:'up',mod:8,q:5,W:640})}<div class="pr-strip"><div><b>Biestables</b>D: Q = D<br>JK 11: bascula<br>T: Q = T ⊕ Q</div><div><b>Contadores</b>2ⁿ ≥ N<br>p mod N<br>f/2ⁿ · f/N</div><div><b>Registros</b>n biestables D<br>anillo: n · Johnson: 2n<br>×2 y ÷2</div></div></div>
 <div class="pr-foot">${ext?'Antes de entregar: ¿has marcado los flancos activos? ¿Q solo cambia en ellos? ¿has puesto ejemplos de combinacionales y de secuenciales?<br>':''}Material didáctico original del Laboratorio de Electrónica Digital Secuencial. Los criterios de la PAU proceden del documento informativo de la UCLM (cursos 2025-26 y 2026-27): compruébalos con la convocatoria vigente.</div></div>`};
return {RES,cover,figCaps:{combSec:'Circuito combinacional y circuito secuencial.',tiposReg:'Tipos de registro.',relojFig:'Señal de reloj.'},
 resIntro:'<h2>Ficha de la PAU · Electrónica secuencial</h2><p>Bloque D (D.2 y D.3), peso 14/100 con la combinacional. De la parte secuencial, la UCLM pregunta la diferencia entre circuitos combinacionales y secuenciales. Criterio 4.5.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Formulario',end:'Laboratorio de Electrónica Digital Secuencial · Tecnología e Ingeniería II · Castilla-La Mancha',mapHead:'Saber básico'};
};
