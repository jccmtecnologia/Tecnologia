/* ===== Simulación 3 · Animación y sonido ===== */
(function(){
/* A · un vuelo suave */
opta('anE',PCR.ESP.map(e=>[e,nf(e)+' s']));opta('anD',[[1,'uno solo'],[2,'dos, alternos']]);const E={anP:60,anE:.5,anD:1};let rel=null,x=0,d=0;
const q=()=>({p:rv('anP'),e:rv('anE'),d:rv('anD')});
const vista=()=>{$('anVer').innerHTML=FIG.escena({s:[{x:x-240,y:0,tam:100,d,v:true,f:null},{x:180,y:-30,tam:100,d:0,v:true,f:null}],noche:true,pts:0})};
const para=()=>{if(rel)clearInterval(rel);rel=null;$('anPla').textContent='▶ Ver el vuelo'};
function an(){para();x=0;d=0;vista();const o=PCR.anima(q());$('anPV').textContent=rv('anP');$('anFig').innerHTML=FIG.vuelo(q());
 kcards('anKp',[['Saltos por segundo',nf(o.f),'1 / espera'],['Velocidad',nf(o.v),'puntos por segundo'],['Cruza en',nf(o.t,1)+' s','los 480 puntos del escenario']]);
 $('anTxt').innerHTML={saltos:'<span class="pill ko">Va a tirones</span> Hay pocos saltos por segundo. Baja la espera.',lejos:'<span class="pill ko">Salta demasiado lejos</span> Se ven huecos entre una posición y otra. Haz saltos más cortos.',lenta:'<span class="pill ko">Muy lento</span> Tarda mucho en cruzar. Alarga un poco los saltos.',rapida:'<span class="pill ko">Visto y no visto</span> Cruza en menos de un segundo. Sube la espera o acorta los saltos.',quieta:'<span class="pill ko">Se desliza</span> El movimiento es suave, pero no mueve las alas. Usa los dos disfraces.',bien:'<span class="pill ok">Vuelo suave</span> Saltos cortos, seguidos y con aleteo.'}[o.e]}
Object.keys(E).forEach(c=>$(c).addEventListener('input',an));$('anRes').addEventListener('click',()=>{pon(E);an()});
$('anPla').addEventListener('click',()=>{if(rel)return para();x=0;d=0;vista();$('anPla').textContent='■ Parar';const o=q();rel=setInterval(()=>{x+=o.p;if(o.d>1)d=1-d;if(x>480){x=480;vista();return para()}vista()},o.e*1000)});
/* B · una melodía con patrón */
const N=[0,1,2,3,4,5,6,7].map(i=>'mu'+i);$('muBox').innerHTML=N.map((k,i)=>`<div><label for="${k}">Nota ${i+1}</label><select id="${k}"></select></div>`).join('');N.forEach(k=>opta(k,[[-1,'silencio'],...PCR.NOT.map((n,i)=>[i,n])]));
const M={mu0:0,mu1:2,mu2:4,mu3:2,mu4:0,mu5:2,mu6:4,mu7:5,muS:.3,muR:1};let bot=null;opta('muS',[.1,.2,.3,.5,1].map(s=>[s,nf(s)+' s']));
const calla=()=>{if(bot){clearInterval(bot);bot=null;SON.calla()}$('muPla').textContent='▶ Escuchar'},mq=()=>({l:N.map(rv),s:rv('muS'),r:rv('muR')});
function mu(){calla();const q=mq(),o=PCR.musica(q);$('muRV').textContent=q.r;$('muFig').innerHTML=FIG.notas(q.l,-1,o.p);verTexto('muCod',PCR.texto(o.P),[]);
 kcards('muKp',[['Dura',nf(o.dur,1)+' s',`8 · ${nf(q.s)} · ${q.r}`],['Nota a nota',o.sin,'órdenes sin repetir nada'],['Con repeticiones',o.con,'bloques, contando «repite»']]);
 $('muTxt').innerHTML={nada:'<span class="pill ko">No suena nada</span> Pon alguna nota.',patron:`<span class="pill ok">Hay un patrón</span> ${o.p===1?'La misma nota se repite.':'Cada '+o.p+' notas, vuelve a empezar.'} El programa se acorta.`,vuelta:'<span class="pill ok">Se repite entera</span> Dentro de las ocho notas no hay patrón, pero la melodía vuelve a empezar.',sin:'<span class="pill ko">Sin patrón</span> Hay que escribir las ocho. Cambia alguna para que la segunda mitad sea igual que la primera.'}[o.e]}
Object.keys(M).forEach(c=>$(c).addEventListener('input',mu));$('muRes').addEventListener('click',()=>{pon(M);mu()});
$('muPla').addEventListener('click',()=>{if(bot)return calla();para();const q=mq(),o=PCR.musica(q),n=8*q.r;SON.toca(Array.from({length:n},(_,i)=>[q.l[i%8],q.s]));$('muPla').textContent='■ Parar';const t0=performance.now();let u=-1;bot=setInterval(()=>{const i=Math.floor((performance.now()-t0)/1000/q.s);if(i>=n){calla();$('muFig').innerHTML=FIG.notas(q.l,-1,o.p)}else if(i!==u){u=i;$('muFig').innerHTML=FIG.notas(q.l,i%8,o.p)}},50)});
document.querySelectorAll('nav button[data-tab]').forEach(b=>b.addEventListener('click',()=>{para();calla()}));
pon(E);an();pon(M);mu();
})();
