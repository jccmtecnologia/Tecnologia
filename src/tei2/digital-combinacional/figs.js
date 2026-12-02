/* ===== Figuras SVG de electrónica digital: puertas (ASA y DIN), circuitos, mapas de Karnaugh y displays =====
   Funciones puras (devuelven texto SVG). Las usan las simulaciones, la teoría, el banco y el PDF. */
const FIG=(function(){
const T=(x,y,s,o)=>SV.TX(x,y,s,o||{}),Ln=(...a)=>SV.L(...a),BG='#0a1524';
const ON=KC.g,OFF='#5b6f86',GC=['#ffc27a','#6cc4ff','#c9a7ff','#7ee8b4','#ff8a8a','#5eead4','#f0abfc','#fde68a'];
let STY='asa';
const setStyle=s=>{STY=s==='din'?'din':'asa'};
const INV={NOT:1,NAND:1,NOR:1,XNOR:1};
const DINL={AND:'&',NAND:'&',OR:'≥1',NOR:'≥1',XOR:'=1',XNOR:'=1',NOT:'1',BUF:'1'};
/* puerta con el cuerpo empezando en x y centrada en y · devuelve {s, ins:[[x,y]], out:[x,y], w, h} */
function gate(type,x,y,n,o={}){const sty=o.sty||STY,c=o.c||KC.ln,fill=o.fill||BG,one=type==='NOT'||type==='BUF';n=one?1:Math.max(2,n||2);
 const h=one?26:Math.max(30,14*n+8),L=one?30:42,top=y-h/2,ins=[],inv=!!INV[type];let s='';
 for(let i=0;i<n;i++)ins.push([x-12,one?y:top+(i+.5)*h/n]);
 if(sty==='din'){const W=34,H=one?30:h;s+=`<rect x="${x}" y="${y-H/2}" width="${W}" height="${H}" rx="2" fill="${fill}" stroke="${c}" stroke-width="2"/>`+T(x+W/2,y+5,DINL[type],{s:13,b:1,c});
  ins.forEach(p=>s+=Ln(p[0],p[1],x,p[1],c,1.8));const ox=x+W+(inv?8:0);if(inv)s+=`<circle cx="${x+W+4}" cy="${y}" r="4" fill="${fill}" stroke="${c}" stroke-width="1.8"/>`;
  s+=Ln(ox,y,ox+10,y,c,1.8);return {s,ins,out:[ox+10,y],w:W,h:H}}
 if(type==='AND'||type==='NAND'){const f=L-h/2;s+=`<path d="M${x} ${f1(top)} H${f1(x+f)} A${f1(h/2)} ${f1(h/2)} 0 0 1 ${f1(x+f)} ${f1(top+h)} H${x} Z" fill="${fill}" stroke="${c}" stroke-width="2"/>`;ins.forEach(p=>s+=Ln(p[0],p[1],x,p[1],c,1.8))}
 else if(type==='OR'||type==='NOR'||type==='XOR'||type==='XNOR'){const b=x-2;s+=`<path d="M${b} ${f1(top)} Q${x+12} ${y} ${b} ${f1(top+h)} Q${f1(x+L*.62)} ${f1(top+h)} ${x+L} ${y} Q${f1(x+L*.62)} ${f1(top)} ${b} ${f1(top)} Z" fill="${fill}" stroke="${c}" stroke-width="2"/>`;
  if(type==='XOR'||type==='XNOR')s+=`<path d="M${b-7} ${f1(top)} Q${x+5} ${y} ${b-7} ${f1(top+h)}" fill="none" stroke="${c}" stroke-width="2"/>`;
  ins.forEach(p=>{const t=(p[1]-top)/h,xb=b+28*t*(1-t)-(type==='XOR'||type==='XNOR'?7:0);s+=Ln(p[0],p[1],xb,p[1],c,1.8)})}
 else{s+=`<path d="M${x} ${f1(top)} L${x+L-8} ${y} L${x} ${f1(top+h)} Z" fill="${fill}" stroke="${c}" stroke-width="2"/>`+Ln(ins[0][0],y,x,y,c,1.8);
  const ex=type==='NOT'?x+L:x+L-8;if(type==='NOT')s+=`<circle cx="${x+L-4}" cy="${y}" r="4" fill="${fill}" stroke="${c}" stroke-width="1.8"/>`;
  return {s:s+Ln(ex,y,x+L+10,y,c,1.8),ins,out:[x+L+10,y],w:L,h}}
 const ox=x+L+(inv?8:0);if(inv)s+=`<circle cx="${x+L+4}" cy="${y}" r="4" fill="${fill}" stroke="${c}" stroke-width="1.8"/>`;s+=Ln(ox,y,ox+10,y,c,1.8);
 return {s,ins,out:[ox+10,y],w:L,h}}
/* ---------- circuito a partir de una lista de puertas (LG.net) con barras de entrada ----------
   o: {val: valores de la simulación por id, W, lbl, out: nombre de la salida} */
function circuit(N,vs,o={}){const G=N.G,by={};G.forEach(g=>by[g.id]=g);const val=o.val||null,col=id=>val?(val[id]?ON:OFF):KC.ln,wid=id=>val&&val[id]?2.6:1.8;
 const isIn=g=>g.type==='IN',isInv=g=>g.ins.length&&g.ins.every(i=>by[i].type==='IN'&&by[i].lbl===by[g.ins[0]].lbl)&&(g.type==='NOT'||((g.type==='NAND'||g.type==='NOR')&&g.ins.length===2));
 const outG=by[N.out];
 if(outG.type==='IN'&&(outG.lbl==='0'||outG.lbl==='1')){return SV.svg(260,90,T(130,50,`${o.out||'F'} = ${outG.lbl} (constante)`,{s:16,b:1,c:KC.acc}),'Función constante')}
 const ins=G.filter(isIn).filter(g=>g.lbl!=='0'&&g.lbl!=='1'),invs=G.filter(g=>!isIn(g)&&isInv(g)),rest=G.filter(g=>!isIn(g)&&!isInv(g));
 invs.sort((a,b)=>vs.indexOf(by[a.ins[0]].lbl)-vs.indexOf(by[b.ins[0]].lbl));const rx={},top=26;let x=26;ins.forEach(g=>{rx[g.id]=x;x+=26});const xn=x+4;if(invs.length)x=xn+70;invs.forEach(g=>{rx[g.id]=x;x+=26});
 const nInvH=invs.length?invs.length*40+10:0,y0=top+14+nInvH;
 const lev={},level=id=>{if(id in lev)return lev[id];const g=by[id];return lev[id]=(isIn(g)||isInv(g))?0:1+Math.max(...g.ins.map(level))};rest.forEach(g=>level(g.id));
 const maxL=Math.max(1,...rest.map(g=>lev[g.id])),cx=k=>x+34+(k-1)*120,pos={};
 for(let k=1;k<=maxL;k++){let yc=y0+20;rest.filter(g=>lev[g.id]===k).forEach(g=>{const hh=Math.max(30,14*Math.max(2,g.ins.length)+8);let yy;
  const srcs=g.ins.filter(i=>pos[i]);if(srcs.length)yy=Math.max(yc+hh/2,srcs.reduce((a,i)=>a+pos[i].out[1],0)/srcs.length);else yy=yc+hh/2;
  pos[g.id]=gate(g.type,cx(k),yy,g.ins.length,{});yc=yy+hh/2+18})}
 /* una variable que entra directamente en una puerta de nivel 2 o más va por un carril por debajo de las puertas, para no pisar otros cables */
 const longs=[];rest.forEach(g=>g.ins.forEach((src,i)=>{if(rx[src]!=null&&lev[g.id]>=2)longs.push(g.id+':'+i)}));
 const Hg=Math.max(...Object.values(pos).map(p=>p.out[1]+p.h/2),y0+60),H=Hg+24+longs.length*14;let s='';
 /* barras verticales de las variables y de sus negaciones */
 ins.forEach(g=>{s+=Ln(rx[g.id],top,rx[g.id],H-10,col(g.id),wid(g.id))+T(rx[g.id],top-8,g.lbl,{s:13,b:1,c:KC.acc})});
 invs.forEach((g,i)=>{const src=g.ins[0],yy=top+20+i*40;const P=gate(g.type,xn+14,yy,g.ins.length,{});
  s+=`<circle cx="${rx[src]}" cy="${yy}" r="3" fill="${col(src)}"/>`+P.ins.map(p=>Ln(rx[src],p[1],p[0],p[1],col(src),wid(src))).join('')+P.s;
  s+=Ln(P.out[0],yy,rx[g.id],yy,col(g.id),wid(g.id))+Ln(rx[g.id],yy,rx[g.id],H-10,col(g.id),wid(g.id))+T(rx[g.id]+3,H-1,`<tspan text-decoration="overline">${by[src].lbl}</tspan>`,{s:12,b:1,c:KC.acc})});
 /* puertas y conexiones */
 const gapUse={};
 rest.forEach(g=>{const P=pos[g.id];s+=P.s;g.ins.forEach((src,i)=>{const pin=P.ins[i],sg=by[src];
  if(rx[src]!=null&&lev[g.id]>=2){const k=lev[g.id],u=gapUse[k]=(gapUse[k]||0)+1,xm=pin[0]-8-((u-1)%6)*7,yl=Hg+12+longs.indexOf(g.id+':'+i)*14;
   s+=`<path d="M${rx[src]} ${f1(yl)} H${f1(xm)} V${f1(pin[1])} H${f1(pin[0])}" fill="none" stroke="${col(src)}" stroke-width="${wid(src)}"/><circle cx="${rx[src]}" cy="${f1(yl)}" r="3" fill="${col(src)}"/>`}
  else if(rx[src]!=null){s+=Ln(rx[src],pin[1],pin[0],pin[1],col(src),wid(src))+`<circle cx="${rx[src]}" cy="${f1(pin[1])}" r="3" fill="${col(src)}"/>`}
  else{const so=pos[src].out,k=lev[g.id],u=gapUse[k]=(gapUse[k]||0)+1,xm=pin[0]-8-((u-1)%6)*7;s+=`<path d="M${f1(so[0])} ${f1(so[1])} H${f1(xm)} V${f1(pin[1])} H${f1(pin[0])}" fill="none" stroke="${col(src)}" stroke-width="${wid(src)}"/>`}})});
 const fo=pos[N.out]?pos[N.out].out:[rx[N.out]||x,H/2],fv=val?val[N.out]:null,W=Math.max(o.W||0,fo[0]+70);
 if(!pos[N.out]&&rx[N.out]!=null){s+=Ln(rx[N.out],H/2,fo[0]+30,H/2,col(N.out),wid(N.out))}
 s+=Ln(fo[0],fo[1],fo[0]+26,fo[1],col(N.out),wid(N.out))+`<circle cx="${f1(fo[0]+38)}" cy="${f1(fo[1])}" r="10" fill="${fv==null?BG:fv?'#ffd54a':'#2a3546'}" stroke="${KC.ln}" stroke-width="1.6"/>`+T(fo[0]+38,fo[1]-16,o.out||'F',{s:13,b:1,c:KC.acc});
 return SV.svg(W,H,s,o.lbl||'Circuito lógico')}
/* ---------- mapa de Karnaugh ----------
   tt: tabla (0, 1 o 'x'); o: {groups:[cubos], sel: Set de mintérminos seleccionados, idx: mostrar índices} */
const GRAY=[0,1,3,2];
function kLayout(n){const rb=n===4?2:1,cb=n-rb,R=1<<rb,Cn=1<<cb,rg=rb===1?[0,1]:GRAY,cg=cb===1?[0,1]:GRAY;return {rb,cb,R,C:Cn,rg,cg,mk:(r,c)=>(rg[r]<<cb)|cg[c]}}
function kmap(n,vs,tt,o={}){const L=kLayout(n),cs=58,x0=78,y0=64,W=x0+L.C*cs+24,H=y0+L.R*cs+20;let s='';
 const rv=vs.slice(0,L.rb).join(''),cvv=vs.slice(L.rb).join('');
 s+=Ln(x0-46,y0-42,x0,y0,KC.mu,1.2)+T(x0-30,y0-6,rv,{s:13,b:1,c:KC.acc})+T(x0-8,y0-30,cvv,{s:13,b:1,c:KC.acc,a:'end'});
 const bin=(v,b)=>v.toString(2).padStart(b,'0');
 for(let c=0;c<L.C;c++)s+=T(x0+c*cs+cs/2,y0-10,bin(L.cg[c],L.cb),{s:13,b:1,c:KC.ln});
 for(let r=0;r<L.R;r++)s+=T(x0-12,y0+r*cs+cs/2+5,bin(L.rg[r],L.rb),{s:13,b:1,c:KC.ln,a:'end'});
 for(let r=0;r<L.R;r++)for(let c=0;c<L.C;c++){const k=L.mk(r,c),v=tt[k],sel=o.sel&&o.sel.has(k),cx=x0+c*cs,cy=y0+r*cs;
  s+=`<rect data-k="${k}" x="${cx}" y="${cy}" width="${cs}" height="${cs}" fill="${sel?'rgba(255,194,122,.28)':v===1?'rgba(126,232,180,.10)':'rgba(255,255,255,.03)'}" stroke="rgba(169,186,203,.45)" stroke-width="1.2" style="cursor:${o.edit?'pointer':'default'}"/>`;
  s+=T(cx+cs/2,cy+cs/2+7,v==='x'||v===2?'X':String(v),{s:20,b:1,c:v===1?KC.g:v===0?'#8ea2b8':KC.acc});
  if(o.idx!==false)s+=T(cx+5,cy+13,String(k),{s:9.5,a:'start',c:'#6f8299'})}
 (o.groups||[]).forEach((g,gi)=>{const rows=[],cols=[];for(let r=0;r<L.R;r++)if(Array.from({length:L.C},(_,c)=>L.mk(r,c)).some(k=>LG.has(g,k)))rows.push(r);for(let c=0;c<L.C;c++)if(Array.from({length:L.R},(_,r)=>L.mk(r,c)).some(k=>LG.has(g,k)))cols.push(c);
  const runs=(a,N)=>{if(a.length===N)return [[0,N-1]];const out=[];let st=a[0],pv=a[0];for(let i=1;i<a.length;i++){if(a[i]!==pv+1){out.push([st,pv]);st=a[i]}pv=a[i]}out.push([st,pv]);
   if(out.length>1&&out[0][0]===0&&out[out.length-1][1]===N-1)return out;return out};
  const ins=5+(gi%4)*3,colr=(g.c||GC[gi%GC.length]);
  runs(rows,L.R).forEach(rr=>runs(cols,L.C).forEach(cc=>{const xa=x0+cc[0]*cs+ins,ya=y0+rr[0]*cs+ins,w=(cc[1]-cc[0]+1)*cs-2*ins,h=(rr[1]-rr[0]+1)*cs-2*ins;
   s+=`<rect x="${xa}" y="${ya}" width="${w}" height="${h}" rx="14" fill="none" stroke="${colr}" stroke-width="2.6"${g.dash?' stroke-dasharray="6 4"':''} pointer-events="none"/>`}))});
 return SV.svg(W,H,s,o.lbl||'Mapa de Karnaugh')}
/* ---------- display de 7 segmentos (a…g) ---------- */
function seg7(on,o={}){const W=o.W||120,H=o.H||190,x=24,y=16,w=60,h=70,t=10;const S={a:[x+6,y,w-12,t],d:[x+6,y+2*h,w-12,t],g:[x+6,y+h,w-12,t],f:[x,y+6,t,h-6],b:[x+w-t,y+6,t,h-6],e:[x,y+h+6,t,h-6],c:[x+w-t,y+h+6,t,h-6]};
 let s=`<rect x="4" y="4" width="${W-8}" height="${H-8}" rx="10" fill="#060c14" stroke="rgba(169,186,203,.3)"/>`;
 for(const k in S){const r=S[k];s+=`<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" rx="4" fill="${on[k]?'#ff5d5d':'#2a1616'}"/>`;if(o.lbl)s+=T(r[0]+r[2]/2+(k==='f'||k==='e'?-12:k==='b'||k==='c'?12:0),r[1]+r[3]/2+4+(k==='a'?-12:k==='d'?14:0),k,{s:10,c:KC.mu})}
 return SV.svg(W,H,s,'Display de 7 segmentos')}
/* ---------- figuras de teoría ---------- */
function senales(){const W=540,H=200;let g='';const ax=(x0)=>Ln(x0,170,x0+230,170,KC.mu,1)+Ln(x0,30,x0,175,KC.mu,1);
 g+=ax(20)+ax(290);let d='';for(let i=0;i<=200;i++){const t=i/200;d+=(i?'L':'M')+f1(20+t*225)+' '+f1(110-55*Math.sin(t*2*Math.PI*1.5)-12*Math.sin(t*2*Math.PI*5))}
 g+=`<path d="${d}" fill="none" stroke="${KC.b}" stroke-width="2.4"/>`+T(135,195,'Analógica: cualquier valor',{s:12.5,c:KC.ln});
 const bitsv=[0,1,1,0,1,0,0,1,1];let p='M290 150';bitsv.forEach((b,i)=>{const yy=b?60:150;p+=` V${yy} H${290+(i+1)*25}`});g+=`<path d="${p}" fill="none" stroke="${KC.g}" stroke-width="2.4"/>`+T(275,64,'1',{s:12,c:KC.g,a:'end'})+T(275,154,'0',{s:12,c:KC.g,a:'end'})+T(405,195,'Digital: solo dos niveles (0 y 1)',{s:12.5,c:KC.ln});
 return SV.svg(W,H,g,'Señal analógica y señal digital')}
function puertas(){const L=['NOT','AND','OR','NAND','NOR','XOR','XNOR'],W=560,H=L.length*52+40;let s=T(170,22,'ASA (ANSI)',{s:13,b:1,c:KC.acc})+T(330,22,'DIN (IEC)',{s:13,b:1,c:KC.acc})+T(470,22,'Expresión',{s:13,b:1,c:KC.acc});
 const EX={NOT:'S = A̅',AND:'S = A·B',OR:'S = A + B',NAND:'S = (A·B)̅'.replace('(A·B)̅','<tspan text-decoration="overline">A·B</tspan>'),NOR:'S = <tspan text-decoration="overline">A + B</tspan>',XOR:'S = A ⊕ B',XNOR:'S = <tspan text-decoration="overline">A ⊕ B</tspan>'};
 L.forEach((t,i)=>{const y=58+i*52;s+=T(20,y+5,t,{s:13,b:1,c:KC.ln,a:'start'})+gate(t,150,y,2,{sty:'asa'}).s+gate(t,315,y,2,{sty:'din'}).s+T(470,y+5,EX[t],{s:13,c:KC.ln})});
 return SV.svg(W,H,s,'Puertas lógicas en simbología ASA y DIN')}
function kEjemplo(){const vs=['A','B','C','D'],tt=Array(16).fill(0);[0,2,5,7,8,10,13,15].forEach(k=>tt[k]=1);return kmap(4,vs,tt,{groups:[{v:5,m:5},{v:0,m:5}],lbl:'Ejemplo de Karnaugh: F = BD + B̅D̅'})}
function nandUniv(){const W=560,H=170;let s='';
 const A=gate('NAND',84,50,2,{}),B=gate('NAND',230,50,2,{}),B2=gate('NAND',320,50,2,{});
 s+=A.s+Ln(A.ins[0][0]-14,50,A.ins[0][0],A.ins[0][1])+Ln(A.ins[0][0]-14,50,A.ins[1][0],A.ins[1][1])+Ln(32,50,A.ins[0][0]-14,50)+`<circle cx="${A.ins[0][0]-14}" cy="50" r="2.6" fill="${KC.ln}"/>`+T(22,54,'A',{s:13,b:1,c:KC.acc})+T(A.out[0]+16,54,'A̅',{s:13,b:1,c:KC.acc,a:'start'})+T(100,120,'NOT con NAND',{s:12.5});
 s+=B.s+T(B.ins[0][0]-6,B.ins[0][1]+4,'A',{s:12,c:KC.acc,a:'end'})+T(B.ins[1][0]-6,B.ins[1][1]+4,'B',{s:12,c:KC.acc,a:'end'})+Ln(B.out[0],50,B2.ins[0][0],B2.ins[0][1])+Ln(B.out[0],50,B2.ins[1][0],B2.ins[1][1])+B2.s+T(B2.out[0]+6,54,'A·B',{s:13,b:1,c:KC.acc,a:'start'})+T(300,120,'AND con dos NAND',{s:12.5});
 s+=T(480,40,'OR: A + B =',{s:12.5})+T(480,60,'NAND(A̅, B̅)',{s:12.5})+T(480,80,'(De Morgan)',{s:12,c:KC.mu});
 return SV.svg(W,H,s,'La NAND es una puerta universal')}
function semisumador(){const W=420,H=170,A=gate('XOR',190,52,2,{}),B=gate('AND',190,122,2,{});let s=A.s+B.s;
 const ra=90,rb=120;s+=Ln(ra,24,ra,150)+Ln(rb,24,rb,150)+T(ra,18,'A',{s:13,b:1,c:KC.acc})+T(rb,18,'B',{s:13,b:1,c:KC.acc});
 [[A,0,ra],[A,1,rb],[B,0,ra],[B,1,rb]].forEach(([P,i,x])=>{s+=Ln(x,P.ins[i][1],P.ins[i][0],P.ins[i][1])+`<circle cx="${x}" cy="${f1(P.ins[i][1])}" r="3" fill="${KC.ln}"/>`});
 s+=T(A.out[0]+8,56,'S = A ⊕ B (suma)',{s:12.5,b:1,c:KC.acc,a:'start'})+T(B.out[0]+8,126,'C = A·B (acarreo)',{s:12.5,b:1,c:KC.acc,a:'start'});
 return SV.svg(W,H,s,'Semisumador')}
function mux(){const W=420,H=200;let s=`<path d="M150 30 L230 60 L230 140 L150 170 Z" fill="${BG}" stroke="${KC.ln}" stroke-width="2"/>`+T(190,104,'MUX',{s:13,b:1,c:KC.ln})+T(190,120,'4 : 1',{s:11});
 ['I₀','I₁','I₂','I₃'].forEach((l,i)=>{const y=58+i*28;s+=Ln(100,y,150,y)+T(94,y+4,l,{s:12,c:KC.acc,a:'end'})});s+=Ln(230,100,280,100)+T(286,104,'Y',{s:13,b:1,c:KC.acc,a:'start'});
 s+=Ln(176,162,176,190)+Ln(204,152,204,190)+T(176,198,'S₁',{s:11,c:KC.acc})+T(204,198,'S₀',{s:11,c:KC.acc});
 s+=T(330,60,'Y = I',{s:12,a:'start'})+T(330,78,'de la entrada',{s:11,a:'start',c:KC.mu})+T(330,94,'elegida por S₁S₀',{s:11,a:'start',c:KC.mu});
 return SV.svg(W,H+10,s,'Multiplexor de 4 a 1')}
return {setStyle,style:()=>STY,gate,circuit,kmap,kLayout,seg7,senales,puertas,kEjemplo,nandUniv,semisumador,mux,GC,ON,OFF,cfig:(svg,cap)=>`<figure>${svg}<figcaption>${cap}</figcaption></figure>`};
})();
