/* Página del banco de programación: no guarda ni envía nada. Un programa propio viaja en la dirección, detrás de #, que no llega al servidor. */
(()=>{
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},PR=BP_PROGRAMAS;
const Q=new URLSearchParams(location.search),PLACAS={arduino:['arduino'],pico:['pico'],dos:['arduino','pico']},dePlaca=L=>PLACAS.dos.includes(L),lista=(Q.get('lenguajes')||'').split(',').filter(x=>BP.LENG.some(y=>y[0]===x));
/* placa: la que se compara con los demás lenguajes. La dice ?placa= o, si falta, la lista de lenguajes */
let placa=Object.hasOwn(PLACAS,Q.get('placa')||'')?Q.get('placa'):lista.includes('pico')?lista.includes('arduino')?'dos':'pico':'arduino',cambiada=false;
const hay=L=>!dePlaca(L)||PLACAS[placa].includes(L),lengs=()=>BP.LENG.filter(x=>hay(x[0])),pedidos=[...lista.filter(L=>!dePlaca(L)),...(lista.some(dePlaca)?PLACAS[placa]:[])];
let P=PR[0],A={},R=null,k=-1,reloj=0,ED=null,ed=null;const caja=$('bpPropio'),bDes=$('bpDes'),bVac=$('bpVacia'),bCom=$('bpComp2');   // ED: programa que se edita {e, b, f, hist, reto, w}; w: texto que se escribe {L, t, error}
const OPCION=['scratch','st'],TX=['python','arduino','pico','javascript'],NOM=Object.fromEntries(BP.LENG);
const vis=new Set(pedidos.length?pedidos:matchMedia('(min-width:900px)').matches?lengs().map(x=>x[0]).filter(x=>!OPCION.includes(x)):['bloques','python']);
const GR={semaforo:'Semáforo',robot:'Robot',termostato:'Termostato'};
for(const [e,n] of Object.entries(GR)){const g=el('optgroup');g.label=n;PR.filter(p=>p.e===e).forEach(p=>{const o=el('option','',p.t);o.value=p.id;g.append(o)});$('bpProg').append(g)}
{const g=el('optgroup');g.label='Retos';BP_RETOS.forEach((r,i)=>{const o=el('option','',`Reto ${i+1} · ${r.t}`);o.value='reto:'+r.id;g.append(o)});const m=el('option','','Mi programa');m.value='propio';m.hidden=true;$('bpProg').append(g,m)}

/* ---- escribir el programa ---- */
const CL={cmd:'ord',set:'dat',say:'dat',rep:'ctl',while:'ctl',if:'dec',fn:'fun'};
function bloques(){const T=new Map(BP.lineas(P,'bloques',A).filter(l=>l.id).map(l=>[l.id,l.t.trim()])),caja=el('div','bp-blo');
 const pon=(b,d)=>b.forEach(s=>{const x=el('div','bp-b '+CL[s.k]),h=el('div','bp-h',T.get(s.id));h.dataset.id=s.id;x.append(h);
  if(s.b){const y=el('div','bp-in');pon(s.b,y);x.append(y)}if(s.z){x.append(el('div','bp-h','si no'));const y=el('div','bp-in');pon(s.z,y);x.append(y)}d.append(x)});
 pon(BP.prog(P),caja);return caja}
function texto(L){const c=el('ol','bp-cod');BP.lineas(P,L,A).forEach(l=>{const i=el('li','',l.t||' ');if(l.id)i.dataset.id=l.id;c.append(i)});return c}
/** Bloques de Scratch: el dibujo y, debajo, lo mismo en texto. Si el dibujo no se puede descargar, queda el texto abierto. */
function scratch(){const o=el('div'),d=el('details'),m=el('div','bp-sc');m.tabIndex=0;m.setAttribute('role','region');m.setAttribute('aria-label','Dibujo de los bloques de Scratch');d.append(el('summary','','Leer los bloques en texto'),texto('scratch'));
 const pinta=()=>{const g=BPS.dibuja(P,A);g.setAttribute('role','img');g.setAttribute('aria-label',`${P.t}, con bloques de Scratch. Debajo está escrito en texto.`);const f=el('span','bp-fle','▶');f.hidden=true;f.setAttribute('aria-hidden','true');m.replaceChildren(f,g)};
 if(window.scratchblocks)pinta();else{m.append(el('p','bp-nota','Preparando el dibujo…'));BPS.carga().then(ok=>{if(!m.isConnected)return;if(ok){pinta();marca()}else{m.replaceChildren(el('p','bp-nota','El dibujo no se ha podido descargar. Aquí tienes los bloques en texto.'));d.open=true}})}
 o.append(m,el('p','bp-nota','Los bloques rosas no vienen con Scratch: son bloques propios, de «Mis bloques». Lo que ve el escenario, como el sitio libre o la temperatura, está en variables.'));
 const b=el('button','btn','Descargar para Scratch (.sb3)'),w=el('a','','Abrir Scratch');b.type='button';b.id='bpSb3';b.addEventListener('click',()=>{const a=el('a');a.href=URL.createObjectURL(new Blob([BPSB3.archivo(P,A)],{type:'application/x.scratch.sb3'}));a.download=BPSB3.nombre(P);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);$('bpCopia').textContent=`Archivo ${a.download} descargado. En Scratch, ábrelo con Archivo → Cargar desde tu ordenador.`});
 w.href='https://scratch.mit.edu/projects/editor/';w.target='_blank';w.rel='noopener noreferrer';const n=el('p','bp-nota','Para seguir el programa en Scratch, descárgalo y allí elige Archivo → Cargar desde tu ordenador. Hace falta un ordenador o una tableta. ');n.append(w);o.append(b,n,d);return o}
function articulo(L,n){const a=el('article','bp-l'),cab=el('div','bp-cab');a.dataset.l=L;cab.append(el('h3','',n));a.append(cab);const W=ED&&ED.w&&ED.w.L===L;
 if(TX.includes(L)){const b=el('button','btn bp-escr',W?'Terminar de escribir':`Escribir en ${L==='pico'?'MicroPython':n.replace(' (C++)','')}`);b.type='button';b.addEventListener('click',()=>W?termina():empieza(L));cab.append(b)}
 if(L==='bloques'&&ED){a.classList.add('bp-edi');a.classList.toggle('bp-par',Boolean(ED.w));const h=el('div');cab.append(modos());a.append(h);if(modo==='arrastrar')arrastra(h);else editor(h);return a}
 if(W){a.classList.add('bp-edi','bp-par');a.append(escritor())}else a.append(L==='bloques'?bloques():L==='scratch'?scratch():texto(L));if(L==='scratch')return a;
 if(L==='st'){a.append(el('p','bp-nota',BP.conST(P)?'Un autómata repite el programa entero en cada ciclo, muchas veces por segundo. Por eso no se para a esperar: cada bloque es un paso del CASE y el tiempo lo cuenta un temporizador TON.':'El robot no tiene versión en ST: aquí solo hay programas para entradas y salidas de un autómata. Elige un semáforo o un termostato.'));if(!BP.conST(P))return a}
 if(L!=='bloques'){const d=el('details'),pre=el('pre','',BP.apoyo(P,L,A).join('\n'));pre.tabIndex=0;d.append(el('summary','','Ver las órdenes de apoyo'),pre);const b=el('button','btn bp-copiar','Copiar el programa completo');b.type='button';b.addEventListener('click',()=>copia(L,n));if(L!=='st')a.append(d);a.append(b);if((L==='arduino'||L==='pico')&&P.e!=='robot'){const x=el('a','btn','Abrir en el banco electrónico');x.href=banco(L);x.target='_blank';x.rel='noopener';x.id=L==='pico'?'bpBancoPico':'bpBanco';a.append(' ',x,el('p','bp-nota',P.e==='semaforo'?'Allí el semáforo son tres LED y el botón lo pulsas tú mientras funciona.':`Allí el calefactor es ${L==='pico'?'el LED de la placa':'un LED'} y la temperatura se cambia con un potenciómetro.`))}if(L==='pico'&&P.e!=='robot')a.append(' ',...montaje())}return a}
/** Versión para montarla con una Pico de verdad y cómo se conecta. */
function montaje(){const b=el('button','btn','Copiar para montarlo'),d=el('details'),l=el('ul','bp-dif'),N=BP.PINES;b.type='button';b.id='bpMonta';b.addEventListener('click',()=>portapapeles(BP.completo(P,'pico',A,true),`Programa copiado para la Pico, con ${P.e==='semaforo'?'el botón':'el sensor'} de verdad.`));
 [...(P.e==='semaforo'?[`LED verde en GP${N.verde}, ámbar en GP${N.ambar} y rojo en GP${N.rojo}. Cada uno, con su resistencia de 330 Ω hasta GND y la pata larga hacia el pin.`,`Botón entre GP${N.boton} y GND. No necesita resistencia: el programa activa la de la placa.`]:['El calefactor es el LED de la propia placa.',`Potenciómetro de 10 kΩ que hace de sensor: los extremos, a 3V3 y GND; el cursor, a GP${N.sensor}.`]),
  'Los pines trabajan a 3,3 V, no a 5 V como en Arduino Uno: conectar 5 V a un pin GP puede estropear la placa.','Haz las conexiones con la placa desenchufada. Este montaje no se ha probado con una Pico real: pruébalo antes de usarlo en clase.'].forEach(t=>l.append(el('li','',t)));
 d.append(el('summary','','Cómo se conecta'),l);return [b,d]}
/** Dibuja los lenguajes. Mientras se escribe, el cuadro de texto se queda donde está. */
function escribe(){caja.hidden=!ED;const v=BP.LENG.filter(([L])=>vis.has(L)),c=$('bpCods'),W=ED&&ED.w&&c.querySelector(`.bp-l[data-l=${ED.w.L}] .bp-ta`)?ED.w.L:null;
 const G=hayArr();
 if((W||G)&&[...c.children].map(x=>x.dataset.l).join()===v.map(x=>x[0]).join()){v.forEach(([L,n],i)=>{if(L!==W&&!(G&&L==='bloques'))c.children[i].replaceWith(articulo(L,n))});if(W){c.querySelectorAll(`.bp-l[data-l=${W}] pre:not(.bp-num)`).forEach(p=>{p.textContent=BP.apoyo(P,W,A).join('\n')});const x=$(W==='pico'?'bpBancoPico':'bpBanco'),p=c.querySelector('.bp-tx');if(x&&(W==='pico'||W==='arduino'))x.href=banco(W);if(p.dataset.f!==ED.f.map(q=>q.n).join())p.replaceWith(piezasTexto());numeros()}}else c.replaceChildren(...v.map(([L,n])=>articulo(L,n)));if(hayArr())arr.pon(ED.b,ED.f);marca()}
const copia=(L,n)=>portapapeles(BP.completo(P,L,A),`Programa en ${n} copiado${L==='st'?'':', con sus órdenes de apoyo'}.`);
/** Dirección del banco electrónico con el circuito y el programa, que va detrás de # y no llega al servidor. */
const banco=L=>`../../poc/tin1-electronics/?montaje=${L==='pico'?'pico':'prog'}-${P.e}#codigo=`+btoa(String.fromCharCode(...new TextEncoder().encode(BP.completo(P,L,A,true)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
async function portapapeles(t,bien){let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{const x=el('textarea');x.value=t;document.body.append(x);x.select();try{ok=document.execCommand('copy')}catch{}x.remove()}
 $('bpCopia').textContent=ok?bien:'No se ha podido copiar en este navegador.'}
function tabla(){const t=$('bpTabla'),h=el('thead'),r=el('tr'),b=el('tbody');const col=BP.LENG.map(x=>hay(x[0])&&(!OPCION.includes(x[0])||vis.has(x[0])));['Para…',...BP.LENG.filter((x,i)=>col[i]).map(x=>x[1])].forEach(x=>{const c=el('th','',x);c.scope='col';r.append(c)});h.append(r);
 BP.compara(P,A).forEach(f=>{const r=el('tr'),c=el('th','',f.t);c.scope='row';r.append(c,...f.c.map((x,i)=>{const d=el('td'),y=el('code','',x);y.dataset.l=BP.LENG[i][0];d.append(y);return d}).filter((x,i)=>col[i]));b.append(r)});t.replaceChildren(h,b)}

/* ---- editar ---- */
/* escribir: el texto se lee a cada cambio; con un error, lo demás guarda la última versión correcta */
const lineasDe=()=>{const m=new Map(),w=b=>b.forEach(s=>{if(s.ln)m.set(s.id,s.ln);if(s.b)w(s.b);if(s.z)w(s.z)});w(BP.prog(P));BP.funs(P).forEach(q=>w(q.b));return m};
const generado=L=>BP.lineas(P,L,A).map(x=>x.t).join('\n');
function empieza(L){if(!ED)edita(P.e,BPE.deEjemplo(P,A),[],A);vis.add(L);ED.w={L,t:generado(L),error:null};relee();botones();$('bpCods').replaceChildren();escribe();const t=area();t.closest('.bp-l').scrollIntoView({block:'start'});t.focus({preventScroll:true});const i=finPrograma(t.value,L);t.setSelectionRange(i,i)}
function termina(){const w=ED.w;ED.w=null;escribe();if(w.error)avisa('El texto tenía un error: se ha quedado la última versión correcta.');$('bpCods').querySelector(`.bp-l[data-l=${w.L}] .bp-escr`)?.focus()}
/** Cuadro donde se escribe: CodeMirror o, si no se ha podido cargar, un cuadro de texto. Los dos se usan igual. */
const area=()=>{const g=$('bpCods').querySelector('.bp-ta');return g&&(g.cuadro||g.querySelector('textarea'))};
/** Pone en cada instrucción la línea del texto en la que está, sin cambiar el programa. */
function relee(){const r=BPL.lee(ED.w.t,ED.w.L,ED.e);if(!r.error){ED.b=r.b;ED.f=r.f;P=BPE.programa(ED.e,ED.b,ED.f)}return r}
function numeros(){const n=$('bpCods').querySelector('.bp-num'),t=area();if(!t)return;if(!n)t.error(ED.w.error?ED.w.error.n:0);else{const N=t.value.split('\n').length;t.rows=Math.max(8,N+1);n.replaceChildren(...Array.from({length:N},(_,i)=>{const x=el('span','',String(i+1));if(ED.w.error&&ED.w.error.n===i+1)x.className='mal';return x}));t.setAttribute('aria-invalid',Boolean(ED.w.error))}
 const e=$('bpErr'),m=ED.w.error;e.className='bp-err'+(m?' mal':'');const y=m?`Línea ${m.n}: ${m.m}`:'✓ El código se entiende.';if(e.firstChild.textContent!==y)e.firstChild.textContent=y;e.lastChild.textContent=m?'Mientras tanto, los bloques y los demás lenguajes guardan la última versión correcta.':''}
const programa=()=>{const w=ED.w;clearTimeout(espera);espera=setTimeout(()=>{if(ED&&ED.w===w)cambiado()},350)};
/** Al pulsar Intro: la misma sangría que la línea de antes, y un paso más si abre un bloque. */
const sangria=(antes,L)=>{const l=antes.slice(antes.lastIndexOf('\n')+1);return l.match(/^ */)[0]+(/[:{]\s*$/.test(l)?uni(L):'')};
function cambiado(){const w=ED.w,t=area().value,antes=w.bien;w.t=t;const r=BPL.lee(t,w.L,ED.e);w.error=r.error||null;if(r.error){numeros();marca();return}
 if(JSON.stringify([BPE.listas(r.b),r.f.map(q=>[q.n,BPE.listas(q.b)])])!==JSON.stringify([BPE.listas(ED.b),ED.f.map(q=>[q.n,BPE.listas(q.b)])]))apunta(antes);w.bien=t;ED.b=r.b;ED.f=r.f;propio()}
let espera=0;
/** Paleta del texto. Se rehace cuando cambian las funciones, que también son bloques. */
function piezasTexto(){const f=ED.f.map(q=>q.n),p=BP_EDITOR.paleta(ED.e,f,mete,{c:'bp-fija bp-tx',rot:'Bloques predefinidos: escriben su código',k:'tx',grupos:true,lleno:f.length>=BPE.FUNCIONES});p.dataset.f=f.join();return p}
function escritor(){const w=ED.w,c=el('div'),g=el('div','bp-ta'),n=el('pre','bp-num'),t=el('textarea'),e=el('div','bp-err');n.setAttribute('aria-hidden','true');w.bien=w.bien??w.t;t.value=w.t;t.wrap='off';t.spellcheck=false;for(const [k,v] of [['autocapitalize','off'],['autocomplete','off'],['autocorrect','off'],['aria-label',`Programa en ${NOM[w.L]}`],['aria-describedby','bpErr']])t.setAttribute(k,v);
 e.id='bpErr';e.setAttribute('role','status');e.append(el('p','',' '),el('p','bp-nota',''));
 t.addEventListener('input',()=>{w.t=t.value;programa();const N=t.value.split('\n').length;if(n.children.length!==N)numeros()});t.addEventListener('scroll',()=>{n.scrollTop=t.scrollTop});
 t.addEventListener('keydown',ev=>{if(ev.key!=='Enter'||ev.isComposing||ev.ctrlKey||ev.metaKey||ev.altKey||t.selectionStart!==t.selectionEnd)return;const s=sangria(t.value.slice(0,t.selectionStart),w.L);if(!s)return;ev.preventDefault();t.setRangeText('\n'+s,t.selectionStart,t.selectionEnd,'end');t.dispatchEvent(new Event('input'))});
 g.append(n,t);c.append(el('h4','','Bloques predefinidos'),piezasTexto(),el('p','bp-aqui','Al tocar uno, su código se escribe debajo de la línea del cursor.'),g,e);queueMicrotask(()=>{numeros();marca()});
 EDITOR.carga().then(si=>{if(!si||!g.isConnected||!ED||ED.w!==w)return;const foco=document.activeElement===t,a=t.selectionStart,b=t.selectionEnd;g.replaceChildren();g.cuadro=EDITOR.crea(g,{texto:t.value,L:BP.esPy(w.L)?'python':w.L,paso:uni(w.L),rotulo:`Programa en ${NOM[w.L]}`,error:'bpErr',intro:x=>sangria(x,w.L),cambia:x=>{w.t=x;programa()}});if(foco)g.cuadro.focus({preventScroll:true});g.cuadro.setSelectionRange(a,b);numeros();marca()});return c}
const uni=L=>BP.esPy(L)?'    ':'  ';
/** Sitio donde sigue el programa: al final en Python; antes de la llave que cierra setup() o programa() en los otros. */
function finPrograma(t,L){if(BP.esPy(L))return t.length;const i=t.search(L==='arduino'?/^void\s+setup\b/m:/^async\s+function\s+programa\b/m),j=i<0?-1:t.indexOf('\n}',i);return j<0?t.length:j}
/** Escribe el código de un bloque predefinido debajo de la línea del cursor. */
function mete(k,dato){const t=area(),L=ED.w.L,py=BP.esPy(L),u=uni(L),H='bp_hueco';clearTimeout(espera);let v=t.value,pos=t.selectionStart;const di=el=>v.slice(v.lastIndexOf('\n',el-1)+1,(v.indexOf('\n',el)+1||v.length+1)-1);
 const hay=n=>new RegExp(`\\b${n}\\b`).test(v),vs=BPE.variables(ED.b,ED.f).filter(hay),dt=vs[vs.length-1]||'dato';let x;
 if(k==='grupo')x=BPE.lee(dato,ED.e);else if(k==='nueva'||k==='n'){let n=dato;if(k==='nueva'){n='mi_funcion';for(let j=2;hay(n);j++)n='mi_funcion'+j;
   const def=py?`def ${n}():\n${u}pass\n\n`:`${L==='arduino'?'void':'async function'} ${n}() {\n${u}\n}\n\n`;let i;if(py){const m=/^(?!\s*$|\s*#|[A-Za-z_]\w*\s*=\s*-?\d+\s*(?:#.*)?$|def\b|\s)/m.exec(v);i=m?m.index:v.length;if(!m&&v&&!v.endsWith('\n')){v+='\n';i=v.length}}else{i=v.search(L==='arduino'?/^void\s+setup\b/m:/^async\s+function\s+programa\b/m);if(i<0)i=0}
   v=v.slice(0,i)+def+v.slice(i);if(pos>=i)pos+=def.length}x=[{k:'fn',n}]}
 else{x=[BPE.nueva(k,ED.e,dt)];if((k==='u'||k==='o')&&!hay(dt))x.unshift(BPE.nueva('d',ED.e,dt))}
 const puestos=new Set(),contador=()=>{let c=['i','j','k','n','m'].find(y=>!hay(y)&&!puestos.has(y));for(let j=2;!c;j++)if(!hay('i'+j)&&!puestos.has('i'+j))c='i'+j;puestos.add(c);return c};   // un contador que no esté ya en el texto
 const llena=b=>b.map(s=>s.b?{...s,...(s.k==='rep'?{v:contador()}:{}),b:s.b.length?llena(s.b):[{k:'fn',n:H}],...(s.z?{z:s.z.length?llena(s.z):[{k:'fn',n:H}]}:{})}:s);
 if(!py&&!/^\s+\S|[{]\s*$|^\s+$/.test(di(pos)))pos=finPrograma(v,L);
 let l=di(pos),ini=v.lastIndexOf('\n',pos-1)+1,fin=ini+l.length;const usada=/^\s*(?:pass)?\s*$/.test(l),s=l.match(/^ */)[0]+(!usada&&/[:{]\s*(?:#.*|\/\/.*)?$/.test(l)?u:'');
 const ls=BP.trozo(llena(x),L,0,[...v.matchAll(/[A-Za-z_]\w*/g)].map(m=>m[0])).map(q=>{const w=q.match(/^ */)[0],r=q.trim();return s+w+(r.includes(H)?(py?'pass':''):r)}),tx=ls.join('\n');
 v=usada?v.slice(0,ini)+tx+v.slice(fin):v.slice(0,fin)+'\n'+tx+v.slice(fin);const a=usada?ini:fin+1,h=ls.findIndex(q=>py?q.trim()==='pass':!q.trim());let d=a+tx.length,z=d;if(h>=0){z=a+ls.slice(0,h+1).join('\n').length;d=py?z-4:z}
 t.value=v;t.focus();t.setSelectionRange(d,z);cambiado()}
const apunta=t=>{ED.hist.push({b:ED.b,f:ED.f,w:ED.w&&{L:ED.w.L,t:t??ED.w.t}});if(ED.hist.length>50)ED.hist.shift()};
const avisa=t=>{$('bpCopia').textContent='';setTimeout(()=>{$('bpCopia').textContent=t},30)};
/* arrastrar: la zona de Blockly se crea una vez y se conserva mientras se edita el mismo escenario */
let arr=null,modo=Q.get('bloques')==='botones'?'botones':'arrastrar';
/** Botones para cambiar entre arrastrar y los botones. */
function modos(){const g=el('div','bp-modo');g.setAttribute('role','group');g.setAttribute('aria-label','Cómo se ponen los bloques');[['arrastrar','Arrastrar'],['botones','Con botones']].forEach(([m,t])=>{const b=el('button','btn',t);b.type='button';b.dataset.m=m;b.setAttribute('aria-pressed',modo===m);b.addEventListener('click',()=>{if(modo===m)return;modo=m;escribe();$('bpCods').querySelector(`.bp-modo [data-m=${m}]`)?.focus()});g.append(b)});return g}
function arrastra(h){if(window.Blockly){if(!arr||arr.e!==ED.e)arr=BP_ARRASTRA.crea({e:ED.e,di:avisa,deshaz:()=>bDes.click(),cambia:(b,f)=>{apunta();ED.b=b;ED.f=f;ED.aqui=null;copiaTexto();propio()}});h.append(arr.host);return}
 h.append(el('p','bp-nota','Preparando los bloques…'));BP_ARRASTRA.carga().then(si=>{if(!si&&modo==='arrastrar'){modo='botones';avisa('Los bloques para arrastrar no se han podido descargar. Puedes seguir con los botones.')}if(h.isConnected)escribe()})}
const hayArr=()=>Boolean(ED&&arr&&arr.e===ED.e&&modo==='arrastrar'&&arr.host.isConnected);
function editor(h){ed=BP_EDITOR.crea(h,{e:ED.e,b:ED.b,f:ED.f,ini:P.b.slice(0,P.fijas).map(x=>x.v),aqui:ED.aqui,di:avisa,cambia:(b,f,foco,aqui)=>{const m=BPE.falla(b,f);if(m){avisa(m.m);escribe();ed.foco(foco);return}apunta();ED.b=b;ED.f=f;ED.aqui=aqui||null;copiaTexto();propio();ed.foco(foco)}})}
/** Los bloques han cambiado: el texto que se estaba escribiendo se vuelve a sacar de ellos. */
function copiaTexto(t){if(!ED.w)return;P=BPE.programa(ED.e,ED.b,ED.f);const w=ED.w;w.t=t??generado(w.L);w.bien=w.t;w.error=null;relee();const a=area();if(a)a.value=w.t}
/** Vuelve a montar el programa propio con lo que hay en el editor. */
function propio(){P=BPE.programa(ED.e,ED.b,ED.f);bCom.hidden=!ED.reto;bDes.disabled=!ED.hist.length;bVac.disabled=!ED.b.length&&!ED.f.length;rehaz();direccion();$('bpResul')?.replaceChildren()}
function edita(e,b,f,a,reto){ED={e,b,f,hist:[],reto,w:null};P=BPE.programa(e,b,f);A=BP.ajustes(P,a);vis.add('bloques');botones();
 $('bpProg').value=reto?'reto:'+reto.id:'propio';if(!reto)$('bpProg').querySelector('[value=propio]').hidden=false;$('bpDesc').replaceChildren(...(reto?[]:[`Tu programa para el ${GR[e].toLowerCase()}. Usa los bloques o escribe el código en Python, Arduino, MicroPython o JavaScript: lo demás cambia solo.`]));
 $('bpEdita').hidden=$('bpEscribe').hidden=true;ponReto(reto);controles();propio()}
function ponReto(r){const c=$('bpReto');c.hidden=!r;if(!r){c.replaceChildren();return}
 const b=el('button','btn primary','Comprobar'),pi=el('details'),l=el('ul','bp-res');b.type='button';b.id='bpComp';l.id='bpResul';l.setAttribute('aria-live','polite');pi.append(el('summary','','Ver una pista'),el('p','',r.pista));
 b.addEventListener('click',()=>{const x=r.comprueba(ED.b,ED.f);l.replaceChildren(...x.map(y=>el('li',y.ok?'si':'no',`${y.ok?'✓ Conseguido':'✗ Falta'}: ${y.t}`)),...(x.every(y=>y.ok)?[el('li','fin','¡Reto superado!')]:[]))});
 c.replaceChildren(el('h3','',r.t),el('p','',r.d),pi,b,l)}
const direccion=()=>{const u=new URL(location.href);u.searchParams.delete('programa');u.searchParams.delete('reto');u.hash='';if(ED){if(ED.reto)u.searchParams.set('reto',ED.reto.id);if(ED.hist.length||!ED.reto)u.hash='mio='+BPE.codifica(ED.e,ED.b,A,ED.f)}else u.searchParams.set('programa',P.id);if(cambiada)u.searchParams.set('placa',placa);try{history.replaceState(null,'',u)}catch{}return u.href};
$('bpEdita').addEventListener('click',()=>{edita(P.e,BPE.deEjemplo(P,A),[],A);$('bpCods').querySelector('.bp-edi')?.scrollIntoView({block:'start'});$('bpCods').querySelector('.bp-edi .bp-raiz select, .bp-edi .bp-raiz input, .bp-edi .bp-raiz button')?.focus({preventScroll:true})});
$('bpEscribe').addEventListener('click',()=>empieza(TX.find(L=>vis.has(L))||'python'));
bDes.addEventListener('click',()=>{const h=ED.hist.pop();if(!h)return;clearTimeout(espera);ED.b=h.b;ED.f=h.f;ED.aqui=null;copiaTexto(ED.w&&h.w&&h.w.L===ED.w.L?h.w.t:undefined);propio()});bVac.addEventListener('click',()=>{apunta();ED.b=[];ED.f=[];ED.aqui=null;copiaTexto();propio()});
bCom.addEventListener('click',()=>{$('bpComp').click();$('bpResul').scrollIntoView({block:'center'})});$('bpEnlace').addEventListener('click',()=>{if(ED.w&&ED.w.error){avisa('Corrige antes el error del código: el enlace lleva la última versión correcta.');return}if(ED.reto&&!ED.hist.length)apunta();portapapeles(direccion(),'Enlace copiado. Quien lo abra verá tu programa y podrá cambiar su copia.')});

/* ---- ejecutar ---- */
const ini=()=>({id:null,s:{luz:null,seg:0,x:0,y:0,r:0,choca:false,cal:false,temp:A.inicio??0},v:{}});
/** La flecha del dibujo de Scratch, a la altura del bloque que acaba de ejecutarse. */
function flecha(){const m=document.querySelector('.bp-sc'),f=m&&m.querySelector('.bp-fle');if(!f)return;const g=m.querySelector('g.on');f.hidden=!g;if(g)f.style.top=g.getBoundingClientRect().top-m.getBoundingClientRect().top+m.scrollTop+'px'}
function marca(){const id=k<0?null:R.pasos[k].id;document.querySelectorAll('#bpCods [data-id]').forEach(e=>{const y=e.dataset.id===id;e.classList.toggle('on',y);if(y)e.setAttribute('aria-current','step');else e.removeAttribute('aria-current')});flecha();if(hayArr())arr.marca(id);
 if(!ED||!ED.w)return;const n=$('bpCods').querySelector('.bp-num'),l=id===null||ED.w.error?0:lineasDe().get(id)||0;if(n)[...n.children].forEach((x,i)=>x.classList.toggle('aho',i+1===l));else area()?.ahora(l)}
/* esperas: al ejecutar, un paso que dura segundos se ve segundo a segundo. van: segundos que lleva esa espera, o -1 */
let van=-1;
const antes=()=>k>0?R.pasos[k-1].s:ini().s,dura=()=>k<0?0:R.pasos[k].s.seg-antes().seg;
/** Paso que se ve ahora: el del programa o, a mitad de una espera, uno intermedio. */
function vista(){const q=R.pasos[k];if(van<0)return q;const a=antes(),n=dura();return {...q,di:`${q.di}: ${van===n?'terminado':`queda${n-van===1?'':'n'} ${n-van} s`}`,s:{...q.s,seg:a.seg+van,temp:a.temp+(q.s.temp-a.temp)*van/n}}}
function dibuja(){const q=k<0?ini():vista(),n=R.pasos.length,fin=k===n-1&&van<0,pasos=van<0?R.pasos:[...R.pasos.slice(0,k),q,...R.pasos.slice(k)],e=BP_ESCENAS[P.e](q.s,n?pasos:[q],k,A);
 $('bpScene').innerHTML=e.g;const g=$('bpScene').firstElementChild;g.setAttribute('role','img');g.setAttribute('aria-label',e.t);
 $('bpN').textContent=k<0?`${n} pasos`:`Paso ${k+1} de ${n}`;$('bpSay').textContent=k<0?n?'Pulsa «Paso siguiente» para empezar.':'El programa está vacío: añade un bloque.':q.di+(fin?R.corte?R.motivo==='grande'?'. Se ha parado aquí: un número pasa de 32 767, y en un Arduino Uno no cabe.':R.motivo==='espera'?'. Se ha parado aquí: no se puede esperar un número negativo de segundos.':P.e==='robot'?`. Se ha parado aquí: lleva ${n} pasos y no termina. Revisa la condición de la repetición.`:`. Se ha parado aquí: lleva ${n} pasos y no termina. ¿Falta «esperar» dentro de una repetición?`:'. Fin del programa.':'');
 $('bpVars').replaceChildren(...Object.entries(q.v).map(([a,b])=>el('span','pt-chip',`${a} = ${b}`)));$('bpPrev').disabled=k<0;$('bpNext').disabled=$('bpNext2').disabled=fin;$('bpMini').textContent=k<0?'Sin empezar':`${k+1}/${n} · ${q.di}`;$('bpRun').textContent=reloj?'❚❚ Pausa':fin?'▶ Repetir':'▶ Ejecutar';marca()}
function para(){clearTimeout(reloj);reloj=0;$('bpSay').setAttribute('aria-live','polite')}
function sigue(){van=-1;if(!R.pasos.length)return;if(k<R.pasos.length-1)k++;dibuja()}
/** Ejecutar: los pasos duran lo que marca la velocidad; las esperas, sus segundos (en «Rápida», cinco veces menos). */
function corre(){para();$('bpSay').setAttribute('aria-live','off');const v=+$('bpVel').value;reloj=setTimeout(avanza,van<0?v:v<500?200:1000)}
function avanza(){if(van>=0&&van<dura()-1){van++;corre();dibuja();return}
 van=-1;if(k===R.pasos.length-1){para();dibuja();return}k++;if(dura()>0)van=0;if(k===R.pasos.length-1&&van<0)para();else corre();dibuja()}
$('bpVal').open=matchMedia('(min-width:701px)').matches;['bpNext','bpNext2'].forEach(i=>$(i).addEventListener('click',()=>{para();sigue()}));$('bpPrev').addEventListener('click',()=>{para();van=-1;if(k>=0)k--;dibuja()});$('bpReset').addEventListener('click',()=>{para();van=-1;k=-1;dibuja()});
$('bpRun').addEventListener('click',()=>{if(reloj){para();dibuja();return}if(!R.pasos.length)return;if(van>=0){corre();dibuja();return}if(k===R.pasos.length-1)k=-1;avanza()});$('bpVel').addEventListener('change',()=>{if(reloj)corre()});

/* ---- elegir ---- */
function rehaz(){para();R=BP.ejecuta(P,A);A=R.ajustes;k=van=-1;$('bpCopia').textContent='';escribe();tabla();dibuja()}
function controles(){$('bpVal').hidden=!P.p.length;$('bpAj').replaceChildren(...P.p.map(([n,t,mi,ma,,u])=>{const w=el('div'),l=el('label','',t+': '),o=el('output','',A[n]+u),r=el('input');r.type='range';r.id='bpA-'+n;r.min=mi;r.max=ma;r.step=1;r.value=A[n];l.htmlFor=r.id;o.htmlFor=r.id;l.append(o);
  r.addEventListener('input',()=>{A={...A,[n]:+r.value};o.textContent=r.value+u;r.setAttribute('aria-valuetext',r.value+u);rehaz();if(ED)direccion()});r.setAttribute('aria-valuetext',A[n]+u);w.append(l,r);return w}))}
function elige(id){ED=null;ponReto(null);$('bpEdita').hidden=$('bpEscribe').hidden=false;P=PR.find(p=>p.id===id)||PR[0];$('bpProg').value=P.id;A=BP.ajustes(P);const d=$('bpDesc');d.replaceChildren(P.d+' ',el('b','','Se practica: '),P.i.toLowerCase()+'.');controles();rehaz()}
const reta=(id,m)=>{const r=BP_RETOS.find(x=>x.id===id);if(!r)return false;const p=m&&m.e===r.e?m:null;edita(r.e,BPE.lee(r.ini,r.e),[],p?p.A:{},r);if(p){apunta();ED.b=p.b;ED.f=p.f;propio()}return true};
let mio=null;   // el programa propio sigue disponible mientras la página está abierta
$('bpProg').addEventListener('change',()=>{const v=$('bpProg').value;if(ED&&!ED.reto)mio={e:ED.e,b:ED.b,f:ED.f,A};if(v==='propio'&&mio)edita(mio.e,mio.b,mio.f,mio.A);else if(!v.startsWith('reto:')||!reta(v.slice(5)))elige(v);direccion()});
const botones=()=>$('bpLeng').replaceChildren(...lengs().map(([L,n])=>{const b=el('button','btn',n);b.type='button';b.setAttribute('aria-pressed',vis.has(L));b.addEventListener('click',()=>{if(vis.has(L)){if(vis.size===1||(ED&&L==='bloques')||(ED&&ED.w&&ED.w.L===L))return;vis.delete(L)}else vis.add(L);b.setAttribute('aria-pressed',vis.has(L));escribe();tabla()});return b}));botones();
$('bpPlaca').value=placa;$('bpPlaca').addEventListener('change',()=>{placa=$('bpPlaca').value;cambiada=true;if(ED&&ED.w&&!hay(ED.w.L))termina();PLACAS.dos.forEach(L=>vis.delete(L));PLACAS[placa].forEach(L=>vis.add(L));botones();escribe();tabla();direccion()});
function abre(){const h=/^#mio=([\w-]+)$/.exec(location.hash),m=h&&BPE.descodifica(h[1]),q=new URLSearchParams(location.search);if(reta(q.get('reto'),m))return;if(m)edita(m.e,m.b,m.f,m.A);else elige(q.get('programa'))}
addEventListener('hashchange',abre);abre();
})();
