/* ===== Impresión · contenido propio del laboratorio de mecanismos ===== */
LAB.print=function(h){
const {eq,tip,warn,ev,tbl2,FIGS}=h;
const RES={
transmision:()=>`${FIGS('relacion')}${eq('i = n₂/n₁ · P = M·ω · M₂ = η·M₁/i')}`,
poleas:()=>`<p>i = D₁/D₂; mismo sentido de giro; v de la correa = π·D·n/60. L ≈ 2C + π(D₁+D₂)/2 + (D₂−D₁)²/4C.</p>`,
engranajes:()=>`<p>d = m·z · a = m(z₁+z₂)/2 · i = z₁/z₂ · sentidos contrarios. Deben tener el mismo módulo.</p>`,
trenes:()=>`${FIGS('trenEj')}<p>i total = producto de las relaciones de cada pareja; con un número par de engranes el sentido no cambia.</p>`,
sinfin:()=>`<p>i = z₁/Z; ejes a 90º; gran reducción en una etapa; irreversible si el rendimiento es bajo.</p>`,
lineal:()=>`<p>Piñón-cremallera: avance = π·m·z. Tornillo-tuerca: avance = paso·entradas. v = avance·n/60.</p>`,
biela:()=>`${FIGS('biela0')}${eq('x = r·cos θ + √(L² − r²·sen² θ) · carrera = 2r')}`,
soportes:()=>`${FIGS('unionEj')}${eq('A = π·d²/4 · τ = F/(n·A) · coeficiente = τadm/τ')}<p>Uniones desmontables: tornillo, pasador, chaveta. Permanentes: soldadura, remache, adhesivo. Los ejes se apoyan en cojinetes o rodamientos.</p>`,
diseno:()=>`<p>i = n₂/n₁; R = máx(i, 1/i): una pareja si R ≤ 5, dos etapas si R ≤ 36, sin fin si R ≤ 100. Ensayo: i medida = n₂/n₁ y η = M₂·n₂/(M₁·n₁). Elevador: n = 60·v/(2π·r), M = m·g·r, P = m·g·v.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['Poleas de 50 y 150 mm a 1440 rpm','i = 0,333; n₂ = 480 rpm'],['Engranaje de 18/54 con m = 2 mm','a = 72 mm; i = 0,333'],['Sin fin de 2 entradas y corona de 50','i = 0,04; 1500 rpm → 60 rpm'],['Piñón m = 2,5, z = 16 a 90 rpm','v = 188,5 mm/s']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología e Ingeniería I · C · Mecanismos</div><h1>Mecanismos de transmisión y transformación del movimiento</h1><p class="pr-sub">Poleas, engranajes, tornillo sin fin, piñón-cremallera, tornillo-tuerca y biela-manivela.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.relacion()}<div class="pr-strip"><div><b>Poleas</b>i = D₁/D₂</div><div><b>Engranajes</b>i = z₁/z₂</div><div><b>Sin fin</b>i = z₁/Z</div></div></div>
 <div class="pr-foot">Material didáctico original del laboratorio de mecanismos de Tecnología e Ingeniería I (Castilla-La Mancha). Catálogo curricular publicado (v0.2.0), pendiente del cotejo docente del texto literal de las competencias.</div></div>`};
return {RES,cover,figCaps:{relacion:'Esquema general de una transmisión.',trenEj:'Tren compuesto 20/60 y 15/45.',biela0:'Biela-manivela con la manivela a 50º.',unionEj:'Unión a cortadura doble.'},
 resIntro:'<h2>Ficha · Mecanismos</h2><p>Bloque C de Tecnología e Ingeniería I, criterio 4.1.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Mecanismos · Tecnología e Ingeniería I · Castilla-La Mancha',mapHead:'Saber básico'};
};
