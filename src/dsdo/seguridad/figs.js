/* ===== Figuras del laboratorio de seguridad digital ===== */
const FIG=(function(){
const T=SV.TX,L=SV.L;
const box=(x,y,w,h,fill,stroke,r=8,sw=2)=>`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const fl=(x1,y1,x2,y2,c)=>L(x1,y1,x2,y2,c,2)+`<polygon fill="${c}" points="${f1(x2)},${f1(y2)} ${f1(x2-8)},${f1(y2-4)} ${f1(x2-8)},${f1(y2+4)}"/>`;
/* entropía según la longitud para cuatro conjuntos de caracteres */
function entropia(){const W=560,H=240,x0=50,y0=200,pw=480,ph=170,S=[['solo números (10)',10,KC.r],['minúsculas (26)',26,KC.acc],['letras y números (62)',62,KC.b],['todo el teclado (95)',95,KC.g]],X=n=>x0+(n-4)/16*pw,Y=b=>y0-b/140*ph;let g=L(x0,y0,x0+pw,y0,KC.mu,1.5)+L(x0,y0,x0,y0-ph,KC.mu,1.5);
 for(let n=4;n<=20;n+=4)g+=T(X(n),y0+16,String(n),{s:11});for(let b=0;b<=140;b+=35)g+=T(x0-6,Y(b)+4,String(b),{s:11,a:'end'});
 g+=L(x0,Y(60),x0+pw,Y(60),KC.mu,1).replace('/>',' stroke-dasharray="5 4"/>')+T(x0+pw,Y(60)-5,'60 bits: razonable',{s:10,a:'end'});
 S.forEach((q,i)=>{g+=`<polyline fill="none" stroke="${q[2]}" stroke-width="2.2" points="${[4,8,12,16,20].map(n=>f1(X(n))+','+f1(Y(n*Math.log2(q[1])))).join(' ')}"/>`+T(x0+8,24+i*15,q[0],{s:11,c:q[2],a:'start'})});
 g+=T(x0+pw/2,y0+32,'longitud (caracteres)',{s:11})+T(16,y0-ph/2,'bits',{s:11});
 return SV.svg(W,H,g,'Entropía según la longitud y el conjunto de caracteres')}
/* cifrado simétrico */
function simetrico(){const W=560,H=150;let g='';
 g+=box(14,50,90,44,'rgba(10,21,36,.5)',KC.b)+T(59,77,'Ana',{c:KC.ln,b:1});g+=box(456,50,90,44,'rgba(10,21,36,.5)',KC.b)+T(501,77,'Benito',{c:KC.ln,b:1});
 g+=box(200,50,160,44,'rgba(255,194,122,.12)',KC.acc)+T(280,70,'mensaje cifrado',{s:12,c:KC.ln})+T(280,86,'X7#kQ…',{s:11,c:KC.acc});
 g+=fl(104,72,198,72,KC.ln)+fl(362,72,454,72,KC.ln)+T(150,40,'🔑 cifra',{s:12,c:KC.acc})+T(408,40,'🔑 descifra',{s:12,c:KC.acc})+T(280,126,'la misma clave en los dos extremos: hay que compartirla de forma segura',{s:11});
 return SV.svg(W,H,g,'Cifrado simétrico')}
/* cifrado asimétrico */
function asimetrico(){const W=560,H=170;let g='';
 g+=box(14,60,90,44,'rgba(10,21,36,.5)',KC.b)+T(59,87,'Ana',{c:KC.ln,b:1});g+=box(456,60,90,44,'rgba(10,21,36,.5)',KC.b)+T(501,87,'Benito',{c:KC.ln,b:1});
 g+=box(200,60,160,44,'rgba(255,194,122,.12)',KC.acc)+T(280,87,'mensaje cifrado',{s:12,c:KC.ln});
 g+=fl(104,82,198,82,KC.ln)+fl(362,82,454,82,KC.ln)+T(150,48,'clave pública',{s:11,c:KC.g})+T(150,34,'🔓 de Benito',{s:11,c:KC.g})+T(408,48,'clave privada',{s:11,c:KC.r})+T(408,34,'🔐 de Benito',{s:11,c:KC.r});
 g+=T(280,138,'cualquiera cifra con la pública; solo Benito descifra con su privada',{s:11})+T(280,156,'(así funcionan HTTPS y la firma electrónica)',{s:11});
 return SV.svg(W,H,g,'Cifrado asimétrico')}
/* rejilla de 256 bits con los que cambian entre dos resúmenes */
function avalancha(a,b){const W=560,cw=16,ch=14,x0=(W-cw*32)/2,H=8*ch+40;let g='',n=0;
 const bits=h=>[...h].map(c=>parseInt(c,16).toString(2).padStart(4,'0')).join('');const A=bits(a),B=bits(b);
 for(let i=0;i<256;i++){const d=A[i]!==B[i];if(d)n++;g+=`<rect x="${f1(x0+(i%32)*cw+1)}" y="${f1(10+Math.floor(i/32)*ch+1)}" width="${cw-2}" height="${ch-2}" rx="2" fill="${d?KC.acc:'rgba(108,196,255,.18)'}"/>`}
 g+=T(W/2,H-10,n+' de 256 bits distintos ('+nf(n/256*100,1)+' %)',{s:12,c:KC.acc});
 return SV.svg(W,H,g,'Bits que cambian entre los dos resúmenes')}
/* capas de defensa de un dispositivo */
function defensa(){const W=560,H=200,c=[['Actualizaciones','corrigen agujeros conocidos',KC.g],['Antivirus y antimalware','detectan y eliminan programas maliciosos',KC.b],['Cortafuegos','controla las conexiones',KC.v],['Cuentas y contraseñas','usuario estándar, bloqueo de pantalla',KC.acc],['Copias de seguridad','recuperan los datos tras un ataque',KC.r]];let g='';
 c.forEach((q,i)=>{const y=10+i*37;g+=box(20+i*14,y,520-i*28,32,'rgba(10,21,36,.5)',q[2],6)+T(40+i*14,y+21,q[0],{s:12,b:1,c:q[2],a:'start'})+T(520-i*14,y+21,q[1],{s:11,a:'end'})});
 return SV.svg(W,H,g,'Capas de defensa de un dispositivo')}
/* verificación en dos pasos */
function dosPasos(){const W=560,H=140,c=[['Algo que sabes','contraseña',KC.b],['Algo que tienes','código del móvil o llave',KC.g],['Algo que eres','huella, cara',KC.v]];let g='';
 c.forEach((q,i)=>{const x=20+i*180;g+=box(x,30,160,60,'rgba(10,21,36,.5)',q[2])+T(x+80,56,q[0],{c:q[2],b:1,s:12})+T(x+80,76,q[1],{s:11})});
 g+=T(W/2,120,'la verificación en dos pasos combina dos factores distintos: robar la contraseña ya no basta',{s:11});
 return SV.svg(W,H,g,'Factores de autenticación')}
/* indicador de riesgo del perfil */
function riesgo(r,max){const W=560,H=90,w=500,x0=30,p=r/max;let g=box(x0,30,w,24,'rgba(10,21,36,.5)',KC.mu,12);
 g+=`<rect x="${x0}" y="30" width="${f1(Math.max(0,p*w))}" height="24" rx="12" fill="${r<=3?KC.g:r<=9?KC.acc:KC.r}" opacity=".8"/>`+T(x0,72,'0',{s:11,a:'start'})+T(x0+w,72,String(max),{s:11,a:'end'})+T(W/2,20,'riesgo '+r+' de '+max+' · '+SEC.nivelRiesgo(r),{s:12,b:1,c:KC.ln});
 return SV.svg(W,H,g,'Riesgo del perfil')}
/* partes de un enlace: el dominio que manda */
function enlaceAnat(){const W=560,H=150,P=[['https://','protocolo',KC.g,62],['banco-ejemplo.verificar.','subdominios',KC.mu,176],['estafa.example','dominio que manda',KC.r,118],['/login','ruta',KC.b,56]];let g='',x=(W-P.reduce((a,q)=>a+q[3],0)-18)/2;
 P.forEach(q=>{g+=box(x,40,q[3],34,'rgba(10,21,36,.5)',q[2],6)+T(x+q[3]/2,62,q[0],{s:11,c:KC.ln})+L(x+q[3]/2,76,x+q[3]/2,92,q[2],1.5)+T(x+q[3]/2,106,q[1],{s:11,c:q[2],b:q[2]===KC.r?1:0});x+=q[3]+6});
 g+=T(W/2,24,'https://banco-ejemplo.verificar.estafa.example/login',{s:12,c:KC.acc})+T(W/2,134,'lo que va antes del dominio lo puede escribir cualquiera: aquí manda estafa.example, no el banco',{s:11});
 return SV.svg(W,H,g,'Partes de un enlace')}
return {enlaceAnat,riesgoEj:()=>riesgo(12,SEC.MAXR),entropia,simetrico,asimetrico,avalancha,defensa,dosPasos,riesgo,avalanchaEj:()=>avalancha(SEC.sha256('Pago de 10 euros'),SEC.sha256('Pago de 18 euros'))}})();
