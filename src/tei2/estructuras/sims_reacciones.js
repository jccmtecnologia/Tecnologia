/* ===== Simulación 2 · Vigas: reacciones en los apoyos ===== */
(function(){
const nf=ES.nf;let q=null;
const vb=VB.make('re',{first:'pau1',onChange:()=>draw()});
function extraSups(B){const g=$('reGrado').value;if(g==='iso')return null;
 if(g==='hiper')return B.sup==='voladizo'?[{x:B.emp==='der'?B.L:0,t:'emp'},{x:B.emp==='der'?0:B.L,t:'movil'}]:[{x:B.a,t:'fijo'},{x:(B.a+B.b)/2,t:'movil'},{x:B.b,t:'movil'}];
 return B.sup==='voladizo'?[{x:B.emp==='der'?B.L:0,t:'fijo'}]:[{x:B.b,t:'movil'}]}
function st(){const B=vb.get(),r=ES.beam(B);return {B,r}}
function kp(B,r){const g=$('reGrado').value;
 if(g!=='iso'){kcards('reK',[['Incógnitas',g==='hiper'?(B.sup==='voladizo'?'4':'4'):(B.sup==='voladizo'?'2':'1'),g==='hiper'?'reacciones':'reacciones'],['Ecuaciones de la estática','3','ΣFx, ΣFy y ΣM'],['Clasificación',g==='hiper'?'Hiperestática':'Hipostática',g==='hiper'?'más incógnitas que ecuaciones':'menos: es un mecanismo'],['¿Se resuelve?',g==='hiper'?'No, solo con estática':'No: se mueve',g==='hiper'?'hace falta la deformación':'no puede estar en equilibrio']]);return}
 if(B.sup==='voladizo')kcards('reK',[['Reacción vertical R',nf(r.R,3)+' kN','hacia arriba'],['Reacción horizontal H',nf(r.H,3)+' kN',Math.abs(r.H)<1e-9?'no hay cargas horizontales':'−ΣFx'],['Momento de empotramiento',nf(Math.abs(r.ME),3)+' kN·m',r.ME>=0?'antihorario':'horario'],['Suma de cargas verticales',nf(r.SFy,3)+' kN','= R']]);
 else kcards('reK',[['Reacción R<sub>A</sub>',nf(r.RA,3)+' kN',r.RA>=0?'hacia arriba':'hacia abajo'],['Reacción R<sub>B</sub>',nf(r.RB,3)+' kN',r.RB>=0?'hacia arriba':'hacia abajo'],['Reacción H<sub>A</sub>',nf(r.HA,3)+' kN',Math.abs(r.HA)<1e-9?'no hay cargas horizontales':'−ΣFx'],['Comprobación','R<sub>A</sub> + R<sub>B</sub> = '+nf(r.RA+r.RB,3)+' kN','= suma de cargas verticales']])}
function draw(){const {B,r}=st(),g=$('reGrado').value,sups=extraSups(B),show=$('reShow').checked&&g==='iso'&&!q;
 $('reFig').innerHTML=FIG.beam(B,{W:VB.fw('reFig'),reac:show?r:null,names:vb.names(),sups,lbl:'Viga con sus apoyos, cargas y reacciones'});
 $('reMsg').innerHTML=g==='hiper'?'<span class="edko">Con un apoyo más hay más incógnitas que ecuaciones de equilibrio: la viga es <b>hiperestática</b>. Es más rígida, pero sus reacciones no se calculan solo con la estática.</span>':g==='hipo'?'<span class="edko">'+(B.sup==='voladizo'?'Con una articulación en lugar del empotramiento, la viga gira alrededor de ella':'Solo con el apoyo móvil, la viga puede deslizar y girar')+': es <b>hipostática</b> (un mecanismo) y no puede estar en equilibrio con estas cargas.</span>':'';
 kp(B,r);$('reSteps').innerHTML=g==='iso'?VT.reac(B,r,vb.names()):'<p>Una estructura es <b>isostática</b> cuando el número de reacciones desconocidas es igual al de ecuaciones de equilibrio (tres en el plano), <b>hiperestática</b> si hay más y <b>hipostática</b> si hay menos. En la PAU solo se calculan vigas isostáticas.</p>'}
/* reto: biapoyada con una o dos cargas puntuales verticales, como en la PAU */
function reto(){const L=[4,5,6,8][Math.floor(Math.random()*4)],n=Math.random()<.5?1:2,xs=new Set();while(xs.size<n)xs.add(1+Math.floor(Math.random()*(2*L-3))/2);
 const loads=[...xs].sort((a,b)=>a-b).map(x=>({t:'P',x,F:[4,5,6,8,10,12,15,20][Math.floor(Math.random()*8)]}));
 const B={L,sup:'apoyada',a:0,b:L,loads};vb.set(B);$('rePre').value='libre';$('reGrado').value='iso';q=ES.beam(B);
 $('reQBox').hidden=false;$('reQTxt').textContent='Calcula las reacciones de esta viga (en kN, hacia arriba positivas). Están ocultas en el dibujo y en el desarrollo.';$('reQA').value='';$('reQB').value='';$('reQMsg').textContent='';draw();$('reSteps').innerHTML='<p class="muted">Oculto hasta que compruebes tu respuesta.</p>';kcards('reK',[])}
function check(){if(!q)return;const a=VB.num($('reQA').value),b=VB.num($('reQB').value),ok=(v,k)=>isFinite(v)&&Math.abs(v-k)<=Math.max(.01*Math.abs(k),.011);
 const okA=ok(a,q.RA),okB=ok(b,q.RB);$('reQMsg').innerHTML=okA&&okB?'<span class="edok">✔ ¡Correcto! R<sub>A</sub> = '+nf(q.RA,3)+' kN y R<sub>B</sub> = '+nf(q.RB,3)+' kN.</span>':'<span class="edko">✘ '+(okA?'':'R<sub>A</sub> no es correcta. ')+(okB?'':'R<sub>B</sub> no es correcta. ')+'Pista: toma momentos respecto a A para obtener R<sub>B</sub>.</span> Solución: R<sub>A</sub> = '+nf(q.RA,3)+' kN, R<sub>B</sub> = '+nf(q.RB,3)+' kN.';
 q=null;draw()}
$('reGrado').addEventListener('change',draw);$('reShow').addEventListener('change',draw);$('reQ').addEventListener('click',reto);$('reQChk').addEventListener('click',check);
['reQA','reQB'].forEach(id=>$(id).addEventListener('keydown',e=>{if(e.key==='Enter')check()}));
draw();VB.watch('reFig',draw);
window.__rea={vb,st,draw,reto,check,q:()=>q};
})();
