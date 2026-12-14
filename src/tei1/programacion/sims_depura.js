/* ===== Simulación 3 · Pruebas, depuración y funciones ===== */
(function(){
const CASOS=[
 {n:'Suma de 1 a n (error lógico)',f:'suma',mal:'def suma(n):\n    t = 0\n    for i in range(1, n):\n        t = t + i\n    return t',bien:'def suma(n):\n    t = 0\n    for i in range(1, n + 1):\n        t = t + i\n    return t',pr:[[1,1],[4,10],[10,55],[0,0]],cl:'lógico',pista:'El bucle termina un valor antes: range(1, n) no incluye n.'},
 {n:'Media de n datos (error de ejecución)',f:'media',mal:'def media(suma, n):\n    return suma / n',bien:'def media(suma, n):\n    if n == 0:\n        return 0\n    return suma / n',pr:[[[12,4],3],[[10,5],2],[[0,0],0],[[7,2],3.5]],cl:'de ejecución',pista:'Con n = 0 se divide entre cero y el programa se interrumpe.',dos:true},
 {n:'Mayor de dos números (error lógico)',f:'mayor',mal:'def mayor(a, b):\n    if a < b:\n        return a\n    return b',bien:'def mayor(a, b):\n    if a > b:\n        return a\n    return b',pr:[[[3,9],9],[[9,3],9],[[5,5],5],[[-2,-7],-2]],cl:'lógico',pista:'El operador de comparación está invertido: devuelve el menor.',dos:true},
 {n:'Cuadrado de un número (error de sintaxis)',f:'cuadrado',mal:'def cuadrado(x)\n    return x * x',bien:'def cuadrado(x):\n    return x * x',pr:[[3,9],[-4,16],[0,0],[1.5,2.25]],cl:'de sintaxis',pista:'Falta el signo «:» al final de la línea de la definición.'},
 {n:'Es par (función reutilizable)',f:'es_par',mal:'def es_par(n):\n    return n % 2 == 1',bien:'def es_par(n):\n    return n % 2 == 0',pr:[[4,true],[7,false],[0,true],[11,false]],cl:'lógico',pista:'La función devuelve True para los impares: el resto debe compararse con 0.'}];
$('dpC').innerHTML=CASOS.map((c,i)=>`<option value="${i}">${c.n}</option>`).join('');
const lit=x=>x===true?'True':x===false?'False':String(x);
function ejecuta(c,v){const code=c[v],rows=[];let n=0;
 c.pr.forEach(p=>{const arg=c.dos?p[0].map(lit).join(', '):lit(p[0]),esp=c.dos?p[1]:p[1];
  const r=PROG.run(code+'\nr = '+c.f+'('+arg+')');
  let got,ok=false,err=null;if(r.ok){got=r.vars.r;ok=PROG.show(got)===PROG.show(typeof esp==='boolean'?['bool',esp]:Number.isInteger(esp)?['int',esp]:['float',esp])||(got[0]!=='str'&&got[0]!=='bool'&&typeof esp==='number'&&+got[1]===esp)}else err=r.error;
  if(ok)n++;rows.push({call:c.f+'('+arg+')',esp:lit(esp),got:r.ok?PROG.show(got):err.kind,ok,err})});
 return {rows,n}}
function pinta(){
 const c=CASOS[+$('dpC').value],v=$('dpV').value;$('dpCod').textContent=c[v];
 const r=ejecuta(c,v);
 $('dpTab').innerHTML=`<table><thead><tr><th>Llamada</th><th>Esperado</th><th>Obtenido</th><th>Prueba</th></tr></thead><tbody>${r.rows.map(x=>`<tr><td>${x.call}</td><td>${x.esp}</td><td>${x.got}</td><td class="${x.ok?'ok':'ko'}">${x.ok?'✔ pasa':'✘ falla'}</td></tr>`).join('')}</tbody></table>`;
 $('dpTxt').innerHTML=`Pruebas superadas: <b>${r.n} de ${r.rows.length}</b>. `+(r.n===r.rows.length?'El programa cumple todos los casos de prueba.':`Error <b>${c.cl}</b>. ${c.pista}`)}
['dpC','dpV'].forEach(id=>$(id).addEventListener('input',pinta));
pinta();window.__dp={pinta,CASOS,ejecuta};
})();
