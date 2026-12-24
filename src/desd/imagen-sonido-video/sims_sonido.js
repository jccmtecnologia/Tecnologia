/* ===== Simulación 2 · Sonido ===== */
(function(){
/* todo el sonido se genera aquí: un zumbido por voz, un ruido por golpe y unas notas por música */
const FR=22050;let ctx=null,src=null,bot=null;
const para=()=>{if(src){try{src.stop()}catch(e){}src=null}if(bot){bot.textContent='▶ Escuchar';bot=null}};
function suena(b,seg,f){const mio=bot===b;para();if(mio)return;ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume();const u=ctx.createBuffer(1,Math.max(1,Math.round(seg*FR)),FR),d=u.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.max(-1,Math.min(1,f(i/FR)))*.5;const s=ctx.createBufferSource();s.buffer=u;s.connect(ctx.destination);s.onended=()=>{if(src===s)para()};src=s;bot=b;b.textContent='■ Parar';s.start()}
const zum=t=>{let s=0;const f=150+14*Math.sin(t*5);for(let k=1;k<6;k++)s+=Math.sin(2*Math.PI*f*k*t)/k;return s*.6};
document.querySelectorAll('nav button[data-tab]').forEach(b=>b.addEventListener('click',para));
const E={soI:0,soF:12,soG:100,soS:false};
const lee=()=>({i:rv('soI'),f:rv('soF'),g:rv('soG'),s:$('soS').checked});
function so(){para();const q=lee(),o=ISV.corta(q);$('soIV').textContent=nf(q.i,1);$('soFV').textContent=nf(q.f,1);$('soGV').textContent=q.g;$('soFig').innerHTML=FIG.ondaF(o,q);
 kcards('soKp',[['Dura',nf(o.dur,1)+' s','de 12 s grabados'],['Voz más alta',nf(o.voz*100,0)+' %','mejor, entre 60 y 100'],['Punto más alto',nf(o.pico*100,0)+' %','no debe pasar de 100']]);
 $('soTxt').innerHTML={corta:'<span class="pill ko">Te comes la voz</span> El corte entra en una de las frases. Mira la onda.',satura:'<span class="pill ko">Se distorsiona</span> Lo que pasa del 100 % se corta y suena mal. ¿Qué sonido llega tan arriba?',baja:'<span class="pill ko">La voz está baja</span> Sube el volumen hasta que la voz pase del 60 %.',sobra:'<span class="pill ko">Sobra silencio</span> Corta más cerca de la voz, al principio y al final.',bien:'<span class="pill ok">Grabación limpia</span> Empieza a tiempo, se entiende y no molesta.'}[o.e]}
Object.keys(E).forEach(k=>$(k).addEventListener('input',so));$('soRes').addEventListener('click',()=>{pon(E);so()});pon(E);so();
$('soPla').addEventListener('click',()=>{const q=lee(),o=ISV.corta(q).o.filter(x=>x!=null),a=Math.round(q.i*20);suena($('soPla'),o.length/20,t=>{const i=Math.min(o.length-1,t*20|0),s=(i+a)/20;return o[i]*(s>=ISV.GOL[0]&&s<ISV.GOL[1]?Math.random()*2-1:zum(t))})});
const M={meV:60,meM:70,meD:false},lm=()=>({v:rv('meV'),m:rv('meM'),d:$('meD').checked});
function me(){para();const q=lm(),o=ISV.mezcla(q);$('meVV').textContent=q.v;$('meMV').textContent=q.m;$('meFig').innerHTML=FIG.mezF(q);
 kcards('meKp',[['Música con voz',nf(o.b,1)+' %','mientras alguien habla'],['La voz suena',o.rel==null?'sola':nf(o.rel,1)+' veces','más que la música; mejor, 4 o más'],['Suma',nf(o.tot,1)+' %','no debe pasar de 100']]);
 $('meTxt').innerHTML={satura:'<span class="pill ko">Se distorsiona</span> Entre las dos pasan del 100 %. Baja una.',baja:'<span class="pill ko">Voz baja</span> Lo importante es lo que decís. Sube la voz al 50 % o más.',tapa:'<span class="pill ko">La música tapa la voz</span> Bájala mientras habláis.',sosa:'<span class="pill ok">Se entiende la voz</span> Aunque la música casi no se oye. ¿Hace falta?',bien:'<span class="pill ok">Buena mezcla</span> La voz manda y la música acompaña.'}[o.e]}
Object.keys(M).forEach(k=>$(k).addEventListener('input',me));$('meRes').addEventListener('click',()=>{pon(M);me()});pon(M);me();
const NO=[262,330,392,330,294,349,440,349];
$('mePla').addEventListener('click',()=>{const q=lm(),o=ISV.mezcla(q);suena($('mePla'),20,t=>{const h=ISV.HAB.some(([a,b])=>t>=a&&t<b),f=NO[(t*2|0)%8],u=t*2%1;return (h?q.v/100*zum(t)*(.55+.45*Math.sin(t*22)):0)+(h?o.b:q.m)/100*Math.sin(2*Math.PI*f*t)*Math.exp(-2*u)})});
})();
