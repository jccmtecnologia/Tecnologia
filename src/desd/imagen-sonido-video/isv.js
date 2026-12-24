/* ===== Motor del laboratorio de imagen, sonido y vídeo (funciones puras, sin DOM) =====
   Las fotos de ejemplo, la grabación y los planos los dibuja o genera este archivo. No guarda nada. */
const ISV=(function(){
const aciertos=(l,r)=>l.reduce((n,c,i)=>n+(r[i]===c[1]?1:0),0);
const r9=x=>+x.toFixed(9),lim=(x,a,b)=>Math.max(a,Math.min(b,x)),oct=x=>lim(Math.floor(x+.5),0,255);
/* ---------- 1 · Imagen ---------- */
const azar=(x,y)=>{const s=Math.sin(x*12.9898+y*78.233)*43758.5453;return s-Math.floor(s)};
/* laguna al atardecer, con montes, carrizos y una garza: tres valores (rojo, verde, azul) por píxel */
function laguna(w,h){const o=new Uint8Array(w*h*3);let k=0;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=i/w,y=j/h,n=(azar(i,j)-.5)*10;let c;
  const m1=.40+.05*Math.sin(x*7)+.02*Math.sin(x*19),m2=.47+.03*Math.sin(x*5+2),d=Math.hypot((x-.74)*w/h,y-.2);
  if(y<.55){c=[70+150*y*1.6,120+110*y*1.3,205-20*y];if(d<.075)c=[250,226,120];else if(d<.2)c=c.map((v,q)=>v+(.2-d)*[420,300,40][q]);if(y>m1)c=[92,112,132];if(y>m2)c=[58,98,62]}
  else{const r=Math.sin(y*150+Math.sin(x*14)*1.6)*12;c=[60+60*(y-.55)+r,105+30*(y-.55)+r,150-40*(y-.55)+r];if(Math.abs(x-.74)<.05+.05*azar(3,j))c=[205+r,180+r,120+r]}
  if(y>.62+.22*Math.abs(Math.sin(i*1.7))&&x<.22-.1*Math.sin(j*.05)&&(i*7+j)%5<3)c=[96,122,48];
  const gx=(x-.45)*w/h,a=Math.hypot(gx/.085,(y-.60)/.05),cu=Math.abs(gx-.065-.02*Math.sin((y-.4)*22));
  if(a<1||(cu<.011&&y>.40&&y<.60)||Math.hypot(gx-.07,y-.40)<.02)c=[236,238,240];if(a<1&&gx<-.03&&y>.585)c=[120,130,145];
  if(gx>.085&&gx<.16&&Math.abs(y-.402)<.007)c=[232,150,40];if((Math.abs(gx+.012)<.005||Math.abs(gx-.022)<.005)&&y>.64&&y<.78)c=[70,58,40];
  for(const v of c)o[k++]=oct(v+n)}
 return o}
/* cada muestra es la misma foto con un defecto: valor · g + d, y color · s */
const MUE=[['Hecha a contraluz: oscura',.36,0,1],['Con demasiada luz: clara',.5,122,1],['Con niebla: sin contraste',.28,88,1],['Con los colores apagados',1,0,.25],['Bien hecha',1,0,1]];
function muestra(p,m){const [,g,d,s]=MUE[m],o=new Uint8Array(p.length);for(let i=0;i<p.length;i+=3){const L=.299*p[i]+.587*p[i+1]+.114*p[i+2];for(let q=0;q<3;q++)o[i+q]=oct((L+(p[i+q]-L)*s)*g+d)}return o}
/* b brillo y c contraste de −100 a 100, s color de 0 a 300 % */
function retoca(p,{b,c,s}){const k=c>=0?1+c/40:1+c/100,o=new Uint8Array(p.length);for(let i=0;i<p.length;i+=3){const L=.299*p[i]+.587*p[i+1]+.114*p[i+2];for(let q=0;q<3;q++)o[i+q]=oct((L+(p[i+q]-L)*s/100+b*1.28-128)*k+128)}return o}
/* luz media, contraste (desviación), viveza del color y píxeles perdidos en blanco o en negro */
function mide(p){const n=p.length/3,H=Array(16).fill(0);let a=0,a2=0,v=0,bl=0,ne=0;for(let i=0;i<p.length;i+=3){const r=p[i],g=p[i+1],z=p[i+2],L=.299*r+.587*g+.114*z;a+=L;a2+=L*L;v+=Math.max(r,g,z)-Math.min(r,g,z);if(L>=250)bl++;if(L<=5)ne++;H[Math.min(15,L>>4)]++}
 const m=a/n,d=Math.sqrt(Math.max(0,a2/n-m*m)),per=(bl+ne)/n*100,col=v/n;return {m,d,col,per,H:H.map(x=>x/n),e:per>5?'perdida':m<90?'oscura':m>165?'clara':d<25?'plana':col<30?'gris':'bien'}}
const REC=[['Sin recortar',0],['Cuadrado, 1:1',1],['Horizontal, 16:9',16/9],['Vertical, 9:16',9/16]];
/* trozo que queda al recortar w × h a la proporción r; p, posición de 0 a 100 */
function recorta({w,h,r,p}){let a=w,b=h;if(r){if(w/h>r)a=Math.round(r9(h*r));else b=Math.round(r9(w/r))}return {x:Math.round(r9((w-a)*p/100)),y:Math.round(r9((h-b)*p/100)),w:a,h:b,q:a*b/(w*h)*100}}
const FOT=[['Foto del móvil: 4000 × 3000',4000,3000],['Reenviada: 1280 × 960',1280,960],['Miniatura: 320 × 240',320,240]];
const DES=[['Pantalla: 1920 × 1080',1920,1080],['Vídeo vertical: 1080 × 1920',1080,1920],['Blog, cuadrada: 800 × 800',800,800],['Presentación: 960 × 720',960,720]];
const MOD=['Estirar','Recortar lo que sobra','Encajar con bandas'];
function ajusta({f,d,m}){const [,w,h]=FOT[f],[,W,H]=DES[d],a=W/w,b=H/h,z=m===0?Math.max(a,b):m===1?Math.max(a,b):Math.min(a,b),def=m===0?(Math.max(a,b)/Math.min(a,b)-1)*100:0,
 pie=m===1?(1-W*H/(w*z*h*z))*100:0,ban=m===2?(1-w*z*h*z/(W*H))*100:0;return {z,def:r9(def),pie:r9(pie),ban:r9(ban),e:def>1?'deforma':z>1?'amplia':pie>50?'pierde':'bien'}}
/* compresión con pérdida: bloques de 8 × 8, transformada del coseno y redondeo, como en JPG, en rojo, verde y azul */
const QT=[16,11,10,16,24,40,51,61,12,12,14,19,26,58,60,55,14,13,16,24,40,57,69,56,14,17,22,29,51,87,80,62,18,22,37,56,68,109,103,77,24,35,55,64,81,104,113,92,49,64,78,87,103,121,120,101,72,92,95,98,112,100,103,99];
const CO=Array.from({length:8},(_,u)=>Array.from({length:8},(_,x)=>(u?.5:Math.SQRT1_2/2)*Math.cos((2*x+1)*u*Math.PI/16)));
function jpg(p,w,h,q){const s=q<50?5000/q:200-2*q,Q=QT.map(t=>lim(Math.floor((t*s+50)/100),1,255)),o=new Uint8Array(p.length);let nz=0,blo=0;const B=new Float64Array(64),T=new Float64Array(64);
 for(let c=0;c<3;c++)for(let j=0;j<h;j+=8)for(let i=0;i<w;i+=8){blo++;
  for(let y=0;y<8;y++)for(let x=0;x<8;x++)B[y*8+x]=p[((j+y)*w+i+x)*3+c]-128;
  for(let y=0;y<8;y++)for(let u=0;u<8;u++){let a=0;for(let x=0;x<8;x++)a+=B[y*8+x]*CO[u][x];T[y*8+u]=a}
  for(let v=0;v<8;v++)for(let u=0;u<8;u++){let a=0;for(let y=0;y<8;y++)a+=T[y*8+u]*CO[v][y];const k=Math.round(r9(a/Q[v*8+u]));if(k)nz++;B[v*8+u]=k*Q[v*8+u]}
  for(let v=0;v<8;v++)for(let x=0;x<8;x++){let a=0;for(let u=0;u<8;u++)a+=B[v*8+u]*CO[u][x];T[v*8+x]=a}
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){let a=0;for(let v=0;v<8;v++)a+=T[v*8+x]*CO[v][y];o[((j+y)*w+i+x)*3+c]=oct(a+128)}}
 return {o,by:nz*.75+blo*.5}}
/* sin pérdida: cuenta las rachas de píxeles iguales; si no compensa, guarda los píxeles tal cual */
function rachas(p){let n=1;for(let i=3;i<p.length;i+=3)if(p[i]!==p[i-3]||p[i+1]!==p[i-2]||p[i+2]!==p[i-1])n++;return Math.min(n*4,p.length)}
/* l, cambio medio admitido: 7 en una foto y 3 si hay letras, donde se nota antes */
function comprime(p,w,h,{f,q,l}){const J=f==='jpg'?jpg(p,w,h,q):{o:p,by:rachas(p)};let e=0;for(let i=0;i<p.length;i++)e+=Math.abs(p[i]-J.o[i]);const err=e/p.length,pes=J.by/p.length*100;return {o:J.o,pes,err,e:err>(l||7)?'bloques':pes>30?'pesa':'bien'}}
/* ---------- 2 · Sonido ---------- */
/* 12 s a 20 valores por segundo: ruido de fondo, voz de 1,6 a 5 s y de 6,6 a 10,2 s, y un golpe de 5,4 a 6,2 s */
const VOZ=[[1.6,5],[6.6,10.2]],GOL=[5.4,6.2];
const GRA=Array.from({length:240},(_,i)=>{const t=i/20,v=VOZ.some(([a,b])=>t>=a&&t<b);return +(t>=GOL[0]&&t<GOL[1]?(i%2?.95:.7)*(1-(t-5.4)/2):v?.12+.24*Math.abs(Math.sin(i*.9)*Math.cos(i*.23)):.015+.01*azar(i,1)).toFixed(3)});
/* i inicio, f final (s), g volumen (%), s silenciar el golpe */
function corta({i,f,g,s}){const a=Math.round(i*20),b=Math.round(f*20),o=GRA.map((x,k)=>k<a||k>=b?null:s&&k>=108&&k<124?0:r9(x*g/100)),d=o.filter(x=>x!=null),sat=d.filter(x=>x>1).length,voz=Math.max(0,...o.filter((x,k)=>x!=null&&VOZ.some(([p,q])=>k>=p*20&&k<q*20)));
 return {o,dur:r9((b-a)/20),pico:Math.max(0,...d),sat,voz,e:a>32||b<204?'corta':sat?'satura':voz<.6?'baja':a<22||b>214?'sobra':'bien'}}
/* mezcla de 20 s: la voz habla de 3 a 9 y de 12 a 17 s. v y m, volumen de voz y música; d, bajar la música al 30 % mientras hablas */
const HAB=[[3,9],[12,17]];
function mezcla({v,m,d}){const b=d?r9(m*.3):m;return {b,tot:v+b,rel:b?v/b:null,e:v+b>100?'satura':v<50?'baja':b*4>v?'tapa':m<15?'sosa':'bien'}}
/* ---------- 3 · Vídeo ---------- */
/* planos: [nombre, segundos, orden que le va (null: no sirve), color] */
const PLA=[['Rótulo',4,0,'#c9a7ff'],['Viaje en autobús',14,1,'#6cc4ff'],['Suelo, sin querer',9,null,'#8a94a3'],['La garza pesca',20,2,'#7ee8b4'],['El grupo mira',12,2,'#ffc27a'],['Créditos',5,3,'#ff8a8a']];
const VID=[20,30];
/* l planos en orden, m segundos como mucho de cada uno, t segundos de fundido entre planos */
function monta({l,m,t}){let x=0;const s=l.map((k,i)=>{const d=Math.min(PLA[k][1],m),a=i?x-t:0;x=a+d;return {k,a,b:x}}),o=l.map(k=>PLA[k][2]);
 return {s,tot:x,e:l.length<2?'vacio':new Set(l).size<l.length?'repite':o.includes(null)?'malo':!l.includes(0)||!l.includes(5)?'falta':o.some((v,i)=>i&&v<o[i-1])?'orden':x>VID[1]?'largo':x<VID[0]?'corto':'bien'}}
const enT=(o,t)=>{let r=null;o.s.forEach(p=>{if(t>=p.a)r=p});return r};
/* g fotogramas por segundo al grabar, v velocidad (%), s segundos grabados. Se ve a 30 por segundo */
const VER=30,FLU=24;
function camara({g,v,s}){const re=g*v/100;return {n:g*s,re,dur:s*100/v,vis:Math.min(VER,re),e:re<FLU?'saltos':v<100?'lenta':v>100?'rapida':'normal'}}
/* subtítulo: t texto, s segundos en pantalla */
const LIN=37,CPS=15;
function subtitulo({t,s}){const w=t.trim().split(/\s+/).filter(Boolean),n=w.join(' ').length,lin=[];let c='';w.forEach(x=>{while(x.length>LIN){if(c){lin.push(c);c=''}lin.push(x.slice(0,LIN));x=x.slice(LIN)}if(!x)return;if(c&&c.length+1+x.length>LIN){lin.push(c);c=x}else c+=(c?' ':'')+x});if(c)lin.push(c);
 const v=n/s;return {n,lin,v,min:n?Math.max(1,n/CPS):0,e:!n?'vacio':lin.length>2?'lineas':v>CPS?'rapido':s<1?'breve':s>6?'largo':'bien'}}
/* ---------- 4 · Publicar ---------- */
const HER=[['En una esquina de la foto sale un cubo de basura','rec','Quitas los bordes que no interesan.'],['La foto está hecha a contraluz y casi no se ve','bri','Sube también un poco el contraste.'],['Entre dos frases se oye un portazo','sil','Seleccionas ese trozo y le bajas el volumen a cero.'],['La música empieza de golpe','fun','El volumen sube poco a poco desde cero.'],['Quieres que se oigan la voz y la música a la vez','pis','Una pista para cada sonido, y cada una con su volumen.'],['Un compañero sordo tiene que entender el vídeo','sub','También ayudan a quien lo ve sin sonido.'],['El plano del autobús dura demasiado','cor','Partes el plano y borras lo que sobra.'],['El montaje está listo y hay que entregar un solo archivo','exp','El proyecto solo lo abre el editor; el vídeo exportado, cualquiera.']];
const NHER=[['bri','brillo'],['cor','cortar el plano'],['exp','exportar'],['fun','fundido de entrada'],['pis','pistas separadas'],['rec','recortar la imagen'],['sil','silenciar un trozo'],['sub','subtítulos']];
/* el vídeo está grabado en 1080p. Calidad: [nombre, líneas, megabits por segundo con sonido] */
const CAL=[['480p',480,2.7],['720p',720,5.2],['1080p',1080,8.2],['4K (2160p)',2160,40.2]];
const SIT=[['Aula virtual: admite hasta 100 MB',100,720],['Mensaje al grupo: hasta 16 MB',16,480],['Salón de actos: memoria USB con 2000 MB libres',2000,1080]];
function exporta({c,d,o}){const [,l,m]=CAL[c],[,top,min]=SIT[o],mb=r9(m*d/8);return {mb,max:Math.floor(r9(top*8/m)),e:l>1080?'inutil':mb>top?'pesa':l<min?'pobre':'bien'}}
const PUB=[['La garza, grabada por vuestro grupo','si','Es vuestra y no sale nadie.'],['Tu clase, de frente y se os reconoce','per','La imagen es de cada persona. Con menores, hace falta permiso de las familias y del centro.'],['Un compañero que ha dicho que no quiere salir','no','Un «no» basta. Quita ese plano o usa otro.'],['Una canción de moda de fondo','no','Tenerla en el móvil no te da permiso para publicarla. Busca una con licencia libre.'],['Música con licencia CC BY, con su autora en los créditos','si','Esa licencia te deja usarla si dices quién la ha hecho.'],['El dibujo de una compañera, en la portada','per','Es su autora: pregúntale antes.'],['Una foto que guarda la ubicación de tu casa','no','Quita la ubicación antes de publicarla, o usa otra.'],['Un paseo lleno de gente, de espaldas y a lo lejos','si','No se reconoce a nadie.']];
const NPUB=[['si','Se puede publicar'],['per','Pedir permiso antes'],['no','Cambiarlo o quitarlo']];
return {aciertos,laguna,MUE,muestra,retoca,mide,REC,recorta,FOT,DES,MOD,ajusta,comprime,VOZ,GOL,GRA,corta,HAB,mezcla,PLA,VID,monta,enT,VER,FLU,camara,LIN,CPS,subtitulo,HER,NHER,CAL,SIT,exporta,PUB,NPUB}})();
