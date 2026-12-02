/* ===== Simulación 2 · Ciberseguridad: contraseñas, cifrado, huellas digitales, amenazas y cortafuegos ===== */
(function(){
const nf=KIT.nf,esc=KIT.esc;let view='pw';
const sup=n=>{if(!isFinite(n))return '∞';if(n<1e6)return nf(n,0);const e=Math.floor(Math.log10(n)),m=n/10**e;return nf(m,2)+'·10<sup>'+e+'</sup>'};
/* ---------- contraseñas ---------- */
function pwDraw(){const pw=$('ciPw').value,v=+$('ciVel').value,a=EM.pwAnalyze(pw),t=a.common?0:EM.bruteTime(a.comb,v),bits=a.common?0:a.bits;
 const col=bits<40?KC.r:bits<60?KC.acc:bits<80?'#e6d36a':KC.g,lv=bits<40?'Muy débil':bits<60?'Débil':bits<80?'Aceptable':'Fuerte';
 $('ciMeter').style.width=Math.min(100,bits/100*100)+'%';$('ciMeter').style.background=col;
 $('ciVerdict').innerHTML=`<b style="color:${col}">${lv}</b> · ${a.common?'está en las listas de contraseñas filtradas: se adivina al instante.':'probar todas las combinaciones llevaría <b>'+EM.human(t)+'</b> (de media, la mitad).'}`;
 $('ciWarn').innerHTML=a.warn.map(w=>`<li class="edko">${w}</li>`).join('')+(a.L>=12&&!a.warn.length?'<li class="edok">Buena longitud. Aun así, usa una distinta para cada servicio y activa la verificación en dos pasos.</li>':'');
 kcards('ciPwK',[['Longitud L',String(a.L),'caracteres'],['Caracteres posibles N',String(a.N),a.pools.map(p=>p[0]+' '+p[1]).join(' + ')||'—'],['Combinaciones N<sup>L</sup>',sup(a.comb),'contraseñas posibles'],['Entropía',nf(bits,1)+' bits','L·log₂ N']]);
 $('ciPwSteps').innerHTML=a.L?`<div class="formula">N = ${a.pools.map(p=>p[1]).join(' + ')||0} = ${a.N} · combinaciones = N<sup>L</sup> = ${a.N}<sup>${a.L}</sup> = ${sup(a.comb)}</div>
  <div class="formula">entropía = L·log₂ N = ${a.L}·log₂ ${a.N} = ${a.L}·${nf(Math.log2(a.N||1),3)} = <b>${nf(a.bits,2)} bits</b></div>
  <div class="formula">tiempo máximo = combinaciones / velocidad = ${sup(a.comb)} / ${sup(v)} s⁻¹ = ${sup(a.comb/v)} s ≈ <b>${EM.human(a.comb/v)}</b></div>
  <p class="muted">Cada carácter más multiplica el tiempo por N; cada bit más lo duplica. Un ataque de diccionario prueba primero las contraseñas filtradas y las palabras con cambios típicos (a → 4, o → 0, un año al final): por eso «Barcelona2024» es mucho más débil de lo que dicen sus bits.</p>`:'<p class="muted">Escribe una contraseña.</p>';
 const N=a.N||62;$('ciPwT').innerHTML=KIT.table(['Longitud','Combinaciones','Tiempo máximo'],[6,8,10,12,14,16,20].map(l=>[l===a.L?`<b>${l}</b>`:l,sup(N**l),EM.human(N**l/v)]),'Tiempo según la longitud')+`<p class="muted">Con N = ${N} caracteres posibles. Ataque: ${$('ciVel').selectedOptions[0].text.toLowerCase()}.</p>`}
$('ciPw').addEventListener('input',pwDraw);$('ciVel').addEventListener('change',pwDraw);
/* ---------- César ---------- */
function cesarDraw(){const k=rv('cfKey'),c=EM.caesar($('cfTxt').value,k);$('cfKeyV').textContent=k;$('cfOut').textContent=c;
 const f=EM.letterFreq(c),ab=[...EM.AB];
 $('cfFreq').innerHTML=KIT.cols(ab,[{v:ab.map(l=>f.p[l]),c:KC.b,l:'Mensaje cifrado (%)'},{v:ab.map(l=>EM.FREQ[l]),c:'rgba(255,194,122,.75)',l:'Español (%)'}],{W:KIT.fw('cfFreq',640),H:220,lbl:'Frecuencia de las letras'})}
$('cfCrack').addEventListener('click',()=>{const r=EM.crack($('cfOut').textContent).slice(0,3);
 $('cfCrackOut').innerHTML=`<p>El atacante prueba las 27 claves y se queda con la que da un texto con frecuencias más parecidas al español (menor χ²):</p>`+KIT.table(['Clave','Texto','χ²'],r.map((x,i)=>[i?x.k:`<b>${x.k}</b>`,esc(x.t.slice(0,40))+(x.t.length>40?'…':''),nf(x.chi,0)]),'Mejores claves',' wrap left')+`<p class="${r[0].k===rv('cfKey')?'edok':'edko'}">${r[0].k===rv('cfKey')?'✔ Ha encontrado la clave.':'Con un mensaje tan corto las frecuencias engañan: prueba con un texto más largo.'} Con solo 27 claves posibles, un ordenador las prueba todas en un instante.</p>`});
['cfTxt','cfKey'].forEach(id=>$(id).addEventListener('input',()=>{cesarDraw();$('cfCrackOut').innerHTML=''}));
/* ---------- RSA ---------- */
const PR=[3,5,7,11,13,17,19,23,29,31,37,41,43,47];$('rsP').innerHTML=KIT.opts(PR,11);$('rsQ').innerHTML=KIT.opts(PR,13);
function rsaDraw(keepE){const p=+$('rsP').value,q=+$('rsQ').value,phi=(p-1)*(q-1),cur=+$('rsE').value;
 const es=[3,5,7,11,13,17,19,23].filter(e=>e<phi&&EM.gcd(e,phi)===1);if(!keepE||!es.includes(cur))$('rsE').innerHTML=KIT.opts(es,es.includes(cur)?cur:es[0]);
 const r=EM.rsa(p,q,+$('rsE').value);if(r.err){$('rsOut').innerHTML=`<p class="edko">${r.err}</p>`;$('rsMsg').textContent='';return}
 $('rsM').max=r.n-1;if(rv('rsM')>r.n-1)$('rsM').value=r.n-1;const m=rv('rsM'),c=r.enc(m),m2=r.dec(c);$('rsMV').textContent=m;
 $('rsOut').innerHTML=`<div class="formula">n = p·q = ${p}·${q} = <b>${r.n}</b> · φ(n) = (p − 1)(q − 1) = ${phi}</div><div class="formula">e = ${r.e} (primo con ${phi}) · d = ${r.d}, porque e·d = ${r.e*r.d} = ${Math.floor(r.e*r.d/phi)}·${phi} + 1</div>
 <p><span class="tag ok">Clave pública</span> (n, e) = (${r.n}, ${r.e}) · <span class="tag ko">Clave privada</span> d = ${r.d}</p>
 <div class="formula">Cifrar (Ana, con la pública): c = m<sup>e</sup> mod n = ${m}<sup>${r.e}</sup> mod ${r.n} = <b>${c}</b></div><div class="formula">Descifrar (Bea, con la privada): m = c<sup>d</sup> mod n = ${c}<sup>${r.d}</sup> mod ${r.n} = <b>${m2}</b></div>`;
 $('rsMsg').innerHTML=`Para sacar d, un atacante necesita φ(n), y para eso tiene que descomponer n = ${r.n} en sus dos primos. Con ${r.n} es inmediato; con los números de unas 600 cifras que se usan de verdad, los ordenadores actuales tardarían miles de millones de años.`}
$('rsP').addEventListener('change',()=>rsaDraw(true));$('rsQ').addEventListener('change',()=>rsaDraw(true));$('rsE').addEventListener('change',()=>rsaDraw(true));$('rsM').addEventListener('input',()=>rsaDraw(true));
/* ---------- extremo a extremo ---------- */
function e2eDraw(){const on=$('e2eOn').checked,m=$('e2eMsg').value,c=EM.sha256('k'+m).slice(0,22);$('e2eFig').innerHTML=FIG.e2e(on,m,c);
 $('e2eTxt').innerHTML=on?'<span class="edok">Con cifrado de extremo a extremo, el mensaje se cifra en el móvil de Ana con la clave de Bea y solo se descifra en el móvil de Bea. El servidor solo transporta datos ilegibles.</span>':'<span class="edko">Sin él, la conexión va cifrada hasta el servidor, pero el servidor lo descifra: la empresa (o quien la asalte) puede leer el mensaje.</span>'}
$('e2eOn').addEventListener('change',e2eDraw);$('e2eMsg').addEventListener('input',e2eDraw);
KIT.views('cfView',{cesar:'cfCesar',rsa:'cfRsa',e2e:'cfE2e'},v=>{if(v==='cesar')cesarDraw();if(v==='e2e')e2eDraw()});
/* ---------- huella digital ---------- */
function hashDraw(){const a=$('hsA').value,b=$('hsB').value,ha=EM.sha256(a),hb=EM.sha256(b),d=EM.bitDiff(ha,hb);
 const hl=(h,o)=>[...h].map((c,i)=>c===o[i]?c:`<b style="color:var(--orange)">${c}</b>`).join('');
 $('hsOut').innerHTML=`<p><b>SHA-256 (A)</b></p><p class="mono">${ha}</p><p><b>SHA-256 (B)</b></p><p class="mono">${hl(hb,ha)}</p>
 <div class="kgrid" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="kcard"><div class="kh"><span>Bits distintos</span></div><div class="kv">${d} de 256</div></div><div class="kcard"><div class="kh"><span>Cambio</span></div><div class="kv">${nf(d/256*100,1)} %</div><small>lo ideal: la mitad, 50 %</small></div></div>
 <p>${a===b?'Textos iguales ⇒ huellas iguales.':'Aunque los textos se parezcan, las huellas no se parecen en nada (efecto avalancha): si alguien cambia un dato, se nota.'}</p>
 <p class="muted">Las webs no guardan tu contraseña, sino su huella. Al entrar, calculan la huella de lo que escribes y la comparan. Si roban la base de datos, el atacante tiene que adivinar la contraseña probando huellas una a una.</p>`}
['hsA','hsB'].forEach(id=>$(id).addEventListener('input',hashDraw));
/* ---------- amenazas y herramientas ---------- */
const AM=['Phishing','Malware (virus, troyano, gusano…)','Ransomware','Denegación de servicio (DoS/DDoS)','Ingeniería social'];
const am=KIT.sorter('amSort',[
 ['Te llega un correo «de tu banco» con un enlace a una web casi igual a la real que pide tu usuario y tu contraseña',0],['Un SMS de «Correos» dice que tu paquete está retenido y te pide pagar 1,99 € en un enlace',0],
 ['Al abrir un archivo «apuntes.pdf.exe» de una web de descargas, el ordenador empieza a ir lento y envía datos a un servidor desconocido',1],['Un programa gratuito para «limpiar el móvil» se instala y muestra anuncios y lee tus contactos',1],
 ['Los archivos del ordenador de la oficina aparecen cifrados y un mensaje exige un pago en criptomonedas para recuperarlos',2],
 ['La web de matrícula deja de responder porque miles de ordenadores infectados la saturan a peticiones a la vez',3],['Un servidor de juegos se cae cada noche por un aluvión de tráfico basura',3],
 ['Alguien llama a conserjería haciéndose pasar por el técnico informático y pide la contraseña de la red «para una revisión urgente»',4],['Un desconocido sigue a una empleada y entra tras ella por una puerta que necesita tarjeta, fingiendo que se le ha olvidado la suya',4]],AM,{seed:2});
const TO=['Antivirus','Cortafuegos','Servidor proxy','Cifrado de extremo a extremo','Escáner de vulnerabilidades','Copia de seguridad','Verificación en dos pasos'];
const to=KIT.sorter('toSort',[
 ['Detectar y eliminar un troyano que ha llegado en un archivo adjunto',0],['Impedir que desde Internet se pueda entrar al escritorio remoto de los ordenadores del centro',1],
 ['Que los ordenadores del aula naveguen a través de un intermediario que filtra webs y oculta sus direcciones',2],['Que ni la empresa de mensajería pueda leer lo que te escribes con tu familia',3],
 ['Revisar los servidores del instituto en busca de programas sin actualizar y puertos abiertos',4],['Recuperar los trabajos después de un ataque de ransomware sin pagar',5],['Que una contraseña robada no baste para entrar en tu cuenta',6]],TO,{seed:4});
/* ---------- cortafuegos ---------- */
const PRE={abierto:{def:'permitir',r:[]},web:{def:'bloquear',r:[{acc:'permitir',port:443,src:'*'},{acc:'permitir',port:80,src:'*'},{acc:'permitir',port:53,src:'interna'}]},
 admin:{def:'bloquear',r:[{acc:'permitir',port:443,src:'*'},{acc:'permitir',port:80,src:'*'},{acc:'permitir',port:22,src:'interna'},{acc:'permitir',port:3389,src:'interna'},{acc:'permitir',port:53,src:'interna'},{acc:'permitir',port:25,src:'*'}]}};
let rules=PRE.web.r.map(r=>({...r}));
const PORTS=[['*','Cualquiera'],...Object.entries(EM.SERV).map(([p,n])=>[p,p+' · '+n])];
function rulesUI(){$('fwRules').innerHTML=rules.length?rules.map((r,i)=>`<div class="edrow" style="display:grid;grid-template-columns:20px minmax(0,1fr) minmax(0,1.6fr) minmax(0,1fr) 34px;gap:6px;align-items:center;margin:6px 0"><span class="muted">${i+1}</span>
 <select data-ri="${i}" data-rk="acc" aria-label="Acción de la regla ${i+1}">${KIT.opts([['permitir','Permitir'],['bloquear','Bloquear']],r.acc)}</select>
 <select data-ri="${i}" data-rk="port" aria-label="Puerto de la regla ${i+1}">${KIT.opts(PORTS,r.port)}</select>
 <select data-ri="${i}" data-rk="src" aria-label="Origen de la regla ${i+1}">${KIT.opts([['*','Cualquier origen'],['interna','Red interna'],['externa','Internet']],r.src)}</select>
 <button type="button" class="btn" data-rdel="${i}" aria-label="Borrar la regla ${i+1}" style="padding:6px">✕</button></div>`).join(''):'<p class="muted">Sin reglas: manda la política por defecto.</p>'}
$('fwRules').addEventListener('change',e=>{const s=e.target.closest('[data-ri]');if(!s)return;const r=rules[+s.dataset.ri];r[s.dataset.rk]=s.dataset.rk==='port'&&s.value!=='*'?+s.value:s.value;fwDraw()});
$('fwRules').addEventListener('click',e=>{const b=e.target.closest('[data-rdel]');if(b){rules.splice(+b.dataset.rdel,1);rulesUI();fwDraw()}});
$('fwAdd').addEventListener('click',()=>{rules.push({acc:'bloquear',port:'*',src:'externa'});rulesUI();fwDraw()});
$('fwPre').addEventListener('change',()=>{const p=PRE[$('fwPre').value];rules=p.r.map(r=>({...r}));$('fwDef').value=p.def;rulesUI();fwDraw()});
const CAP=40,RISK=[22,3389,3306];
function fwRun(){const P=EM.packets(5,24,$('fwDos').checked),def=$('fwDef').value,rate=$('fwRate').checked,cnt={};
 return P.map(p=>{let d=EM.fwDecide(rules,p,def),why=d.rule>=0?'regla '+(d.rule+1):'política por defecto';
  if(d.acc==='permitir'&&rate){cnt[p.ip]=(cnt[p.ip]||0)+1;if(cnt[p.ip]>3){d={acc:'bloquear'};why='límite por dirección'}}
  return {...p,acc:d.acc,why}})}
function fwDraw(){const rate=$('fwRate').checked,R=fwRun(),ok=R.filter(p=>p.acc==='permitir'),web=ok.filter(p=>p.port===443||p.port===80),load=web.length/CAP,risk=ok.filter(p=>p.src==='externa'&&RISK.includes(p.port)),legit=R.filter(p=>!p.flood),legitOk=legit.filter(p=>p.acc==='permitir'&&(p.port===443||p.port===80)),floodOk=ok.filter(p=>p.flood);
 const down=load>1;
 kcards('fwKp',[['Paquetes',String(R.length),$('fwDos').checked?`${R.filter(p=>p.flood).length} del ataque`:'tráfico normal'],['Permitidos',String(ok.length),`${R.length-ok.length} bloqueados`],['Carga del servidor web',nf(load*100,0)+' %',`capacidad: ${CAP} peticiones/min`,down?'caído':''],['Puertos peligrosos abiertos a Internet',String(risk.length),risk.length?[...new Set(risk.map(p=>p.port))].map(p=>EM.SERV[p].split(' ')[0]).join(', '):'ninguno']]);
 let msg='';if(down)msg+=`<p class="edko">⚠ El servidor recibe ${web.length} peticiones por minuto y solo atiende ${CAP}: se satura y los usuarios legítimos no pueden entrar. Es una <b>denegación de servicio</b>.</p>`;
 if(risk.length)msg+=`<p class="edko">⚠ Desde Internet se puede llegar a servicios de administración o a la base de datos (${[...new Set(risk.map(p=>p.port))].join(', ')}): es una puerta abierta para un atacante.</p>`;
 if($('fwDos').checked&&!down)msg+=`<p class="edok">✔ El servidor aguanta el ataque${rate?': el límite por dirección corta a las pocas máquinas que lo lanzan':''}. Entran ${floodOk.length} peticiones del ataque y ${legitOk.length} legítimas.</p>`;
 if(!msg)msg='<p class="edok">✔ Solo entra el tráfico que debe entrar.</p>';
 msg+=`<p class="muted">Un ataque distribuido (DDoS) llega desde miles de direcciones distintas: limitar por dirección ya no basta y se recurre a servicios de mitigación que filtran el tráfico antes de que llegue.</p>`;
 $('fwOut').innerHTML=msg;
 $('fwTab').innerHTML=KIT.table(['Origen','Dirección','Puerto','Servicio','Decisión','Motivo'],R.slice(0,40).map(p=>[p.src==='interna'?'Red interna':'Internet',p.ip,p.port,EM.SERV[p.port]||'',`<span class="tag ${p.acc==='permitir'?'ok':'ko'}">${p.acc}</span>`,p.why+(p.flood?' · ataque':'')]),'Paquetes y decisiones')+(R.length>40?`<p class="muted">… y ${R.length-40} paquetes más.</p>`:'')}
['fwDef','fwDos','fwRate'].forEach(id=>$(id).addEventListener('change',fwDraw));
window.__ciber={pwDraw,cesarDraw,rsaDraw,hashDraw,fwDraw,fwRun,setRules:r=>{rules=r;rulesUI();fwDraw()},am,to,set:o=>{Object.entries(o).forEach(([k,v])=>{const el=$(k);if(!el)return;if(el.type==='checkbox')el.checked=!!v;else el.value=v;el.dispatchEvent(new Event(el.tagName==='SELECT'||el.type==='checkbox'?'change':'input'))})}};
KIT.views('ciView',{pw:'ciPwBox',cif:'ciCifBox',hash:'ciHashBox',amen:'ciAmenBox',fw:'ciFwBox'},v=>{view=v;if(v==='cif')cesarDraw()});
pwDraw();cesarDraw();rsaDraw(false);e2eDraw();hashDraw();rulesUI();fwDraw();
KIT.watch('cfFreq',()=>{if(view==='cif')cesarDraw()});
})();
