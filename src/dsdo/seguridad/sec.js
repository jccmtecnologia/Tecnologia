/* ===== Motor del laboratorio de seguridad digital: contraseñas, cifrado César, SHA-256, análisis de enlaces, privacidad y bienestar =====
   Funciones puras (sin DOM). tools/test_dsdo_seguridad.py las compara con modelos independientes en Python (hashlib, urllib). */
const SEC=(function(){
/* ---------- contraseñas ---------- */
const SIMB=`!"#$%&'()*+,-./:;<=>?@[\\]^_\`{|}~ `;   // 32 signos de puntuación ASCII + espacio
/* contraseñas muy usadas (muestra): se descubren al primer intento de un ataque de diccionario */
const COMUNES=['123456','123456789','12345678','password','qwerty','123123','111111','1234567','12345','1234567890','abc123','000000','iloveyou','admin','password1','qwerty123','1q2w3e4r','654321','666666','987654321','contraseña','hola123','tequiero','españa','barcelona','realmadrid','superman','dragon','monkey','football'];
function conjunto(s){const c={min:0,may:0,dig:0,sim:0,otr:0};for(const ch of s){if(/[a-z]/.test(ch))c.min=26;else if(/[A-Z]/.test(ch))c.may=26;else if(/[0-9]/.test(ch))c.dig=10;else if(SIMB.includes(ch))c.sim=33;else c.otr=64}
 return {...c,total:c.min+c.may+c.dig+c.sim+c.otr}}
const largo=s=>[...s].length;
/* entropía de fuerza bruta: longitud · log2(tamaño del conjunto) */
const entropia=s=>{const n=conjunto(s).total;return n?largo(s)*Math.log2(n):0};
const comun=s=>COMUNES.includes(s.toLowerCase());
/* debilidades que reducen la fuerza real por debajo de la teórica */
function patrones(s){const p=[],l=s.toLowerCase();
 if(comun(s))p.push('está entre las contraseñas más usadas');
 if(/(.)\1\1/.test(s))p.push('repite un carácter tres veces o más');
 const SEQ=['0123456789','abcdefghijklmnopqrstuvwxyz','qwertyuiop','asdfghjkl','zxcvbnm'];
 if(SEQ.some(q=>{for(let i=0;i+4<=q.length;i++)if(l.includes(q.slice(i,i+4)))return true;return false}))p.push('contiene una secuencia de teclado o de números');
 if(/(19|20)\d\d/.test(s))p.push('incluye lo que parece un año');
 return p}
/* fuerza efectiva: si es común, 0 bits; cada patrón resta un 25 % */
const efectiva=s=>comun(s)?0:entropia(s)*Math.max(0,1-.25*patrones(s).length);
const NIVEL=[[28,'Muy débil'],[36,'Débil'],[60,'Razonable'],[80,'Fuerte'],[Infinity,'Muy fuerte']];
const nivel=b=>NIVEL.find(n=>b<n[0])[1];
/* tiempo medio de un ataque de fuerza bruta (s): la mitad de las combinaciones a v intentos por segundo */
const tiempo=(bits,v)=>2**bits/2/v;
function duracion(s){if(s<1)return 'menos de 1 s';const U=[[3.156e7*1e9,'mil millones de años'],[3.156e7*1e6,'millones de años'],[3.156e7,'años'],[86400,'días'],[3600,'horas'],[60,'minutos'],[1,'segundos']];
 for(const [f,n] of U)if(s>=f){const v=s/f;return (v>=1e6?v.toExponential(1).replace('.',','):nf(v,v<10?1:0))+' '+n}}
const ATAQUE={online:['En línea, con límite de intentos',100],hlento:['Hash lento robado (bcrypt)',1e5],hrapido:['Hash rápido robado (MD5) con tarjeta gráfica',1e10]};
/* ---------- cifrado César con el alfabeto español (27 letras) ---------- */
const ABC='ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
function cesar(t,k){k=((k%27)+27)%27;return [...t.toUpperCase()].map(ch=>{const i=ABC.indexOf(ch);return i<0?ch:ABC[(i+k)%27]}).join('')}
/* frecuencia de cada letra (para el análisis de frecuencias) */
function frecuencias(t){const f={};for(const ch of t.toUpperCase())if(ABC.includes(ch))f[ch]=(f[ch]||0)+1;return f}
/* ---------- SHA-256 (FIPS 180-4) sobre UTF-8 ---------- */
const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
function sha256(txt){const b=[...new TextEncoder().encode(txt)],l=b.length*8;b.push(0x80);while(b.length%64!==56)b.push(0);for(let i=7;i>=0;i--)b.push(Math.floor(l/2**(8*i))&255);
 const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],r=(x,n)=>(x>>>n)|(x<<(32-n)),W=new Array(64);
 for(let o=0;o<b.length;o+=64){for(let i=0;i<16;i++)W[i]=(b[o+4*i]<<24)|(b[o+4*i+1]<<16)|(b[o+4*i+2]<<8)|b[o+4*i+3];
  for(let i=16;i<64;i++){const s0=r(W[i-15],7)^r(W[i-15],18)^(W[i-15]>>>3),s1=r(W[i-2],17)^r(W[i-2],19)^(W[i-2]>>>10);W[i]=(W[i-16]+s0+W[i-7]+s1)|0}
  let [a,bb,c,d,e,f,g,h]=H;
  for(let i=0;i<64;i++){const S1=r(e,6)^r(e,11)^r(e,25),ch=(e&f)^(~e&g),t1=(h+S1+ch+K[i]+W[i])|0,S0=r(a,2)^r(a,13)^r(a,22),mj=(a&bb)^(a&c)^(bb&c),t2=(S0+mj)|0;h=g;g=f;f=e;e=(d+t1)|0;d=c;c=bb;bb=a;a=(t1+t2)|0}
  H[0]=(H[0]+a)|0;H[1]=(H[1]+bb)|0;H[2]=(H[2]+c)|0;H[3]=(H[3]+d)|0;H[4]=(H[4]+e)|0;H[5]=(H[5]+f)|0;H[6]=(H[6]+g)|0;H[7]=(H[7]+h)|0}
 return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')}
/* bits distintos entre dos resúmenes en hexadecimal (efecto avalancha) */
const bitsDistintos=(a,b)=>{let n=0;for(let i=0;i<a.length;i++){let x=parseInt(a[i],16)^parseInt(b[i],16);while(x){n+=x&1;x>>=1}}return n};
/* ---------- análisis de un enlace ---------- */
function enlace(u){u=String(u).trim();const m=u.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):\/\/([^/?#]*)([^?#]*)?/);if(!m)return null;
 const esq=m[1].toLowerCase(),auth=m[2],arroba=auth.includes('@'),hostp=auth.split('@').pop(),host=hostp.replace(/:\d+$/,'').toLowerCase(),et=host.split('.').filter(Boolean),ip=/^\d{1,3}(\.\d{1,3}){3}$/.test(host);
 const dom=ip?host:et.slice(-2).join('.'),s=[];
 if(esq!=='https')s.push('no usa https: la conexión no va cifrada');
 if(ip)s.push('usa una dirección IP en lugar de un nombre');
 if(arroba)s.push('lleva «@» antes del servidor: lo que va delante no es el sitio real');
 if(!ip&&et.length>4)s.push('tiene muchos subdominios delante del dominio real');
 if(host.includes('xn--'))s.push('usa caracteres de otros alfabetos (punycode) que imitan letras');
 if(!ip&&/[0-9]/.test(dom.split('.')[0])&&/[a-z]/.test(dom.split('.')[0]))s.push('el dominio mezcla letras y números, como quien cambia la o por un 0');
 if(!ip&&(dom.split('.')[0].match(/-/g)||[]).length>=2)s.push('el dominio tiene varios guiones');
 if(u.length>75)s.push('es muy largo (más de 75 caracteres)');
 return {esq,host,dom,senales:s}}
/* ---------- privacidad: configuración de un perfil ---------- */
const AJUSTES=[['publico','Perfil público',3],['ubicacion','Ubicación en las fotos',3],['etiquetas','Etiquetas sin revisar',2],['telefono','Teléfono visible',2],['apps','Apps de terceros con acceso',2],['reutiliza','Contraseña reutilizada',3],['sin2fa','Sin verificación en dos pasos',3],['desconocidos','Acepta a desconocidos',2]];
const MAXR=AJUSTES.reduce((s,a)=>s+a[2],0);
const riesgo=cfg=>AJUSTES.reduce((s,a)=>s+(cfg[a[0]]?a[2]:0),0);
const nivelRiesgo=r=>r<=3?'Bajo':r<=9?'Medio':'Alto';
/* ---------- bienestar digital ---------- */
function pantalla(h,notif,despierto){return {semana:h*7,pct:h/despierto*100,porHora:notif/despierto,anual:h*365/24}}
/* ---------- utilidades ---------- */
const pin=n=>10**n;
const otp=(k,dig)=>k/10**dig*100;
return {SIMB,COMUNES,conjunto,largo,entropia,comun,patrones,efectiva,NIVEL,nivel,tiempo,duracion,ATAQUE,ABC,cesar,frecuencias,sha256,bitsDistintos,enlace,AJUSTES,MAXR,riesgo,nivelRiesgo,pantalla,pin,otp}})();
