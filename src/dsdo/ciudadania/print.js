/* ===== Impresión · contenido propio del laboratorio de ciudadanía digital ===== */
LAB.print=function(h){
const {eq,tip,warn,ev,tbl2,FIGS}=h;
const RES={
etiqueta:()=>`<p>Libertad de expresión (art. 20) con límites: honor, intimidad y propia imagen (art. 18). Netiqueta: respeto, sin mayúsculas, permiso antes de publicar a otros, no reenviar sin comprobar.</p>`,
bulos:()=>`${FIGS('cascada')}${eq('R = k · p · (1 − v) · ronda i: k · R<sup>i−1</sup> · si R &lt; 1, total ≤ k / (1 − R)')}`,
propiedad:()=>`${FIGS('ccEspectro')}<p>Derechos morales y de explotación; vida + 70 años. BY, NC, ND, SA: la mezcla suma condiciones; ND no se mezcla; SA exige su misma licencia.</p>`,
libre:()=>`<p>Cuatro libertades: usar, estudiar y modificar, distribuir, distribuir modificaciones. Copyleft (GPL), permisivas (MIT, Apache), propietario, freeware.</p>`,
datos:()=>`<p>Servicios gratuitos pagados con datos; consentimiento, cookies y permisos. Obsolescencia programada, residuos y derecho a reparar.</p>`,
ia:()=>`${FIGS('cicloIA')}<p>Supervisado, no supervisado, refuerzo, redes neuronales e IA generativa (revisar siempre). Reglamento europeo por niveles de riesgo.</p>`,
sesgos:()=>`${FIGS('matrizEj')}${eq('precisión = VP / (VP + FP) · exhaustividad = VP / (VP + FN) · FPR = FP / (FP + VN)')}`,
admin:()=>`<p>Sede electrónica, registro electrónico, certificado digital, DNI electrónico, Cl@ve, firma electrónica, código seguro de verificación. Brecha digital.</p>`,
comercio:()=>`${eq('total = base · (1 − descuento) · (1 + IVA) · IVA 21 %, 10 %, 4 %')}<p>Datos de la factura, pagos seguros, 14 días de desistimiento, criptomonedas volátiles.</p>`,
carbono:()=>`${FIGS('huellaEj')}${eq('kg CO₂ = h · 365 · kWh/h · g/kWh / 1000 + fabricación / vida útil')}`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['k = 4, p = 20 %','R = 0,8: se apaga; máximo 20'],['BY-ND + BY','no'],['BY + BY-NC','BY-NC'],['VP 30, FP 10, FN 5','75 % y 85,71 %'],['15 € al 4 %','15,60 €'],['3 h/día de vídeo','13,14 kg CO₂']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Desarrollo Digital · F · Ciudadanía digital</div><h1>Ciudadanía digital</h1><p class="pr-sub">Libertad de expresión y noticias falsas, propiedad intelectual y licencias, software libre, datos y obsolescencia, inteligencia artificial y sesgos, trámites, comercio electrónico y huella de carbono.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.ccEspectro()}<div class="pr-strip"><div><b>Bulos</b>R = k · p</div><div><b>IA</b>VP / (VP + FP)</div><div><b>IVA</b>21 · 10 · 4 %</div></div></div>
 <div class="pr-foot">Material didáctico original del laboratorio de ciudadanía digital de Desarrollo Digital (1.º Bachillerato, Castilla-La Mancha). Catálogo curricular en borrador, pendiente de la conformidad docente. Mensajes, comercios y datos inventados; consumos y emisiones orientativos.</div></div>`};
return {RES,cover,figCaps:{cascada:'Cascada de reenvíos.',ccEspectro:'Licencias de más libre a más restrictiva.',cicloIA:'Aprendizaje automático.',matrizEj:'Matriz de confusión (grupo B).',huellaEj:'Huella de carbono digital (orientativa).'},
 resIntro:'<h2>Ficha · Ciudadanía digital</h2><p>Bloque F de Desarrollo Digital (1.º Bachillerato), criterios 6.1, 6.2 y 6.3.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Ciudadanía digital · Desarrollo Digital · Castilla-La Mancha',mapHead:'Saber básico'};
};
