/* ===== Simulación 4 · Celosías: método de los nudos ===== */
(function(){
const nf=ES.nf,ID='ABCDEFGHIJ';let step=0,q=null;
const PRE={triangulo:{L:4,H:2,P:10},mensula:{L:3,H:2,P:6},cubierta:{L:8,H:2.5,P:10},puente:{L:12,H:2,P:10}};
/* geometría de cada celosía; cargas hacia abajo en kN */
function build(k,L,H,P,carga){const nd=(xy)=>xy.map(([x,y],i)=>({id:ID[i],x,y}));
 if(k==='triangulo')return {nodes:nd([[0,0],[L,0],[L/2,H]]),bars:[[0,1],[0,2],[1,2]],sup:[{n:0,t:'fijo'},{n:1,t:'movil'}],loads:[{n:2,Fx:0,Fy:-P}]};
 if(k==='mensula')return {nodes:nd([[0,H],[0,0],[L,H]]),bars:[[0,2],[1,2]],sup:[{n:0,t:'fijo',dir:'left'},{n:1,t:'fijo',dir:'left'}],loads:[{n:2,Fx:0,Fy:-P}]};
 if(k==='cubierta')return {nodes:nd([[0,0],[L,0],[L/2,H],[L/2,0]]),bars:[[0,3],[3,1],[0,2],[2,1],[2,3]],sup:[{n:0,t:'fijo'},{n:1,t:'movil'}],loads:carga==='todos'?[{n:2,Fx:0,Fy:-P},{n:3,Fx:0,Fy:-P}]:[{n:2,Fx:0,Fy:-P}]};
 const p=L/4;return {nodes:nd([[0,0],[p,0],[2*p,0],[3*p,0],[L,0],[p,H],[2*p,H],[3*p,H]]),bars:[[0,1],[1,2],[2,3],[3,4],[5,6],[6,7],[0,5],[7,4],[1,5],[2,6],[3,7],[5,2],[7,2]],sup:[{n:0,t:'fijo'},{n:4,t:'movil'}],
  loads:carga==='todos'?[1,2,3].map(n=>({n,Fx:0,Fy:-P})):[{n:2,Fx:0,Fy:-P}]}}
const bname=(T,k)=>{const [i,j]=T.bars[k];return T.nodes[i].id+T.nodes[j].id};
function st(){const k=$('cePre').value,T=build(k,rv('ceL'),rv('ceH'),rv('ceP'),$('ceCarga').value);return {k,T,res:ES.truss(T)}}
const sub=s=>`<sub>${s}</sub>`,F_=n=>'F'+sub(n);
/* coeficiente con su signo para escribir «+ F·0,707» o «− F·0,707» */
const term=(c,sym,first)=>{const a=Math.abs(c);if(a<1e-9)return '';const s=c<0?(first?'−':' − '):(first?'':' + ');return s+(Math.abs(a-1)<1e-9?sym:sym+'·'+nf(a,3))};
function nodeEq(T,res,n,known){const N=T.nodes,parts={x:[],y:[]},nb=T.bars.length;
 T.bars.forEach(([i,j],k)=>{if(i!==n&&j!==n)return;const o=i===n?j:i,dx=N[o].x-N[n].x,dy=N[o].y-N[n].y,l=Math.hypot(dx,dy),cx=dx/l,cy=dy/l,nm=bname(T,k);
  if(known.has('b'+k)){parts.x.push([cx*res.F[k],null]);parts.y.push([cy*res.F[k],null])}else{parts.x.push([cx,F_(nm)]);parts.y.push([cy,F_(nm)])}});
 res.R.forEach((r,k)=>{if(r.n!==n)return;const sym=(r.d==='x'?'H':'V')+sub(N[n].id);if(known.has('r'+k))parts[r.d].push([r.v,null]);else parts[r.d].push([1,sym])});
 (T.loads||[]).forEach(l=>{if(l.n!==n)return;if(l.Fx)parts.x.push([l.Fx,null]);if(l.Fy)parts.y.push([l.Fy,null])});
 const wr=arr=>{let s='',first=true;arr.forEach(([c,sym])=>{if(Math.abs(c)<1e-9)return;if(sym){s+=term(c,sym,first)}else{s+=(c<0?(first?'−':' − '):(first?'':' + '))+nf(Math.abs(c),3)}first=false});return (s||'0')+' = 0'};
 return `<div class="formula">ΣF${sub('x')} = 0: ${wr(parts.x)}</div><div class="formula">ΣF${sub('y')} = 0: ${wr(parts.y)}</div>`}
function stepHtml(T,res,i){const S=res.steps,N=T.nodes;
 if(i===0)return `<p>Se supone que todas las barras están a <b>tracción</b> (su fuerza tira del nudo hacia la barra). Si al resolver sale un valor negativo, la barra está a <b>compresión</b>.</p><p>Comprobación: n = ${N.length} nudos, m = ${T.bars.length} barras y r = ${res.R.length} reacciones ⇒ m + r = ${T.bars.length+res.R.length} = 2·n: celosía <b>isostática</b>. Pulsa «Paso siguiente».</p>`;
 const s=S[i-1],known=new Set();S.slice(0,i-1).forEach(x=>{if(x.glob)res.R.forEach((r,k)=>known.add('r'+k));else x.u.forEach(u=>known.add(u))});
 if(s.glob){const fi=res.R.findIndex(r=>r.d==='y'&&T.sup.find(u=>u.n===r.n&&u.t==='fijo')),mi=res.R.findIndex(r=>r.d==='y'&&T.sup.find(u=>u.n===r.n&&u.t!=='fijo')),hx=res.R.findIndex(r=>r.d==='x');
  const A=N[res.R[fi].n],B=N[res.R[mi].n],d=B.x-A.x;let mt='';(T.loads||[]).forEach(l=>{const n=N[l.n],arm=n.x-A.x;if(l.Fy&&Math.abs(arm)>1e-9)mt+=(l.Fy*arm<0?' − ':' + ')+nf(Math.abs(l.Fy),3)+'·'+nf(Math.abs(arm),3)});
  return `<p><b>1. Reacciones</b>, con el equilibrio de toda la celosía:</p><div class="formula">ΣM${sub(A.id)} = 0: V${sub(B.id)}·${nf(d,3)}${mt} = 0 ⇒ <b>V${sub(B.id)} = ${nf(res.R[mi].v,3)} kN</b></div><div class="formula">ΣF${sub('x')} = 0 ⇒ <b>H${sub(A.id)} = ${nf(res.R[hx].v,3)} kN</b> · ΣF${sub('y')} = 0 ⇒ <b>V${sub(A.id)} = ${nf(res.R[fi].v,3)} kN</b></div>`}
 const n=s.n,nm=N[n].id,res_=s.u.map(u=>{if(u[0]==='b'){const k=+u.slice(1),F=res.F[k];return `<b>${F_(bname(T,k))} = ${nf(F,3)} kN</b> (${Math.abs(F)<1e-9?'barra nula':F>0?'tracción':'compresión'})`}const r=res.R[+u.slice(1)];return `<b>${r.d==='x'?'H':'V'}${sub(nm)} = ${nf(r.v,3)} kN</b>`});
 return `<p><b>${i}. Nudo ${nm}</b>: ${s.u.length} incógnita${s.u.length>1?'s':''} (${s.u.map(u=>u[0]==='b'?F_(bname(T,+u.slice(1))):((res.R[+u.slice(1)].d==='x'?'H':'V')+sub(nm))).join(', ')}).</p>${nodeEq(T,res,n,known)}<p>⇒ ${res_.join(' · ')}</p>`}
function draw(){const {k,T,res}=st();$('ceCargaBox').hidden=!(k==='cubierta'||k==='puente');
 [['ceL','ceLV'],['ceH','ceHV'],['ceP','cePV']].forEach(([a,b])=>$(b).textContent=nf(rv(a),2));
 $('ceL').previousElementSibling.firstChild.nodeValue=k==='mensula'?'Longitud del brazo: ':'Luz (distancia entre apoyos): ';$('ceH').previousElementSibling.firstChild.nodeValue=k==='mensula'?'Distancia entre los anclajes: ':'Altura: ';
 if(!res.ok){$('ceFig').innerHTML=FIG.truss(T,null,{});$('ceStep').innerHTML='<p class="edko">Celosía no resoluble: '+res.why+'.</p>';return}
 const S=res.steps;step=Math.max(0,Math.min(step,S.length));const all=$('ceVals').checked&&!q;
 const shown=new Set(),showR=new Set();S.slice(0,step).forEach(x=>{if(x.glob)res.R.forEach((r,i)=>showR.add(i));else x.u.forEach(u=>{if(u[0]==='b')shown.add(+u.slice(1));else showR.add(+u.slice(1))})});
 const cur=step>0&&!S[step-1].glob?S[step-1].n:null,names=T.bars.map((_,i)=>bname(T,i));
 $('ceFig').innerHTML=FIG.truss(T,res,{W:VB.fw('ceFig')<640?440:600,reac:true,hl:cur,show:all?null:shown,showR:all?null:showR,barNames:q?names:null});
 $('ceStepH').textContent=`Paso a paso (${step} de ${S.length})`;$('ceStep').innerHTML=stepHtml(T,res,step);$('cePrev').disabled=step===0;$('ceNext').disabled=step>=S.length;
 const tmax=Math.max(0,...res.F),cmax=Math.min(0,...res.F),ib=k=>names[k];
 kcards('ceK',[['Nudos · barras · reacciones',`${T.nodes.length} · ${T.bars.length} · ${res.R.length}`,'m + r = 2n ⇒ isostática'],['Barra más traccionada',all||step>=S.length?nf(tmax,3)+' kN':'?',all||step>=S.length?ib(res.F.indexOf(tmax))||'—':'termina los pasos'],['Barra más comprimida',all||step>=S.length?nf(Math.abs(cmax),3)+' kN':'?',all||step>=S.length?ib(res.F.indexOf(cmax))||'—':'termina los pasos'],['Carga total',nf(-(T.loads||[]).reduce((a,l)=>a+(l.Fy||0),0),3)+' kN','= suma de reacciones verticales']]);
 $('ceTab').innerHTML=`<table><thead><tr><th>Barra</th><th>Longitud (m)</th><th>Esfuerzo (kN)</th><th>Tipo</th></tr></thead><tbody>${T.bars.map((b,i)=>{const vis=all||shown.has(i),F=res.F[i];return `<tr><td>${names[i]}</td><td>${nf(res.len[i],3)}</td><td>${vis?nf(Math.abs(F),3):'?'}</td><td>${vis?(Math.abs(F)<1e-9?'nula':F>0?'<span style="color:#6cc4ff">tracción</span>':'<span style="color:#ff8a8a">compresión</span>'):'?'}</td></tr>`}).join('')}</tbody></table>`}
function reto(){const ks=Object.keys(PRE),k=ks[Math.floor(Math.random()*ks.length)],p=PRE[k];$('cePre').value=k;
 $('ceL').value=Math.max(2,p.L+[-1,0,0,1,2][Math.floor(Math.random()*5)]);$('ceH').value=p.H+[-0.5,0,0.5][Math.floor(Math.random()*3)];$('ceP').value=[5,6,8,10,12,15,20][Math.floor(Math.random()*7)];
 $('ceCarga').value=Math.random()<.5?'centro':'todos';const {T,res}=st();let b;do{b=Math.floor(Math.random()*T.bars.length)}while(Math.abs(res.F[b])<1e-9&&Math.random()<.7);
 q={b,F:res.F[b],n:bname(T,b)};step=0;$('ceQBox').hidden=false;$('ceQTxt').innerHTML=`Calcula el esfuerzo en la barra <b>${q.n}</b> e indica si trabaja a tracción o a compresión.`;$('ceQV').value='';$('ceQT').value='';$('ceQMsg').textContent='';draw()}
function check(){if(!q)return;const v=VB.num($('ceQV').value),t=$('ceQT').value,F=q.F,tt=Math.abs(F)<1e-9?'0':F>0?'T':'C';
 const okv=isFinite(v)&&Math.abs(Math.abs(v)-Math.abs(F))<=Math.max(.01*Math.abs(F),.011),okt=t===tt;
 $('ceQMsg').innerHTML=okv&&okt?`<span class="edok">✔ ¡Correcto! F<sub>${q.n}</sub> = ${nf(Math.abs(F),3)} kN (${tt==='0'?'barra nula':tt==='T'?'tracción':'compresión'}).</span>`:`<span class="edko">✘ ${okv?'':'El valor no es correcto. '}${okt?'':'El tipo no es correcto. '}</span>Solución: ${nf(Math.abs(F),3)} kN, ${tt==='0'?'barra nula':tt==='T'?'tracción':'compresión'}. Repásalo con «Paso siguiente».`;q=null;draw()}
$('cePre').addEventListener('change',()=>{const p=PRE[$('cePre').value];$('ceL').value=p.L;$('ceH').value=p.H;$('ceP').value=p.P;step=0;draw()});
['ceL','ceH','ceP'].forEach(id=>$(id).addEventListener('input',draw));$('ceCarga').addEventListener('change',draw);$('ceVals').addEventListener('change',draw);
$('cePrev').addEventListener('click',()=>{step--;draw()});$('ceNext').addEventListener('click',()=>{step++;draw()});
$('ceQ').addEventListener('click',reto);$('ceQChk').addEventListener('click',check);$('ceQV').addEventListener('keydown',e=>{if(e.key==='Enter')check()});
draw();VB.watch('ceFig',draw);
window.__cel={build,st,draw,reto,check,q:()=>q,step:s=>{if(s!=null){step=s;draw()}return step}};
})();
