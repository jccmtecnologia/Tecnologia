/* ===== Impresión · contenido propio del laboratorio de inteligencia artificial en el sector ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
concepto:()=>`<p>La IA actual es específica: aprende patrones de ejemplos. Aprendizaje supervisado, no supervisado y por refuerzo. Si la regla cabe en una línea, no hace falta IA.</p>`,
aprende:()=>`${FIGS('neurona')}${eq('peso nuevo = peso + (correcto − respuesta) · medida')}`,
ciclo:()=>`${FIGS('ciclo')}${eq('precisión = VP/(VP + FP) · sensibilidad = VP/(VP + FN)')}`,
automatizar:()=>`${FIGS('campEj')}${eq('coste = FP · coste₁ + FN · coste₂')}`,
optimizar:()=>`${FIGS('corteEj')}${eq('v · Tⁿ = C')}`,
bigdata:()=>`${FIGS('apEj')}<p>Datos, análisis y decisión: si falta uno, no hay beneficio.</p>`,
rentabilidad:()=>`${eq('resultado = mejora · valor · años − datos − proyecto − mantenimiento')}`,
sectores:()=>`<p>Empresas de 10 o más personas empleadas que usan IA (INE, primer trimestre de 2026): servicios, 38,2 %; industria, 29,1 %; construcción, 22,6 %; total, 33,6 %.</p>`,
mecatronica:()=>`<p>Calidad, mantenimiento, robótica, puesta a punto, diagnóstico y programación. La seguridad de las personas usa equipos certificados.</p>`,
lenguajes:()=>`<p>Python para entrenar, C++ para ejecutar deprisa, SQL para los datos, R para la estadística, JavaScript para la web y texto estructurado en el autómata.</p>`,
generativa:()=>`${eq('probabilidad ∝ (veces)^(1/temperatura)')}<p>Escribe lo probable, no lo comprobado: hay que verificar.</p>`,
futuro:()=>`<p>La adopción crece deprisa. Preguntas clave: ¿qué tarea, con qué datos, comparado con qué y medido por quién?</p>`,
limites:()=>`<p>Sesgo, falta de explicación, dependencia y consumo. Reglamento (UE) 2024/1689, modificado en 2026: riesgo inaceptable, alto, de transparencia y mínimo.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['Pesos 4, 3 y −3,5 con 0,8 y 0,7','1,8: defectuosa'],['38, 12, 2 y 948','98,6 %, 76 % y 95 %'],['C = 240, n = 0,25','16 min a 120 m/min; 5,06 min a 160'],['24 000 € y 22 000 €/año','13,09 meses'],['4, 4 y 3 veces','36,36 %, 36,36 % y 27,27 %']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Digitalización aplicada a los sectores productivos · RA4</div><h1>Inteligencia artificial en el sector</h1><p class="pr-sub">Aprender de ejemplos, automatizar, optimizar, rentabilidad, sectores y lenguajes.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.neurona()}<div class="pr-strip"><div><b>Aprender</b>corregir pesos</div><div><b>Decidir</b>coste de cada error</div><div><b>Comprobar</b>con casos nuevos</div></div></div>
 <div class="pr-foot">Material didáctico original para el módulo 1665, 1.º CFGS Mecatrónica Industrial (Castilla-La Mancha). Empresas y datos ficticios. Catálogo curricular en borrador (v0.1.0).</div></div>`};
return {RES,cover,figCaps:{neurona:'Una neurona artificial.',ciclo:'Ciclo de un modelo.',campEj:'Puntuaciones y umbral.',corteEj:'Coste por pieza según la velocidad.',apEj:'Curva de aprendizaje.'},
 resIntro:'<h2>Ficha · Inteligencia artificial en el sector</h2><p>RA4 del módulo 1665, criterios 4.a a 4.f.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Inteligencia artificial en el sector · Módulo 1665 · Castilla-La Mancha',mapHead:'Criterio'};
};
