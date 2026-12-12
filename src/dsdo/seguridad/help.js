/* ===== Ayuda didáctica · textos del laboratorio de seguridad digital ===== */
LAB.help=(function(){
const V={
 pwIn:{n:'Contraseña de prueba',s:'—',u:'—',c:'e',t:'Escribe una contraseña inventada. No se guarda ni sale del dispositivo, pero no uses la tuya.'},
 pwAt:{n:'Tipo de ataque',s:'v',u:'intentos/s',c:'t',t:'En línea el servicio limita los intentos; si roban la base de datos con los resúmenes (hash), se prueban sin límite en un ordenador.'},
 pwEj:{n:'Ejemplos',s:'—',u:'—',c:'n',t:'Contraseñas de ejemplo para comparar: comunes, con patrones, con símbolos y frases largas.'},
 csTx:{n:'Mensaje',s:'P',u:'—',c:'e',t:'Texto que se cifra. Solo se transforman las 27 letras del alfabeto español; el resto se deja igual.'},
 csK:{n:'Clave',s:'k',u:'—',c:'p',t:'Número de posiciones que se desplaza cada letra.'},
 hsA:{n:'Texto A',s:'—',u:'—',c:'e',t:'Texto del que se calcula el resumen SHA-256.'},
 hsB:{n:'Texto B',s:'—',u:'—',c:'e',t:'Cámbiale un solo carácter respecto al A para ver el efecto avalancha.'},
 urIn:{n:'Enlace',s:'—',u:'—',c:'e',t:'Dirección completa que quieres analizar antes de abrirla. Los ejemplos usan dominios inventados (.example).'},
 urEj:{n:'Ejemplos',s:'—',u:'—',c:'n',t:'Enlaces con distintas señales de alerta.'},
 btH:{n:'Horas de pantalla',s:'h',u:'h/día',c:'t',t:'Tiempo de pantalla de ocio al día (sin contar el estudio).'},
 btN:{n:'Notificaciones',s:'n',u:'al día',c:'p',t:'Avisos que recibe el móvil al día. El propio móvil lo indica en sus ajustes de bienestar digital.'},
 btD:{n:'Horas despierto',s:'—',u:'h',c:'t',t:'Horas que pasas despierto al día.'},
 c1l:{n:'Longitud',s:'L',u:'—',c:'p',t:'Número de caracteres.'},c1n:{n:'Tamaño del conjunto',s:'N',u:'—',c:'p',t:'10 números, 26 minúsculas, 62 letras y números, 95 todo el teclado.'},
 c2b:{n:'Bits de entropía',s:'b',u:'bits',c:'p',t:'Fuerza de la contraseña.'},c2v:{n:'Intentos por segundo',s:'v',u:'1/s',c:'t',t:'Velocidad del ataque. Se admite notación científica: 1e10 = 10 000 millones.'},
 c3n:{n:'Cifras del PIN',s:'n',u:'—',c:'p',t:'Longitud del PIN.'},c3k:{n:'Intentos',s:'k',u:'—',c:'p',t:'Intentos antes del bloqueo.'},
 c4t:{n:'Texto',s:'—',u:'—',c:'e',t:'Mensaje que se cifra con César.'},c4k:{n:'Clave',s:'k',u:'—',c:'p',t:'Desplazamiento (puede ser negativo para descifrar).'},
 c5t:{n:'Texto',s:'—',u:'—',c:'e',t:'Texto del que se calcula el resumen SHA-256.'},
 c6d:{n:'Cifras del código',s:'d',u:'—',c:'p',t:'Cifras del código de verificación (normalmente 6).'},c6k:{n:'Intentos',s:'k',u:'—',c:'p',t:'Intentos de un atacante antes de que caduque o se bloquee.'}};
SEC.AJUSTES.forEach(a=>{V['pv_'+a[0]]={n:a[1],s:'—',u:'—',c:'n',t:'Márcalo si el perfil lo tiene así. Suma '+a[2]+' al riesgo.'}});
const KPI={};
const THEO={claves:'contrasenas',cifrado:'cifrado',fraude:'fraudes',privacidad:'huella',calculos:'formulario'};
const H={
claves:{icon:'🔑',title:'Simulación 1 · Fuerza de una contraseña',intro:`<p>Escribe una contraseña inventada y elige el tipo de ataque. Verás su entropía teórica, los patrones que la debilitan y el tiempo medio que tardaría un ataque de fuerza bruta.</p>`,vars:['pwIn','pwAt','pwEj'],tech:`<div class="eqb">conjunto = 26 (minúsculas) + 26 (mayúsculas) + 10 (números) + 33 (símbolos) + 64 (otros) · bits = longitud · log₂ conjunto · t = 2<sup>bits</sup> / 2 / v · cada patrón resta un 25 % · contraseña común = 0 bits</div>`},
cifrado:{icon:'🔒',title:'Simulación 2 · Cifrado y hash',intro:`<p>Cifra un mensaje con César y mira cómo se rompe probando las 27 claves. Después compara los resúmenes SHA-256 de dos textos casi iguales.</p>`,vars:['csTx','csK','hsA','hsB'],tech:`<div class="eqb">César: C = (P + k) mod 27 · SHA-256: resumen de 256 bits, de un solo sentido, con efecto avalancha</div>`},
fraude:{icon:'🎣',title:'Simulación 3 · Malware, phishing y enlaces',intro:`<p>Decide si cada mensaje es un fraude y analiza enlaces señal a señal. Todos los nombres y dominios son inventados.</p>`,vars:['urIn','urEj'],tech:`<div class="eqb">señales: sin https · IP en lugar de nombre · @ antes del servidor · muchos subdominios · punycode · letras y números mezclados · varios guiones · enlace muy largo</div>`},
privacidad:{icon:'🛡️',title:'Simulación 4 · Privacidad y bienestar',intro:`<p>Marca la configuración de un perfil para ver su riesgo y qué cambiar. Después calcula tu tiempo de pantalla y las interrupciones que recibes.</p>`,vars:['pv_publico','pv_sin2fa','btH','btN','btD'],tech:`<div class="eqb">riesgo = Σ pesos de los ajustes marcados (máximo ${SEC.MAXR}) · semana = horas · 7 · interrupciones por hora = notificaciones / horas despierto</div>`},
calculos:{icon:'🧮',title:'Calculadora',intro:`<p>Seis cálculos: entropía, fuerza bruta, combinaciones de un PIN, César, SHA-256 y códigos de un solo uso.</p>`,vars:['c1l','c1n','c2b','c2v','c3n','c3k','c4t','c4k','c5t','c6d','c6k'],tech:`<div class="eqb">bits = L · log₂ N · t = 2<sup>b</sup> / 2 / v · PIN: 10<sup>n</sup> · P(acertar) = k / 10<sup>d</sup></div>`},
teoria:{icon:'📖',title:'Recorrido teórico E',intro:`<p>Teoría del bloque E de Desarrollo Digital: amenazas y malware, defensa de dispositivos, contraseñas y autenticación, cifrado, fraudes, privacidad, identidad y huella digital, bienestar y violencia en la red.</p>`,vars:[],tech:''},
retos:{icon:'🏆',title:'Retos y test',intro:`<p>Tests de al menos 10 preguntas y retos con datos aleatorios por simulación, y una prueba general que mezcla todo.</p>`,vars:[],tech:''}};
return {V,KPI,THEO,H};
})();
