/* ===== Simulación 3 · Algoritmos de ordenación y búsqueda ===== */
(function(){
let O=null,k=0,a0=null;
function ordena(){const a=ALG.lista($('alL').value);
 if(!a||a.length<2||a.length>12){O=null;$('alFig').innerHTML='';$('alTxt').innerHTML='<span class="edko">Escribe de 2 a 12 números enteros separados por comas.</span>';kcards('alKp',[]);return null}
 a0=a;O=ALG[$('alM').value](a);k=0;pinta();return O}
function pinta(){const n=a0.length,lst=k===0?a0:O.pasadas[k-1],fijo=$('alM').value==='burbuja'?(k?[...Array(k)].map((_,i)=>n-1-i):[]):[...Array(k)].map((_,i)=>i);
 $('alFig').innerHTML=FIG.barras(lst,fijo);$('alPos').textContent=k===0?'Lista inicial':'Después de la pasada '+k+' de '+O.pasadas.length;
 kcards('alKp',[['Comparaciones',String(O.comps),'n(n − 1)/2 = '+ALG.compsOrden(n)],['Intercambios',String(O.swaps),$('alM').value==='burbuja'?'uno por cada par desordenado':'como máximo n − 1'],['Pasadas',String(O.pasadas.length),'n − 1'],['Resultado',O.orden.join(', '),'lista ordenada']]);
 $('alTxt').innerHTML=$('alM').value==='burbuja'?'En cada pasada el mayor de lo que queda «sube» hasta su sitio (marcado en naranja), como una burbuja.':'En cada pasada se busca el menor de lo que queda y se coloca al principio (los ya colocados, en naranja).'}
const go=n=>{if(!O)return;k=Math.max(0,Math.min(O.pasadas.length,n));pinta()};
['alL','alM'].forEach(id=>{$(id).addEventListener('input',ordena);$(id).addEventListener('change',ordena)});
$('alSig').addEventListener('click',()=>go(k+1));$('alAtr').addEventListener('click',()=>go(k-1));$('alIni').addEventListener('click',()=>go(0));$('alFin').addEventListener('click',()=>go(O?O.pasadas.length:0));
function busca(){const n=rv('buN'),t=$('buX').value.trim(),x=/^-?\d+$/.test(t)?+t:NaN,a=[...Array(n)].map((_,i)=>3*(i+1));$('buNV').textContent=n;
 if(isNaN(x)){$('buFig').innerHTML='';$('buTxt').innerHTML='<span class="edko">Escribe un número entero.</span>';kcards('buKp',[]);return null}
 const l=ALG.lineal(a,x),b=ALG.binaria(a,x);$('buFig').innerHTML=FIG.binaria(a,b);
 kcards('buKp',[['Lineal',l.comps+' comparaciones','máximo '+ALG.maxLineal(n)],['Binaria',b.comps+' comparaciones','máximo '+ALG.maxBinaria(n)],['Posición',b.pos<0?'no está':String(b.pos),'índice desde 0'],['Lista',`3, 6 … ${3*n}`,n+' elementos ordenados']]);
 $('buTxt').innerHTML=`Cada fila es un paso de la búsqueda binaria: en azul, la parte que aún puede contener el número; en naranja, el elemento central con el que se compara. `+(b.pos<0?`<b>${x}</b> no está en la lista.`:`Encuentra el <b>${x}</b> en ${b.comps} paso${b.comps>1?'s':''}; la lineal necesita ${l.comps}.`);
 return {l,b}}
['buN','buX'].forEach(id=>$(id).addEventListener('input',busca));
ordena();busca();window.__al={ordena,go,busca,get O(){return O}};
})();
