/* ===== Simulación 2 · Red doméstica: router con DHCP y dispositivos ===== */
(function(){
const NOM=['Portátil','Móvil','Impresora','Cámara IP'];
const ESC={
 bien:{ip:'192.168.1.1',p:24,ini:100,fin:199,d:[['dhcp','',''],['dhcp','',''],['fija','192.168.1.20','192.168.1.1'],['fija','192.168.1.30','192.168.1.1']]},
 errores:{ip:'192.168.1.1',p:24,ini:100,fin:199,d:[['fija','192.168.1.150','192.168.1.1'],['fija','192.168.0.40','192.168.1.1'],['fija','192.168.1.20','192.168.1.254'],['fija','192.168.1.1','192.168.1.1']]},
 pequena:{ip:'10.0.0.1',p:28,ini:2,fin:3,d:[['dhcp','',''],['dhcp','',''],['dhcp','',''],['fija','10.0.0.14','10.0.0.1']]}};
const EST={internet:'✅ Internet',aviso:'⚠️ Internet con aviso',local:'🟠 Solo red local',conflicto:'❌ Conflicto','sin red':'❌ Sin red'};
function lee(){return {r:{ip:$('rtIp').value,p:+$('rtP').value,ini:rv('rtIni'),fin:rv('rtFin')},
 d:NOM.map((n,i)=>({n,modo:$('dvM'+i).value,ip:$('dvI'+i).value,gw:$('dvG'+i).value}))}}
function pinta(){
 const {r,d}=lee();$('rtIniV').textContent=r.ini;$('rtFinV').textContent=r.fin;
 NOM.forEach((_,i)=>{const f=$('dvM'+i).value==='fija';$('dvI'+i).disabled=!f;$('dvG'+i).disabled=!f});
 const x=NET.diagnostico(r,d);
 if(!x.ok){$('csFig').innerHTML='';$('csTab').innerHTML='';kcards('csKp',[['Router','sin configurar',x.err]]);$('csTxt').innerHTML='<span class="edko">'+x.err+'</span>';return x}
 $('csFig').innerHTML=FIG.casa(x);
 const n=e=>x.devs.filter(v=>v.est===e).length;
 kcards('csKp',[['Con internet',x.internet+' de '+x.devs.length,'misma red, IP única y puerta de enlace correcta'],['Solo red local',String(n('local')),'puerta de enlace incorrecta'],['Sin red o en conflicto',String(n('sin red')+n('conflicto')),'IP fuera de red, reservada o repetida'],['Direcciones DHCP',String(x.pool),'tamaño del rango que reparte el router']]);
 $('csTab').innerHTML='<div class="tblwrap"><table><thead><tr><th>Equipo</th><th>Modo</th><th>IP</th><th>Estado</th></tr></thead><tbody>'+
  x.devs.map(v=>`<tr><td>${v.n}</td><td>${v.modo==='dhcp'?'DHCP':'Fija'}</td><td class="mono">${v.ip}</td><td class="est-${v.est.split(' ')[0]}">${EST[v.est]}</td></tr>`).join('')+'</tbody></table></div>'+
  '<ul>'+x.devs.map(v=>`<li><b>${v.n}:</b> ${v.msg}</li>`).join('')+'</ul>';
 $('csTxt').innerHTML=`Red <b class="mono">${NET.str(x.router.red)}/${x.router.p}</b> · difusión <span class="mono">${NET.str(x.router.bc)}</span> · el router reparte .${r.ini} a .${r.fin}. `+(x.internet===x.devs.length?'<b class="edok">Todos los dispositivos salen a internet.</b>':'<b class="edko">Hay dispositivos sin salida a internet: revisa su diagnóstico.</b>');
 return x}
function carga(k){const e=ESC[k];$('rtIp').value=e.ip;$('rtP').value=String(e.p);$('rtIni').value=e.ini;$('rtFin').value=e.fin;
 e.d.forEach((v,i)=>{$('dvM'+i).value=v[0];$('dvI'+i).value=v[1];$('dvG'+i).value=v[2]});pinta()}
['rtIp','rtP','rtIni','rtFin',...NOM.flatMap((_,i)=>['dvM'+i,'dvI'+i,'dvG'+i])].forEach(id=>$(id).addEventListener('input',pinta));
NOM.forEach((_,i)=>$('dvM'+i).addEventListener('change',pinta));$('rtP').addEventListener('change',pinta);
$('csCarga').addEventListener('click',()=>carga($('csEsc').value));
carga('bien');window.__cs={pinta,carga,ESC};
})();
