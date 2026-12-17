/* ===== Impresión · contenido propio del laboratorio de digitalización e IT/OT ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
concepto:()=>`${FIGS('niveles')}<p>Digitización: cambia el soporte. Digitalización: cambia el proceso con los datos. Transformación digital: cambian la organización y el modelo de negocio.</p>`,
organizacion:()=>`${FIGS('retornoEj')}${eq('ahorro neto = horas liberadas · coste − cuota · recuperación = inversión/ahorro neto')}`,
itot:()=>`${FIGS('itot')}<p>IT: información, confidencialidad, vida corta, actualizaciones frecuentes. OT: proceso físico, seguridad de las personas y disponibilidad, vida larga, paradas programadas.</p>`,
disponibilidad:()=>eq('A = MTBF/(MTBF + MTTR) · serie: A₁·A₂·A₃ · duplicado: 1 − (1 − A)²'),
departamentos:()=>`<p>IT: dirección, administración, recursos humanos, comercial y compras. Mixtos: ingeniería, logística, calidad y mantenimiento. OT: producción.</p>`,
tecnologias:()=>`${FIGS('requisitos')}<p>Planta: sensores IIoT, SCADA, MES, GMAO, gemelo digital. Negocio: ERP, CRM, BI. Primero el problema, después los requisitos y el valor.</p>`,
conexion:()=>`${eq('caudal = variables · bytes · 8/periodo · retraso máximo = suma de periodos')}<p>Milisegundos: autómata. Segundos: SCADA. Horas: MES. Días: ERP.</p>`,
segmentacion:()=>`${FIGS('dmzEj')}<p>Red plana, cortafuegos y zona intermedia (DMZ): de más a menos riesgo para la planta.</p>`,
extremo:()=>`${FIGS('cadenaEj')}${eq('eficiencia = útil/plazo · en curso = demanda · plazo · P(error) = 1 − (1 − p)<sup>n</sup>')}`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['300 partes al mes','libera 51 h'],['Inversión de 9000 €','8,72 meses'],['Servidor 5000/24 h','99,5223 %; duplicado, 99,9977 %'],['12 máquinas · 20 variables','1,536 Mbit/s cada 10 ms'],['3 saltos al 50 %','12,5 %'],['96 h de plazo, 22 h útiles','22,92 %; 120 pedidos en curso']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Digitalización aplicada a los sectores productivos · RA1</div><h1>Digitalización y entornos IT/OT</h1><p class="pr-sub">Concepto, organización, entornos, tecnologías, conexión y empresa de extremo a extremo.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.itot()}<div class="pr-strip"><div><b>Digitalizar</b>cambiar el proceso</div><div><b>Disponibilidad</b>MTBF/(MTBF + MTTR)</div><div><b>En curso</b>demanda · plazo</div></div></div>
 <div class="pr-foot">Material didáctico original para el módulo 1665, 1.º CFGS Mecatrónica Industrial (Castilla-La Mancha). Empresas ficticias y datos orientativos. Catálogo curricular en borrador (v0.1.0).</div></div>`};
return {RES,cover,figCaps:{niveles:'Tres niveles de cambio digital.',retornoEj:'Ahorro neto acumulado del taller de ejemplo.',itot:'Entornos IT y OT.',requisitos:'Requisitos entre tecnologías.',dmzEj:'Red con zona intermedia.',cadenaEj:'Cadena con tres etapas seguidas digitalizadas.'},
 resIntro:'<h2>Ficha · Digitalización y entornos IT/OT</h2><p>RA1 del módulo 1665, criterios 1.a a 1.g.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Digitalización e IT/OT · Módulo 1665 · Castilla-La Mancha',mapHead:'Criterio'};
};
