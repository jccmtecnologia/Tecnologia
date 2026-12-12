/* ===== Simulación 2 · Cifrado César y SHA-256 ===== */
(function(){
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function cesar(){const t=$('csTx').value,k=rv('csK'),c=SEC.cesar(t,k);$('csKV').textContent=k;$('csOut').textContent=c;
 $('csBf').innerHTML='<table><thead><tr><th>Clave probada</th><th>Resultado</th></tr></thead><tbody>'+[...Array(27)].map((_,i)=>`<tr${i===k?' style="outline:1px solid #7ee8b4"':''}><td>${i}</td><td class="mono" style="text-align:left">${esc(SEC.cesar(c,-i))}</td></tr>`).join('')+'</tbody></table>';
 return c}
function hash(){const a=$('hsA').value,b=$('hsB').value,ha=SEC.sha256(a),hb=SEC.sha256(b),d=SEC.bitsDistintos(ha,hb);
 $('hsHA').textContent=ha;$('hsHB').textContent=hb;
 let dif=0;const A=[...a],B=[...b];for(let i=0;i<Math.max(A.length,B.length);i++)if(A[i]!==B[i])dif++;
 kcards('hsKp',[['Caracteres distintos',String(dif),'entre A y B'],['Bits distintos del resumen',d+' de 256',nf(d/256*100,1)+' %'],['Longitud del resumen','256 bits','64 cifras hexadecimales'],['¿Iguales?',ha===hb?'Sí':'No','mismo texto ⇒ mismo resumen']]);
 $('hsTxt').innerHTML=FIG.avalancha(ha,hb)+(ha===hb?'Los textos son idénticos y sus resúmenes también: así se comprueba que un archivo no se ha modificado.':`Basta cambiar ${dif} carácter${dif===1?'':'es'} para que cambie aproximadamente la mitad de los bits: es el <b>efecto avalancha</b>. Por eso un resumen sirve para detectar cualquier modificación y para guardar contraseñas sin guardarlas en claro.`);
 return {ha,hb,d}}
['csTx','csK'].forEach(id=>$(id).addEventListener('input',cesar));['hsA','hsB'].forEach(id=>$(id).addEventListener('input',hash));
cesar();hash();window.__cs={cesar,hash};
})();
