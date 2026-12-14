/* ===== Simulación 6 · Bloques combinacionales (ampliación) ===== */
(function(){
const SEG={0:'abcdef',1:'bc',2:'abdeg',3:'abcdg',4:'bcfg',5:'acdfg',6:'acdefg',7:'abc',8:'abcdefg',9:'abcdfg'};
const B={
 dec:{t:'Decodificador de 2 a 4',ins:['A₁','A₀'],outs:['Y₀','Y₁','Y₂','Y₃'],f:v=>{const k=v['A₁']*2+v['A₀'];return {'Y₀':+(k===0),'Y₁':+(k===1),'Y₂':+(k===2),'Y₃':+(k===3)}},
  eq:'Y₀ = <span class="ov">A₁</span>·<span class="ov">A₀</span> · Y₁ = <span class="ov">A₁</span>·A₀ · Y₂ = A₁·<span class="ov">A₀</span> · Y₃ = A₁·A₀',txt:'Activa solo la salida cuyo número coincide con el número binario de la entrada. Cada salida es un mintérmino: con un decodificador y una OR se puede montar cualquier función.'},
 cod:{t:'Codificador con prioridad de 4 a 2',ins:['I₃','I₂','I₁','I₀'],outs:['A₁','A₀','V'],f:v=>{const k=v['I₃']?3:v['I₂']?2:v['I₁']?1:v['I₀']?0:-1;return {'A₁':k>=2?1:0,'A₀':k===1||k===3?1:0,'V':k>=0?1:0}},
  eq:'A₁ = I₃ + I₂ · A₀ = I₃ + <span class="ov">I₂</span>·I₁ · V = I₃ + I₂ + I₁ + I₀',txt:'Hace lo contrario que el decodificador: da en binario el número de la entrada activa. Si hay varias, manda la de más peso (prioridad). V indica que hay alguna entrada activa (un teclado, por ejemplo).'},
 mux:{t:'Multiplexor de 4 a 1',ins:['S₁','S₀','I₀','I₁','I₂','I₃'],outs:['Y'],f:v=>({Y:v['I'+'₀₁₂₃'[v['S₁']*2+v['S₀']]]}),
  eq:'Y = <span class="ov">S₁</span>·<span class="ov">S₀</span>·I₀ + <span class="ov">S₁</span>·S₀·I₁ + S₁·<span class="ov">S₀</span>·I₂ + S₁·S₀·I₃',txt:'Un conmutador digital: las entradas de selección S₁S₀ eligen cuál de los cuatro datos pasa a la salida. Con él se envían varias señales por un solo cable, por turnos.'},
 semi:{t:'Semisumador',ins:['A','B'],outs:['S','C'],f:v=>({S:v.A^v.B,C:v.A&v.B}),eq:'S = A ⊕ B · C = A·B',txt:'Suma dos bits: S es el bit de la suma y C el acarreo (me llevo 1). Es el primer paso para sumar números binarios.'},
 sum:{t:'Sumador completo',ins:['A','B','Cᵢ'],outs:['S','Cₒ'],f:v=>{const s=v.A+v.B+v['Cᵢ'];return {S:s&1,'Cₒ':s>>1}},eq:'S = A ⊕ B ⊕ Cᵢ · Cₒ = A·B + Cᵢ·(A ⊕ B)',txt:'Suma dos bits y el acarreo que llega de la columna anterior. Encadenando sumadores completos se suman números de muchos bits.'},
 '7seg':{t:'Decodificador BCD a 7 segmentos',ins:['D','C','B','A'],outs:['a','b','c','d','e','f','g'],f:v=>{const k=v.D*8+v.C*4+v.B*2+v.A,o={};'abcdefg'.split('').forEach(s=>o[s]=k<10&&SEG[k].includes(s)?1:0);return o},
  eq:'a = D + B + C·A + <span class="ov">C</span>·<span class="ov">A</span> (cada segmento es una función de cuatro variables, simplificada con las indiferencias de 10 a 15)',txt:'Convierte un dígito en BCD (D es el bit de peso 8) en los siete segmentos de un display. Las combinaciones de 10 a 15 no son BCD: se tratan como indiferencias al simplificar.'}};
let cur='dec';const v={};
function draw(){const b=B[cur];b.ins.forEach(k=>{if(!(k in v))v[k]=0});const vals={};b.ins.forEach(k=>vals[k]=v[k]);DL.bits($('blIn'),b.ins,v,draw);const o=b.f(vals);
 const ni=b.ins.length,no=b.outs.length,h=Math.max(ni,no)*30+30,W=cur==='7seg'?520:420,H=h+40,x=150,y=20;let s=`<rect x="${x}" y="${y}" width="120" height="${h}" rx="8" fill="#0a1524" stroke="${KC.ln}" stroke-width="2"/>`+SV.TX(x+60,y+h/2,b.t.split(' ')[0],{s:13,b:1,c:KC.ln})+SV.TX(x+60,y+h/2+16,b.t.split(' ').slice(1).join(' '),{s:10.5,c:KC.mu});
 b.ins.forEach((k,i)=>{const yy=y+20+i*(h-40)/Math.max(1,ni-1)+(ni===1?(h-40)/2:0),on=vals[k];s+=SV.L(x-50,yy,x,yy,on?FIG.ON:FIG.OFF,on?3:2)+SV.TX(x-56,yy+4,`${k} = ${on}`,{s:12,a:'end',c:on?FIG.ON:KC.mu})});
 b.outs.forEach((k,i)=>{const yy=y+20+i*(h-40)/Math.max(1,no-1)+(no===1?(h-40)/2:0),on=o[k];s+=SV.L(x+120,yy,x+160,yy,on?FIG.ON:FIG.OFF,on?3:2)+`<circle cx="${x+170}" cy="${yy}" r="9" fill="${on?'#ffd54a':'#2a3546'}" stroke="${KC.ln}"/>`+SV.TX(x+186,yy+4,k,{s:12,b:1,a:'start',c:KC.acc})});
 let svg=SV.svg(W,H,s+(cur==='7seg'?`<g transform="translate(400 ${Math.max(10,H/2-95)})">${FIG.seg7(o).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g>`:''),b.t);$('blSvg').innerHTML=svg;
 $('blTxt').innerHTML=`<p>${b.txt}</p><div class="formula">${b.eq}</div>`;
 const row=b.ins.reduce((a,k,i)=>a|(vals[k]<<(ni-1-i)),0);
 if(cur==='mux'){const sel=vals['S₁']*2+vals['S₀'];$('blTT').innerHTML=`<table class="ttab"><thead><tr><th>S₁</th><th>S₀</th><th class="out">Y</th></tr></thead><tbody>${[0,1,2,3].map(k=>`<tr class="${k===sel?'hl':''}"><td>${k>>1}</td><td>${k&1}</td><td class="out">I${'₀₁₂₃'[k]}</td></tr>`).join('')}</tbody></table>`}
 else{const cols=b.outs.map(k=>({n:k,v:[]})),N=1<<ni;for(let r=0;r<N;r++){const e=LG.envOf(b.ins,r),oo=b.f(e);b.outs.forEach((k,j)=>cols[j].v.push(cur==='7seg'&&r>9?'x':oo[k]))}$('blTT').innerHTML=DL.tt(b.ins,cols,{hl:row})}}
$('blT').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('blT').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));cur=b.dataset.v;draw()});
draw();
window.__blo={B,set:(k,vals)=>{cur=k;$('blT').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x.dataset.v===k));Object.assign(v,vals||{});draw()},out:()=>B[cur].f(Object.fromEntries(B[cur].ins.map(k=>[k,v[k]||0])))};
})();
