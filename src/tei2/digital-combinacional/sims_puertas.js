/* ===== Simulación 2 · Puertas lógicas (ASA y DIN) y comprobador de leyes del álgebra de Boole ===== */
(function(){
let G='AND',n=2;const v={A:0,B:1,C:0};
const EXPR={NOT:a=>`S = <span class="ov">A</span>`,AND:a=>`S = ${a.join('·')}`,OR:a=>`S = ${a.join(' + ')}`,NAND:a=>`S = <span class="ov">${a.join('·')}</span>`,NOR:a=>`S = <span class="ov">${a.join(' + ')}</span>`,XOR:a=>`S = ${a.join(' ⊕ ')}`,XNOR:a=>`S = <span class="ov">${a.join(' ⊕ ')}</span>`};
const TXT={NOT:'Invierte la entrada: la salida es 1 cuando la entrada es 0.',AND:'La salida es 1 solo si <b>todas</b> las entradas valen 1 (producto lógico).',OR:'La salida es 1 si <b>alguna</b> entrada vale 1 (suma lógica).',
 NAND:'Es una AND seguida de una NOT: la salida es 0 solo si todas las entradas valen 1. Es una <b>puerta universal</b>.',NOR:'Es una OR seguida de una NOT: la salida es 1 solo si todas las entradas valen 0. También es <b>universal</b>.',
 XOR:'O exclusiva: la salida es 1 si hay un número <b>impar</b> de unos (con dos entradas, si son distintas).',XNOR:'Equivalencia: la salida es 1 si hay un número <b>par</b> de unos (con dos entradas, si son iguales).'};
const names=()=>G==='NOT'?['A']:['A','B','C'].slice(0,n);
function sym(){const nm=names(),a=nm.map(k=>v[k]),out=LG.gate(G,a),W=520,H=170;let s='';
 [['asa',90,'ASA (ANSI)'],['din',330,'DIN (IEC)']].forEach(([st,x,l])=>{const P=FIG.gate(G,x,90,nm.length,{sty:st});s+=SV.TX(x+20,24,l,{s:12,b:1,c:KC.acc});
  P.ins.forEach((p,i)=>{const on=a[i];s+=SV.L(p[0]-26,p[1],p[0],p[1],on?FIG.ON:FIG.OFF,on?3:2)+SV.TX(p[0]-32,p[1]+4,`${nm[i]} = ${on}`,{s:12,a:'end',c:on?FIG.ON:KC.mu})});
  s+=P.s+SV.L(P.out[0],P.out[1],P.out[0]+20,P.out[1],out?FIG.ON:FIG.OFF,out?3:2)+`<circle cx="${P.out[0]+32}" cy="${P.out[1]}" r="10" fill="${out?'#ffd54a':'#2a3546'}" stroke="${KC.ln}"/>`+SV.TX(P.out[0]+32,P.out[1]+28,`S = ${out}`,{s:12,b:1,c:out?FIG.ON:KC.mu})});
 $('puSym').innerHTML=SV.svg(W,H,s,'Símbolos de la puerta '+G)}
function table(){const nm=names(),vals=[],N=1<<nm.length;for(let k=0;k<N;k++){const e=LG.envOf(nm,k);vals.push(LG.gate(G,nm.map(x=>e[x])))}
 const cur=nm.reduce((acc,x,i)=>acc|(v[x]<<(nm.length-1-i)),0);$('puTT').innerHTML=DL.tt(nm,[{n:'S',v:vals}],{hl:cur})}
function sw(){const W=360,H=150,on=k=>v[k];let s='';const lamp=(x,y,l)=>`<circle cx="${x}" cy="${y}" r="13" fill="${l?'#ffd54a':'#2a3546'}" stroke="${KC.ln}" stroke-width="1.6"/>`+SV.L(x-8,y-8,x+8,y+8,KC.ln,1.4)+SV.L(x-8,y+8,x+8,y-8,KC.ln,1.4);
 const swt=(x,y,c,l)=>SV.L(x,y,x+12,y)+`<circle cx="${x+12}" cy="${y}" r="2.5" fill="${KC.ln}"/>`+SV.L(x+12,y,x+44,c?y:y-14,c?FIG.ON:KC.ln,2.4)+`<circle cx="${x+46}" cy="${y}" r="2.5" fill="${KC.ln}"/>`+SV.L(x+46,y,x+58,y)+SV.TX(x+28,y+20,l,{s:12,b:1,c:KC.acc});
 const out=LG.gate(G,names().map(k=>v[k]));
 if(G==='AND'||G==='NAND'){s+=SV.L(20,40,40,40)+swt(40,40,on('A'),'A')+swt(98,40,on('B'),'B')+(n===3?swt(156,40,on('C'),'C'):'')+SV.L(n===3?214:156,40,270,40)+lamp(284,40,G==='AND'?out:1-out)+SV.L(297,40,330,40)+SV.L(330,40,330,110)+SV.L(20,110,330,110)+SV.L(20,40,20,110)+SV.TX(180,138,'AND: interruptores en serie'+(G==='NAND'?' (y la NAND lo invierte)':''),{s:12})}
 else if(G==='OR'||G==='NOR'){const ys=n===3?[26,58,90]:[34,78];ys.forEach((y,i)=>{s+=SV.L(60,y,80,y)+swt(80,y,on(['A','B','C'][i]),['A','B','C'][i])+SV.L(138,y,160,y)});s+=SV.L(60,ys[0],60,ys[ys.length-1])+SV.L(160,ys[0],160,ys[ys.length-1])+SV.L(20,60,60,60)+SV.L(160,60,250,60)+lamp(264,60,G==='OR'?out:1-out)+SV.L(277,60,320,60)+SV.L(320,60,320,120)+SV.L(20,120,320,120)+SV.L(20,60,20,120)+SV.TX(180,142,'OR: interruptores en paralelo'+(G==='NOR'?' (y la NOR lo invierte)':''),{s:12})}
 else if(G==='NOT'){s+=SV.TX(180,50,'Un interruptor normalmente cerrado:',{s:12.5})+SV.TX(180,74,'al pulsarlo (A = 1) la lámpara se apaga.',{s:12.5})+lamp(180,112,out)}
 else s+=SV.TX(180,60,G==='XOR'?'Conmutador de escalera: la luz cambia':'XNOR: la salida es 1 cuando',{s:12.5})+SV.TX(180,82,G==='XOR'?'cada vez que se acciona un interruptor.':'las entradas coinciden (comparador).',{s:12.5})+lamp(180,118,out);
 $('puSw').innerHTML=SV.svg(W,H,s,'Analogía con interruptores')}
function draw(){DL.bits($('puIn'),names(),v,draw);$('puExpr').innerHTML=EXPR[G](names());$('puTxt').innerHTML=TXT[G];$('puN').style.display=G==='NOT'?'none':'';sym();table();sw()}
const seg=(id,f)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$(id).querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));f(b.dataset.v);draw()});
seg('puG',x=>G=x);seg('puN',x=>n=+x);
/* comprobador de leyes */
const LAWS=[['De Morgan (1)',"(A+B)'","A'B'"],['De Morgan (2)',"(AB)'","A'+B'"],['Absorción (1)','A+AB','A'],['Absorción (2)','A(A+B)','A'],['A + A̅·B = A + B',"A+A'B",'A+B'],['Distributiva del producto','A(B+C)','AB+AC'],['Distributiva de la suma','A+BC','(A+B)(A+C)'],
 ['Complemento',"A+A'",'1'],['Complemento del producto',"AA'",'0'],['Idempotencia','A+A','A'],['Elemento nulo','A+1','1'],['Involución',"(A')'",'A'],['XOR con AND y OR','A⊕B',"A'B+AB'"],['Consenso',"AB+A'C+BC","AB+A'C"],['Un error típico: ¿(A+B)\' = A\' + B\'?',"(A+B)'","A'+B'"]];
$('boLaw').innerHTML=LAWS.map((l,i)=>`<option value="${i}">${l[0]}</option>`).join('');
function boole(){let a,b;try{a=LG.parse($('boL').value)}catch(e){$('boOut').innerHTML=`<p class="edko">Izquierda: ${e.message}</p>`;return}try{b=LG.parse($('boR').value)}catch(e){$('boOut').innerHTML=`<p class="edko">Derecha: ${e.message}</p>`;return}
 const vs=[...new Set([...LG.vars(a),...LG.vars(b)])].sort();if(vs.length>4){$('boOut').innerHTML='<p class="edko">Usa como mucho cuatro variables.</p>';return}const V=vs.length?vs:['A'];
 const ta=LG.table(a,V),tb=LG.table(b,V),eq=ta.every((x,k)=>x===tb[k]),bad=new Set(ta.map((x,k)=>x!==tb[k]?k:-1).filter(k=>k>=0));
 $('boOut').innerHTML=`<p class="${eq?'edok':'edko'}">${eq?'✔ Son equivalentes: sus tablas de verdad coinciden en todas las filas.':`✘ No son equivalentes: difieren en ${bad.size} fila${bad.size>1?'s':''} (en rojo).`}</p>${DL.tt(V,[{n:LG.fmt(a,true),v:ta},{n:LG.fmt(b,true),v:tb}],{bad})}`}
$('boLaw').addEventListener('change',()=>{const l=LAWS[+$('boLaw').value];$('boL').value=l[1];$('boR').value=l[2];boole()});
['boL','boR'].forEach(id=>$(id).addEventListener('input',boole));
draw();boole();
window.__pue={draw,set:(g,k,vals)=>{G=g;if(k)n=k;Object.assign(v,vals||{});['puG','puN'].forEach(id=>$(id).querySelectorAll('button').forEach(x=>x.classList.toggle('active',x.dataset.v===(id==='puG'?G:String(n)))));draw()},out:()=>LG.gate(G,names().map(k=>v[k])),boole};
})();
