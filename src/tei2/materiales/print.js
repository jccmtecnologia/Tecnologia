/* ===== Impresión · contenido propio del laboratorio de materiales y ensayos ===== */
LAB.print=function(h){
const {eq,tip,warn,ev,tbl2,FIGS}=h;
const RES={
idoneidad:()=>`${tbl2(['Exigencia','Propiedad','Ensayo'],[['No quedar deformado','Límite elástico σₑ','Tracción'],['No romper','Resistencia σᵣ','Tracción'],['Rigidez','Módulo E','Tracción'],['Desgaste','Dureza','Brinell, Vickers, Rockwell'],['Golpes, frío','Resiliencia','Charpy']])}<p>Compara siempre el resultado con el dato exigido y concluye con una frase.</p>`,
redes:()=>`${FIGS('celdas')}${tbl2(['','BCC','FCC'],[['Átomos por celda','2','4'],['Parámetro de red','a = 4R/√3','a = 2√2·R'],['Coordinación','8','12'],['FE','0,68','0,74'],['Ejemplos','Fe-α, Cr, W, Mo','Fe-γ, Al, Cu, Ni, Au']])}`,
calcredes:()=>`${eq('FE = n·(4/3)πR³/a³ · ρ = n·M/(N<sub>A</sub>·a³) · 1 nm = 10⁻⁷ cm')}<p>Fe-α: a = 0,2864 nm, ρ = 7,90 g/cm³. Cu: a = 0,3620 nm, ρ = 8,90 g/cm³.</p>`,
propiedades:()=>`${tbl2(['Propiedad','Definición'],[['Elasticidad','Recuperar la forma al quitar la carga'],['Plasticidad','Quedar deformado sin romper (ductilidad: hilos; maleabilidad: láminas)'],['Cohesión','Resistencia de los átomos a separarse'],['Dureza','Resistencia a ser rayado o penetrado'],['Tenacidad','Absorber energía antes de romper'],['Fragilidad','Romper sin deformarse'],['Fatiga','Rotura por cargas repetidas'],['Resiliencia','Energía absorbida en un golpe por unidad de sección']])}`,
esfuerzos:()=>`${eq('σ = F/S₀ (MPa = N/mm²) · ε = ΔL/L₀ (sin unidades) · σ = E·ε')}<p>Acero E ≈ 210 GPa = 210 000 MPa; aluminio ≈ 70 GPa. Esfuerzos: tracción, compresión, flexión, torsión, cortadura.</p>`,
traccion:()=>`${FIGS('probeta')}<p>Se estira la probeta normalizada hasta romperla registrando F y ΔL; se dibuja σ–ε. Probeta proporcional: L₀ = 5,65·√S₀.</p>`,
diagrama:()=>`${FIGS('curva')}${eq('σₑ = Fₑ/S₀ · σᵣ = F<sub>máx</sub>/S₀ · A = (L<sub>u</sub> − L₀)/L₀·100 · Z = (S₀ − S<sub>u</sub>)/S₀·100')}<p>σ ≤ σₑ: no hay deformación permanente; σ &gt; σₑ: sí la hay.</p>`,
brinell:()=>`${FIGS('brinell')}${eq('HB = 2P/[π·D·(D − √(D² − d²))] · P = K·D² · 0,25D ≤ d ≤ 0,6D<br>Ejemplo: 229 HB 10 3000 15 (dureza · bola en mm · carga en kp · tiempo en s)')}<p>K = 30 aceros; 10 cobre y aluminio; 5, 2,5 y 1 para metales blandos.</p>`,
vickers:()=>`${eq('HV = 1,8544·P/d², d = (d₁ + d₂)/2 · HRC = 100 − e/0,002 · HRB = 130 − e/0,002')}<p>HRC: cono de diamante 120°, 10 + 140 kp. HRB: bola de 1/16", 10 + 90 kp.</p>`,
charpy:()=>`${FIGS('charpy')}${eq('E = m·g·L·(cos β − cos α) · ρ = E/S · S = 80 mm² (V) o 50 mm² (U)')}<p>Los aceros BCC se vuelven frágiles por debajo de su temperatura de transición; los FCC no.</p>`,
termicos:()=>`${tbl2(['Tratamiento','Enfriamiento','Efecto'],[['Temple','Muy rápido','Dureza ↑, tenacidad ↓'],['Revenido','Tras el temple, por debajo de la austenización','Tensiones ↓, tenacidad ↑'],['Recocido','Muy lento (horno)','Blando y dúctil'],['Normalizado','Al aire','Grano fino y uniforme']])}`,
termoquimicos:()=>`${tbl2(['Tratamiento','Qué se hace'],[['Cementación','C a ≈ 900 °C + temple'],['Nitruración','N a ≈ 500 °C, sin temple'],['Carbonitruración','C + N a ≈ 850 °C + temple'],['Metalización','Proyectar metal fundido'],['Cromado','Cromo por electrolisis']])}<p>Capa ∝ √t.</p>`,
metodo:()=>`<ol><li>Datos con unidades → fórmula → sustitución → resultado con unidad.</li><li>Compara con el dato exigido y concluye.</li></ol><p>Modelo UCLM: σ = 22 000/113,10 = 194,5 MPa &lt; 250 MPa ⇒ no hay deformación permanente; ε = 0,085.</p>`,
problemas:()=>`${tbl2(['Problema','Resultado'],[['1 · Tracción y Hooke','E ≈ 208 GPa; σₑ = 275 MPa; σᵣ = 420 MPa'],['2 · Ductilidad','A = 22 %; Z = 64 %'],['3 · Brinell','229 HB 10 3000 15'],['4 · Vickers y Rockwell','330,9 HV; 60 HRC'],['5 · Charpy','282,9 J; 353,6 J/cm²']])}`,
banco:()=>`<p>Tres problemas por laboratorio, con apartados puntuados (2,5 p). Resultados para comprobar; el desarrollo completo está en la versión extendida.</p>${bancoRes()}`
};
const cover=function(mode){
 const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología e Ingeniería II · B · Materiales y ensayos</div><h1>Materiales y ensayos</h1><p class="pr-sub">Estructura cristalina, propiedades, ensayos de tracción, dureza y resiliencia, y tratamientos, adaptado a la PAU de Castilla-La Mancha.</p><span class="pr-mode">${ext?'Versión extendida · apuntes completos':'Versión resumida · hoja de repaso'}</span></div>
 <div>${FIG.curva()}
 <div class="pr-strip"><div><b>Tracción</b>σ = F/S₀<br>ε = ΔL/L₀<br>σ = E·ε</div><div><b>Dureza</b>HB = 2P/[πD(D − √(D² − d²))]<br>HV = 1,8544·P/d²<br>HRC = 100 − e/0,002</div><div><b>Charpy</b>E = mgL(cos β − cos α)<br>ρ = E/S<br>V: 80 mm² · U: 50 mm²</div></div></div>
 <div class="pr-foot">${ext?'Antes de entregar: ¿cada resultado lleva su unidad? ¿has pasado los GPa a MPa y los N a kp cuando toca? ¿has comparado con el dato del enunciado?<br>':''}Material didáctico original del Laboratorio de Materiales y Ensayos. Los criterios de la PAU proceden del documento informativo y del modelo de examen de la UCLM (cursos 2025-26 y 2026-27): compruébalos con la convocatoria vigente.</div></div>`;
};
return {RES,cover,
 figCaps:{celdas:'Celdas BCC y FCC.',curva:'Diagrama σ–ε de un acero.',probeta:'Probeta de tracción.',brinell:'Ensayo Brinell.',charpy:'Péndulo de Charpy.'},
 resIntro:'<h2>Ficha de la PAU · Materiales y ensayos</h2><p>Bloque B, peso 14/100. Ejercicio 4 competencial y obligatorio. Criterio 2.1. Los errores de unidades penalizan: 1 error, nada; 2–3, −0,25; 4–5, −0,5; 6 o más, −0,75.</p>',
 resSkip:['inicio','formulario'], formulario:'formulario', formularioTitle:'Formulario',
 end:'Laboratorio de Materiales y Ensayos · Tecnología e Ingeniería II · Castilla-La Mancha',
 mapHead:'Saber básico'};
};
