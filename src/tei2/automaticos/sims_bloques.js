/* ===== Simulación 2 · Álgebra de bloques: reducción paso a paso ===== */
(function(){
const {R}=CTRL;
let tree,cur,steps=[],hist=[],mode='sym',map=null;
const opt=()=>({inter:true,map:mode==='num'?map:null});
function fresh(t){tree=t||BD.gen();map=BD.numMap(tree);cur=BD.clone(tree);steps=[];hist=[];$('bdAns').value='';$('bdAnsMsg').innerHTML='';render()}
const final=()=>{const r=BD.tf(tree);return mode==='num'?R.sub(r,map):r};
function render(){
 $('bdStage').innerHTML=BD.draw(cur,opt());
 $('bdSteps').innerHTML=steps.length?steps.map(s=>`<li><b>${s.k}</b> · ${s.f}<br><span class="muted">${s.e}</span> = ${R.fmt(mode==='num'?R.sub(s.r,map):s.r)}</li>`).join(''):'<li class="muted">Pulsa sobre un grupo resaltado del diagrama para reducirlo.</li>';
 const done=cur.t==='b'&&cur.r;
 $('bdRes').innerHTML=done?`<div class="bdfinal"><span>S(s)/E(s) =</span> ${R.fmt(final())}</div><p class="edok">✔ Diagrama reducido a un solo bloque.</p>`:'';
 if(mode==='num'){const f=final(),d=CTRL.P.num(f.d);let h='';
  if(d&&d.length>1){const st=CTRL.stable(d);h=`<p><b>Ecuación característica:</b> ${CTRL.P.fmt(f.d)} = 0<br><b>Polos:</b> ${st.r.map(cplx).join(' ; ')}<br>${st.ok?'<span class="edok">✔ Estable: todos los polos tienen parte real negativa.</span>':'<span class="edko">✘ Inestable: hay polos con parte real positiva o nula.</span>'}</p>`}
  if(!h)h='<p><b>Ganancia pura:</b> la función de transferencia no depende de s, así que no tiene polos y no hay dinámica que estudiar.</p>';
  $('bdNum').innerHTML=done?h:''}else $('bdNum').innerHTML='';
 $('bdUndo').disabled=!hist.length}
/* con teclado: Tab hasta un grupo resaltado y Intro o espacio para reducirlo */
$('bdStage').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('bdred')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));requestAnimationFrame(()=>{const n=$('bdStage').querySelector('.bdred');if(n)n.focus()})}});
$('bdStage').addEventListener('click',e=>{const r=e.target.closest('.bdred');if(!r)return;hist.push({cur,steps:steps.slice()});const out=BD.reduce(cur,r.dataset.path,opt());cur=out.tree;steps.push(out.step);render()});
$('bdNew').addEventListener('click',()=>fresh());
$('bdUndo').addEventListener('click',()=>{const h=hist.pop();if(!h)return;cur=h.cur;steps=h.steps;render()});
$('bdSolve').addEventListener('click',()=>{const s=BD.solve(cur,opt());if(!s.length)return;hist.push({cur,steps:steps.slice()});s.forEach(x=>steps.push(x));cur=s[s.length-1].tree;render()});
$('bdMode').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('bdMode').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));mode=b.dataset.v;$('bdAns').placeholder=mode==='num'?'4/(s^2+2s+4)':'G1*G2/(1+G1*G2*H1)';render()});
$('bdChk').addEventListener('click',()=>{let a;try{a=CTRL.parse($('bdAns').value)}catch(err){$('bdAnsMsg').innerHTML=`<span class="edko">No se entiende la expresión: ${err.message}.</span>`;return}
 const ok=R.eq(a,final());$('bdAnsMsg').innerHTML=ok?'<span class="edok">✔ ¡Correcto! Es la función de transferencia del diagrama.</span>':`<span class="edko">✘ No coincide.</span> <span class="muted">Has escrito ${R.fmt(a)}. Revisa los signos de los lazos y qué bloques están en serie.</span>`});
$('bdAns').addEventListener('keydown',e=>{if(e.key==='Enter')$('bdChk').click()});
$('bdEdit').addEventListener('click',()=>{if(typeof NDB==='undefined')return;NDB.fromTree(tree,mode==='num'?map:null);const nb=document.querySelector('nav button[data-tab="editor"]');if(nb){nb.click();window.scrollTo({top:0})}});
fresh(BD.gen(Math.random,{tpl:1,pos:0}));
window.__bloques={get tree(){return tree},get cur(){return cur},get steps(){return steps},fresh,final,setMode:m=>{mode=m;render()}};
})();
