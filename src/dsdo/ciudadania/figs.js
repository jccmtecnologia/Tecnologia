/* ===== Figuras del laboratorio de ciudadanía digital ===== */
const FIG=(function(){
const T=SV.TX,L=SV.L;
const box=(x,y,w,h,fill,stroke,r=8,sw=1.5)=>`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const fl=(x1,y1,x2,y2,c)=>{const a=Math.atan2(y2-y1,x2-x1),p=s=>f1(x2-8*Math.cos(a)+s*4*Math.sin(a))+','+f1(y2-8*Math.sin(a)-s*4*Math.cos(a));return L(x1,y1,x2,y2,c,2)+`<polygon fill="${c}" points="${f1(x2)},${f1(y2)} ${p(1)} ${p(-1)}"/>`};
const BG='rgba(10,21,36,.5)';
/* vistas nuevas en cada ronda de reenvío */
function difusion(pasos,R){const W=560,H=230,x0=50,y0=190,w=480,h=150,n=pasos.length,max=Math.max(...pasos.map(p=>p.ven),1),bw=Math.min(50,w/n*.7);let g=L(x0,y0,x0+w,y0,KC.mu,1.5);
 pasos.forEach((p,i)=>{const x=x0+(i+.5)*w/n,bh=p.ven/max*h;g+=`<rect x="${f1(x-bw/2)}" y="${f1(y0-bh)}" width="${f1(bw)}" height="${f1(bh)}" rx="4" fill="${R>1?KC.r:R===1?KC.acc:KC.g}" opacity=".8"/>`+T(x,y0+16,String(p.paso),{s:11})+T(x,y0-bh-5,nf(p.ven,p.ven<10?1:0),{s:10,c:KC.ln})});
 g+=T(x0+w/2,y0+34,'ronda de reenvío',{s:11})+T(x0,22,'personas que lo ven en cada ronda · R = '+nf(R,2)+(R>1?' (crece)':R<1?' (se apaga)':' (se mantiene)'),{s:12,a:'start',c:R>1?KC.r:KC.g});
 return SV.svg(W,H,g,'Difusión de un bulo por rondas')}
/* árbol de reenvíos */
function cascada(){const W=560,H=200;let g='';const lv=[[280],[140,280,420],[70,120,170,230,280,330,390,440,490]];
 lv.forEach((xs,i)=>xs.forEach((x,j)=>{const y=30+i*70;if(i)g+=L(lv[i-1][Math.floor(j/3)],y-70+12,x,y-12,KC.mu,1.2);const sh=i===0||(i===1&&j!==1)||(i===2&&(j===0||j===4));g+=`<circle cx="${x}" cy="${y}" r="11" fill="${sh?KC.r:BG}" stroke="${sh?KC.r:KC.mu}" stroke-width="1.5"/>`}));
 g+=T(20,34,'origen',{s:11,a:'start',c:KC.ln})+T(20,104,'k = 3 contactos',{s:11,a:'start'})+T(20,174,'ronda 2',{s:11,a:'start'})+T(W-10,190,'● rojo: lo comparte · ○ lo ve pero no lo comparte',{s:11,a:'end'});
 return SV.svg(W,H,g,'Cascada de reenvíos de un bulo')}
/* espectro de licencias */
function ccEspectro(){const W=560,H=150,L_=[['CC0','dominio público',KC.g],['BY','',KC.g],['BY-SA','',KC.b],['BY-NC','',KC.acc],['BY-NC-SA','',KC.acc],['BY-ND','',KC.r],['BY-NC-ND','',KC.r],['©','todos los derechos',KC.v]];let g='';
 L_.forEach((l,i)=>{const x=10+i*68;g+=box(x,40,62,44,BG,l[2],8,2)+T(x+31,66,l[0],{s:l[0].length>6?10:12,b:1,c:l[2]})});
 g+=fl(20,108,540,108,KC.mu)+T(20,130,'más libertad para reutilizar',{s:11,a:'start',c:KC.g})+T(540,130,'más restricciones',{s:11,a:'end',c:KC.r})+T(44,28,'dominio público',{s:10,c:KC.g})+T(518,28,'reservados',{s:10,c:KC.v});
 return SV.svg(W,H,g,'De más libre a más restrictiva')}
/* iconos de una licencia */
function ccIconos(l){const W=560,H=120,E=[['BY','Atribución','cita a quien lo creó'],['NC','No comercial','sin uso comercial'],['ND','Sin derivadas','sin modificarla'],['SA','Compartir igual','misma licencia']];let g='';const tiene=CIU.elementos(l);
 E.forEach((e,i)=>{const x=20+i*135,on=tiene.includes(e[0]);g+=`<circle cx="${x+30}" cy="48" r="24" fill="${on?'rgba(255,194,122,.25)':BG}" stroke="${on?KC.acc:KC.mu}" stroke-width="2" opacity="${on?1:.45}"/>`+T(x+30,53,e[0],{s:13,b:1,c:on?KC.acc:KC.mu})+T(x+30,92,e[1],{s:11,c:on?KC.ln:KC.mu})+T(x+30,108,e[2],{s:10,c:KC.mu})});
 return SV.svg(W,H,g,'Elementos de la licencia '+CIU.nombreCC(l))}
/* ciclo de aprendizaje automático */
function cicloIA(){const W=560,H=150,P=[['Datos','ejemplos etiquetados',KC.b],['Entrenamiento','busca patrones',KC.g],['Modelo','reglas aprendidas',KC.acc],['Predicción','datos nuevos',KC.v]];let g='';
 P.forEach((p,i)=>{const x=14+i*138;g+=box(x,30,118,58,BG,p[2],8,2)+T(x+59,54,p[0],{s:13,b:1,c:p[2]})+T(x+59,74,p[1],{s:11});if(i<3)g+=fl(x+120,59,x+136,59,KC.ln)});
 g+=T(W/2,118,'si los datos tienen sesgos, el modelo los aprende y los repite',{s:12,c:KC.r})+T(W/2,138,'se evalúa con datos que no se usaron para entrenar',{s:11});
 return SV.svg(W,H,g,'Aprendizaje automático')}
/* puntuaciones por grupo con el umbral */
function puntuaciones(items,u){const W=560,H=216,x0=40,w=490,X=s=>x0+s*w;let g=L(x0,170,x0+w,170,KC.mu,1.2);
 for(let s=0;s<=1.0001;s+=.25)g+=T(X(s),188,nf(s,2),{s:10});
 ['A','B'].forEach((gr,j)=>{const y=j?120:60;g+=T(x0-8,y+4,gr,{s:13,b:1,a:'end',c:KC.ln});
  items.filter(x=>x.g===gr).forEach((x,i)=>{const yy=y+(x.real?-12:12),pr=x.s>=u,ok=pr===!!x.real;g+=x.real?`<rect x="${f1(X(x.s)-5)}" y="${f1(yy-5)}" width="10" height="10" fill="${ok?KC.g:KC.r}"/>`:`<circle cx="${f1(X(x.s))}" cy="${f1(yy)}" r="5" fill="${ok?KC.g:KC.r}"/>`})});
 g+=L(X(u),24,X(u),172,KC.acc,2.5)+T(X(u),18,'umbral '+nf(u,2),{s:11,c:KC.acc})+T(x0+w,210,'■ bulo real · ● mensaje legítimo · verde acierto · rojo error',{s:10,a:'end'});
 return SV.svg(W,H,g,'Puntuaciones del detector por grupo')}
/* matriz de confusión */
function matriz(m){const W=560,H=190,x0=190,y0=40,c=150,r=60;let g='';
 g+=T(x0+c,y0-14,'predicción del modelo',{s:12,c:KC.ln})+T(x0+c/2,y0+8,'bulo',{s:11})+T(x0+c*1.5,y0+8,'no bulo',{s:11})+T(x0-12,y0+20+r/2+4,'real: bulo',{s:11,a:'end'})+T(x0-12,y0+20+r*1.5+4,'real: no bulo',{s:11,a:'end'});
 [[m.tp,'VP',KC.g],[m.fn,'FN',KC.r],[m.fp,'FP',KC.r],[m.tn,'VN',KC.g]].forEach((q,i)=>{const x=x0+(i%2)*c,y=y0+20+Math.floor(i/2)*r;g+=box(x,y,c-6,r-6,BG,q[2],6,2)+T(x+(c-6)/2,y+24,q[1],{s:12,b:1,c:q[2]})+T(x+(c-6)/2,y+44,String(q[0]),{s:14,c:KC.ln})});
 return SV.svg(W,H,g,'Matriz de confusión')}
/* barras de la huella */
function barras(items,unidad){const W=560,H=30+items.length*36,max=Math.max(...items.map(i=>i[1]),1e-9),x0=170,w=300;let g='';
 items.forEach((it,i)=>{const y=14+i*36,bw=Math.max(2,it[1]/max*w);g+=T(x0-8,y+17,it[0],{s:12,a:'end',c:KC.ln})+`<rect x="${x0}" y="${y}" width="${f1(bw)}" height="22" rx="5" fill="${it[2]}" opacity=".8"/>`+T(x0+bw+6,y+16,nf(it[1],1)+' '+unidad,{s:11,a:'start'})});
 return SV.svg(W,H,g,'Huella de carbono por partidas')}
function huellaFig(h){return barras([['Vídeo en streaming',h.video,KC.b],['Correos',h.correos,KC.acc],['Fabricación del móvil',h.fabricacion,KC.v],['Total',h.total,KC.r]],'kg CO₂/año')}
return {difusion,cascada,ccEspectro,ccIconos,cicloIA,puntuaciones,matriz,barras,huellaFig,
 difusionEj:()=>{const d=CIU.difusion(5,.3,5);return difusion(d.pasos,d.R)},ccEj:()=>ccIconos('BY-NC-SA'),puntuacionesEj:()=>puntuaciones(CIU.DATOS.sesgado,.5),
 matrizEj:()=>matriz(CIU.evaluaIA('sesgado',.5).B),huellaEj:()=>huellaFig(CIU.huella({horasVideo:2,kwhVideo:.08,factor:150,correos:20,gCorreo:4,fabMovil:60,vida:3}))};
})();
