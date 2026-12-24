/* ===== Impresión · contenido propio del laboratorio de proyecto ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
fases:()=>`${FIGS('fasesF')}<p>Define qué pasa, cuánto y qué se quiere conseguir. Si una prueba falla, vuelve atrás.</p>`,
estrategias:()=>`${FIGS('mitadF')}<p>Dividir, buscar algo parecido, empezar por el final, hacer un modelo, probar y corregir, partir por la mitad.</p>`,
prioridad:()=>`${FIGS('paretoEj')}${eq('tiempo perdido = veces · minutos cada vez')}<p>(3.º) Primero lo peligroso; después, lo que más pesa.</p>`,
fuentesT:()=>`${FIGS('matrizF')}<p>Quién, cuándo, cómo lo sabe, para qué y si alguien más lo confirma.</p>`,
buscar:()=>`${eq('precisión (%) = útiles que salen / resultados · 100')}<p>Pocas palabras concretas. Comillas para frases exactas; un signo menos para quitar temas.</p>`,
contrastar:()=>`${FIGS('contraEj')}${eq('diferencia (%) = (mayor − menor) / mediana · 100')}<p>(3.º) Cuentan los orígenes distintos, no las copias.</p>`,
enfoques:()=>`${FIGS('enfoF')}`,
desmontar:()=>`${FIGS('linEj')}<p>Sin energía, con fotos y en orden. Se monta al revés.</p>`,
bloques:()=>`${FIGS('dinEj')}${eq('rendimiento total = r₁ · r₂ · r₃')}<p>(3.º) Mejora primero el bloque más flojo.</p>`,
elegirT:()=>`${FIGS('casaEj')}<p>Las condiciones obligan; los deseos desempatan. Empieza por la condición más difícil.</p>`,
planT:()=>`${FIGS('planEj')}<p>Evita choques de orden, de herramienta y de personas.</p>`,
cadenaT:()=>`${FIGS('cadEj')}${eq('ritmo de una estación = minutos por pieza / personas')}<p>(3.º) La más lenta es el cuello de botella.</p>`,
actitudes:()=>`${FIGS('actF')}<p>Perseverar es insistir cambiando algo.</p>`,
versionesT:()=>`${FIGS('paraEj')}<p>Más superficie, más lento; más peso, más rápido. Una sola cosa cada vez.</p>`,
emprenderT:()=>`${FIGS('puestoEj')}${eq('ganancia = unidades · (precio − coste) − gastos fijos')}<p>(3.º) Empieza con pocas unidades y escucha.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['64 tramos, un atasco','6 medidas'],['Fiable, pero de otro tema','no es pertinente'],['20 resultados, 8 útiles','40 %'],['48, 50, 50 (copia) y 52 g','3 orígenes; mediana, 50 g'],['Bloques del 60 y el 90 %','54 %'],['10 min por pieza, una cada 2,5','4 personas'],['30 pulseras a 4 €','55 €']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología y Digitalización · Bloque A</div><h1>Proyecto</h1><p class="pr-sub">Fases, estrategias, investigación, análisis de objetos, diseño, planificación, prototipos y emprendimiento.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.fasesF()}<div class="pr-strip"><div><b>Entender</b>definir e investigar</div><div><b>Hacer</b>idear, planificar y construir</div><div><b>Mejorar</b>probar y contar</div></div></div>
 <div class="pr-foot">Material didáctico original para Tecnología y Digitalización, 1.º y 3.º de ESO (Castilla-La Mancha). Precios, tiempos y encuestas inventados u orientativos.</div></div>`};
return {RES,cover,figCaps:{fasesF:'Siete fases.',mitadF:'Partir por la mitad.',paretoEj:'De mayor a menor.',matrizF:'Qué hacer con cada fuente.',contraEj:'Mismo color, mismo origen.',enfoF:'Seis enfoques.',linEj:'Linterna despiezada.',dinEj:'Energía tras cada bloque.',casaEj:'Una casa que cumple todo.',planEj:'Plan de siete sesiones.',cadEj:'Cadena equilibrada.',actF:'Actitudes.',paraEj:'Dentro de la zona buena.',puestoEj:'Compradores a cada precio.'},
 resIntro:'<h2>Ficha · Proyecto</h2><p>Bloque A de Tecnología y Digitalización, 1.º y 3.º de ESO. Criterios 1.1, 1.2, 2.1 y 2.2.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Proyecto · Tecnología y Digitalización · Castilla-La Mancha',mapHead:'Saber'};
};
