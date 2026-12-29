/* ===== Banco de programación · el programa con bloques de Scratch =====
   El programa pasa a un árbol de bloques de Scratch 3 y de ese árbol salen el texto y el dibujo, así que no pueden dejar de coincidir.
   El dibujo lo hace scratchblocks (vendor/scratchblocks.js), que se descarga la primera vez que se pide; sin él queda el texto.
     Bloque: {o: clase de BLOQUE, p: [huecos], id: instrucción, b: dentro, z: «si no»}     {o:'propio'|'define', n:'encender luz %s', p}
     Hueco: 5 · 'texto' · {v:'variable'} (su valor) · {d:'variable'} (su nombre, para cambiarla) · otro bloque redondo o de punta
   Lo que Scratch no tiene: «repetir mientras» (es «repetir hasta que» con la condición contraria), ≤, ≥ y ≠ (se niega la comparación contraria),
   contador de vueltas (una variable) y bloques propios que respondan: lo que ve el escenario está en variables. */
const BPS=(()=>{
const BLOQUE={bandera:['events','hat','al hacer clic en @greenFlag'],define:['custom','define-hat','definir'],propio:['custom','stack',''],
 esperar:['control','stack','esperar %n segundos'],repetir:['control','c-block','repetir %n'],siempre:['control','c-block cap','por siempre'],hasta:['control','c-block','repetir hasta que %b'],si:['control','c-block','si %b entonces'],
 decir:['looks','stack','decir %s'],dar:['variables','stack','dar a %d el valor %s'],sumar:['variables','stack','sumar a %d %n'],
 '+':['operators','reporter','%n + %n'],'-':['operators','reporter','%n - %n'],'*':['operators','reporter','%n * %n'],
 '<':['operators','boolean','%s < %s'],'>':['operators','boolean','%s > %s'],'=':['operators','boolean','%s = %s'],and:['operators','boolean','%b y %b'],or:['operators','boolean','%b o %b'],no:['operators','boolean','no %b']};
/** Variables del escenario. Llevan espacios o están reservadas: no pueden coincidir con las del programa. */
const VE={libre:'hay sitio delante',derLibre:'hay sitio a la derecha',izqLibre:'hay sitio a la izquierda',pulsado:'botón pulsado',temperatura:'temperatura'};
const PREPARA='preparar el escenario',LUZ={verde:'verde',ambar:'ámbar',rojo:'roja'};
const B=(o,...p)=>({o,p});
/** El tiempo mueve el botón y la temperatura: en esos programas «esperar» es un bloque propio que además los cambia. */
const mide=P=>P.e==='termostato'||JSON.stringify([P.b,P.f||[]]).includes('"pulsado"');
function num(e,A){if(typeof e==='number')return e;if(typeof e==='string')return {v:e};if('p' in e)return A[e.p];if('f' in e)return {v:VE[e.f]};return B(e.o,num(e.a,A),num(e.b,A))}
function cond(c,A,al){                                                    // al: la condición contraria
 if(c.val)return B('=',1,al?2:1);if(c.no)return cond(c.no,A,!al);const no=x=>al?B('no',x):x;
 if(c.f)return B('=',{v:VE[c.f]},al?'no':'sí');if(c.o==='and'||c.o==='or')return no(B(c.o,cond(c.a,A),cond(c.b,A)));
 const [o,n]={'<':['<'],'>':['>'],'==':['='],'<=':['>',1],'>=':['<',1],'!=':['=',1]}[c.o],x=B(o,num(c.a,A),num(c.b,A));return Boolean(n)!==Boolean(al)?B('no',x):x}
function orden(s,P,A){const n=BP.ORDENES[s.f][0];if(s.f==='encender')return {o:'propio',n:n+' %s',p:[LUZ[s.a[0]]]};
 if(s.f==='esperar')return mide(P)?{o:'propio',n:'esperar %s segundos',p:[num(s.a[0],A)]}:B('esperar',num(s.a[0],A));return {o:'propio',n,p:[]}}
/** Instrucción → bloques. El que lleva su id es el que se señala al ejecutar. */
function uno(s,P,A){const id=s.id,mas=s.k==='set'&&s.e&&s.e.o==='+'&&s.e.a===s.v;
 if(s.k==='cmd')return [{...orden(s,P,A),id}];if(s.k==='fn')return [{o:'propio',n:s.n,p:[],id}];if(s.k==='say')return [{...B('decir',num(s.e,A)),id}];
 if(s.k==='set')return [{...(mas?B('sumar',{d:s.v},num(s.e.b,A)):B('dar',{d:s.v},num(s.e,A))),id}];
 if(s.k==='rep'){const r={...B('repetir',num(s.n,A)),id,b:serie(s.b,P,A,s.u?[B('sumar',{d:s.v},1)]:[])};return s.u?[B('dar',{d:s.v},0),r]:[r]}
 if(s.k==='while')return [s.c.val?{o:'siempre',p:[],id,b:serie(s.b,P,A)}:{...B('hasta',cond(s.c,A,true)),id,b:serie(s.b,P,A)}];
 return [{...B('si',cond(s.c,A)),id,b:serie(s.b,P,A),...(s.z&&s.z.length?{z:serie(s.z,P,A)}:{})}]}
/** Debajo de «por siempre» no encaja nada: si después hay algo, se repite hasta que 1 sea 2. */
const serie=(b,P,A,fin=[])=>[...b.flatMap(s=>uno(s,P,A)),...fin].map((x,i,t)=>x.o==='siempre'&&i<t.length-1?{...x,o:'hasta',p:[B('=',1,2)]}:x);
/** Los montones de bloques: las funciones del programa y, al final, el que empieza con la bandera. */
function arbol(P,AA){const A=BP.ajustes(P,AA);return [...BP.funs(P).map(q=>[{o:'define',n:q.n,p:[]},...serie(q.b,P,A)]),[{o:'bandera',p:[]},{o:'propio',n:PREPARA,p:[]},...serie(BP.prog(P),P,A)]]}
/** Trozos de la cabeza de un bloque: palabras y huecos [clase, valor]. */
function trozos(x){const [,,t]=BLOQUE[x.o];let i=0;return ((t?t+' ':'')+(x.n||'')).trim().split(/(%[a-z]|@\w+)/).map(w=>w.trim()).filter(Boolean).map(w=>w[0]==='%'?[w[1],x.p[i++]]:w)}

/* ---------- texto, con la escritura de scratchblocks ---------- */
const hueco=([c,v])=>typeof v==='object'?v.d!==undefined?`[${v.d} v]`:v.v!==undefined?`(${v.v})`:BLOQUE[v.o][1]==='boolean'?`<${cabeza(v)}>`:`(${cabeza(v)})`:typeof v==='number'?`(${v})`:`[${v}]`;
const cabeza=x=>trozos(x).map(w=>typeof w==='string'?w.replace('@greenFlag','⚑'):hueco(w)).join(' ');
function texto(b,n=0){const t='  '.repeat(n),o=[];for(const x of b){o.push({t:t+cabeza(x),...(x.id?{id:x.id}:{})});if(!x.b)continue;o.push(...texto(x.b,n+1));if(x.z)o.push({t:t+'si no'},...texto(x.z,n+1));o.push({t:t+'fin'})}return o}
const lineas=(P,A)=>arbol(P,A).flatMap((b,i)=>[...(i?[{t:''}]:[]),...texto(b)]);
const frase=(s,P,A)=>{const x=uno(s,P,A).find(y=>y.id===s.id);return cabeza(x)};

/* ---------- dibujo ---------- */
let pide=null;
/** Descarga scratchblocks. Da «true» si está listo; si no se puede, «false», y se ve el texto. */
const carga=()=>pide||(pide=new Promise(r=>{if(window.scratchblocks)return r(true);const s=document.createElement('script');s.src='../../vendor/scratchblocks.js';s.onload=()=>r(Boolean(window.scratchblocks));s.onerror=()=>{pide=null;s.remove();r(false)};document.head.append(s)}));
/** SVG con los bloques; cada uno lleva data-id para señalar el del paso actual. */
function dibuja(P,A,escala=.9){const S=window.scratchblocks,info=(category,shape)=>({category,shape});
 const val=([c,v])=>typeof v!=='object'?new S.Input(typeof v==='number'&&c!=='s'?'number':'string',String(v)):v.d!==undefined?new S.Input('dropdown',v.d):v.v!==undefined?new S.Block(info('variables','reporter'),[new S.Label(v.v)]):bloque(v);
 const partes=x=>trozos(x).flatMap(w=>typeof w!=='string'?[val(w)]:w[0]==='@'?[new S.Icon(w.slice(1))]:w.split(/ (?=@)/).map(y=>new S.Label(y)));
 const pila=b=>new S.Script(b.map(bloque));
 function bloque(x){const [c,f]=BLOQUE[x.o],h=x.o==='define'?[new S.Label('definir'),new S.Block(info('custom','outline'),[new S.Label(x.n)])]:partes(x);
  if(x.b){h.push(pila(x.b));if(x.z)h.push(new S.Label('si no'),pila(x.z));if(x.o!=='si')h.push(new S.Icon('loopArrow'))}
  const y=new S.Block(info(c,f),h);if(x.id)y.paso=x.id;return y}
 const v=S.newView(new S.Document(arbol(P,A).map(pila)),{style:'scratch3-high-contrast',scale:escala});
 const senala=y=>{(y.scripts||y.blocks||y.children||[]).forEach(senala);if(!y.paso)return;const d=y.draw;y.draw=function(...a){const g=d.apply(this,a);g.dataset.id=y.paso;return g}};senala(v);
 const g=v.render();g.classList.add('scratchblocks-style-scratch3-high-contrast');return g}
BP.anade('scratch','Scratch',{lineas,frase});
return {arbol,lineas,mide,carga,dibuja,BLOQUE,VE,PREPARA}})();
if(typeof module!=='undefined'&&module.exports)module.exports=BPS;
