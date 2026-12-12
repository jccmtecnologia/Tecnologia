/* ===== Figuras del laboratorio de producción digital de contenidos ===== */
const FIG=(function(){
const T=SV.TX,L=SV.L;
const box=(x,y,w,h,fill,stroke,r=6,sw=1.5)=>`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const fl=(x1,y1,x2,y2,c)=>{const a=Math.atan2(y2-y1,x2-x1),p=(d,s)=>f1(x2-8*Math.cos(a)+s*4*Math.sin(a))+','+f1(y2-8*Math.sin(a)-s*4*Math.cos(a));return L(x1,y1,x2,y2,c,2)+`<polygon fill="${c}" points="${f1(x2)},${f1(y2)} ${p(0,1)} ${p(0,-1)}"/>`};
const BG='rgba(10,21,36,.5)';
/* cuadrícula de una hoja con una celda y un rango marcados */
function celdas(){const W=560,H=230,x0=60,y0=34,cw=78,rh=28;let g='';
 for(let c=0;c<6;c++)g+=box(x0+c*cw,y0-24,cw,22,'rgba(108,196,255,.12)',KC.mu,0,1)+T(x0+c*cw+cw/2,y0-8,'ABCDEF'[c],{s:12,b:1,c:KC.ln});
 for(let r=0;r<6;r++){g+=box(x0-36,y0+r*rh,34,rh,'rgba(108,196,255,.12)',KC.mu,0,1)+T(x0-19,y0+r*rh+18,String(r+1),{s:12,b:1,c:KC.ln});
  for(let c=0;c<6;c++){const enR=c>=1&&c<=3&&r>=1&&r<=3;g+=box(x0+c*cw,y0+r*rh,cw,rh,enR?'rgba(126,232,180,.16)':BG,enR?KC.g:KC.mu,0,1)}}
 g+=box(x0+cw,y0+2*rh,cw,rh,'rgba(255,194,122,.25)',KC.acc,0,2.5)+T(x0+cw*1.5,y0+2*rh+18,'B3',{s:12,b:1,c:KC.acc});
 g+=T(x0+cw*2.5,y0+6*rh+22,'rango B2:D4 (9 celdas)',{s:12,c:KC.g})+T(x0+cw*5,y0+6*rh+22,'celda activa B3',{s:12,c:KC.acc});
 return SV.svg(W,H,g,'Celdas, filas, columnas y rangos de una hoja de cálculo')}
/* copia de una fórmula: relativas frente a absolutas */
function referencias(){const W=560,H=200;let g='';
 g+=box(20,40,230,40,BG,KC.b)+T(135,65,'D2:  =B2*C2*(1+$F$2)',{s:13,c:KC.ln});
 g+=box(20,130,230,40,BG,KC.b)+T(135,155,'D3:  =B3*C3*(1+$F$2)',{s:13,c:KC.ln});
 g+=fl(135,82,135,126,KC.acc)+T(150,108,'copiar una fila abajo',{s:11,c:KC.acc,a:'start'});
 g+=box(300,30,240,60,'rgba(126,232,180,.10)',KC.g)+T(420,54,'B2 → B3 y C2 → C3',{s:12,c:KC.g,b:1})+T(420,74,'relativas: se mueven con la copia',{s:11});
 g+=box(300,110,240,60,'rgba(255,194,122,.10)',KC.acc)+T(420,134,'$F$2 → $F$2',{s:12,c:KC.acc,b:1})+T(420,154,'absoluta: el $ la deja fija',{s:11});
 return SV.svg(W,H,g,'Referencias relativas y absolutas al copiar una fórmula')}
/* tabla de una base de datos */
function tabla(){const W=560,H=210,x0=20,y0=40,cw=[60,190,90,70,90],F=['id','titulo','genero','anio','paginas'],R=[[1,'Bajo el puente de piedra','Novela',2019,312],[2,'Cuaderno de nubes','Poesía',2021,96],[3,'El faro de las mareas','Novela',2016,288]];let g='',x=x0;
 F.forEach((f,i)=>{g+=box(x,y0,cw[i],26,'rgba(108,196,255,.18)',KC.b,0,1)+T(x+cw[i]/2,y0+17,f,{s:12,b:1,c:KC.ln});x+=cw[i]});
 R.forEach((r,j)=>{x=x0;r.forEach((v,i)=>{g+=box(x,y0+26+j*26,cw[i],26,j===1?'rgba(255,194,122,.14)':BG,KC.mu,0,1)+T(x+cw[i]/2,y0+43+j*26,String(v),{s:11,c:KC.ln});x+=cw[i]})});
 g+=T(x0+cw[0]+cw[1]/2,y0-10,'campo (columna)',{s:11,c:KC.b})+fl(x0+cw[0]+cw[1]/2,y0-6,x0+cw[0]+cw[1]/2,y0+2,KC.b);
 g+=T(x0+cw.reduce((a,b)=>a+b)+6,y0+73,'← registro (fila)',{s:11,c:KC.acc,a:'start'});
 g+=T(x0+cw[0]/2,y0+130,'clave',{s:11,c:KC.g})+T(x0+cw[0]/2,y0+144,'primaria',{s:11,c:KC.g});
 g+=T(W/2,H-14,"SELECT titulo FROM libros WHERE genero = 'Novela' ORDER BY anio;",{s:11,c:KC.acc});
 return SV.svg(W,H,g,'Tabla de una base de datos: campos, registros y clave primaria')}
/* píxeles de una imagen ampliada */
function pixeles(){const W=560,H=200;let g='';const C=['#ff8a8a','#ffc27a','#7ee8b4','#6cc4ff','#c9a7ff','#dbe6f3'];
 for(let r=0;r<6;r++)for(let c=0;c<8;c++)g+=`<rect x="${30+c*22}" y="${30+r*22}" width="21" height="21" fill="${C[(r*3+c*2+(r*c)%3)%6]}" opacity=".85"/>`;
 g+=box(29,29,177,133,'none',KC.ln,0,1.5)+fl(210,95,280,95,KC.ln);
 g+=box(290,40,250,110,BG,KC.mu)+T(415,66,'1 píxel = 3 canales (R, G, B)',{s:12,c:KC.ln,b:1})+T(415,88,'8 bits por canal = 24 bits',{s:12})+T(415,108,'2²⁴ ≈ 16,7 millones de colores',{s:12})+T(415,130,'bytes = ancho · alto · bits / 8',{s:12,c:KC.acc});
 g+=T(118,186,'8 × 6 píxeles ampliados',{s:11});
 return SV.svg(W,H,g,'Una imagen de mapa de bits es una cuadrícula de píxeles')}
/* muestreo y cuantificación de una onda */
function muestreo(n=12,bits=3){const W=560,H=210,x0=40,y0=105,w=490,a=80,lv=Math.pow(2,bits);let g=L(x0,y0,x0+w,y0,KC.mu,1)+L(x0,y0-a-5,x0,y0+a+5,KC.mu,1);
 let p='';for(let i=0;i<=200;i++){const t=i/200;p+=`${f1(x0+t*w)},${f1(y0-a*Math.sin(2*Math.PI*t))} `}
 g+=`<polyline fill="none" stroke="${KC.b}" stroke-width="2" points="${p}"/>`;
 for(let i=0;i<=n;i++){const t=i/n,v=Math.sin(2*Math.PI*t),q=Math.round((v+1)/2*(lv-1))/(lv-1)*2-1,x=x0+t*w;g+=L(x,y0,x,y0-a*q,KC.acc,2)+`<circle cx="${f1(x)}" cy="${f1(y0-a*q)}" r="3.5" fill="${KC.acc}"/>`}
 g+=T(x0+w,y0+a+22,`${n} muestras por periodo · ${bits} bits = ${lv} niveles`,{s:11,a:'end'});
 return SV.svg(W,H,g,'Muestreo y cuantificación de un sonido')}
/* barras: sin comprimir frente a comprimido */
function barras(items,unidad){const W=560,H=40+items.length*38,max=Math.max(...items.map(i=>i[1]),1e-9),x0=150,w=330;let g='';
 items.forEach((it,i)=>{const y=20+i*38,bw=Math.max(2,it[1]/max*w);g+=T(x0-8,y+17,it[0],{s:12,a:'end',c:KC.ln})+`<rect x="${x0}" y="${y}" width="${f1(bw)}" height="24" rx="5" fill="${it[2]}" opacity=".8"/>`+T(x0+bw+6,y+17,it[3],{s:11,a:'start'})});
 return SV.svg(W,H,g,'Comparación de tamaños en '+unidad)}
/* pieza 3D en perspectiva caballera */
function pieza(f,d){const W=560,H=240,cx=260,cy=150;let g='';const s=Math.min(5,(f==='prisma'?150:f==='esfera'?70:85)/Math.max(...d.filter(x=>x>0),1));
 const ox=.5*Math.cos(Math.PI/4),oy=.5*Math.sin(Math.PI/4);
 if(f==='prisma'){const [l,a,h]=d.map(x=>x*s),P=(x,y,z)=>[cx-l/2+x+z*ox,cy+h/2-y-z*oy];
  const q=pts=>pts.map(p=>p.map(f1).join(',')).join(' ');
  g+=`<polygon points="${q([P(0,0,0),P(l,0,0),P(l,h,0),P(0,h,0)])}" fill="rgba(108,196,255,.25)" stroke="${KC.b}" stroke-width="2"/>`;
  g+=`<polygon points="${q([P(0,h,0),P(l,h,0),P(l,h,a),P(0,h,a)])}" fill="rgba(108,196,255,.15)" stroke="${KC.b}" stroke-width="2"/>`;
  g+=`<polygon points="${q([P(l,0,0),P(l,0,a),P(l,h,a),P(l,h,0)])}" fill="rgba(108,196,255,.10)" stroke="${KC.b}" stroke-width="2"/>`;
  g+=T(cx,cy+h/2+20,'largo '+nf(d[0],1)+' mm',{s:11})+T(cx-l/2-10,cy,'alto '+nf(d[2],1),{s:11,a:'end'})+T(cx+l/2+a*ox+8,cy+h/2-a*oy-8,'ancho '+nf(d[1],1),{s:11,a:'start'})}
 else if(f==='esfera'){const r=d[0]*s;g+=`<circle cx="${cx}" cy="${cy-20}" r="${f1(r)}" fill="rgba(108,196,255,.2)" stroke="${KC.b}" stroke-width="2"/><ellipse cx="${cx}" cy="${cy-20}" rx="${f1(r)}" ry="${f1(r*.3)}" fill="none" stroke="${KC.b}" stroke-dasharray="4 3"/>`+L(cx,cy-20,cx+r,cy-20,KC.acc,2)+T(cx+r/2,cy-26,'r = '+nf(d[0],1),{s:11,c:KC.acc})}
 else{const r=d[0]*s,h=(f==='tubo'?d[2]:d[1])*s,ri=f==='tubo'?d[1]*s:0,yt=cy-h/2,yb=cy+h/2,e=.28;
  if(f==='cono')g+=`<path d="M${f1(cx-r)},${f1(yb)} L${cx},${f1(yt)} L${f1(cx+r)},${f1(yb)}" fill="rgba(108,196,255,.2)" stroke="${KC.b}" stroke-width="2"/>`;
  else g+=`<path d="M${f1(cx-r)},${f1(yt)} L${f1(cx-r)},${f1(yb)} A${f1(r)},${f1(r*e)} 0 0 0 ${f1(cx+r)},${f1(yb)} L${f1(cx+r)},${f1(yt)}" fill="rgba(108,196,255,.2)" stroke="${KC.b}" stroke-width="2"/><ellipse cx="${cx}" cy="${f1(yt)}" rx="${f1(r)}" ry="${f1(r*e)}" fill="rgba(108,196,255,.15)" stroke="${KC.b}" stroke-width="2"/>`;
  if(ri>0)g+=`<ellipse cx="${cx}" cy="${f1(yt)}" rx="${f1(ri)}" ry="${f1(ri*e)}" fill="#0a1524" stroke="${KC.b}" stroke-width="2"/>`;
  g+=`<ellipse cx="${cx}" cy="${f1(yb)}" rx="${f1(r)}" ry="${f1(r*e)}" fill="none" stroke="${KC.b}" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  g+=L(cx,yb,cx+r,yb,KC.acc,2)+T(cx+r/2,yb+18,'r = '+nf(d[0],1),{s:11,c:KC.acc})+L(cx+r+14,yt,cx+r+14,yb,KC.g,1.5)+T(cx+r+20,cy,'h = '+nf(f==='tubo'?d[2]:d[1],1),{s:11,c:KC.g,a:'start'});
  if(ri>0)g+=T(cx,yt-r*e-8,'r interior = '+nf(d[1],1),{s:11})}
 g+=T(W/2,H-8,'medidas en mm (dibujo a escala reducida)',{s:10});
 return SV.svg(W,H,g,'Pieza 3D')}
/* línea de tiempo de una animación */
function linea(N,n,x0,x1){const W=560,H=170,a=30,w=500,pos=CONT.interp(x0,x1,n,N),px=v=>a+Math.max(0,Math.min(500,v))/500*w;let g=L(a,120,a+w,120,KC.mu,1.5);
 const paso=Math.max(1,Math.ceil(N/24));for(let i=0;i<=N;i+=paso)g+=L(a+i/N*w,114,a+i/N*w,126,KC.mu,1);
 g+=`<rect x="${f1(a-6)}" y="108" width="12" height="24" fill="${KC.acc}"/><rect x="${f1(a+w-6)}" y="108" width="12" height="24" fill="${KC.acc}"/>`+T(a,150,'clave 0',{s:11,c:KC.acc})+T(a+w,150,'clave '+N,{s:11,c:KC.acc});
 g+=L(a+n/N*w,100,a+n/N*w,136,KC.g,2.5)+T(Math.max(60,Math.min(W-60,a+n/N*w)),94,'fotograma '+n,{s:11,c:KC.g});
 g+=L(a,50,a+w,50,KC.mu,1).replace('/>',' stroke-dasharray="4 4"/>')+`<circle cx="${f1(px(x0))}" cy="50" r="10" fill="none" stroke="${KC.mu}" stroke-dasharray="3 3"/><circle cx="${f1(px(x1))}" cy="50" r="10" fill="none" stroke="${KC.mu}" stroke-dasharray="3 3"/><circle cx="${f1(px(pos))}" cy="50" r="12" fill="${KC.b}"/>`+T(Math.max(50,Math.min(W-50,px(pos))),28,'x = '+nf(pos,1)+' px',{s:11,c:KC.b});
 return SV.svg(W,H,g,'Interpolación entre fotogramas clave')}
/* del borrador a la publicación */
function publicar(){const W=560,H=130,P=[['Fuentes','buscar y citar',KC.b],['Crear','editar y exportar',KC.g],['Licencia','derechos y permisos',KC.acc],['Publicar','plataforma y público',KC.v]];let g='';
 P.forEach((p,i)=>{const x=14+i*138;g+=box(x,30,118,60,BG,p[2],8,2)+T(x+59,56,p[0],{s:13,b:1,c:p[2]})+T(x+59,76,p[1],{s:11});if(i<3)g+=fl(x+120,60,x+136,60,KC.ln)});
 g+=T(W/2,116,'revisa la privacidad, la accesibilidad (texto alternativo, subtítulos) y el formato antes de publicar',{s:11});
 return SV.svg(W,H,g,'Del borrador a la publicación')}
return {celdas,referencias,tabla,pixeles,muestreo,barras,pieza,linea,publicar,
 muestreoEj:()=>muestreo(12,3),compresionEj:()=>{const v=CONT.video(1920,1080,30,60,8);return barras([['Sin comprimir',CONT.mb(v.raw),KC.r,nf(CONT.mb(v.raw),2)+' MB'],['H.264 a 8 Mbit/s',CONT.mb(v.comp),KC.g,nf(CONT.mb(v.comp),2)+' MB']],'MB')},
 piezaEj:()=>pieza('cilindro',[20,40]),lineaEj:()=>linea(48,12,40,460)};
})();
