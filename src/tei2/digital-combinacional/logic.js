/* ===== Motor lógico: expresiones booleanas, tablas de verdad, formas canónicas, Quine-McCluskey y circuitos =====
   Convenios: la primera variable es el bit de más peso (con A, B, C: m = 4A + 2B + C).
   Expresiones: A·B, A*B, AB (yuxtaposición), A+B, A⊕B (o ^), negación con A' o ¬A, !A, ~A, /A; constantes 0 y 1. */
const LG=(function(){
/* ---------- análisis de expresiones ---------- */
function tokens(src){const s=String(src||'').replace(/\s+/g,''),out=[];
 for(let i=0;i<s.length;i++){const c=s[i];
  if(/[A-Za-z]/.test(c))out.push({t:'v',v:c.toUpperCase()});
  else if(c==='0'||c==='1')out.push({t:'c',v:+c});
  else if('+|∨'.includes(c))out.push({t:'or'});
  else if('·*&.∧⋅•'.includes(c))out.push({t:'and'});
  else if('⊕^'.includes(c))out.push({t:'xor'});
  else if("'’´`".includes(c))out.push({t:'post'});
  else if('!¬~/'.includes(c))out.push({t:'pre'});
  else if(c==='('||c===')')out.push({t:c});
  else if(c==='̅')out.push({t:'post'});
  else throw new Error(`Carácter no válido: «${c}»`)}
 return out}
function parse(src){const T=tokens(src);let i=0;if(!T.length)throw new Error('Escribe una expresión');
 const peek=()=>T[i],eat=t=>{if(T[i]&&T[i].t===t){i++;return true}return false};
 const starts=x=>x&&(x.t==='v'||x.t==='c'||x.t==='('||x.t==='pre');
 function expr(){const a=[xor()];while(eat('or'))a.push(xor());return a.length>1?{t:'or',a}:a[0]}
 function xor(){const a=[term()];while(eat('xor'))a.push(term());return a.length>1?{t:'xor',a}:a[0]}
 function term(){const a=[factor()];for(;;){if(eat('and')){a.push(factor());continue}if(starts(peek())){a.push(factor());continue}break}return a.length>1?{t:'and',a}:a[0]}
 function factor(){if(eat('pre'))return {t:'not',a:factor()};let p=primary();while(eat('post'))p={t:'not',a:p};return p}
 function primary(){const x=peek();if(!x)throw new Error('La expresión está incompleta');
  if(x.t==='v'){i++;return {t:'v',n:x.v}}if(x.t==='c'){i++;return {t:'c',v:x.v}}
  if(eat('(')){const e=expr();if(!eat(')'))throw new Error('Falta cerrar un paréntesis');return e}
  throw new Error('Hay un operador fuera de sitio')}
 const e=expr();if(i<T.length)throw new Error(T[i].t===')'?'Sobra un paréntesis de cierre':'Hay un operador fuera de sitio');return e}
function ev(n,env){switch(n.t){case 'v':return env[n.n]?1:0;case 'c':return n.v;case 'not':return 1-ev(n.a,env);
 case 'and':return n.a.every(x=>ev(x,env))?1:0;case 'or':return n.a.some(x=>ev(x,env))?1:0;case 'xor':return n.a.reduce((s,x)=>s^ev(x,env),0)}}
function vars(n,set=new Set()){if(n.t==='v')set.add(n.n);else if(n.a)(Array.isArray(n.a)?n.a:[n.a]).forEach(x=>vars(x,set));return [...set].sort()}
const envOf=(vs,k)=>{const e={},n=vs.length;vs.forEach((v,j)=>e[v]=(k>>(n-1-j))&1);return e};
function table(n,vs){vs=vs||vars(n);const out=[];for(let k=0;k<1<<vs.length;k++)out.push(ev(n,envOf(vs,k)));return out}
/* número de literales y de operadores, para comparar con la solución mínima */
function lits(n){if(n.t==='v')return 1;if(n.t==='c')return 0;if(n.t==='not')return lits(n.a);return n.a.reduce((s,x)=>s+lits(x),0)}
/* ---------- formato (texto con apóstrofo o HTML con barra encima) ---------- */
const PREC={or:1,xor:2,and:3,not:4,v:5,c:5};
function fmt(n,html,par){const r=(x,p)=>fmt(x,html,PREC[x.t]<p);let s;
 switch(n.t){case 'v':s=n.n;break;case 'c':s=String(n.v);break;
  case 'not':s=html?`<span class="ov">${fmt(n.a,html,false)}</span>`:(n.a.t==='v'||n.a.t==='c'?fmt(n.a,html)+"'":'('+fmt(n.a,html)+")'");break;
  case 'and':s=n.a.map(x=>r(x,3)).join('·');break;case 'or':s=n.a.map(x=>r(x,1)).join(' + ');break;case 'xor':s=n.a.map(x=>r(x,3)).join(' ⊕ ');break}
 return par?'('+s+')':s}
/* ---------- cubos (términos producto) y Quine-McCluskey ---------- */
/* cubo {v,m}: m = bits fijos, v = su valor · contiene el mintérmino k si (k & m) === (v & m) */
const has=(c,k)=>(k&c.m)===(c.v&c.m),bits=x=>{let c=0;while(x){c+=x&1;x>>=1}return c};
const cubeLits=c=>bits(c.m);
function cubeTerm(c,vs,html){const n=vs.length,p=[];for(let j=0;j<n;j++){const b=1<<(n-1-j);if(c.m&b)p.push((c.v&b)?vs[j]:(html?`<span class="ov">${vs[j]}</span>`:vs[j]+"'"))}return p.length?p.join('·'):'1'}
function cubeSum(c,vs,html){/* término suma (maxterm simplificado) a partir de un cubo de ceros */const n=vs.length,p=[];for(let j=0;j<n;j++){const b=1<<(n-1-j);if(c.m&b)p.push((c.v&b)?(html?`<span class="ov">${vs[j]}</span>`:vs[j]+"'"):vs[j])}return p.length>1?'('+p.join(' + ')+')':p.length?p[0]:'0'}
function primes(ones,dcs,n){const full=(1<<n)-1;let cur=[...new Set([...ones,...dcs])].map(k=>({v:k,m:full})),P=[];
 while(cur.length){const used=new Set(),next=new Map();
  for(let a=0;a<cur.length;a++)for(let b=a+1;b<cur.length;b++){const x=cur[a],y=cur[b];if(x.m!==y.m)continue;const d=(x.v^y.v)&x.m;if(d&&!(d&(d-1))){const c={v:x.v&~d&x.m,m:x.m&~d};next.set(c.v+'/'+c.m,c);used.add(a);used.add(b)}}
  cur.forEach((c,k)=>{if(!used.has(k))P.push(c)});cur=[...next.values()]}
 return P.filter((c,k)=>P.findIndex(d=>d.v===c.v&&d.m===c.m)===k)}
/* recubrimiento mínimo exacto: primero los esenciales y después la combinación más pequeña (menos términos y, a igualdad, menos literales) */
function minimize(ones,dcs,n){if(!ones.length)return [];const P=primes(ones,dcs||[],n).filter(c=>ones.some(k=>has(c,k)));
 const ess=[];ones.forEach(k=>{const cs=P.filter(c=>has(c,k));if(cs.length===1&&!ess.includes(cs[0]))ess.push(cs[0])});
 const rest=ones.filter(k=>!ess.some(c=>has(c,k))),cand=P.filter(c=>!ess.includes(c));if(!rest.length)return sortC(ess,n);
 let best=null;const N=cand.length;
 for(let size=1;size<=N&&!best;size++){const idx=[];(function rec(s){if(idx.length===size){const sel=idx.map(i=>cand[i]);if(rest.every(k=>sel.some(c=>has(c,k)))){const L=sel.reduce((a,c)=>a+cubeLits(c),0);if(!best||L<best.L)best={sel,L}}return}
  for(let i=s;i<N;i++){idx.push(i);rec(i+1);idx.pop()}})(0)}
 return sortC(ess.concat(best?best.sel:[]),n)}
const sortC=(cs,n)=>cs.slice().sort((a,b)=>bits(a.m)-bits(b.m)||b.m-a.m||a.v-b.v);
function sopText(cs,vs,html){return !cs.length?'0':cs.some(c=>c.m===0)?'1':cs.map(c=>cubeTerm(c,vs,html)).join(' + ')}
function posText(csZ,vs,html){return !csZ.length?'1':csZ.some(c=>c.m===0)?'0':csZ.map(c=>cubeSum(c,vs,html)).join('·')}
/* función → {ones, zeros, dcs} a partir de una tabla con 0, 1 o 'x' */
function split(tt){const o={ones:[],zeros:[],dcs:[]};tt.forEach((v,k)=>(v==='x'||v===2?o.dcs:v?o.ones:o.zeros).push(k));return o}
function canon(tt,vs,html){const s=split(tt),n=vs.length,mt=k=>cubeTerm({v:k,m:(1<<n)-1},vs,html),Mt=k=>cubeSum({v:k,m:(1<<n)-1},vs,html);
 return {sop:s.ones.length?s.ones.map(mt).join(' + '):'0',pos:s.zeros.length?s.zeros.map(Mt).join('·'):'1',sigma:`Σm(${s.ones.join(', ')})${s.dcs.length?` + d(${s.dcs.join(', ')})`:''}`,pi:`ΠM(${s.zeros.join(', ')})${s.dcs.length?` · D(${s.dcs.join(', ')})`:''}`}}
/* comprueba si una expresión del alumno coincide con la función (las indiferencias valen 0 o 1) */
function matches(n,tt,vs){const t=table(n,vs);return tt.every((v,k)=>v==='x'||v===2||t[k]===v)}
/* ---------- circuitos: lista de puertas a partir de una suma de productos ----------
   nodo: {id, type: 'IN'|'NOT'|'AND'|'OR'|'NAND'|'NOR'|'XOR'|'XNOR', ins: [ids], lbl} · salida: id */
function net(cs,vs,style,csZ){const G=[],byKey={},add=(type,ins,lbl)=>{const key=type+':'+ins.join(',');if(byKey[key]&&type!=='IN')return byKey[key];const id='g'+G.length;G.push({id,type,ins,lbl});byKey[key]=id;return id};
 const n=vs.length,IN={};vs.forEach(v=>IN[v]=add('IN',[],v));
 const inv=(v,g)=>add(g||'NOT',g?[IN[v],IN[v]]:[IN[v]],v+"'");
 const tree=(type,ins)=>{/* puertas de 2 entradas en árbol */let a=ins.slice();while(a.length>1){const b=[];for(let i=0;i<a.length;i+=2)b.push(i+1<a.length?add(type,[a[i],a[i+1]]):a[i]);a=b}return a[0]};
 const litsOf=(c,neg,gInv)=>{const L=[];for(let j=0;j<n;j++){const b=1<<(n-1-j);if(c.m&b){const pos=!!(c.v&b)!==!!neg;L.push(pos?IN[vs[j]]:inv(vs[j],gInv))}}return L};
 if(style==='nor'){/* producto de sumas → NOR-NOR */const Z=csZ||[];if(!Z.length)return {G,out:add('IN',[],'1')};if(Z.some(c=>c.m===0))return {G,out:add('IN',[],'0')};
  const sums=Z.map(c=>{const L=litsOf(c,true,'NOR');return L.length>1?add('NOR',L):add('NOR',[L[0],L[0]])});
  return {G,out:sums.length>1?add('NOR',sums):add('NOR',[sums[0],sums[0]])}}
 if(!cs.length)return {G,out:add('IN',[],'0')};
 if(cs.some(c=>c.m===0))return {G,out:add('IN',[],'1')};
 if(style==='nand'){const prods=cs.map(c=>{const L=litsOf(c,false,'NAND');return L.length>1?add('NAND',L):add('NAND',[L[0],L[0]])});
  return {G,out:prods.length>1?add('NAND',prods):add('NAND',[prods[0],prods[0]])}}
 const two=style==='2in',prods=cs.map(c=>{const L=litsOf(c,false);return L.length>1?(two?tree('AND',L):add('AND',L)):L[0]});
 return {G,out:prods.length>1?(two?tree('OR',prods):add('OR',prods)):prods[0]}}
function simNet(N,env){const val={};const get=id=>{if(id in val)return val[id];const g=N.G.find(x=>x.id===id);let v;
 if(g.type==='IN')v=g.lbl==='0'?0:g.lbl==='1'?1:env[g.lbl]?1:0;else{const a=g.ins.map(get);v=gate(g.type,a)}return val[id]=v};const out=get(N.out);return {out,val}}
function gate(type,a){switch(type){case 'NOT':return 1-a[0];case 'BUF':return a[0];case 'AND':return a.every(x=>x)?1:0;case 'OR':return a.some(x=>x)?1:0;case 'NAND':return a.every(x=>x)?0:1;case 'NOR':return a.some(x=>x)?0:1;
 case 'XOR':return a.reduce((s,x)=>s^x,0);case 'XNOR':return 1-a.reduce((s,x)=>s^x,0)}return 0}
function count(N){const c={};N.G.forEach(g=>{if(g.type!=='IN')c[g.type]=(c[g.type]||0)+1});return c}
/* ---------- numeración ---------- */
const DIG='0123456789ABCDEF';
function toBase(n,b){if(n===0)return '0';let s='';while(n>0){s=DIG[n%b]+s;n=Math.floor(n/b)}return s}
function fromBase(s,b){s=String(s).trim().toUpperCase().replace(/\s+/g,'');if(!s)return NaN;let n=0;for(const c of s){const d=DIG.indexOf(c);if(d<0||d>=b)return NaN;n=n*b+d}return n}
function divs(n,b){const r=[];if(n===0)return [{q:0,r:0}];while(n>0){r.push({n,q:Math.floor(n/b),r:n%b});n=Math.floor(n/b)}return r}
function bcd(n){return String(n).split('').map(d=>toBase(+d,2).padStart(4,'0')).join(' ')}
return {parse,ev,vars,envOf,table,lits,fmt,has,bits,cubeLits,cubeTerm,cubeSum,primes,minimize,sopText,posText,split,canon,matches,net,simNet,gate,count,toBase,fromBase,divs,bcd,DIG};
})();
