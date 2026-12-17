/* ===== Impresión · contenido propio del laboratorio de materiales y fabricación ===== */
LAB.print=function(h){
const {eq,tip,warn,ev,tbl2,FIGS}=h;
const RES={
clasificacion:()=>`${FIGS('familias')}<p>Metales férreos y no férreos, polímeros termoplásticos y termoestables, madera, cerámicos y vidrios, y compuestos (matriz + refuerzo).</p>`,
propiedades:()=>`${FIGS('ashby')}${eq('σ = F/A · ε = ΔL/L₀ · σ = E·ε · E/ρ y σ/ρ')}`,
nuevos:()=>`<p>Compuestos avanzados, bioplásticos, materiales inteligentes (memoria de forma, piezoeléctricos), nanomateriales y biomateriales. Nuevo no equivale a sostenible.</p>`,
seleccion:()=>`${eq('Tirante: A = máx(n·F/σ, F·L/(E·δ)) · Ménsula: b = máx(∛(6nFL/σ), ⁴√(4FL³/(Eδ)))')}<p>Función, requisitos, objetivo y restricciones; los pesos de masa, coste y huella deciden el ganador.</p>`,
sostenibilidad:()=>`${FIGS('acvEj')}<p>Materia prima, fabricación, transporte, uso y fin de vida. Contenido reciclado, diseño para el desmontaje y eficiencia en el uso.</p>`,
calidad:()=>`${FIGS('nonioEj')}${eq('Cp = (LSS − LSI)/6s · Cpk = mín(LSS − x̄, x̄ − LSI)/3s · capaz si Cpk ≥ 1,33')}<p>Normas UNE, EN e ISO; ciclo de mejora continua.</p>`,
tecnicas:()=>`${FIGS('eqEj')}<p>Moldeo, deformación, arranque de material, fabricación aditiva y unión. N* = (C<sub>f2</sub> − C<sub>f1</sub>)/(c<sub>u1</sub> − c<sub>u2</sub>).</p>`,
digital:()=>`${FIGS('capasEj')}<p>CAD → CAM → máquina. Prototipado rápido y fabricación bajo demanda. Relleno, altura de capa, perímetros y orientación.</p>`,
seguridad:()=>`<p>Eliminar el riesgo, protección colectiva y, por último, EPI. Riesgos mecánicos, térmicos, químicos, eléctricos, de radiación e incendio. Señales de obligación, prohibición, advertencia, salvamento e incendios.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['240 cm³ de aluminio','0,648 kg; 1,94 €; 5,83 kg CO₂e'],['Tirante de acero, 20 kN, n = 2','145,45 mm²; d = 13,61 mm'],['Cota 20 ± 0,05, x̄ = 20,01, s = 0,01','Cp = 1,67; Cpk = 1,33'],['FDM 3 € frente a inyección 4000 € + 0,40 €','N* = 1538,5'],['Nonio de 20, 23 mm, división 7','23,35 mm']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología e Ingeniería I · B · Materiales y fabricación</div><h1>Materiales y fabricación</h1><p class="pr-sub">Propiedades, selección, ciclo de vida, calidad, fabricación digital y seguridad.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.familias()}<div class="pr-strip"><div><b>Selección</b>A = máx(nF/σ, FL/Eδ)</div><div><b>Calidad</b>Cpk ≥ 1,33</div><div><b>Fabricación</b>N* = ΔC<sub>f</sub>/Δc<sub>u</sub></div></div></div>
 <div class="pr-foot">Material didáctico original del laboratorio de materiales y fabricación de Tecnología e Ingeniería I (Castilla-La Mancha). Las propiedades, precios y huellas son valores orientativos. Catálogo curricular publicado (v0.2.0).</div></div>`};
return {RES,cover,figCaps:{familias:'Familias de materiales técnicos.',ashby:'Mapa E–ρ de los materiales de la tabla.',acvEj:'Huella por fases de una carcasa de aluminio de 2 kg.',nonioEj:'Pie de rey de 20 divisiones: 23,35 mm.',eqEj:'Impresión 3D frente a moldeo por inyección.',capasEj:'Prisma impreso por capas de 0,2 mm.',histEj:'Histograma de una muestra de 30 piezas.'},
 resIntro:'<h2>Ficha · Materiales y fabricación</h2><p>Bloque B de Tecnología e Ingeniería I, criterios 2.1, 2.2 y 2.3.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Materiales y fabricación · Tecnología e Ingeniería I · Castilla-La Mancha',mapHead:'Saber básico'};
};
