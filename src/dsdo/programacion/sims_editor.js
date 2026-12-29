/* ===== Simulación 1 · Editor y ejecución paso a paso ===== */
(function(){
const EJ=[
 {n:'Hola y operaciones',s:'nombre = "Ada"\nedad = 16\nprint("Hola,", nombre)\nprint("Dentro de 5 años tendrás", edad + 5)\nprint("División entera:", 17 // 5, "resto:", 17 % 5)'},
 {n:'Condicional: ¿aprobado?',s:'nota = 6.5\nif nota >= 5:\n    print("Aprobado")\nelse:\n    print("Suspenso")'},
 {n:'Bucle for: tabla del 7',s:'for i in range(1, 11):\n    print(7, "x", i, "=", 7 * i)'},
 {n:'Bucle while: duplicar hasta 1000',s:'x = 1\nveces = 0\nwhile x <= 1000:\n    x = x * 2\n    veces += 1\nprint(x, veces)'},
 {n:'Función: área de un rectángulo',s:'def area(base, altura):\n    return base * altura\n\na = area(4, 2.5)\nprint("Área:", a)'},
 {n:'Contador y acumulador',s:'suma = 0\npares = 0\nfor n in range(1, 21):\n    if n % 2 == 0:\n        pares += 1\n        suma = suma + n\nprint(pares, suma)'},
 {n:'Con un error para depurar',s:'total = 0\nfor i in range(5):\n    total = total + i\nprint(totl)'}];
$('edEj').innerHTML=EJ.map((e,i)=>`<option value="${i}">${e.n}</option>`).join('');
let R=null,k=0,src='';
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function ejecuta(){src=$('edSrc').value;R=PROG.run(src);k=R.steps.length?R.steps.length-1:0;pinta();
 $('edSrc').dispatchEvent(new CustomEvent('editor:mal',{detail:R.ok?[]:[R.error.line]}));return R}
function pinta(){
 const lines=src.split('\n'),st=R.steps[k]||{line:0,vars:{},types:{},out:[],note:''},el=R.ok?null:R.error.line;
 $('edCod').innerHTML=lines.map((l,i)=>`<span class="ln${st.line===i+1?' on':''}"${el===i+1&&k===R.steps.length-1?' style="outline:1px solid #ff7a7a"':''}><span class="no">${i+1}</span>${esc(l)||' '}</span>`).join('');
 const names=Object.keys(st.vars);
 $('edEst').innerHTML=names.length?`<table><thead><tr><th>Variable</th><th>Valor</th><th>Tipo</th></tr></thead><tbody>${names.map(n=>`<tr><td>${n}</td><td>${esc(st.vars[n])}</td><td>${st.types[n]}</td></tr>`).join('')}</tbody></table>`:'<p class="muted">Todavía no hay variables.</p>';
 $('edNota').innerHTML=(st.line?'Línea '+st.line+': ':'')+esc(st.note||'')+(!R.ok&&k===R.steps.length-1?` <span class="edko">${R.error.kind} en la línea ${R.error.line}: ${esc(R.error.msg)}.</span>`:'');
 $('edOut').textContent=st.out.length?st.out.join('\n'):'—';
 $('edPos').textContent='Paso '+k+' de '+Math.max(0,R.steps.length-1);
 kcards('edKp',[['Estado',R.ok?'Terminado sin errores':R.error.kind,R.ok?'el programa llega al final':'línea '+R.error.line],['Pasos',String(Math.max(0,R.steps.length-1)),'instrucciones ejecutadas'],['Variables',String(Object.keys(R.vars).length),'al terminar'],['Líneas escritas',String(R.out.length),'con print']])}
const go=n=>{if(!R)return;k=Math.max(0,Math.min(R.steps.length-1,n));pinta()};
$('edEj').addEventListener('change',()=>{$('edSrc').value=EJ[+$('edEj').value].s;ejecuta()});
$('edRun').addEventListener('click',ejecuta);$('edSig').addEventListener('click',()=>go(k+1));$('edAtr').addEventListener('click',()=>go(k-1));$('edIni').addEventListener('click',()=>go(0));$('edFin').addEventListener('click',()=>go(R.steps.length-1));
$('edSrc').value=EJ[0].s;ejecuta();window.__ed={ejecuta,go,EJ,get R(){return R}};
})();
