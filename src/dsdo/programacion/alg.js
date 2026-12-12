/* ===== Motor propio del laboratorio de programación de Desarrollo Digital: algoritmos de búsqueda y ordenación, y diagramas de flujo =====
   Funciones puras (sin DOM). tools/test_dsdo_programacion.py las compara con modelos independientes en Python. */
const ALG=(function(){
/* ---------- búsqueda ---------- */
function lineal(a,x){const p=[];for(let i=0;i<a.length;i++){p.push(i);if(a[i]===x)return {pos:i,comps:i+1,pasos:p}}return {pos:-1,comps:a.length,pasos:p}}
/* búsqueda binaria en una lista ordenada: cada paso compara con el elemento central */
function binaria(a,x){let lo=0,hi=a.length-1;const p=[];
 while(lo<=hi){const m=Math.floor((lo+hi)/2);p.push({lo,hi,m,v:a[m]});if(a[m]===x)return {pos:m,comps:p.length,pasos:p};if(a[m]<x)lo=m+1;else hi=m-1}
 return {pos:-1,comps:p.length,pasos:p}}
const maxLineal=n=>n,maxBinaria=n=>n<1?0:Math.floor(Math.log2(n))+1;
/* ---------- ordenación ---------- */
/* burbuja clásica: n − 1 pasadas; en la pasada k se comparan los n − 1 − k primeros pares */
function burbuja(a0){const a=a0.slice(),n=a.length,pas=[];let c=0,s=0;
 for(let k=0;k<n-1;k++){for(let j=0;j<n-1-k;j++){c++;if(a[j]>a[j+1]){[a[j],a[j+1]]=[a[j+1],a[j]];s++}}pas.push(a.slice())}
 return {orden:a,comps:c,swaps:s,pasadas:pas}}
/* selección: en cada pasada busca el menor de lo que queda y lo coloca en su sitio */
function seleccion(a0){const a=a0.slice(),n=a.length,pas=[];let c=0,s=0;
 for(let i=0;i<n-1;i++){let m=i;for(let j=i+1;j<n;j++){c++;if(a[j]<a[m])m=j}if(m!==i){[a[i],a[m]]=[a[m],a[i]];s++}pas.push(a.slice())}
 return {orden:a,comps:c,swaps:s,pasadas:pas}}
const compsOrden=n=>n*(n-1)/2;
/* lista de enteros escrita con comas o espacios (null si no es válida) */
function lista(t){const p=String(t).trim().split(/[\s,;]+/).filter(Boolean);if(!p.length||!p.every(x=>/^-?\d+$/.test(x)))return null;return p.map(Number)}
/* ---------- diagramas de flujo ---------- */
/* nodos: t = ini | fin | ent | sal | proc | dec; [col, fila] para el dibujo; sig (o si / no en las decisiones); f actúa sobre las variables */
const P=(n,ent,nodos,py,res)=>({n,ent,nodos,py,res});
const FLUJOS=[
 P('Par o impar',[['n',7,-50,50]],{
  a:{t:'ini',x:'Inicio',p:[0,0],sig:'b'},b:{t:'ent',x:'Leer n',p:[0,1],sig:'c'},
  c:{t:'dec',x:'n % 2 == 0',p:[0,2],si:'d',no:'e',f:V=>((V.n%2)+2)%2===0},
  d:{t:'sal',x:'Escribir "par"',p:[0,3],sig:'z',f:()=>'par'},e:{t:'sal',x:'Escribir "impar"',p:[1,3],sig:'z',f:()=>'impar'},
  z:{t:'fin',x:'Fin',p:[0,4]}},
  'n = {n}\nif n % 2 == 0:\n    print("par")\nelse:\n    print("impar")','salida'),
 P('Mayor de tres números',[['a',4,-50,50],['b',9,-50,50],['c',2,-50,50]],{
  a:{t:'ini',x:'Inicio',p:[0,0],sig:'b'},b:{t:'ent',x:'Leer a, b, c',p:[0,1],sig:'c'},c:{t:'proc',x:'m = a',p:[0,2],sig:'d',f:V=>{V.m=V.a}},
  d:{t:'dec',x:'b > m',p:[0,3],si:'e',no:'f',f:V=>V.b>V.m},e:{t:'proc',x:'m = b',p:[0,4],sig:'f',f:V=>{V.m=V.b}},
  f:{t:'dec',x:'c > m',p:[0,5],si:'g',no:'h',f:V=>V.c>V.m},g:{t:'proc',x:'m = c',p:[0,6],sig:'h',f:V=>{V.m=V.c}},
  h:{t:'sal',x:'Escribir m',p:[0,7],sig:'z',f:V=>String(V.m)},z:{t:'fin',x:'Fin',p:[0,8]}},
  'a = {a}\nb = {b}\nc = {c}\nm = a\nif b > m:\n    m = b\nif c > m:\n    m = c\nprint(m)','m'),
 P('Suma de 1 a n',[['n',5,1,30]],{
  a:{t:'ini',x:'Inicio',p:[0,0],sig:'b'},b:{t:'ent',x:'Leer n',p:[0,1],sig:'c'},c:{t:'proc',x:'s = 0 · i = 1',p:[0,2],sig:'d',f:V=>{V.s=0;V.i=1}},
  d:{t:'dec',x:'i <= n',p:[0,3],si:'e',no:'g',f:V=>V.i<=V.n},e:{t:'proc',x:'s = s + i',p:[0,4],sig:'f',f:V=>{V.s+=V.i}},
  f:{t:'proc',x:'i = i + 1',p:[0,5],sig:'d',f:V=>{V.i+=1}},g:{t:'sal',x:'Escribir s',p:[1,4],sig:'z',f:V=>String(V.s)},z:{t:'fin',x:'Fin',p:[1,5]}},
  'n = {n}\ns = 0\ni = 1\nwhile i <= n:\n    s = s + i\n    i = i + 1\nprint(s)','s'),
 P('Factorial de n',[['n',5,0,12]],{
  a:{t:'ini',x:'Inicio',p:[0,0],sig:'b'},b:{t:'ent',x:'Leer n',p:[0,1],sig:'c'},c:{t:'proc',x:'f = 1',p:[0,2],sig:'d',f:V=>{V.f=1}},
  d:{t:'dec',x:'n > 1',p:[0,3],si:'e',no:'g',f:V=>V.n>1},e:{t:'proc',x:'f = f * n',p:[0,4],sig:'f2',f:V=>{V.f*=V.n}},
  f2:{t:'proc',x:'n = n - 1',p:[0,5],sig:'d',f:V=>{V.n-=1}},g:{t:'sal',x:'Escribir f',p:[1,4],sig:'z',f:V=>String(V.f)},z:{t:'fin',x:'Fin',p:[1,5]}},
  'n = {n}\nf = 1\nwhile n > 1:\n    f = f * n\n    n = n - 1\nprint(f)','f'),
 P('Calificación de una nota',[['nota',7,0,10]],{
  a:{t:'ini',x:'Inicio',p:[0,0],sig:'b'},b:{t:'ent',x:'Leer nota',p:[0,1],sig:'c'},
  c:{t:'dec',x:'nota >= 9',p:[0,2],si:'s1',no:'d',f:V=>V.nota>=9},s1:{t:'sal',x:'"Sobresaliente"',p:[1,2],sig:'z',f:()=>'Sobresaliente'},
  d:{t:'dec',x:'nota >= 7',p:[0,3],si:'s2',no:'e',f:V=>V.nota>=7},s2:{t:'sal',x:'"Notable"',p:[1,3],sig:'z',f:()=>'Notable'},
  e:{t:'dec',x:'nota >= 6',p:[0,4],si:'s3',no:'g',f:V=>V.nota>=6},s3:{t:'sal',x:'"Bien"',p:[1,4],sig:'z',f:()=>'Bien'},
  g:{t:'dec',x:'nota >= 5',p:[0,5],si:'s4',no:'s5',f:V=>V.nota>=5},s4:{t:'sal',x:'"Suficiente"',p:[1,5],sig:'z',f:()=>'Suficiente'},
  s5:{t:'sal',x:'"Insuficiente"',p:[0,6],sig:'z',f:()=>'Insuficiente'},z:{t:'fin',x:'Fin',p:[0,7]}},
  'nota = {nota}\nif nota >= 9:\n    print("Sobresaliente")\nelif nota >= 7:\n    print("Notable")\nelif nota >= 6:\n    print("Bien")\nelif nota >= 5:\n    print("Suficiente")\nelse:\n    print("Insuficiente")','salida'),
 P('Máximo común divisor (Euclides)',[['a',48,1,500],['b',18,0,500]],{
  a:{t:'ini',x:'Inicio',p:[0,0],sig:'b'},b:{t:'ent',x:'Leer a, b',p:[0,1],sig:'c'},
  c:{t:'dec',x:'b != 0',p:[0,2],si:'d',no:'g',f:V=>V.b!==0},d:{t:'proc',x:'r = a % b',p:[0,3],sig:'e',f:V=>{V.r=V.a%V.b}},
  e:{t:'proc',x:'a = b',p:[0,4],sig:'f',f:V=>{V.a=V.b}},f:{t:'proc',x:'b = r',p:[0,5],sig:'c',f:V=>{V.b=V.r}},
  g:{t:'sal',x:'Escribir a',p:[1,3],sig:'z',f:V=>String(V.a)},z:{t:'fin',x:'Fin',p:[1,4]}},
  'a = {a}\nb = {b}\nwhile b != 0:\n    r = a % b\n    a = b\n    b = r\nprint(a)','a')];
/* ejecuta un diagrama con unos datos de entrada: lista de pasos (nodo, variables, salida) */
function ejecutar(F,ent,max){max=max||2000;const V={},sal=[],pasos=[];let id=Object.keys(F.nodos)[0],k=0;
 while(id){const N=F.nodos[id];if(++k>max)return {ok:false,error:'Más de '+max+' pasos: posible bucle infinito',pasos,sal,V};
  if(N.t==='ent')F.ent.forEach(e=>{V[e[0]]=ent[e[0]]});
  let nx=N.sig,c=null;
  if(N.t==='proc')N.f(V);else if(N.t==='sal')sal.push(N.f(V));else if(N.t==='dec'){c=!!N.f(V);nx=c?N.si:N.no}
  pasos.push({id,t:N.t,x:N.x,c,V:Object.assign({},V),sal:sal.slice()});if(N.t==='fin')break;id=nx}
 return {ok:true,pasos,sal,V}}
/* programa equivalente en Python con los datos de entrada sustituidos */
const python=(F,ent)=>F.py.replace(/\{(\w+)\}/g,(_,k)=>String(ent[k]));
return {lineal,binaria,maxLineal,maxBinaria,burbuja,seleccion,compsOrden,lista,FLUJOS,ejecutar,python}})();
