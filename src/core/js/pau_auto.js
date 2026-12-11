/* ===== Simulacro PAU en pantalla: campos de respuesta y corrección automática =====
   Lee las claves de cada problema (p.k, de tools/gen_claves_pau.py) y las unidades (PAU_DATA.units y .wrong).
   Las respuestas se guardan en un objeto plano: «ejercicio|opción|apartado|campo[|extra]» → texto o índice.
   Corrección de cada campo:
   · número: 1 % de margen (0,6 K en temperaturas); se acepta en cualquier unidad válida de la magnitud; una unidad de otra
     magnitud o vacía cuenta como error de unidades; si no coincide, se recalcula con los resultados anteriores del propio
     alumno (resultado encadenado)
   · expresión: se compara numéricamente en varios puntos; ecuación característica: igual salvo un factor constante
   · desplegable, casillas (aciertos − fallos, proporcional), un desplegable por elemento, rango de K (cada extremo cuenta la mitad)
   El apartado queda «completo» si todo está bien, «a medias» si al menos una cuarta parte está bien y «mal» si no.
   PR-12 · corrección v2 de unidades (opción o={motor:'v2'}; solo la piden las convocatorias con
   correccion.prefijos = "error-de-unidad", como 2026-27; sin o, todo es exactamente como en 2025-26):
   · catálogo: el de 2025-26 más la unidad raíz de cada magnitud con los prefijos del SI de pico a tera
   · un número correcto en la unidad pedida pero escrito con otro prefijo o unidad de la misma magnitud (sin convertir)
     cuenta como bueno y como error de unidad (penaliza en la tabla global)
   · una unidad equivalente con el valor bien convertido vale; con equivalentes = "aviso", con un aviso (D-07 provisional) */
window.PAU_AUTO=(function(){
'use strict';
const D=window.PAU_DATA||{},U=D.units||{},W=D.wrong||{};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const nice=v=>{if(!isFinite(v))return '—';const a=Math.abs(v);const d=a>=1000?1:a>=100?2:a>=1?3:a>=0.01?4:6;return Number(v).toLocaleString('es-ES',{maximumFractionDigits:d})};
/* ---------- fórmulas de las claves (generadas por nosotros: sintaxis común a Python y JS) ---------- */
const FN={sqrt:Math.sqrt,pi:Math.PI,log:Math.log,exp:Math.exp,cos:Math.cos,sin:Math.sin,acos:Math.acos,floor:Math.floor,
 radians:x=>x*Math.PI/180,degrees:x=>x*180/Math.PI,abs:Math.abs,min:Math.min,max:Math.max,tan:Math.tan,atan:Math.atan};
const fcache={};
function evalF(f,scope){const fn=fcache[f]||(fcache[f]=new Function('S','with(S){return ('+f+')}'));try{const v=fn(Object.assign({},FN,scope));return typeof v==='number'?v:NaN}catch(_){return NaN}}
/* ---------- orden estable de opciones (el mismo examen se ve igual en cada recarga) ---------- */
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function order(n,seed){const r=rng(hash(seed)),a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/* ---------- números escritos por el alumno: 1,5 · 1.5 · 1,2·10^-3 · 1,2e-3 · 2 880 000 ---------- */
function num(s){if(s==null)return NaN;s=String(s).trim();if(!s)return NaN;
 s=s.replace(/[\s  ]/g,'').replace(/−/g,'-').replace(/[·x×*]10\^?\(?([+-]?\d+)\)?$/i,'e$1').replace(/,/g,'.');
 return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)?Number(s):NaN}
/* ---------- unidades ---------- */
const uinfo=(m,l)=>{const u=(U[m]||[]).find(x=>x[0]===l);return u?{f:u[1],o:u[2]||0}:null};
const toRef=(v,m,l)=>{const u=uinfo(m,l);return u?v*u.f+u.o:NaN};
const fromRef=(r,m,l)=>{const u=uinfo(m,l);return u?(r-u.o)/u.f:NaN};
const unitList=(f,seed,o)=>{if(o&&o.motor==='v2')return unitList2(f,seed);const L=(U[f.m]||[]).map(u=>u[0]).concat(W[f.m]||[]);return order(L.length,seed).map(i=>L[i])};
/* ---------- PR-12: catálogo v2 (prefijos de pico a tera sobre la unidad raíz de cada magnitud) ---------- */
const PREF=[['p',1e-12],['n',1e-9],['µ',1e-6],['m',1e-3],['c',1e-2],['d',1e-1],['da',10],['h',100],['k',1e3],['M',1e6],['G',1e9],['T',1e12]];
const RAIZ={energia:'J',potencia:'W',presion:'Pa',fuerza:'N',long:'m',tiempo:'s',masa:'g',volt:'V',corriente:'A',imped:'Ω',
 potact:'W',reactiva:'var',aparente:'VA',frec:'Hz',capac:'F',induc:'H',tension:'Pa'};
const U2={};
function cat2(m){if(U2[m])return U2[m];const L=(U[m]||[]).map(u=>u.slice()),r=RAIZ[m],base=r&&L.find(u=>u[0]===r&&!(u[2]));
 if(base)PREF.forEach(([p,f])=>{const l=p+r;if(!L.some(u=>u[0]===l))L.push([l,base[1]*f])});
 return U2[m]=L}
const uinfo2=(m,l)=>{const u=cat2(m).find(x=>x[0]===l);return u?{f:u[1],o:u[2]||0}:null};
const unitList2=(f,seed)=>{const L=cat2(f.m).map(u=>u[0]).concat(W[f.m]||[]);return order(L.length,seed).map(i=>L[i])};
/* ---------- expresiones: análisis descendente propio (sin eval del texto del alumno) ---------- */
function compile(src,vars){
 let s=String(src||'').replace(/[·×]/g,'*').replace(/[−–]/g,'-').replace(/,/g,'.').replace(/²/g,'^2').replace(/³/g,'^3')
  .replace(/[₀-₉]/g,d=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).replace(/\s+/g,'');
 if(!s)return null;
 const names=vars.slice().sort((a,b)=>b.length-a.length),T=[];let i=0;
 while(i<s.length){const c=s[i];
  if(/[0-9.]/.test(c)){let j=i;while(j<s.length&&/[0-9.]/.test(s[j]))j++;const v=Number(s.slice(i,j));if(!isFinite(v))return null;T.push({t:'n',v});i=j;continue}
  if(/[A-Za-z]/.test(c)){const m=names.find(n=>s.substr(i,n.length).toLowerCase()===n.toLowerCase());if(!m)return null;T.push({t:'v',v:m});i+=m.length;continue}
  if('+-*/^()'.includes(c)){T.push({t:c});i++;continue}
  if(c==='['||c==='{'){T.push({t:'('});i++;continue}if(c===']'||c==='}'){T.push({t:')'});i++;continue}
  return null}
 let p=0;const peek=()=>T[p],eat=t=>{if(T[p]&&T[p].t===t){p++;return true}return false};
 function expr(){let a=term();for(;;){if(eat('+')){const x=a,y=term();a=V=>x(V)+y(V)}else if(eat('-')){const x=a,y=term();a=V=>x(V)-y(V)}else return a}}
 function term(){let a=unary();for(;;){if(eat('*')){const x=a,y=unary();a=V=>x(V)*y(V)}else if(eat('/')){const x=a,y=unary();a=V=>x(V)/y(V)}
  else if(peek()&&(peek().t==='n'||peek().t==='v'||peek().t==='(')){const x=a,y=unary();a=V=>x(V)*y(V)}else return a}}
 function unary(){if(eat('-')){const x=unary();return V=>-x(V)}if(eat('+'))return unary();return power()}
 function power(){const b=prim();if(eat('^')){const e=unary();return V=>Math.pow(b(V),e(V))}return b}
 function prim(){const t=T[p];if(!t)throw 0;
  if(t.t==='n'){p++;return()=>t.v}if(t.t==='v'){p++;return V=>V[t.v]}if(eat('(')){const x=expr();if(!eat(')'))throw 0;return x}throw 0}
 try{const f=expr();return p===T.length?f:null}catch(_){return null}}
function samples(vars,seed,n=8){const r=rng(hash(seed));return [...Array(n)].map(()=>{const V={};vars.forEach(v=>V[v]=0.37+1.9*r());return V})}
const rhs=s=>{s=String(s||'');const k=s.lastIndexOf('=');return k>=0?s.slice(k+1):s};
function eqSide(s){s=String(s||'');const k=s.indexOf('=');if(k<0)return s;const L=s.slice(0,k),R=s.slice(k+1).trim();return /^0*([.,]0*)?$/.test(R)?L:'('+L+')-('+R+')'}
function same(a,b,vars,seed){const fa=compile(a,vars),fb=compile(b,vars);if(!fa||!fb)return fb?0:-1;let n=0;
 for(const V of samples(vars,seed)){const x=fa(V),y=fb(V);if(!isFinite(x))continue;if(!isFinite(y)||Math.abs(x-y)>1e-6*Math.max(1,Math.abs(x),Math.abs(y)))return 0;n++}return n>=3?1:0}
function proportional(a,b,vars,seed){const fa=compile(a,vars),fb=compile(b,vars);if(!fa||!fb)return fb?0:-1;let r=null,n=0;
 for(const V of samples(vars,seed)){const x=fa(V),y=fb(V);if(!isFinite(x)||Math.abs(x)<1e-9)continue;if(!isFinite(y))return 0;const q=y/x;
  if(Math.abs(q)<1e-9)return 0;if(r==null)r=q;else if(Math.abs(q-r)>1e-6*Math.max(1,Math.abs(r)))return 0;n++}return n>=3?1:0}

/* ---------- campos de respuesta ---------- */
const PH={expr:'Ej.: G1*G2/(1+G1*G2*H1)',eq:'Ej.: s^2+(4-K)s+3+4K = 0'};
function fieldHtml(f,key,A,seed,o){const v=k=>esc(A[k]!=null?A[k]:'');const lab=`<span class="pau-fl">${esc(f.l)}</span>`;
 if(f.t==='num')return `<div class="pau-f">${lab}<span class="pau-in"><input data-a="${key}" inputmode="decimal" autocomplete="off" value="${v(key)}" aria-label="${esc(f.l)}">`+
  (f.u?`<select data-a="${key}|u" aria-label="Unidad de ${esc(f.l)}"><option value="">unidad…</option>${unitList(f,seed+key,o).map(u=>`<option${A[key+'|u']===u?' selected':''}>${esc(u)}</option>`).join('')}</select>`:'')+`</span></div>`;
 if(f.t==='set')return `<div class="pau-f">${lab}<span class="pau-in">${f.a.map((_,j)=>`<input data-a="${key}|${j}" inputmode="decimal" autocomplete="off" value="${v(key+'|'+j)}" aria-label="${esc(f.l)} (${j+1})">`).join('')}</span></div>`;
 if(f.t==='sel'){const ord=f.o.length>2&&!/^\d/.test(f.o[0])?order(f.o.length,seed+key):[...f.o.keys()];
  return `<div class="pau-f pau-fw">${lab}<select data-a="${key}" aria-label="${esc(f.l)}"><option value="">Elige…</option>${ord.map(j=>`<option value="${j}"${String(A[key])===String(j)?' selected':''}>${esc(f.o[j])}</option>`).join('')}</select></div>`}
 if(f.t==='chk'){const got=A[key]||[];return `<fieldset class="pau-f pau-fw pau-chks"><legend>${esc(f.l)}</legend>${order(f.o.length,seed+key).map(j=>`<label><input type="checkbox" data-a="${key}" value="${j}"${got.includes(j)?' checked':''}> ${esc(f.o[j][0])}</label>`).join('')}</fieldset>`}
 if(f.t==='name'){const ord=order(f.o.length,seed+key);return `<fieldset class="pau-f pau-fw pau-names"><legend>${esc(f.l)}</legend>${f.it.map(([tag],j)=>`<label><span>${esc(tag)}</span><select data-a="${key}|${j}"><option value="">Elige…</option>${ord.map(o=>`<option value="${o}"${String(A[key+'|'+j])===String(o)?' selected':''}>${esc(f.o[o])}</option>`).join('')}</select></label>`).join('')}</fieldset>`}
 if(f.t==='expr'||f.t==='eq')return `<div class="pau-f pau-fw">${lab}<input data-a="${key}" class="pau-expr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${PH[f.t]}" value="${v(key)}" aria-label="${esc(f.l)}"><span class="pau-hint">Usa ^ para las potencias; puedes omitir el signo de multiplicar: 4K, (s+1)(s+3).</span></div>`;
 if(f.t==='range')return `<div class="pau-f pau-fw">${lab}<span class="pau-in pau-rg">${esc(f.v)} entre <input data-a="${key}|lo" inputmode="decimal" autocomplete="off" value="${v(key+'|lo')}" aria-label="Límite inferior"> y <input data-a="${key}|hi" inputmode="decimal" autocomplete="off" value="${v(key+'|hi')}" aria-label="Límite superior"></span><span class="pau-hint">Deja un extremo vacío si no tiene límite por ese lado.</span></div>`;
 return ''}
function formHtml(p,pre,A,seed,o){if(!p.k)return `<p class="muted pau-nokey">Este problema todavía no tiene respuestas en pantalla: corrígelo con la rúbrica.</p>`;
 return `<div class="pau-ans"><h4>Tus respuestas</h4>`+p.parts.map(pt=>`<div class="pau-ap"><div class="pau-aph"><b>${pt.l})</b> <span class="pts">${String(pt.p).replace('.',',')} p</span></div>`+
  (p.k.p[pt.l]||[]).map((f,j)=>fieldHtml(f,`${pre}|${pt.l}|${j}`,A,seed,o)).join('')+`</div>`).join('')+`</div>`}

/* ---------- corrección ---------- */
function grade(p,pre,A,seed,o){
 const V2=!!(o&&o.motor==='v2'),ui=V2?uinfo2:uinfo;
 const out={parts:{},units:0};if(!p.k)return out;
 const kv=Object.assign({},p.k.d),sv=Object.assign({},p.k.d),exprK={},exprS={};
 const evalAt=(src,at)=>{if(!src)return NaN;const f=compile(src,Object.keys(at));return f?f(at):NaN};
 const tolOK=(x,k,f)=>{if(!isFinite(x)||!isFinite(k))return false;if(f.ab){x=Math.abs(x);k=Math.abs(k)}
  const t=f.tol!=null?f.tol:(f.m==='temp'?0.6:Math.max(0.01*Math.abs(k),1e-9));return Math.abs(x-k)<=t+1e-12};
 p.parts.forEach(pt=>{const fs=p.k.p[pt.l]||[],res=[];
  fs.forEach((f,j)=>{const key=`${pre}|${pt.l}|${j}`;let r={frac:0,msg:''};
   if(f.t==='num'){
    let k=f.ev?evalAt(exprK[f.ev],f.at):evalF(f.f,kv),ks=f.ev?evalAt(exprS[f.ev],f.at):evalF(f.f,sv);
    if(f.n)kv[f.n]=k;
    const x=num(A[key]),uu=A[key+'|u']||'',unitShown=f.u?` ${f.u}`:'';
    let ok=false,chained=false,unitErr=false,inU=NaN,equiv=false,prefijo=false;
    if(isFinite(x)){
     if(!f.u){ok=tolOK(x,k,f);if(!ok&&isFinite(ks)&&!tolOK(ks,k,f)&&tolOK(x,ks,f)){ok=chained=true}inU=x}
     else{const valid=ui(f.m,uu);
      if(valid){inU=V2?(x*valid.f+valid.o-ui(f.m,f.u).o)/ui(f.m,f.u).f:fromRef(toRef(x,f.m,uu),f.m,f.u)}else{unitErr=true;inU=x}
      ok=tolOK(inU,k,f);if(!ok&&isFinite(ks)&&!tolOK(ks,k,f)&&tolOK(inU,ks,f)){ok=chained=true}
      /* PR-12 (v2): el número de la unidad pedida con otro prefijo o unidad de la misma magnitud sin convertir: el valor
         cuenta como bueno y la unidad como error; una unidad equivalente bien convertida vale con un aviso */
      if(V2&&valid&&uu!==f.u){if(!ok&&tolOK(x,k,f)){ok=true;unitErr=true;prefijo=true;inU=x}else if(ok&&o.equivalentes==='aviso')equiv=true}}
     if(unitErr)out.units++}
    if(f.n)sv[f.n]=isFinite(inU)?inU:k;
    r.frac=ok?1:0;
    const yours=isFinite(x)?`${esc(A[key])}${uu?' '+esc(uu):''}`:'sin responder';
    r.msg=`${ok?'✔':'✘'} ${esc(f.l)}: <b>${yours}</b>`+(ok?(chained?` <span class="pau-tag">encadenado</span> con tus resultados anteriores sale ${nice(ks)}${unitShown}`:'')
     :` · correcto: ${f.raw!=null?esc(f.raw):nice(k)}${unitShown}`+(isFinite(ks)&&!tolOK(ks,k,f)?` (con tus resultados anteriores, ${nice(ks)}${unitShown})`:''))+
     (unitErr&&isFinite(x)?` <span class="pau-tag bad">unidad: ${prefijo?'el número es el de '+esc(f.u)+', no el de «'+esc(uu)+'» (prefijo o unidad sin convertir)':uu?'«'+esc(uu)+'» no es de esta magnitud':'falta la unidad'}</span>`:'')+
     (equiv?` <span class="pau-tag">aviso: unidad equivalente («${esc(uu)}» en lugar de ${esc(f.u)}); se acepta</span>`:'')}
   else if(f.t==='set'){const ins=f.a.map((_,q)=>num(A[`${key}|${q}`])),used=new Set();let hit=0;
    f.a.forEach(k=>{const q=ins.findIndex((x,ix)=>!used.has(ix)&&isFinite(x)&&Math.abs(x-k)<=f.tol);if(q>=0){used.add(q);hit++}});
    r.frac=hit/f.a.length;r.msg=`${hit===f.a.length?'✔':'✘'} ${esc(f.l)}: <b>${ins.filter(isFinite).map(nice).join(' y ')||'sin responder'}</b>`+(hit===f.a.length?'':` · correcto: ${f.a.map(nice).join(' y ')}`)}
   else if(f.t==='sel'){const g=A[key];const ok=g!==''&&g!=null&&+g===f.a;r.frac=ok?1:0;
    r.msg=`${ok?'✔':'✘'} ${esc(f.l)}: <b>${g!==''&&g!=null?esc(f.o[+g]):'sin responder'}</b>`+(ok?'':` · correcto: ${esc(f.o[f.a])}`)}
   else if(f.t==='chk'){const got=A[key]||[],nt=f.o.filter(o=>o[1]).length;let tp=0,fp=0;got.forEach(j=>f.o[j]&&(f.o[j][1]?tp++:fp++));
    r.frac=Math.max(0,(tp-fp)/nt);
    r.msg=`${r.frac>=0.999?'✔':'✘'} ${esc(f.l)}: ${tp} de ${nt} ciertas marcadas${fp?`, ${fp} falsa${fp>1?'s':''} marcada${fp>1?'s':''}`:''}<ul class="pau-chkr">${f.o.map((o,j)=>{const m=got.includes(j);
     return `<li class="${o[1]?'t':'f'}">${o[1]?(m?'✔':'○'):(m?'✘':'·')} ${esc(o[0])} <span class="muted">(${o[1]?'cierta':'falsa'})</span></li>`}).join('')}</ul>`}
   else if(f.t==='name'){let hit=0;const rows=f.it.map(([tag,a],q)=>{const g=A[`${key}|${q}`],ok=g!==''&&g!=null&&f.o[+g]===a;if(ok)hit++;
     return `<li>${ok?'✔':'✘'} ${esc(tag)}: ${g!==''&&g!=null?esc(f.o[+g]):'sin responder'}${ok?'':` · <b>${esc(a)}</b>`}</li>`});
    r.frac=hit/f.it.length;r.msg=`${hit===f.it.length?'✔':'✘'} ${esc(f.l)}: ${hit} de ${f.it.length}<ul class="pau-chkr">${rows.join('')}</ul>`}
   else if(f.t==='expr'||f.t==='eq'){const g=A[key]||'';if(f.n){exprK[f.n]=f.a;exprS[f.n]=g?rhs(g):null}
    const st=f.t==='expr'?same(f.a,rhs(g),f.v,seed+key):proportional(f.a,eqSide(g),f.v,seed+key);
    r.frac=st===1?1:0;r.msg=`${st===1?'✔':'✘'} ${esc(f.l)}: <b>${g?esc(g):'sin responder'}</b>`+(st===1?' es equivalente a la solución':st===-1&&g?' · no se entiende la expresión':'')+(st===1?'':` · una forma correcta: ${esc(f.a.replace(/\*/g,'·'))}`)}
   else if(f.t==='range'){const lo=num(A[key+'|lo']),hi=num(A[key+'|hi']);
    const okb=(x,k)=>k==null?!isFinite(x):isFinite(x)&&Math.abs(x-k)<=Math.max(0.01*Math.abs(k),0.011);
    const a=okb(lo,f.lo),b=okb(hi,f.hi);r.frac=(a+b)/2;const show=(x,k)=>k==null?(isFinite(x)?nice(x):'sin límite'):(isFinite(x)?nice(x):'vacío');
    const key_=(f.lo==null?'':nice(f.lo)+' < ')+f.v+(f.hi==null?'':' < '+nice(f.hi));
    r.msg=`${a&&b?'✔':'✘'} ${esc(f.l)}: <b>${show(lo,f.lo)} … ${show(hi,f.hi)}</b>`+(a&&b?'':` · correcto: ${esc(key_.replace(/-/g,'−').replace('.',','))}`)}
   res.push(r)});
  const frac=res.length?res.reduce((s,r)=>s+r.frac,0)/res.length:null;
  out.parts[pt.l]={frac,mark:frac==null?null:frac>=0.999?1:frac>=0.25?0.5:0,fields:res}});
 return out}
/* respuestas correctas de un problema (las usan las pruebas) */
function solve(p,pre){const A={};if(!p.k)return A;const kv=Object.assign({},p.k.d),ek={};
 p.parts.forEach(pt=>(p.k.p[pt.l]||[]).forEach((f,j)=>{const key=`${pre}|${pt.l}|${j}`;
  if(f.t==='num'){const k=f.ev?(compile(ek[f.ev],Object.keys(f.at))||(()=>NaN))(f.at):evalF(f.f,kv);if(f.n)kv[f.n]=k;A[key]=String(k).replace('.',',');if(f.u)A[key+'|u']=f.u}
  else if(f.t==='set')f.a.forEach((v,q)=>A[`${key}|${q}`]=String(v));
  else if(f.t==='sel')A[key]=String(f.a);
  else if(f.t==='chk')A[key]=f.o.map((o,q)=>o[1]?q:-1).filter(q=>q>=0);
  else if(f.t==='name')f.it.forEach(([,a],q)=>A[`${key}|${q}`]=String(f.o.indexOf(a)));
  else if(f.t==='expr'||f.t==='eq'){A[key]=f.a;if(f.n)ek[f.n]=f.a}
  else if(f.t==='range'){A[key+'|lo']=f.lo==null?'':String(f.lo);A[key+'|hi']=f.hi==null?'':String(f.hi)}}));
 return A}
return {formHtml,grade,solve,num,compile,same,proportional,unitList};
})();
