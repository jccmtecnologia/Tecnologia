/* ===== Figuras del laboratorio de tecnología sostenible (gráficas y esquemas SVG) ===== */
const FIG=(function(){
const T=SV.TX,L=SV.L,R=(x,y,w,h,f,s)=>`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(w,0))}" height="${f1(Math.max(h,0))}" rx="3" fill="${f}" stroke="${s||'none'}" stroke-width="1.5"/>`;
const AR=(x1,y1,x2,y2,c)=>{const a=Math.atan2(y2-y1,x2-x1),h=7;return L(x1,y1,x2,y2,c||KC.ln,1.8)+`<polygon points="${f1(x2)},${f1(y2)} ${f1(x2-h*Math.cos(a-.4))},${f1(y2-h*Math.sin(a-.4))} ${f1(x2-h*Math.cos(a+.4))},${f1(y2-h*Math.sin(a+.4))}" fill="${c||KC.ln}"/>`};
const BOX=(x,y,w,h,t,c,t2)=>R(x,y,w,h,(c||KC.b)+'22',c||KC.b)+T(x+w/2,y+h/2+(t2?-3:4),t,{s:12,c:KC.ln})+(t2?T(x+w/2,y+h/2+12,t2,{s:10}):'');
function nice(a,b){const span=b-a||1,st0=span/5,p=Math.pow(10,Math.floor(Math.log10(st0))),st=[1,2,2.5,5,10].map(k=>k*p).find(s=>s>=st0)||10*p,out=[];for(let v=Math.ceil(a/st-1e-9)*st;v<=b+1e-9;v+=st)out.push(Math.round(v/st)*st);return out}
/* barras horizontales: filas [{t, v, c, s}] con el valor máximo vmax */
function hbars(rows,o){
 const W=o.W||560,rh=o.rh||30,H=rows.length*rh+(o.top||10)+28,l=o.l||170,r=W-70,vmax=o.vmax||Math.max(1e-9,...rows.map(x=>x.v)),X=v=>l+v/vmax*(r-l);
 let g='';rows.forEach((x,i)=>{const y=(o.top||10)+i*rh;g+=T(l-8,y+rh/2+4,x.t,{a:'end',s:12,c:x.b?KC.acc:KC.ln,b:x.b})+R(l,y+5,X(Math.max(0,x.v))-l,rh-10,x.c||KC.b)+T(X(Math.max(0,x.v))+6,y+rh/2+4,x.s,{a:'start',s:11,c:x.b?KC.acc:KC.mu,b:x.b})});
 if(o.lim)g+=`<line x1="${f1(X(o.lim.v))}" y1="6" x2="${f1(X(o.lim.v))}" y2="${H-24}" stroke="${KC.r}" stroke-width="1.5" stroke-dasharray="5 4"/>`+T(X(o.lim.v),H-8,o.lim.t,{s:11,c:KC.r});
 if(o.xl)g+=T(W-8,H-8,o.xl,{a:'end',s:11});
 return SV.svg(W,H,g,o.lbl||'Gráfica de barras')}
/* ---------- Simulación 1: flujo de energía de la central ---------- */
function flujo(r,tipo){
 const W=560,H=210,l=30,w=500,p=r.Eprim>0?r.E/r.Eprim:0,REC={hidraulica:'Agua (potencial)',eolica:'Viento (cinética)',fotovoltaica:'Radiación solar',termica:'Combustible (química)'};
 let g=T(l,22,'Energía primaria: '+nf(r.Eprim,2)+' GWh/año · '+REC[tipo],{a:'start',s:12,c:KC.ln,b:1})+R(l,32,w,34,KC.acc+'55',KC.acc);
 g+=AR(l+w/2,72,l+w/2,96,KC.mu);
 g+=R(l,102,w*p,34,KC.g+'88',KC.g)+R(l+w*p,102,w*(1-p),34,KC.r+'44',KC.r);
 g+=T(l+Math.max(w*p/2,40),124,'Electricidad '+nf(p*100,1)+' %',{s:12,c:KC.ln,b:1});
 if(1-p>.12)g+=T(l+w*p+w*(1-p)/2,124,'Pérdidas '+nf((1-p)*100,1)+' %',{s:12,c:KC.ln});
 g+=T(l,160,'Electricidad: '+nf(r.E,2)+' GWh/año · factor de capacidad '+nf(r.fc*100,1)+' %',{a:'start',s:12,c:KC.g});
 g+=T(l,184,tipo==='termica'?'Emisiones: '+nf(r.co2,2)+' kt de CO₂ al año ('+nf(r.int,0)+' g/kWh)':'Sin emisiones directas de CO₂ en la operación',{a:'start',s:12,c:tipo==='termica'?KC.r:KC.mu});
 return SV.svg(W,H,g,'Flujo de energía de la central: primaria, electricidad y pérdidas')}
/* ---------- Simulación 2: curva de oferta escalonada ---------- */
const COL={eolica:KC.b,solar:KC.acc,nuclear:KC.v,hidraulica:'#4fd1c5',cogeneracion:KC.mu,ciclo:KC.r,carbon:'#8b6b5a'};
function oferta(r,D){
 const W=560,H=290,l=52,rr=W-14,t=16,b=H-70,qmax=Math.max(r.cap,D)*1.02,pmax=Math.max(60,...r.of.map(x=>x.p))*1.12,X=q=>l+q/qmax*(rr-l),Y=p=>b-p/pmax*(b-t);
 let g=L(l,b,rr,b,KC.mu,1)+L(l,b,l,t,KC.mu,1);
 nice(0,pmax).forEach(v=>{g+=L(l-3,Y(v),rr,Y(v),'rgba(169,186,203,.15)',1)+T(l-6,Y(v)+4,nf(v,0),{a:'end',s:10})});
 nice(0,qmax/1000).forEach(v=>{g+=L(X(v*1000),b,X(v*1000),b+3,KC.mu,1)+T(X(v*1000),b+15,nf(v,0),{s:10})});
 r.of.forEach(x=>{if(x.q>0)g+=R(X(x.desde),Y(x.p)-2,X(x.desde+x.q)-X(x.desde),Math.max(4,b-Y(x.p)+2),COL[x.k]+(x.cas>0?'aa':'33'),COL[x.k])});
 g+=`<line x1="${f1(X(D))}" y1="${t}" x2="${f1(X(D))}" y2="${b}" stroke="${KC.ln}" stroke-width="2" stroke-dasharray="5 4"/>`+T(X(D)>rr-80?X(D)-4:X(D)+4,t+10,'demanda',{a:X(D)>rr-80?'end':'start',s:11,c:KC.ln,b:1});
 if(r.precio!==null)g+=L(l,Y(r.precio),rr,Y(r.precio),KC.g,1.5)+T(l+6,Y(r.precio)-6,'precio '+nf(r.precio,2)+' €/MWh',{a:'start',s:11,c:KC.g,b:1});
 g+=T(rr,b+30,'energía ofertada acumulada (GW)',{a:'end',s:11})+T(l+4,t-4,'€/MWh',{a:'start',s:11});
 const leg=r.of.filter(x=>x.q>0);leg.forEach((x,i)=>{const y=H-22+Math.floor(i/4)*14;g+=R(l+(i%4)*125,y-8,10,8,COL[x.k])+T(l+14+(i%4)*125,y,x.n,{a:'start',s:10})});
 return SV.svg(W,H,g,'Curva de oferta escalonada del mercado y demanda de la hora')}
/* ---------- Simulación 2B: desglose de la factura ---------- */
function factura(r){
 return hbars([{t:'Potencia',v:r.tp,s:nf(r.tp,2)+' €',c:KC.v},{t:'Energía',v:r.te,s:nf(r.te,2)+' €',c:KC.b},{t:'Impuesto eléctrico',v:r.iee,s:nf(r.iee,2)+' €',c:KC.mu},{t:'Contador',v:r.alq,s:nf(r.alq,2)+' €',c:KC.mu},{t:'IVA',v:r.iva,s:nf(r.iva,2)+' €',c:KC.r},{t:'Total',v:r.total,s:nf(r.total,2)+' €',c:KC.acc,b:1}],{l:140,lbl:'Desglose de la factura mensual'})}
/* ---------- Simulación 3: coste acumulado de las lámparas ---------- */
function lamparas(o,r){
 const A=SOS.LAMP[o.a],B=SOS.LAMP[o.b],W=560,H=250,l=56,rr=W-16,t=18,b=H-40;
 const cum=(lp,E)=>{const p=[];for(let k=0;k<=10;k++){const h=o.h*365*k,rep=k===0?1:Math.ceil(h/lp.vida-1e-9)||1;p.push(E*o.pr*k+o.n*Math.max(1,rep)*lp.c)}return p};
 const ya=cum(A,r.EA),yb=cum(B,r.EB),ymax=Math.max(...ya,...yb)*1.08||1,X=k=>l+k/10*(rr-l),Y=v=>b-v/ymax*(b-t);
 let g=L(l,b,rr,b,KC.mu,1)+L(l,b,l,t,KC.mu,1);
 nice(0,ymax).forEach(v=>{g+=L(l-3,Y(v),rr,Y(v),'rgba(169,186,203,.15)',1)+T(l-6,Y(v)+4,nf(v,0),{a:'end',s:10})});
 for(let k=0;k<=10;k+=2)g+=T(X(k),b+15,String(k),{s:10});
 const pl=(y,c)=>`<polyline points="${y.map((v,k)=>f1(X(k))+','+f1(Y(v))).join(' ')}" fill="none" stroke="${c}" stroke-width="2.5"/>`;
 g+=pl(ya,KC.r)+pl(yb,KC.g)+T(rr,H-8,'años',{a:'end',s:11})+T(l+4,t-4,'€ acumulados',{a:'start',s:11});
 g+=L(l+10,H-12,l+28,H-12,KC.r,3)+T(l+32,H-8,A.n,{a:'start',s:11,c:KC.r})+L(l+200,H-12,l+218,H-12,KC.g,3)+T(l+222,H-8,B.n,{a:'start',s:11,c:KC.g});
 return SV.svg(W,H,g,'Coste acumulado de las dos opciones de iluminación en 10 años')}
/* ---------- Simulación 4A: comprobaciones del circuito ---------- */
function circuito(r){
 return hbars([{t:'Intensidad / PIA',v:r.I/r.pia*100,s:nf(r.I/r.pia*100,1)+' %',c:r.okI?KC.g:KC.r},{t:'Caída / límite 3 %',v:r.pct/3*100,s:nf(r.pct/3*100,1)+' %',c:r.okU?KC.g:KC.r},{t:'Sección mínima / usada',v:r.smin/r.S*100,s:nf(r.smin/r.S*100,1)+' %',c:r.okS?KC.g:KC.r}],{l:170,vmax:Math.max(150,r.I/r.pia*110,r.pct/3*110,r.smin/r.S*110),lim:{v:100,t:'100 %: límite'},lbl:'Comprobaciones del circuito frente a sus límites'})}
/* ---------- Simulación 4B: comparación de sistemas ---------- */
function clima(todos,sel){
 const W=560,rows=todos.length,rh=42,H=rows*rh+40,l=190,mid=(W-l)/2,cm=Math.max(...todos.map(x=>x.coste))||1,em=Math.max(...todos.map(x=>x.co2))||1;
 let g=T(l+mid/2-10,16,'Coste (€/año)',{s:11,c:KC.acc,b:1})+T(l+mid+mid/2-10,16,'Emisiones (kg CO₂/año)',{s:11,c:KC.r,b:1});
 todos.forEach((x,i)=>{const y=26+i*rh,b=x.k===sel;g+=T(l-8,y+rh/2+4,x.n.replace(/ \(.*\)/,''),{a:'end',s:11,c:b?KC.acc:KC.ln,b})+R(l,y+8,(mid-50)*x.coste/cm,rh-16,KC.acc+(b?'':'66'))+T(l+(mid-50)*x.coste/cm+4,y+rh/2+4,nf(x.coste,0),{a:'start',s:10})+R(l+mid,y+8,(mid-50)*x.co2/em,rh-16,KC.r+(b?'':'66'))+T(l+mid+(mid-50)*x.co2/em+4,y+rh/2+4,nf(x.co2,0),{a:'start',s:10})});
 return SV.svg(W,H,g,'Coste y emisiones de cada sistema de calefacción y agua caliente')}
/* ---------- Simulación 5: producción y consumo mensuales ---------- */
function meses(r,C){
 const W=560,H=250,l=50,rr=W-14,t=18,b=H-44,M='EFMAMJJASOND',P=SOS.MES_PROD.map(x=>r.prod*x/100),Cs=SOS.MES_CONS.map(x=>C*x/100),ym=Math.max(...P,...Cs)*1.1||1,bw=(rr-l)/12,Y=v=>b-v/ym*(b-t);
 let g=L(l,b,rr,b,KC.mu,1)+L(l,b,l,t,KC.mu,1);
 nice(0,ym).forEach(v=>{g+=L(l-3,Y(v),rr,Y(v),'rgba(169,186,203,.15)',1)+T(l-6,Y(v)+4,nf(v,0),{a:'end',s:10})});
 P.forEach((v,i)=>{g+=R(l+i*bw+4,Y(v),bw-8,b-Y(v),KC.acc+'aa')+T(l+i*bw+bw/2,b+14,M[i],{s:10})});
 g+=`<polyline points="${Cs.map((v,i)=>f1(l+i*bw+bw/2)+','+f1(Y(v))).join(' ')}" fill="none" stroke="${KC.b}" stroke-width="2.5"/>`;
 g+=R(l+10,H-16,12,8,KC.acc)+T(l+26,H-8,'producción fotovoltaica',{a:'start',s:11})+L(l+200,H-12,l+218,H-12,KC.b,3)+T(l+222,H-8,'consumo de la vivienda',{a:'start',s:11})+T(l+4,t-4,'kWh/mes',{a:'start',s:11});
 return SV.svg(W,H,g,'Producción fotovoltaica y consumo de la vivienda mes a mes')}
/* ---------- Figuras de la teoría ---------- */
function cadena(){
 const W=560,H=120;let g='';
 [['Fuente primaria','carbón, sol, viento…',KC.acc],['Transformación','central eléctrica',KC.v],['Transporte','alta tensión',KC.b],['Distribución','media y baja',KC.b],['Uso final','luz, calor, movimiento',KC.g]].forEach((x,i)=>{g+=BOX(8+i*111,36,96,48,x[0],x[2],x[1]);if(i<4)g+=AR(104+i*111,60,118+i*111,60,KC.mu)});
 g+=T(W/2,22,'En cada paso hay pérdidas: η total = η₁ · η₂ · η₃ · …',{s:12,c:KC.ln,b:1})+T(W/2,108,'La energía se conserva, pero se degrada en calor',{s:11});
 return SV.svg(W,H,g,'Cadena energética desde la fuente primaria hasta el uso final')}
function sistema(){
 const W=560,H=150;let g='';
 const N=[['Generación','centrales',20,KC.acc],['Subestación','eleva a 220–400 kV',130,KC.v],['Transporte','red de alta tensión',240,KC.b],['Distribución','media y baja tensión',350,KC.b],['Consumo','230 V en la vivienda',460,KC.g]];
 N.forEach((x,i)=>{g+=BOX(x[2],50,92,50,x[0],x[3],x[1]);if(i<4)g+=AR(x[2]+92,75,N[i+1][2],75,KC.mu)});
 g+=T(W/2,28,'Operador del sistema: equilibra producción y consumo segundo a segundo',{s:12,c:KC.ln,b:1})+T(W/2,128,'Mercado: las comercializadoras compran la energía y la venden a los consumidores',{s:11});
 return SV.svg(W,H,g,'Sistema eléctrico: generación, transporte, distribución y consumo')}
function cuadro(){
 const W=560,H=210;let g=BOX(20,80,80,44,'ICP / IGA',KC.acc,'general')+AR(100,102,126,102,KC.mu)+BOX(126,80,80,44,'ID 30 mA',KC.v,'diferencial')+AR(206,102,232,102,KC.mu);
 [['C1','10 A · 1,5 mm²','iluminación'],['C2','16 A · 2,5 mm²','tomas'],['C3','25 A · 6 mm²','cocina y horno'],['C4','20 A · 4 mm²','lavadora, termo'],['C5','16 A · 2,5 mm²','baño y cocina']].forEach((x,i)=>{const y=14+i*38;g+=L(232,102,250,y+16,KC.mu,1.5)+BOX(250,y,64,32,x[0],KC.b)+T(322,y+14,x[1],{a:'start',s:11,c:KC.ln})+T(322,y+27,x[2],{a:'start',s:10})});
 g+=T(20,190,'Cada circuito lleva su PIA; el diferencial protege a las personas y la toma de tierra deriva las fugas.',{a:'start',s:11});
 return SV.svg(W,H,g,'Cuadro general de una vivienda con electrificación básica')}
function etiqueta(){
 const W=560,H=200,C=['#2e9e4f','#5db547','#b6d33d','#f2e530','#f2b22e','#e8722c','#d9332a'];let g='';
 'ABCDEFG'.split('').forEach((k,i)=>{const w=120+i*40,y=10+i*26;g+=`<polygon points="20,${y} ${20+w},${y} ${32+w},${y+11} ${20+w},${y+22} 20,${y+22}" fill="${C[i]}"/>`+T(30,y+16,k,{a:'start',s:13,c:'#10233a',b:1})});
 g+=T(400,60,'Más eficiente',{s:12,c:KC.g,b:1})+T(400,150,'Menos eficiente',{s:12,c:KC.r,b:1})+AR(400,70,400,136,KC.mu);
 return SV.svg(W,H,g,'Escala de la etiqueta energética, de la A a la G')}
function eolica(){
 const W=560,H=230,l=50,rr=W-14,t=16,b=H-36,X=v=>l+v/28*(rr-l),Y=p=>b-p/3.4*(b-t),pts=[];
 for(let v=0;v<=28;v+=.25){const Pv=0.5*1.225*Math.PI*100*100/4*v**3/1e6,p=(v>=3&&v<=25)?Math.min(.4*Pv,3):0;pts.push([X(v),Y(p)])}
 let g=L(l,b,rr,b,KC.mu,1)+L(l,b,l,t,KC.mu,1);[0,1,2,3].forEach(p=>{g+=L(l-3,Y(p),rr,Y(p),'rgba(169,186,203,.15)',1)+T(l-6,Y(p)+4,String(p),{a:'end',s:10})});[0,5,10,15,20,25].forEach(v=>{g+=T(X(v),b+15,String(v),{s:10})});
 g+=`<polyline points="${pts.map(p=>f1(p[0])+','+f1(p[1])).join(' ')}" fill="none" stroke="${KC.b}" stroke-width="2.5"/>`;
 g+=T(X(3),Y(.35),'arranque 3 m/s',{s:10,a:'start'})+T(X(25),Y(3.15),'parada 25 m/s',{s:10,a:'end'})+T(X(15),Y(3.15),'potencia nominal',{s:10})+T(rr,H-4,'v (m/s)',{a:'end',s:11})+T(l+4,t-4,'P (MW)',{a:'start',s:11});
 return SV.svg(W,H,g,'Curva de potencia de un aerogenerador de 100 m de diámetro y 3 MW')}
const flujoEj=()=>flujo(SOS.central({tipo:'termica',comb:'gas',P:400,eta:.55,horas:3000}),'termica'),ofertaEj=()=>oferta(SOS.casacion({D:44000,viento:.35,sol:.4,gas:35,co2:70}),44000),mesesEj=()=>meses(SOS.autoconsumo({kw:3,he:1500,C:3500,s:.45,pc:.15,pe:.05,ci:1200}),3500);
return {flujoEj,ofertaEj,mesesEj,nice,hbars,flujo,oferta,factura,lamparas,circuito,clima,meses,cadena,sistema,cuadro,etiqueta,eolica}})();
