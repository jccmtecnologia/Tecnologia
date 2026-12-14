/* ===== Motor de sistemas informáticos emergentes: aprendizaje automático, ciberseguridad, big data y bases de datos distribuidas ===== */
const EM=(function(){
/* números aleatorios con semilla (mulberry32), para que los datos se repitan */
function rng(seed){let a=seed>>>0;return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const gauss=r=>{let u=0,v=0;while(!u)u=r();while(!v)v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const nf=(x,d=2)=>{if(!isFinite(x))return '∞';const v=Math.round(x*10**d)/10**d;return v.toLocaleString('es-ES',{maximumFractionDigits:d})};
/* ---------- aprendizaje automático ---------- */
/* conjuntos de ejemplo: puntos {x, y, c} en [0, 10] × [0, 10]; c = 0 o 1 */
const SETS={
 frutas:{n:'Naranjas y limones',ax:['Diámetro (cm)','Color (0 verde · 10 naranja)'],cls:['Limón','Naranja'],d:'Dos clases bien separadas: los limones son más pequeños y verdes.'},
 solape:{n:'Clases que se solapan',ax:['Diámetro (cm)','Color'],cls:['Limón','Naranja'],d:'Algunas frutas se parecen: ningún modelo acierta siempre.'},
 sesgo:{n:'Datos desequilibrados (sesgo)',ax:['Diámetro (cm)','Color'],cls:['Limón','Naranja'],d:'Hay muy pocos limones en los datos: el modelo tiende a decir «naranja».'},
 circulo:{n:'Frontera circular',ax:['Variable 1','Variable 2'],cls:['Fuera','Dentro'],d:'La clase depende de la distancia al centro: una recta no puede separarla.'}};
function dataset(kind,seed=1){const r=rng(seed*7919+kind.length),P=[];
 const blob=(n,mx,my,sx,sy,c)=>{for(let i=0;i<n;i++)P.push({x:clamp(mx+sx*gauss(r),.2,9.8),y:clamp(my+sy*gauss(r),.2,9.8),c})};
 if(kind==='frutas'){blob(20,3.4,2.8,.9,1.1,0);blob(20,6.8,7.2,.9,1.1,1)}
 else if(kind==='solape'){blob(20,4.3,4,1.3,1.5,0);blob(20,5.9,6,1.3,1.5,1)}
 else if(kind==='sesgo'){blob(5,3.6,3,.9,1.1,0);blob(32,6.2,6.6,1.4,1.5,1)}
 else{for(let i=0;i<48;i++){const x=.4+9.2*r(),y=.4+9.2*r();P.push({x,y,c:Math.hypot(x-5,y-5)<2.9?1:0})}}
 return P}
/* reparto en entrenamiento y prueba: uno de cada cuatro puntos, a prueba */
const split=P=>({train:P.filter((_,i)=>i%4!==3),test:P.filter((_,i)=>i%4===3)});
function knn(train,p,k){const d=train.map(q=>({c:q.c,d:Math.hypot(q.x-p.x,q.y-p.y)})).sort((a,b)=>a.d-b.d).slice(0,Math.min(k,train.length));
 const v=[0,0];d.forEach(x=>v[x.c]++);return v[1]>v[0]?1:v[0]>v[1]?0:d[0].c}
/* perceptrón con las variables escaladas a [0, 1]; devuelve {w0, w1, b, hist: aciertos por época} */
function perceptron(train,epochs=20,lr=.2){let w0=0,w1=0,b=0;const hist=[];
 for(let e=0;e<epochs;e++){for(const p of train){const y=w0*p.x/10+w1*p.y/10+b>=0?1:0,err=p.c-y;w0+=lr*err*p.x/10;w1+=lr*err*p.y/10;b+=lr*err}
  hist.push(acc(q=>w0*q.x/10+w1*q.y/10+b>=0?1:0,train))}
 return {w0,w1,b,hist,f:q=>w0*q.x/10+w1*q.y/10+b>=0?1:0}}
function acc(f,set){if(!set.length)return 0;return set.filter(p=>f(p)===p.c).length/set.length}
function confusion(f,set){const m=[[0,0],[0,0]];set.forEach(p=>m[p.c][f(p)]++);return m}
/* ---------- contraseñas ---------- */
const COMMON=['123456','123456789','12345678','password','qwerty','12345','111111','123123','abc123','password1','1234567','000000','iloveyou','admin','contraseña','qwerty123','1q2w3e4r','666666','654321','987654321','princesa','tequiero','barcelona','realmadrid','superman','dragon','football','monkey','letmein','welcome'];
function pwAnalyze(pw){const s=String(pw||''),L=[...s].length,pools=[];
 if(/[a-zñ]/.test(s))pools.push(['minúsculas',26]);if(/[A-ZÑ]/.test(s))pools.push(['mayúsculas',26]);if(/[0-9]/.test(s))pools.push(['cifras',10]);
 if(/[^a-zñA-ZÑ0-9]/.test(s))pools.push(['símbolos',32]);
 const N=pools.reduce((a,p)=>a+p[1],0),bits=N?L*Math.log2(N):0,warn=[];
 if(COMMON.includes(s.toLowerCase()))warn.push('Está en las listas de contraseñas más usadas: se adivina al instante con un ataque de diccionario.');
 if(/(.)\1\1/.test(s))warn.push('Tiene un carácter repetido tres o más veces seguidas.');
 if(/(0123|1234|2345|3456|4567|5678|6789|abcd|bcde|qwer|asdf)/i.test(s))warn.push('Contiene una secuencia de teclado o de números.');
 if(/(19|20)\d\d/.test(s))warn.push('Contiene lo que parece un año: las fechas personales son fáciles de adivinar.');
 if(L&&L<12)warn.push('Es corta: se recomiendan al menos 12 caracteres.');
 return {L,N,pools,bits,comb:N?Math.pow(N,L):0,warn,common:COMMON.includes(s.toLowerCase())}}
/* tiempo para probar todas las combinaciones a v intentos por segundo */
const bruteTime=(comb,v)=>comb/v;
function human(sec){if(!isFinite(sec))return 'más que la edad del universo';const y=sec/31557600;
 if(sec<1)return 'menos de un segundo';if(sec<60)return nf(sec,0)+' s';if(sec<3600)return nf(sec/60,0)+' min';if(sec<86400)return nf(sec/3600,1)+' h';if(sec<31557600)return nf(sec/86400,0)+' días';
 if(y<1e3)return nf(y,0)+' años';if(y<1e6)return nf(y/1e3,0)+' mil años';if(y<1e9)return nf(y/1e6,0)+' millones de años';if(y<1.38e10)return nf(y/1e9,1)+' mil millones de años';return 'más que la edad del universo'}
/* ---------- cifrado César con el alfabeto español (27 letras) ---------- */
const AB='ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
const norm=s=>String(s).toUpperCase().replace(/[ÁÀÄ]/g,'A').replace(/[ÉÈË]/g,'E').replace(/[ÍÌÏ]/g,'I').replace(/[ÓÒÖ]/g,'O').replace(/[ÚÙÜ]/g,'U');
function caesar(s,k){k=((k%27)+27)%27;return [...norm(s)].map(ch=>{const i=AB.indexOf(ch);return i<0?ch:AB[(i+k)%27]}).join('')}
/* frecuencias orientativas de las letras en español (%) */
const FREQ={A:12.5,B:1.4,C:4.7,D:5.9,E:13.7,F:.7,G:1,H:.7,I:6.3,J:.4,K:.01,L:5,M:3.2,N:6.7,Ñ:.3,O:8.7,P:2.5,Q:.9,R:6.9,S:8,T:4.6,U:3.9,V:.9,W:.02,X:.2,Y:.9,Z:.5};
function letterFreq(s){const c={};let n=0;[...norm(s)].forEach(ch=>{if(AB.includes(ch)){c[ch]=(c[ch]||0)+1;n++}});return {c,n,p:Object.fromEntries([...AB].map(l=>[l,n?(c[l]||0)/n*100:0]))}}
/* ataque por análisis de frecuencias: la clave que da un texto más parecido al español */
function crack(s){const res=[];for(let k=0;k<27;k++){const t=caesar(s,-k),f=letterFreq(t);let chi=0;[...AB].forEach(l=>{const e=FREQ[l]||.01;chi+=(f.p[l]-e)**2/e});res.push({k,t,chi})}
 res.sort((a,b)=>a.chi-b.chi);return res}
/* ---------- RSA de juguete ---------- */
const gcd=(a,b)=>{while(b){[a,b]=[b,a%b]}return a};
function modinv(a,m){let [r0,r1,s0,s1]=[m,a%m,0,1];while(r1){const q=Math.floor(r0/r1);[r0,r1]=[r1,r0-q*r1];[s0,s1]=[s1,s0-q*s1]}return r0===1?((s0%m)+m)%m:null}
function modpow(b,e,m){let r=1n,B=BigInt(b)%BigInt(m),E=BigInt(e),M=BigInt(m);while(E>0n){if(E&1n)r=r*B%M;B=B*B%M;E>>=1n}return Number(r)}
const isPrime=n=>{if(n<2||n%1)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true};
function rsa(p,q,e){if(!isPrime(p)||!isPrime(q)||p===q)return {err:'p y q tienen que ser dos números primos distintos.'};const n=p*q,phi=(p-1)*(q-1);
 if(!e){e=[3,5,7,11,13,17,19,23,29,31,37].find(x=>x<phi&&gcd(x,phi)===1)}if(!(e>1&&e<phi)||gcd(e,phi)!==1)return {err:`e tiene que ser primo con φ(n) = ${phi} y menor que él.`};
 const d=modinv(e,phi);return {p,q,n,phi,e,d,enc:m=>modpow(m,e,n),dec:c=>modpow(c,d,n)}}
/* ---------- SHA-256 (huella digital) ---------- */
function sha256(msg){const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const bytes=[...new TextEncoder().encode(String(msg))],l=bytes.length*8;bytes.push(0x80);while(bytes.length%64!==56)bytes.push(0);for(let i=7;i>=0;i--)bytes.push(Math.floor(l/2**(8*i))&255);
 let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];const rot=(x,n)=>(x>>>n)|(x<<(32-n));
 for(let o=0;o<bytes.length;o+=64){const w=new Array(64);for(let i=0;i<16;i++)w[i]=(bytes[o+4*i]<<24|bytes[o+4*i+1]<<16|bytes[o+4*i+2]<<8|bytes[o+4*i+3])>>>0;
  for(let i=16;i<64;i++){const s0=rot(w[i-15],7)^rot(w[i-15],18)^(w[i-15]>>>3),s1=rot(w[i-2],17)^rot(w[i-2],19)^(w[i-2]>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)>>>0}
  let [a,b,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){const S1=rot(e,6)^rot(e,11)^rot(e,25),ch=(e&f)^(~e&g),t1=(h+S1+ch+K[i]+w[i])>>>0,S0=rot(a,2)^rot(a,13)^rot(a,22),mj=(a&b)^(a&c)^(b&c),t2=(S0+mj)>>>0;
   h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0}
  H=[a,b,c,d,e,f,g,h].map((x,i)=>(x+H[i])>>>0)}
 return H.map(x=>x.toString(16).padStart(8,'0')).join('')}
const bitDiff=(h1,h2)=>{let n=0;for(let i=0;i<h1.length;i++){let x=parseInt(h1[i],16)^parseInt(h2[i],16);while(x){n+=x&1;x>>=1}}return n};
/* ---------- big data: consumo eléctrico de una ciudad (registros horarios de un mes) ---------- */
const ZONAS=['Norte','Sur','Este','Oeste','Centro'],TIPOS=['Hogar','Comercio','Industria'];
function bigData(seed=7){const r=rng(seed),rows=[];let id=0;
 const prof={Hogar:h=>.6+.5*Math.exp(-(((h-8)/2)**2))+1*Math.exp(-(((h-21)/2.5)**2)),Comercio:h=>h>=9&&h<=21?1.4:.35,Industria:h=>h>=6&&h<=22?1.6:.9};
 const base={Hogar:2.2,Comercio:3.5,Industria:8};
 for(let dia=1;dia<=28;dia++){const tmed=4+6*Math.sin((dia-3)/28*Math.PI)+2*gauss(r),finde=dia%7===6||dia%7===0;
  for(let h=0;h<24;h++){const temp=tmed+5*Math.sin((h-9)/24*2*Math.PI)+gauss(r)*.8;
   for(const z of ZONAS)for(const t of TIPOS){const zf={Norte:1.05,Sur:.9,Este:1,Oeste:.95,Centro:1.2}[z],heat=Math.max(0,16-temp)*.06;
    let c=base[t]*prof[t](h)*zf*(1+heat)*(1+.08*gauss(r));if(finde&&t!=='Hogar')c*=t==='Industria'?.55:.7;if(finde&&t==='Hogar')c*=1.12;
    rows.push({id:++id,dia,hora:h,zona:z,tipo:t,temp:Math.round(temp*10)/10,kwh:Math.round(Math.max(.05,c)*100)/100})}}}
 return rows}
/* consulta: filtros {zona, tipo, h0, h1, d0, d1}, agrupar por campo, agregar un campo */
function query(rows,o={}){const F=rows.filter(x=>(!o.zona||x.zona===o.zona)&&(!o.tipo||x.tipo===o.tipo)&&(o.h0==null||x.hora>=o.h0)&&(o.h1==null||x.hora<=o.h1)&&(o.d0==null||x.dia>=o.d0)&&(o.d1==null||x.dia<=o.d1));
 const field=o.field||'kwh',agg=o.agg||'media',red=a=>{if(!a.length)return null;if(agg==='recuento')return a.length;const v=a.map(x=>x[field]);
  return agg==='suma'?v.reduce((s,x)=>s+x,0):agg==='max'?Math.max(...v):agg==='min'?Math.min(...v):v.reduce((s,x)=>s+x,0)/v.length};
 if(!o.group)return {n:F.length,rows:F,total:red(F),groups:null};
 const g={};F.forEach(x=>{(g[x[o.group]]=g[x[o.group]]||[]).push(x)});
 const keys=Object.keys(g).sort((a,b)=>isNaN(a)?(o.group==='zona'?ZONAS.indexOf(a)-ZONAS.indexOf(b):TIPOS.indexOf(a)-TIPOS.indexOf(b)):a-b);
 return {n:F.length,rows:F,total:red(F),groups:keys.map(k=>({k,v:red(g[k]),n:g[k].length}))}}
function pearson(xs,ys){const n=xs.length;if(n<2)return 0;const mx=xs.reduce((a,b)=>a+b,0)/n,my=ys.reduce((a,b)=>a+b,0)/n;let sxy=0,sx=0,sy=0;
 for(let i=0;i<n;i++){sxy+=(xs[i]-mx)*(ys[i]-my);sx+=(xs[i]-mx)**2;sy+=(ys[i]-my)**2}return sxy/Math.sqrt(sx*sy)}
/* unidades de información */
const UNITS=['B','kB','MB','GB','TB','PB','EB'];
function bytesTo(b,bin){const base=bin?1024:1000,U=bin?['B','KiB','MiB','GiB','TiB','PiB','EiB']:UNITS;let i=0,v=b;while(v>=base&&i<U.length-1){v/=base;i++}return nf(v,2)+' '+U[i]}
/* ---------- bases de datos distribuidas: réplicas con quórum ---------- */
function cluster(n=3){return {nodes:[...Array(n)].map((_,i)=>({id:'ABCDE'[i],up:true,data:{}})),log:[],ver:0}}
/* escribe en W réplicas alcanzables; si no hay W, falla (prima la consistencia) o escribe en las que haya (prima la disponibilidad) */
function cWrite(C,key,val,W,mode='cp'){const up=C.nodes.filter(x=>x.up);if(up.length<W&&mode==='cp'){C.log.push({op:'escribir',key,val,ok:false,msg:`solo ${up.length} réplicas disponibles y W = ${W}: se rechaza la escritura`});return false}
 const ver=++C.ver,tgt=up.slice(0,Math.max(1,mode==='cp'?W:up.length));tgt.forEach(x=>x.data[key]={v:val,ver});C.log.push({op:'escribir',key,val,ok:true,msg:`guardado en ${tgt.map(x=>x.id).join(', ')} (versión ${ver})`});return true}
/* lee de R réplicas alcanzables y se queda con la versión más alta */
function cRead(C,key,R){const up=C.nodes.filter(x=>x.up);if(up.length<R){C.log.push({op:'leer',key,ok:false,msg:`solo ${up.length} réplicas disponibles y R = ${R}`});return {ok:false}}
 const from=up.slice(up.length-R),got=from.map(x=>x.data[key]||{v:null,ver:0}),best=got.reduce((a,b)=>b.ver>a.ver?b:a,{v:null,ver:0}),latest=C.nodes.reduce((m,x)=>Math.max(m,(x.data[key]||{ver:0}).ver),0);
 const r={ok:true,v:best.v,ver:best.ver,stale:best.ver<latest,from:from.map(x=>x.id)};C.log.push({op:'leer',key,ok:true,msg:`leído de ${r.from.join(', ')}: ${best.v==null?'(vacío)':best.v} (versión ${best.ver})${r.stale?' · ¡dato desactualizado!':''}`});return r}
/* sincronización entre réplicas conectadas (copia la versión más reciente de cada clave) */
function cSync(C){const up=C.nodes.filter(x=>x.up),keys=new Set();up.forEach(x=>Object.keys(x.data).forEach(k=>keys.add(k)));
 keys.forEach(k=>{const b=up.map(x=>x.data[k]).filter(Boolean).reduce((a,c)=>c.ver>a.ver?c:a);up.forEach(x=>x.data[k]={...b})});C.log.push({op:'sincronizar',ok:true,msg:`réplicas ${up.map(x=>x.id).join(', ')} igualadas`})}
const quorumOK=(N,W,R)=>W+R>N;
/* ---------- cadena de bloques ---------- */
const blockHash=b=>sha256(b.i+'|'+b.prev+'|'+b.data+'|'+b.nonce);
function mine(b,dif){const z='0'.repeat(dif);b.nonce=0;let h=blockHash(b),n=1;while(!h.startsWith(z)){b.nonce++;h=blockHash(b);n++}b.hash=h;return n}
/* recalcula la cadena en orden: cada bloque apunta a la huella actual del anterior; es válido si su huella empieza por «dif» ceros */
function chainUpdate(ch,dif){const z='0'.repeat(dif);ch.forEach((b,i)=>{b.prev=i?ch[i-1].hash:'0'.repeat(64);b.hash=blockHash(b);b.ok=b.hash.startsWith(z)});return ch}
function mineAt(ch,i,dif){chainUpdate(ch,dif);const n=mine(ch[i],dif);chainUpdate(ch,dif);return n}
function newChain(datos,dif){const ch=datos.map((d,i)=>({i,data:d,prev:'',nonce:0,hash:''}));ch.forEach((_,i)=>mineAt(ch,i,dif));return ch}
/* ---------- aprendizaje no supervisado: k-medias ---------- */
function blobs(seed=3){const r=rng(seed),P=[];[[2.6,7.4],[7.2,7.6],[5,2.6]].forEach(([mx,my])=>{for(let i=0;i<16;i++)P.push({x:clamp(mx+1*gauss(r),.2,9.8),y:clamp(my+1*gauss(r),.2,9.8),c:-1})});return P}
function kmInit(P,k,seed=1){const r=rng(seed*31+k);return [...Array(k)].map(()=>({x:1+8*r(),y:1+8*r()}))}
function kmStep(P,C){P.forEach(p=>{let b=0,bd=1e9;C.forEach((c,i)=>{const d=Math.hypot(p.x-c.x,p.y-c.y);if(d<bd){bd=d;b=i}});p.c=b});
 let moved=0;const N=C.map((c,i)=>{const m=P.filter(p=>p.c===i);if(!m.length)return c;const n={x:m.reduce((a,p)=>a+p.x,0)/m.length,y:m.reduce((a,p)=>a+p.y,0)/m.length};moved+=Math.hypot(n.x-c.x,n.y-c.y);return n});
 const sse=P.reduce((a,p)=>a+(p.x-N[p.c].x)**2+(p.y-N[p.c].y)**2,0);return {C:N,moved,sse}}
/* ---------- procesamiento del lenguaje natural: chatbot de la secretaría con bolsa de palabras ---------- */
const STOP=new Set('el la los las un una unos unas de del al a en y o u que por para con sin se me mi mis te tu tus su sus es son esta este esto hay como cuando donde quien cual cuanto cuantos cuanta cuantas puedo quiero saber hola buenas buenos dias tardes gracias favor porfa lo le les nos ya muy mas pero si no'.split(' '));
const plain=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const tokens=s=>plain(s).replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(Boolean);
const stem=w=>w.length>5?w.replace(/(aciones|acion|amente|mente|es|s)$/,''):w.replace(/s$/,'');
const INTENTS=[
 {k:'horario',n:'Horario',ej:['¿A qué hora empiezan las clases?','¿Cuál es el horario del instituto?','¿A qué hora salimos los viernes?'],w:'hora horario empieza empiezan entrar salir salimos clase clases manana tarde viernes timbre',r:'Las clases empiezan a las 8:30 y terminan a las 14:30 (horario de ejemplo).'},
 {k:'matricula',n:'Matrícula',ej:['¿Cómo me matriculo en 2.º de Bachillerato?','¿Qué papeles necesito para la matrícula?','¿Cuándo es el plazo de matrícula?'],w:'matricula matricular matriculo inscribir inscripcion plazo papeles documentos impreso solicitud',r:'La matrícula se hace en la secretaría virtual dentro del plazo que publique el centro (respuesta de ejemplo).'},
 {k:'pau',n:'PAU',ej:['¿Cuándo es la PAU?','¿Qué materias entran en la prueba de acceso?','¿Cómo se calcula la nota de acceso?'],w:'pau selectividad ebau evau prueba acceso universidad nota examen examenes fase materias ponderacion',r:'La PAU se celebra a principios de junio; consulta las fechas y las ponderaciones en la web de la universidad (respuesta de ejemplo).'},
 {k:'becas',n:'Becas',ej:['¿Puedo pedir una beca?','¿Cuándo se solicitan las becas del ministerio?','¿Qué ayudas hay para el transporte?'],w:'beca becas ayuda ayudas dinero solicitar ministerio transporte comedor libros',r:'Las becas generales del Ministerio se piden en primavera en su sede electrónica (respuesta de ejemplo).'},
 {k:'biblioteca',n:'Biblioteca',ej:['¿La biblioteca abre por la tarde?','¿Cuántos libros puedo sacar?','¿Dónde devuelvo un libro?'],w:'biblioteca libro prestamo prestar sacar devolver leer estudiar sala',r:'La biblioteca presta hasta 3 libros durante 15 días (respuesta de ejemplo).'}];
INTENTS.forEach(it=>{it.v=new Set([...it.w.split(' '),...it.ej.flatMap(e=>tokens(e))].filter(w=>!STOP.has(w)).map(stem))});
function chat(q){const tk=tokens(q),kept=tk.filter(w=>!STOP.has(w)),st=kept.map(stem);
 const sc=INTENTS.map(it=>({k:it.k,n:it.n,s:st.filter(w=>it.v.has(w)).length,hits:st.filter(w=>it.v.has(w))})).sort((a,b)=>b.s-a.s);
 const best=sc[0].s>0&&sc[0].s>(sc[1]?sc[1].s:0)?INTENTS.find(i=>i.k===sc[0].k):null;
 return {tk,kept,st,sc,best,amb:sc[0].s>0&&sc[1]&&sc[0].s===sc[1].s}}
/* ---------- cortafuegos ---------- */
const SERV={80:'web (HTTP)',443:'web segura (HTTPS)',22:'SSH (administración remota)',25:'correo (SMTP)',3389:'escritorio remoto (RDP)',53:'DNS',3306:'base de datos (MySQL)'};
/* reglas [{acc:'permitir'|'bloquear', port:'*'|número, src:'*'|'interna'|'externa'}]: gana la primera que coincide; si ninguna, la política por defecto */
function fwDecide(rules,pk,def='bloquear'){for(let i=0;i<rules.length;i++){const r=rules[i];if((r.port==='*'||+r.port===pk.port)&&(r.src==='*'||r.src===pk.src))return {acc:r.acc,rule:i}}return {acc:def,rule:-1}}
function packets(seed=5,n=24,flood=false){const r=rng(seed),P=[],ports=[443,443,443,80,80,22,25,3389,53,3306];
 for(let i=0;i<n;i++){const src=r()<.3?'interna':'externa',ip=src==='interna'?`192.168.1.${10+Math.floor(r()*40)}`:`${80+Math.floor(r()*120)}.${Math.floor(r()*255)}.${Math.floor(r()*255)}.${1+Math.floor(r()*254)}`;P.push({i,src,ip,port:ports[Math.floor(r()*ports.length)]})}
 if(flood)for(let i=0;i<n*3;i++)P.splice(Math.floor(r()*P.length),0,{i:n+i,src:'externa',ip:`203.0.113.${1+Math.floor(r()*5)}`,port:443,flood:1});
 return P}
/* ---------- bases de datos centralizadas y distribuidas ---------- */
const SEDES=[['AB','Albacete'],['CR','Ciudad Real'],['CU','Cuenca'],['GU','Guadalajara'],['TO','Toledo']];
const ALUMNOS=(function(){const N=['Lucía','Hugo','Martina','Mateo','Sofía','Leo','Valeria','Daniel','Julia','Pablo','Paula','Álvaro','Emma','Adrián','Carla','Mario','Sara','Diego','Noa','Iker','Alba','Marcos','Irene','Javier'],r=rng(11);
 return N.map((n,i)=>({id:i+1,nombre:n,prov:SEDES[i%5][0],curso:r()<.5?'1.º Bach':'2.º Bach',nota:Math.round((5+5*r())*10)/10}))})();
const QUERIES={prov:{n:'Alumnado de una provincia',cols:['id','nombre','prov','curso','nota']},media:{n:'Nota media de todo el alumnado',cols:['nota']},uno:{n:'Nombre y nota de un alumno (por su id)',cols:['nombre','nota']},alta:{n:'Matricular a un alumno nuevo',cols:['id','nombre','prov','curso','nota'],write:1}};
/* diseño: centralizada (todo en TO) · horizontal (cada provincia en su sede; con repl, además una copia en TO) · vertical (datos personales en TO y académicos en CR) · replicada (copia completa en las cinco) */
function ddbPlan(diseno,q,o={}){const down=new Set(o.down||[]),here=o.here||'CU',prov=o.prov||'CU',id=o.id||3;
 const al=ALUMNOS.find(a=>a.id===id)||ALUMNOS[0];
 const where=p=>diseno==='centralizada'?['TO']:diseno==='replicada'?SEDES.map(s=>s[0]):diseno==='horizontal'?(o.repl&&p!=='TO'?[p,'TO']:[p]):['TO','CR'];
 const need=[];let rows=[],err=null;
 const choose=list=>{const up=list.filter(s=>!down.has(s));if(!up.length)return null;return up.includes(here)?here:up[0]};
 if(diseno==='vertical'){const cols=QUERIES[q].cols,needP=q==='alta'||cols.some(c=>['nombre','prov'].includes(c)),needA=q==='alta'||q==='media'||cols.some(c=>['curso','nota'].includes(c));
  if(needP)need.push({s:'TO',f:'datos personales (id, nombre, provincia)',w:q==='alta'});if(needA)need.push({s:'CR',f:'datos académicos (id, curso, nota)',w:q==='alta'})}
 else if(q==='prov'){const s=choose(where(prov));if(!s)need.push({s:where(prov)[0],f:'fragmento '+prov,miss:1});else need.push({s,f:diseno==='horizontal'?'fragmento '+prov:'tabla completa'})}
 else if(q==='uno'){const s=choose(where(al.prov));if(!s)need.push({s:where(al.prov)[0],f:'fragmento '+al.prov,miss:1});else need.push({s,f:diseno==='horizontal'?'fragmento '+al.prov:'tabla completa'})}
 else if(q==='alta'){where(prov).forEach(s=>need.push({s,f:diseno==='horizontal'?'fragmento '+prov:diseno==='replicada'?'copia completa':'tabla completa',w:1}))}
 else if(diseno==='horizontal')SEDES.forEach(([p])=>{const c=choose(where(p));need.push(c?{s:c,f:'fragmento '+p}:{s:p,f:'fragmento '+p,miss:1})});
 else{const s=choose(where('TO'));need.push(s?{s,f:'tabla completa'}:{s:'TO',f:'tabla completa',miss:1})}
 need.forEach(n=>{if(down.has(n.s))n.miss=1});
 const miss=need.filter(n=>n.miss);
 if(miss.length)err=q==='alta'?`No se puede escribir en ${miss.map(n=>n.s).join(', ')}: la escritura se rechaza o queda pendiente hasta que vuelva.`:q==='media'&&miss.length<need.length?`Resultado parcial: falta ${miss.map(n=>n.f).join(', ')} (sede caída).`:`No hay respuesta: la sede ${miss.map(n=>n.s).join(', ')} está caída y no hay otra copia.`;
 const sites=[...new Set(need.filter(n=>!n.miss).map(n=>n.s))],remote=sites.filter(s=>s!==here).length,msgs=remote*2,time=sites.length?(sites.includes(here)?2:0)+(remote?40:0)+(remote>1?(remote-1)*5:0):0;
 if(!miss.length||q==='media'){if(q==='prov')rows=ALUMNOS.filter(a=>a.prov===prov);else if(q==='uno')rows=[al];else if(q==='media')rows=diseno==='horizontal'?ALUMNOS.filter(a=>!miss.some(m=>m.f==='fragmento '+a.prov)):miss.length?[]:ALUMNOS}
 const media=rows.length?rows.reduce((a,b)=>a+b.nota,0)/rows.length:null;
 return {need,sites,remote,msgs,time,err,rows,media,al,partial:q==='media'&&miss.length>0&&rows.length>0}}
return {rng,gauss,nf,blobs,kmInit,kmStep,STOP,plain,tokens,stem,INTENTS,chat,SERV,fwDecide,packets,SEDES,ALUMNOS,QUERIES,ddbPlan,SETS,dataset,split,knn,perceptron,acc,confusion,COMMON,pwAnalyze,bruteTime,human,AB,norm,caesar,FREQ,letterFreq,crack,gcd,modinv,modpow,isPrime,rsa,sha256,bitDiff,
 ZONAS,TIPOS,bigData,query,pearson,bytesTo,cluster,cWrite,cRead,cSync,quorumOK,blockHash,mine,chainUpdate,mineAt,newChain};
})();
