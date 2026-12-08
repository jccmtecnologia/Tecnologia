/* ===== Retos y test · configuración y generadores del laboratorio de corriente continua ===== */
LAB.quiz=function(h){
const {pick}=h,ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'ohm',n:'1 · Ley de Ohm',ic:'⚡'},{k:'asoc',n:'2 · Asociación',ic:'🔀'},{k:'esquemas',n:'3 · Esquemas y proyecto',ic:'📐'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',ohm:'Simulación 1 · Ley de Ohm',asoc:'Simulación 2 · Asociación de resistencias',esquemas:'Simulación 3 · Esquemas, ensayo y proyecto',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,ohm:3,asoc:3,esquemas:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const CH={
ohm:[
 ()=>{const V=pick([3,4.5,6,9,12,24]),R=pick([10,47,100,220,470,1000]),I=V/R;
  return{t:`Una resistencia de <b>${nf(R,0)} Ω</b> se conecta a <b>${nf(V,1)} V</b>. Calcula la intensidad (en mA) y la potencia (en W).`,
  f:[{l:'Intensidad',u:'mA',a:I*1000},{l:'Potencia',u:'W',a:V*I}],s:`I = ${nf(V,1)} / ${nf(R,0)} = ${nf(I*1000,2)} mA · P = V·I = ${nf(V,1)} × ${nf(I,4)} = ${nf(V*I,3)} W`}},
 ()=>{const V=pick([5,9,12,24]),I=pick([10,20,50,100,250]),R=V/I*1000;
  return{t:`Por un receptor conectado a <b>${V} V</b> circulan <b>${I} mA</b>. Calcula su resistencia y la energía que consume en 3 horas (en Wh).`,
  f:[{l:'Resistencia',u:'Ω',a:R},{l:'Energía',u:'Wh',a:V*I/1000*3}],s:`R = ${V} / ${I/1000} = ${nf(R,1)} Ω · P = ${nf(V*I/1000,3)} W · E = P·t = ${nf(V*I/1000*3,3)} Wh`}},
 ()=>{const Vf=pick([5,9,12]),Vl=pick([1.8,2,2.2,3]),I=pick([10,15,20]),R=(Vf-Vl)/I*1000;
  return{t:`Un LED de <b>${nf(Vl,1)} V</b> funciona con <b>${I} mA</b> y se alimenta con <b>${Vf} V</b> a través de una resistencia en serie. Calcula su valor (Ω) y la potencia que disipa (W).`,
  f:[{l:'Resistencia',u:'Ω',a:R},{l:'Potencia',u:'W',a:(Vf-Vl)*I/1000}],s:`R = (${Vf} − ${nf(Vl,1)}) / ${nf(I/1000,3)} = ${nf(R,1)} Ω · P = ${nf(Vf-Vl,2)} × ${nf(I/1000,3)} = ${nf((Vf-Vl)*I/1000,4)} W`}}],
asoc:[
 ()=>{const V=pick([6,9,12,24]),R=[pick([100,220,470]),pick([100,330,680]),pick([150,220,1000])],Re=R[0]+R[1]+R[2],I=V/Re;
  return{t:`Tres resistencias de <b>${R.join(' Ω, ')} Ω</b> se conectan en serie a <b>${V} V</b>. Calcula la resistencia equivalente, la intensidad (mA) y la tensión en la primera.`,
  f:[{l:'R equivalente',u:'Ω',a:Re},{l:'Intensidad',u:'mA',a:I*1000},{l:'V₁',u:'V',a:I*R[0]}],s:`Req = ${R.join(' + ')} = ${Re} Ω · I = ${V}/${Re} = ${nf(I*1000,2)} mA · V₁ = ${nf(I*R[0],3)} V`}},
 ()=>{const V=pick([6,9,12,24]),R=[pick([100,200,300]),pick([120,240,600]),pick([150,300,500])],Re=CC.par(R),I=V/Re;
  return{t:`Tres resistencias de <b>${R.join(' Ω, ')} Ω</b> se conectan en paralelo a <b>${V} V</b>. Calcula la resistencia equivalente, la intensidad total (mA) y la intensidad en la primera (mA).`,
  f:[{l:'R equivalente',u:'Ω',a:Re},{l:'Intensidad total',u:'mA',a:I*1000},{l:'I₁',u:'mA',a:V/R[0]*1000}],s:`1/Req = ${R.map(r=>'1/'+r).join(' + ')} ⇒ Req = ${nf(Re,3)} Ω · I = ${V}/${nf(Re,3)} = ${nf(I*1000,2)} mA · I₁ = ${V}/${R[0]} = ${nf(V/R[0]*1000,2)} mA`}},
 ()=>{const V=pick([6,12,24]),R1=pick([50,100,150]),R2=pick([100,200,300]),R3=pick([100,200,600]),x=CC.red('mixta1',V,R1,R2,R3);
  return{t:`Una fuente de <b>${V} V</b> alimenta R₁ = <b>${R1} Ω</b> en serie con R₂ = <b>${R2} Ω</b> y R₃ = <b>${R3} Ω</b> en paralelo. Calcula la resistencia equivalente, la intensidad total (mA) y la tensión en R₂ (V).`,
  f:[{l:'R equivalente',u:'Ω',a:x.Req},{l:'Intensidad total',u:'mA',a:x.I*1000},{l:'V₂',u:'V',a:x.b[1].V}],s:`Rp = ${R2}·${R3}/(${R2}+${R3}) = ${nf(CC.par([R2,R3]),3)} Ω · Req = ${R1} + ${nf(CC.par([R2,R3]),3)} = ${nf(x.Req,3)} Ω · I = ${nf(x.I*1000,2)} mA · V₂ = I·Rp = ${nf(x.b[1].V,3)} V`}}],
esquemas:[
 ()=>{let Vs,Vf,If,N,Vr;do{Vs=pick([5,9,12,24]);Vf=pick([1.8,2,2.1,3.2]);If=pick([10,15,20]);N=pick([1,2]);Vr=Vs-N*Vf}while(Vr<1.5);const R=Vr/(If/1000),Pr=Vr*If;
  return{t:`Se conectan <b>${N}</b> LED en serie, de <b>${nf(Vf,1)} V</b> y <b>${If} mA</b> cada uno, a una fuente de <b>${Vs} V</b>. Calcula la resistencia limitadora (Ω) y la potencia que disipa con esa intensidad (mW).`,
  f:[{l:'Resistencia',u:'Ω',a:R},{l:'Potencia en la resistencia',u:'mW',a:Pr}],s:`V<sub>R</sub> = ${Vs} − ${N}·${nf(Vf,1)} = ${nf(Vr,2)} V · R = ${nf(Vr,2)}/${nf(If/1000,3)} = ${nf(R,2)} Ω · P = ${nf(Vr,2)}·${If} mA = ${nf(Pr,1)} mW`}},
 ()=>{const V=pick([6,9,12,24]),R1=pick([100,220,330,470]),R2=pick([100,150,220,470]),m=CC.medidores({V,R1,R2,amp:'serie',volt:'paralelo'}),c=CC.medidores({V,R1,R2,amp:'paralelo',volt:'paralelo'});
  return{t:`Una fuente de <b>${V} V</b> alimenta <b>R₁ = ${R1} Ω</b> y <b>R₂ = ${R2} Ω</b> en serie. Con un amperímetro en serie y un voltímetro en paralelo con R₂, calcula la intensidad (mA) y la lectura del voltímetro (V). Si el amperímetro se pusiera por error en paralelo con R₁, ¿qué intensidad marcaría (mA)?`,
  f:[{l:'Intensidad',u:'mA',a:m.A*1000},{l:'Voltímetro',u:'V',a:m.Vm},{l:'Amperímetro en paralelo con R₁',u:'mA',a:c.A*1000}],s:`I = ${V}/(${R1}+${R2}) = ${nf(m.A*1000,3)} mA · V₂ = I·R₂ = ${nf(m.Vm,3)} V · con R₁ cortocircuitada: I = ${V}/${R2} = ${nf(c.A*1000,3)} mA`}},
 ()=>{const R=pick([100,220,470,1000]),Vs=[3,6,9],E=pick([[.01,-.02,.015],[-.01,.02,-.005],[.005,.01,-.01]]),I=Vs.map((v,k)=>Math.round(v/R*(1+E[k])*1e5)/100),Rm=Vs.reduce((a,v,k)=>a+v/(I[k]/1000),0)/3,err=(Rm-R)/R*100;
  return{t:`Se ensaya una resistencia de <b>${R} Ω</b> y se miden estas intensidades: <b>${nf(I[0],2)} mA</b> a 3 V, <b>${nf(I[1],2)} mA</b> a 6 V y <b>${nf(I[2],2)} mA</b> a 9 V. Calcula la resistencia media medida (Ω) y su error respecto al valor nominal (%).`,
  f:[{l:'Resistencia media',u:'Ω',a:Rm},{l:'Error respecto al nominal',u:'%',a:err}],s:`R = V/I en cada medida: ${Vs.map((v,k)=>nf(v/(I[k]/1000),2)).join(' Ω, ')} Ω · media = ${nf(Rm,2)} Ω · error = (${nf(Rm,2)} − ${R})/${R} = ${nf(err,3)} %`}},
 ()=>{let Vs,Vf,If,Vr;do{Vs=pick([5,9,12,24]);Vf=pick([1.8,2,2.1,3.2]);If=pick([10,15,20]);Vr=Vs-Vf}while(Vr<1.5);const x=CC.led({Vs,Vf,If,N:1});
  return{t:`Un LED de <b>${nf(Vf,1)} V</b> y <b>${If} mA</b> se alimenta con <b>${Vs} V</b>. Se monta la resistencia comercial de la serie E12 igual o inmediatamente superior a la calculada. ¿Cuál es su valor (Ω) y qué intensidad circula realmente (mA)?`,
  f:[{l:'Resistencia comercial',u:'Ω',a:x.Rc},{l:'Intensidad real',u:'mA',a:x.I*1000}],s:`R = ${nf(x.Vr,2)}/${nf(If/1000,3)} = ${nf(x.R,2)} Ω ⇒ E12: ${nf(x.Rc,0)} Ω · I = ${nf(x.Vr,2)}/${nf(x.Rc,0)} = ${nf(x.I*1000,3)} mA`}}],
calculos:[
 ()=>{const L=pick([5,10,20,50]),S=pick([1,1.5,2.5,4]),I=pick([2,5,10]),R=CC.resist(.0172,L,S);
  return{t:`Un cable de cobre (ρ = 0,0172 Ω·mm²/m) de <b>${L} m</b> y <b>${nf(S,1)} mm²</b> transporta <b>${I} A</b>. Calcula su resistencia, la caída de tensión y la potencia que pierde.`,
  f:[{l:'Resistencia',u:'Ω',a:R},{l:'Caída de tensión',u:'V',a:R*I},{l:'Potencia perdida',u:'W',a:R*I*I}],s:`R = 0,0172·${L}/${nf(S,1)} = ${nf(R,4)} Ω · ΔV = R·I = ${nf(R*I,3)} V · P = R·I² = ${nf(R*I*I,3)} W`}},
 ()=>{const P=pick([10,60,100,500,1500]),hd=pick([1,2,4,8]),d=pick([10,30,365]),pr=pick([.12,.15,.2]),E=P*hd*d/1000;
  return{t:`Un aparato de <b>${P} W</b> funciona <b>${hd} h</b> al día durante <b>${d}</b> días. Con la electricidad a <b>${nf(pr,2)} €/kWh</b>, calcula la energía (kWh) y el coste (€).`,
  f:[{l:'Energía',u:'kWh',a:E},{l:'Coste',u:'€',a:E*pr}],s:`E = ${P}·${hd}·${d}/1000 = ${nf(E,3)} kWh · coste = ${nf(E,3)} × ${nf(pr,2)} = ${nf(E*pr,3)} €`}},
 ()=>{const V=pick([12,24,48]),I=pick([2,4,5,10]),Ri=pick([.2,.5,.8]),Pm=pick([2,5,10]),n=pick([1500,3000]),o=CC.motor({V,I,Ri,Pm,n});
  return{t:`Un motor de c.c. de <b>${V} V</b> absorbe <b>${I} A</b>; su inducido tiene <b>${nf(Ri,1)} Ω</b>, las pérdidas mecánicas son de <b>${Pm} W</b> y gira a <b>${n} rpm</b>. Calcula la potencia útil (W), el rendimiento (%) y el par útil (N·m).`,
  f:[{l:'Potencia útil',u:'W',a:o.Pu},{l:'Rendimiento',u:'%',a:o.eta*100},{l:'Par útil',u:'N·m',a:o.M}],s:`Pabs = ${V}·${I} = ${V*I} W · Joule = ${nf(Ri*I*I,2)} W · Pútil = ${nf(o.Pu,2)} W · η = ${nf(o.eta*100,2)} % · M = ${nf(o.Pu,2)}/${nf(o.w,2)} = ${nf(o.M,4)} N·m`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'ohm',tolNote:'Se admite un 1 % de error. '};
};
