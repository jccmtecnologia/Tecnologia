/* ===== Simulación 3 · Esquemas, instrumentos, ensayo simulado y proyecto con LED ===== */
(function(){
/* ---- A1 · reconocer símbolos ---- */
const KS=Object.keys(FIG.SIMB);let cur=KS[0],aciertos=0,intentos=0;
$('smSel').innerHTML='<option value="">— elige —</option>'+KS.map(k=>`<option value="${k}">${FIG.SIMB[k]}</option>`).join('');
function simb(k){cur=k;$('smFig').innerHTML=FIG.simbolo(k);$('smSel').value='';$('smRes').textContent='';$('smPts').textContent=aciertos+' de '+intentos}
$('smNew').addEventListener('click',()=>{let k;do{k=KS[Math.floor(Math.random()*KS.length)]}while(k===cur&&KS.length>1);simb(k)});
$('smChk').addEventListener('click',()=>{const v=$('smSel').value;if(!v){$('smRes').textContent='Elige un nombre.';return}
 intentos++;if(v===cur){aciertos++;$('smRes').innerHTML='✅ Correcto: es '+FIG.SIMB[cur].toLowerCase()+'.'}else $('smRes').innerHTML='❌ No: es '+FIG.SIMB[cur].toLowerCase()+'.';
 $('smPts').textContent=aciertos+' de '+intentos});
/* ---- A2 · colocar los instrumentos ---- */
function montar(){
 const V=rv('meV'),R1=rv('meR1'),R2=rv('meR2'),amp=$('meA').value,volt=$('meVm').value;
 $('meVV').textContent=nf(V,1);$('meR1V').textContent=nf(R1,0);$('meR2V').textContent=nf(R2,0);
 const m=CC.medidores({V,R1,R2,amp,volt});
 $('meFig').innerHTML=FIG.medidores(amp,volt,{V,R1,R2});
 kcards('meKp',[['Amperímetro',eng(m.A,'A'),amp==='serie'?'en serie':'en paralelo con R₁'],['Voltímetro',nf(m.Vm,2)+' V',volt==='paralelo'?'en paralelo con R₂':'en serie con R₂'],['Montaje',m.ok?'Correcto':'Incorrecto','A en serie · V en paralelo']]);
 $('meTxt').innerHTML=m.ok?`Montaje <b>correcto</b>: por el circuito pasan ${eng(m.I,'A')} (I = V / (R₁ + R₂)) y el voltímetro mide la tensión de R₂, ${nf(m.Vm,2)} V.`:
  (volt==='serie'?`El voltímetro en <b>serie</b> tiene una resistencia enorme: no pasa corriente (el amperímetro marca 0) y el voltímetro marca la tensión de la fuente. Un voltímetro se conecta <b>en paralelo</b> con el elemento.`:
  `El amperímetro en <b>paralelo</b> con R₁ la deja <b>cortocircuitada</b>: toda la corriente pasa por el instrumento (${eng(m.A,'A')}) y puede averiarse. Un amperímetro se conecta <b>en serie</b>.`)}
['meV','meR1','meR2','meA','meVm'].forEach(id=>$(id).addEventListener('input',montar));
/* ---- B · ensayo simulado de una resistencia ---- */
let rows=[];
function ensayar(){
 const R=rv('exR'),V=rv('exV');$('exRV').textContent=nf(R,0);$('exVV').textContent=nf(V,0);
 $('exTeo').innerHTML=`Valor nominal: R = <b>${nf(R,0)} Ω</b>`;pintaTabla(R)}
function pintaTabla(R){
 $('exTab').innerHTML=rows.length?`<table><thead><tr><th>Nº</th><th>V medida (V)</th><th>I medida (mA)</th><th>V/I (Ω)</th></tr></thead><tbody>${rows.map((r,j)=>`<tr><td>${j+1}</td><td>${nf(r.V,2)}</td><td>${nf(r.I*1000,2)}</td><td>${nf(r.V/r.I,1)}</td></tr>`).join('')}</tbody></table>`:'<p class="muted">Aún no hay medidas. Elige una tensión y pulsa «Medir».</p>';
 $('exFig').innerHTML=FIG.vi(rows,R);
 if(!rows.length){kcards('exKp',[['Medidas','0','Haz al menos 3, con tensiones distintas']]);$('exTxt').textContent='';return}
 const r=CC.resumen(rows,R);
 kcards('exKp',[['Medidas',String(rows.length),'filas de la tabla'],['R media',nf(r.Rm,1)+' Ω','media de V/I'],['Error respecto al nominal',nf(r.err,2)+' %','(R media − R) / R'],['R de la recta',nf(r.Rf,1)+' Ω','ajuste por el origen']]);
 $('exTxt').innerHTML=rows.length<3?'Toma al menos <b>3 medidas</b> con tensiones distintas para sacar una conclusión.':`<b>Conclusión.</b> Los puntos medidos se alinean con la recta que pasa por el origen: la intensidad es proporcional a la tensión, como dice la ley de Ohm. La resistencia obtenida (${nf(r.Rm,1)} Ω) se desvía un ${nf(Math.abs(r.err),2)} % del valor nominal, por el error de los instrumentos.`}
$('exMide').addEventListener('click',()=>{const R=rv('exR'),V=rv('exV'),k=rows.length+1;rows.push(CC.medida({k,V,R}));ensayar()});
$('exBorra').addEventListener('click',()=>{rows=[];ensayar()});
$('exR').addEventListener('input',()=>{rows=[];ensayar()});$('exV').addEventListener('input',ensayar);
/* ---- C · proyecto: resistencia para LED ---- */
function proyectar(){
 const Vs=rv('ldVs'),Vf=rv('ldVf'),If=rv('ldI'),N=rv('ldN');
 $('ldVsV').textContent=nf(Vs,0);$('ldVfV').textContent=nf(Vf,1);$('ldIV').textContent=nf(If,0);$('ldNV').textContent=nf(N,0);
 const x=CC.led({Vs,Vf,If,N});
 if(!x.ok){kcards('ldKp',[['Tensión sobrante',nf(x.Vr,2)+' V','Vs − N·Vf']]);$('ldTxt').innerHTML='La fuente no basta para encender tantos LED en serie: la tensión sobrante es cero o negativa. Reduce el número de LED o usa una fuente mayor.';return}
 kcards('ldKp',[['Tensión en la resistencia',nf(x.Vr,2)+' V','Vs − N·Vf'],['R calculada',nf(x.R,1)+' Ω','Vr / If'],['R comercial (E12)',nf(x.Rc,x.Rc<10?1:0)+' Ω','valor igual o superior'],['Intensidad real',nf(x.I*1000,2)+' mA','Vr / R comercial'],['Potencia en R',nf(x.Pr*1000,1)+' mW','Vr · I'],['Potencia normalizada',x.watt,'de la resistencia a montar'],['Potencia de la fuente',nf(x.Pt*1000,1)+' mW','Vs · I']]);
 $('ldTxt').innerHTML=`Para ${N} LED de ${nf(Vf,1)} V a ${nf(If,0)} mA con ${nf(Vs,0)} V hace falta una resistencia de <b>${nf(x.R,1)} Ω</b>; se monta la comercial de <b>${nf(x.Rc,x.Rc<10?1:0)} Ω</b> (${x.watt}), con la que circulan ${nf(x.I*1000,2)} mA, algo menos de lo previsto.`}
['ldVs','ldVf','ldI','ldN'].forEach(id=>$(id).addEventListener('input',proyectar));
simb('resistencia');montar();ensayar();proyectar();window.__es={simb,KS,cur:()=>cur,montar,ensayar,proyectar};
})();
