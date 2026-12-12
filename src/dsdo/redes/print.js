/* ===== Impresión · contenido propio del laboratorio de redes y sistemas interconectados ===== */
LAB.print=function(h){
const {eq,tip,warn,ev,tbl2,FIGS}=h;
const RES={
internet:()=>`${FIGS('capas')}<p>Red de redes con TCP/IP. La información viaja en paquetes que los routers encaminan salto a salto.</p>`,
servicios:()=>`${FIGS('cliente')}<p>Cliente-servidor; el DNS traduce nombres en direcciones. Web (HTTPS), streaming con búfer, correo web (SMTP, IMAP), medios sociales y apps en la nube.</p>`,
direcciones:()=>`${FIGS('ipbitsEj')}${eq('equipos = 2<sup>32 − p</sup> − 2')}<p>Red = IP AND máscara; difusión: bits de equipo a 1. Privadas: 10/8, 172.16/12, 192.168/16 (NAT). IPv6: 128 bits. MAC: 48 bits.</p>`,
subredes:()=>`<p>Bloque = 2<sup>bits de equipo</sup>. Para N equipos: menor h con 2<sup>h</sup> − 2 ≥ N; prefijo 32 − h.</p>`,
lan:()=>`<p>PAN, LAN y WLAN, WAN. Router, switch, punto de acceso, repetidor, PLC, mesh y ONT. Topología en estrella.</p>`,
medios:()=>`<p>Par trenzado (Cat 5e, 6, 6A), fibra (FTTH), Wi-Fi 2,4 GHz (alcance) y 5 o 6 GHz (velocidad), 4G y 5G, satélite. Diagnóstico por capas: enlace, IP, puerta de enlace, DNS.</p>`,
router:()=>`${FIGS('casaEj')}<p>DHCP: IP, máscara, puerta de enlace y DNS. IP fijas en la red y fuera del rango DHCP. WPA3 o WPA2, sin WPS, red de invitados, contraseña de administración nueva y firmware al día.</p>`,
velocidad:()=>`${eq('t = bytes · 8 / velocidad · GB = Mbit/s · h · 0,45')}<p>Bajada y subida en bit/s; latencia en ms.</p>`,
iot:()=>`${FIGS('cadena')}${eq('mensajes/día = N · 86 400 / Δt · datos = mensajes · bytes')}<p>Wi-Fi, BLE, Zigbee y Thread, LoRaWAN y NB-IoT. MQTT: publicar y suscribir mediante un broker. Series temporales, paneles y alarmas por umbral.</p>`,
resueltos:()=>`${tbl2(['Cuestión','Idea clave'],[['192.168.10.77/26','red .64, difusión .127, 62 equipos'],['2,5 GB a 50 Mbit/s','400 s'],['Película 4K de 2 h','22,5 GB'],['Red de 100 equipos','/25']])}`,
banco:()=>`<p>Dos problemas por simulación con apartados puntuados.</p>${bancoRes()}`
};
const cover=function(mode){const ext=mode==='ext';
 return `<div class="pr-cover"><div><div class="pr-kicker">Desarrollo Digital · B · Sistemas interconectados</div><h1>Redes, internet e IoT</h1><p class="pr-sub">Internet y sus servicios, direcciones IP y subredes, redes domésticas, velocidad e internet de las cosas.</p><span class="pr-mode">${ext?'Versión extendida':'Resumen'}</span></div>
 <div>${FIG.capas()}<div class="pr-strip"><div><b>Equipos</b>2<sup>32 − p</sup> − 2</div><div><b>Transferencia</b>t = B · 8 / v</div><div><b>IoT</b>N · 86 400 / Δt</div></div></div>
 <div class="pr-foot">Material didáctico original del laboratorio de redes de Desarrollo Digital (1.º Bachillerato, Castilla-La Mancha). Catálogo curricular en borrador, pendiente de la conformidad docente. Las tasas de los servicios son orientativas.</div></div>`};
return {RES,cover,figCaps:{capas:'Capas del modelo TCP/IP.',cliente:'Cliente, DNS y servidor.',ipbitsEj:'Bits de red y de equipo de 192.168.1.37/24.',casaEj:'Diagnóstico de una red doméstica.',cadena:'Cadena de un sistema IoT.'},
 resIntro:'<h2>Ficha · Redes, internet e IoT</h2><p>Bloque B de Desarrollo Digital (1.º Bachillerato), criterios 2.1 y 1.2.</p>',
 resSkip:['inicio','formulario'],formulario:'formulario',formularioTitle:'Resumen y fórmulas',end:'Redes e internet · Desarrollo Digital · Castilla-La Mancha',mapHead:'Saber básico'};
};
