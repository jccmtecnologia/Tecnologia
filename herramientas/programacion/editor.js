/* Editor con bloques: se maneja con botones, sin arrastrar, para que sirva igual con el dedo, el ratón y el teclado.
   Dibuja el programa y avisa de cada cambio; las reglas están en editable.js. */
const BP_EDITOR=(()=>{
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const CL={cmd:'ord',set:'dat',say:'dat',rep:'ctl',while:'ctl',if:'dec'},clase=s=>CL[s.k];
/** crea(caja, {e, b, fijas, cambia(b, foco)}) dibuja el editor en la caja. */
function crea(host,o){let abierta=null;
 const {e}=o,K=c=>c.join('.');
 const avisa=(b,f)=>{abierta=null;o.cambia(b,f)};
 const boton=(t,rot,f,k,c='bp-mini')=>{const x=el('button',c,t);x.type='button';if(rot){x.setAttribute('aria-label',rot);x.title=rot}x.dataset.k=k;x.addEventListener('click',f);return x};
 const elige=(ops,v,rot,k,f)=>{const s=el('select');s.setAttribute('aria-label',rot);s.dataset.k=k;ops.forEach(([a,t])=>{const p=el('option','',t);p.value=a;s.append(p)});s.value=v;s.addEventListener('change',()=>f(s.value));return s};
 const numero=(v,a,z,rot,k,f)=>{const i=el('input');i.type='number';i.inputMode='numeric';i.min=a;i.max=z;i.step=1;i.value=v;i.setAttribute('aria-label',rot);i.dataset.k=k;i.addEventListener('change',()=>{const n=Math.round(Number(i.value));if(i.value.trim()===''||!Number.isFinite(n)){i.value=v;return}f(Math.max(a,Math.min(z,n)))});return i};
 const vars=BPE.VAR.map(v=>[v,v]);
 function condicion(s,c,pone,si){const q=s.c.no||s.c,k=K(c)+':c',ops=e==='semaforo'?[['p0',si?'el botón está pulsado':'el botón esté pulsado'],['p1',si?'el botón no está pulsado':'el botón no esté pulsado']]:
   e==='robot'?[['l0',si?'hay sitio delante':'haya sitio delante'],['l1',si?'no hay sitio delante':'no haya sitio delante']]:[['t<','temperatura <'],['t>','temperatura >']];
  BPE.VAR.forEach((v,i)=>ops.push(['v'+i+'<',v+' <'],['v'+i+'>',v+' >']));
  const act=q.f?(q.f==='pulsado'?'p':'l')+(s.c.no?1:0):typeof q.a==='string'?'v'+BPE.VAR.indexOf(q.a)+q.o:'t'+q.o,x=[elige(ops,act,'Condición',k,v=>{const n=q.o?q.b:v[0]==='t'?20:5;
   pone({...s,c:BPE.cond(v[0]==='p'||v[0]==='l'?[v[0],+v[1]]:v[0]==='t'?['t',v[1],n]:['v',+v[1],v[2],n],e)},k)})];
  if(q.o)x.push(numero(q.b,0,typeof q.a==='string'?99:40,'Número con el que se compara',k+'n',n=>pone({...s,c:{...q,b:n}},k+'n')));return x}
 function cabeza(s,c){const k=K(c),pone=(n,f)=>avisa(BPE.cambia(o.b,c,n),f),t=x=>el('span','',x);
  if(s.k==='cmd'){if(s.f==='encender')return [t('encender luz'),elige([['verde','verde'],['ambar','ámbar'],['rojo','roja']],s.a[0],'Color de la luz',k+':l',v=>pone({...s,a:[v]},k+':l'))];
   if(s.f==='esperar')return [t('esperar'),numero(s.a[0],1,20,'Segundos',k+':w',n=>pone({...s,a:[n]},k+':w')),t('s')];
   return [t({avanzar:'avanzar una casilla',girar:'girar a la derecha',calentar:'encender el calefactor',enfriar:'apagar el calefactor'}[s.f])]}
  if(s.k==='rep')return [t('repetir'),numero(s.n,1,30,'Número de veces',k+':r',n=>pone({...s,n},k+':r')),t(s.n===1?'vez':'veces')];
  if(s.k==='while')return [t('repetir mientras'),...condicion(s,c,pone,false)];if(s.k==='if')return [t('si'),...condicion(s,c,pone,true)];
  if(s.k==='say')return [t('mostrar'),elige(vars,s.e,'Dato',k+':v',v=>pone({...s,e:v},k+':v'))];
  const v=elige(vars,s.v,'Dato',k+':v',v=>pone({...s,v,e:s.e.o?{...s.e,a:v}:s.e},k+':v'));
  if(typeof s.e==='number')return [v,t('='),numero(s.e,0,99,'Valor',k+':n',n=>pone({...s,e:n},k+':n'))];
  if(s.e.f)return [v,t('= temperatura')];return [t('sumar'),numero(s.e.b,1,9,'Cantidad que se suma',k+':n',n=>pone({...s,e:{...s.e,b:n}},k+':n')),t('a'),v]}
 const nombre=s=>s.k==='cmd'?{encender:'encender luz',esperar:'esperar',avanzar:'avanzar',girar:'girar',calentar:'encender el calefactor',enfriar:'apagar el calefactor'}[s.f]:{rep:'repetir veces',while:'repetir mientras',if:'si',say:'mostrar',set:'dato'}[s.k];
 function bloque(s,c){const x=el('div','bp-b '+clase(s)),h=el('div','bp-h bp-ed'),k=K(c),m=el('span','bp-ac'),n=nombre(s),ca=c.slice();ca[0]+=o.fijas;h.dataset.id=ca.join('').replace(/b/g,'.');
  const mov=d=>()=>{const r=BPE.mueve(o.b,c,d);if(r)avisa(r[0],K(r[1])+(d<0?':sube':':baja'));else o.di(d<0?'Ya es el primero.':'Ya es el último.')};
  m.append(boton('↑',`Subir «${n}»`,mov(-1),k+':sube'),boton('↓',`Bajar «${n}»`,mov(1),k+':baja'),boton('✕',`Borrar «${n}»`,()=>avisa(BPE.borra(o.b,c),K(c.slice(0,-1))+':mas'),k+':borra'));
  const f=el('span','bp-fr');f.append(...cabeza(s,c));h.append(f,m);x.append(h);
  if(s.b){x.append(lista(s.b,[...c,'b'],`dentro de «${n}»`));if(s.z){x.append(el('div','bp-h','si no'));x.append(lista(s.z,[...c,'z'],'en «si no»'))}}return x}
 function lista(l,r,donde){const y=el('div',r.length?'bp-in':'bp-raiz');l.forEach((s,i)=>y.append(bloque(s,[...r,i])));
  const k=K(r)+':mas',rot=r.length?'＋ Añadir aquí':'＋ Añadir bloque',a=boton(rot,`${rot}, ${donde}`,()=>{abierta=abierta===k?null:k;pinta();foco(abierta?k+':0':k)},k,'btn bp-mas');a.setAttribute('aria-expanded',abierta===k);y.append(a);
  if(abierta===k){const p=el('div','bp-pal');p.setAttribute('role','group');p.setAttribute('aria-label',`Bloques que puedes añadir ${donde}`);let j=0;
   BPE.piezas(e).forEach(([q,t])=>{const s=BPE.nueva(q,e),c=[...r,l.length];if(!BPE.cabe(s,c))return;p.append(boton(t,'',()=>{const n=BPE.mete(o.b,c,s);if(!n){o.di(`No caben más de ${BPE.BLOQUES} bloques.`);return}avisa(n,K(c)+':sube')},k+':'+j++,'bp-pz '+clase(s)))});
   p.addEventListener('keydown',ev=>{if(ev.key==='Escape'){abierta=null;pinta();foco(k)}});y.append(p)}return y}
 const foco=k=>host.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus();
 function pinta(){const x=el('div','bp-blo');BPE.VAR.filter(v=>JSON.stringify(o.b).includes(`"${v}"`)).forEach((v,i)=>{const d=el('div','bp-b dat'),h=el('div','bp-h',v+' = 0');h.dataset.id=String(i);h.title='Se añade solo: todos los datos empiezan en 0';d.append(h);x.append(d)});
  x.append(lista(o.b,[],'al final'));host.replaceChildren(x);if(o.pintado)o.pintado()}
 pinta();return {foco}}
return {crea}})();
