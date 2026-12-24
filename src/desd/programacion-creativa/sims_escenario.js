/* ===== Simulación 1 · Escenario: tipos de bloque y editor ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow ancho"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=PCR.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${c[2]}`:`<span class="edko">✘ Es: ${nom[c[1]]}.</span> ${c[2]}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
const opta=(id,l)=>{$(id).innerHTML=l.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')};
const pon=E=>Object.entries(E).forEach(([k,x])=>{if(typeof x==='boolean')$(k).checked=x;else $(k).value=x});
/* sonido generado aquí mismo: una nota corta, o una melodía entera. Suena una cosa a la vez */
const SON={ctx:null,l:[],calla(){this.l.forEach(o=>{try{o.stop()}catch(e){}});this.l=[]},
 toca(ns){this.calla();const c=this.ctx=this.ctx||new (window.AudioContext||window.webkitAudioContext)();c.resume();let t=c.currentTime+.03;ns.forEach(([k,s])=>{if(k>=0){const o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=PCR.HZ[k];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.01);g.gain.linearRampToValueAtTime(0,t+s*.95);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+s);this.l.push(o)}t+=s})}};
/* programa en texto, con las líneas en marcha marcadas */
const verTexto=(id,C,on)=>{$(id).innerHTML=C.map(([s,q])=>`<span class="ln${q!=null&&on.includes(q)?' on':''}">${segu(s)||' '}</span>`).join('')};
(function(){
clasificador({caja:'tiBox',out:'tiOut',btn:'tiChk',res:'tiRes',pre:'ti',ops:PCR.NTIP,filas:PCR.TIP});
/* editor: un programa por misión, que se conserva mientras la página está abierta */
const PRG=PCR.MIS.map((_,i)=>PCR.previo(i));let P=PRG[0],m=0,sel='0',E=null,reloj=null,tq=[],req=null;
const CTL={x:'edX',y:'edY',n:'edN',q:'edQ',s:'edS',m:'edT',k:'edK',c:'edC',u:'edU',z:'edZ',r:'edR'},NUM='xynqskuzr';
const pe=()=>rv('edP');
opta('edM',PCR.MIS.map((x,i)=>[i,(i?i+' · ':'')+x.n]));opta('edP',PCR.PER.map((p,i)=>[i,p.n]));opta('edS',[.1,.2,.3,.5,1,2].map(s=>[s,nf(s)+' s']));opta('edK',PCR.NOT.map((n,i)=>[i,n]));
const conds=()=>opta('edC',PCR.CON.map(c=>[c,{bo:'toca el borde',ot:'toca a '+PCR.PER[1-pe()].n,xm:'x es mayor que…',ym:'y es mayor que…',no:'es de noche',pt:'hay … puntos o más'}[c]]));
const PAL=[['Movimiento','b',[['ir','ve a x, y'],['cx','suma a x'],['cy','suma a y']]],['Apariencia','v',[['di','di…'],['df','siguiente disfraz'],['ta','suma al tamaño'],['mo','muéstrate'],['oc','escóndete'],['fo','cambia el fondo']]],['Sonido','r',[['so','toca una nota']]],['Control','acc',[['es','espera'],['re','repite … veces'],['ha','repite hasta que…'],['ps','repite siempre'],['si','si… entonces']]],['Datos y avisos','g',[['pu','suma puntos'],['en','envía el aviso']]]];
$('edPal').innerHTML=PAL.map(([n,c,l])=>`<div class="fam ${c}"><h4>${n}</h4><div class="pal">${l.map(([t,x])=>`<button class="btn" type="button" data-b="${t}">${x}</button>`).join('')}</div></div>`).join('');
/* ruta «0.1.a.2» de un bloque, o «0.1.a» de una lista → lista, posición y bloque */
function busca(r){const t=r.split('.');let l=P[+t[0]];for(let j=1;j<t.length;j+=2){const b=l[+t[j]];if(!b)return null;if(j===t.length-1)return {l,i:+t[j],b,pre:t.slice(0,j).join('.')};l=b[t[j+1]]}return {l,i:-1,pre:r}}
const activos=()=>E&&!E.fin?E.h.filter(Boolean).map(h=>h.id):[];
function lista(l,pre,on){const p=pe();if(!l.length)return `<button type="button" class="bq hu" data-p="${pre}" aria-pressed="${sel===pre}">＋ vacío: elige y añade un bloque</button>`;
 return l.map((b,i)=>{const q=pre+'.'+i;return `<button type="button" class="bq ${FIG.FAM[b.t]}${on.includes(q)?' on':''}" data-p="${q}" aria-pressed="${sel===q}">${segu(PCR.nom(b,p))}</button>`+(b.a?`<div class="hijos">${lista(b.a,q+'.a',on)}</div>`:'')+(b.o?`<div class="sino">si no</div><div class="hijos">${lista(b.o,q+'.o',on)}</div>`:'')}).join('')}
function programa(){const on=activos(),p=pe(),a=document.activeElement,foco=a&&a.closest&&a.closest('#edProg');
 $('edProg').innerHTML=PCR.EVE.map((e,j)=>`<h4>⚑ ${e[0].toUpperCase()+e.slice(1)}${j===1?' a '+PCR.PER[p].n:''}</h4>${lista(P[p*3+j],String(p*3+j),on)}`).join('');
 if(foco){const s=$('edProg').querySelector('[aria-pressed=true]');if(s)s.focus({preventScroll:true})}verTexto('edCod',PCR.texto(P),on)}
function ajustes(){const q=busca(sel),b=q&&q.b,on=new Set(b?[...PCR.CAM[b.t]]:[]);if(on.has('c')){if('xm ym'.includes(b.c))on.add('u');if(b.c==='pt')on.add('z')}
 $('edAj').querySelectorAll('[data-f]').forEach(d=>{const f=d.dataset.f;d.hidden=!on.has(f);if(on.has(f)){$(CTL[f]).value=b[f];const v=$(CTL[f]+'V');if(v)v.textContent=nf(b[f])}});
 $('edAjT').textContent=!b?'Toca un bloque del programa para cambiarlo.':on.size?'Ajusta este bloque: '+PCR.nom(b,pe())+'.':'Este bloque no tiene nada que ajustar.';['edUp','edDn','edDel'].forEach(k=>{$(k).disabled=!b})}
function escena(){const q=E||PCR.crea(P,{pos:PCR.MIS[m].pos,noche:$('edF').checked});$('edFig').innerHTML=FIG.escena(q,$('edG').checked,m===0||m===5||q.pts!==0);
 kcards('edKp',[['Tiempo',nf((E?E.u:0)/10,1)+' s','desde que empezó'],...q.s.map((s,p)=>[PCR.PER[p].n,`${nf(s.x)}, ${nf(s.y)}`,'x, y']),['Bloques',nf(PCR.total(P)),'en todo el programa'],['Puntos',nf(q.pts),'la variable del juego']]);$('edFig').dataset.t=E?E.t:0}
const dice=t=>{$('edTxt').innerHTML=t};
function para(){if(reloj){clearInterval(reloj);reloj=null;SON.calla()}$('edRun').textContent='▶ Ejecutar'}
function cero(){para();E=null;tq=[];escena();programa()}
function cambia(){req=null;$('edReq').innerHTML='';dice('');cero();ajustes()}
const espera=()=>P[1].length||P[4].length;
function paso(){if(!E)E=PCR.crea(P,{pos:PCR.MIS[m].pos,noche:$('edF').checked});if(E.t>=PCR.MAX){para();return dice('Han pasado dos minutos: el programa se ha parado solo.')}
 PCR.tic(E,P,tq);tq=[];if(E.son&&$('edO').checked)SON.toca([E.son]);escena();programa();
 if(E.fin){if(espera())dice('Esperando a que toques a un personaje.');else{para();dice(PCR.total(P)?'Programa terminado.':'No hay ninguna orden. Añade un bloque.')}}else dice('En marcha.')}
function corre(){if(reloj)return para(),dice('En pausa. Puedes seguir paso a paso.');if(E&&E.fin&&!espera()||E&&E.t>=PCR.MAX)E=null;$('edRun').textContent='❚❚ Pausa';paso();if(!(E.fin&&!espera()))reloj=setInterval(paso,100)}
$('edRun').addEventListener('click',corre);$('edStep').addEventListener('click',()=>{if(reloj)para();if(E&&E.fin&&!espera())E=null;paso()});$('edRes').addEventListener('click',()=>{cero();dice('')});
function toca(p){if(!P[p*3+1].length)return dice('El programa «al tocar a '+PCR.PER[p].n+'» está vacío.');tq.push(p);if(!reloj){if(E&&E.t>=PCR.MAX)E=null;$('edRun').textContent='❚❚ Pausa';paso();reloj=setInterval(paso,100)}}
$('edT0').addEventListener('click',()=>toca(0));$('edT1').addEventListener('click',()=>toca(1));$('edFig').addEventListener('click',e=>{const g=e.target.closest('[data-s]');if(g)toca(+g.dataset.s)});
$('edProg').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;sel=b.dataset.p;programa();ajustes()});
$('edPal').addEventListener('click',e=>{const x=e.target.closest('[data-b]');if(!x)return;const b=PCR.bloque(x.dataset.b);let q=busca(sel);if(!q)q=busca(sel=String(pe()*3));
 if(PCR.total(P)>=60)return dice('<span class="pill ko">Programa lleno</span> Con 60 bloques hay de sobra. ¿Se repite algo?');if(b.a&&(sel.match(/[ao]/g)||[]).length>=3)return dice('<span class="pill ko">Demasiados niveles</span> Tres, uno dentro de otro, son suficientes.');
 const i=q.i<0?q.l.length:q.i+1;q.l.splice(i,0,b);sel=q.pre+'.'+i;if(b.a&&b.t!=='si')sel+='.a';cambia();if(b.a)dice(b.t==='si'?'Elige la condición y toca un hueco para llenarlo.':'Lo que añadas ahora va dentro. Toca el bloque amarillo para ajustarlo.')});
Object.entries(CTL).forEach(([f,id])=>$(id).addEventListener('input',()=>{const q=busca(sel);if(!q||!q.b||!(f in q.b))return;q.b[f]=NUM.includes(f)?rv(id):$(id).value;cambia()}));
const mueve=s=>()=>{const q=busca(sel);if(!q||q.i<0||q.i+s<0||q.i+s>=q.l.length)return;[q.l[q.i],q.l[q.i+s]]=[q.l[q.i+s],q.l[q.i]];sel=q.pre+'.'+(q.i+s);cambia()};
$('edUp').addEventListener('click',mueve(-1));$('edDn').addEventListener('click',mueve(1));$('edDel').addEventListener('click',()=>{const q=busca(sel);if(!q||q.i<0)return;q.l.splice(q.i,1);sel=q.l.length?q.pre+'.'+Math.max(0,q.i-1):q.pre;cambia()});
$('edPre').addEventListener('click',()=>{P=PRG[m]=PCR.previo(m);sel=String(pe()*3);cambia()});
$('edP').addEventListener('input',()=>{sel=String(pe()*3);conds();programa();ajustes()});
$('edM').addEventListener('input',()=>{m=rv('edM');P=PRG[m];const p=[3,4].includes(m)?1:0;$('edP').value=p;sel=String(p*3+(m===5?1:0));conds();$('edEn').innerHTML=PCR.MIS[m].t;$('edF').checked=false;$('edChk').disabled=m===0;cambia()});
['edF','edG'].forEach(k=>$(k).addEventListener('input',()=>{if(k==='edF')cero();else escena()}));
$('edTip').addEventListener('click',()=>dice('💡 '+PCR.MIS[m].p));
$('edChk').addEventListener('click',()=>{para();req=PCR.revisa(P,m);const n=req.filter(x=>x[1]).length;$('edReq').innerHTML=req.map(([t,v])=>`<li class="${v?'edok':'edko'}">${v?'✔':'✘'} ${t}</li>`).join('');dice(n===req.length?'<span class="pill ok">Misión cumplida</span> ¿Se te ocurre otra manera de hacerlo?':`<span class="pill ko">${n} de ${req.length}</span> Mira qué falta y ejecútalo paso a paso.`)});
document.querySelectorAll('nav button[data-tab]').forEach(b=>b.addEventListener('click',()=>{if(reloj){para();dice('En pausa.')}SON.calla()}));
conds();$('edEn').innerHTML=PCR.MIS[0].t;$('edChk').disabled=true;sel='0.0';cero();ajustes();
})();
