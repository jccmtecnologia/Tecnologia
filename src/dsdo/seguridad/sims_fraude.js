/* ===== Simulación 3 · Phishing y análisis de enlaces (nombres y dominios inventados) ===== */
(function(){
const MSG=[
 {de:'SMS · Banco Ejemplo',t:'Su cuenta ha sido BLOQUEADA por seguridad. Verifique sus datos en las próximas 2 horas: http://banco-ejemplo.verificar-cuenta.example',f:true,s:['urgencia y amenaza (bloqueo, 2 horas)','pide verificar datos por un enlace','el dominio no es el del banco']},
 {de:'Correo · Paquetería Rápida',t:'Su paquete está retenido en aduanas. Pague 1,99 € para recibirlo hoy: https://paqueteria-rapida.pago-envio.example',f:true,s:['pide un pago pequeño para robar la tarjeta','urgencia («hoy»)','dominio distinto del oficial']},
 {de:'Correo · Secretaría del instituto',t:'Recordatorio: la reunión con las familias es el jueves a las 17:00 en el salón de actos. Toda la información está en la plataforma del centro.',f:false,s:['no pide datos ni pagos','no lleva enlaces','informa de algo que se puede comprobar por otra vía']},
 {de:'Mensaje · Número desconocido',t:'¡Enhorabuena! Has sido seleccionado para ganar un móvil. Responde con tu nombre, dirección y DNI para recibirlo.',f:true,s:['premio que no has pedido','pide datos personales','remitente desconocido']},
 {de:'Notificación · Tienda de aplicaciones del móvil',t:'Tu suscripción se ha renovado. Si no reconoces el cargo, revísalo en Ajustes > Suscripciones de tu móvil.',f:false,s:['no lleva enlaces','remite a la aplicación oficial, a la que entras tú','no pide datos']},
 {de:'Mensajería · «Hola, soy tu primo»',t:'Hola, he cambiado de número porque se me rompió el móvil. ¿Me haces un bizum de 150 € y te lo devuelvo mañana? Es urgente.',f:true,s:['número nuevo que no puedes comprobar','pide dinero con urgencia','la solución: llamar al número de siempre']}];
let i=0,ok=0,tot=0,hecho=false;
function msg(){const m=MSG[i];hecho=false;$('phMsg').innerHTML=`<p class="muted">${m.de}</p><p><b>${m.t}</b></p><p class="muted">Mensaje ${i+1} de ${MSG.length}</p>`;$('phOut').innerHTML='<p class="muted">Decide y verás las señales.</p>'}
function responde(f){if(hecho)return;hecho=true;const m=MSG[i],bien=f===m.f;tot++;if(bien)ok++;
 $('phOut').innerHTML=`<p>${bien?'✅ <b>Correcto.</b>':'❌ <b>No.</b>'} Es ${m.f?'<b class="edko">un fraude</b>':'<b class="edok">legítimo</b>'}.</p><ul>${m.s.map(x=>`<li>${x}</li>`).join('')}</ul>${m.f?'<p class="muted">Qué hacer: no pulses el enlace ni respondas; entra tú en la web o la app oficial, o llama al número de siempre. Bórralo y, si has dado datos, cambia la contraseña y avisa a tu banco.</p>':''}`;
 $('phPts').textContent=ok+' de '+tot}
$('phF').addEventListener('click',()=>responde(true));$('phL').addEventListener('click',()=>responde(false));$('phN').addEventListener('click',()=>{i=(i+1)%MSG.length;msg()});
function url(){const r=SEC.enlace($('urIn').value);
 if(!r){$('urOut').innerHTML='<p class="edko">Escribe un enlace completo, que empiece por http:// o https://.</p>';kcards('urKp',[]);return null}
 $('urOut').innerHTML=r.senales.length?'<ul>'+r.senales.map(x=>`<li class="edko">🚩 ${x}</li>`).join('')+'</ul>':'<p class="edok">No se detectan señales de alerta. Aun así, comprueba que el dominio es exactamente el oficial.</p>';
 kcards('urKp',[['Protocolo',r.esq,r.esq==='https'?'conexión cifrada':'sin cifrar'],['Servidor',r.host,'lo que hay entre // y la primera /'],['Dominio que manda',r.dom,'las dos últimas partes del nombre'],['Señales de alerta',String(r.senales.length),r.senales.length?'desconfía':'ninguna']]);
 return r}
$('urIn').addEventListener('input',url);$('urEj').addEventListener('change',()=>{if($('urEj').value){$('urIn').value=$('urEj').value;url()}});
msg();url();window.__ph={MSG,responde,msg,url,set i(v){i=v;msg()}};
})();
