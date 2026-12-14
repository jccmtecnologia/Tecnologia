/* ===== Simulación 3 · Diagramas de esfuerzos cortantes y momentos flectores ===== */
(function(){
const nf=ES.nf;let q=null;
const vb=VB.make('di',{first:'pau2',onChange:()=>{fitX();draw()}});
function fitX(){const L=vb.get().L,el=$('diX');el.max=L;if(+el.value>L)el.value=L}
/* fuerzas a la izquierda de la sección, para escribir V(x) y M(x) */
function leftTerms(B,r,x){const nm=vb.names(),T=[];
 if(B.sup==='voladizo'){if(r.xe<x-1e-9){T.push({F:r.R,x:r.xe,n:'R'});if(Math.abs(r.ME)>1e-9)T.push({M:r.ME,n:'M<sub>E</sub>'})}}
 else{if(r.a<x-1e-9)T.push({F:r.RA,x:r.a,n:'R<sub>A</sub>'});if(r.b<x-1e-9)T.push({F:r.RB,x:r.b,n:'R<sub>B</sub>'})}
 B.loads.forEach((l,i)=>{if(l.t==='P'&&l.x<x-1e-9){const c=ES.comps(l);if(Math.abs(c.Fy)>1e-12)T.push({F:-c.Fy,x:l.x,n:nm[i]})}
  else if(l.t==='q'&&l.a<x-1e-9){const e=Math.min(x,l.b),W=l.q*(e-l.a);T.push({F:-W,x:(l.a+e)/2,n:nm[i]+'·'+nf(e-l.a,2)})}
  else if(l.t==='M'&&l.x<x-1e-9)T.push({M:l.M,n:nm[i]})});
 return T}
function secHtml(B,r,x){const T=leftTerms(B,r,x),Vt=T.filter(t=>t.F!=null),V=r.V(x,-1),M=r.M(x,-1);
 if(!T.length)return `<p>En x = ${nf(x,2)} m no hay ninguna fuerza a la izquierda: V = 0 y M = 0.</p>`;
 const vs=Vt.map((t,i)=>(t.F<0?(i?' − ':'−'):(i?' + ':''))+t.n).join(''),vn=Vt.map((t,i)=>(t.F<0?(i?' − ':'−'):(i?' + ':''))+nf(Math.abs(t.F),3)).join('');
 const ms=T.map((t,i)=>{if(t.F==null)return (t.M>0?' − ':' + ')+t.n;const d=x-t.x;return (t.F<0?(i?' − ':'−'):(i?' + ':''))+t.n+'·'+nf(d,3)}).join('');
 const mn=T.map((t,i)=>{if(t.F==null)return (t.M>0?' − ':' + ')+nf(Math.abs(t.M),3);const d=x-t.x;return (t.F<0?(i?' − ':'−'):(i?' + ':''))+nf(Math.abs(t.F),3)+'·'+nf(d,3)}).join('');
 let h=`<p><b>Sección x = ${nf(x,2)} m</b> (fuerzas a su izquierda):</p><div class="formula">V = ${vs||'0'} = ${vn||'0'} = <b>${nf(V,3)} kN</b></div><div class="formula">M = ${ms} = ${mn} = <b>${nf(M,3)} kN·m</b></div>`;
 const V2=r.V(x,1);if(Math.abs(V2-V)>1e-6)h+=`<p class="muted">Hay una carga o un apoyo justo en esta sección: el cortante salta de ${nf(V,3)} a ${nf(V2,3)} kN.</p>`;
 if(T.some(t=>t.F==null))h+=`<p class="muted">Un momento antihorario a la izquierda resta al flector (y uno horario suma).</p>`;
 return h}
function draw(){const B=vb.get(),r=ES.beam(B),x=+$('diX').value,hide=!!q;$('diXV').textContent=nf(x,2);
 const W=VB.fw('diFig');$('diFig').innerHTML=FIG.beam(B,{W,reac:r,names:vb.names(),hlX:hide?q.x:x,H:220});
 $('diV').hidden=$('diM').hidden=hide;const hasN=Math.abs(r.SFx)>1e-9;$('diN').hidden=hide||!hasN;
 if(!hide){$('diV').innerHTML=FIG.diag(r,'V',{W,hlX:x});$('diM').innerHTML=FIG.diag(r,'M',{W,hlX:x});if(hasN)$('diN').innerHTML=FIG.diag(r,'N',{W,hlX:x,H:120})}
 if(hide){kcards('diK',[]);$('diSteps').innerHTML='<p class="muted">Oculto hasta que compruebes tu respuesta.</p>';return}
 const V1=r.V(x,-1),V2=r.V(x,1);
 kcards('diK',[['Cortante V(x)',Math.abs(V1-V2)>1e-6?nf(V1,2)+' | '+nf(V2,2)+' kN':nf(V2,3)+' kN',Math.abs(V1-V2)>1e-6?'izquierda | derecha':'suma de fuerzas a la izquierda'],['Flector M(x)',nf(r.M(x,1),3)+' kN·m',r.M(x,1)>1e-9?'tracciona la cara inferior':r.M(x,1)<-1e-9?'tracciona la cara superior':'—'],
  ['Flector máximo',nf(Math.abs(r.Mmax),3)+' kN·m','en x = '+nf(r.xMmax,3)+' m'],[hasN?'Axil N(x)':'Cortante máximo',hasN?nf(r.N(x,1),3)+' kN':nf(Math.abs(r.Vmax),3)+' kN',hasN?(r.N(x,1)>1e-9?'tracción':r.N(x,1)<-1e-9?'compresión':'—'):'en x = '+nf(r.xVmax,3)+' m']]);
 $('diSteps').innerHTML=secHtml(B,r,x)+VT.tramosHtml(B,r)}
/* reto: V y M en una sección de una viga de PAU */
function reto(){const ap=Math.random()<.6,L=ap?[4,5,6,8][Math.floor(Math.random()*4)]:[2,3,4][Math.floor(Math.random()*3)],n=Math.random()<.5?1:2,xs=new Set();
 while(xs.size<n)xs.add(ap?1+Math.floor(Math.random()*(2*L-3))/2:0.5+Math.floor(Math.random()*(2*L-1))/2);
 const loads=[...xs].sort((a,b)=>a-b).map(x=>({t:'P',x,F:[4,5,6,8,10,12,15,20][Math.floor(Math.random()*8)]}));
 const B=ap?{L,sup:'apoyada',a:0,b:L,loads}:{L,sup:'voladizo',emp:'izq',loads};vb.set(B);$('diPre').value='libre';const r=ES.beam(B);
 let x;do{x=Math.round(Math.random()*L*4)/4}while(x<=0||x>=L||loads.some(l=>Math.abs(l.x-x)<1e-9));
 q={x,V:r.V(x),M:r.M(x)};fitX();$('diX').value=x;$('diQBox').hidden=false;$('diQTxt').innerHTML=`Calcula el cortante y el flector en la sección <b>x = ${nf(x,2)} m</b> (las reacciones ya están en el dibujo).`;$('diQV').value='';$('diQM').value='';$('diQMsg').textContent='';draw()}
function check(){if(!q)return;const v=VB.num($('diQV').value),m=VB.num($('diQM').value),ok=(a,k)=>isFinite(a)&&Math.abs(a-k)<=Math.max(.01*Math.abs(k),.011);
 const a=ok(v,q.V),b=ok(m,q.M);$('diQMsg').innerHTML=a&&b?`<span class="edok">✔ ¡Correcto! V = ${nf(q.V,3)} kN y M = ${nf(q.M,3)} kN·m.</span>`:`<span class="edko">✘ ${a?'':'El cortante no es correcto. '}${b?'':'El flector no es correcto. '}Suma solo las fuerzas de la izquierda (hacia arriba +) y sus momentos.</span> Solución: V = ${nf(q.V,3)} kN, M = ${nf(q.M,3)} kN·m.`;q=null;draw()}
$('diX').addEventListener('input',draw);$('diQ').addEventListener('click',reto);$('diQChk').addEventListener('click',check);
['diQV','diQM'].forEach(id=>$(id).addEventListener('keydown',e=>{if(e.key==='Enter')check()}));
fitX();draw();VB.watch('diFig',draw);
window.__dia={vb,draw,reto,check,q:()=>q,setX:x=>{$('diX').value=x;draw()}};
})();
