/* ===== Figuras del laboratorio de redes (bits de una dirección, red doméstica, capas, reparto de la conexión y datos IoT) ===== */
const FIG=(function(){
const T=SV.TX,L=SV.L;
const box=(x,y,w,h,fill,stroke,r=8)=>`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const ESTC={internet:KC.g,aviso:KC.acc,local:KC.acc,conflicto:KC.r,'sin red':KC.r};
/* 32 bits de una dirección: los de red en azul y los de equipo en verde */
function ipbits(x){const W=640,H=150,cw=17,x0=24,y0=44,b=NET.bin(x.ip).replace(/\./g,'');let g='';
 for(let i=0;i<32;i++){const xx=x0+i*cw+Math.floor(i/8)*12,red=i<x.p;
  g+=box(xx,y0,cw-2,26,red?'rgba(108,196,255,.18)':'rgba(126,232,180,.16)',red?KC.b:KC.g,3)+T(xx+(cw-2)/2,y0+18,b[i],{c:KC.ln,s:12,b:1})}
 for(let k=0;k<4;k++){const xc=x0+k*(8*cw+12)+4*cw-1;g+=T(xc,y0-10,String(x.ip[k]),{c:KC.acc,s:13,b:1})}
 const xs=x0+x.p*cw+Math.floor(Math.max(0,x.p-1)/8)*12-1;g+=L(xs,y0-4,xs,y0+34,KC.acc,2.5);
 g+=T(x0,y0+52,'Parte de red: '+x.p+' bits',{c:KC.b,s:12,a:'start',b:1})+T(W-20,y0+52,'Parte de equipo: '+(32-x.p)+' bits',{c:KC.g,s:12,a:'end',b:1});
 g+=T(W/2,y0+80,'Máscara /'+x.p+' = '+NET.str(x.mask)+' · '+nf(x.hosts,0)+' equipos posibles',{s:12});
 return SV.svg(W,H,g,'Bits de la dirección '+NET.str(x.ip)+'/'+x.p)}
/* red doméstica: internet, router y dispositivos con su estado */
function casa(d){const W=620,n=d.devs.length,H=222;let g='';
 g+=`<ellipse cx="90" cy="60" rx="62" ry="30" fill="rgba(201,167,255,.14)" stroke="${KC.v}" stroke-width="2"/>`+T(90,65,'Internet',{c:KC.ln,b:1,s:13});
 g+=L(152,60,220,60,KC.v,2.5)+T(186,50,'fibra',{s:11});
 g+=box(220,34,150,54,'rgba(255,194,122,.14)',KC.acc)+T(295,56,'Router',{c:KC.ln,b:1,s:13})+T(295,74,d.router?NET.str(d.router.ip):'—',{c:KC.acc,s:12});
 const xs=i=>70+i*(W-140)/Math.max(1,n-1);
 d.devs.forEach((v,i)=>{const x=n===1?W/2:xs(i),c=ESTC[v.est]||KC.mu;
  g+=L(295,88,x,150,v.est==='sin red'?KC.r:KC.mu,1.5)+box(x-62,150,124,62,'rgba(10,21,36,.6)',c)+T(x,170,v.n,{c:KC.ln,b:1,s:12})+T(x,187,v.ip,{c:KC.mu,s:11})+T(x,203,v.est,{c,s:11,b:1})});
 return SV.svg(W,H,g,'Esquema de la red doméstica')}
/* modelo de capas TCP/IP */
function capas(){const W=560,H=230,c=[['Aplicación','HTTP(S), DNS, SMTP, IMAP, MQTT',KC.v],['Transporte','TCP (fiable) · UDP (rápido)',KC.b],['Internet (red)','IP: direcciones y encaminamiento',KC.acc],['Acceso a la red','Ethernet, Wi-Fi, fibra, 4G/5G',KC.g]];let g='';
 c.forEach((x,i)=>{const y=16+i*52;g+=box(20,y,520,44,'rgba(10,21,36,.5)',x[2])+T(40,y+27,x[0],{c:x[2],b:1,s:14,a:'start'})+T(520,y+27,x[1],{c:KC.ln,s:12,a:'end'})});
 return SV.svg(W,H,g,'Capas del modelo TCP/IP')}
/* cliente, DNS y servidor */
function cliente(){const W=600,H=190;let g='';
 g+=box(20,70,130,56,'rgba(108,196,255,.14)',KC.b)+T(85,95,'Cliente',{c:KC.ln,b:1,s:13})+T(85,113,'navegador o app',{s:11});
 g+=box(235,10,130,50,'rgba(201,167,255,.14)',KC.v)+T(300,32,'Servidor DNS',{c:KC.ln,b:1,s:13})+T(300,49,'nombre → IP',{s:11});
 g+=box(450,70,130,56,'rgba(126,232,180,.14)',KC.g)+T(515,95,'Servidor',{c:KC.ln,b:1,s:13})+T(515,113,'web, correo, vídeo',{s:11});
 g+=L(150,82,235,45,KC.v,1.8)+T(170,55,'1 ¿IP?',{s:11,c:KC.v})+L(150,112,450,112,KC.b,2)+T(300,104,'2 petición (paquetes)',{s:11,c:KC.b})+L(450,128,150,128,KC.g,2)+T(300,146,'3 respuesta',{s:11,c:KC.g});
 return SV.svg(W,H,g,'Funcionamiento cliente-servidor con DNS')}
/* barra de reparto de la conexión */
function barras(bajada,n){const W=600,H=150,x0=20,w=560,y=40;let g=box(x0,y,w,32,'rgba(10,21,36,.5)',KC.mu,4),acc=0;const tot=Math.max(bajada,NET.reparto(bajada,n).usado),cols=[KC.b,KC.g,KC.v,KC.acc,KC.r,KC.ln];
 let lx=x0;Object.keys(NET.SERV).forEach((k,i)=>{const v=(n[k]||0)*NET.SERV[k][1];if(!v)return;const ww=v/tot*w;g+=`<rect x="${f1(x0+acc)}" y="${y}" width="${f1(ww)}" height="32" fill="${cols[i]}" opacity=".75"/>`;acc+=ww;
  const nm=NET.SERV[k][0].replace(/ \(.*\)/,'');g+=`<rect x="${f1(lx)}" y="${y+66}" width="10" height="10" fill="${cols[i]}" opacity=".75"/>`+T(lx+14,y+75,nm,{s:11,a:'start'});lx+=nm.length*6.2+30});
 const xl=x0+bajada/tot*w;g+=L(xl,y-10,xl,y+42,KC.r,2.5)+T(xl,y-14,'contratado '+nf(bajada,0)+' Mbit/s',{s:11,c:KC.r,a:xl>W*.7?'end':'middle'});
 g+=T(x0,y+56,'0',{s:11,a:'start'})+T(x0+w,y+56,nf(tot,1)+' Mbit/s',{s:11,a:'end'});
 return SV.svg(W,H,g,'Reparto de la velocidad entre los servicios')}
/* cadena de un sistema IoT */
function cadena(){const W=620,H=120,c=[['Sensor','mide',KC.g],['Pasarela','Wi-Fi, BLE, LoRa',KC.b],['Nube','almacena',KC.v],['Panel','monitoriza y avisa',KC.acc]];let g='';
 c.forEach((x,i)=>{const xx=14+i*152;g+=box(xx,30,128,56,'rgba(10,21,36,.5)',x[2])+T(xx+64,54,x[0],{c:x[2],b:1,s:13})+T(xx+64,72,x[1],{s:11});if(i<3)g+=L(xx+128,58,xx+152,58,KC.ln,2)});
 return SV.svg(W,H,g,'Cadena de un sistema IoT')}
/* serie de lecturas de 24 h con el umbral de alarma */
function serie(s,umbral){const W=600,H=230,x0=46,y0=190,pw=530,ph=160,n=s.v.length;
 const lo=Math.floor(Math.min(s.min,umbral)-1),hi=Math.ceil(Math.max(s.max,umbral)+1),X=i=>x0+i/(n-1||1)*pw,Y=v=>y0-(v-lo)/(hi-lo)*ph;let g=L(x0,y0,x0+pw,y0,KC.mu,1.5)+L(x0,y0,x0,y0-ph,KC.mu,1.5);
 for(let h=0;h<=24;h+=6)g+=T(x0+h/24*pw,y0+16,h+' h',{s:11});
 for(let k=0;k<=4;k++){const v=lo+(hi-lo)*k/4;g+=T(x0-6,Y(v)+4,nf(v,0),{s:11,a:'end'})}
 g+=`<polyline fill="none" stroke="${KC.b}" stroke-width="2" points="${s.v.map((v,i)=>f1(X(i))+','+f1(Y(v))).join(' ')}"/>`;
 g+=s.v.map((v,i)=>v>umbral?`<circle cx="${f1(X(i))}" cy="${f1(Y(v))}" r="3.5" fill="${KC.r}"/>`:'').join('');
 g+=L(x0,Y(umbral),x0+pw,Y(umbral),KC.r,1.5).replace('/>',' stroke-dasharray="6 4"/>')+T(x0+pw,Y(umbral)-6,'umbral '+nf(umbral,1)+' ºC',{s:11,c:KC.r,a:'end'});
 g+=T(x0-6,18,'ºC',{s:12,a:'end'});
 return SV.svg(W,H,g,'Lecturas del sensor durante 24 horas')}
return {ipbits,casa,capas,cliente,barras,cadena,serie,
 ipbitsEj:()=>ipbits(NET.info([192,168,1,37],24)),
 casaEj:()=>casa(NET.diagnostico({ip:'192.168.1.1',p:24,ini:100,fin:199},[{n:'Portátil',modo:'dhcp'},{n:'Impresora',modo:'fija',ip:'192.168.1.20',gw:'192.168.1.1'},{n:'Cámara',modo:'fija',ip:'192.168.2.30',gw:'192.168.1.1'}])),
 barrasEj:()=>barras(100,{hd:2,uhd:1,llamada:2}),
 serieEj:()=>serie(NET.serie(96,21,4,24),24)}})();
