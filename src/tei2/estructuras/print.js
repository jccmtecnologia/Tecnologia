/* ===== Impresión · contenido propio del laboratorio de estructuras ===== */
LAB.print=function(h){
const {eq,tip,warn,ev,tbl2,FIGS}=h;
const RES={
estructuras:()=>`<p>Condiciones: resistente, rígida y estable. En edificación: <b>pórticos</b> (pilares y vigas) y <b>cerchas</b> (trianguladas). Tipos: masivas, adinteladas, abovedadas, entramadas, trianguladas, colgadas y laminares.</p>`,
cargas:()=>`${FIGS('cargas')}${eq('Carga repartida: W = q·l en el centro del tramo')}<p>Permanentes (peso propio) y variables (uso, nieve, viento).</p>`,
esfuerzos:()=>`${tbl2(['Esfuerzo','Ejemplo'],[['Tracción','Cables, tirantes'],['Compresión','Pilares'],['Flexión','Vigas, baldas'],['Torsión','Ejes'],['Cortadura','Remaches, tornillos'],['Pandeo','Pilares esbeltos']])}`,
estabilidad:()=>`${eq('M<sub>vuelco</sub> = F·h · M<sub>estab.</sub> = P·b/2 · C<sub>s</sub> = M<sub>estab.</sub>/M<sub>vuelco</sub>')}<p>El triángulo es indeformable: las estructuras se triangulan.</p>`,
apoyos:()=>`${FIGS('apoyos')}${tbl2(['Apoyo','Reacciones'],[['Móvil','R'],['Fijo (articulado)','R y H'],['Empotramiento','R, H y M<sub>E</sub>']])}`,
equilibrio:()=>`${eq('ΣF<sub>x</sub> = 0 · ΣF<sub>y</sub> = 0 · ΣM = 0')}<p>Isostática: incógnitas = 3 ecuaciones · hiperestática: más · hipostática: menos (mecanismo).</p>`,
reacciones:()=>`${FIGS('vigaEj')}<ol><li>Cuerpo libre.</li><li>ΣM<sub>A</sub> = 0 ⇒ R<sub>B</sub>.</li><li>ΣF<sub>y</sub> = 0 ⇒ R<sub>A</sub>.</li><li>Comprobación con ΣM<sub>B</sub> = 0.</li></ol>`,
cortantes:()=>`${FIGS('diagEj')}${eq('V(x) = ΣF<sub>izq</sub> · M(x) = ΣF<sub>izq</sub>·(x − x<sub>i</sub>) · dM/dx = V')}<p>Entre cargas puntuales: V constante y M recta; salto de V en cada carga; M máximo donde V cambia de signo.</p>`,
voladizo:()=>`${FIGS('voladEj')}<p>R = ΣF, M<sub>E</sub> = Σ(F·d). Flector negativo, máximo en el empotramiento: tracciona la cara superior.</p>`,
celosias:()=>`${FIGS('cerchaEj')}<p>m + r = 2n. En cada nudo, ΣF<sub>x</sub> = 0 y ΣF<sub>y</sub> = 0, con las barras supuestas a tracción: negativo = compresión.</p>`,
tension:()=>`${eq('σ = F/A · ε = ΔL/L₀ = σ/E · n = σe/σ · σ<sub>adm</sub> = σe/n')}<p>1 MPa = 1 N/mm² · E(acero) ≈ 210 GPa.</p>`,
flexion:()=>`${tbl2(['Sección','I','W'],[['b × h','b·h³/12','b·h²/6'],['Círculo d','π·d⁴/64','π·d³/32']])}${eq('σ = M/W · M<sub>máx</sub>: P·L/4 · q·L²/8 · P·L (voladizo)')}`,
pandeo:()=>`${eq('F<sub>cr</sub> = π²·E·I<sub>mín</sub>/(β·L)² · β: 1 (art.-art.), 0,5 (emp.-emp.), 0,7 (emp.-art.), 2 (emp.-libre)')}`,
metodo:()=>`<ol><li>Cuerpo libre.</li><li>Reacciones y comprobación.</li><li>Tramos: V(x) y M(x).</li><li>Valores en cargas y apoyos; M<sub>máx</sub>.</li><li>Diagramas con valores y unidades.</li></ol>`,
resueltos:()=>`${tbl2(['Problema','Resultado'],[['1 · Viga apoyada, 8 y 10 kN','R<sub>A</sub> = 8,6 kN; R<sub>B</sub> = 9,4 kN; M<sub>máx</sub> = 14,1 kN·m'],['2 · Voladizo, 3 y 5 kN','R = 8 kN; M<sub>E</sub> = 15,5 kN·m'],['3 · Carga descentrada','R<sub>A</sub> = 15 kN; R<sub>B</sub> = 5 kN; M<sub>máx</sub> = 15 kN·m']])}`,
banco:()=>`<p>Tres problemas por simulación, con apartados puntuados (2,5 p). Resultados para comprobar; el desarrollo completo está en la versión extendida.</p>${bancoRes()}`
};
const cover=function(mode){
 const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología e Ingeniería II · C · Estructuras</div><h1>Estructuras</h1><p class="pr-sub">Cargas, esfuerzos y estabilidad, reacciones de vigas, diagramas de cortantes y flectores, celosías, tensión, flexión y pandeo, adaptado a la PAU de Castilla-La Mancha.</p><span class="pr-mode">${ext?'Versión extendida · apuntes completos':'Versión resumida · hoja de repaso'}</span></div>
 <div>${FIG.vigaEj()}
 <div class="pr-strip"><div><b>Equilibrio</b>ΣF<sub>x</sub> = 0 · ΣF<sub>y</sub> = 0<br>ΣM = 0<br>isostática: 3 incógnitas</div><div><b>Vigas</b>V = ΣF<sub>izq</sub><br>M = ΣF<sub>izq</sub>·d<br>dM/dx = V</div><div><b>Piezas</b>σ = F/A<br>σ = M/W<br>F<sub>cr</sub> = π²EI/L<sub>k</sub>²</div></div></div>
 <div class="pr-foot">${ext?'Antes de entregar: ¿has dibujado el cuerpo libre? ¿las reacciones suman las cargas? ¿V en kN y M en kN·m? ¿has marcado el flector máximo?<br>':''}Material didáctico original del Laboratorio de Estructuras. Los criterios de la PAU proceden del documento informativo de la UCLM (cursos 2025-26 y 2026-27): compruébalos con la convocatoria vigente.</div></div>`;
};
return {RES,cover,
 figCaps:{cargas:'Tipos de cargas.',apoyos:'Tipos de apoyos.',vigaEj:'Viga con sus reacciones.',diagEj:'Diagramas de cortantes y flectores.',voladEj:'Voladizo y sus diagramas.',cerchaEj:'Celosía triangular resuelta.'},
 resIntro:'<h2>Ficha de la PAU · Estructuras</h2><p>Bloque C (C.1), peso 12/100: puede salir como opción a o b de los ejercicios 1 a 3. Criterio 4.1. La UCLM pide reacciones y diagramas de V y M en vigas apoyadas y en voladizo con una o dos cargas puntuales. Los errores de unidades penalizan: 1 error, nada; 2–3, −0,25; 4–5, −0,5; 6 o más, −0,75.</p>',
 resSkip:['inicio','formulario'], formulario:'formulario', formularioTitle:'Formulario',
 end:'Laboratorio de Estructuras · Tecnología e Ingeniería II · Castilla-La Mancha',
 mapHead:'Saber básico'};
};
