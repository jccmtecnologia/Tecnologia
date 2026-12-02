/* ===== Simulación 1 · Esfuerzos simples, triangulación y vuelco ===== */
(function(){
const nf=ES.nf;let view='esf',tipo='traccion',qz=null;
const TXT={
 traccion:['Tracción','Dos fuerzas iguales y opuestas tiran de la pieza hacia fuera: se <b>alarga</b>.','Cables de grúas y de puentes colgantes, tirantes, la cuerda de una lámpara colgada.'],
 compresion:['Compresión','Las fuerzas empujan la pieza hacia dentro: se <b>acorta</b>.','Pilares y columnas, las patas de una mesa, los cimientos.'],
 flexion:['Flexión','Las cargas son perpendiculares al eje de la pieza y la <b>curvan</b>: una cara se comprime y la otra se tracciona.','Vigas, baldas de estanterías, el tablero de un puente, un trampolín.'],
 torsion:['Torsión','Dos pares de fuerzas en planos perpendiculares al eje la <b>retuercen</b>.','Ejes de motores y de transmisiones, una llave al apretar un tornillo, el pomo de una puerta.'],
 cortadura:['Cortadura (cizalladura)','Dos fuerzas paralelas muy próximas y opuestas tienden a hacer <b>deslizar</b> una sección sobre la otra.','Remaches, tornillos y pasadores, el papel al cortarlo con tijeras, las bisagras.'],
 pandeo:['Pandeo','Una pieza <b>larga y esbelta</b> comprimida se dobla lateralmente con una carga mucho menor que la que la aplastaría.','Pilares muy esbeltos, una regla comprimida por sus extremos, las barras comprimidas de una grúa.']};
const QZ=[['El cable que sostiene una lámpara del techo','traccion'],['La pata de una silla cuando te sientas','compresion'],['La balda de una estantería llena de libros','flexion'],['El eje que transmite el giro de un motor','torsion'],['El pasador de una bisagra','cortadura'],['Un pilar muy alto y delgado','pandeo'],
 ['El tablero de un puente entre dos pilas','flexion'],['Los tirantes de un puente atirantado','traccion'],['Los cimientos de un edificio','compresion'],['Un tornillo que une dos chapas que tiran en sentidos opuestos','cortadura'],['Un destornillador al apretar','torsion'],['Un trampolín de piscina','flexion']];
const VPRE={cartel:{b:1.2,h:3,hF:2.5,P:4,F:1.5},estanteria:{b:0.4,h:2,hF:1.6,P:1.2,F:0.4},armario:{b:0.8,h:2,hF:1,P:3,F:2.4}};
function setView(v){view=v;$('esView').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.v===v));$('esEsf').hidden=v!=='esf';$('esTri').hidden=v!=='tri';$('esVue').hidden=v!=='vue';draw()}
function vst(){const b=rv('esVb'),h=rv('esVh'),hF=Math.min(rv('esVhF'),h),P=rv('esVP'),F=rv('esVF'),Mv=F*hF,Me=P*b/2,Cs=Mv>0?Me/Mv:Infinity,Fmax=P*b/(2*hF);return {b,h,hF,P,F,Mv,Me,Cs,Fmax,vuelca:Mv>Me+1e-9}}
function drawVue(){const o=vst();['b','h','hF','P','F'].forEach(k=>{$('esV'+k+'V').textContent=nf(o[k],2)});$('esVhF').max=o.h;
 $('esVFig').innerHTML=FIG.vuelco({b:o.b,h:o.h,hF:o.hF,W:o.P,F:o.F,tilt:o.vuelca?Math.min(14,4+6*(o.Mv/o.Me-1)):0});
 $('esVMsg').innerHTML=o.vuelca?'<span class="edko">✘ <b>Vuelca</b>: el momento de vuelco supera al estabilizador.</span>':o.Cs<1.5?'<span class="edko">Se sostiene, pero con poco margen (coeficiente menor que 1,5).</span>':'<span class="edok">✔ Estable.</span>';
 kcards('esVK',[['Momento de vuelco',nf(o.Mv,3)+' kN·m','F·h, respecto a O'],['Momento estabilizador',nf(o.Me,3)+' kN·m','P·b/2, respecto a O'],['Coeficiente de seguridad',isFinite(o.Cs)?nf(o.Cs,2):'∞','M<sub>estab.</sub>/M<sub>vuelco</sub> (≥ 1,5 recomendado)'],['Fuerza máxima sin volcar',nf(o.Fmax,3)+' kN','F tal que M<sub>vuelco</sub> = M<sub>estab.</sub>']]);
 $('esVSteps').innerHTML=`<p>El cuerpo volcaría girando alrededor de la arista O, la más alejada de la fuerza. Se comparan los momentos respecto a O:</p><div class="formula">M<sub>vuelco</sub> = F·h = ${nf(o.F,2)}·${nf(o.hF,2)} = <b>${nf(o.Mv,3)} kN·m</b> · M<sub>estab.</sub> = P·b/2 = ${nf(o.P,2)}·${nf(o.b/2,3)} = <b>${nf(o.Me,3)} kN·m</b></div>
 <div class="formula">C<sub>s</sub> = M<sub>estab.</sub>/M<sub>vuelco</sub> = ${isFinite(o.Cs)?nf(o.Cs,3):'∞'} · F<sub>máx</sub> = P·b/(2·h) = <b>${nf(o.Fmax,3)} kN</b></div>
 <p class="muted">Para que no vuelque: base más ancha, más peso abajo (centro de gravedad más bajo), anclajes o tirantes, o reducir la superficie expuesta al viento.</p>`}
function draw(){if(view==='esf'){const k=rv('esK')/100;$('esKV').textContent=nf(k*100,0);$('esFig').innerHTML=FIG.esfuerzo(tipo,k,{W:420,H:230});const t=TXT[tipo];$('esTxt').innerHTML=`<p><b>${t[0]}.</b> ${t[1]}</p><p class="muted">Ejemplos: ${t[2]}</p>`}
 else if(view==='tri'){const k=rv('esTk')/100;$('esTkV').textContent=nf(k*100,0);$('esTriFig').innerHTML=FIG.triang(k)}
 else drawVue()}
function quiz(){qz=QZ[Math.floor(Math.random()*QZ.length)];$('esQBox').hidden=false;$('esQTxt').innerHTML=`¿Qué esfuerzo soporta principalmente <b>${qz[0].toLowerCase()}</b>?`;$('esQMsg').textContent='';
 $('esQOpts').innerHTML=Object.keys(TXT).map(k=>`<button class="btn" type="button" data-qa="${k}">${TXT[k][0].split(' ')[0]}</button>`).join('')}
$('esQOpts').addEventListener('click',e=>{const b=e.target.closest('[data-qa]');if(!b||!qz)return;const ok=b.dataset.qa===qz[1];$('esQMsg').innerHTML=ok?`<span class="edok">✔ Correcto: ${TXT[qz[1]][0].toLowerCase()}.</span>`:`<span class="edko">✘ No: soporta ${TXT[qz[1]][0].toLowerCase()}.</span> ${TXT[qz[1]][1]}`;tipo=qz[1];$('esTipo').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x.dataset.v===tipo));draw()});
$('esView').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setView(b.dataset.v)});
$('esTipo').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tipo=b.dataset.v;$('esTipo').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));draw()});
$('esVPre').addEventListener('change',()=>{const p=VPRE[$('esVPre').value];if(p){$('esVb').value=p.b;$('esVh').value=p.h;$('esVhF').max=p.h;$('esVhF').value=p.hF;$('esVP').value=p.P;$('esVF').value=p.F}draw()});
['esK','esTk'].forEach(id=>$(id).addEventListener('input',draw));
['esVb','esVh','esVhF','esVP','esVF'].forEach(id=>$(id).addEventListener('input',()=>{$('esVPre').value='libre';draw()}));
$('esQ').addEventListener('click',quiz);
draw();
window.__esf={setView,vst,draw,set:o=>{Object.entries(o).forEach(([k,v])=>{const el=$(k);if(el)el.value=v});draw()},tipo:t=>{tipo=t;draw()},quiz,qz:()=>qz};
})();
