/* ===== Copia deliberada e independiente del motor de programación de TI I (src/tei1/programacion/prog.js, commit 168ab06),
   por decisión del profesor del 12-12-2026: un cambio en TI I no afecta a Desarrollo Digital ni al revés. ===== */
/* ===== Motor del laboratorio de programación textual (funciones puras, sin DOM) =====
   Intérprete de un subconjunto de Python con traza paso a paso. Valores etiquetados: [tipo, valor] con tipo int, float, str o bool. */
const PROG=(function(){
const KW=['if','elif','else','while','for','in','def','return','and','or','not','True','False','print','range'];
class Err{constructor(kind,line,msg){this.kind=kind;this.line=line;this.msg=msg}}
const I=v=>['int',v],F=v=>['float',v],S=v=>['str',v],B=v=>['bool',v];
const num=x=>x[0]==='int'||x[0]==='float'||x[0]==='bool';
const show=x=>x[0]==='str'?x[1]:x[0]==='bool'?(x[1]?'True':'False'):x[0]==='float'?fl(x[1]):String(x[1]);
const repr=x=>x[0]==='str'?"'"+x[1]+"'":show(x);
function fl(v){if(Object.is(v,-0))return '-0.0';if(Number.isInteger(v)&&Math.abs(v)<1e16)return v.toFixed(1);if(!isFinite(v))return v>0?'inf':v<0?'-inf':'nan';let s=(v!==0&&(Math.abs(v)<1e-4||Math.abs(v)>=1e16))?v.toExponential():String(v);if(/e/.test(s)){s=s.replace(/e([+-])(\d)$/,'e$10$2')}return s}
/* ---------- análisis léxico ---------- */
function lex(src){
 const lines=src.replace(/\r/g,'').split('\n'),out=[];
 lines.forEach((raw,n)=>{
  if(!raw.trim()||raw.trim().startsWith('#'))return;
  const ind=raw.match(/^ */)[0].length;if(/^\t/.test(raw))throw new Err('SyntaxError',n+1,'usa espacios, no tabuladores, para sangrar');
  const t=[];let s=raw.trim(),k=0;
  while(k<s.length){const c=s[k];
   if(c===' '){k++;continue}
   if(c==='#')break;
   let m;
   if((m=/^\d+\.\d*|^\.\d+|^\d+/.exec(s.slice(k)))){t.push({t:'num',v:m[0]});k+=m[0].length;continue}
   if((m=/^[A-Za-z_][A-Za-z_0-9]*/.exec(s.slice(k)))){t.push({t:KW.includes(m[0])&&m[0]!=='print'&&m[0]!=='range'?'kw':'id',v:m[0]});k+=m[0].length;continue}
   if(c==="'"||c==='"'){const e=s.indexOf(c,k+1);if(e<0)throw new Err('SyntaxError',n+1,'cadena sin cerrar');t.push({t:'str',v:s.slice(k+1,e)});k=e+1;continue}
   const two=s.slice(k,k+2);
   if(['==','!=','<=','>=','//','**','+=','-=','*=','%='].includes(two)){t.push({t:'op',v:two});k+=2;continue}
   if(/[-+*/%<>=(),:]/.test(c)){t.push({t:'op',v:c});k++;continue}
   throw new Err('SyntaxError',n+1,"carácter no permitido «"+c+"»")}
  out.push({n:n+1,ind,t});
 });return out}
/* ---------- análisis sintáctico ---------- */
function parse(src){
 const L=lex(src);let p=0;
 const cur=()=>L[p];
 function block(ind){const body=[];
  while(p<L.length&&L[p].ind>=ind){
   if(L[p].ind>ind)throw new Err('IndentationError',L[p].n,'sangría inesperada');
   body.push(stmt(ind))}
  return body}
 function sub(ln,ind){ /* bloque sangrado tras ':' */
  if(p>=L.length||L[p].ind<=ind)throw new Err('IndentationError',ln.n,'se esperaba un bloque sangrado tras «:»');
  return block(L[p].ind)}
 function stmt(ind){
  const ln=L[p],tk=ln.t;let q=0;
  const peek=()=>tk[q],eat=(v)=>{if(!tk[q]||tk[q].v!==v)throw new Err('SyntaxError',ln.n,'se esperaba «'+v+'»'+(tk[q]?' y aparece «'+tk[q].v+'»':' al final de la línea'));q++};
  const done=()=>{if(q<tk.length)throw new Err('SyntaxError',ln.n,'sobra «'+tk[q].v+'» en la línea')};
  const ex=()=>{const r=expr(tk,q,ln.n);q=r.q;return r.e};
  const head=tk[0];
  if(head.t==='kw'&&head.v==='if'){q=1;const c=ex();eat(':');done();p++;const b=sub(ln,ind);const node={k:'if',n:ln.n,c,b,e:[]};let cur=node;
   while(p<L.length&&L[p].ind===ind&&L[p].t[0].t==='kw'&&L[p].t[0].v==='elif'){const l2=L[p],t2=l2.t;const r=expr(t2,1,l2.n);if(!t2[r.q]||t2[r.q].v!==':')throw new Err('SyntaxError',l2.n,'se esperaba «:»');p++;const b2=sub(l2,ind);const nn={k:'if',n:l2.n,c:r.e,b:b2,e:[]};cur.e=[nn];cur=nn}
   if(p<L.length&&L[p].ind===ind&&L[p].t[0].t==='kw'&&L[p].t[0].v==='else'){const l2=L[p];if(l2.t.length!==2||l2.t[1].v!==':')throw new Err('SyntaxError',l2.n,'«else» debe ir seguido de «:»');p++;cur.e=sub(l2,ind)}
   return node}
  if(head.t==='kw'&&head.v==='while'){q=1;const c=ex();eat(':');done();p++;return {k:'while',n:ln.n,c,b:sub(ln,ind)}}
  if(head.t==='kw'&&head.v==='for'){q=1;const v=tk[q];if(!v||v.t!=='id')throw new Err('SyntaxError',ln.n,'se esperaba el nombre de la variable del bucle');q++;eat('in');if(!tk[q]||tk[q].v!=='range')throw new Err('SyntaxError',ln.n,'solo se admite «in range(...)»');q++;eat('(');const a=[ex()];while(tk[q]&&tk[q].v===','){q++;a.push(ex())}eat(')');eat(':');done();if(a.length>3)throw new Err('SyntaxError',ln.n,'range admite hasta tres argumentos');p++;return {k:'for',n:ln.n,v:v.v,a,b:sub(ln,ind)}}
  if(head.t==='kw'&&head.v==='def'){q=1;const nm=tk[q];if(!nm||nm.t!=='id')throw new Err('SyntaxError',ln.n,'se esperaba el nombre de la función');q++;eat('(');const ps=[];while(tk[q]&&tk[q].v!==')'){if(tk[q].t!=='id')throw new Err('SyntaxError',ln.n,'parámetro no válido');ps.push(tk[q].v);q++;if(tk[q]&&tk[q].v===',')q++}eat(')');eat(':');done();p++;return {k:'def',n:ln.n,name:nm.v,ps,b:sub(ln,ind)}}
  if(head.t==='kw'&&head.v==='return'){q=1;let e=null;if(q<tk.length)e=ex();done();p++;return {k:'return',n:ln.n,e}}
  if(head.t==='kw'&&(head.v==='elif'||head.v==='else'))throw new Err('SyntaxError',ln.n,'«'+head.v+'» sin un «if» anterior');
  if(head.t==='id'&&head.v==='print'&&tk[1]&&tk[1].v==='('){q=2;const a=[];while(tk[q]&&tk[q].v!==')'){a.push(ex());if(tk[q]&&tk[q].v===',')q++;else break}eat(')');done();p++;return {k:'print',n:ln.n,a}}
  if(head.t==='id'&&tk[1]&&['=','+=','-=','*=','%='].includes(tk[1].v)){q=2;const e=ex();done();p++;return {k:'asg',n:ln.n,v:head.v,op:tk[1].v,e}}
  if(head.t==='id'&&tk[1]&&tk[1].v==='/'&&tk[2]&&tk[2].v==='='){throw new Err('SyntaxError',ln.n,'«/=» no está admitido; escribe x = x / y')}
  /* expresión suelta (llamada a función) */
  const e=ex();done();p++;return {k:'expr',n:ln.n,e}}
 const prog=[];
 if(L.length&&L[0].ind!==0)throw new Err('IndentationError',L[0].n,'la primera línea no puede ir sangrada');
 while(p<L.length){if(L[p].ind!==0)throw new Err('IndentationError',L[p].n,'sangría inesperada');prog.push(stmt(0))}
 return prog}
/* expresiones: precedencia or < and < not < comparación < + - < * / // % < unario < ** < átomo */
function expr(tk,q,n){
 const peek=()=>tk[q];
 const bin=(next,ops)=>()=>{let l=next();while(peek()&&ops.includes(peek().v)&&peek().t!=='str'){const o=tk[q++].v;const r=next();l={k:'bin',o,l,r,n}}return l};
 const prim=()=>{const t=tk[q];if(!t)throw new Err('SyntaxError',n,'la expresión está incompleta');
  if(t.t==='num'){q++;return {k:'lit',v:/[.]/.test(t.v)?F(parseFloat(t.v)):I(parseInt(t.v,10))}}
  if(t.t==='str'){q++;return {k:'lit',v:S(t.v)}}
  if(t.t==='kw'&&(t.v==='True'||t.v==='False')){q++;return {k:'lit',v:B(t.v==='True')}}
  if(t.t==='id'){q++;if(peek()&&peek().v==='('){q++;const a=[];while(peek()&&peek().v!==')'){a.push(or());if(peek()&&peek().v===',')q++;else break}if(!peek()||peek().v!==')')throw new Err('SyntaxError',n,'falta «)» en la llamada a «'+t.v+'»');q++;return {k:'call',f:t.v,a,n}}return {k:'var',v:t.v,n}}
  if(t.v==='('&&t.t==='op'){q++;const e=or();if(!peek()||peek().v!==')')throw new Err('SyntaxError',n,'falta cerrar el paréntesis');q++;return e}
  throw new Err('SyntaxError',n,'no se esperaba «'+t.v+'»')};
 const pw=()=>{const b=prim();if(peek()&&peek().v==='**'){q++;const e=un();return {k:'bin',o:'**',l:b,r:e,n}}return b};
 const un=()=>{if(peek()&&peek().t==='op'&&(peek().v==='-'||peek().v==='+')){const o=tk[q++].v;return {k:'un',o,e:un(),n}}return pw()};
 const mul=bin(un,['*','/','//','%']),add=bin(mul,['+','-']);
 const cmp=()=>{let l=add();while(peek()&&peek().t==='op'&&['==','!=','<','<=','>','>='].includes(peek().v)){const o=tk[q++].v;l={k:'bin',o,l,r:add(),n}}return l};
 const nt=()=>{if(peek()&&peek().t==='kw'&&peek().v==='not'){q++;return {k:'un',o:'not',e:nt(),n}}return cmp()};
 const and=()=>{let l=nt();while(peek()&&peek().t==='kw'&&peek().v==='and'){q++;l={k:'bin',o:'and',l,r:nt(),n}}return l};
 const or=()=>{let l=and();while(peek()&&peek().t==='kw'&&peek().v==='or'){q++;l={k:'bin',o:'or',l,r:and(),n}}return l};
 const e=or();return {e,q}}
/* ---------- ejecución con traza ---------- */
const truthy=x=>x[0]==='str'?x[1].length>0:!!x[1];
const big=(v,n)=>{if(!Number.isSafeInteger(v[1]))throw new Err('OverflowError',n,'el entero es demasiado grande para este intérprete');return v};
function arith(o,a,b,n){
 if(a[0]==='str'||b[0]==='str'){
  if(o==='+'&&a[0]==='str'&&b[0]==='str')return S(a[1]+b[1]);
  if(o==='*'&&((a[0]==='str'&&b[0]==='int')||(a[0]==='int'&&b[0]==='str'))){const s=a[0]==='str'?a[1]:b[1],k=a[0]==='int'?a[1]:b[1];return S(k>0?s.repeat(k):'')}
  throw new Err('TypeError',n,'no se puede aplicar «'+o+'» a '+a[0]+' y '+b[0])}
 const x=a[1]+0,y=b[1]+0,ent=a[0]!=='float'&&b[0]!=='float';
 switch(o){
  case '+':return ent?big(I(x+y),n):F(x+y);
  case '-':return ent?big(I(x-y),n):F(x-y);
  case '*':return ent?big(I(x*y),n):F(x*y);
  case '/':if(y===0)throw new Err('ZeroDivisionError',n,'división entre cero');return F(x/y);
  case '//':if(y===0)throw new Err('ZeroDivisionError',n,'división entera entre cero');return ent?I(Math.floor(x/y)):F(Math.floor(x/y));
  case '%':if(y===0)throw new Err('ZeroDivisionError',n,'módulo entre cero');{let r=x-Math.floor(x/y)*y;if(!ent&&r===0&&y<0)r=-0;return ent?I(r):F(r)}
  case '**':{if(x===0&&y<0)throw new Err('ZeroDivisionError',n,'0 no se puede elevar a una potencia negativa');const r=Math.pow(x,y);return ent&&y>=0?big(I(r),n):F(r)}}
 throw new Err('SyntaxError',n,'operador desconocido «'+o+'»')}
function compare(o,a,b,n){
 if((a[0]==='str')!==(b[0]==='str')){if(o==='=='||o==='!=')return B(o==='!=');throw new Err('TypeError',n,'no se puede comparar '+a[0]+' con '+b[0])}
 const x=a[1],y=b[1];
 return B(o==='=='?x===y:o==='!='?x!==y:o==='<'?x<y:o==='<='?x<=y:o==='>'?x>y:x>=y)}
function run(src,opt){
 opt=opt||{};const MAX=opt.maxSteps||2000,res={ok:true,steps:[],out:[],error:null,vars:{}};
 let ast;try{ast=parse(src)}catch(e){if(e instanceof Err){res.ok=false;res.error={kind:e.kind,line:e.line,msg:e.msg};return res}throw e}
 const funcs={},glob={};let frame={name:'main',vars:glob},stack=[frame],out=[],steps=0;
 const snap=(line,note)=>{if(++steps>MAX)throw new Err('LoopError',line,'más de '+MAX+' pasos: posible bucle infinito');
  const v={};Object.keys(frame.vars).forEach(k=>v[k]=repr(frame.vars[k]));
  res.steps.push({line,frame:frame.name,depth:stack.length,vars:v,types:Object.fromEntries(Object.keys(frame.vars).map(k=>[k,frame.vars[k][0]])),out:out.slice(),note:note||''})};
 const ev=e=>{switch(e.k){
  case 'lit':return e.v;
  case 'var':{const v=frame.vars[e.v];if(v===undefined)throw new Err('NameError',e.n,'la variable «'+e.v+'» no está definida');return v}
  case 'un':{const x=ev(e.e);if(e.o==='not')return B(!truthy(x));if(x[0]==='str')throw new Err('TypeError',e.n,'no se puede aplicar «'+e.o+'» a una cadena');return e.o==='-'?(x[0]==='float'?F(-x[1]):I(-x[1])):(x[0]==='bool'?I(+x[1]):x)}
  case 'bin':{
   if(e.o==='and'){const a=ev(e.l);return truthy(a)?ev(e.r):a}
   if(e.o==='or'){const a=ev(e.l);return truthy(a)?a:ev(e.r)}
   const a=ev(e.l),b=ev(e.r);
   if(['==','!=','<','<=','>','>='].includes(e.o))return compare(e.o,a,b,e.n);
   return arith(e.o,a,b,e.n)}
  case 'call':return call(e)}};
 const BI={abs:a=>a[0]==='float'?F(Math.abs(a[1])):I(Math.abs(a[1])),
  min:(...a)=>a.reduce((m,x)=>x[1]<m[1]?x:m),max:(...a)=>a.reduce((m,x)=>x[1]>m[1]?x:m),
  int:a=>{if(a[0]==='str'){if(!/^\s*-?\d+\s*$/.test(a[1]))throw new Err('ValueError',0,'«'+a[1]+'» no es un entero');return I(parseInt(a[1],10))}return I(Math.trunc(a[1]))},
  float:a=>{if(a[0]==='str'){if(isNaN(parseFloat(a[1]))||!/^\s*-?\d*\.?\d+\s*$/.test(a[1]))throw new Err('ValueError',0,'«'+a[1]+'» no es un número');return F(parseFloat(a[1]))}return F(+a[1])},
  str:a=>S(show(a)),len:a=>{if(a[0]!=='str')throw new Err('TypeError',0,'len solo admite cadenas');return I(a[1].length)},round:a=>I(Math.round(a[1]))};
 function call(e){
  const args=e.a.map(ev);
  if(funcs[e.f]){const f=funcs[e.f];if(args.length!==f.ps.length)throw new Err('TypeError',e.n,'«'+e.f+'» espera '+f.ps.length+' argumento(s) y recibe '+args.length);
   if(stack.length>40)throw new Err('RecursionError',e.n,'demasiadas llamadas anidadas');
   const fr={name:e.f,vars:{}};f.ps.forEach((p,i)=>fr.vars[p]=args[i]);const prev=frame;frame=fr;stack.push(fr);
   snap(f.n,'llamada a '+e.f+'('+args.map(repr).join(', ')+')');
   const r=exec(f.b);stack.pop();frame=prev;return r&&r.ret!==undefined?r.ret:I(0)}
  if(BI[e.f]){try{if(['min','max'].includes(e.f)&&!args.length)throw new Err('TypeError',e.n,e.f+' necesita argumentos');return BI[e.f](...args)}catch(er){if(er instanceof Err&&!er.line)er.line=e.n;throw er}}
  throw new Err('NameError',e.n,'la función «'+e.f+'» no está definida')}
 function exec(b){
  for(const s of b){
   switch(s.k){
    case 'asg':{let v=ev(s.e);if(s.op!=='='){const cur=frame.vars[s.v];if(!cur)throw new Err('NameError',s.n,'la variable «'+s.v+'» no está definida');v=arith(s.op[0],cur,v,s.n)}frame.vars[s.v]=v;snap(s.n,s.v+' = '+repr(v));break}
    case 'print':{const t=s.a.map(ev).map(show).join(' ');out.push(t);snap(s.n,'imprime «'+t+'»');break}
    case 'expr':ev(s.e);snap(s.n,'');break;
    case 'def':funcs[s.name]=s;snap(s.n,'define la función '+s.name);break;
    case 'return':{const v=s.e?ev(s.e):I(0);snap(s.n,'devuelve '+repr(v));return {ret:v}}
    case 'if':{const c=truthy(ev(s.c));snap(s.n,'condición '+(c?'verdadera':'falsa'));const r=exec(c?s.b:s.e);if(r)return r;break}
    case 'while':{for(;;){const c=truthy(ev(s.c));snap(s.n,'condición '+(c?'verdadera':'falsa'));if(!c)break;const r=exec(s.b);if(r)return r}break}
    case 'for':{const a=s.a.map(ev);a.forEach(x=>{if(x[0]!=='int')throw new Err('TypeError',s.n,'range necesita enteros')});let lo=0,hi,st=1;if(a.length===1)hi=a[0][1];else{lo=a[0][1];hi=a[1][1];if(a.length===3)st=a[2][1]}if(st===0)throw new Err('ValueError',s.n,'el paso de range no puede ser 0');
     for(let i=lo;st>0?i<hi:i>hi;i+=st){frame.vars[s.v]=I(i);snap(s.n,s.v+' toma el valor '+i);const r=exec(s.b);if(r)return r}break}}}
  return null}
 try{snap(0,'estado inicial');exec(ast)}catch(e){if(e instanceof Err){res.ok=false;res.error={kind:e.kind,line:e.line,msg:e.msg}}else throw e}
 res.out=out;Object.keys(glob).forEach(k=>res.vars[k]=glob[k]);return res}
/* ---------- utilidades para las simulaciones ---------- */
const evalExpr=(txt)=>{const r=run('_r = '+txt,{maxSteps:50});return r.ok?{ok:true,v:r.vars._r}:{ok:false,error:r.error}};
/* trama serie asíncrona (UART): inicio + datos + paridad + parada */
const uart=({baud,datos,paridad,parada,bytes})=>{const bits=1+datos+(paridad?1:0)+parada;return {bits,tByte:bits/baud,total:bytes*bits/baud,util:datos/bits*100,bps:baud*datos/bits}};
/* telemetría IoT: carga útil + cabeceras por mensaje, mensajes por día y volumen mensual */
const volumen=({payload,cab,periodo,dias})=>{const msg=Math.floor(86400/periodo),b=payload+cab;return {msg,bMsg:b,bDia:msg*b,bTot:msg*b*dias,over:cab/b*100}};
/* conversiones de base */
const base=(n,b)=>Math.trunc(n).toString(b).toUpperCase();
const rango=bits=>({min:0,max:Math.pow(2,bits)-1,niveles:Math.pow(2,bits)});
return {run,parse,evalExpr,uart,volumen,base,rango,show,repr,Err}})();
if(typeof module!=='undefined')module.exports=PROG;
