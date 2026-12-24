/* ===== Impresión · contenido propio del laboratorio de entorno digital personal ===== */
LAB.print=function(h){
const {eq,tbl2,FIGS}=h;
const RES={
equipo:()=>`${FIGS('partesF')}<p>RAM: lo que usas ahora. Disco: lo que guardas. El sistema operativo maneja el hardware; las aplicaciones hacen tareas.</p>`,
averias:()=>`${FIGS('pasosF')}<p>Una prueba cada vez, de la más rápida a la más lenta. Batería hinchada: no la uses y avisa.</p>`,
memoria:()=>`${eq('ocupación (%) = pedida / instalada · 100')}<p>(3.º) Lo que no cabe va al disco y todo se vuelve lento.</p>`,
inalambrico:()=>`${FIGS('alcanceF')}<p>Wifi no es internet: une tu equipo con el router.</p>`,
cobertura:()=>`${FIGS('wifEj')}<p>Router en el centro y en alto. 2,4 GHz llega más lejos; 5 GHz va más deprisa. Buena señal, desde −70 dBm.</p>`,
paquetesT:()=>`${FIGS('paqEj')}${eq('paquetes = tamaño / datos por paquete, hacia arriba')}<p>(3.º) Se numeran, se repiten los perdidos y se ordenan.</p>`,
plataformas:()=>`${FIGS('permEj')}<p>Solo los permisos necesarios. Lo urgente, al momento; el resto, en un resumen. Actualiza siempre.</p>`,
instalar:()=>`${FIGS('licF')}${eq('suscripción = precio al mes · equipos · meses')}`,
organizar:()=>`${FIGS('arbolF')}<p>Nombre: qué es + versión o fecha al revés.</p>`,
copiasT:()=>`${FIGS('lugEj')}<p>3 ejemplares, 2 soportes, 1 fuera de casa. Sincronizar no es copiar.</p>`,
tipos:()=>`${FIGS('incEj')}<p>(3.º) Diferencial: completa y última. Incremental: completa y todas.</p>`,
amenazas:()=>`${FIGS('urlF')}<p>Claves largas, distintas y con segundo paso. El correo es la cuenta que más hay que proteger.</p>`,
bienestar:()=>`${FIGS('redF')}<p>Cuéntalo, no contestes ni pagues, guarda pruebas, bloquea y denuncia. ANAR 116 111 y 900 20 20 10 · 017 · 112.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['6 GB + 128 GB','RAM y almacenamiento'],['64,5 kB en trozos de 1000 bytes','65 paquetes'],['8,5 GB en 8 GB','106,25 %, no cabe'],['80 GB y 5 GB al día, 4 días','incremental 100 GB; diferencial 130 GB'],['Misma clave en correo y juego','primero, el correo']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Tecnología y Digitalización · Bloque D</div><h1>Entorno digital personal</h1><p class="pr-sub">Equipos, averías, redes, permisos, licencias, archivos, copias de seguridad, claves y bienestar digital.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.lugEj()}<div class="pr-strip"><div><b>Que funcione</b>equipos y redes</div><div><b>Que no se pierda</b>carpetas y copias</div><div><b>Que nadie sufra</b>116 111 · 017 · 112</div></div></div>
 <div class="pr-foot">Material didáctico original para Tecnología y Digitalización, 1.º y 3.º de ESO (Castilla-La Mancha). Personas, cuentas y programas inventados.</div></div>`};
return {RES,cover,figCaps:{partesF:'Las piezas y su función.',pasosF:'Método para una avería.',alcanceF:'Alcances aproximados.',wifEj:'Router en la cocina, 2,4 GHz.',paqEj:'Un archivo en paquetes.',permEj:'Permisos de un mapa.',licF:'Tipos de licencia.',arbolF:'Un proyecto ordenado.',lugEj:'Regla 3-2-1.',incEj:'Copias incrementales.',urlF:'Dirección auténtica y falsa.',redF:'A quién acudir.'},
 resIntro:'<h2>Ficha · Entorno digital personal</h2><p>Bloque D de Tecnología y Digitalización, 1.º y 3.º de ESO. Criterios 1.3, 6.1, 6.2 y 6.3.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Entorno digital personal · Tecnología y Digitalización · Castilla-La Mancha',mapHead:'Saber'};
};
