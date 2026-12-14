/* ===== Impresión · contenido propio del laboratorio de electrónica digital combinacional ===== */
LAB.print=function(h){
const {eq,tip,warn,ev,tbl2,FIGS}=h;const ov=x=>`<span class="ov">${x}</span>`;
const RES={
senales:()=>`<p>Analógica: cualquier valor. Digital: dos valores (0 y 1). Bit = 0 o 1; byte = 8 bits.</p>`,
numeracion:()=>`${tbl2(['Conversión','Método'],[['Base b → decimal','Suma de cifra·bⁱ'],['Decimal → base b','Divisiones sucesivas; restos de abajo arriba'],['Binario ↔ hex','Grupos de 4 bits'],['Binario ↔ octal','Grupos de 3 bits'],['BCD','4 bits por cifra decimal']])}<p>181 = 1011 0101₂ = B5₁₆ = 265₈.</p>`,
aritmetica:()=>`<p>0 + 0 = 0 · 0 + 1 = 1 · 1 + 1 = 10 · 1 + 1 + 1 = 11. Resta: sumar el complemento a 2.</p>`,
puertas:()=>`${FIGS('puertas')}`,
boole:()=>`${eq(`A + A·B = A · A + ${ov('A')}·B = A + B · ${ov('A + B')} = ${ov('A')}·${ov('B')} · ${ov('A·B')} = ${ov('A')} + ${ov('B')}`)}`,
funciones:()=>`<p>1.ª forma canónica: suma de mintérminos (filas con 1) = Σm. 2.ª: producto de maxtérminos (filas con 0) = ΠM. Fila m = 4A + 2B + C.</p>`,
karnaugh:()=>`${FIGS('kEjemplo')}<p>Gray 00, 01, 11, 10 · grupos de 2ᵏ (rectángulos) lo más grandes posible · bordes vecinos · cada grupo, las variables que no cambian.</p>`,
indiferencias:()=>`<p>X: combinación imposible; se toma como 1 solo si agranda un grupo. Ej.: Σm(6, 7, 8, 9) + d(10…15) = A + B·C.</p>`,
diseno:()=>`<ol><li>Variables</li><li>Tabla de verdad (X)</li><li>Σm</li><li>Karnaugh</li><li>Circuito (DIN o ASA)</li><li>NAND/NOR/2 entradas</li></ol>`,
universales:()=>`${eq(`F = ΣP ⇒ F = ${ov('Π P̅')} (NAND-NAND) · F = ΠS ⇒ F = ${ov('Σ S̅')} (NOR-NOR) · ${ov('A')} = NAND(A, A)`)}`,
bloques:()=>`${tbl2(['Bloque','Función'],[['Decodificador n → 2ⁿ','Activa una salida'],['Codificador','Número de la entrada activa'],['Multiplexor','Elige un dato'],['Sumador','S = A ⊕ B ⊕ Cᵢ · Cₒ = AB + Cᵢ(A ⊕ B)']])}`,
secuencial:()=>`<p>Combinacional: la salida depende solo de las entradas. Secuencial: también del estado anterior (memoria, biestables).</p>`,
metodo:()=>`<p>Gray, grupos de 2ᵏ, bordes vecinos, las X solo si ayudan, De Morgan al pasar a NAND o NOR.</p>`,
resueltos:()=>`${tbl2(['Problema','Resultado'],[['1 · Conversiones','237 = 11101101₂ = 355₈ = ED₁₆; 3F₁₆ = 63; 1011 + 0111 = 10010'],['2 · Depósito','F = B̅ + A̅·C'],['3 · Comparador','F = A·C̅ + A·B·D̅ + B·C̅·D̅']])}`,
banco:()=>`<p>Tres problemas por simulación, con apartados puntuados (2,5 p). Resultados para comprobar; el desarrollo completo está en la versión extendida.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología e Ingeniería II · D · Electrónica digital combinacional</div><h1>Electrónica digital combinacional</h1><p class="pr-sub">Numeración, puertas lógicas, álgebra de Boole, tablas de verdad, Karnaugh y diseño con NAND y NOR, adaptado a la PAU de Castilla-La Mancha.</p><span class="pr-mode">${ext?'Versión extendida · apuntes completos':'Versión resumida · hoja de repaso'}</span></div>
 <div>${FIG.kEjemplo()}<div class="pr-strip"><div><b>Boole</b>A + AB = A<br>A + A̅B = A + B<br>De Morgan</div><div><b>Karnaugh</b>Gray 00 01 11 10<br>grupos de 2ᵏ<br>X si ayudan</div><div><b>NAND</b>A̅ = NAND(A, A)<br>NAND-NAND<br>desde ΣP</div></div></div>
 <div class="pr-foot">${ext?'Antes de entregar: ¿la tabla está en orden? ¿el mapa en código Gray? ¿los grupos son lo más grandes posible? ¿el circuito usa la simbología pedida?<br>':''}Material didáctico original del Laboratorio de Electrónica Digital Combinacional. Los criterios de la PAU proceden del documento informativo de la UCLM (cursos 2025-26 y 2026-27): compruébalos con la convocatoria vigente.</div></div>`};
return {RES,cover,figCaps:{puertas:'Puertas en ASA y DIN.',kEjemplo:'Grupos en un mapa de Karnaugh.'},
 resIntro:'<h2>Ficha de la PAU · Electrónica digital</h2><p>Bloque D (D.2 y D.3), peso 14/100: puede salir como opción a o b de los ejercicios 1 a 3. Criterio 4.5. Circuitos con simbología DIN o ASA.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Formulario',end:'Laboratorio de Electrónica Digital Combinacional · Tecnología e Ingeniería II · Castilla-La Mancha',mapHead:'Saber básico'};
};
