/* ===== Impresión · contenido propio del laboratorio de sistemas en la nube ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
concepto:()=>`<p>Recursos informáticos por la red con cinco características (NIST SP 800-145): autoservicio a demanda, acceso por la red, recursos compartidos, elasticidad rápida y servicio medido.</p>`,
servicios:()=>`${FIGS('capasEj')}<p>IaaS: máquinas. PaaS: entorno. SaaS: aplicación. Datos, usuarios y permisos son siempre del cliente.</p>`,
despliegue:()=>`<p>Pública, privada, comunitaria e híbrida. Multinube: varios proveedores. En la industria es frecuente la híbrida.</p>`,
funciones:()=>`<p>Procesar datos, intercambiar información, ejecutar aplicaciones, almacenar, conectar dispositivos y probar. Publicar y suscribirse mediante un intermediario.</p>`,
elasticidad:()=>`${FIGS('demandaEj')}${eq('coste = unidades · horas · 30 · precio · uso medio = consumo/(24 · servidores)')}`,
edge:()=>`${FIGS('nivelesEj')}${eq('respuesta = latencia + datos · 8/velocidad + cálculo')}<p>La nube entrena; el borde ejecuta.</p>`,
niebla:()=>`${FIGS('zonas')}<p>Mist: en el sensor. Edge: junto a la máquina. Fog: en la planta. Nube: toda la empresa.</p>`,
decidir:()=>`${FIGS('filtroEj')}${eq('cola = caudal · tiempo · aguante = memoria/caudal')}<p>Almacenar y reenviar, con la hora de cada lectura.</p>`,
conectados:()=>`${FIGS('redEj')}${eq('directas = m · k · con intermediario = m + k')}`,
riesgos:()=>`<p>Sin internet, dependencia, gasto, latencia, datos en manos de otro y errores de configuración.</p>${eq('A = [1 − (1 − A₁)(1 − A₂)] · A<sub>proveedor</sub>')}`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['4 unidades, 8 h/día','115,2 € al mes'],['25 GB a 50 Mbit/s','66,67 min'],['1500 km de fibra','15 ms'],['Imagen de 200 kB','121 ms en la nube; 46 ms en la planta'],['4800 B/s','12,44 GB al mes'],['Líneas del 99 % y 97 %','99,97 %']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Digitalización aplicada a los sectores productivos · RA3</div><h1>Sistemas en la nube</h1><p class="pr-sub">Niveles, funciones, edge, fog, mist y sistemas conectados.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.zonas()}<div class="pr-strip"><div><b>Respuesta</b>latencia + envío + cálculo</div><div><b>Conexiones</b>m + k</div><div><b>Siempre tuyos</b>datos y permisos</div></div></div>
 <div class="pr-foot">Material didáctico original para el módulo 1665, 1.º CFGS Mecatrónica Industrial (Castilla-La Mancha). Empresas ficticias y datos orientativos. Catálogo curricular en borrador (v0.1.0).</div></div>`};
return {RES,cover,figCaps:{capasEj:'Reparto de capas en cada modelo.',demandaEj:'Demanda de un día y servidores propios.',nivelesEj:'Tiempo de respuesta en cada nivel.',zonas:'Nube, fog, edge y mist.',filtroEj:'Filtrado en el borde.',redEj:'Conexiones con intermediario.'},
 resIntro:'<h2>Ficha · Sistemas en la nube</h2><p>RA3 del módulo 1665, criterios 3.a a 3.e.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Sistemas en la nube · Módulo 1665 · Castilla-La Mancha',mapHead:'Criterio'};
};
