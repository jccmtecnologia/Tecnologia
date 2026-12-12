/* ===== Simulación 4 · Pruebas y depuración ===== */
(function(){
const CASOS=[
 {n:'¿Es primo?',f:'es_primo',tipo:'logico',
  mal:'def es_primo(n):\n    for d in range(2, n):\n        if n % d == 0:\n            return False\n    return True',
  bien:'def es_primo(n):\n    if n < 2:\n        return False\n    for d in range(2, n):\n        if n % d == 0:\n            return False\n    return True',
  pr:[[[7],true],[[12],false],[[2],true],[[1],false],[[0],false]],pista:'Con 0 y 1 el bucle no da ninguna vuelta y la función devuelve True. Hay que tratar antes el caso n < 2.'},
 {n:'Máximo común divisor',f:'mcd',tipo:'ejecucion',
  mal:'def mcd(a, b):\n    while b != 0:\n        r = a % b\n        a = b\n    return a',
  bien:'def mcd(a, b):\n    while b != 0:\n        r = a % b\n        a = b\n        b = r\n    return a',
  pr:[[[12,18],6],[[7,5],1],[[20,8],4],[[9,0],9]],pista:'Falta «b = r»: b no cambia nunca y el bucle no termina. El intérprete lo detiene al superar el número máximo de pasos.'},
 {n:'Calificación de una nota',f:'calificacion',tipo:'logico',
  mal:'def calificacion(nota):\n    if nota >= 5:\n        return "Suficiente"\n    elif nota >= 7:\n        return "Notable"\n    elif nota >= 9:\n        return "Sobresaliente"\n    else:\n        return "Insuficiente"',
  bien:'def calificacion(nota):\n    if nota >= 9:\n        return "Sobresaliente"\n    elif nota >= 7:\n        return "Notable"\n    elif nota >= 5:\n        return "Suficiente"\n    else:\n        return "Insuficiente"',
  pr:[[[9.5],'Sobresaliente'],[[7],'Notable'],[[5],'Suficiente'],[[3],'Insuficiente']],pista:'Las condiciones están en orden creciente: un 9,5 ya cumple «nota >= 5» y nunca llega a las siguientes. Se comprueban de mayor a menor.'},
 {n:'Año bisiesto',f:'bisiesto',tipo:'logico',
  mal:'def bisiesto(a):\n    return a % 4 == 0',
  bien:'def bisiesto(a):\n    return (a % 4 == 0 and a % 100 != 0) or a % 400 == 0',
  pr:[[[2024],true],[[1900],false],[[2000],true],[[2023],false]],pista:'Los años múltiplos de 100 no son bisiestos salvo que lo sean de 400: falla con 1900.'},
 {n:'Potencia',f:'potencia',tipo:'sintaxis',
  mal:'def potencia(base, exp):\n    r = 1\n    for i in range(exp)\n        r = r * base\n    return r',
  bien:'def potencia(base, exp):\n    r = 1\n    for i in range(exp):\n        r = r * base\n    return r',
  pr:[[[2,10],1024],[[3,0],1],[[5,3],125]],pista:'Falta «:» al final de la línea del for: el programa no llega a arrancar.'},
 {n:'Media de tres notas',f:'media',tipo:'ejecucion',
  mal:'def media(a, b, c):\n    suma = a + b + c\n    return total / 3',
  bien:'def media(a, b, c):\n    suma = a + b + c\n    return suma / 3',
  pr:[[[3,6,9],6],[[5,5,5],5],[[10,0,2],4]],pista:'Usa «total», una variable que no existe (NameError): el programa se interrumpe al llegar a esa línea.'}];
const TIPO={sintaxis:'de sintaxis',ejecucion:'de ejecución',logico:'lógico'};
$('dpC').innerHTML=CASOS.map((c,i)=>`<option value="${i}">${c.n}</option>`).join('');
const lit=x=>x===true?'True':x===false?'False':typeof x==='string'?'"'+x+'"':String(x);
function igual(got,esp){if(typeof esp==='boolean')return got[0]==='bool'&&got[1]===esp;if(typeof esp==='string')return got[0]==='str'&&got[1]===esp;return (got[0]==='int'||got[0]==='float')&&Math.abs(got[1]-esp)<1e-9}
function ejecuta(c,v){const rows=[];let n=0;
 c.pr.forEach(p=>{const call=c.f+'('+p[0].map(lit).join(', ')+')',r=PROG.run(c[v]+'\nr = '+call,{maxSteps:500});
  const ok=r.ok&&igual(r.vars.r,p[1]);if(ok)n++;rows.push({call,esp:lit(p[1]),got:r.ok?PROG.repr(r.vars.r):r.error.kind+' (línea '+r.error.line+')',ok})});
 return {rows,n}}
function pinta(){const c=CASOS[+$('dpC').value],v=$('dpV').value;$('dpCod').textContent=c[v];$('dpRes').innerHTML='';
 const r=ejecuta(c,v);
 $('dpTab').innerHTML=`<table><thead><tr><th>Llamada</th><th>Esperado</th><th>Obtenido</th><th>Prueba</th></tr></thead><tbody>${r.rows.map(x=>`<tr><td>${x.call}</td><td>${x.esp}</td><td>${x.got}</td><td class="${x.ok?'ok':'ko'}">${x.ok?'✔ pasa':'✘ falla'}</td></tr>`).join('')}</tbody></table>`;
 $('dpTxt').innerHTML=`Pruebas superadas: <b>${r.n} de ${r.rows.length}</b>.`+(r.n===r.rows.length?' La función cumple todos los casos de prueba.':'');
 return r}
$('dpChk').addEventListener('click',()=>{const c=CASOS[+$('dpC').value],ok=$('dpT').value===c.tipo;
 $('dpRes').innerHTML=(ok?'<span class="edok">✔ Correcto:</span> ':'<span class="edko">✘ No:</span> ')+`es un error <b>${TIPO[c.tipo]}</b>. ${c.pista}`});
['dpC','dpV'].forEach(id=>$(id).addEventListener('input',pinta));
pinta();window.__dp={pinta,CASOS,ejecuta};
})();
