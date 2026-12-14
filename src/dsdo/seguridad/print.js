/* ===== Impresión · contenido propio del laboratorio de seguridad digital ===== */
LAB.print=function(h){
const {eq,tip,warn,ev,tbl2,FIGS}=h;
const RES={
amenazas:()=>`<p>Virus, gusanos, troyanos, ransomware, spyware y keyloggers, adware, botnets y cryptojacking. Entran por adjuntos, enlaces, descargas no oficiales, USB y fallos sin corregir.</p>`,
defensa:()=>`${FIGS('defensa')}<p>Preventivas: actualizar, antivirus, cortafuegos, permisos, bloqueo. Correctivas: aislar, analizar, restaurar, cambiar contraseñas. Copias 3-2-1.</p>`,
contrasenas:()=>`${FIGS('entropia')}${eq('bits = L · log₂ N · t = 2<sup>bits</sup> / 2 / v')}${FIGS('dosPasos')}`,
cifrado:()=>`${FIGS('simetrico')}${FIGS('asimetrico')}${eq('César: C = (P + k) mod 27')}<p>SHA-256: resumen de 256 bits, de un solo sentido, con efecto avalancha.</p>`,
fraudes:()=>`<p>Phishing, smishing, vishing, suplantación de conocidos, falsas tiendas. Señales: urgencia, premios, datos o pagos, dominio falso (las dos últimas partes del nombre).</p>`,
privacidad:()=>`<p>Perfil privado, sin ubicación, revisar etiquetas, apps y permisos. Consentimiento propio desde los 14 años en España. Derechos de acceso, rectificación y supresión.</p>`,
huella:()=>`<p>Identidad digital, huella duradera, reputación. Piensa antes de publicar y búscate de vez en cuando.</p>`,
bienestar:()=>`${eq('interrupciones por hora = notificaciones / horas despierto')}<p>Silenciar, móvil fuera del dormitorio, pausas, tiempo sin pantallas.</p>`,
violencia:()=>`<p>Ciberacoso, sextorsión, grooming, suplantación, difusión sin permiso. No responder ni reenviar, guardar pruebas, bloquear, denunciar y contarlo. 017 · 112.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['8 minúsculas','37,6 bits'],['40 bits a 10¹⁰/s','55 s'],['PIN de 4 cifras','10 000; 0,03 % en 3 intentos'],['HOLA, k = 5','MTPF'],['… .example@192.0.2.44','va a una IP'],['120 avisos en 16 h','7,5 por hora']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Desarrollo Digital · E · Seguridad digital</div><h1>Seguridad digital</h1><p class="pr-sub">Malware y defensa de los dispositivos, contraseñas y cifrado, fraudes, privacidad y huella digital, bienestar y violencia en la red.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.defensa()}<div class="pr-strip"><div><b>Entropía</b>L · log₂ N</div><div><b>Hash</b>256 bits</div><div><b>Ayuda</b>017 · 112</div></div></div>
 <div class="pr-foot">Material didáctico original del laboratorio de seguridad digital de Desarrollo Digital (1.º Bachillerato, Castilla-La Mancha). Catálogo curricular en borrador, pendiente de la conformidad docente. Mensajes, marcas y dominios inventados; velocidades de ataque orientativas.</div></div>`};
return {RES,cover,figCaps:{defensa:'Capas de defensa.',entropia:'Entropía según la longitud.',dosPasos:'Factores de autenticación.',simetrico:'Cifrado simétrico.',asimetrico:'Cifrado asimétrico.'},
 resIntro:'<h2>Ficha · Seguridad digital</h2><p>Bloque E de Desarrollo Digital (1.º Bachillerato), criterios 5.1, 5.2 y 5.3.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Seguridad digital · Desarrollo Digital · Castilla-La Mancha',mapHead:'Saber básico'};
};
