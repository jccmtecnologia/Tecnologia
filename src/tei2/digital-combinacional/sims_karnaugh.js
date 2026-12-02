/* ===== Simulación 4 · Mapas de Karnaugh: agrupa tú y se comprueba ===== */
(function(){
let n=4,tt=[],sel=new Set(),groups=[],mode='grp',showSol=false;
const vsOf=()=>DL.VS.slice(0,n),full=()=>(1<<n)-1;
function rnd(withX){const N=1<<n;for(let t=0;t<50;t++){tt=Array.from({length:N},()=>{const r=Math.random();return withX&&r<.14?'x':r<.5?1:0});const s=LG.split(tt);if(s.ones.length>=2&&s.zeros.length>=2)break}}
function fromSum(){const m=DL.ints($('kaM').value),d=DL.ints($('kaD').value)||[],N=1<<n;
 if(!m||m.some(k=>k>=N)||d.some(k=>k>=N)){$('kaMsg').innerHTML=`<span class="edko">Escribe los mintérminos separados por comas, entre 0 y ${N-1}.</span>`;return false}
 tt=Array.from({length:N},(_,k)=>m.includes(k)?1:d.includes(k)?'x':0);return true}
function fresh(){const src=$('kaSrc').value;$('kaSumBox').hidden=src!=='sum';if(src==='sum'){if(!fromSum())return}else rnd(src==='rndx');sel.clear();groups=[];showSol=false;$('kaMsg').innerHTML='';$('kaUserMsg').innerHTML='';$('kaUser').value='';draw()}
const sol=()=>{const s=LG.split(tt);return LG.minimize(s.ones,s.dcs,n)};
function info(){const s=LG.split(tt),c=LG.canon(tt,vsOf(),true);$('kaInfo').innerHTML=`F = ${c.sigma}`}
function grpList(){const vs=vsOf();$('kaGroups').innerHTML=groups.length?`<div class="grpl">${groups.map((g,i)=>`<span style="border-color:${FIG.GC[i%FIG.GC.length]}">${LG.cubeTerm(g,vs,true)} <button class="btn" type="button" data-del="${i}" aria-label="Quitar el grupo ${i+1}" style="padding:0 6px;min-height:24px">×</button></span>`).join('')}</div><p>Tu expresión: <b>F = ${LG.sopText(groups,vs,true)}</b></p>`:'<p class="muted">Selecciona casillas en el mapa y pulsa «Añadir grupo».</p>'}
function draw(){const vs=vsOf(),G=showSol?sol().map(c=>Object.assign({dash:true},c)):groups;
 $('kaMap').innerHTML=FIG.kmap(n,vs,tt,{groups:G,sel,edit:true,lbl:'Mapa de Karnaugh de '+n+' variables'});grpList();info()}
/* una selección es un grupo válido si forma un cubo: 2^k casillas que solo se diferencian en k variables */
function cubeOf(S){const a=[...S];if(!a.length)return null;const k=a.length;if(k&(k-1))return null;
 let and=full(),nor=full();a.forEach(x=>{and&=x;nor&=~x&full()});const m=(and|nor)&full(),free=n-LG.bits(m);return (1<<free)===k?{v:and&m,m}:null}
function add(){if(!sel.size){$('kaMsg').innerHTML='<span class="edko">Primero selecciona las casillas del grupo.</span>';return}
 const c=cubeOf(sel);if(!c){$('kaMsg').innerHTML=`<span class="edko">✘ Esas ${sel.size} casillas no forman un grupo válido: tienen que ser 1, 2, 4, 8 o 16 casillas vecinas formando un rectángulo (los bordes del mapa también son vecinos).</span>`;return}
 const zeros=[...sel].filter(k=>tt[k]===0);if(zeros.length){$('kaMsg').innerHTML=`<span class="edko">✘ El grupo incluye ${zeros.length>1?'ceros':'un cero'} (casilla ${zeros.join(', ')}): solo se agrupan unos y X.</span>`;return}
 if([...sel].every(k=>tt[k]==='x')){$('kaMsg').innerHTML='<span class="edko">✘ Un grupo solo de X no aporta nada.</span>';return}
 if(groups.some(g=>g.v===c.v&&g.m===c.m)){$('kaMsg').innerHTML='<span class="edko">Ese grupo ya está.</span>';return}
 groups.push(c);sel.clear();showSol=false;$('kaMsg').innerHTML=`Grupo añadido: <b>${LG.cubeTerm(c,vsOf(),true)}</b>. Las variables que cambian dentro del grupo desaparecen.`;draw()}
function check(){const s=LG.split(tt),vs=vsOf(),opt=sol(),P=LG.primes(s.ones,s.dcs,n);
 if(!s.ones.length){$('kaMsg').innerHTML='<span class="edok">La función no tiene unos: F = 0.</span>';return}
 const miss=s.ones.filter(k=>!groups.some(g=>LG.has(g,k)));if(miss.length){$('kaMsg').innerHTML=`<span class="edko">✘ Quedan unos sin agrupar (casilla${miss.length>1?'s':''} ${miss.join(', ')}).</span>`;return}
 const notPrime=groups.filter(g=>!P.some(p=>p.v===g.v&&p.m===g.m));
 if(notPrime.length){$('kaMsg').innerHTML=`<span class="edko">Cubre todos los unos, pero el grupo ${LG.cubeTerm(notPrime[0],vs,true)} se puede hacer más grande${s.dcs.length?' (quizá usando alguna X)':''}.</span>`;return}
 const red=groups.filter((g,i)=>s.ones.filter(k=>LG.has(g,k)).every(k=>groups.some((h,j)=>j!==i&&LG.has(h,k))));
 if(red.length){$('kaMsg').innerHTML=`<span class="edko">Cubre todos los unos con grupos máximos, pero sobra el grupo ${LG.cubeTerm(red[0],vs,true)}: sus unos ya están en otros grupos.</span>`;return}
 const L=groups.reduce((a,g)=>a+LG.cubeLits(g),0),Lo=opt.reduce((a,g)=>a+LG.cubeLits(g),0);
 if(groups.length>opt.length||L>Lo){$('kaMsg').innerHTML=`<span class="edko">Es correcta, pero se puede hacer con ${opt.length} término${opt.length>1?'s':''} y ${Lo} literales (la tuya tiene ${groups.length} y ${L}).</span>`;return}
 $('kaMsg').innerHTML=`<span class="edok">✔ ¡Simplificación mínima! F = ${LG.sopText(groups,vs,true)}</span>`}
function userChk(){let e;try{e=LG.parse($('kaUser').value)}catch(x){$('kaUserMsg').innerHTML=`<span class="edko">${x.message}</span>`;return}
 const vs=vsOf(),bad=LG.vars(e).filter(v=>!vs.includes(v));if(bad.length){$('kaUserMsg').innerHTML=`<span class="edko">Usa solo las variables ${vs.join(', ')}.</span>`;return}
 if(!LG.matches(e,tt,vs)){$('kaUserMsg').innerHTML='<span class="edko">✘ No coincide con la función en alguna fila (las X pueden valer 0 o 1).</span>';return}
 const opt=sol(),Lo=opt.reduce((a,g)=>a+LG.cubeLits(g),0),L=LG.lits(e);
 $('kaUserMsg').innerHTML=L<=Lo?`<span class="edok">✔ Correcta y mínima (${L} literales).</span>`:`<span class="edko">Es equivalente, pero no es la mínima: tiene ${L} literales y se puede con ${Lo}.</span>`}
$('kaMap').addEventListener('click',e=>{const r=e.target.closest('[data-k]');if(!r)return;const k=+r.dataset.k;
 if(mode==='val'){tt[k]=tt[k]===0?1:tt[k]===1?'x':0;groups=groups.filter(g=>![...Array(1<<n).keys()].some(j=>LG.has(g,j)&&tt[j]===0));$('kaSrc').value='sum';$('kaSumBox').hidden=false;const s=LG.split(tt);$('kaM').value=s.ones.join(', ');$('kaD').value=s.dcs.join(', ')}
 else{sel.has(k)?sel.delete(k):sel.add(k)}showSol=false;draw()});
$('kaGroups').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(!b)return;groups.splice(+b.dataset.del,1);draw()});
$('kaN').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('kaN').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));n=+b.dataset.v;if($('kaSrc').value==='sum')$('kaSrc').value='rndx';fresh()});
$('kaMode').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('kaMode').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));mode=b.dataset.v;sel.clear();draw()});
$('kaSrc').addEventListener('change',fresh);['kaM','kaD'].forEach(id=>$(id).addEventListener('change',fresh));
$('kaNew').addEventListener('click',fresh);$('kaAdd').addEventListener('click',add);$('kaUndo').addEventListener('click',()=>{groups.pop();draw()});
$('kaChk').addEventListener('click',check);$('kaSol').addEventListener('click',()=>{showSol=true;sel.clear();draw();const vs=vsOf(),s=LG.split(tt);
 $('kaMsg').innerHTML=`Solución (líneas discontinuas): <b>F = ${LG.sopText(sol(),vs,true)}</b><br><span class="muted">Agrupando los ceros (producto de sumas): F = ${LG.posText(LG.minimize(s.zeros,s.dcs,n),vs,true)}</span>`});
$('kaUserChk').addEventListener('click',userChk);$('kaUser').addEventListener('keydown',e=>{if(e.key==='Enter')userChk()});
fresh();
window.__kar={load:(k,t)=>{n=k;tt=t.slice();$('kaN').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x.dataset.v===String(k)));const s=LG.split(tt);$('kaSrc').value='sum';$('kaSumBox').hidden=false;$('kaM').value=s.ones.join(', ');$('kaD').value=s.dcs.join(', ');sel.clear();groups=[];showSol=false;$('kaMsg').innerHTML='';draw()},
 state:()=>({n,tt,groups,sel:[...sel]}),select:a=>{sel=new Set(a);draw()},add,check,sol,userChk};
})();
