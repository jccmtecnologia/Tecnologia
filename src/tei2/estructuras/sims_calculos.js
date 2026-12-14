/* ===== Calculadora técnica de estructuras ===== */
(function(){
const nf=ES.nf,num=VB.num,D2R=Math.PI/180;
const bad=(id,m)=>{$(id).innerHTML=`<p class="edko">${m}</p>`};
const row=(k,v)=>`<p>${k}: <b>${v}</b></p>`;
function parseLoads(t,L){const out=[];for(const part of String(t).split(';').map(s=>s.trim()).filter(Boolean)){const w=part.split(/\s+/),k=(w[0]||'').toUpperCase(),v=w.slice(1).map(num);
  if(k==='P'&&v.length>=2&&v.every(isFinite))out.push({t:'P',F:v[0],x:v[1],ang:v.length>2?v[2]:90});
  else if(k==='Q'&&v.length===3&&v.every(isFinite))out.push({t:'q',q:v[0],a:Math.min(v[1],v[2]),b:Math.max(v[1],v[2])});
  else if(k==='M'&&v.length===2&&v.every(isFinite))out.push({t:'M',M:v[0],x:v[1]});
  else return null}
 out.fuera=!out.every(l=>l.t==='q'?l.a>=0&&l.b<=L&&l.b>l.a:l.x>=0&&l.x<=L);return out}
function c1(){const L=num($('c1L').value),t=$('c1t').value;if(!(L>0))return bad('c1Out','Escribe una longitud positiva.');const ld=parseLoads($('c1c').value,L);
 if(ld&&ld.fuera)return bad('c1Out','Hay una carga fuera de la viga: las posiciones deben estar entre 0 y '+ES.nf(L,3)+' m.');
 if(!ld||!ld.length)return bad('c1Out','Escribe las cargas así: «P 12 2; q 4 3 6» (P fuerza posición; q valor desde hasta), dentro de la viga.');
 const B=t==='apoyada'?{L,sup:'apoyada',a:0,b:L,loads:ld}:{L,sup:'voladizo',emp:t,loads:ld},r=ES.beam(B),nm=VB.names(B);
 $('c1Out').innerHTML=`<div class="svgstage">${FIG.beam(B,{reac:r,names:nm,W:560,H:210})}</div>`+VT.reac(B,r,nm)+VT.tramosHtml(B,r)}
function c2(){const F=num($('c2F').value),a=num($('c2a').value)*D2R,b=num($('c2b').value)*D2R;if(![F,a,b].every(isFinite))return bad('c2Out','Escribe la carga y los dos ángulos.');
 const det=Math.cos(a)*Math.sin(b)-Math.cos(b)*Math.sin(a);if(Math.abs(det)<1e-9)return bad('c2Out','Las dos barras son paralelas: el nudo no se puede equilibrar.');
 /* F1·cos a + F2·cos b = 0 · F1·sen a + F2·sen b = F (la carga hacia abajo) */
 const F1=(0*Math.sin(b)-F*Math.cos(b))/det,F2=(Math.cos(a)*F-Math.sin(a)*0)/det,ty=x=>Math.abs(x)<1e-9?'nula':x>0?'tracción':'compresión';
 $('c2Out').innerHTML=`<div class="formula">ΣF<sub>x</sub> = 0: F₁·cos ${nf(num($('c2a').value),1)}° + F₂·cos ${nf(num($('c2b').value),1)}° = 0</div><div class="formula">ΣF<sub>y</sub> = 0: F₁·sen ${nf(num($('c2a').value),1)}° + F₂·sen ${nf(num($('c2b').value),1)}° − ${nf(F,3)} = 0</div>`+
  row('Barra 1',nf(F1,3)+' kN ('+ty(F1)+')')+row('Barra 2',nf(F2,3)+' kN ('+ty(F2)+')')+'<p class="muted">Se suponen las dos barras a tracción (tiran del nudo); un resultado negativo indica compresión.</p>'}
function c3(){const F=num($('c3F').value),s=$('c3d').value.trim(),E=num($('c3E').value),L=num($('c3L').value),se=num($('c3s').value);
 let A;if(/^a/i.test(s))A=num(s.slice(1));else{const d=num(s);A=Math.PI*d*d/4}
 if(!(A>0)||!isFinite(F)||!(E>0)||!(L>0))return bad('c3Out','Revisa los datos: fuerza, diámetro (o A seguido del área), E y longitud.');
 const sig=F*1000/A,eps=sig/(E*1000),dL=eps*L*1000;
 $('c3Out').innerHTML=row('Área A',nf(A,3)+' mm²')+row('Tensión σ = F/A',nf(sig,3)+' MPa')+row('Deformación unitaria ε = σ/E',nf(eps,7)+' ('+nf(eps*1000,4)+' ‰)')+row('Alargamiento ΔL = ε·L₀',nf(dL,4)+' mm')+(isFinite(se)&&se>0?row('Coeficiente de seguridad n = σe/σ',nf(se/sig,3))+(se<sig?'<p class="edko">Supera el límite elástico.</p>':''):'')}
function c4(){const t=$('c4t').value,a=num($('c4a').value),b=num($('c4b').value),Mf=num($('c4M').value);
 const s=t==='rect'?{t,b:a,h:b}:t==='circ'?{t,d:a}:{t,D:a,d:b};if(!(a>0)||(t!=='circ'&&!(b>=0))||(t==='tubo'&&b>=a))return bad('c4Out','Revisa las medidas (en tubos, d &lt; D).');
 const p=ES.section(s);$('c4Out').innerHTML=row('Área A',nf(p.A,2)+' mm² = '+nf(p.A/100,3)+' cm²')+row('Momento de inercia I',nf(p.I,0)+' mm⁴ = '+nf(p.I/1e4,3)+' cm⁴')+(t==='rect'?row('Inercia respecto al otro eje',nf(p.Imin,0)+' mm⁴'):'')+row('Módulo resistente W = I/y<sub>máx</sub>',nf(p.W,0)+' mm³ = '+nf(p.W/1000,3)+' cm³')+row('Radio de giro i = √(I<sub>mín</sub>/A)',nf(Math.sqrt(p.Imin/p.A),3)+' mm')+
  (isFinite(Mf)?row('Tensión de flexión σ = M/W',nf(Mf*1e6/p.W,3)+' MPa'):'')}
function c5(){const E=num($('c5E').value),I=num($('c5I').value),L=num($('c5L').value),b=+$('c5b').value,F=num($('c5F').value);if(!(E>0)||!(I>0)||!(L>0))return bad('c5Out','Escribe E, I y L positivos.');
 const Lk=b*L*1000,Fcr=ES.euler(E*1000,I*1e4,Lk)/1000;$('c5Out').innerHTML=row('Longitud de pandeo L<sub>k</sub> = β·L',nf(Lk/1000,3)+' m')+row('Carga crítica F<sub>cr</sub> = π²·E·I/L<sub>k</sub>²',nf(Fcr,3)+' kN')+(isFinite(F)&&F>0?row('Coeficiente de seguridad a pandeo n = F<sub>cr</sub>/F',nf(Fcr/F,3))+(F>Fcr?'<p class="edko">La carga supera la crítica: pandea.</p>':''):'')}
[['c1',['c1t','c1L','c1c'],c1],['c2',['c2F','c2a','c2b'],c2],['c3',['c3F','c3d','c3E','c3L','c3s'],c3],['c4',['c4t','c4a','c4b','c4M'],c4],['c5',['c5E','c5I','c5L','c5b','c5F'],c5]].forEach(([k,ids,f])=>{ids.forEach(id=>$(id).addEventListener(id==='c1t'||id==='c4t'||id==='c5b'?'change':'input',f));f()});
window.__calc={c1,c2,c3,c4,c5,parseLoads};
})();
