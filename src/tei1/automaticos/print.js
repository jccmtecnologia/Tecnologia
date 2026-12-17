/* ===== Impresión · contenido propio del laboratorio de sistemas automáticos ===== */
LAB.print=function(h){
const {eq,tip,warn,ev,tbl2,FIGS}=h;
const RES={
control:()=>`${FIGS('lazos')}<p>Consigna, controlador, actuador, proceso, sensor y perturbación. Lazo abierto: no corrige perturbaciones. Lazo cerrado: e = ref − medida.</p>`,
modelizacion:()=>`${FIGS('primerEj')}${eq('T(t) = T₀ + ΔT·(1 − e<sup>−t/τ</sup>) · 63,2 % en τ · 95 % en 3τ')}`,
regulacion:()=>`${FIGS('onoffEj')}${eq('Todo o nada: ref ± h/2 · P: u = K<sub>p</sub>·e, e<sub>perm</sub> = (ref − Tₑ)/(1 + G·k) · PI: error permanente nulo')}`,
automatizacion:()=>`<p>Sensores todo o nada y analógicos, actuadores y controladores (PLC, microcontroladores). Combinacional: S = (P + V)·C, M = A·B·R̅, L = (X ⊕ Y)·G. Secuencial: necesita memoria.</p>`,
programacion:()=>`${FIGS('grafcet')}${eq('t<sub>llenado</sub> = ΔV/(Q<sub>b</sub> − Q<sub>c</sub>) · t<sub>vaciado</sub> = ΔV/Q<sub>c</sub>')}<p>Etapas, acciones y transiciones; lenguajes IEC 61131-3.</p>`,
scada:()=>`${FIGS('piramide')}${eq('OEE = D · R · C')}<p>Adquisición, telemetría, tendencias, alarmas con banda muerta, históricos y ciberseguridad.</p>`,
emergentes:()=>`${eq('b = Σ(x − x̄)(y − ȳ)/Σ(x − x̄)² · a = ȳ − b·x̄ · exactitud, precisión, sensibilidad')}<p>IoT, big data, IA, nube y gemelo digital. Mantenimiento predictivo. Sobreajuste y protección de datos.</p>`,
robotica:()=>`${FIGS('brazoEj')}${eq('x = L₁cos θ₁ + L₂cos(θ₁+θ₂) · y = L₁sen θ₁ + L₂sen(θ₁+θ₂)')}`,
movimientos:()=>`${FIGS('difEj')}${eq('resolución = α/(micropasos·i) · v = (v<sub>D</sub> + v<sub>I</sub>)/2 · ω = (v<sub>D</sub> − v<sub>I</sub>)/b')}`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['Primer orden, τ = 20 min','16,95 °C a los 20 min; 20,45 °C a los 60'],['Control P, K<sub>p</sub> = 50 %/°C','error de 1 °C'],['Depósito de 2 m²','25 + 50 min; 0,8 arranques/h'],['Turno de 480 min','OEE = 71,46 %'],['Brazo 20 y 15 cm, 30° y 45°','(21,2; 24,49) cm'],['Motor 1,8°, ×8, i = 3','1600 pasos en 2 s']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología e Ingeniería I · F · Sistemas automáticos</div><h1>Sistemas automáticos</h1><p class="pr-sub">Control y modelización, automatización programada, supervisión, tecnologías emergentes y robótica.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.lazos()}<div class="pr-strip"><div><b>Primer orden</b>63 % en τ</div><div><b>Supervisión</b>OEE = D·R·C</div><div><b>Robótica</b>x = L₁cos θ₁ + L₂cos(θ₁+θ₂)</div></div></div>
 <div class="pr-foot">Material didáctico original del laboratorio de sistemas automáticos de Tecnología e Ingeniería I (Castilla-La Mancha). Los modelos son simplificados y los datos, orientativos. Catálogo curricular publicado (v0.2.0).</div></div>`};
return {RES,cover,figCaps:{lazos:'Lazo abierto y lazo cerrado.',primerEj:'Respuesta de primer orden con τ = 20 min.',onoffEj:'Control todo o nada con histéresis de 1 °C.',grafcet:'GRAFCET del depósito automático.',piramide:'Pirámide de la automatización.',brazoEj:'Brazo 2R y su espacio de trabajo.',difEj:'Trayectoria de un robot diferencial.'},
 resIntro:'<h2>Ficha · Sistemas automáticos</h2><p>Bloque F de Tecnología e Ingeniería I, criterios 5.1 y 5.2.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Sistemas automáticos · Tecnología e Ingeniería I · Castilla-La Mancha',mapHead:'Saber básico'};
};
