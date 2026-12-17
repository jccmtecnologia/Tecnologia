/* ===== Impresión · contenido propio del laboratorio de tecnologías habilitadoras ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
concepto:()=>`<p>Una THD es una capacidad transversal que permite crear productos, servicios y procesos nuevos. Se combina con otras, exige formación y evoluciona deprisa.</p>`,
mapa:()=>`${FIGS('cicloEj')}<p>Captar, transmitir, analizar, actuar y registrar. La ciberseguridad acompaña a todas.</p>`,
conectar:()=>`${FIGS('autoEj')}${eq('I<sub>media</sub> = (I·t + I₀·(T − t))/T · autonomía = carga/I<sub>media</sub>')}`,
analizar:()=>`<p>Big data: qué ha pasado. IA: qué es y qué pasará. Gemelo digital: qué pasaría si. Modelo, sombra y gemelo se distinguen por el intercambio de datos.</p>`,
fabricar:()=>`${FIGS('loteEj')}${FIGS('cronoEj')}${eq('n = utillaje/(c<sub>aditiva</sub> − c<sub>unitario</sub>) · ciclo = máx(manual, cobot) + entrega')}`,
asistir:()=>`${FIGS('bloques')}<p>RA: añade información a lo real. RV: entorno simulado. Cadena de bloques: registro que delata los cambios, no los datos falsos.</p>`,
productos:()=>`<p>Datos de uso, modelo compartido, prototipo impreso, puesta en marcha virtual, asistencia remota. Producto → producto conectado → servicio.</p>`,
sostenible:()=>`${FIGS('potEj')}${eq('P₂ = P₁·(n₂/n₁)³')}`,
mercados:()=>`${FIGS('servEj')}<p>Pago por uso, fabricación bajo demanda, mantenimiento a distancia, datos, formación simulada y certificación de origen.</p>`,
empresa:()=>`<p>OT: menos paradas, más ritmo, menos rechazos. IT: información al momento y menos tareas repetidas. Hay que medir antes y después.</p>`,
informe:()=>`<p>Contexto, objetivo medible, dos a cuatro tecnologías, tabla (características, planta, negocio, límites) y conclusión razonada.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['Nodo de 1920 mAh','5,06 años'],['50 bytes a 5000 bit/s','80 ms'],['Utillaje de 4000 €','306 piezas'],['Célula con cobot','40 s; mejora 37,5 %'],['Separación','1090 mm'],['Ventilador al 60 %','21,6 % de la potencia'],['Servicio de 750 €/mes','24 y 34,67 meses']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Digitalización aplicada a los sectores productivos · RA2</div><h1>Tecnologías habilitadoras digitales</h1><p class="pr-sub">Características, aplicaciones, sostenibilidad, nuevos mercados e informe.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.cicloEj()}<div class="pr-strip"><div><b>Autonomía</b>carga/corriente media</div><div><b>Equilibrio</b>utillaje/diferencia</div><div><b>Ley cúbica</b>P ∝ n³</div></div></div>
 <div class="pr-foot">Material didáctico original para el módulo 1665, 1.º CFGS Mecatrónica Industrial (Castilla-La Mancha). Empresas ficticias y datos orientativos. Catálogo curricular en borrador (v0.1.0).</div></div>`};
return {RES,cover,figCaps:{cicloEj:'Las tecnologías según lo que hacen con el dato.',autoEj:'Autonomía con cada comunicación.',loteEj:'Coste por pieza y lote de equilibrio.',cronoEj:'Persona sola y célula con cobot.',bloques:'Bloques encadenados.',potEj:'Compuerta frente a variador.',servEj:'Venta frente a servicio.'},
 resIntro:'<h2>Ficha · Tecnologías habilitadoras digitales</h2><p>RA2 del módulo 1665, criterios 2.a a 2.g.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Tecnologías habilitadoras · Módulo 1665 · Castilla-La Mancha',mapHead:'Criterio'};
};
