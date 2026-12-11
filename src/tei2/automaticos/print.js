/* ===== Impresión · contenido propio del laboratorio de sistemas automáticos ===== */
LAB.print=function(h){
const {eq,tip,warn,ev,tbl2,FIGS}=h;
const RES={
conceptos:()=>`${tbl2(['Concepto','Significado'],[['Referencia (consigna)','Valor deseado de la salida'],['Salida (variable controlada)','Magnitud que se controla'],['Variable manipulada','La que cambia el regulador'],['Perturbación','Entrada no deseada que desvía la salida'],['Error','e = referencia − salida medida']])}`,
abierto:()=>`${FIGS('lazoAbierto')}<ul><li>La acción <b>no depende de la salida</b>: no se mide ni se compara.</li><li>Ejemplos: tostadora, lavadora por tiempos, semáforo de tiempo fijo, riego por temporizador.</li><li>Sencillo y barato; <b>no corrige perturbaciones</b>.</li></ul>`,
cerrado:()=>`${FIGS('lazoCerrado')}<ul><li>Sensor → comparador (error) → regulador → actuador → proceso. <b>Realimentación negativa</b>.</li><li>Ejemplos: termostato, cisterna, control de crucero, piloto automático.</li><li>Corrige perturbaciones y es preciso; más caro y <b>puede volverse inestable</b>.</li></ul>`,
componentes:()=>`<p><b>Sensor</b>: mide la salida (termopar, NTC, LDR, final de carrera, encoder, boya). <b>Actuador</b>: actúa sobre el proceso (motor, resistencia, electroválvula, cilindro). <b>Regulador</b>: decide la acción (termostato, PID, autómata).</p>`,
ft:()=>`${eq('G(s) = S(s)/E(s) (Laplace, condiciones iniciales nulas) · S(s) = G(s)·E(s)')}<p>Polos: raíces del denominador. Ceros: raíces del numerador. Orden: grado del denominador. Ganancia estática: G(0).</p>`,
bloques:()=>`${eq('Serie: G₁·G₂ · Paralelo: G₁ ± G₂<br>Realimentación negativa: G/(1 + G·H) · positiva: G/(1 − G·H) · unitaria: G/(1 + G)')}`,
simplificar:()=>`${FIGS('ejemplo')}${eq('Lazo interno G₂/(1 + G₂H₂) → serie con G₁ → lazo externo:<br>S/E = G₁G₂/(1 + G₂H₂ + G₁G₂H₁)')}<p>De dentro hacia fuera; quita las fracciones anidadas multiplicando por el denominador interno. Máximo 5 bloques en la PAU.</p>`,
estabilidad:()=>`${eq('Estable ⇔ todos los polos con parte real negativa · Ecuación característica: 1 + G·H = 0')}<p>Polos reales negativos: sin oscilación. Complejos con parte real negativa: oscila y se amortigua. Parte real positiva: la salida crece sin límite.</p>`,
criterios:()=>`${eq('2.º orden: todos los coeficientes del mismo signo<br>(s − a)(s² + bs + c): a &lt; 0, b &gt; 0, c &gt; 0<br>Routh 3.er orden: coeficientes &gt; 0 y a₂·a₁ &gt; a₃·a₀')}<p>Rango de K: ecuación característica → coeficientes en función de K → todos positivos → intervalo. Ej.: s² + (5 − K)s + (K + 2) ⇒ −2 &lt; K &lt; 5.</p>`,
respuesta:()=>`${eq('e<sub>ss</sub> (escalón, realimentación unitaria) = 1/(1 + K<sub>p</sub>) · K<sub>p</sub> = lím G(s), s → 0 · con integrador, e<sub>ss</sub> = 0')}<p>Sobreoscilación, tiempo de subida, tiempo de establecimiento (2 %). Primer orden: 63 % en t = τ.</p>`,
reguladores:()=>`${eq('u = Kp·e + Ki·∫e dt + Kd·de/dt')}${tbl2(['Acción','Efecto'],[['Todo-nada','Barato; la salida oscila (histéresis)'],['P','Más rápido; deja error permanente'],['I','Anula el error permanente'],['D','Amortigua, se anticipa']])}`,
metodo:()=>`<ol><li><b>Opción b</b>: identifica serie, paralelo y lazos → reduce de dentro afuera → un solo cociente → sustituye valores al final.</li><li><b>Opción a</b>: M(s) → ecuación característica ordenada → condiciones de signo → intervalo de K.</li></ol>`,
problemas:()=>`${tbl2(['Problema','Resultado'],[['1 · S/E con lazo interno','G₁G₂/(1 + G₂H₂ + G₁G₂H₁)'],['2 · Rango de K','K &gt; 2'],['3 · (s − 1)(s² + 4s + 8)','Inestable (s = 1)'],['4 · 10/(s(s + 2)), unitaria','10/(s² + 2s + 10); estable; e<sub>ss</sub> = 0']])}`,
banco:()=>`<p>Tres problemas por laboratorio, con apartados puntuados (2,5 p). Resultados para comprobar; el desarrollo completo está en la versión extendida.</p>${bancoRes()}`
};
const cover=function(mode){
 const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología e Ingeniería II · F · Sistemas automáticos</div><h1>Sistemas automáticos</h1><p class="pr-sub">Lazo abierto y cerrado, función de transferencia, álgebra de bloques, estabilidad y reguladores, adaptado a la PAU de Castilla-La Mancha.</p><span class="pr-mode">${ext?'Versión extendida · apuntes completos':'Versión resumida · hoja de repaso'}</span></div>
 <div>${FIG.lazoCerrado()}
 <div class="pr-strip"><div><b>Bloques</b>serie G₁·G₂<br>paralelo G₁ ± G₂<br>lazo G/(1 ± GH)</div><div><b>Estabilidad</b>polos con Re &lt; 0<br>1 + G·H = 0<br>2.º orden: mismo signo</div><div><b>Régimen</b>e<sub>ss</sub> = 1/(1 + K<sub>p</sub>)<br>K<sub>p</sub> = G(0)<br>integrador ⇒ e<sub>ss</sub> = 0</div></div></div>
 <div class="pr-foot">${ext?'Antes de calcular: ¿la realimentación es negativa o positiva? ¿has quitado las fracciones anidadas? ¿la ecuación característica está ordenada?<br>':''}Material didáctico original del Laboratorio de Sistemas Automáticos. Los criterios de la PAU proceden del documento informativo y del modelo de examen de la UCLM (cursos 2025-26 y 2026-27): compruébalos con la convocatoria vigente.</div></div>`;
};
return {RES,cover,
 figCaps:{lazoAbierto:'Lazo abierto.',lazoCerrado:'Lazo cerrado.',ejemplo:'Lazo interno dentro de un lazo externo.'},
 resIntro:'<h2>Ficha de la PAU · Sistemas automáticos</h2><p>Saber básico del bloque F: lazo abierto y cerrado, función de transferencia, simplificación de diagramas de bloques y estabilidad. Criterio 5.1.</p>',
 resSkip:['inicio','formulario'], formulario:'formulario', formularioTitle:'Formulario',
 end:'Laboratorio de Sistemas Automáticos · Tecnología e Ingeniería II · Castilla-La Mancha',
 mapHead:'Saber básico'};
};
