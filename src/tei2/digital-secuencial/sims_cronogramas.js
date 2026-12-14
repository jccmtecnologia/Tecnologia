/* ===== Simulación 2 · Cronogramas: completa la salida Q flanco a flanco ===== */
(function(){
const X=SQ.X;let tipo='JK',modo='subida',N=8,q0=0,sig=null,ans=[],sol=[],shown=false,checked=null;
const nT=()=>4*N+2,eds=()=>SQ.edges(modo,nT());
const act=(t,i)=>t==='RS'?(i.S&&i.R?'prohibido':i.S?'set':i.R?'reset':'mantiene'):t==='D'?'copia D':t==='T'?(i.T?'bascula':'mantiene'):(i.J&&i.K?'bascula':i.J?'set':i.K?'reset':'mantiene');
function gen(){tipo=$('crTipo').value;modo=$('crModo').value;N=rv('crN');q0=+$('crQ0').value;sig=SQ.randSig(tipo,modo,N,{n:nT()});sol=SQ.afterEdges(tipo,modo,sig,nT(),q0);ans=Array(N).fill(null);shown=false;checked=null;$('crMsg').textContent='';draw()}
function qRow(vals){const n=nT(),E=eds(),v=[];for(let t=0;t<n;t++){let k=-1;E.forEach((e,j)=>{if(t>=e)k=j});v.push(k<0?q0:vals[k])}return v}
function draw(){$('crNV').textContent=N;const n=nT(),E=eds(),F=SQ.FF[tipo];
 const rows=[{n:'CLK',clk:1,v:[...Array(n).keys()].map(SQ.clk)}];F.ins.forEach(k=>rows.push({n:k,v:sig[k]}));
 const segs=E.map((e,k)=>[e,k<E.length-1?E[k+1]:n]);
 rows.push({n:shown?'Q (tuya)':'Q',v:qRow(ans),c:KC.g,w:3,cells:{segs,vals:ans,ok:checked,edit:true}});
 if(shown)rows.push({n:'Q (sol.)',v:qRow(sol),c:KC.v,w:3});
 $('crFig').innerHTML=FIG.crono(rows,{W:FIG.fw('crFig',900),edges:E,edgeType:modo,nums:true,rh:40,lbl:'Cronograma: reloj, entradas y salida Q'});
 const done=ans.filter(v=>v!=null).length,hits=ans.filter((v,k)=>v===sol[k]).length;
 kcards('crK',[['Biestable',tipo+(tipo==='RS'?' síncrono':''),'flanco de '+modo],['Flancos activos',String(N),'uno por periodo'],['Tramos rellenados',done+' de '+N,'pulsa los tramos de Q'],['Aciertos',checked?hits+' de '+N:'—',checked?(hits===N?'¡perfecto!':'en rojo, los que fallan'):'pulsa «Comprobar»']]);
 let h=`<table class="ttab"><thead><tr><th>Flanco</th>${F.ins.map(k=>`<th>${k}</th>`).join('')}<th>Q antes</th><th>Acción</th><th class="out">Q después</th></tr></thead><tbody>`;
 E.forEach((e,k)=>{const i={};F.ins.forEach(x=>i[x]=sig[x][e-1]);const qb=k?sol[k-1]:q0;h+=`<tr><td>${k+1}</td>${F.ins.map(x=>`<td>${i[x]}</td>`).join('')}<td>${k&&!shown?'?':qb===X?'?':qb}</td><td style="text-align:left">${shown?act(tipo,i):'—'}</td><td class="out">${shown?(sol[k]===X?'?':sol[k]):'?'}</td></tr>`});
 $('crSteps').innerHTML=h+'</tbody></table>'+(shown?'':'<p class="muted">La acción y Q se ven al pulsar «Ver solución».</p>')}
function check(){const hits=ans.filter((v,k)=>v===sol[k]).length,miss=ans.filter(v=>v==null).length;checked=ans.map((v,k)=>v===sol[k]);
 $('crMsg').innerHTML=hits===N?'<span class="edok">✔ ¡Cronograma correcto!</span>':`<span class="edko">✘ ${N-hits} tramo${N-hits>1?'s':''} mal${miss?` (${miss} sin rellenar)`:''}. Recuerda: mira las entradas justo antes de cada flanco activo.</span>`;draw();return hits===N}
$('crFig').addEventListener('click',e=>{const c=e.target.closest('[data-cell]');if(!c)return;const k=+c.dataset.cell;ans[k]=ans[k]==null?1:ans[k]===1?0:null;checked=null;draw()});
$('crNew').addEventListener('click',gen);$('crChk').addEventListener('click',check);$('crSol').addEventListener('click',()=>{shown=!shown;$('crSol').textContent=shown?'Ocultar la solución':'Ver solución';draw()});
$('crClr').addEventListener('click',()=>{ans=Array(N).fill(null);checked=null;draw()});
['crTipo','crModo','crQ0'].forEach(id=>$(id).addEventListener('change',gen));$('crN').addEventListener('input',gen);
gen();FIG.watch('crFig',draw,900);
window.__cro={gen,check,draw,st:()=>({tipo,modo,N,q0,sig,ans:ans.slice(),sol:sol.slice()}),fill:a=>{ans=a.slice();checked=null;draw()},show:v=>{shown=v;draw()}};
})();
