/* Página del banco de programación: no guarda ni envía nada. Un programa propio viaja en la dirección, detrás de #, que no llega al servidor. */
(()=>{
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},PR=BP_PROGRAMAS;
const Q=new URLSearchParams(location.search),pedidos=(Q.get('lenguajes')||'').split(',').filter(x=>BP.LENG.some(y=>y[0]===x));
let P=PR[0],A={},R=null,k=-1,reloj=0,ED=null,ed=null;const caja=$('bpPropio'),bDes=$('bpDes'),bVac=$('bpVacia'),bCom=$('bpComp2');   // ED: programa que se edita {e, b, hist, reto}
const vis=new Set(pedidos.length?pedidos:matchMedia('(min-width:900px)').matches?BP.LENG.map(x=>x[0]).filter(x=>x!=='st'):['bloques','python']);
const GR={semaforo:'Semáforo',robot:'Robot',termostato:'Termostato'};
for(const [e,n] of Object.entries(GR)){const g=el('optgroup');g.label=n;PR.filter(p=>p.e===e).forEach(p=>{const o=el('option','',p.t);o.value=p.id;g.append(o)});$('bpProg').append(g)}
{const g=el('optgroup');g.label='Retos';BP_RETOS.forEach((r,i)=>{const o=el('option','',`Reto ${i+1} · ${r.t}`);o.value='reto:'+r.id;g.append(o)});const m=el('option','','Mi programa');m.value='propio';m.hidden=true;$('bpProg').append(g,m)}

/* ---- escribir el programa ---- */
const CL={cmd:'ord',set:'dat',say:'dat',rep:'ctl',while:'ctl',if:'dec'};
function bloques(){const T=new Map(BP.lineas(P,'bloques',A).filter(l=>l.id).map(l=>[l.id,l.t.trim()])),caja=el('div','bp-blo');
 const pon=(b,d)=>b.forEach(s=>{const x=el('div','bp-b '+CL[s.k]),h=el('div','bp-h',T.get(s.id));h.dataset.id=s.id;x.append(h);
  if(s.b){const y=el('div','bp-in');pon(s.b,y);x.append(y)}if(s.z){x.append(el('div','bp-h','si no'));const y=el('div','bp-in');pon(s.z,y);x.append(y)}d.append(x)});
 pon(BP.prog(P),caja);return caja}
function texto(L){const c=el('ol','bp-cod');BP.lineas(P,L,A).forEach(l=>{const i=el('li','',l.t||' ');if(l.id)i.dataset.id=l.id;c.append(i)});return c}
function escribe(){if(!ED){$('codigo').append(caja);caja.hidden=true}$('bpCods').replaceChildren(...BP.LENG.filter(([L])=>vis.has(L)).map(([L,n])=>{const a=el('article','bp-l');a.dataset.l=L;a.append(el('h3','',n));if(L==='bloques'&&ED){a.classList.add('bp-edi');a.append(caja);const h=el('div');a.append(h);editor(h);return a}a.append(L==='bloques'?bloques():texto(L));
  if(L==='st'){a.append(el('p','bp-nota',BP.conST(P)?'Un autómata repite el programa entero en cada ciclo, muchas veces por segundo. Por eso no se para a esperar: cada bloque es un paso del CASE y el tiempo lo cuenta un temporizador TON.':'El robot no tiene versión en ST: aquí solo hay programas para entradas y salidas de un autómata. Elige un semáforo o un termostato.'));if(!BP.conST(P))return a}
  if(L!=='bloques'){const d=el('details'),pre=el('pre','',BP.apoyo(P,L,A).join('\n'));pre.tabIndex=0;d.append(el('summary','','Ver las órdenes de apoyo'),pre);const b=el('button','btn','Copiar el programa completo');b.type='button';b.addEventListener('click',()=>copia(L,n));if(L!=='st')a.append(d);a.append(b);if(L==='arduino'&&P.e!=='robot'){const x=el('a','btn','Abrir en el banco electrónico');x.href=banco();x.target='_blank';x.rel='noopener';x.id='bpBanco';a.append(' ',x,el('p','bp-nota',P.e==='semaforo'?'Allí el semáforo son tres LED y el botón lo pulsas tú mientras funciona.':'Allí el calefactor es un LED y la temperatura se cambia con un potenciómetro.'))}}return a}));marca()}
const copia=(L,n)=>portapapeles(BP.completo(P,L,A),`Programa en ${n} copiado${L==='st'?'':', con sus órdenes de apoyo'}.`);
/** Dirección del banco electrónico con el circuito y el programa, que va detrás de # y no llega al servidor. */
const banco=()=>`../../poc/tin1-electronics/?montaje=prog-${P.e}#codigo=`+btoa(String.fromCharCode(...new TextEncoder().encode(BP.completo(P,'arduino',A,true)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
async function portapapeles(t,bien){let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{const x=el('textarea');x.value=t;document.body.append(x);x.select();try{ok=document.execCommand('copy')}catch{}x.remove()}
 $('bpCopia').textContent=ok?bien:'No se ha podido copiar en este navegador.'}
function tabla(){const t=$('bpTabla'),h=el('thead'),r=el('tr'),b=el('tbody');const col=BP.LENG.map(x=>x[0]!=='st'||vis.has('st'));['Para…',...BP.LENG.filter((x,i)=>col[i]).map(x=>x[1])].forEach(x=>{const c=el('th','',x);c.scope='col';r.append(c)});h.append(r);
 BP.compara(P,A).forEach(f=>{const r=el('tr'),c=el('th','',f.t);c.scope='row';r.append(c,...f.c.filter((x,i)=>col[i]).map(x=>{const d=el('td');d.append(el('code','',x));return d}));b.append(r)});t.replaceChildren(h,b)}

/* ---- editar ---- */
const avisa=t=>{$('bpCopia').textContent='';setTimeout(()=>{$('bpCopia').textContent=t},30)};
function editor(h){caja.hidden=false;ed=BP_EDITOR.crea(h,{e:ED.e,b:ED.b,fijas:P.fijas,di:avisa,cambia:(b,f)=>{ED.hist.push(ED.b);if(ED.hist.length>50)ED.hist.shift();ED.b=b;propio();ed.foco(f)}})}
/** Vuelve a montar el programa propio con lo que hay en el editor. */
function propio(){P=BPE.programa(ED.e,ED.b);bCom.hidden=!ED.reto;bDes.disabled=!ED.hist.length;bVac.disabled=!ED.b.length;rehaz();direccion();$('bpResul')?.replaceChildren()}
function edita(e,b,a,reto){ED={e,b,hist:[],reto};P=BPE.programa(e,b);A=BP.ajustes(P,a);vis.add('bloques');botones();
 $('bpProg').value=reto?'reto:'+reto.id:'propio';if(!reto)$('bpProg').querySelector('[value=propio]').hidden=false;$('bpDesc').replaceChildren(...(reto?[]:[`Tu programa para el ${GR[e].toLowerCase()}. Añade, cambia y mueve bloques: el código se escribe solo en los demás lenguajes.`]));
 $('bpEdita').hidden=true;ponReto(reto);controles();propio()}
function ponReto(r){const c=$('bpReto');c.hidden=!r;if(!r){c.replaceChildren();return}
 const b=el('button','btn primary','Comprobar'),pi=el('details'),l=el('ul','bp-res');b.type='button';b.id='bpComp';l.id='bpResul';l.setAttribute('aria-live','polite');pi.append(el('summary','','Ver una pista'),el('p','',r.pista));
 b.addEventListener('click',()=>{const x=r.comprueba(ED.b);l.replaceChildren(...x.map(y=>el('li',y.ok?'si':'no',`${y.ok?'✓ Conseguido':'✗ Falta'}: ${y.t}`)),...(x.every(y=>y.ok)?[el('li','fin','¡Reto superado!')]:[]))});
 c.replaceChildren(el('h3','',r.t),el('p','',r.d),pi,b,l)}
const direccion=()=>{const u=new URL(location.href);u.searchParams.delete('programa');u.searchParams.delete('reto');u.hash='';if(ED){if(ED.reto)u.searchParams.set('reto',ED.reto.id);if(ED.hist.length||!ED.reto)u.hash='mio='+BPE.codifica(ED.e,ED.b,A)}else u.searchParams.set('programa',P.id);try{history.replaceState(null,'',u)}catch{}return u.href};
$('bpEdita').addEventListener('click',()=>{edita(P.e,BPE.deEjemplo(P,A),A);$('bpCods').querySelector('.bp-edi')?.scrollIntoView({block:'start'});$('bpCods').querySelector('.bp-edi select, .bp-edi input, .bp-edi button')?.focus({preventScroll:true})});
bDes.addEventListener('click',()=>{if(ED.hist.length){ED.b=ED.hist.pop();propio()}});bVac.addEventListener('click',()=>{ED.hist.push(ED.b);ED.b=[];propio()});
bCom.addEventListener('click',()=>{$('bpComp').click();$('bpResul').scrollIntoView({block:'center'})});$('bpEnlace').addEventListener('click',()=>{if(ED.reto&&!ED.hist.length)ED.hist.push(ED.b);portapapeles(direccion(),'Enlace copiado. Quien lo abra verá tu programa y podrá cambiar su copia.')});

/* ---- ejecutar ---- */
const ini=()=>({id:null,s:{luz:null,seg:0,x:0,y:0,r:0,choca:false,cal:false,temp:A.inicio??0},v:{}});
function marca(){const id=k<0?null:R.pasos[k].id;document.querySelectorAll('#bpCods [data-id]').forEach(e=>{const y=e.dataset.id===id;e.classList.toggle('on',y);if(y)e.setAttribute('aria-current','step');else e.removeAttribute('aria-current')})}
function dibuja(){const q=k<0?ini():R.pasos[k],n=R.pasos.length,fin=k===n-1,e=BP_ESCENAS[P.e](q.s,n?R.pasos:[q],k,A);
 $('bpScene').innerHTML=e.g;const g=$('bpScene').firstElementChild;g.setAttribute('role','img');g.setAttribute('aria-label',e.t);
 $('bpN').textContent=k<0?`${n} pasos`:`Paso ${k+1} de ${n}`;$('bpSay').textContent=k<0?n?'Pulsa «Paso siguiente» para empezar.':'El programa está vacío: añade un bloque.':q.di+(fin?R.corte?`. Se ha parado aquí: lleva ${n} pasos y no termina. ¿Falta «esperar» dentro de una repetición?`:'. Fin del programa.':'');
 $('bpVars').replaceChildren(...Object.entries(q.v).map(([a,b])=>el('span','pt-chip',`${a} = ${b}`)));$('bpPrev').disabled=k<0;$('bpNext').disabled=$('bpNext2').disabled=fin;$('bpMini').textContent=k<0?'Sin empezar':`${k+1}/${n} · ${q.di}`;$('bpRun').textContent=reloj?'❚❚ Pausa':fin?'▶ Repetir':'▶ Ejecutar';marca()}
function para(){clearInterval(reloj);reloj=0;$('bpSay').setAttribute('aria-live','polite')}
function sigue(){if(!R.pasos.length)return;if(k<R.pasos.length-1)k++;if(k===R.pasos.length-1)para();dibuja()}
function corre(){para();$('bpSay').setAttribute('aria-live','off');reloj=setInterval(sigue,+$('bpVel').value)}
$('bpVal').open=matchMedia('(min-width:701px)').matches;['bpNext','bpNext2'].forEach(i=>$(i).addEventListener('click',()=>{para();sigue()}));$('bpPrev').addEventListener('click',()=>{para();if(k>=0)k--;dibuja()});$('bpReset').addEventListener('click',()=>{para();k=-1;dibuja()});
$('bpRun').addEventListener('click',()=>{if(reloj){para();dibuja();return}if(!R.pasos.length)return;if(k===R.pasos.length-1)k=-1;corre();sigue()});$('bpVel').addEventListener('change',()=>{if(reloj)corre()});

/* ---- elegir ---- */
function rehaz(){para();R=BP.ejecuta(P,A);A=R.ajustes;k=-1;$('bpCopia').textContent='';escribe();tabla();dibuja()}
function controles(){$('bpVal').hidden=!P.p.length;$('bpAj').replaceChildren(...P.p.map(([n,t,mi,ma,,u])=>{const w=el('div'),l=el('label','',t+': '),o=el('output','',A[n]+u),r=el('input');r.type='range';r.id='bpA-'+n;r.min=mi;r.max=ma;r.step=1;r.value=A[n];l.htmlFor=r.id;o.htmlFor=r.id;l.append(o);
  r.addEventListener('input',()=>{A={...A,[n]:+r.value};o.textContent=r.value+u;r.setAttribute('aria-valuetext',r.value+u);rehaz();if(ED)direccion()});r.setAttribute('aria-valuetext',A[n]+u);w.append(l,r);return w}))}
function elige(id){ED=null;ponReto(null);$('bpEdita').hidden=false;P=PR.find(p=>p.id===id)||PR[0];$('bpProg').value=P.id;A=BP.ajustes(P);const d=$('bpDesc');d.replaceChildren(P.d+' ',el('b','','Se practica: '),P.i.toLowerCase()+'.');controles();rehaz()}
const reta=(id,m)=>{const r=BP_RETOS.find(x=>x.id===id);if(!r)return false;const p=m&&m.e===r.e?m:null;edita(r.e,BPE.lee(r.ini,r.e),p?p.A:{},r);if(p){ED.hist.push(ED.b);ED.b=p.b;propio()}return true};
let mio=null;   // el programa propio sigue disponible mientras la página está abierta
$('bpProg').addEventListener('change',()=>{const v=$('bpProg').value;if(ED&&!ED.reto)mio={e:ED.e,b:ED.b,A};if(v==='propio'&&mio)edita(mio.e,mio.b,mio.A);else if(!v.startsWith('reto:')||!reta(v.slice(5)))elige(v);direccion()});
const botones=()=>$('bpLeng').replaceChildren(...BP.LENG.map(([L,n])=>{const b=el('button','btn',n);b.type='button';b.setAttribute('aria-pressed',vis.has(L));b.addEventListener('click',()=>{if(vis.has(L)){if(vis.size===1||(ED&&L==='bloques'))return;vis.delete(L)}else vis.add(L);b.setAttribute('aria-pressed',vis.has(L));escribe();tabla()});return b}));botones();
function abre(){const h=/^#mio=([\w-]+)$/.exec(location.hash),m=h&&BPE.descodifica(h[1]),q=new URLSearchParams(location.search);if(reta(q.get('reto'),m))return;if(m)edita(m.e,m.b,m.A);else elige(q.get('programa'))}
addEventListener('hashchange',abre);abre();
})();
