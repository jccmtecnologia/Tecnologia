/* ===== Banco de programación · lector del código que se escribe a mano (funciones puras) =====
   lee(texto, lenguaje, escenario) → {b, f} (las instrucciones del banco; cada una con ln, su línea) o {error:{n: línea, m: mensaje}}.
   No ejecuta nada de lo escrito: solo reconoce las órdenes del banco. Lo que no conoce se rechaza con su línea y una explicación; nunca se ignora. */
const BPL=(()=>{
const LARGO=6000,NOM={python:'Python',pico:'MicroPython',arduino:'Arduino',javascript:'JavaScript'},IX={python:1,pico:1,arduino:2,javascript:2};
class Mal extends Error{constructor(n,m){super(m);this.n=n}}
const mal=(n,m)=>{throw new Mal(n,m)};
const DE={encender:'semaforo',pulsado:'semaforo',avanzar:'robot',girar:'robot',izquierda:'robot',libre:'robot',derLibre:'robot',izqLibre:'robot',calentar:'termostato',enfriar:'termostato',temperatura:'termostato'};
const PREG=['pulsado','libre','derLibre','izqLibre','temperatura'],DONDE={semaforo:'semáforo',robot:'robot',termostato:'termostato'};
/* lo que existe en el lenguaje, pero no en este banco */
const SI='Este banco solo trabaja con las órdenes que ves en los bloques.',FUERA={break:'Aquí no se puede salir de una repetición con «break»: pon la condición en «while».',continue:'Aquí no hay «continue»: usa «if».',return:'Las funciones de este banco no devuelven datos.',
 import:'No hace falta importar nada.',from:'No hace falta importar nada.',switch:'Aquí no hay «switch»: usa «if».',do:'Aquí no hay «do»: usa «while».',class:SI,try:SI,lambda:SI,with:SI,input:SI,sleep:'Para esperar, escribe esperar(segundos).',delay:'Para esperar, escribe esperar(segundos): aquí se cuenta en segundos, no en milisegundos.',setTimeout:'Para esperar, escribe await esperar(segundos).',
 digitalWrite:'Usa las órdenes del banco, por ejemplo encender(VERDE).',pinMode:'Los pines ya están preparados.',Pin:'Los pines ya están preparados.',machine:'Los pines ya están preparados.',digitalRead:'Usa las preguntas del banco, por ejemplo pulsado().',analogRead:'Usa temperatura().'};
const TIPOS=['float','double','String','bool','boolean','char','byte','long','unsigned'];

/* ---------- palabras y signos ---------- */
function palabras(t,L){const o=[],py=BP.esPy(L);let n=1,k=0;const pon=(q,v,s)=>o.push({q,v,n,...s});
 while(k<t.length){const c=t[k],r=t.slice(k);let m;
  if(c==='\n'){if(py)pon('nl','\n');n++;k++;continue}if(c===' '||c==='\r'){k++;continue}
  if(c==='\t'){if(py&&(k===0||/\n[ \t]*$/.test(t.slice(0,k))))mal(n,'Usa espacios para la sangría, no el tabulador.');k++;continue}
  if(py&&c==='#'||!py&&r.startsWith('//')){while(k<t.length&&t[k]!=='\n')k++;continue}
  if(!py&&r.startsWith('/*')){const f=t.indexOf('*/',k+2);if(f<0)mal(n,'Falta cerrar el comentario con */.');n+=t.slice(k,f).split('\n').length-1;k=f+2;continue}
  if(py&&r.startsWith('//'))mal(n,'En Python, los comentarios empiezan por # y aquí no se divide.');
  if(c==='#')mal(n,L==='arduino'?'No hace falta incluir ni definir nada: quita la línea que empieza por #.':'En JavaScript, los comentarios empiezan por //.');
  if((m=/^\d[\w.]*/.exec(r))){if(/^\d+[.]\d/.test(m[0])||/^\d+[.]$/.test(m[0]))mal(n,'Este banco solo usa números enteros.');if(!/^\d+$/.test(m[0]))mal(n,`«${m[0]}» no es un número ni un nombre: los nombres empiezan por letra.`);if(+m[0]>BPE.NUM)mal(n,`El número ${m[0]} es demasiado grande: hasta ${BPE.NUM}.`);pon('num',+m[0]);k+=m[0].length;continue}
  if((m=/^[\p{L}_][\p{L}\p{N}_]*/u.exec(r))){pon('id',m[0]);k+=m[0].length;continue}
  if(c==='"'||c==="'"||c==='`'){const f=r.slice(1).search(c==='"'?/["\n]/:c==="'"?/['\n]/:/[`\n]/);if(f<0||r[f+1]==='\n')mal(n,'Faltan las comillas que cierran el texto.');pon('txt',r.slice(1,f+1));k+=f+2;continue}
  m=/^(?:===|!==|\*\*|==|!=|<=|>=|\+\+|--|\+=|-=|\*=|\/=|%=|&&|\|\||:=|=>|[-+*/%<>=!(){}[\];:,.&|?@])/.exec(r);if(!m)mal(n,/[“”‘’«»]/.test(c)?`Las comillas «${c}» no valen: usa las rectas ".`:`No entiendo el signo «${c}».`);pon('sg',m[0]);k+=m[0].length}
 return o}
/** Distancia entre dos palabras, para proponer la que se parece. */
function lejos(a,b){let f=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const g=[i];for(let j=1;j<=b.length;j++)g[j]=Math.min(f[j]+1,g[j-1]+1,f[j-1]+(a[i-1]!==b[j-1]));f=g}return f[b.length]}

function lee(texto,L,e){try{if(texto.length>LARGO)mal(1,`El programa es demasiado largo: hasta ${LARGO} letras.`);
 const py=BP.esPy(L),js=L==='javascript',ard=L==='arduino',pin=ard||L==='pico',ix=IX[L],T=palabras(texto,L);let i=0;
 const ORD=new Map(),CON=new Map();for(const [k,x] of Object.entries(BP.ORDENES))if(k==='esperar'?e!=='robot':DE[k]===e)(PREG.includes(k)?CON:ORD).set(x[ix],k);
 const fun=[],F=new Map();let donde=null,bucles=[],pilas=[],hondo=0,cta=0;   // donde: función que se lee (null, el programa)
 const fin=T.length?T[T.length-1].n:1,ve=(d=0)=>T[i+d]||{q:'fin',v:'',n:fin},es=(v,d=0)=>ve(d).v===v&&ve(d).q!=='txt'&&ve(d).q!=='num',saca=()=>T[i++]||ve();
 const di=t=>t.q==='fin'?'el final del programa':t.q==='nl'?'el final de la línea':t.q==='txt'?`"${t.v}"`:`«${t.v}»`,atras=()=>(T[i-1]||ve()).n;
 const pide=(v,m)=>{if(!es(v))mal(ve().q==='nl'||ve().q==='fin'||v===';'||v===')'?atras():ve().n,m||`Falta «${v}» antes de ${di(ve())}.`);return saca()};
 /** Explica un nombre que no se conoce. */
 const raro=(t,uso)=>{const v=t.v;if(Object.hasOwn(FUERA,v))mal(t.n,FUERA[v]);
  for(const [k,x] of Object.entries(BP.ORDENES)){if(x[1]===v||x[2]===v){if(DE[k]&&DE[k]!==e)mal(t.n,`«${v}» es una orden del ${DONDE[DE[k]]}, y este programa es para el ${DONDE[e]}.`);if(x[ix]!==v)mal(t.n,`En ${NOM[L]} se escribe ${x[ix]}, no ${v}.`);if(k==='esperar')mal(t.n,'El robot no usa «esperar»: sus órdenes van una detrás de otra.')}}
  if(T.some((q,j)=>j&&q.v===v&&['def','void','function'].includes(T[j-1].v)))mal(t.n,v===donde?'Una función no puede llamarse a sí misma en este banco: no terminaría.':`Escribe la función «${v}» más arriba, antes de usarla.`);if(v.length<3)return '';
  const c=[...ORD.keys(),...CON.keys(),...F.keys(),...(uso==='var'?creadas():[]),...(py?['print','range','while','for','if','else','elif','def','not','True']:['while','for','if','else',...(js?['console','let','await','async','function']:['Serial','int','void'])])].map(x=>[lejos(v.toLowerCase(),x.toLowerCase()),x]).sort((a,b)=>a[0]-b[0])[0];
  const pista=c&&c[0]<=Math.max(1,Math.floor(v.length/4))?` ¿Querías escribir «${c[1]}»?`:'';return pista};

 /* ---- variables: qué existe en cada sitio ---- */
 const S={main:new Map(),usos:[],loc:new Map(),glob:new Map()};   // Python
 const dueno=new Map();   // Arduino y JavaScript: nombre → dónde se creó
 const creadas=()=>py?[...(donde===null?S.main:S.loc.get(donde)||S.main).keys()]:pilas.flatMap(p=>[...p.keys()]);
 const busca=v=>{for(let j=pilas.length-1;j>=0;j--)if(pilas[j].has(v))return pilas[j].get(v);return null};
 const usa=t=>{const v=t.v,w=BPE.malNombre(v);if(bucles.includes(v))return v;
  if(F.has(v))mal(t.n,`«${v}» es una función: para usarla hacen falta los paréntesis, ${v}().`);
  if(ORD.has(v)||CON.has(v))mal(t.n,`Faltan los paréntesis: ${v}().`);const p=raro(t,'var');if(w&&!p)mal(t.n,w);
  if(py){if(donde===null){if(!S.main.has(v))mal(t.n,`La variable «${v}» todavía no tiene valor.${p||` Escribe antes ${v} = 0.`}`)}
   else if(!S.glob.get(donde).has(v)&&!S.loc.get(donde).has(v))S.usos.push([v,t.n,donde,p])}
  else if(!busca(v))mal(t.n,`La variable «${v}» no está creada${dueno.has(v)?' en este sitio':''}.${p||(dueno.has(v)&&donde!==null||dueno.get(v)==='setup'?` Para compartirla, créala arriba del todo: ${ard?'int':'let'} ${v} = 0;`:` Escribe antes ${ard?'int':'let'} ${v} = 0;`)}`);
  return v};
 const pone=t=>{const v=t.v,w=BPE.malNombre(v);if(bucles.includes(v))mal(t.n,`«${v}» cuenta las vueltas de la repetición: no se puede cambiar dentro.`);if(F.has(v))mal(t.n,`«${v}» ya es el nombre de una función.`);if(w)mal(t.n,w);
  if(py){if(donde===null)S.main.set(v,t.n);else if(!S.glob.get(donde).has(v)){if(S.usos.some(u=>u[0]===v&&u[2]===donde))mal(t.n,`Dentro de una función, para cambiar «${v}» hay que escribir antes global ${v}.`);if(!S.loc.get(donde).has(v))S.loc.get(donde).set(v,t.n)}}
  else{const d=busca(v);if(!d)usa(t);if(d.fija)mal(t.n,`«${v}» es una constante: no se puede cambiar.`)}};
 const crea=(t,fija)=>{const v=t.v,w=BPE.malNombre(v);if(t.q!=='id')mal(t.n,`Falta el nombre de la variable antes de ${di(t)}.`);if(w)mal(t.n,w);if(F.has(v))mal(t.n,`«${v}» ya es el nombre de una función.`);if(busca(v))mal(t.n,`«${v}» ya está creada: para cambiarla, escribe ${v} = … sin ${ard?'int':'let'}.`);
  const aqui=pilas.length===1?'arriba':donde??'setup';if(dueno.has(v)&&dueno.get(v)!==aqui)mal(t.n,`Ya hay otra variable «${v}» en otra parte del programa. Usa otro nombre.`);dueno.set(v,aqui);pilas[pilas.length-1].set(v,{fija})};

 /* ---- expresiones: [expresión, 'n' número, 'b' sí o no, 'c' color] ---- */
 const num=(x,n)=>x[1]==='n'?x[0]:mal(n,x[1]==='c'?'Aquí hace falta un número, no un color.':'Aquí hace falta un número, no una condición.');
 const si=(x,n)=>x[1]==='b'?x[0]:mal(n,x[1]==='c'?'Aquí hace falta una condición, no un color.':`Aquí hace falta una condición, por ejemplo una comparación con < o >${py?'':', o true'}.`);
 const iz=(sub,ops,f)=>()=>{let a=sub();while(ops.some(o=>es(o))){const t=saca();a=f(a,t,sub())}return a};
 const otros=py?{'&&':'and','||':'or','!':'not'}:{and:'&&',or:'||',not:'!'};
 const atomo=()=>{const t=saca();if(t.q==='num')return [t.v,'n'];
  if(t.q==='txt'){const c={'ámbar':'ambar'}[t.v]||t.v;if(pin&&BP.COLOR[c])mal(t.n,`En ${NOM[L]}, el color se escribe sin comillas y en mayúsculas: ${BP.COLOR[c]}.`);if(BP.COLOR[t.v])return [t.v,'c'];mal(t.n,BP.COLOR[c]?'El color se escribe sin tilde: "ambar".':`El texto "${t.v}" no se puede usar aquí: este banco trabaja con números${e==='semaforo'?' y con los colores verde, ambar y rojo':''}.`)}
  if(t.v==='('){const x=todo();pide(')','Falta cerrar un paréntesis.');return x}
  if(t.q==='id'){if(t.v===(py?'True':'true'))return [{val:true},'b'];if(['True','true'].includes(t.v))mal(t.n,`En ${NOM[L]} se escribe ${py?'True':'true'}.`);if(['False','false'].includes(t.v))mal(t.n,'Con esa condición, lo de dentro no se haría nunca.');
   if(pin&&Object.values(BP.COLOR).includes(t.v))return [Object.keys(BP.COLOR).find(k=>BP.COLOR[k]===t.v),'c'];if(!pin&&BP.COLOR[t.v.toLowerCase()]&&!es('('))mal(t.n,`En ${NOM[L]}, el color va entre comillas: "${t.v.toLowerCase()}".`);
   if(pin&&BP.COLOR[t.v]&&!es('('))mal(t.n,`En ${NOM[L]}, el color se escribe en mayúsculas: ${BP.COLOR[t.v]}.`);
   if(es('(')){if(CON.has(t.v)){saca();pide(')',`«${t.v}» no lleva nada entre los paréntesis.`);const k=CON.get(t.v);return [{f:k},k==='temperatura'?'n':'b']}if(ORD.has(t.v)||F.has(t.v))mal(t.n,`«${t.v}» es una orden: no da ningún valor.`);mal(t.n,`No conozco «${t.v}».${raro(t)}`)}
   if(Object.hasOwn(otros,t.v))mal(t.n,`En ${NOM[L]} se escribe ${otros[t.v]}, no ${t.v}.`);return [usa(t),'n']}
  if(t.v==='!'&&py)mal(t.n,'En Python se escribe not, no !.');if('nl fin'.includes(t.q)||[')',':','{',';'].includes(t.v))mal(t.q==='nl'||t.q==='fin'?atras():t.n,'Aquí falta un valor.');mal(t.n,`No esperaba ${di(t)} aquí.`)};
 const uno=()=>{const t=ve();if(es('-')){saca();const x=num(uno(),t.n);return [typeof x==='number'?-x:{o:'-',a:0,b:x},'n']}if(!py&&es('!')){saca();const x=si(uno(),t.n);return [{no:x},'b']}
  const x=atomo();if(['/','%','//','**'].some(o=>es(o)))mal(ve().n,'Este banco solo suma, resta y multiplica: la división da resultados distintos en cada lenguaje.');return x};
 const ari=(a,t,b)=>[{o:t.v,a:num(a,t.n),b:num(b,t.n)},'n'],por=iz(uno,['*'],ari),mas=iz(por,['+','-'],ari),CMP=['<','>','<=','>=','==','!=',...(js?['===','!==']:[])];
 const comp=()=>{const a=mas();if(es('='))mal(ve().n,`Para comparar se escriben dos iguales: ==${js?'=':''}.`);if(!CMP.some(o=>es(o)))return a;const t=saca(),b=mas();if(CMP.some(o=>es(o)))mal(ve().n,`Compara de dos en dos y une las comparaciones con ${py?'and':'&&'}.`);return [{o:{'===':'==','!==':'!='}[t.v]||t.v,a:num(a,t.n),b:num(b,t.n)},'b']};
 const nega=()=>{if(py&&es('not')){const t=saca();return [{no:si(nega(),t.n)},'b']}return comp()};
 const log=o=>(a,t,b)=>[{o,a:si(a,t.n),b:si(b,t.n)},'b'],yy=iz(nega,[py?'and':'&&'],log('and')),todo0=iz(yy,[py?'or':'||'],log('or'));
 const todo=()=>{const x=todo0();if(ve().q==='sg'&&Object.hasOwn(otros,ve().v)||ve().q==='id'&&Object.hasOwn(otros,ve().v))mal(ve().n,`En ${NOM[L]} se escribe ${otros[ve().v]}, no ${ve().v}.`);if(!py&&(es('&')||es('|')))mal(ve().n,`Ese signo va doble: ${ve().v}${ve().v}.`);return x};
 const rango=(x,n,a,z,m)=>{if(typeof x==='number'&&(x<a||x>z))mal(n,m);return x};

 /* ---- instrucciones comunes ---- */
 const nueva=(n,s)=>{if(++cta>BPE.BLOQUES)mal(n,`El programa pasa de ${BPE.BLOQUES} instrucciones, que es el máximo.`);s.ln=n;return s};
 const dentro=(n,f)=>{if(++hondo>BPE.HONDO)mal(n,`Hay más de ${BPE.HONDO} niveles, uno dentro de otro. Saca una parte a una función.`);const r=f();hondo--;return r};
 const cambio=t=>{   // x = …, x += …, x++
  const o=saca();if(o.v==='++'||o.v==='--'){if(py)mal(o.n,`En Python se escribe ${t.v} ${o.v[0]}= 1.`);pone(t);return {k:'set',v:t.v,e:{o:o.v[0],a:t.v,b:1}}}
  if(['+=','-=','*='].includes(o.v)){usa(t);const x=num(todo(),o.n);pone(t);return {k:'set',v:t.v,e:{o:o.v[0],a:t.v,b:x}}}
  if(['/=','%='].includes(o.v))mal(o.n,'Este banco solo suma, resta y multiplica.');if(o.v==='==')mal(o.n,'Para guardar un dato se escribe un solo igual.');if(o.v===':=')mal(o.n,'Para guardar un dato se escribe =.');if(o.v!=='=')mal(o.n,`No esperaba ${di(o)} después de «${t.v}».`);
  const x=num(todo(),o.n);pone(t);return {k:'set',v:t.v,e:x}};
 const ordena=(t,esp)=>{const v=t.v;   // orden(…): el nombre ya está leído
  if(F.has(v)){saca();pide(')','Las funciones de este banco no reciben datos: deja los paréntesis vacíos.');if(js&&!esp)mal(t.n,`Falta await: await ${v}();`);return {k:'fn',n:v}}
  if(CON.has(v))mal(t.n,`«${v}» es una pregunta: úsala dentro de una condición${v==='temperatura'?' o guarda su valor en una variable':''}.`);
  if(!ORD.has(v)){const p=raro(t);mal(t.n,`No conozco la orden «${v}».${p}`)}
  const f=ORD.get(v);saca();const a=[];if(!es(')')){const x=todo();a.push(x)}if(es(','))mal(ve().n,`«${v}» solo lleva un valor.`);pide(')','Falta cerrar el paréntesis.');
  if(f==='encender'){if(!a.length||a[0][1]!=='c')mal(t.n,`Di qué luz se enciende: ${v}(${pin?'VERDE':'"verde"'}).`);return {k:'cmd',f,a:[a[0][0]]}}
  if(f==='esperar'){if(!a.length)mal(t.n,'Di cuántos segundos: esperar(1).');if(js&&!esp)mal(t.n,'Falta await: await esperar(…);');return {k:'cmd',f,a:[rango(num(a[0],t.n),t.n,1,60,'Se puede esperar de 1 a 60 segundos cada vez.')]}}
  if(a.length)mal(t.n,`«${v}» no lleva nada entre los paréntesis.`);return {k:'cmd',f,a:[]}};
 const muestra=t=>{pide('(');if(es(')'))mal(t.n,'Di qué número se muestra.');if(ve().q==='txt'||ve().q==='id'&&/^f$/i.test(ve().v)&&ve(1).q==='txt')mal(t.n,'Aquí solo se muestran números, no textos.');const x=num(todo(),t.n);if(es(','))mal(t.n,'Muestra un solo número cada vez.');pide(')','Falta cerrar el paréntesis.');return {k:'say',e:x}};
 const veces=(x,n)=>rango(x,n,1,100,'Se puede repetir de 1 a 100 veces.');

 let b;
 if(py){
  const finl=()=>{if(ve().q==='nl'||ve().q==='fin'){saca();return}if(es(';'))mal(ve().n,'En Python, escribe cada orden en su línea, sin punto y coma.');if(es('{'))mal(ve().n,'Python no usa llaves: pon dos puntos y sangría.');mal(ve().n,`No esperaba ${di(ve())} aquí.`)};
  const LI=texto.split('\n').map(x=>x.replace('\r','').match(/^ */)[0].length),sang=()=>{while(ve().q==='nl')i++;return ve().q==='fin'?-1:LI[ve().n-1]};
  const cuerpo=(n,s)=>{if(!es(':'))mal(ve().q==='nl'||ve().q==='fin'?atras():ve().n,'Faltan los dos puntos al final de la línea.');saca();if(ve().q!=='nl'&&ve().q!=='fin')mal(ve().n,'Escribe lo de dentro en la línea siguiente, con sangría.');const h=sang();if(h<=s)mal(n,'Falta lo de dentro: escribe la línea siguiente con más sangría.');return bloque(h)};
  const bloque=h=>{const o=[];for(;;){const s=sang();if(s<h)return o;if(s>h)mal(ve().n,'Esta línea tiene demasiada sangría.');linea(o,h)}};
  const linea=(o,h)=>{const t=saca(),n=t.n;if(t.q!=='id')mal(n,`Una línea no puede empezar por ${di(t)}.`);
   if(t.v==='pass'){finl();return}
   if(t.v==='for'){const v=saca();if(v.q!=='id'||!es('in'))mal(n,'Escribe la repetición así: for i in range(3):');saca();if(!es('range'))mal(n,'Escribe la repetición así: for i in range(3):');saca();pide('(');const x=num(todo(),n);if(es(','))mal(n,'Aquí range solo lleva un número: cuántas veces se repite.');pide(')','Falta cerrar el paréntesis de range.');veces(x,n);const w=v.v!=='_'&&(BPE.malNombre(v.v)||(bucles.includes(v.v)?`«${v.v}» ya cuenta otra repetición. Usa otro nombre.`:F.has(v.v)?`«${v.v}» ya es una función.`:S.main.has(v.v)||donde!==null&&S.loc.get(donde).has(v.v)?`«${v.v}» ya es una variable. Usa otro nombre para contar.`:''));if(w)mal(n,w);
    const s=nueva(n,{k:'rep',n:x,b:[],...(v.v==='_'?{}:{v:v.v})});bucles.push(v.v);s.b=dentro(n,()=>cuerpo(n,h));bucles.pop();o.push(s);return}
   if(t.v==='while'){const s=nueva(n,{k:'while',c:si(todo(),n)});s.b=dentro(n,()=>cuerpo(n,h));o.push(s);return}
   if(t.v==='if'){const s=nueva(n,{k:'if',c:si(todo(),n),b:[],z:[]});dentro(n,()=>{s.b=cuerpo(n,h);let q=s,mas=0;while(sang()===h&&es('elif')){const m=saca().n,y=nueva(m,{k:'if',c:si(todo(),m),b:[],z:[]});hondo++;mas++;if(hondo>BPE.HONDO)mal(m,`Hay más de ${BPE.HONDO} niveles: cada elif cuenta como uno.`);y.b=cuerpo(m,h);q.z=[y];q=y}if(sang()===h&&es('else')){const m=saca().n;if(es('if'))mal(m,'En Python se escribe elif.');q.z=cuerpo(m,h)}hondo-=mas});o.push(s);return}
   if(t.v==='else'||t.v==='elif')mal(n,`Este «${t.v}» no tiene su «if» justo encima, con la misma sangría.`);
   if(t.v==='def'){if(h||donde!==null)mal(n,'Las funciones se escriben fuera de todo, sin sangría.');funcion(n,()=>cuerpo(n,h));return}
   if(t.v==='global'){if(donde===null)mal(n,'«global» solo se usa dentro de una función.');do{const v=saca(),w=BPE.malNombre(v.v);if(v.q!=='id'||w)mal(n,w||'Falta el nombre de la variable.');S.glob.get(donde).set(v.v,n)}while(es(',')&&saca());finl();return}
   if(['int','let','var','const','void'].includes(t.v)&&ve().q==='id')mal(n,`Python no usa «${t.v}».`);
   if(pin&&Object.values(BP.COLOR).includes(t.v))mal(n,`Para encender esa luz, escribe encender(${t.v}).`);
   let s;if(t.v==='print')s=muestra(t);else if(es('('))s=ordena(t);else if(ve().q==='sg'&&/=$|^\+\+$|^--$/.test(ve().v))s=cambio(t);else if(ORD.has(t.v)||F.has(t.v)||CON.has(t.v))mal(n,`Faltan los paréntesis: ${t.v}().`);else mal(n,`No entiendo «${t.v}».${raro(t)||(ve().q==='nl'||ve().q==='fin'?'':` Después hay ${di(ve())}.`)}`);
   o.push(nueva(n,s));finl()};
  const funcion=(n,f)=>{const q=saca(),w=BPE.malNombre(q.v);if(q.q!=='id')mal(n,'Falta el nombre de la función.');if(w)mal(n,w);if(F.has(q.v)||S.main.has(q.v))mal(n,`«${q.v}» ya está usado. Elige otro nombre.`);pide('(');pide(')','Las funciones de este banco no reciben datos: deja los paréntesis vacíos.');if(fun.length>=BPE.FUNCIONES)mal(n,`Como mucho, ${BPE.FUNCIONES} funciones.`);
   donde=q.v;S.glob.set(donde,new Map());S.loc.set(donde,new Map());const x=f();donde=null;fun.push({n:q.v,b:x});F.set(q.v,n)};
  const h=sang();if(h>0)mal(ve().n,'La primera línea va sin sangría.');b=h<0?[]:bloque(0);
  for(const [v,n,d,p] of S.usos)if(!S.main.has(v)&&![...S.glob.values()].some(g=>g.has(v)))mal(n,`La variable «${v}» no tiene valor.${p||` Escribe ${v} = 0 en el programa, fuera de la función.`}`);
  for(const [d,l] of S.loc)for(const [v,n] of l)if(S.main.has(v)||[...S.glob.values()].some(g=>g.has(v)))mal(n,`Dentro de una función, para cambiar «${v}» hay que escribir antes global ${v}.`);
  for(const [d,g] of S.glob)for(const [v,n] of g)if(F.has(v))mal(n,`«${v}» es una función, no una variable.`);
 }else{
  const cre=ard?['int','const']:['let','var','const'];
  const pc=()=>{if(es(';')){saca();return}const a=atras();if(js&&(ve().n>a||es('}')||ve().q==='fin'))return;mal(a,ard||ve().n>a?'Falta el punto y coma al final.':`No esperaba ${di(ve())} aquí. ¿Falta el punto y coma?`)};
  const cuerpo=n=>{pilas.push(new Map());let r=[];if(es('{')){saca();while(!es('}')){if(ve().q==='fin')mal(n,'Falta la llave } que cierra lo que empieza aquí.');sent(r)}saca()}else if(es(';'))mal(n,'Sobra el punto y coma: así lo de dentro queda fuera.');else if(ve().q==='fin')mal(n,'Falta lo de dentro, entre llaves { }.');else sent(r);pilas.pop();return r};
  const par=n=>{pide('(',`Falta el paréntesis ( en la línea ${n}.`);const x=si(todo(),n);pide(')','Falta cerrar el paréntesis de la condición.');return x};
  const declara=(o,arriba)=>{let t=saca(),fija=false;if(t.v==='const'){fija=true;if(ard){if(!es('int'))mal(t.n,'Escribe const int.');saca()}}
   do{const v=saca();if(v.q==='id'&&!es('=')&&!es(';')&&!es(','))mal(v.n,es('(')?`No esperaba una función aquí. Las funciones empiezan por ${ard?'void':'async function'}.`:`No esperaba ${di(ve())} después de «${v.v}».`);if(!es('='))mal(v.n,`Da un valor a «${v.v}» al crearla: ${t.v==='const'&&ard?'const int':t.v} ${v.v} = 0;`);saca();const x=num(todo(),v.n);if(arriba&&typeof x!=='number')mal(v.n,'Arriba del todo, una variable solo puede empezar con un número. Cámbiala después, dentro del programa.');crea(v,fija);o.push(nueva(v.n,{k:'set',v:v.v,e:x}))}while(es(',')&&saca());pc()};
  const sent=o=>{const t=ve(),n=t.n;if(es(';')){saca();return}
   if(es('{'))mal(n,'Esta llave no pertenece a nada: falta while, for o if delante.');if(es('++')||es('--')){const q=saca(),v=saca();pone(v);o.push(nueva(n,{k:'set',v:v.v,e:{o:q.v[0],a:v.v,b:1}}));pc();return}
   if(t.q!=='id')mal(n,`Una orden no puede empezar por ${di(t)}.`);
   if(cre.includes(t.v)){declara(o,false);return}if(ard&&TIPOS.includes(t.v))mal(n,'Este banco solo usa variables de tipo int.');
   if(ard&&['let','var'].includes(t.v)||js&&t.v==='int')mal(n,`En ${NOM[L]}, una variable se crea con ${ard?'int':'let'}.`);
   saca();if(t.v==='while'){const s=nueva(n,{k:'while',c:par(n)});s.b=dentro(n,()=>cuerpo(n));o.push(s);return}
   if(t.v==='if'){const s=nueva(n,{k:'if',c:par(n),b:[],z:[]});dentro(n,()=>{s.b=cuerpo(n);if(es('else')){const m=saca().n;if(es('if')){const r=[];sent(r);s.z=r}else s.z=cuerpo(m)}});o.push(s);return}
   if(t.v==='else')mal(n,'Este «else» no tiene su «if» justo delante.');if(t.v==='elif')mal(n,'Aquí se escribe else if.');
   if(t.v==='for'){const ej=`Escribe la repetición así: for (${ard?'int':'let'} i = 0; i < 3; i++) {`;pide('(',ej);if(!es(ard?'int':'let')&&!(js&&es('var')))mal(n,ej);saca();const v=saca();if(v.q!=='id'||!es('='))mal(n,ej);saca();if(ve().q!=='num'||ve().v!==0)mal(n,`${ej} El contador empieza en 0.`);saca();pide(';',ej);if(saca().v!==v.v||!es('<'))mal(n,`${ej} La condición usa el signo <.`);saca();const x=num(mas(),n);pide(';',ej);
    const a=saca(),c=saca();if(a.v===v.v&&c.v==='+='){if(saca().v!==1)mal(n,ej)}else if(!(a.v===v.v&&c.v==='++'||a.v==='++'&&c.v===v.v))mal(n,ej);pide(')','Falta cerrar el paréntesis del for.');veces(x,n);
    const w=BPE.malNombre(v.v)||(bucles.includes(v.v)?`«${v.v}» ya cuenta otra repetición. Usa otro nombre.`:busca(v.v)?`«${v.v}» ya es una variable. Usa otro nombre para contar.`:F.has(v.v)?`«${v.v}» ya es una función.`:'');if(w)mal(n,w);
    const s=nueva(n,{k:'rep',n:x,b:[],v:v.v});bucles.push(v.v);s.b=dentro(n,()=>cuerpo(n));bucles.pop();o.push(s);return}
   if(t.v==='Serial'||t.v==='console'){const m=es('.')?ve(1).v:'';if(ard&&t.v==='Serial'&&m==='begin')mal(n,'Serial ya está preparado: quita esta línea.');if(t.v!==(js?'console':'Serial')||m!==(js?'log':'println'))mal(n,`Para mostrar un número escribe ${js?'console.log':'Serial.println'}(…);`);i+=2;const s=muestra(t);o.push(nueva(n,s));pc();return}
   if(t.v==='print')mal(n,`En ${NOM[L]} se escribe ${js?'console.log':'Serial.println'}(…);`);
   if(t.v==='await'){if(ard)mal(n,'Arduino no usa await.');const q=saca();if(q.q!=='id'||!es('('))mal(n,'Después de await va una orden, como esperar(1).');o.push(nueva(n,ordena(q,true)));pc();return}
   if(['void','function','async'].includes(t.v))mal(n,'Una función no puede ir dentro de otra. ¿Falta cerrar una llave } antes?');
   if(ard&&t.v==='prepara'&&es('(')){saca();pide(')');pc();return}
   let s;if(es('('))s=ordena(t);else if(ve().q==='sg'&&/=$|^\+\+$|^--$/.test(ve().v))s=cambio(t);else if(ORD.has(t.v)||F.has(t.v)||CON.has(t.v))mal(n,`Faltan los paréntesis: ${t.v}().`);else mal(n,`No entiendo «${t.v}».${raro(t)||` Después hay ${di(ve())}.`}`);
   o.push(nueva(n,s));pc()};
  const arr=[],PRI=ard?'setup':'programa';let main=null,lazo=null,llama=false;pilas.push(new Map());
  while(ve().q!=='fin'){const t=ve(),n=t.n;
   if(es(';')){saca();continue}
   if(cre.includes(t.v)){if(main)mal(n,`Crea las variables comunes antes de ${ard?'void setup()':'async function programa()'}.`);declara(arr,true);continue}
   if(ard?es('void'):es('async')||es('function')){saca();if(js){if(t.v==='function')mal(n,'Escribe async function, para que dentro se pueda esperar.');pide('function')}
    const q=saca(),v=q.v;if(q.q!=='id')mal(n,'Falta el nombre de la función.');pide('(');pide(')','Las funciones de este banco no reciben datos: deja los paréntesis vacíos.');if(!es('{'))mal(n,'Falta la llave { que abre la función.');
    if(v===PRI||ard&&v==='loop'){if(v==='loop'?lazo:main)mal(n,`Ya hay otra función ${v}().`);donde=null;const r=cuerpo(n);if(v==='loop')lazo={n,b:r};else main={n,b:r};continue}
    const w=BPE.malNombre(v);if(w)mal(n,w);if(F.has(v)||busca(v)||dueno.has(v))mal(n,`«${v}» ya está usado. Elige otro nombre.`);if(main)mal(n,`Escribe las funciones antes de ${ard?'void setup()':'async function programa()'}.`);if(fun.length>=BPE.FUNCIONES)mal(n,`Como mucho, ${BPE.FUNCIONES} funciones.`);
    donde=v;const x=cuerpo(n);donde=null;fun.push({n:v,b:x});F.set(v,n);continue}
   if(js&&(es('programa')||es('await')&&ve(1).v==='programa')){if(!main)mal(n,'Antes hay que escribir async function programa() { … }.');if(es('await'))saca();saca();pide('(');pide(')');pc();if(llama)mal(n,'El programa solo se pone en marcha una vez.');llama=true;continue}
   if(es('}'))mal(n,'Sobra una llave }.');if(ard&&TIPOS.includes(t.v))mal(n,'Este banco solo usa variables de tipo int.');
   mal(n,ard?'Las órdenes van dentro de void setup() { … }.':'Las órdenes van dentro de async function programa() { … }.')}
  if(!main)mal(fin,ard?'Falta void setup() { … }, que es donde empieza el programa.':'Falta async function programa() { … }, que es donde empieza el programa.');if(js&&!llama)mal(fin,'Falta poner en marcha el programa: escribe programa(); al final.');
  b=[...arr,...main.b];if(lazo&&lazo.b.length)b.push(nueva(lazo.n,{k:'while',c:{val:true},b:lazo.b}));
 }
 const q=BPE.falla(b,fun);if(q)mal(q.s?q.s.ln:1,q.m);if(BPE.listas(b).length&&alto(b)>BPE.HONDO||fun.some(x=>alto(x.b)>BPE.HONDO))mal(lineaHonda(b)||1,`Hay más de ${BPE.HONDO} niveles, uno dentro de otro. Saca una parte a una función.`);
 return {b,f:fun}}catch(x){if(x instanceof Mal)return {error:{n:x.n,m:x.message}};throw x}}
const alto=b=>Math.max(0,...b.map(s=>s.b?1+Math.max(alto(s.b),alto(s.z||[])):0)),lineaHonda=b=>(b.find(s=>s.b&&alto([s])>BPE.HONDO)||{}).ln;
return {lee}})();
if(typeof module!=='undefined'&&module.exports)module.exports=BPL;
