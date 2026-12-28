/* ===== Banco de programación · programas que se editan con bloques (funciones puras) =====
   Un programa propio usa solo las piezas de esta lista. Viaja en el enlace como listas cortas y siempre se reconstruye con «lee»,
   que descarta lo que no conoce y limita tamaños: un enlace mal hecho o manipulado no puede meter otra cosa.
   Las variables tienen nombres fijos para que sirvan en todos los lenguajes. */
const BPE=(()=>{
const VAR=['contador','total','dato'],LUCES=['verde','ambar','rojo'],HONDO=3,BLOQUES=60,TOPE=2000;
const ENT={semaforo:[['pulsa','El botón se pulsa en el segundo',0,20,4,'']],robot:[],termostato:[['inicio','Temperatura inicial',10,30,17,' °C']]};
const entre=(n,a,b,d)=>Number.isInteger(n)?Math.max(a,Math.min(b,n)):d,T={f:'temperatura'};
const caja=s=>Boolean(s.b);
/* piezas de cada escenario: [clave, rótulo] */
const PIEZAS={semaforo:[['e','Encender una luz'],['w','Esperar']],robot:[['a','Avanzar'],['g','Girar']],termostato:[['h','Encender el calefactor'],['f','Apagar el calefactor'],['w','Esperar'],['l','Leer la temperatura']]};
const COMUNES=[['r','Repetir veces'],['m','Repetir mientras'],['s','Si…'],['d','Guardar un dato'],['u','Sumar a un dato'],['o','Mostrar un dato']];
const piezas=e=>[...PIEZAS[e],...COMUNES];
const CONDS={semaforo:[['p',0],['p',1]],robot:[['l',0],['l',1]],termostato:[['t','<',20],['t','>',20]]};
const nueva=(c,e)=>pon({e:['e',0],w:['w',1],r:['r',2,[]],m:['m',e==='semaforo'?['p',1]:CONDS[e][0],[]],s:['s',CONDS[e][0],[],[]],d:['d',0,0],u:['u',0,1],l:['l',2],o:['o',0]}[c]||[c],e,0,{n:0});

/* ---------- listas ↔ instrucciones ---------- */
function cond(c,e){if(!Array.isArray(c))return null;
 if(c[0]==='p'&&e==='semaforo'||c[0]==='l'&&e==='robot'){const f={f:c[0]==='p'?'pulsado':'libre'};return c[1]===1?{no:f}:f}
 if(c[0]==='t'&&e==='termostato'&&'<>'.includes(c[1])&&c[1])return {o:c[1],a:T,b:entre(c[2],0,40,20)};
 if(c[0]==='v'&&VAR[c[1]]&&'<>'.includes(c[2])&&c[2])return {o:c[2],a:VAR[c[1]],b:entre(c[3],0,99,5)};
 return null}
function pon(x,e,hondo,cta){if(!Array.isArray(x)||cta.n>=BLOQUES)return null;const [k,a,b,z]=x,v=VAR[a],cmd=(f,...q)=>({k:'cmd',f,a:q});let s=null;
 if(piezas(e).every(p=>p[0]!==k))return null;
 if(k==='e')s=LUCES[a]?cmd('encender',LUCES[a]):null;else if(k==='w')s=cmd('esperar',entre(a,1,20,1));
 else if(k==='a')s=cmd('avanzar');else if(k==='g')s=cmd('girar');else if(k==='h')s=cmd('calentar');else if(k==='f')s=cmd('enfriar');
 else if(k==='d')s=v?{k:'set',v,e:entre(b,0,99,0)}:null;else if(k==='u')s=v?{k:'set',v,e:{o:'+',a:v,b:entre(b,1,9,1)}}:null;
 else if(k==='l')s=v?{k:'set',v,e:T}:null;else if(k==='o')s=v?{k:'say',e:v}:null;
 else if(hondo<HONDO){const c=k==='r'?1:cond(a,e);if(c){cta.n++;const m=y=>lista(y,e,hondo+1,cta);if(k==='r')return {k:'rep',n:entre(a,1,30,2),b:m(b)};return k==='m'?{k:'while',c,b:m(b)}:{k:'if',c,b:m(b),z:m(z)}}}
 if(s)cta.n++;return s}
const lista=(y,e,hondo,cta)=>Array.isArray(y)?y.map(x=>pon(x,e,hondo,cta)).filter(Boolean):[];
/** Reconstruye un programa a partir de sus listas. */
const lee=(y,e)=>lista(y,e,0,{n:0});
const quita=c=>{const n='no' in c?1:0,q=c.no||c;return q.f==='pulsado'?['p',n]:q.f==='libre'?['l',n]:typeof q.a==='string'?['v',VAR.indexOf(q.a),q.o,q.b]:['t',q.o,q.b]};
/** Listas de un programa. */
const listas=b=>b.map(s=>s.k==='cmd'?{encender:()=>['e',LUCES.indexOf(s.a[0])],esperar:()=>['w',s.a[0]],avanzar:()=>['a'],girar:()=>['g'],calentar:()=>['h'],enfriar:()=>['f']}[s.f]():
 s.k==='rep'?['r',s.n,listas(s.b)]:s.k==='while'?['m',quita(s.c),listas(s.b)]:s.k==='if'?['s',quita(s.c),listas(s.b),listas(s.z||[])]:s.k==='say'?['o',VAR.indexOf(s.e)]:
 typeof s.e==='number'?['d',VAR.indexOf(s.v),s.e]:s.e.f?['l',VAR.indexOf(s.v)]:['u',VAR.indexOf(s.v),s.e.b]);
const cuenta=b=>b.reduce((n,s)=>n+1+(s.b?cuenta(s.b):0)+(s.z?cuenta(s.z):0),0);

/* ---------- enlace: escenario, ajustes y programa en texto corto (solo letras, cifras, - y _) ---------- */
const a64=t=>btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),de64=t=>atob(t.replace(/-/g,'+').replace(/_/g,'/'));
const ESC=Object.keys(ENT);
const codifica=(e,b,A)=>a64(JSON.stringify([1,ESC.indexOf(e),ENT[e].map(x=>A[x[0]]),listas(b)]));
function descodifica(t){try{if(typeof t!=='string'||t.length>6000)return null;const [v,i,a,y]=JSON.parse(de64(t)),e=ESC[i];if(v!==1||!e)return null;
 return {e,b:lee(y,e),A:Object.fromEntries(ENT[e].map((x,j)=>[x[0],entre(a&&a[j],x[2],x[3],x[4])]))}}catch{return null}}

/* ---------- de los ejemplos al editor, y del editor al motor ---------- */
/** Copia editable de un ejemplo, con los valores que tenga puestos. */
function deEjemplo(P,AA){const A=BP.ajustes(P,AA);
 const x=q=>q&&typeof q==='object'&&'p' in q?A[q.p]:q,nom=v=>v==='espera'||v==='pasos'?'contador':v;
 const w=b=>b.map(s=>s.k==='cmd'?{...s,a:(s.a||[]).map(x)}:s.k==='rep'?{k:'rep',n:x(s.n),b:w(s.b)}:s.k==='while'?{...s,b:w(s.b)}:s.k==='if'?{k:'if',c:s.c.o?{...s.c,b:x(s.c.b)}:s.c,b:w(s.b),z:w(s.z||[])}:s.k==='say'?{k:'say',e:nom(s.e)}:{k:'set',v:nom(s.v),e:s.e.o?{...s.e,a:nom(s.e.a)}:x(s.e)});
 return lee(listas(w(P.ed?P.ed(A):P.b)),P.e)}
/** Programa que entiende el motor. Las variables usadas empiezan en 0, así existen en todos los lenguajes. */
function programa(e,b,extra){const t=JSON.stringify(b),ini=VAR.filter(v=>t.includes(`"${v}"`)).map(v=>({k:'set',v,e:0}));
 return {id:'propio',e,t:'Mi programa',p:ENT[e],b:[...ini,...b],fijas:ini.length,tope:TOPE,...extra}}

/* ---------- mover y borrar: un camino es [posición, 'b' o 'z', posición…] ---------- */
const copia=b=>b.map(s=>({...s,...(s.b?{b:copia(s.b)}:{}),...(s.z?{z:copia(s.z)}:{})}));
const hueco=(b,c)=>{let l=b;for(let i=0;i<c.length-1;i+=2)l=l[c[i]][c[i+1]];return l};
const alto=s=>caja(s)?1+Math.max(0,...s.b.map(alto),...(s.z||[]).map(alto)):0;
const cabe=(s,c)=>(c.length-1)/2+alto(s)<=HONDO;
function mete(b,c,s){if(cuenta(b)+cuenta([s])>BLOQUES||!cabe(s,c))return null;const n=copia(b);hueco(n,c).splice(c[c.length-1],0,s);return n}
function borra(b,c){const n=copia(b);hueco(n,c).splice(c[c.length-1],1);return n}
function cambia(b,c,s){const n=copia(b);hueco(n,c)[c[c.length-1]]=s;return n}
const que=(b,c)=>hueco(b,c)[c[c.length-1]];
/** Sube o baja un bloque: entra en las repeticiones y condiciones vecinas y sale de la suya. Devuelve [programa, camino] o null. */
function mueve(b,c,d){const i=c[c.length-1],r=c.slice(0,-1),l=hueco(b,c),s=l[i],n=borra(b,c),fin=k=>{if(!cabe(s,k))return null;hueco(n,k).splice(k[k.length-1],0,s);return [n,k]};
 const pa=r.length>=2?r.slice(0,-1):null,lado=r[r.length-1],jefe=pa&&que(b,pa);
 if(d<0){if(i>0){const v=l[i-1];return caja(v)&&fin([...r,i-1,v.z?'z':'b',(v.z||v.b).length])||fin([...r,i-1])}if(!pa)return null;return lado==='z'?fin([...pa,'b',jefe.b.length]):fin(pa)}
 if(i<l.length-1){return caja(l[i+1])&&fin([...r,i,'b',0])||fin([...r,i+1])}if(!pa)return null;
 return lado==='b'&&jefe.z?fin([...pa,'z',0]):fin([...pa.slice(0,-1),pa[pa.length-1]+1])}
return {VAR,LUCES,ENT,HONDO,BLOQUES,piezas,CONDS,cond,nueva,lee,listas,cuenta,codifica,descodifica,deEjemplo,programa,mete,borra,cambia,mueve,que,cabe,caja}})();
if(typeof module!=='undefined'&&module.exports)module.exports=BPE;
