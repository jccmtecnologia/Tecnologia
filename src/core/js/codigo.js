/* ===== Colores en el código que se muestra (con Prism) =====
   CODIGO.vigila('pre.code') colorea esos bloques y los vuelve a colorear cuando una simulación cambia su contenido.
   Solo envuelve trozos del texto en <span class="tk …">: no cambia el texto, los números de línea ni la línea marcada.
   Lenguaje: el data-l más cercano (python, arduino, pico, javascript, st, sql, pseudo; «no» para no colorear) o, si no lo hay, el que parece por su contenido. */
(()=>{
const G=Prism.languages,NOM={st:'iecst',pico:'python',bloques:'',no:''};
G.insertBefore('python','boolean',{llamada:{pattern:/\b[A-Za-z_]\w*(?=\()/,alias:'function'}});
/* pseudocódigo en español */
G.pseudo={comment:/#.*/,string:/"[^"\n]*"|«[^»\n]*»/,keyword:/(^|[^\wáéíóúñ])(?:si no|si|repetir(?: hasta| mientras)?|veces|fin mientras|mientras|hacer|hasta|algoritmo|leer|escribir|para cada|para|fin|decir|mostrar|preguntar|encender|apagar|esperar)(?![\wáéíóúñ])/i,number:/\b\d+(?:[.,]\d+)?\b/};
G.pseudo.keyword={pattern:G.pseudo.keyword,lookbehind:true};
const CLASE={keyword:'k',boolean:'k',directive:'k','directive-hash':'k',string:'s',char:'s',number:'n',comment:'c',function:'f',builtin:'f','class-name':'f',constant:'f',symbol:'n',variable:'f'};
function lengua(el,t){const q=el.closest('[data-l]'),l=q&&q.dataset.l;if(q)return NOM[l]??l;
 if(/^\s*(?:SELECT|INSERT|UPDATE|CREATE)\b/.test(t))return 'sql';if(/[;{}][ \t]*(?:\/\/.*)?$/m.test(t)||/^\s*(?:\/\/|#include|void\b|int\b)/m.test(t))return 'arduino';
 if(/^\s*(?:si|si no|repetir|mientras|decir|algoritmo|leer)\b/im.test(t))return 'pseudo';return 'python'}
/** Trozos con color: [inicio, fin, clase]. */
function trozos(t,g){const o=[];let i=0;(function ve(x,c){if(typeof x==='string'){if(c&&x)o.push([i,i+x.length,c]);i+=x.length;return}if(Array.isArray(x)){x.forEach(y=>ve(y,c));return}
  const k=CLASE[x.type]||[].concat(x.alias||[]).map(a=>CLASE[a]).find(Boolean)||c;ve(x.content,x.type==='interpolation'?'':k)})(Prism.tokenize(t,g),'');return o}
/** Colorea un bloque y devuelve su lenguaje. */
function pinta(el){el.querySelectorAll('.tk').forEach(x=>x.replaceWith(...x.childNodes));el.normalize();
 const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),N=[];let t='',antes=null;
 for(let n;(n=w.nextNode());){if(n.parentElement.closest('.no'))continue;let h=n;while(h.parentNode!==el)h=h.parentNode;if(N.length&&h!==antes&&(h.nodeType===1&&(/^(?:LI|DIV)$/.test(h.tagName)||h.classList.contains('ln'))))t+='\n';antes=h;N.push([n,t.length]);t+=n.data}
 const l=lengua(el,t),g=G[l];if(!g)return l;const T=trozos(t,g);let j=0;
 for(const [n,a] of N){const z=a+n.data.length;while(j<T.length&&T[j][1]<=a)j++;let p=a,f=null;const mas=(x,y,c)=>{if(y<=x)return;const s=n.data.slice(x-a,y-a);f=f||document.createDocumentFragment();if(c){const e=document.createElement('span');e.className='tk '+c;e.textContent=s;f.append(e)}else f.append(s)};
  for(let q=j;q<T.length&&T[q][0]<z;q++){const x=Math.max(a,T[q][0]),y=Math.min(z,T[q][1]);mas(p,x,'');mas(x,y,T[q][2]);p=y}if(f){mas(p,z,'');n.replaceWith(f)}}
 return l}
function vigila(sel){const o=new MutationObserver(ms=>{const S=new Set();for(const m of ms){const e=m.target.nodeType===1?m.target:m.target.parentElement,c=e&&e.closest(sel);if(c){S.add(c);continue}for(const n of m.addedNodes)if(n.nodeType===1){if(n.matches(sel))S.add(n);else n.querySelectorAll(sel).forEach(x=>S.add(x))}}
  if(!S.size)return;S.forEach(e=>{if(e.isConnected)pinta(e)});o.takeRecords()});
 document.querySelectorAll(sel).forEach(pinta);o.observe(document.body,{childList:true,characterData:true,subtree:true})}
/** Trozos con color de un texto suelto, para el cuadro donde se escribe: [inicio, fin, clase]. */
const deTexto=(t,l)=>{const g=G[NOM[l]??l];return g?trozos(t,g):[]};
window.CODIGO={lengua,pinta,vigila,deTexto};
})();
