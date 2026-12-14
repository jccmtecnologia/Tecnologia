/* ===== Simulación 2 · Traza paso a paso ===== */
(function(){
const PR=[
 {n:'Suma de los N primeros números',s:'n = {N}\nsuma = 0\nfor i in range(1, n + 1):\n    suma = suma + i\nprint(suma)',v:'suma'},
 {n:'Factorial de N',s:'n = {N}\nf = 1\nwhile n > 1:\n    f = f * n\n    n = n - 1\nprint(f)',v:'f'},
 {n:'Contar los pares hasta N',s:'n = {N}\ncuenta = 0\nfor i in range(1, n + 1):\n    if i % 2 == 0:\n        cuenta += 1\nprint(cuenta)',v:'cuenta'},
 {n:'Mayor de una serie',s:'n = {N}\nmayor = 0\nfor i in range(n):\n    x = (i * 7 + 3) % 10\n    if x > mayor:\n        mayor = x\nprint(mayor)',v:'mayor'},
 {n:'Función: cuadrado y suma',s:'def cuadrado(x):\n    return x * x\n\nn = {N}\ntotal = 0\nfor i in range(1, n + 1):\n    total = total + cuadrado(i)\nprint(total)',v:'total'}];
$('tzP').innerHTML=PR.map((p,i)=>`<option value="${i}">${p.n}</option>`).join('');
let R=null,k=0,src='',vars=[];
const cargar=()=>{const p=PR[+$('tzP').value];src=p.s.replace(/\{N\}/g,$('tzN').value);R=PROG.run(src);k=0;
 const fin=R.steps[R.steps.length-1];vars=Object.keys(R.vars);$('tzV').innerHTML=vars.map(v=>`<option>${v}</option>`).join('');$('tzV').value=p.v;$('tzNV').textContent=$('tzN').value;$('tzPred').value='';$('tzRes').innerHTML='';pinta()};
function pinta(){
 const st=R.steps[k],lines=src.split('\n');
 $('tzCod').innerHTML=lines.map((l,i)=>`<span class="ln${st.line===i+1?' on':''}"><span class="no">${i+1}</span>${l.replace(/&/g,'&amp;').replace(/</g,'&lt;')||' '}</span>`).join('');
 const names=Object.keys(st.vars);
 $('tzEst').innerHTML=names.length?`<table><thead><tr><th>Variable</th><th>Valor</th><th>Tipo</th></tr></thead><tbody>${names.map(n=>`<tr><td>${n}</td><td>${st.vars[n]}</td><td>${st.types[n]}</td></tr>`).join('')}</tbody></table>`:'<p class="muted">Todavía no hay variables.</p>';
 $('tzNota').textContent=(st.line?'Línea '+st.line+': ':'')+st.note+(st.depth>1?' (dentro de '+st.frame+')':'');
 $('tzOut').textContent=st.out.length?st.out.join(' · '):'—';
 $('tzPos').textContent='Paso '+k+' de '+(R.steps.length-1)}
const go=n=>{k=Math.max(0,Math.min(R.steps.length-1,n));pinta()};
$('tzSig').addEventListener('click',()=>go(k+1));$('tzAtr').addEventListener('click',()=>go(k-1));$('tzIni').addEventListener('click',()=>go(0));$('tzFin').addEventListener('click',()=>go(R.steps.length-1));
['tzP','tzN'].forEach(id=>$(id).addEventListener('input',cargar));
$('tzCom').addEventListener('click',()=>{const v=$('tzV').value,real=R.vars[v],txt=$('tzPred').value.trim().replace(',','.');
 if(!txt)return $('tzRes').innerHTML='<p class="edko">Escribe una predicción.</p>';
 const ok=PROG.show(real)===txt||(+txt===+real[1]&&real[0]!=='str');
 $('tzRes').innerHTML=ok?`<p class="edok">✔ Correcto: ${v} = <b>${PROG.show(real)}</b> al terminar.</p>`:`<p class="edko">✘ No coincide. Avanza paso a paso y revisa el valor de «${v}» en cada vuelta.</p>`;
 if(ok)go(R.steps.length-1)});
cargar();window.__tz={cargar,go,get R(){return R}};
})();
