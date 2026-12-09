/* ===== Figuras del laboratorio de mecanismos (esquemas SVG) ===== */
const FIG=(function(){
const T=SV.TX,L=SV.L,PI=Math.PI;
const cw='↻',ccw='↺';
/* rueda dentada de z dientes: radio primitivo r, centrada en (cx,cy), con un diente centrado en el ángulo rot */
function gear(cx,cy,z,r,rot,col,fill,deg){
 const h=Math.max(4,Math.min(9,r*.2)),st=2*PI/z;let d='';
 for(let k=0;k<z;k++){const a=rot+k*st;
  [[r-h/2,a-st*.30],[r+h/2,a-st*.17],[r+h/2,a+st*.17],[r-h/2,a+st*.30]].forEach((p,j)=>{d+=(k===0&&j===0?'M':'L')+f1(cx+p[0]*Math.cos(p[1]))+' '+f1(cy+p[0]*Math.sin(p[1]))+' '})}
 return `<g${deg==null?'':` data-ang="${(+deg).toFixed(2)}"`}><path d="${d}Z" fill="${fill||'rgba(108,196,255,.12)'}" stroke="${col||KC.b}" stroke-width="2" stroke-linejoin="round"/></g><circle cx="${f1(cx)}" cy="${f1(cy)}" r="3" fill="${col||KC.b}"/>`}
const DEG=180/PI;
/* Poleas y correa: radios y distancia entre ejes a escala (px por mm común); ph = giro de la motriz en rad */
function poleas(d1,d2,n1,n2,C,ph){
 C=C||400;ph=ph||0;
 const H=250,cy=125,sc=Math.min(.75,216/Math.max(d1,d2)),r1=d1/2*sc,r2=d2/2*sc,D=C*sc,X1=Math.max(40+r1,70),X2=X1+D,W=Math.max(560,X2+r2+30);
 const s=(r1-r2)/D,c=Math.sqrt(1-s*s);
 const a=[X1+r1*s,cy-r1*c],b=[X2+r2*s,cy-r2*c],cc=[X2+r2*s,cy+r2*c],dd=[X1+r1*s,cy+r1*c];
 const large2=s<0?1:0,large1=s>0?1:0;
 const dash=ph!==0?` stroke-dasharray="14 9" stroke-dashoffset="${f1(-ph*r1)}"`:'';
 const belt=`<path d="M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])} A${f1(r2)} ${f1(r2)} 0 ${large2} 1 ${f1(cc[0])} ${f1(cc[1])} L${f1(dd[0])} ${f1(dd[1])} A${f1(r1)} ${f1(r1)} 0 ${large1} 1 ${f1(a[0])} ${f1(a[1])}Z" fill="none" stroke="${KC.acc}" stroke-width="3"${dash}/>`;
 const pul=(x,r,ang)=>{let sp='';for(let k=0;k<3;k++){const q=ang+k*2*PI/3;sp+=L(x,cy,x+r*.8*Math.cos(q),cy+r*.8*Math.sin(q),KC.b,2)}
  return `<circle cx="${f1(x)}" cy="${cy}" r="${f1(r)}" fill="rgba(108,196,255,.12)" stroke="${KC.b}" stroke-width="2"/><g data-ang="${(ang*DEG).toFixed(2)}">${sp}</g><circle cx="${f1(x)}" cy="${cy}" r="${f1(Math.max(r*.12,4))}" fill="${KC.b}"/>`};
 const ay=cy+Math.max(r1,r2)*0+0;
 const dim=`<line x1="${f1(X1)}" y1="${ay}" x2="${f1(X2)}" y2="${ay}" stroke="${KC.mu}" stroke-width="1" stroke-dasharray="5 4"/>`+L(X1,ay-7,X1,ay+7,KC.mu,1)+L(X2,ay-7,X2,ay+7,KC.mu,1)+T((X1+X2)/2,ay-8,'C = '+nf(C,0)+' mm',{s:12,c:KC.acc,b:1});
 const g=belt+dim+pul(X1,r1,ph)+pul(X2,r2,ph*d1/d2)+T(X1,cy-r1-8,cw,{s:18,c:KC.ln})+T(X2,cy-r2-8,cw,{s:18,c:KC.ln})+
  T(14,H-12,'Motriz · D₁ = '+nf(d1,0)+' mm · '+nf(n1,0)+' rpm',{s:11,c:KC.g,a:'start'})+T(W-14,H-12,'Conducida · D₂ = '+nf(d2,0)+' mm · '+nf(n2,0)+' rpm',{s:11,c:KC.r,a:'end'});
 return SV.svg(W,H,g,'Dos poleas unidas por una correa a una distancia entre ejes de '+nf(C,0)+' mm')}
/* Par de engranajes: tamaños proporcionales al número de dientes; ph = giro de la motriz en rad; a = distancia entre ejes (mm), opcional */
function engr(z1,z2,ph,a){
 ph=ph||0;
 const W=560,H=280,cy=150,k=Math.min(105/Math.max(z1,z2),(W-60)/(2*(z1+z2))),r1=z1*k,r2=z2*k,x1=(W-(r1+r2)-r1-r2)/2+r1,x2=x1+r1+r2;
 let dim='';
 if(a!=null){const yd=cy-Math.max(r1,r2)-22;dim=L(x1,yd-6,x1,cy,KC.mu,1)+L(x2,yd-6,x2,cy,KC.mu,1)+L(x1,yd,x2,yd,KC.acc,2)+T((x1+x2)/2,yd-8,'a = '+nf(a,1)+' mm',{s:12,c:KC.acc,b:1})}
 const g=dim+gear(x1,cy,z1,r1,ph,KC.b,null,ph*DEG)+gear(x2,cy,z2,r2,PI+PI/z2-ph*z1/z2,KC.r,'rgba(255,138,138,.10)',-ph*z1/z2*DEG)+T(x1,cy+4,cw,{s:Math.max(14,Math.min(26,r1)),c:KC.ln})+T(x2,cy+4,ccw,{s:Math.max(14,Math.min(26,r2)),c:KC.ln})+
  T(x1,cy+r1+22,'z₁ = '+z1+' (motriz)',{s:12,c:KC.g})+T(x2,cy+r2+22,'z₂ = '+z2+' (conducida)',{s:12,c:KC.acc});
 return SV.svg(W,H,g,'Par de engranajes de '+z1+' y '+z2+' dientes')}
/* Tren compuesto: z = [z₁,z₂,z₃,z₄,…] por parejas; la conducida de una etapa y la motriz de la siguiente comparten eje */
function tren(z,ph){
 ph=ph||0;
 const W=560,H=250,cy=118,K=1,k=Math.min(2.6,105/Math.max(...z),500/(z.reduce((a,b)=>a+b,0)*1.0+Math.max(z[0],z[z.length-1])));
 let x=30+z[0]*k,xs=[];const col=[KC.b,KC.r,KC.g,KC.v,KC.acc,KC.b];let g='',lab='',sense=true;
 for(let j=0;j<z.length;j++){
  if(j===0)xs.push(x);else if(j%2===1)xs.push(xs[j-1]+(z[j-1]+z[j])*k);else xs.push(xs[j-1]);}
 /* primero las conducidas (más al fondo) y después las motrices */
 const order=[...z.keys()].sort((a,b)=>(a%2===1?0:1)-(b%2===1?0:1)||a-b);
 const fi=[ph];for(let j=1;j<z.length;j++)fi.push(j%2===1?-fi[j-1]*z[j-1]/z[j]:fi[j-1]);
 order.forEach(j=>{const r=z[j]*k;g+=gear(xs[j],cy,z[j],r,(j%2===1?PI+PI/z[j]:0)+fi[j],col[j%6],j%2===1?'rgba(255,138,138,.09)':'rgba(108,196,255,.16)',fi[j]*DEG)});
 for(let j=2;j<z.length;j+=2)g+=`<line x1="${f1(xs[j])}" y1="${cy}" x2="${f1(xs[j-1])}" y2="${cy}" stroke="${KC.ln}" stroke-width="5" opacity=".7"/>`;
 z.forEach((q,j)=>{const up=j%2===1;lab+=T(xs[j],Math.min(H-26,Math.max(14,cy+(up?-1:1)*(z[j]*k+16))),'z'+'₁₂₃₄₅₆₇₈'[j]+' = '+q,{s:11,c:col[j%6]})});
 const ex=(i=>nf(i,3))(z.reduce((a,q,j)=>j%2===0?a*q:a/q,1));
 return SV.svg(W,H,g+lab+T(W/2,H-8,'i = '+z.filter((q,j)=>j%2===0).join('·')+' / ('+z.filter((q,j)=>j%2===1).join('·')+') = '+ex,{s:12,c:KC.acc}),'Tren de engranajes compuesto')}
/* Tornillo sin fin y corona; ph = giro del tornillo en rad */
function sinfin(e,Z,ph){
 ph=ph||0;
 const W=560,H=250,cx=280,cy=95,r=70,zc=Math.min(Z,44),wr=-ph*e/Z;
 let g=gear(cx,cy,zc,r,PI/2+wr,KC.r,'rgba(255,138,138,.10)',wr*DEG);
 const y0=cy+r-6,h=34,x0=cx-130,x1=cx+130,hc=16,sh=(((ph/(2*PI))*hc)%hc+hc)%hc;
 g+=`<clipPath id="sfClip"><rect x="${x0}" y="${y0}" width="${x1-x0}" height="${h}" rx="6"/></clipPath><rect x="${x0}" y="${y0}" width="${x1-x0}" height="${h}" rx="6" fill="rgba(108,196,255,.14)" stroke="${KC.b}" stroke-width="2"/><g clip-path="url(#sfClip)" data-ang="${(ph*DEG).toFixed(2)}">`;
 for(let x=x0-hc+sh;x<x1;x+=hc)g+=L(x,y0,x+hc*.6,y0+h,KC.b,1.6);
 g+='</g>'+T(cx,cy+4,'Corona',{s:12,c:KC.ln})+T(cx,y0+h+18,'Tornillo sin fin · '+e+(e===1?' entrada':' entradas'),{s:12,c:KC.g})+T(cx+r+18,cy+4,'Z = '+Z,{s:12,a:'start',c:KC.acc})+T(x1+10,y0+h/2+4,'→ n',{s:12,a:'start',c:KC.mu})+
  T(W/2,H-8,'Los ejes se cruzan a 90º · i = '+e+' / '+Z+' = '+nf(e/Z,4),{s:12,c:KC.acc});
 return SV.svg(W,H,g,'Tornillo sin fin y corona')}
/* Piñón y cremallera; ph = giro del piñón en rad (horario): la cremallera avanza r·ph hacia la izquierda */
function cremallera(z,ph){
 ph=ph||0;
 const W=560,H=230,zc=Math.min(Math.max(z,8),24),r=52,cx=250,cy=80,p=2*PI*r/zc,ry=cy+r+2,sh=((-ph*r)%p+p)%p;
 let g=gear(cx,cy,zc,r,PI/2+ph,KC.b,null,ph*DEG)+`<clipPath id="crClip"><rect x="40" y="${ry}" width="480" height="40"/></clipPath><rect x="40" y="${ry+8}" width="480" height="26" fill="rgba(255,194,122,.12)" stroke="${KC.acc}" stroke-width="2"/><g clip-path="url(#crClip)" data-x="${f1(-ph*r)}">`;
 for(let x=40+p*.15+sh-p;x<520;x+=p)g+=`<path d="M${f1(x)} ${ry+8} l${f1(p*.15)} -8 l${f1(p*.4)} 0 l${f1(p*.15)} 8" fill="none" stroke="${KC.acc}" stroke-width="2"/>`;
 g+='</g>'+T(cx,cy+4,cw,{s:22,c:KC.ln})+T(cx,ry+54,'Cremallera: avanza π·m·z por vuelta',{s:12,c:KC.acc})+T(480,ry+28,'← v',{s:14,c:KC.g,b:1})+T(cx-r-14,cy+4,'z = '+z,{s:12,a:'end',c:KC.g});
 return SV.svg(W,H,g,'Piñón y cremallera')}
/* Tornillo y tuerca; ph = giro del tornillo en rad. La tuerca avanza paso·entradas por vuelta y rebota en los extremos */
function tornillo(p,e,ph){
 ph=ph||0;
 const W=560,H=200,y=70,h=40,ps=Math.max(10,Math.min(34,p*7)),T0=320,u=185+ph/(2*PI)*ps*e,m=((u%(2*T0))+2*T0)%(2*T0),nx=65+(m<T0?m:2*T0-m),dir=m<T0?1:-1,sh=(((nx-250)%ps)+ps)%ps;
 let g=`<clipPath id="toClip"><rect x="60" y="${y}" width="420" height="${h}"/></clipPath><rect x="60" y="${y}" width="420" height="${h}" rx="4" fill="rgba(108,196,255,.12)" stroke="${KC.b}" stroke-width="2"/><g clip-path="url(#toClip)" data-ang="${(ph*DEG).toFixed(2)}">`;
 for(let x=70-ps+sh;x<480;x+=ps)g+=L(x,y,x+ps*.5,y+h,KC.b,1.4);
 g+=`</g><rect data-nx="${f1(nx)}" x="${f1(nx)}" y="${y-14}" width="90" height="${h+28}" rx="4" fill="rgba(255,194,122,.22)" stroke="${KC.acc}" stroke-width="2.5"/>`+T(nx+45,y+h/2+4,'Tuerca',{s:12,c:KC.ln,b:1})+
  `<path d="M${f1(nx+110)} ${y-24} l40 0 l-8 -8 m8 8 l-8 8" fill="none" stroke="${KC.g}" stroke-width="2.5" transform="${dir>0?'':'translate('+f1(2*(nx+130))+' 0) scale(-1 1)'}"/>`+T(nx+160,y-20,'v',{s:14,a:'start',c:KC.g,b:1})+
  T(W/2,y+h+40,'Avance por vuelta = paso × entradas = '+nf(p,1)+' × '+e+' = '+nf(p*e,1)+' mm',{s:12,c:KC.acc});
 return SV.svg(W,H,g,'Tornillo y tuerca')}
/* Biela-manivela: r, L en mm; th en grados */
function biela(r,Lb,th){
 const W=560,H=240,cx=70,cy=125,s=Math.min(420/(Lb+r),95/r),R=r*s,t=th*PI/180,px=cx+R*Math.cos(t),py=cy-R*Math.sin(t),x=r*Math.cos(t)+Math.sqrt(Lb*Lb-r*r*Math.sin(t)*Math.sin(t)),qx=cx+x*s;
 let g=`<circle cx="${cx}" cy="${cy}" r="${f1(R)}" fill="none" stroke="${KC.mu}" stroke-dasharray="4 4"/>`+L(cx,cy,px,py,KC.b,5)+L(px,py,qx,cy,KC.g,4)+
  `<circle cx="${cx}" cy="${cy}" r="6" fill="${KC.b}"/><circle cx="${f1(px)}" cy="${f1(py)}" r="5" fill="${KC.acc}"/><circle cx="${f1(qx)}" cy="${cy}" r="4" fill="${KC.g}"/>`+
  L(cx+(Lb-r)*s,cy-34,cx+(Lb-r)*s,cy+34,KC.mu,1)+L(cx+(Lb+r)*s,cy-34,cx+(Lb+r)*s,cy+34,KC.mu,1)+L(cx+(Lb-r)*s,cy+44,cx+(Lb+r)*s,cy+44,KC.acc,2)+T(cx+Lb*s,cy+62,'Carrera = 2r = '+nf(2*r,1)+' mm',{s:12,c:KC.acc})+
  `<rect x="${f1(qx-4)}" y="${cy-24}" width="46" height="48" rx="4" fill="rgba(126,232,180,.18)" stroke="${KC.g}" stroke-width="2"/>`+L(cx+(Lb-r)*s-30,cy-30,cx+(Lb+r)*s+60,cy-30,KC.mu,1.5)+L(cx+(Lb-r)*s-30,cy+30,cx+(Lb+r)*s+60,cy+30,KC.mu,1.5)+
  T(10,H-10,'Manivela r = '+nf(r,1)+' mm · biela L = '+nf(Lb,0)+' mm',{s:11,c:KC.b,a:'start'})+T(cx+(R+qx-cx)/2,cy-R-12,'θ = '+nf(th,0)+'º · x = '+nf(x,1)+' mm',{s:12,c:KC.ln});
 return SV.svg(W,H,g,'Mecanismo biela-manivela con la manivela a '+nf(th,0)+' grados')}
/* esquema general de transmisión: entrada → mecanismo → salida */
function relacion(){
 const bx=(x,w,t,s,c)=>`<rect x="${x}" y="40" width="${w}" height="62" rx="8" fill="rgba(255,255,255,.05)" stroke="${c}" stroke-width="2"/>`+T(x+w/2,66,t,{c:KC.ln,s:13,b:1})+T(x+w/2,88,s,{c:KC.mu,s:11});
 const g=bx(20,150,'Entrada','n₁ · M₁ · P₁',KC.acc)+L(170,71,210,71,KC.ln,2)+bx(210,140,'Mecanismo','i = n₂ / n₁',KC.b)+L(350,71,390,71,KC.ln,2)+bx(390,150,'Salida','n₂ = i·n₁ · M₂ = η·M₁/i',KC.g)+
  T(280,138,'P₂ = η·P₁ (si baja la velocidad, sube el par)',{c:KC.mu,s:12});
 return SV.svg(560,160,g,'Esquema de una transmisión de movimiento')}
/* Unión a cortadura con un pasador: n = 1 (simple, una sección resistente) o 2 (doble, dos secciones) */
function union(n){
 const pl=(y,h,c)=>`<rect x="150" y="${y}" width="260" height="${h}" rx="4" fill="rgba(255,255,255,.05)" stroke="${c}" stroke-width="2"/>`;
 let g='';
 if(n===2){g+=pl(34,26,KC.b)+pl(60,40,KC.acc)+pl(100,26,KC.b)+`<rect x="268" y="26" width="24" height="108" rx="3" fill="rgba(126,232,180,.25)" stroke="${KC.g}" stroke-width="2"/>`+
  L(40,80,150,80,KC.acc,3)+L(410,47,520,47,KC.b,3)+L(410,113,520,113,KC.b,3)+T(95,70,'F',{c:KC.acc,s:14,b:1})+T(465,37,'F/2',{c:KC.b,s:13,b:1})+T(465,131,'F/2',{c:KC.b,s:13,b:1})+T(280,150,'Doble cortadura: dos secciones',{c:KC.mu,s:12})}
 else{g+=pl(44,32,KC.b)+pl(76,32,KC.acc)+`<rect x="268" y="36" width="24" height="80" rx="3" fill="rgba(126,232,180,.25)" stroke="${KC.g}" stroke-width="2"/>`+
  L(40,92,150,92,KC.acc,3)+L(410,60,520,60,KC.b,3)+T(95,82,'F',{c:KC.acc,s:14,b:1})+T(465,50,'F',{c:KC.b,s:14,b:1})+T(280,140,'Cortadura simple: una sección',{c:KC.mu,s:12})}
 g+=T(280,20,'Pasador de diámetro d · τ = F / (n·A)',{c:KC.ln,s:12});
 return SV.svg(560,160,g,'Unión a cortadura con un pasador')}
return {poleas,engr,tren,sinfin,cremallera,tornillo,biela,relacion,union,unionEj:()=>union(2),trenEj:()=>tren([20,60,15,45]),poleasEj:()=>poleas(60,120,1500,750,400),biela0:()=>biela(30,100,50)}})();
