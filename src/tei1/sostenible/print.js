/* ===== Impresión · contenido propio del laboratorio de tecnología sostenible ===== */
LAB.print=function(h){
const {eq,tip,warn,ev,tbl2,FIGS}=h;
const RES={
energia:()=>`${FIGS('cadena')}${eq('E = P·t · 1 kWh = 3,6 MJ · η = E<sub>útil</sub>/E<sub>consumida</sub> · η<sub>total</sub> = η₁·η₂·…')}<p>Fuentes renovables y no renovables; energía primaria, final y útil.</p>`,
centrales:()=>`${FIGS('flujoEj')}${eq('E = P·h · factor de capacidad = h/8760 · E<sub>primaria</sub> = E/η · CO₂ = E<sub>primaria</sub>·f')}<p>Carbón, ciclo combinado, nuclear y cogeneración.</p>`,
renovables:()=>`${FIGS('eolica')}${eq('P = ρ·g·Q·H·η · P = C<sub>p</sub>·½·ρ·A·v³ (C<sub>p</sub> ≤ 59,3 %) · E = P<sub>pico</sub>·H·PR')}`,
mercados:()=>`${FIGS('ofertaEj')}<p>Generación, transporte, operación, distribución y comercialización. Mercado diario marginalista: la oferta casada más cara fija el precio.</p>`,
consumo:()=>`${FIGS('etiqueta')}${eq('Factura = [potencia + energía]·(1 + impuesto) + contador + IVA · retorno = inversión/ahorro')}`,
electrica:()=>`${FIGS('cuadro')}${eq('I = P/(V·cos φ) · ΔU = 2·L·I·cos φ/(γ·S) ≤ 3 % · pérdidas = R·I²')}`,
clima:()=>`${eq('P = U·A·ΔT · Q = U·A·GD·24/1000 · Q<sub>ACS</sub> = L·4,18·ΔT/3600 · E = Q/η o Q/COP')}<p>Agua fría, ACS y saneamiento; calderas, bomba de calor, biomasa y solar térmica.</p>`,
domotica:()=>`<p>ICT: radio, televisión, telefonía y banda ancha. Domótica: sensores, controlador y actuadores al servicio del confort, la seguridad y la eficiencia.</p>`,
eficiencia:()=>`${FIGS('mesesEj')}${eq('autoconsumo = mín(producción·s, consumo) · ahorro = autoconsumo·p<sub>c</sub> + compensación')}<p>Certificación energética de la A a la G; edificios de consumo casi nulo.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['Lámpara de 60 W, 5 h','0,3 kWh = 1,08 MJ'],['Hidráulica 20 m³/s y 50 m','8,83 MW'],['Aerogenerador de 80 m a 10 m/s','3,08 MW del viento; 1,23 MW'],['Ciclo combinado','120,29 €/MWh'],['Mejora de 1000 €','4 años'],['3000 W a 20 m, 2,5 mm²','1,89 %']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología e Ingeniería I · G · Tecnología sostenible</div><h1>Tecnología sostenible</h1><p class="pr-sub">Generación eléctrica, mercado y factura, consumo y ahorro, instalaciones de la vivienda y autoconsumo.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.cadena()}<div class="pr-strip"><div><b>Hidráulica</b>P = ρ·g·Q·H·η</div><div><b>Mercado</b>precio marginal</div><div><b>Vivienda</b>Q = U·A·GD·24</div></div></div>
 <div class="pr-foot">Material didáctico original del laboratorio de tecnología sostenible de Tecnología e Ingeniería I (Castilla-La Mancha). Los modelos son simplificados y los precios, las ofertas, los rendimientos y los factores de emisión, orientativos. Catálogo curricular publicado (v0.2.0).</div></div>`};
return {RES,cover,figCaps:{cadena:'Cadena energética.',flujoEj:'Ciclo combinado de 400 MW: electricidad y pérdidas.',eolica:'Curva de potencia de un aerogenerador.',ofertaEj:'Casación de una hora del mercado diario.',etiqueta:'Escala de la etiqueta energética.',cuadro:'Cuadro general de una vivienda.',mesesEj:'Producción fotovoltaica y consumo mensuales.'},
 resIntro:'<h2>Ficha · Tecnología sostenible</h2><p>Bloque G de Tecnología e Ingeniería I, criterios 6.1 y 6.2.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Tecnología sostenible · Tecnología e Ingeniería I · Castilla-La Mancha',mapHead:'Saber básico'};
};
