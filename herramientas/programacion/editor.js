/* Editor con bloques: se maneja con botones, sin arrastrar, para que sirva igual con el dedo, el ratón y el teclado.
   Dibuja el programa y avisa de cada cambio; las reglas están en editable.js. Lo que solo se puede escribir (cuentas largas, condiciones con «y») se ve, pero no se cambia aquí. */
const BP_EDITOR=(()=>{
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const CL={cmd:'ord',set:'dat',say:'dat',rep:'ctl',while:'ctl',if:'dec',fn:'fun'},clase=s=>CL[s.k];
/** Bloques predefinidos: botones para elegir una pieza, una función o un grupo ya montado. pone(clave, dato) recibe lo elegido. */
function paleta(e,funciones,pone,o={}){const p=el('div',o.c||'bp-pal');p.setAttribute('role','group');p.setAttribute('aria-label',o.rot);let j=0;
 const bot=(d,t,c,f)=>{const x=el('button','bp-pz '+c);x.type='button';const i=el('span','',d);i.setAttribute('aria-hidden','true');x.append(i,' '+t);x.dataset.k=`${o.k}:${j++}`;x.addEventListener('click',f);p.append(x)};
 const C={r:'ctl',m:'ctl',s:'dec',n:'fun',d:'dat',u:'dat',l:'dat',o:'dat'};
 BPE.piezas(e).forEach(([q,t,d])=>{if(o.sin&&o.sin(q))return;if(q!=='n'){bot(d,t,C[q]||'ord',()=>pone(q));return}
  funciones.forEach(n=>bot(d,`Función ${n}`,'fun',()=>pone('n',n)));if(!o.lleno)bot(d,'Función nueva','fun',()=>pone('nueva'))});
 if(o.grupos)BPE.HECHOS[e].forEach(([t,y])=>bot('🧱',t,'gru',()=>pone('grupo',y)));return p}
/** Nombre libre para una función nueva. */
const nombreLibre=(b,f)=>{const no=new Set([...BPE.variables(b,f),...f.map(q=>q.n)]);let n='mi_funcion',j=2;while(no.has(n))n='mi_funcion'+j++;return n};
/** crea(caja, {e, b, f, ini, cambia(b, f, foco), di}) dibuja el editor en la caja. ini: variables que se crean solas. */
function crea(host,o){let abierta=null,aqui=null;   // aqui: dónde cae lo que se elige en la paleta, {q, c}
 const {e}=o,F=o.f,K=(c,q)=>(q<0?'':`f${q}/`)+c.join('.'),L=q=>q<0?o.b:F[q].b,de=q=>F.slice(0,q<0?F.length:q).map(x=>x.n);
 const avisa=(q,b,f)=>{abierta=null;o.cambia(q<0?b:o.b,q<0?F:F.map((x,i)=>i===q?{...x,b}:x),f)};
 const cabeMas=x=>{if(BPE.total(o.b,F)+BPE.cuenta(x)<=BPE.BLOQUES)return true;o.di(`No caben más de ${BPE.BLOQUES} bloques.`);return false};
 /** Añade una pieza, una función o un grupo en un sitio. */
 function pone(q,c,clave,dato){const vs=BPE.variables(o.b,F),v=vs[vs.length-1]||'dato';let x,f=F,i=q;
  if(clave==='grupo')x=BPE.lee(dato,e);else if(clave==='nueva'){const n=nombreLibre(o.b,F),j=q<0?F.length:q;f=[...F.slice(0,j),{n,b:[]},...F.slice(j)];if(q>=0)i=q+1;x=[{k:'fn',n}]}else x=[BPE.nueva(clave,e,v,dato)];
  if(!cabeMas(x))return;let b=L(q);for(let j=x.length-1;j>=0;j--){if(!BPE.cabe(x[j],c)){o.di('Ahí no cabe: habría demasiados niveles, uno dentro de otro.');return}b=BPE.mete(b,c,x[j])||b}
  const u=x[0],r=c.slice(0,-1);abierta=null;aqui=x.length===1&&u.b?{q:i,c:[...c,'b',0]}:{q:i,c:[...r,c[c.length-1]+x.length]};
  o.cambia(i<0?b:o.b,i<0?f:f.map((y,j)=>j===i?{...y,b}:y),K(c,i)+':sube',aqui)}
 const boton=(t,rot,f,k,c='bp-mini')=>{const x=el('button',c,t);x.type='button';if(rot){x.setAttribute('aria-label',rot);x.title=rot}x.dataset.k=k;x.addEventListener('click',f);return x};
 const elige=(ops,v,rot,k,f)=>{const s=el('select');s.setAttribute('aria-label',rot);s.dataset.k=k;ops.forEach(([a,t])=>{const p=el('option','',t);p.value=a;s.append(p)});s.value=v;s.addEventListener('change',()=>f(s.value));return s};
 const numero=(v,a,z,rot,k,f)=>{const i=el('input');i.type='number';i.inputMode='numeric';i.min=a;i.max=z;i.step=1;i.value=v;i.setAttribute('aria-label',rot);i.dataset.k=k;i.addEventListener('change',()=>{const n=Math.round(Number(i.value));if(i.value.trim()===''||!Number.isFinite(n)){i.value=v;return}f(Math.max(a,Math.min(z,n)))});return i};
 /* variables: las que hay, tres nombres de ejemplo y «otro nombre». Con «mide», también la medida del sensor, que no es una variable: su valor es {f:'temperatura'} */
 const MIDE='temperatura',variable=(v0,rot,k,f0,cuentan=[],mide=false)=>{const v=typeof v0==='string'?v0:'='+MIDE,f=x=>f0(x==='='+MIDE?{f:MIDE}:x),ns=[...new Set([...(o.vars||(o.vars=BPE.variables(o.b,F))),...cuentan,...BPE.VAR,...(typeof v0==='string'?[v0]:[])])];
  const s=elige([...(mide?[['='+MIDE,MIDE+' (sensor)']]:[]),...ns.map(x=>[x,x]),['','otro nombre…']],v,rot,k,x=>{if(x){f(x);return}const i=el('input','bp-nom');i.setAttribute('type','text');i.maxLength=24;i.autocapitalize='off';i.spellcheck=false;i.setAttribute('aria-label',`${rot}: nombre nuevo`);i.dataset.k=k;
   const no=el('span','bp-malo');no.setAttribute('role','alert');const vuelve=()=>{s.value=v;no.remove();i.replaceWith(s)};i.addEventListener('change',()=>{const n=i.value.trim(),sensor=e==='termostato'&&n.toLowerCase()===MIDE;if(sensor&&mide){f('='+MIDE);return}
    const m=sensor?'«temperatura» es la medida del sensor, no el nombre de un dato. Para guardarla, usa el bloque «Leer la temperatura».':n?BPE.malNombre(n)||(F.some(q=>q.n===n)?`«${n}» ya es una función.`:''):'';if(!n)vuelve();else if(m){no.textContent=m;i.setAttribute('aria-invalid','true');i.after(no)}else f(n)});i.addEventListener('keydown',ev=>{if(ev.key==='Escape'){vuelve();s.focus()}});s.replaceWith(i);i.focus()});return s};
 const fijo=t=>{const x=el('code','bp-exp',t);x.title='Esta parte se cambia escribiendo código';return x},ex=x=>fijo(BP.expr(x,'bloques',{}));
 function condicion(s,c,q,pone,si,cu){const k=K(c,q)+':c',y=BPE.listas([{k:'while',c:s.c,b:[]}])[0][1];if(y[0]==='x')return [fijo(BP.condicion(s.c,si?'if':'while',{}))];
  const fr=(z,n)=>BP.condicion(n?{no:{f:z}}:{f:z},si?'if':'while',{}),dos=(x,z)=>[[x+0,fr(z,0)],[x+1,fr(z,1)]],ops=e==='semaforo'?dos('p','pulsado'):e==='robot'?[...dos('l','libre'),...dos('ld','derLibre'),...dos('li','izqLibre')]:[['t<','temperatura <'],['t>','temperatura >']];
  const ns=[...new Set([...BPE.variables(o.b,F),...cu,...BPE.VAR])];ns.forEach(v=>ops.push(['v<'+v,v+' <'],['v>'+v,v+' >']));const num=y[0]==='t'||y[0]==='v',w=y[0]==='v'?(typeof y[1]==='number'?BPE.VAR[y[1]]:y[1]):'';
  const x=[elige(ops,y[0]==='t'?'t'+y[1]:y[0]==='v'?'v'+y[2]+w:y[0]+y[1],'Condición',k,v=>{const n=num?s.c.b:v[0]==='t'?20:5;pone({...s,c:BPE.cond(v[0]==='t'?['t',v[1],n]:v[0]==='v'?['v',v.slice(2),v[1],n]:[v.slice(0,-1),+v.slice(-1)],e)},k)})];
  if(num)x.push(numero(s.c.b,0,y[0]==='v'?BPE.NUM:40,'Número con el que se compara',k+'n',n=>pone({...s,c:{...s.c,b:n}},k+'n')));return x}
 function cabeza(s,c,q,cu){const k=K(c,q),pone=(n,f)=>avisa(q,BPE.cambia(L(q),c,n),f),t=x=>el('span','',x),N=(v,a,z,rot,y,f)=>typeof v==='number'?numero(v,a,z,rot,k+y,n=>pone(f(n),k+y)):ex(v);
  if(s.k==='cmd'){if(s.f==='encender')return [t('encender luz'),elige([['verde','verde'],['ambar','ámbar'],['rojo','roja']],s.a[0],'Color de la luz',k+':l',v=>pone({...s,a:[v]},k+':l'))];
   if(s.f==='esperar')return [t('esperar'),N(s.a[0],1,60,'Segundos',':w',n=>({...s,a:[n]})),t('s')];
   return [t(BP.ORDENES[s.f][0])]}
  if(s.k==='fn'){const y=de(q);return [t('función'),y.length>1?elige(y.map(x=>[x,x]),s.n,'Función que se usa',k+':f',v=>pone({...s,n:v},k+':f')):t(s.n)]}
  if(s.k==='rep')return [t('repetir'),N(s.n,1,100,'Número de veces',':r',n=>({...s,n})),t(s.n===1?'vez':'veces'),...(BPE.usaCuenta(s)?[t(`(cuenta ${s.v} desde 0)`)]:[])];
  if(s.k==='while')return [t('repetir mientras'),...condicion(s,c,q,pone,false,cu)];if(s.k==='if')return [t('si'),...condicion(s,c,q,pone,true,cu)];
  if(s.k==='say')return [t('mostrar'),typeof s.e==='string'||s.e.f===MIDE?variable(s.e,'Dato',k+':v',v=>pone({...s,e:v},k+':v'),cu,e==='termostato'):ex(s.e)];
  const mas=BPE.suma(s),v=variable(s.v,'Dato',k+':v',v=>pone({...s,v,e:mas?{...s.e,a:v}:s.e},k+':v'));
  if(mas)return [t('sumar'),numero(s.e.b,1,99,'Cantidad que se suma',k+':n',n=>pone({...s,e:{...s.e,b:n}},k+':n')),t('a'),v];
  return [v,t('='),N(s.e,-BPE.NUM,BPE.NUM,'Valor',':n',n=>({...s,e:n}))]}
 const nombre=s=>s.k==='cmd'?BP.ORDENES[s.f][0].replace(' una casilla',''):s.k==='fn'?`función ${s.n}`:{rep:'repetir veces',while:'repetir mientras',if:'si',say:'mostrar',set:'dato'}[s.k];
 function bloque(s,c,q,cu){const x=el('div','bp-b '+clase(s)),h=el('div','bp-h bp-ed'),k=K(c,q),m=el('span','bp-ac'),n=nombre(s),ca=c.slice();if(q<0)ca[0]+=o.ini.length;h.dataset.id=(q<0?'':`f${q}.`)+ca.join('').replace(/b/g,'.');
  const mov=d=>()=>{const r=BPE.mueve(L(q),c,d);if(r)avisa(q,r[0],K(r[1],q)+(d<0?':sube':':baja'));else o.di(d<0?'Ya es el primero.':'Ya es el último.')};
  m.append(boton('↑',`Subir «${n}»`,mov(-1),k+':sube'),boton('↓',`Bajar «${n}»`,mov(1),k+':baja'),boton('✕',`Borrar «${n}»`,()=>avisa(q,BPE.borra(L(q),c),K(c.slice(0,-1),q)+':mas'),k+':borra'));
  const f=el('span','bp-fr');f.append(...cabeza(s,c,q,cu));h.append(f,m);x.append(h);const fija=()=>{aqui={q,c:[...c.slice(0,-1),c[c.length-1]+1]};senala()};h.addEventListener('click',fija);h.addEventListener('focusin',fija);h.dataset.c=k;
  if(s.b){const y=s.k==='rep'&&s.v?[...cu,s.v]:cu;x.append(lista(s.b,[...c,'b'],`dentro de «${n}»`,q,y));if(s.z){x.append(el('div','bp-h','si no'));x.append(lista(s.z,[...c,'z'],'en «si no»',q,cu))}}return x}
 function lista(l,r,donde,q,cu){const y=el('div',r.length?'bp-in':'bp-raiz');l.forEach((s,i)=>y.append(bloque(s,[...r,i],q,cu)));
  const k=K(r,q)+':mas',rot=r.length?'＋ Añadir aquí':'＋ Añadir bloque',a=boton(rot,`${rot}, ${donde}`,()=>{abierta=abierta===k?null:k;aqui={q,c:[...r,l.length]};pinta();foco(abierta?k+':0':k)},k,'btn bp-mas');a.setAttribute('aria-expanded',abierta===k);y.append(a);
  if(abierta===k){const c=[...r,l.length],p=paleta(e,de(q),(z,d)=>pone(q,c,z,d),{rot:`Bloques que puedes añadir ${donde}`,k,lleno:F.length>=BPE.FUNCIONES,sin:z=>'rms'.includes(z)&&!BPE.cabe({b:[]},c)});
   p.addEventListener('keydown',ev=>{if(ev.key==='Escape'){abierta=null;pinta();foco(k)}});y.append(p)}return y}
 /** Una función: su nombre, el botón para borrarla y sus bloques. */
 function funcion(x,q){const g=el('div','bp-b fun bp-fun'),h=el('div','bp-h bp-ed'),f=el('span','bp-fr'),i=el('input','bp-nom'),k=`f${q}`;i.setAttribute('type','text');i.value=x.n;i.maxLength=24;i.autocapitalize='off';i.spellcheck=false;i.dataset.k=k+':nom';i.setAttribute('aria-label','Nombre de la función');
  const cambiaN=(b,n)=>b.map(s=>({...s,...(s.k==='fn'&&s.n===x.n?{n}:{}),...(s.b?{b:cambiaN(s.b,n)}:{}),...(s.z?{z:cambiaN(s.z,n)}:{})})),fuera=b=>b.filter(s=>!(s.k==='fn'&&s.n===x.n)).map(s=>({...s,...(s.b?{b:fuera(s.b)}:{}),...(s.z?{z:fuera(s.z)}:{})}));
  i.addEventListener('change',()=>{const n=i.value.trim(),m=BPE.malNombre(n)||(F.some((y,j)=>j!==q&&y.n===n)||BPE.variables(o.b,F).includes(n)?`«${n}» ya está usado.`:'');if(m){o.di(m);i.value=x.n;return}o.cambia(cambiaN(o.b,n),F.map((y,j)=>({n:j===q?n:y.n,b:cambiaN(y.b,n)})),k+':nom')});
  const m=el('span','bp-ac');m.append(boton('✕',`Borrar la función «${x.n}» y quitarla de donde se usa`,()=>o.cambia(fuera(o.b),F.filter((y,j)=>j!==q).map(y=>({...y,b:fuera(y.b)})),':mas'),k+':borra'));f.append(el('span','','función'),i);h.append(f,m);g.append(h,lista(x.b,[],`en la función «${x.n}»`,q,[]));return g}
 /** Dice y señala dónde caerá lo que se elija en la paleta. */
 function sitio(){let a=aqui;try{if(!a||a.q>=F.length)throw 0;const l=a.c.slice(0,-1).reduce((x,y)=>x[y],L(a.q)),i=a.c[a.c.length-1];if(!l||i>l.length)throw 0;return {...a,l,i}}catch{return {q:-1,c:[o.b.length],l:o.b,i:o.b.length}}}
 function senala(){const a=sitio(),t=host.querySelector('.bp-aqui');host.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));const pre=a.c.slice(0,-1),en=a.q<0?'':` de la función ${F[a.q].n}`;
  if(a.i>0){const k=K([...pre,a.i-1],a.q);host.querySelector(`[data-c="${CSS.escape(k)}"]`)?.classList.add('sel');t.textContent=`Se añade detrás de «${nombre(a.l[a.i-1])}»${en}.`}else t.textContent=pre.length?`Se añade dentro de «${nombre(BPE.que(L(a.q),pre.slice(0,-1)))}»${en}.`:`Se añade al principio${en}.`}
 const foco=k=>{const a=aqui;host.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus();if(a&&a===o.aqui){aqui=a;senala()}};   // tras añadir, el sitio lo decide la pieza: dentro, si es una caja
 function pinta(){const x=el('div','bp-blo'),f=paleta(e,F.map(y=>y.n),(z,d)=>{const a=sitio();if(z==='n'&&a.q>=0&&!de(a.q).includes(d)){o.di('Una función solo puede usar las que están encima de ella.');return}pone(a.q,a.c,z,d)},{c:'bp-fija',rot:'Bloques predefinidos',k:'pal',grupos:true,lleno:F.length>=BPE.FUNCIONES});
  const t=el('p','bp-aqui');t.setAttribute('aria-live','polite');x.append(el('h4','','Bloques predefinidos'),f,t);
  o.ini.forEach((v,i)=>{const d=el('div','bp-b dat'),h=el('div','bp-h',v+' = 0');h.dataset.id=String(i);h.title='Se añade solo: el dato empieza en 0';d.append(h);x.append(d)});
  F.forEach((y,q)=>x.append(funcion(y,q)));if(F.length)x.append(el('h4','','Programa'));x.append(lista(o.b,[],'al final',-1,[]));host.replaceChildren(x);senala();if(o.pintado)o.pintado()}
 aqui=o.aqui||null; pinta();return {foco}}
return {crea,paleta,nombreLibre}})();
