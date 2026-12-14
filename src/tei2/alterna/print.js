/* ===== Impresión · contenido propio del laboratorio de corriente alterna ===== */
LAB.print=function(h){
const {eq,tip,warn,ev,tbl2,FIGS}=h;
const RES={
generacion:()=>`${eq('e = N·B·S·ω·sen(ω·t) · E<sub>máx</sub> = N·B·S·ω · f = n/60')}<p>La alterna se transforma fácilmente: se eleva la tensión para transportar con poca corriente y pocas pérdidas (I²·R). La continua: electrónica, baterías, electrólisis.</p>`,
magnitudes:()=>`${FIGS('onda')}${tbl2(['Magnitud','Fórmula'],[['Periodo · frecuencia · pulsación','T = 1/f · ω = 2π·f'],['Valor eficaz','V<sub>ef</sub> = V<sub>máx</sub>/√2'],['Valor medio (semiperiodo)','V<sub>med</sub> = 2·V<sub>máx</sub>/π'],['Pico a pico','V<sub>pp</sub> = 2·V<sub>máx</sub>'],['Factor de forma · de pico','1,11 · √2'],['Osciloscopio','V<sub>máx</sub> = div × V/div · T = div × ms/div']])}<p>ω·t está en radianes.</p>`,
fasores:()=>`${FIGS('fresnel')}<p>Fasor: vector de longitud el valor eficaz que gira a ω. En serie, referencia I; en paralelo, referencia V. Se suman como vectores.</p>`,
complejos:()=>`${eq('a + jb = r∠φ · r = √(a² + b²) · φ = arctg(b/a) · R → R · L → jX<sub>L</sub> · C → −jX<sub>C</sub> · S̄ = V̄·Ī*')}<p>Sumas en binómica; productos y cocientes en polar.</p>`,
resistencia:()=>`${FIGS('elementos')}<p>R: en fase, P = V·I = I²·R, Q = 0.</p>`,
bobina:()=>`${eq('X<sub>L</sub> = 2π·f·L · I retrasada 90° · P = 0 · Q = V·I')}<p>En continua, cortocircuito.</p>`,
condensador:()=>`${eq('X<sub>C</sub> = 1/(2π·f·C) · I adelantada 90° · P = 0 · Q = −V·I')}<p>En continua, circuito abierto.</p>`,
serie:()=>`${FIGS('serieFas')}${eq('Z = √(R² + (X<sub>L</sub> − X<sub>C</sub>)²) · I = V/Z · cos φ = R/Z · V<sub>k</sub> = I·Z<sub>k</sub>')}<p>X<sub>L</sub> &gt; X<sub>C</sub>: inductivo. Las tensiones se suman como vectores.</p>`,
resonancia:()=>`${eq('f₀ = 1/(2π·√(L·C)) · Z = R · I = V/R (máxima)')}<p>V<sub>L</sub> = V<sub>C</sub> pueden superar mucho la tensión del generador.</p>`,
paralelo:()=>`${FIGS('paraleloFas')}${eq('I<sub>k</sub> = V/Z<sub>k</sub> · I = √(I<sub>R</sub>² + (I<sub>L</sub> − I<sub>C</sub>)²) · cos φ = I<sub>R</sub>/I · Z = V/I')}<p>Por potencias: P = ΣP<sub>k</sub>, Q = ΣQ<sub>k</sub>, I = S/V.</p>`,
potencias:()=>`${FIGS('triP')}${tbl2(['Potencia','Fórmula','Unidad'],[['Activa','P = V·I·cos φ','W'],['Reactiva','Q = V·I·sen φ','var'],['Aparente','S = V·I = √(P² + Q²)','VA']])}`,
correccion:()=>`${FIGS('correccionFig')}${eq('Q<sub>C</sub> = P·(tg φ₁ − tg φ₂) · C = Q<sub>C</sub>/(ω·V²)')}<p>P no cambia; I y las pérdidas bajan.</p>`,
trifasica:()=>`${tbl2(['','Estrella','Triángulo'],[['Tensión de fase','V<sub>L</sub>/√3','V<sub>L</sub>'],['Corriente de línea','I<sub>f</sub>','√3·I<sub>f</sub>']])}${eq('P = √3·V<sub>L</sub>·I<sub>L</sub>·cos φ')}`,
metodo:()=>`<ol><li>Datos con unidades (mH → H, µF → F).</li><li>Reactancias → Z → I → tensiones.</li><li>cos φ (inductivo o capacitivo) y P, Q, S.</li><li>Comprueba S² = P² + Q².</li></ol>`,
resueltos:()=>`${tbl2(['Problema','Resultado'],[['1 · RC serie','Z = 99,66 Ω; I = 2,308 A; P = 319,6 W'],['2 · Bobina ∥ condensador','P = 480 W; Q = 240 var; I = 2,683 A'],['3 · Corrección de un motor','Q<sub>C</sub> = 1659,7 var; C = 99,9 µF']])}`,
banco:()=>`<p>Tres problemas por simulación, con apartados puntuados (2,5 p). Resultados para comprobar; el desarrollo completo está en la versión extendida.</p>${bancoRes()}`
};
const cover=function(mode){
 const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología e Ingeniería II · D · Corriente alterna</div><h1>Corriente alterna</h1><p class="pr-sub">Onda senoidal, receptores R, L y C, circuitos en serie y en paralelo, potencias y factor de potencia, adaptado a la PAU de Castilla-La Mancha.</p><span class="pr-mode">${ext?'Versión extendida · apuntes completos':'Versión resumida · hoja de repaso'}</span></div>
 <div>${FIG.serieFas()}
 <div class="pr-strip"><div><b>Onda</b>V<sub>ef</sub> = V<sub>máx</sub>/√2<br>ω = 2π·f<br>T = 1/f</div><div><b>Serie</b>Z = √(R² + (X<sub>L</sub> − X<sub>C</sub>)²)<br>I = V/Z<br>cos φ = R/Z</div><div><b>Potencias</b>P = V·I·cos φ<br>Q = V·I·sen φ<br>S = V·I</div></div></div>
 <div class="pr-foot">${ext?'Antes de entregar: ¿has pasado los mH y los µF? ¿P en W, Q en var y S en VA? ¿has dicho si es inductivo o capacitivo?<br>':''}Material didáctico original del Laboratorio de Corriente Alterna. Los criterios de la PAU proceden del documento informativo de la UCLM (cursos 2025-26 y 2026-27): compruébalos con la convocatoria vigente.</div></div>`;
};
return {RES,cover,
 figCaps:{onda:'Onda de la red: 230 V, 50 Hz.',fresnel:'Fasor giratorio y onda.',elementos:'Desfases en R, L y C.',serieFas:'Fasores de un RLC serie inductivo.',paraleloFas:'Suma de corrientes en paralelo.',triP:'Triángulo de potencias.',correccionFig:'Corrección del factor de potencia.'},
 resIntro:'<h2>Ficha de la PAU · Corriente alterna</h2><p>Bloque D (D.1), peso 12/100: puede salir como opción a o b de los ejercicios 1 a 3. Criterio 4.4. Los errores de unidades penalizan: 1 error, nada; 2–3, −0,25; 4–5, −0,5; 6 o más, −0,75.</p>',
 resSkip:['inicio','formulario'], formulario:'formulario', formularioTitle:'Formulario',
 end:'Laboratorio de Corriente Alterna · Tecnología e Ingeniería II · Castilla-La Mancha',
 mapHead:'Saber básico'};
};
