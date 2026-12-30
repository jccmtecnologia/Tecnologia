/* ===== Banco de programación · programas que se editan con bloques o escribiendo (funciones puras) =====
   Un programa propio usa solo las piezas de esta lista. Viaja en el enlace como listas cortas y siempre se reconstruye con «lee»,
   que descarta lo que no conoce y limita tamaños: un enlace mal hecho o manipulado no puede meter otra cosa.
   Los nombres de variables y funciones los elige quien programa, menos los que ya significan algo en alguno de los lenguajes. */
const BPE=(()=>{
const VAR=['contador','total','dato'],LUCES=['verde','ambar','rojo'],HONDO=4,BLOQUES=60,TOPE=2000,FUNCIONES=4,NUM=9999;
const ENT={semaforo:[['pulsa','El botón se pulsa en el segundo',0,20,4,'']],robot:[],termostato:[['inicio','Temperatura inicial',10,30,17,' °C']]};
const entre=(n,a,b,d)=>Number.isInteger(n)?Math.max(a,Math.min(b,n)):d,T={f:'temperatura'};
const caja=s=>Boolean(s.b);
/* bloques predefinidos de cada escenario: [clave, rótulo, dibujo] */
const PIEZAS={semaforo:[['e','Encender una luz','💡'],['w','Esperar','⏱']],robot:[['a','Avanzar','⬆'],['i','Girar a la izquierda','↺'],['g','Girar a la derecha','↻']],termostato:[['h','Encender el calefactor','🔥'],['f','Apagar el calefactor','❄'],['w','Esperar','⏱'],['l','Leer la temperatura','🌡']]};
const COMUNES=[['r','Repetir veces','🔁'],['m','Repetir mientras','⏳'],['s','Si… si no','❓'],['n','Función','🧩'],['d','Guardar un dato','📦'],['u','Sumar a un dato','➕'],['o','Mostrar un dato','🖥']];
const piezas=e=>[...PIEZAS[e],...COMUNES];
/* grupos de bloques ya montados: [rótulo, listas] */
const HECHOS={semaforo:[['Un ciclo completo',[['e',0],['w',4],['e',1],['w',1],['e',2],['w',3]]],['Esperar al botón',[['m',['p',1],[['w',1]]]]]],
 robot:[['Avanzar hasta la pared',[['m',['l',0],[['a']]]]],['Un peldaño',[['a'],['g'],['a'],['i']]]],
 termostato:[['Mantener 20 °C',[['r',10,[['s',['t','<',20],[['h']],[['f']]],['w',1]]]]]]};
const CONDS={semaforo:[['p',0],['p',1]],robot:[['l',0],['l',1]],termostato:[['t','<',20],['t','>',20]]};
const nueva=(c,e,v='dato',fn='')=>pon({e:['e',0],w:['w',1],r:['r',2,[]],m:['m',e==='semaforo'?['p',1]:CONDS[e][0],[]],s:['s',CONDS[e][0],[],[]],d:['d',v,0],u:['u',v,1],l:['l',v],o:['o',v],n:['n',fn]}[c]||[c],e,0,{n:0,fs:new Set([fn])});

/* ---------- nombres ---------- */
const RESERVADOS=new Set(`False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with match print range sleep
 int void bool char float double long short unsigned signed const static struct switch case default do goto sizeof volatile auto enum extern register typedef union new delete this public private protected template typename using namespace virtual operator friend inline explicit catch throw true false
 setup loop delay millis micros pinMode digitalWrite digitalRead analogRead analogWrite map min max abs round random Serial String HIGH LOW INPUT OUTPUT INPUT_PULLUP LED_BUILTIN PI DEC HEX OCT BIN byte word boolean tone bit sq sqrt sin cos tan pow exp log div constrain y0 y1 j0 j1 yn jn Servo main std
 let var function typeof instanceof null undefined of yield NaN Infinity console setTimeout Promise eval arguments implements interface package export super debugger
 programa prepara VERDE AMBAR ROJO BOTON SENSOR CALEFACTOR Pin ADC verde ambar rojo listo hay_sitio
 constructor valueOf toString toLocaleString hasOwnProperty isPrototypeOf propertyIsEnumerable`.split(/\s+/));
Object.values(BP.ORDENES).forEach(o=>o.slice(1).forEach(x=>RESERVADOS.add(x)));
/** Por qué no vale un nombre, o «» si vale. */
function malNombre(n){if(typeof n!=='string'||!n)return 'Falta el nombre.';if(n.length>24)return 'El nombre es demasiado largo: 24 letras como mucho.';
 if(/[^\x00-\x7f]/.test(n))return `«${n}» lleva tilde, ñ u otro signo que Arduino no admite en los nombres.`;if(!/^[A-Za-z]\w*$/.test(n))return `«${n}» no vale: un nombre empieza por letra y solo lleva letras, números y _.`;
 return RESERVADOS.has(n)||/^(robot|banco)_|^A\d+$/.test(n)?`«${n}» ya significa otra cosa en el banco o en alguno de los lenguajes. Elige otro nombre.`:''}
const vale=n=>!malNombre(n);

/* ---------- expresiones ↔ listas ---------- */
const CONSULTA={p:['pulsado','semaforo'],l:['libre','robot'],ld:['derLibre','robot'],li:['izqLibre','robot'],t:['temperatura','termostato']},ARIT='+-*',COMP=['<','>','<=','>=','==','!='];
/** Lee una expresión. Devuelve [expresión, 'n' (número) o 'b' (sí o no)], o null. */
function leeExp(x,e,h=0){if(Number.isInteger(x))return [entre(x,-NUM,NUM,0),'n'];if(typeof x==='string')return vale(x)?[x,'n']:null;if(!Array.isArray(x)||h>8)return null;
 const [o,a,b]=x,q=typeof o==='string'&&Object.hasOwn(CONSULTA,o)&&CONSULTA[o];if(q)return q[1]===e?[{f:q[0]},o==='t'?'n':'b']:null;if(o==='si')return [{val:true},'b'];
 const m=leeExp(a,e,h+1);if(!m)return null;if(o==='!')return m[1]==='b'?[{no:m[0]},'b']:null;const n=leeExp(b,e,h+1);if(!n||m[1]!==n[1]||typeof o!=='string'||!o)return null;
 if(o==='and'||o==='or')return m[1]==='b'?[{o,a:m[0],b:n[0]},'b']:null;if(m[1]!=='n')return null;
 return o.length===1&&ARIT.includes(o)?[{o,a:m[0],b:n[0]},'n']:COMP.includes(o)?[{o,a:m[0],b:n[0]},'b']:null}
const daExp=x=>typeof x!=='object'?x:x.f?[Object.keys(CONSULTA).find(k=>CONSULTA[k][0]===x.f)]:x.val?['si']:x.no?['!',daExp(x.no)]:[x.o,daExp(x.a),daExp(x.b)];
const numero=(x,e)=>{const r=leeExp(x,e);return r&&r[1]==='n'?r[0]:null};

/* ---------- listas ↔ instrucciones ---------- */
const nom=a=>Number.isInteger(a)?VAR[a]:vale(a)?a:undefined,ind=v=>VAR.includes(v)?VAR.indexOf(v):v;
function cond(c,e){if(!Array.isArray(c))return null;
 if(['p','l','ld','li'].includes(c[0])&&CONSULTA[c[0]][1]===e){const f={f:CONSULTA[c[0]][0]};return c[1]===1?{no:f}:f}
 if(c[0]==='t'&&e==='termostato'&&'<>'.includes(c[1])&&c[1])return {o:c[1],a:T,b:entre(c[2],0,40,20)};
 if(c[0]==='v'&&nom(c[1])&&'<>'.includes(c[2])&&c[2])return {o:c[2],a:nom(c[1]),b:entre(c[3],0,NUM,5)};
 if(c[0]==='x'){const r=leeExp(c[1],e);return r&&r[1]==='b'?r[0]:null}
 return null}
function pon(x,e,hondo,cta){if(!Array.isArray(x)||cta.n>=BLOQUES)return null;const [k,a,b,z]=x,v=nom(a),cmd=(f,...q)=>({k:'cmd',f,a:q});let s=null;
 if(piezas(e).every(p=>p[0]!==k))return null;
 const cuantos=(q,m,d)=>Array.isArray(q)||typeof q==='string'?numero(q,e)??d:entre(q,1,m,d);
 if(k==='e')s=LUCES[a]?cmd('encender',LUCES[a]):null;else if(k==='w')s=cmd('esperar',cuantos(a,60,1));
 else if(k==='a')s=cmd('avanzar');else if(k==='g')s=cmd('girar');else if(k==='i')s=cmd('izquierda');else if(k==='h')s=cmd('calentar');else if(k==='f')s=cmd('enfriar');
 else if(k==='n')s=cta.fs.has(a)?{k:'fn',n:a}:null;
 else if(k==='d')s=v?{k:'set',v,e:numero(b,e)??0}:null;else if(k==='u')s=v?{k:'set',v,e:{o:'+',a:v,b:entre(b,1,99,1)}}:null;
 else if(k==='l')s=v?{k:'set',v,e:T}:null;else if(k==='o'){const q=v??numero(a,e);s=q===null||Number.isInteger(a)&&!v?null:{k:'say',e:q}}
 else if(hondo<HONDO){const c=k==='r'?1:cond(a,e);if(c){cta.n++;const m=y=>lista(y,e,hondo+1,cta);if(k==='r')return {k:'rep',n:cuantos(a,100,2),b:m(b),...(z&&vale(z)?{v:z}:{})};return k==='m'?{k:'while',c,b:m(b)}:{k:'if',c,b:m(b),z:m(z)}}}
 if(s)cta.n++;return s}
const lista=(y,e,hondo,cta)=>Array.isArray(y)?y.map(x=>pon(x,e,hondo,cta)).filter(Boolean):[];
/** Reconstruye un programa a partir de sus listas. fs: nombres de las funciones que puede usar. */
const lee=(y,e,fs=[])=>lista(y,e,0,{n:0,fs:new Set(fs)});
/** Reconstruye las funciones: [[nombre, listas]…]. Cada una solo puede usar las anteriores. */
function leeFun(ys,e){const f=[];if(Array.isArray(ys))for(const y of ys.slice(0,FUNCIONES))if(Array.isArray(y)&&vale(y[0])&&f.every(q=>q.n!==y[0]))f.push({n:y[0],b:lee(y[1],e,f.map(q=>q.n))});return f}
const quita=c=>{const n='no' in c?1:0,q=c.no||c,k=q.f&&Object.keys(CONSULTA).find(k=>CONSULTA[k][0]===q.f);if(k&&k!=='t')return [k,n];
 if((c.o==='<'||c.o==='>')&&Number.isInteger(c.b)&&c.b>=0){if(typeof c.a==='string')return ['v',ind(c.a),c.o,c.b];if(c.a.f&&c.b<=40)return ['t',c.o,c.b]}return ['x',daExp(c)]};
/** Listas de un programa. */
const listas=b=>b.map(s=>s.k==='cmd'?{encender:()=>['e',LUCES.indexOf(s.a[0])],esperar:()=>['w',daExp(s.a[0])],avanzar:()=>['a'],girar:()=>['g'],izquierda:()=>['i'],calentar:()=>['h'],enfriar:()=>['f']}[s.f]():
 s.k==='fn'?['n',s.n]:s.k==='rep'?['r',daExp(s.n),listas(s.b),...(s.v?[s.v]:[])]:s.k==='while'?['m',quita(s.c),listas(s.b)]:s.k==='if'?['s',quita(s.c),listas(s.b),listas(s.z||[])]:s.k==='say'?['o',typeof s.e==='string'?ind(s.e):typeof s.e==='number'?['+',s.e,0]:daExp(s.e)]:
 s.e.f?['l',ind(s.v)]:suma(s)?['u',ind(s.v),s.e.b]:['d',ind(s.v),daExp(s.e)]);
const suma=s=>s.e.o==='+'&&s.e.a===s.v&&Number.isInteger(s.e.b)&&s.e.b>0&&s.e.b<100;
const cuenta=b=>b.reduce((n,s)=>n+1+(s.b?cuenta(s.b):0)+(s.z?cuenta(s.z):0),0);
const total=(b,f=[])=>cuenta(b)+f.reduce((n,q)=>n+cuenta(q.b),0);

/* ---------- variables: cuáles hay y cómo se crean en cada lenguaje ---------- */
const enExp=x=>typeof x==='string'?(BP.COLOR[x]?[]:[x]):typeof x!=='object'?[]:x.no?enExp(x.no):x.o?[...enExp(x.a),...enExp(x.b)]:[];
const suyas=s=>s.k==='set'?enExp(s.e):s.k==='say'?enExp(s.e):s.k==='rep'?enExp(s.n):s.k==='cmd'?(s.a||[]).flatMap(enExp):s.c?enExp(s.c):[];
const cuentaCon=s=>s.k==='rep'&&s.v&&!BP.asigna(s.b).includes(s.v);
/** Variables de un programa, en el orden en que aparecen, sin los contadores de las repeticiones. */
function variables(b,f=[]){const o=new Set(),w=(l,at)=>l.forEach(s=>{suyas(s).forEach(v=>at.has(v)||o.add(v));if(s.k==='set')o.add(s.v);const y=cuentaCon(s)?new Set([...at,s.v]):at;if(s.b)w(s.b,y);if(s.z)w(s.z,at)});w(b,new Set());f.forEach(q=>w(q.b,new Set()));return [...o]}
const usaCuenta=s=>cuentaCon(s)&&variables(s.b).includes(s.v);
/** Da a cada repetición un nombre de contador que no choque con nada, y marca las que lo usan. */
function resuelve(b,ocupados){const w=(l,mapa,h,fuera)=>l.map(s=>{const x=e=>typeof e==='string'?mapa[e]||e:typeof e!=='object'?e:e.no?{no:x(e.no)}:e.o?{...e,a:x(e.a),b:x(e.b)}:e;
  if(s.k==='set'||s.k==='say')return {...s,e:x(s.e)};if(s.k==='cmd')return {...s,a:(s.a||[]).map(x)};if(s.k==='fn')return s;
  if(s.k!=='rep')return {...s,c:x(s.c),b:w(s.b,mapa,h,fuera),...(s.z?{z:w(s.z,mapa,h,fuera)}:{})};
  const no=new Set([...ocupados,...fuera]),libre=v=>v&&!no.has(v);let v=[s.v,'ijkn'[h],...'ijknm'].find(libre);for(let j=2;!v;j++)if(libre('i'+j))v='i'+j;
  const liga=cuentaCon(s),m=liga?{...mapa,[s.v]:v}:mapa;return {...s,n:x(s.n),v,u:usaCuenta(s),b:w(s.b,m,h+1,[...fuera,v])}});return w(b,{},0,[])}
/** Lo que impide que un programa signifique lo mismo en todos los lenguajes: {s: instrucción, m: explicación}, o null. */
function falla(b,f=[]){const vs=variables(b,f),mod=l=>[...BP.asigna(l),...l.flatMap(function g(s){return s.k==='fn'?mod((f.find(q=>q.n===s.n)||{b:[]}).b):[...(s.b?s.b.flatMap(g):[]),...(s.z?s.z.flatMap(g):[])]})];let r=null;
 const w=l=>l.forEach(s=>{if(s.k==='rep'&&typeof s.n!=='number'){const u=enExp(s.n),t=JSON.stringify(s.n);if(t.includes('"f"'))r=r||{s,m:'Guarda antes la medida en una variable y repite ese número de veces: si cambia a mitad, cada lenguaje haría una cosa.'};const m=mod(s.b);if(u.some(v=>m.includes(v)))r=r||{s,m:`«${u.find(v=>m.includes(v))}» decide cuántas veces se repite, así que no puede cambiar dentro de la repetición.`}}if(s.b)w(s.b);if(s.z)w(s.z)});
 [b,...f.map(q=>q.b)].forEach(w);const q=f.find(q=>vs.includes(q.n));if(!r&&q)r={s:null,m:`«${q.n}» es una función y también una variable. Cambia uno de los dos nombres.`};return r}

/* ---------- enlace: escenario, ajustes, programa y funciones en texto corto (solo letras, cifras, - y _) ---------- */
const a64=t=>btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),de64=t=>atob(t.replace(/-/g,'+').replace(/_/g,'/'));
const ESC=Object.keys(ENT);
const codifica=(e,b,A,f=[])=>a64(JSON.stringify([1,ESC.indexOf(e),ENT[e].map(x=>A[x[0]]),listas(b),...(f.length?[f.map(q=>[q.n,listas(q.b)])]:[])]));
function descodifica(t){try{if(typeof t!=='string'||t.length>9000)return null;const [v,i,a,y,ys]=JSON.parse(de64(t)),e=ESC[i];if(v!==1||!e)return null;
 const f=leeFun(ys,e),b=lee(y,e,f.map(q=>q.n));if(total(b,f)>BLOQUES||falla(b,f))return null;
 return {e,b,f,A:Object.fromEntries(ENT[e].map((x,j)=>[x[0],entre(a&&a[j],x[2],x[3],x[4])]))}}catch{return null}}

/* ---------- de los ejemplos al editor, y del editor al motor ---------- */
/** Copia editable de un ejemplo, con los valores que tenga puestos. */
function deEjemplo(P,AA){const A=BP.ajustes(P,AA),x=q=>q&&typeof q==='object'?'p' in q?A[q.p]:q.o?{...q,a:x(q.a),b:x(q.b)}:q:q;
 const w=b=>b.map(s=>s.k==='cmd'?{...s,a:(s.a||[]).map(x)}:s.k==='rep'?{k:'rep',n:x(s.n),b:w(s.b)}:s.k==='while'?{...s,b:w(s.b)}:s.k==='if'?{k:'if',c:x(s.c),b:w(s.b),z:w(s.z||[])}:s.k==='say'?s:{...s,e:x(s.e)});return lee(listas(w(P.b)),P.e)}
/** Programa que entiende el motor. Las variables que no se crean al principio del todo empiezan en 0: así existen en todos los lenguajes. */
function programa(e,b,f=[],extra){const fija=s=>s.k==='set'&&typeof s.e==='number',vs=variables(b,f),i=b.findIndex(s=>!fija(s)),cab=b.slice(0,i<0?b.length:i).map(s=>s.v),enF=new Set(variables([],f)),rep=cab.findIndex((v,j)=>cab.indexOf(v)<j);
 const primera=v=>{for(const s of b){if(s.k==='set'&&s.v===v)return !enExp(s.e).includes(v);if(variables([s]).includes(v))return false}return false};
 const ini=vs.filter(v=>enF.has(v)?!cab.includes(v):!primera(v)).map(v=>({k:'set',v,e:0})),oc=[...vs,...f.map(q=>q.n)];
 return {id:'propio',e,t:'Mi programa',p:ENT[e],b:resuelve([...ini,...b],oc),f:f.map(q=>({n:q.n,b:resuelve(q.b,oc)})),g:ini.length+(rep<0?cab.length:rep),fijas:ini.length,tope:TOPE,...extra}}

/* ---------- mover y borrar: un camino es [posición, 'b' o 'z', posición…] ---------- */
const copia=b=>b.map(s=>({...s,...(s.b?{b:copia(s.b)}:{}),...(s.z?{z:copia(s.z)}:{})}));
const hueco=(b,c)=>{let l=b;for(let i=0;i<c.length-1;i+=2)l=l[c[i]][c[i+1]];return l};
const alto=s=>caja(s)?1+Math.max(0,...s.b.map(alto),...(s.z||[]).map(alto)):0;
const cabe=(s,c)=>(c.length-1)/2+alto(s)<=HONDO;
function mete(b,c,s){if(!cabe(s,c))return null;const n=copia(b);hueco(n,c).splice(c[c.length-1],0,s);return n}
function borra(b,c){const n=copia(b);hueco(n,c).splice(c[c.length-1],1);return n}
function cambia(b,c,s){const n=copia(b);hueco(n,c)[c[c.length-1]]=s;return n}
const que=(b,c)=>hueco(b,c)[c[c.length-1]];
/** Sube o baja un bloque: entra en las repeticiones y condiciones vecinas y sale de la suya. Devuelve [programa, camino] o null. */
function mueve(b,c,d){const i=c[c.length-1],r=c.slice(0,-1),l=hueco(b,c),s=l[i],n=borra(b,c),fin=k=>{if(!cabe(s,k))return null;hueco(n,k).splice(k[k.length-1],0,s);return [n,k]};
 const pa=r.length>=2?r.slice(0,-1):null,lado=r[r.length-1],jefe=pa&&que(b,pa);
 if(d<0){if(i>0){const v=l[i-1];return caja(v)&&fin([...r,i-1,v.z?'z':'b',(v.z||v.b).length])||fin([...r,i-1])}if(!pa)return null;return lado==='z'?fin([...pa,'b',jefe.b.length]):fin(pa)}
 if(i<l.length-1){return caja(l[i+1])&&fin([...r,i,'b',0])||fin([...r,i+1])}if(!pa)return null;
 return lado==='b'&&jefe.z?fin([...pa,'z',0]):fin([...pa.slice(0,-1),pa[pa.length-1]+1])}
return {VAR,LUCES,ENT,HONDO,BLOQUES,FUNCIONES,NUM,HECHOS,RESERVADOS,piezas,CONDS,cond,nueva,malNombre,lee,leeFun,listas,cuenta,total,variables,usaCuenta,suma,falla,codifica,descodifica,deEjemplo,programa,mete,borra,cambia,mueve,que,cabe,caja}})();
if(typeof module!=='undefined'&&module.exports)module.exports=BPE;
