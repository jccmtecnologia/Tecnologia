/* ===== Simulación 1 · Del dato a la información ===== */
/* Clasificador con comprobación: filas = [texto, clave, explicación] */
function clasificador({caja,out,btn,res,filas,ops,pre}){
 $(caja).innerHTML=filas.map((c,i)=>`<div class="clrow"><label for="${pre}${i}">${c[0]}</label><select id="${pre}${i}"><option value="">Elige…</option>${ops.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select><small id="${pre}${i}R" aria-live="polite"></small></div>`).join('');
 const nom=Object.fromEntries(ops),limpia=()=>{filas.forEach((_,i)=>{$(pre+i+'R').textContent=''});$(out).textContent=''};
 $(btn).addEventListener('click',()=>{const r=filas.map((_,i)=>$(pre+i).value),n=DAT.aciertos(filas,r);
  filas.forEach((c,i)=>{$(pre+i+'R').innerHTML=!r[i]?'Sin responder.':r[i]===c[1]?`<span class="edok">✔ Correcto.</span> ${c[2]}`:`<span class="edko">✘ Es ${nom[c[1]]}.</span> ${c[2]}`});
  $(out).innerHTML=`<span class="pill ${n===filas.length?'ok':'ko'}">${n} de ${filas.length}</span> ${n===filas.length?'Todas correctas.':'Lee las explicaciones y corrige las que faltan.'}`});
 $(res).addEventListener('click',()=>{filas.forEach((_,i)=>{$(pre+i).value=''});limpia()});
 filas.forEach((_,i)=>$(pre+i).addEventListener('change',limpia))}
(function(){
clasificador({caja:'ciBox',out:'ciOut',btn:'ciChk',res:'ciRes',filas:DAT.CASOS,pre:'ci',ops:DAT.FASES.map(f=>[f[0],f[1].toLowerCase()])});
let seed=3;
function calc(){
 const n=rv('leN'),f=rv('leF'),lo=rv('leL'),hi=rv('leH');[['leN',n],['leF',f],['leL',lo],['leH',hi]].forEach(([k,v])=>{$(k+'V').textContent=nf(v,0)});
 const l=DAT.lecturas({n,f:f/100,seed}),o={vac:$('leV').checked,rep:$('leR').checked,ran:$('leI').checked,lo,hi},b=DAT.limpia(l,o),r0=DAT.resume(l),r=DAT.resume(b);
 const buenas=new Set(l.filter(x=>x.v!==null&&x.v!==999&&x.v!==0).map(x=>x.h)).size,q=x=>x===null?'—':nf(x,2)+' °C';
 kcards('leKp',[['Registros recibidos',nf(l.length,0),'para '+nf(n,0)+' minutos'],['Registros usados',nf(r.n,0),nf(l.length-r.n,0)+' descartados'],['Minutos con dato válido',nf(buenas/n*100,2)+' %','completitud'],['Media sin limpiar',q(r0.me),'con todos los registros'],['Media con tus reglas',q(r.me),'el horno está a 180 °C'],['Mínima y máxima',r.mn===null?'—':nf(r.mn,1)+' / '+nf(r.mx,1)+' °C','de los registros usados'],['Dispersión',r.s===null?'—':nf(r.s,2)+' °C','desviación típica']]);
 $('leFig').innerHTML=FIG.lecturas(l,b);$('leLis').textContent=l.map(x=>x.h+': '+(x.v===null?'vacío':nf(x.v,1))).join('; ');
 $('leTxt').innerHTML=!r.n?'<span class="pill ko">Sin datos</span> Tus reglas lo descartan todo.':Math.abs(r.me-180)<=2&&r.s<6?'<span class="pill ok">Información fiable</span> La media representa lo que pasa en el horno.':'<span class="pill ko">Media engañosa</span> Unos pocos registros falsos cambian el resultado. Activa las reglas de limpieza y ajusta el rango.'}
['leN','leF','leL','leH'].forEach(k=>$(k).addEventListener('input',calc));['leV','leR','leI'].forEach(k=>$(k).addEventListener('change',calc));
$('leNew').addEventListener('click',()=>{seed++;calc()});
$('leRes').addEventListener('click',()=>{seed=3;Object.entries({leN:60,leF:15,leL:150,leH:210}).forEach(([k,v])=>{$(k).value=v});['leV','leR','leI'].forEach(k=>{$(k).checked=false});calc()});
calc();
})();
