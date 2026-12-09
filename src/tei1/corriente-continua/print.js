/* ===== Impresión · contenido propio del laboratorio de corriente continua ===== */
LAB.print=function(h){
const {eq,tip,warn,ev,tbl2,FIGS}=h;
const RES={
magnitudes:()=>`<p>Tensión V (voltio), intensidad I (amperio), resistencia R (ohmio). R = ρ·L/S. Amperímetro en serie, voltímetro en paralelo.</p>`,
ohm:()=>`${FIGS('triangulo')}${eq('V = I·R · I = V/R · R = V/I')}`,
potencia:()=>`${eq('P = V·I = I²·R = V²/R · E = P·t · Q = R·I²·t')}`,
serie:()=>`<p>Misma intensidad; V = ΣV; R<sub>eq</sub> = ΣR.</p>`,
paralelo:()=>`<p>Misma tensión; I = ΣI; 1/R<sub>eq</sub> = Σ1/R. Las mixtas se resuelven por partes.</p>`,
kirchhoff:()=>`<p>Nudos: ΣI entra = ΣI sale. Mallas: ΣV = 0. Divisor: V₂ = V·R₂/(R₁+R₂).</p>`,
motor:()=>`${FIGS('motor')}${eq('V = E′ + Rᵢ·I · η = P<sub>útil</sub>/P<sub>abs</sub> · M = P<sub>útil</sub>/ω')}`,
esquemas:()=>`${FIGS('medidoresEj')}<p>Amperímetro en serie (resistencia casi nula) y voltímetro en paralelo (resistencia casi infinita). Un amperímetro en paralelo cortocircuita; un voltímetro en serie corta la corriente.</p>`,
proyecto:()=>`<p>Ensayo: R media = media(V/I) y error respecto al nominal; los puntos V-I se alinean con una recta por el origen. LED: R = (V<sub>s</sub> − N·V<sub>f</sub>)/I<sub>f</sub>; se monta la comercial E12 igual o superior.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['Resistencia de 220 Ω a 9 V','40,9 mA y 0,368 W'],['100 Ω + (200 ∥ 300) a 12 V','Req = 220 Ω; I = 54,5 mA'],['Motor de 24 V y 5 A','η = 78,3 %']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología e Ingeniería I · D · Corriente continua</div><h1>Circuitos de corriente continua</h1><p class="pr-sub">Ley de Ohm, potencia, asociación de resistencias, leyes de Kirchhoff y motor de corriente continua.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.triangulo()}<div class="pr-strip"><div><b>Ohm</b>V = I·R<br>P = V·I</div><div><b>Serie</b>misma I<br>R = ΣR</div><div><b>Paralelo</b>misma V<br>1/R = Σ1/R</div></div></div>
 <div class="pr-foot">Material didáctico original del laboratorio de corriente continua de Tecnología e Ingeniería I (Castilla-La Mancha). Catálogo curricular publicado (v0.2.0), pendiente del cotejo docente del texto literal de las competencias.</div></div>`};
return {RES,cover,figCaps:{medidoresEj:'Amperímetro en serie y voltímetro en paralelo con R₂.',triangulo:'Triángulo de la ley de Ohm.',motor:'Balance de potencias de un motor de c.c.'},
 resIntro:'<h2>Ficha · Circuitos de corriente continua</h2><p>Bloque D de Tecnología e Ingeniería I, criterio 4.2.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Corriente continua · Tecnología e Ingeniería I · Castilla-La Mancha',mapHead:'Saber básico'};
};
