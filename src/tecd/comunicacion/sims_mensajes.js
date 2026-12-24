/* ===== Simulación 1 · Mensajes claros ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=CDI.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${c[2]}`:`<span class="edko">✘ Es: ${nom[c[1]]}.</span> ${c[2]}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
const opta=(id,l)=>{$(id).innerHTML=l.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')};
const pon=E=>Object.entries(E).forEach(([k,x])=>{if(typeof x==='boolean')$(k).checked=x;else $(k).value=x});
(function(){
clasificador({caja:'voBox',out:'voOut',btn:'voChk',res:'voRes',pre:'vo',ops:CDI.NVOC,filas:CDI.VOC});
opta('msS',CDI.SIT.map((s,i)=>[i,s[0]]));opta('msC',CDI.CANAL);
const M=['ms1','ms2','ms3','ms4','ms5','ms6','ms7'],E1={msS:0,msC:'correo',ms1:false,ms2:false,ms3:false,ms4:false,ms5:false,ms6:true,ms7:false};
const mal=t=>t.replace(/[áéíóú]/g,c=>'aeiou'['áéíóú'.indexOf(c)]).replace(/Hay|hay/g,'ahi').replace(/hasta/g,'asta').replace(/He /g,'E ').replace(/[¿¡]/g,'');
function msj(){const i=rv('msS'),c=$('msC').value,on=M.map(k=>$(k).checked),s=CDI.SIT[i],o=CDI.mensaje({i,c,on});let p=[];if(on[1])p.push(s[3]);p.push(on[2]?s[4]:s[5]);if(on[5])p.push('Siempre igual, esto no hay quien lo aguante.');if(on[1])p.push(s[6]);
 const F=t=>{t=on[3]?t:mal(t);return on[4]?t.toUpperCase():t},A=(on[0]||o.formal);
 $('msFig').innerHTML=`<p class="muted">${CDI.CANAL.find(x=>x[0]===c)[1]}${on[6]&&c!=='foro'?' · con copia a toda la clase':''}</p>`+(A?`<p><b>${on[0]?F(s[2]):'(sin asunto)'}</b></p>`:'')+p.map(t=>`<p>${F(t)}</p>`).join('');
 const R=n=>n?(n===1?'1 fallo':n+' fallos'):'bien';kcards('msKp',[['Canal',o.canal?'no es el mejor':'adecuado','quién lo lee y dónde queda'],['Claridad',R(o.claro),'asunto, datos y ortografía'],['Trato',R(o.trato),'saludo, tono y a quién molestas']]);
 $('msTxt').innerHTML=o.ok?'<span class="pill ok">Listo para enviar</span> Se entiende, es amable y llega a quien tiene que llegar.':`<span class="pill ko">Aún no lo envíes</span> ${o.f.map(x=>x[1]).join(' ')}`}
['msS','msC',...M].forEach(k=>$(k).addEventListener('change',msj));$('msRes').addEventListener('click',()=>{pon(E1);msj()});pon(E1);msj();
opta('eqM',[['copias','Enviarse copias por correo'],['comp','Documento compartido con historial']]);opta('eqU',[['l','Leo'],['a','Ana']]);
const Q=[0,1,2,3],E2={eqM:'copias',eqU:'l',ea0:true,ea1:true,ea2:false,ea3:false,el0:true,el1:false,el2:false,el3:true};
function eq(){const q={a:Q.map(i=>$('ea'+i).checked),l:Q.map(i=>$('el'+i).checked),modo:$('eqM').value,ult:$('eqU').value},o=CDI.equipo(q),cp=q.modo==='copias',u=q.ult==='a'?'Ana':'Leo',v=q.ult==='a'?'Leo':'Ana';$('eqU').disabled=!cp;$('eqFig').innerHTML=FIG.equipoF({...q,o});
 kcards('eqKp',[['Cambios hechos',nf(o.tot,0),'entre Ana y Leo'],['Cambios perdidos',nf(o.per,0),cp?'los hizo '+v:'el historial los guarda todos'],['Datos por decidir',nf(o.cho,0),cp?'con copias, nadie avisa':'los dos han cambiado lo mismo']]);
 $('eqTxt').innerHTML=!o.tot?'Nadie ha cambiado nada: marca algún cambio.':cp?(o.per?`<span class="pill ko">Se pierde trabajo</span> La copia de ${u} sustituye a la de ${v}, y nadie se entera.`:`<span class="pill ok">Esta vez, sin daños</span> Pero solo porque ${v} no había cambiado nada.`):o.cho?`<span class="pill ko">Hay que hablar</span> No se pierde nada, pero ${o.cho===1?'un dato tiene':'hay '+o.cho+' datos con'} dos valores distintos. Decididlo entre los dos.`:'<span class="pill ok">Todo junto</span> El documento recoge los cambios de los dos.'}
Object.keys(E2).forEach(k=>$(k).addEventListener('change',eq));$('eqRes').addEventListener('click',()=>{pon(E2);eq()});pon(E2);eq();
})();
