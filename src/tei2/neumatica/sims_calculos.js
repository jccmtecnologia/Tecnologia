/* ===== Calculadora técnica con desarrollo paso a paso ===== */
(function(){
const num=id=>parseFloat(String($(id).value).replace(',','.'));
const g=(x,d=3)=>Number(x).toLocaleString('es-ES',{maximumFractionDigits:d});
const eq=t=>'<span class="eq">'+t+'</span>';
function steps(btn,box,title,list){let b=$(box);if(!b){b=document.createElement('div');b.id=box;b.className='stbox';$(btn).closest('.card').appendChild(b)}
 b.innerHTML='<h4>'+title+'</h4>'+(typeof list==='string'?'<p class="warning">'+list+'</p>':'<ol class="csteps">'+list.filter(Boolean).map(s=>s.startsWith('<small>')?'<li style="list-style:none;margin-left:-20px">'+s+'</li>':'<li>'+s+'</li>').join('')+'</ol>')}
function calcF(){const tipo=$('kTipo').value,p=num('kP'),D=num('kD'),d=num('kd'),R=num('kR'),M=num('kM');
 if(!(p>0&&D>0&&R>=0&&M>=0)||(tipo==='de'&&!(d>=0&&d<D))){$('fOut').textContent='—';return steps('calcF','stF','Paso a paso','Revisa los datos: presión y diámetro mayores que cero y, en doble efecto, vástago más estrecho que el émbolo.')}
 const c=cylCalc({tipo,D,d,L:100,p,n:1,r:R,m:M});
 $('fOut').textContent=g(c.Fav,1)+' N'+(tipo==='de'?' · retroceso '+g(c.Fret,1)+' N':'');
 steps('calcF','stF','Paso a paso con tus datos',[
  '<b>Datos:</b> p = '+g(p)+' bar = '+g(p*1e5,0)+' Pa · D = '+g(D)+' mm = '+g(D/1000,4)+' m'+(tipo==='de'?' · d = '+g(d)+' mm':'')+'.',
  '<b>Área del émbolo:</b> '+eq('A = π·D²/4 = π·'+g(D/1000,4)+'²/4 = '+g(c.A,8)+' m²')+' ('+g(c.A*1e4,3)+' cm²).',
  '<b>Fuerza teórica:</b> '+eq('F = p·A = '+g(p*1e5,0)+' · '+g(c.A,8)+' = '+g(c.Ft,2)+' N'),
  tipo==='se'?'<b>Pérdidas:</b> rozamiento '+eq(g(R)+' % · '+g(c.Ft,2)+' = '+g(c.Froz,2)+' N')+' y muelle '+eq(g(M)+' % · '+g(c.Ft,2)+' = '+g(c.Fm,2)+' N'):'<b>Pérdidas por rozamiento:</b> '+eq(g(R)+' % · '+g(c.Ft,2)+' = '+g(c.Froz,2)+' N'),
  '<b>Fuerza efectiva de avance:</b> '+eq('Fef = '+g(c.Ft,2)+' − '+g(c.Froz,2)+(tipo==='se'?' − '+g(c.Fm,2):'')+' = '+g(c.Fav,2)+' N')+(tipo==='se'?' = '+g(100-R-M)+' % de F.':''),
  tipo==='de'?'<b>Retroceso</b> (área anular): '+eq('A − a = π·(D² − d²)/4 = '+g(c.A-c.a,8)+' m²')+' ⇒ '+eq('Fret = p·(A − a)·(1 − '+g(R/100,2)+') = '+g(c.Fret,2)+' N'):'<small>En simple efecto el retroceso lo hace el muelle: el aire solo empuja al avanzar.</small>']);
}
function calcA(){const tipo=$('aTipo').value,D=num('aD'),d=num('ad'),L=num('aL'),p=num('aP'),n=num('aN');
 if(!(D>0&&L>0&&p>=0&&n>=0)||(tipo==='de'&&!(d>=0&&d<D))){$('aOut').textContent='—';return steps('calcA','stA','Paso a paso','Revisa los datos: diámetro y carrera mayores que cero y, en doble efecto, vástago más estrecho que el émbolo.')}
 const c=cylCalc({tipo,D,d,L,p,n,r:0,m:0}),Dc=D/10,dc=d/10,Lc=L/10;
 $('aOut').textContent=g(c.Q,3)+' L/min';
 steps('calcA','stA','Paso a paso con tus datos',[
  '<b>Datos:</b> D = '+g(Dc)+' cm'+(tipo==='de'?' · d = '+g(dc)+' cm':'')+' · L = '+g(Lc)+' cm · p = '+g(p)+' bar · n = '+g(n)+' ciclos/min.',
  '<b>Área del émbolo:</b> '+eq('A = π·'+g(Dc)+'²/4 = '+g(c.A*1e4,4)+' cm²')+(tipo==='de'?' · área anular '+eq('A − a = π·('+g(Dc)+'² − '+g(dc)+'²)/4 = '+g((c.A-c.a)*1e4,4)+' cm²'):''),
  '<b>Volumen por ciclo a la presión de trabajo:</b> '+(tipo==='de'?eq('V = (A + (A − a))·L = '+g(c.Vg*1000,2)+' cm³'):eq('V = A·L = '+g(c.A*1e4,4)+' · '+g(Lc)+' = '+g(c.Vg*1000,2)+' cm³')),
  '<b>Relación de compresión</b> (presiones absolutas, 1 bar = 1 atm): '+eq('(p + 1)/1 = '+g(c.rc,2)),
  '<b>Volumen en condiciones normales por ciclo:</b> '+eq('Vcn = '+g(c.Vg*1000,2)+' · '+g(c.rc,2)+' = '+g(c.Vcn*1000,2)+' cm³ = '+g(c.Vcn,4)+' L'),
  '<b>Consumo:</b> '+eq('Q = Vcn·n = '+g(c.Vcn,4)+' · '+g(n)+' = '+g(c.Q,4)+' L/min')+' ('+g(c.Q*60/1000,4)+' m³/h).']);
}
function calcI(){const V=num('iV'),L=num('iL'),p=num('iP');
 if(!(V>0&&L>0&&p>=0)){$('iOut').textContent='—';return steps('calcI','stI','Paso a paso','Introduce un consumo, una carrera y una presión válidos.')}
 const A=V*PATM/(L*(p+PATM)),Dcm=Math.sqrt(4*A/Math.PI),F=p*1e5*A*1e-4;
 $('iOut').textContent='D = '+g(Dcm*10,2)+' mm';
 steps('calcI','stI','Paso a paso con tus datos',[
  '<b>Datos:</b> consumo por ciclo en condiciones normales V = '+g(V)+' cm³ · L = '+g(L)+' cm · p = '+g(p)+' bar (relativa).',
  '<b>Planteamiento</b> (Boyle con presiones absolutas): el aire que entra en el cilindro, '+eq('A·L')+', está a '+g(p+PATM)+' bar absolutos. En condiciones normales ocupa '+eq('V = A·L·(p + 1)/1')+'.',
  '<b>Despeje del área:</b> '+eq('A = V/(L·(p + 1)) = '+g(V)+'/('+g(L)+' · '+g(p+PATM)+') = '+g(A,5)+' cm²'),
  '<b>Diámetro:</b> '+eq('D = √(4A/π) = √(4 · '+g(A,5)+'/π) = '+g(Dcm,4)+' cm = '+g(Dcm*10,3)+' mm'),
  '<b>Comprobación:</b> '+eq('A·L·(p + 1) = '+g(A,5)+' · '+g(L)+' · '+g(p+PATM)+' = '+g(A*L*(p+PATM),3)+' cm³')+' <span class="ok">✓</span>',
  '<small>Con este diámetro, la fuerza teórica de avance sería F = p·A = '+g(F,2)+' N.</small>',
  Dcm*10<8?'<small>⚠ Un diámetro de '+g(Dcm*10,1)+' mm es muy pequeño para un cilindro real (los habituales van de 8 a 320 mm). Comprueba si el consumo estaba en cm³ o en litros.</small>':'']);
}
function calcH(){const F1=num('hF1'),D1=num('hD1'),D2=num('hD2');
 if(!(F1>=0&&D1>0&&D2>0)){$('hOut').textContent='—';return steps('calcH','stH','Paso a paso','Introduce una fuerza y dos diámetros válidos.')}
 const A1=Math.PI*(D1/1000)**2/4,A2=Math.PI*(D2/1000)**2/4,p=F1/A1,F2=p*A2;
 $('hOut').textContent='F₂ = '+g(F2,1)+' N';
 steps('calcH','stH','Paso a paso con tus datos',[
  '<b>Áreas:</b> '+eq('A₁ = π·'+g(D1/1000,4)+'²/4 = '+g(A1,8)+' m²')+' · '+eq('A₂ = π·'+g(D2/1000,4)+'²/4 = '+g(A2,8)+' m²'),
  '<b>Presión</b> (Pascal: igual en todo el líquido): '+eq('p = F₁/A₁ = '+g(F1)+'/'+g(A1,8)+' = '+g(p,0)+' Pa = '+g(p/1e5,3)+' bar'),
  '<b>Fuerza en el émbolo grande:</b> '+eq('F₂ = p·A₂ = '+g(F2,2)+' N'),
  '<b>Comprobación:</b> '+eq('F₂/F₁ = A₂/A₁ = (D₂/D₁)² = '+g((D2/D1)**2,3))+' <span class="ok">✓</span>']);
}
function calcY(){const V1=num('yV1'),p1=num('yP1'),p2=num('yP2');
 if(!(V1>0&&p1>=0&&p2>=0)){$('yOut').textContent='—';return steps('calcY','stY','Paso a paso','Introduce un volumen y dos presiones válidas.')}
 const a1=p1+PATM,a2=p2+PATM,V2=V1*a1/a2;
 $('yOut').textContent='V₂ = '+g(V2,3)+' L';
 steps('calcY','stY','Paso a paso con tus datos',[
  '<b>Presiones absolutas:</b> '+eq('p₁ = '+g(p1)+' + 1 = '+g(a1)+' bar')+' · '+eq('p₂ = '+g(p2)+' + 1 = '+g(a2)+' bar'),
  '<b>Ley de Boyle</b> (temperatura constante): '+eq('p₁·V₁ = p₂·V₂ ⇒ V₂ = V₁·p₁/p₂ = '+g(V1)+' · '+g(a1)+'/'+g(a2)+' = '+g(V2,4)+' L'),
  '<small>Con presiones relativas saldría '+g(p2>0?V1*p1/p2:NaN,3)+' L, que es incorrecto.</small>']);
}
[['calcF',calcF],['calcA',calcA],['calcI',calcI],['calcH',calcH],['calcY',calcY]].forEach(([b,f])=>{$(b).addEventListener('click',f);f()});
})();
