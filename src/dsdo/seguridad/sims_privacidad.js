/* ===== Simulación 4 · Privacidad del perfil y tiempo de pantalla ===== */
(function(){
const REC={publico:'Haz el perfil privado: que solo te vean tus contactos.',ubicacion:'Quita la ubicación de las fotos y no publiques dónde estás en tiempo real.',etiquetas:'Activa la revisión de etiquetas antes de que aparezcan en tu perfil.',telefono:'Oculta el teléfono y el correo.',apps:'Revisa y quita el acceso de aplicaciones que ya no usas.',reutiliza:'Usa una contraseña distinta en cada servicio (un gestor de contraseñas ayuda).',sin2fa:'Activa la verificación en dos pasos.',desconocidos:'Acepta solo a personas que conoces fuera de la red.'};
$('pvCfg').innerHTML='<h3>Configuración</h3>'+SEC.AJUSTES.map((a,i)=>`<label for="pv_${a[0]}" style="display:flex;gap:8px;align-items:center"><input id="pv_${a[0]}" type="checkbox"${i<3||a[0]==='sin2fa'?' checked':''}> ${a[1]} <span class="muted">(+${a[2]})</span></label>`).join('');
function perfil(){const cfg={};SEC.AJUSTES.forEach(a=>cfg[a[0]]=$('pv_'+a[0]).checked);const r=SEC.riesgo(cfg);
 $('pvFig').innerHTML=FIG.riesgo(r,SEC.MAXR);
 $('pvRec').innerHTML=SEC.AJUSTES.filter(a=>cfg[a[0]]).map(a=>`<li>${REC[a[0]]}</li>`).join('')||'<li class="edok">Configuración prudente: revísala de vez en cuando, porque las redes cambian sus opciones.</li>';
 kcards('pvKp',[['Riesgo',r+' de '+SEC.MAXR,'suma de los ajustes marcados'],['Nivel',SEC.nivelRiesgo(r),'bajo ≤ 3 · medio ≤ 9 · alto'],['Ajustes por corregir',String(SEC.AJUSTES.filter(a=>cfg[a[0]]).length),'de '+SEC.AJUSTES.length]]);
 return r}
SEC.AJUSTES.forEach(a=>$('pv_'+a[0]).addEventListener('change',perfil));
function bienestar(){const h=rv('btH'),n=rv('btN'),d=rv('btD'),x=SEC.pantalla(h,n,d);$('btHV').textContent=nf(h,1);$('btNV').textContent=n;$('btDV').textContent=nf(d,1);
 kcards('btKp',[['A la semana',nf(x.semana,1)+' h','horas al día · 7'],['Del tiempo despierto',nf(x.pct,1)+' %','pantalla / horas despierto'],['Interrupciones',nf(x.porHora,1)+' por hora','notificaciones / horas despierto'],['Al año',nf(x.anual,1)+' días','horas al día · 365 / 24']]);
 $('btTxt').innerHTML=`Son <b>${nf(x.semana,1)} horas a la semana</b> y una interrupción cada <b>${x.porHora>0?nf(60/x.porHora,1)+' minutos':'—'}</b>. Silenciar notificaciones, dejar el móvil fuera del dormitorio por la noche y reservar ratos sin pantallas ayuda a concentrarse y a descansar. Si sientes que no puedes desconectar o algo en la red te hace daño, habla con alguien de confianza.`;
 return x}
['btH','btN','btD'].forEach(id=>$(id).addEventListener('input',bienestar));
perfil();bienestar();window.__pv={perfil,bienestar};
})();
