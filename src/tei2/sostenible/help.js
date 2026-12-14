/* ===== Ayuda didáctica · textos del laboratorio de tecnología sostenible ===== */
LAB.help=(function(){
const V={
 hfFam:{n:'Función que se compara',s:'—',u:'—',c:'n',t:'Unidad funcional: los productos de una misma familia cumplen la misma función y se comparan por unidad (un café, un litro, una puesta).'},
 hfA:{n:'Producto A',s:'—',u:'—',c:'n',t:'Producto que puedes modificar con los controles de abajo.'},
 hfB:{n:'Producto B',s:'—',u:'—',c:'n',t:'Producto con el que se compara, con sus valores de ejemplo.'},
 hfFe:{n:'Factor de emisión de la electricidad',s:'—',u:'kg CO₂e/kWh',c:'p',t:'Emisiones por kWh consumido. Depende de cómo se genera: casi 0 con renovables y alrededor de 1 con carbón. Afecta a la fabricación y al uso.'},
 hfMasa:{n:'Masa del producto',s:'m',u:'kg',c:'p',t:'Cantidad de material. Multiplica la huella de los materiales, el transporte y el fin de vida.'},
 hfUsos:{n:'Usos en su vida',s:'—',u:'—',c:'p',t:'Veces que se usa el producto antes de desecharlo. En un reutilizable, más usos reparten su huella fija.'},
 hfKm:{n:'Distancia en camión',s:'—',u:'km',c:'p',t:'Tramo por carretera hasta el punto de venta.'},
 hfEol:{n:'Fin de vida',s:'—',u:'—',c:'n',t:'Vertedero, incineración (emite mucho con plásticos) o reciclaje (evita fabricar material nuevo y descuenta emisiones).'},
 rpPre:{n:'Proyecto',s:'—',u:'—',c:'n',t:'Proyecto del que se prepara el informe ecosocial.'},
 mxPre:{n:'Proyecto',s:'—',u:'—',c:'n',t:'Matriz de impactos de ejemplo. Toca las celdas para cambiarlas.'},
 cnPre:{n:'Impacto',s:'—',u:'—',c:'n',t:'Impacto de ejemplo con sus atributos. Cámbialos para ver cómo varía la importancia.'},
 cnSig:{n:'Signo',s:'±',u:'—',c:'n',t:'Negativo si el impacto es perjudicial, positivo si es beneficioso.'},
 c1m:{n:'Material',s:'—',u:'—',c:'n',t:'Con su factor de emisión orientativo por kilogramo.'},c1k:{n:'Masa',s:'m',u:'kg',c:'p',t:'Cantidad de material.'},
 c2m:{n:'Modo de transporte',s:'—',u:'—',c:'n',t:'Con su factor por tonelada y kilómetro.'},c2t:{n:'Carga',s:'—',u:'kg',c:'p',t:'Masa transportada.'},c2d:{n:'Distancia',s:'d',u:'km',c:'p',t:'Recorrido.'},
 c3p:{n:'Potencia',s:'P',u:'W',c:'p',t:'Potencia del aparato.'},c3h:{n:'Horas al día',s:'—',u:'h',c:'t',t:'Tiempo de funcionamiento diario.'},c3d:{n:'Días',s:'—',u:'—',c:'t',t:'Días de funcionamiento.'},c3f:{n:'Factor de emisión',s:'—',u:'kg CO₂e/kWh',c:'p',t:'Emisiones por kWh de la red.'},
 c4e:{n:'Energía de fabricación',s:'—',u:'kWh',c:'e',t:'Energía incorporada en el panel.'},c4p:{n:'Potencia pico',s:'—',u:'W',c:'p',t:'Potencia del panel en condiciones estándar.'},c4h:{n:'Horas solares pico',s:'—',u:'h/año',c:'t',t:'Horas equivalentes a pleno sol al año: unas 1400-1900 en España.'},c4f:{n:'Factor de la red',s:'—',u:'kg CO₂e/kWh',c:'p',t:'Emisiones que evita cada kWh solar.'},
 c5in:{n:'Intensidad',s:'IN',u:'—',c:'p',t:'1, 2, 4, 8 o 12. Pesa el triple.'},c5ex:{n:'Extensión',s:'EX',u:'—',c:'p',t:'1, 2, 4, 8 (o 12 si es crítica). Pesa el doble.'},c5re:{n:'Resto de atributos',s:'—',u:'—',c:'p',t:'Suma de momento, persistencia, reversibilidad, sinergia, acumulación, efecto, periodicidad y recuperabilidad.'},
 c6f:{n:'Huella fija del reutilizable',s:'—',u:'kg CO₂e',c:'e',t:'Materiales, fabricación, transporte y fin de vida.'},c6u:{n:'Huella por uso del reutilizable',s:'—',u:'g CO₂e',c:'e',t:'Sobre todo, el lavado.'},c6d:{n:'Huella por uso del desechable',s:'—',u:'g CO₂e',c:'e',t:'Toda su huella, porque se usa una vez.'}};
const KPI={};
const THEO={huella:'huella',informe:'eia',matriz:'matriz',calculos:'formulario'};
const H={
huella:{icon:'👣',title:'Simulación 1 · Huella de carbono',intro:`<p>Elige una función (tomar un café, beber agua, vestir una camiseta) y compara dos productos por unidad funcional. Cambia el producto A (masa, usos, transporte, fin de vida) y el factor de la electricidad, y mira qué fase pesa más y a partir de cuántos usos compensa el reutilizable.</p>`,vars:['hfFam','hfA','hfB','hfFe','hfMasa','hfUsos','hfKm','hfEol'],tech:`<div class="eqb">materiales = Σ m·f · fabricación = kWh·f<sub>e</sub> · transporte = (masa + carga)·d·f<sub>t</sub> · uso = usos·(kWh·f<sub>e</sub> + extra) · fin de vida = m·f<sub>fin</sub> · por unidad = total / unidades funcionales</div><p>El reciclaje se cuenta como un crédito del 40 % de la huella del material.</p>`},
informe:{icon:'📝',title:'Simulación 2 · Informe ecosocial',intro:`<p><b>¿EIA o EAE?</b> Clasifica cada caso: los proyectos concretos llevan evaluación de impacto ambiental y los planes y programas, evaluación ambiental estratégica.</p><p><b>Informe guiado:</b> elige un proyecto y marca alternativas, impactos, medidas, ODS y seguimiento. El informe se escribe solo y la lista de comprobación te dice qué le falta.</p>`,vars:['rpPre'],tech:''},
matriz:{icon:'🧮',title:'Simulación 3 · Matriz de impactos',intro:`<p><b>Matriz:</b> toca una celda para cambiar su magnitud (−10 a +10) e importancia (1 a 10). Mira los totales por acción y por factor.</p><p><b>Valorar un impacto:</b> elige el valor de cada atributo y mira la importancia y su categoría.</p>`,vars:['mxPre','cnPre','cnSig'],tech:`<div class="eqb">celda = M·I · totales por filas y columnas · Conesa: I = ±(3IN + 2EX + MO + PE + RV + SI + AC + EF + PR + MC), entre 13 y 100</div>`},
calculos:{icon:'🔢',title:'Calculadora',intro:`<p>Huella de materiales, transporte y electricidad, amortización de un panel solar, importancia de un impacto y usos para compensar un reutilizable.</p>`,vars:['c1m','c1k','c2m','c2t','c2d','c3p','c3h','c3d','c3f','c4e','c4p','c4h','c4f','c5in','c5ex','c5re','c6f','c6u','c6d'],tech:''},
teoria:{icon:'📖',title:'Recorrido teórico · Tecnología sostenible',intro:`<p>Teoría ordenada según los saberes del bloque G y lo que pide la PAU de la UCLM, con cuestiones resueltas, banco de problemas y resumen.</p>`,vars:[],tech:''},
retos:{icon:'🏆',title:'Retos y test',intro:`<p>Tests de al menos 10 preguntas y retos con datos aleatorios por simulación. El <b>Simulacro PAU</b> plantea cuestiones del bloque G con el formato del examen.</p>`,vars:[],tech:''}};
return {V,KPI,THEO,H};
})();
