/* ===== Motor secuencial: biestables, cronogramas, contadores, registros, máquinas de estados y simulación de circuitos ===== */
const SQ=(function(){
const X='x';
/* biestables: función característica Q(t+1) = f(Q, entradas); X = estado prohibido o indeterminado */
const FF={
 RS:{n:'RS',ins:['S','R'],f:(q,i)=>i.S&&i.R?X:i.S?1:i.R?0:q},
 D:{n:'D',ins:['D'],f:(q,i)=>i.D?1:0},
 JK:{n:'JK',ins:['J','K'],f:(q,i)=>i.J&&i.K?(q===X?X:1-q):i.J?1:i.K?0:q},
 T:{n:'T',ins:['T'],f:(q,i)=>i.T?(q===X?X:1-q):q}};
/* tabla característica: [[entradas], texto de Q(t+1), descripción] */
const CHAR={
 RS:[[[0,0],'Q','mantiene'],[[0,1],'0','reset (puesta a 0)'],[[1,0],'1','set (puesta a 1)'],[[1,1],'—','prohibido']],
 D:[[[0],'0','copia D'],[[1],'1','copia D']],
 JK:[[[0,0],'Q','mantiene'],[[0,1],'0','reset'],[[1,0],'1','set'],[[1,1],'Q̅','cambia (bascula)']],
 T:[[[0],'Q','mantiene'],[[1],'Q̅','cambia (bascula)']]};
/* tabla de excitación: entradas necesarias para pasar de Q a Q(t+1) (x = indiferente) */
const EXC={RS:{'00':[0,X],'01':[1,0],'10':[0,1],'11':[X,0]},D:{'00':[0],'01':[1],'10':[0],'11':[1]},
 JK:{'00':[0,X],'01':[1,X],'10':[X,1],'11':[X,0]},T:{'00':[0],'01':[1],'10':[1],'11':[0]}};
/* reloj en cuartos de periodo: 0 en los dos primeros cuartos y 1 en los dos últimos;
   flanco de subida en t = 4k + 2 y de bajada en t = 4k (k ≥ 1) */
const clk=t=>t%4>=2?1:0;
const isEdge=(mode,t)=>mode==='subida'?t%4===2:mode==='bajada'?t%4===0&&t>0:false;
const edges=(mode,n)=>{const e=[];for(let t=0;t<n;t++)if(isEdge(mode,t))e.push(t);return e};
/* simulación por cuartos de periodo. mode: 'async' (sin reloj), 'nivel' (síncrono por nivel alto), 'subida' o 'bajada' (por flanco).
   sig: {S:[…],R:[…],…, PR:[…], CLR:[…]} con un valor por cuarto; PR y CLR son asíncronos y activos a nivel bajo.
   En un flanco se toma el valor de las entradas justo antes (tiempo de preparación). */
function sim(type,mode,sig,n,q0=0){const F=FF[type],at=k=>{const o={};F.ins.forEach(x=>o[x]=sig[x]&&sig[x][k]?1:0);return o};let q=q0;const Q=[];
 for(let t=0;t<n;t++){
  if(mode==='async')q=F.f(q,at(t));else if(mode==='nivel'){if(clk(t))q=F.f(q,at(t))}else if(isEdge(mode,t))q=F.f(q,at(t-1));
  const pr=sig.PR?sig.PR[t]:1,cl=sig.CLR?sig.CLR[t]:1;if(!pr&&!cl)q=X;else if(!cl)q=0;else if(!pr)q=1;
  Q.push(q)}
 return Q}
/* valor de Q tras cada flanco activo (lo que se pide en los cronogramas de examen) */
const afterEdges=(type,mode,sig,n,q0=0)=>{const Q=sim(type,mode,sig,n,q0);return edges(mode,n).map(t=>Q[t])};
/* señales aleatorias para un cronograma de N periodos: cambian a mitad de camino entre flancos activos */
function randSig(type,mode,N,o={}){const n=o.n||4*N,F=FF[type],ch=mode==='bajada'?2:0,sig={};
 F.ins.forEach(x=>{let v=Math.random()<.5?1:0;sig[x]=[];for(let t=0;t<n;t++){if(t%4===ch&&t>0&&Math.random()<(o.p||.45))v=1-v;sig[x].push(v)}});
 if(type==='RS'&&!o.allow11)for(let t=0;t<n;t++)if(sig.S[t]&&sig.R[t]){const k=Math.random()<.5?'S':'R';const t0=t-(t-ch+4)%4;for(let u=Math.max(0,t0);u<Math.min(n,t0+4);u++)sig[k][u]=0}
 return sig}
/* ---------- contadores ---------- */
/* secuencia de estados: bits, módulo M (≤ 2^bits), sentido; empieza en 0 */
function counter(o){const M=Math.min(o.mod||1<<o.bits,1<<o.bits),steps=o.steps||M+1,s=[o.start||0];
 for(let k=1;k<steps;k++){const p=s[k-1];s.push(o.dir==='down'?(p-1+M)%M:(p+1)%M)}return {M,s}}
/* puerta de puesta a cero de un contador asíncrono de módulo M: bits a 1 en M */
const resetBits=(M,bits)=>[...Array(bits).keys()].filter(i=>M>>i&1);
/* biestables necesarios para M estados */
const nFF=M=>Math.max(1,Math.ceil(Math.log2(M)));
/* diseño de un contador síncrono con biestables JK o T o D: para cada biestable, tabla de excitación y su expresión mínima */
function syncDesign(M,bits,dir,type){const vs=[...Array(bits).keys()].map(i=>'Q'+(bits-1-i)),N=1<<bits,nx=c=>dir==='down'?(c-1+M)%M:(c+1)%M,F=[];
 for(let b=bits-1;b>=0;b--){FF[type].ins.forEach((inp,ii)=>{const tt=[];
  for(let c=0;c<N;c++){if(c>=M){tt.push(X);continue}const q=c>>b&1,q2=nx(c)>>b&1,e=EXC[type][''+q+q2][ii];tt.push(e)}
  const s=LG.split(tt),cs=LG.minimize(s.ones,s.dcs,bits);F.push({n:inp+b,ff:b,tt,cs,txt:LG.sopText(cs,vs),html:LG.sopText(cs,vs,true)})})}
 return {vs,F}}
/* ---------- registros de desplazamiento ---------- */
/* n bits Q0…Q(n-1); dir 'der': el dato entra por Q0 y avanza hacia Q(n-1); 'izq': entra por Q(n-1).
   modo 'serie' (entrada E), 'anillo' (realimenta la salida) o 'johnson' (realimenta la salida negada) */
function shift(o){const n=o.n||4,st=[(o.init||Array(n).fill(0)).slice()],out=[];
 for(let k=0;k<(o.steps||o.din.length);k++){const s=st[k],last=o.dir==='izq'?s[0]:s[n-1];
  const e=o.modo==='anillo'?last:o.modo==='johnson'?1-last:(o.din[k]?1:0);out.push(last);
  st.push(o.dir==='izq'?[...s.slice(1),e]:[e,...s.slice(0,n-1)])}
 return {st,out}}
/* ---------- máquinas de estados (Moore) ---------- */
const MAQ={
 detector:{n:'Detector de la secuencia 1-0-1',ins:['X'],outs:['Z'],d:'La salida Z vale 1 cuando por la entrada X han llegado, en tres pulsos de reloj seguidos, 1, 0 y 1 (con solapamiento: 1-0-1-0-1 da dos detecciones).',
  S:[{n:'S0',t:'esperando',o:[0]},{n:'S1',t:'ha llegado 1',o:[0]},{n:'S2',t:'ha llegado 1-0',o:[0]},{n:'S3',t:'1-0-1 detectado',o:[1]}],nx:[[0,1],[2,1],[0,3],[2,1]]},
 semaforo:{n:'Semáforo con pulsador',ins:['P'],outs:['V','A','R'],d:'El semáforo está en verde hasta que un peatón pulsa P; entonces pasa a ámbar, después a rojo y vuelve a verde (un pulso de reloj en cada color).',
  S:[{n:'Verde',t:'V',o:[1,0,0]},{n:'Ámbar',t:'A',o:[0,1,0]},{n:'Rojo',t:'R',o:[0,0,1]}],nx:[[0,1],[2,2],[0,0]]},
 updown:{n:'Contador ascendente/descendente de 2 bits',ins:['U'],outs:['Q1','Q0'],d:'Con U = 1 cuenta hacia arriba (0, 1, 2, 3, 0…) y con U = 0, hacia abajo. La salida es el propio estado.',
  S:[{n:'0',t:'00',o:[0,0]},{n:'1',t:'01',o:[0,1]},{n:'2',t:'10',o:[1,0]},{n:'3',t:'11',o:[1,1]}],nx:[[3,1],[0,2],[1,3],[2,0]]},
 paridad:{n:'Detector de paridad',ins:['X'],outs:['P'],d:'P vale 1 si por X ha llegado, hasta ahora, un número impar de unos.',
  S:[{n:'Par',t:'P = 0',o:[0]},{n:'Impar',t:'P = 1',o:[1]}],nx:[[0,1],[1,0]]}};
const mStep=(m,s,inp)=>m.nx[s][inp.reduce((a,v)=>a*2+(v?1:0),0)];
function mRun(m,seq,s0=0){const st=[s0];seq.forEach(inp=>st.push(mStep(m,st[st.length-1],inp)));return st}
/* diseño con biestables D: codificación binaria por orden, ecuaciones de las D y de las salidas (códigos libres como indiferencias) */
function mDesign(m){const ns=m.S.length,nb=nFF(ns),ni=m.ins.length,qs=[...Array(nb).keys()].map(i=>'Q'+(nb-1-i)),vs=[...qs,...m.ins],N=1<<(nb+ni),D=[];
 for(let b=nb-1;b>=0;b--){const tt=[];for(let r=0;r<N;r++){const c=r>>ni,inp=r&((1<<ni)-1);tt.push(c>=ns?X:m.nx[c][inp]>>b&1)}
  const s=LG.split(tt),cs=LG.minimize(s.ones,s.dcs,nb+ni);D.push({n:'D'+b,tt,cs,txt:LG.sopText(cs,vs),html:LG.sopText(cs,vs,true)})}
 const O=m.outs.map((o,j)=>{const tt=[];for(let c=0;c<1<<nb;c++)tt.push(c>=ns?X:m.S[c].o[j]);const s=LG.split(tt),cs=LG.minimize(s.ones,s.dcs,nb);return {n:o,tt,cs,txt:LG.sopText(cs,qs),html:LG.sopText(cs,qs,true)}});
 return {nb,qs,vs,D,O}}
/* ---------- simulación de circuitos secuenciales (editor) ----------
   comps: [{id,type,n}] con type puerta lógica o biestable 'D', 'JK', 'T' (activos por flanco de subida);
   wires: [{s,t}]; fuentes 'i:A', 'i:CLK', 'g:id' (puerta), 'g:id:q', 'g:id:nq'; destinos 'g:id:k' (entrada k de una puerta),
   'g:id:d|j|k|t|c' (biestable; c = reloj) y 'o:NOMBRE'. state: {id: Q}. */
const PINS={D:['d','c'],JK:['j','k','c'],T:['t','c']};
const isFF=t=>!!PINS[t];
function settle(comps,wires,env,state){const memo={},open=new Set(),byT={};wires.forEach(w=>byT[w.t]=w.s);let loop=false,loose=false;
 function src(s){if(s.startsWith('i:'))return env[s.slice(2)]?1:0;const p=s.split(':');
  if(p.length===3){const v=state[p[1]]?1:0;return p[2]==='nq'?1-v:v}
  if(s in memo)return memo[s];if(open.has(s)){loop=true;return 0}open.add(s);
  const g=comps.find(c=>'g:'+c.id===s);if(!g){open.delete(s);return 0}const a=[];
  for(let i=0;i<g.n;i++){const w=byT[`g:${g.id}:${i}`];if(w==null){loose=true;a.push(0)}else a.push(src(w))}
  open.delete(s);return memo[s]=LG.gate(g.type,a)}
 const pin=t=>{const w=byT[t];return w==null?null:src(w)};
 comps.forEach(g=>{if(!isFF(g.type))src('g:'+g.id)});
 return {src,pin,memo,loop,loose}}
/* un pulso de reloj completo (subida y bajada) con propagación en cascada (contadores asíncronos) */
function pulse(comps,wires,env,state){const ffs=comps.filter(c=>isFF(c.type)),st=Object.assign({},state);let it=0;
 const clkOf=(S,g)=>{const v=S.pin(`g:${g.id}:c`);return v==null?0:v};
 for(const c of [1,0]){let prev=settle(comps,wires,Object.assign({},env,{CLK:1-c}),st),pv={};ffs.forEach(g=>pv[g.id]=clkOf(prev,g));
  for(;;){const S=settle(comps,wires,Object.assign({},env,{CLK:c}),st),fire=ffs.filter(g=>pv[g.id]===0&&clkOf(S,g)===1);ffs.forEach(g=>pv[g.id]=clkOf(S,g));
   if(!fire.length||++it>40)break;
   /* las entradas de datos se leen con los valores de antes del flanco */
   const nxt={};fire.forEach(g=>{const P=k=>{const v=prev.pin(`g:${g.id}:${k}`);return v==null?0:v},q=st[g.id]?1:0;
    nxt[g.id]=g.type==='D'?P('d'):g.type==='T'?(P('t')?1-q:q):(P('j')&&P('k')?1-q:P('j')?1:P('k')?0:q)});
   Object.assign(st,nxt);prev=settle(comps,wires,Object.assign({},env,{CLK:c}),st)}}
 return st}
/* salidas tras cada pulso para una secuencia de entradas (cada elemento: {A:…, B:…}); empieza con todos los biestables a 0 */
function run(comps,wires,outs,seq){let st={};comps.forEach(c=>{if(isFF(c.type))st[c.id]=0});const res=[];let loop=false;
 seq.forEach(env=>{st=pulse(comps,wires,env,st);const S=settle(comps,wires,Object.assign({},env,{CLK:0}),st);loop=loop||S.loop;res.push(outs.map(o=>{const v=S.pin('o:'+o);return v==null?null:v}))});
 return {res,loop}}
/* retos del editor: f(seq) → salidas esperadas tras cada pulso */
const RETOS=[
 {t:'Montaje libre',ins:['A','B'],outs:['Q0','Q1','Q2'],d:'Monta el circuito que quieras, da pulsos de reloj y mira el cronograma.'},
 {t:'Divisor de frecuencia entre 2',ins:[],outs:['Q'],ff:1,d:'Con un solo biestable D, la salida Q debe cambiar en cada pulso de reloj (su frecuencia es la mitad).',f:s=>s.map((_,k)=>(k+1)%2)},
 {t:'Biestable T hecho con un D',ins:['T'],outs:['Q'],ff:1,only:['D','XOR'],d:'Con un biestable D y una puerta XOR, Q debe cambiar en cada pulso si T = 1 y mantenerse si T = 0.',f:s=>{let q=0;return s.map(e=>q=e.T?1-q:q)}},
 {t:'Biestable D hecho con un JK',ins:['D'],outs:['Q'],ff:1,only:['JK','NOT'],d:'Con un JK y un inversor, Q debe copiar D en cada pulso de reloj.',f:s=>s.map(e=>e.D?1:0)},
 {t:'Contador asíncrono de 2 bits',ins:[],outs:['Q1','Q0'],ff:2,async:1,d:'Cuenta 0, 1, 2, 3, 0… Solo el primer biestable recibe CLK; el reloj del segundo sale del primero (biestables por flanco de subida: usa Q̅).',f:s=>s.map((_,k)=>{const c=(k+1)%4;return [c>>1,c&1]})},
 {t:'Contador síncrono de 2 bits',ins:[],outs:['Q1','Q0'],ff:2,sync:1,d:'La misma cuenta 0, 1, 2, 3, 0…, pero con los dos biestables conectados a CLK.',f:s=>s.map((_,k)=>{const c=(k+1)%4;return [c>>1,c&1]})},
 {t:'Contador descendente de 2 bits',ins:[],outs:['Q1','Q0'],ff:2,d:'Cuenta hacia abajo: 0, 3, 2, 1, 0…',f:s=>s.map((_,k)=>{const c=(4-(k+1)%4)%4;return [c>>1,c&1]})},
 {t:'Registro de desplazamiento de 3 bits',ins:['E'],outs:['Q0','Q1','Q2'],ff:3,only:['D'],d:'En cada pulso, el dato de E entra en Q0, Q0 pasa a Q1 y Q1 pasa a Q2.',f:s=>{let q=[0,0,0];return s.map(e=>q=[e.E?1:0,q[0],q[1]])}},
 {t:'Contador Johnson de 2 bits',ins:[],outs:['Q1','Q0'],ff:2,only:['D'],d:'Dos biestables D en registro, con la salida negada realimentada a la entrada: 00, 01, 11, 10, 00…',f:s=>{let q=[0,0];return s.map(()=>q=[q[1],1-q[0]])}},
 {t:'Contador de módulo 3',ins:[],outs:['Q1','Q0'],ff:2,sync:1,d:'Síncrono, con biestables D: 0, 1, 2, 0, 1, 2…',f:s=>s.map((_,k)=>{const c=(k+1)%3;return [c>>1,c&1]})},
 {t:'Dos unos seguidos',ins:['A'],outs:['F'],ff:2,d:'F = 1 cuando A ha valido 1 en los dos últimos pulsos de reloj (registro de dos bits y una AND).',f:s=>{let p=0;return s.map(e=>{const a=e.A?1:0,r=a&&p?1:0;p=a;return r})}},
 {t:'Biestable con habilitación',ins:['E','D'],outs:['Q'],ff:1,only:['D','AND','OR','NOT','NAND','NOR'],d:'Q copia D en cada pulso solo si E = 1; con E = 0 se mantiene (un D y un multiplexor de 2 a 1 hecho con puertas).',f:s=>{let q=0;return s.map(e=>q=e.E?(e.D?1:0):q)}}];
/* secuencias de prueba de un reto: varias secuencias aleatorias de 12 pulsos */
function tests(R,k=4){const out=[];for(let j=0;j<k;j++){const seq=[];for(let i=0;i<12;i++){const e={};R.ins.forEach(x=>e[x]=Math.random()<.5?1:0);seq.push(e)}out.push(seq)}return out}
const norm=v=>Array.isArray(v)?v:[v];
function check(R,comps,wires,seqs){const fails=[];for(const seq of seqs){const exp=R.f(seq).map(norm),r=run(comps,wires,R.outs,seq);if(r.loop)return {ok:false,loop:true};
  for(let k=0;k<seq.length;k++)if(r.res[k].some((v,j)=>v!==exp[k][j])){fails.push({seq,k,got:r.res[k],exp:exp[k]});break}if(fails.length)break}
 return {ok:!fails.length,fails}}
return {X,FF,CHAR,EXC,clk,isEdge,edges,sim,afterEdges,randSig,counter,resetBits,nFF,syncDesign,shift,MAQ,mStep,mRun,mDesign,PINS,isFF,settle,pulse,run,RETOS,tests,check,norm};
})();
