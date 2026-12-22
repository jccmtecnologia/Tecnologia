/* ===== Motor de cálculo del laboratorio de tecnología sostenible (funciones puras, sin DOM) =====
   Potencias en MW (centrales y mercado) o en W y kW (vivienda), energías en kWh, MWh o GWh según se indica,
   precios en €/kWh o €/MWh y emisiones en kg o t de CO₂. Los modelos son simplificados y didácticos; los precios,
   los factores de emisión, los rendimientos y las ofertas del mercado son valores orientativos. */
const SOS=(function(){
const PI=Math.PI,G=9.81,RHO_AGUA=1000,RHO_AIRE=1.225,HORAS_ANO=8760,HOGAR=3500;
/* ---------- 1 · Centrales de generación eléctrica ----------
   Hidráulica: P = ρ·g·Q·H·η · Eólica: P_viento = ½·ρ·A·v³ por aerogenerador y P = mín(C_p·P_viento, P_n), nula fuera de 3–25 m/s ·
   Fotovoltaica: E = P_pico·H_irradiación·PR, superficie = P_pico/(η_módulo·1 kW/m²) · Térmica: E_primaria = E/η y CO₂ = E_primaria·f. */
const COMB={gas:{n:'Gas natural (ciclo combinado)',f:0.202},carbon:{n:'Carbón (central convencional)',f:0.341}};
function central(o){
 const t=o.tipo;let P=0,h=o.horas,Eprim=null,co2=0,area=null,Pv=null;
 if(t==='hidraulica'){P=RHO_AGUA*G*o.Q*o.H*o.eta/1e6;}
 else if(t==='eolica'){Pv=0.5*RHO_AIRE*PI*o.D*o.D/4*o.v**3/1e6;const pt=(o.v>=3&&o.v<=25)?Math.min(o.Cp*Pv,o.Pn):0;P=o.N*pt;}
 else if(t==='fotovoltaica'){P=o.Pp;h=o.Ir*o.PR;area=o.Pp*1000/o.Em;}
 else{P=o.P;}
 const E=P*h/1000; /* GWh */
 if(t==='hidraulica')Eprim=E/o.eta;
 else if(t==='eolica')Eprim=o.N*Pv*h/1000;
 else if(t==='fotovoltaica')Eprim=area*o.Ir/1e6;
 else{Eprim=E/o.eta;co2=Eprim*COMB[o.comb].f;} /* kt de CO₂ = GWh · t/MWh */
 const rend=Eprim>0?E/Eprim:null;
 return {P,E,h,fc:h/HORAS_ANO,Eprim,rend,co2,int:E>0?co2/E*1000:0,hogares:E*1e6/HOGAR,area,Pv}}
/* ---------- 2 · Mercado eléctrico y factura ----------
   A) Casación marginalista de una hora: las ofertas se ordenan por precio y la última que hace falta para cubrir la demanda
   marca el precio que cobran todas. El ciclo combinado oferta (gas + CO₂·0,202)/0,55 y el carbón (12 + CO₂·0,341)/0,38 €/MWh. */
const ETA_CC=0.55,ETA_CB=0.38;
function ofertas({viento,sol,gas,co2}){
 return [
  {k:'eolica',n:'Eólica',q:28000*viento,p:0,f:0,ren:1},
  {k:'solar',n:'Solar fotovoltaica',q:30000*sol,p:0,f:0,ren:1},
  {k:'nuclear',n:'Nuclear',q:7000,p:5,f:0,ren:0},
  {k:'hidraulica',n:'Hidráulica',q:8000,p:40,f:0,ren:1},
  {k:'cogeneracion',n:'Cogeneración y otras',q:4000,p:60,f:0.3,ren:0},
  {k:'ciclo',n:'Ciclo combinado',q:25000,p:(gas+co2*0.202)/ETA_CC,f:0.202/ETA_CC,ren:0},
  {k:'carbon',n:'Carbón',q:2000,p:(12+co2*0.341)/ETA_CB,f:0.341/ETA_CB,ren:0}]}
function casacion(o){
 const of=ofertas(o).map((x,i)=>({...x,i})).sort((a,b)=>a.p-b.p||a.i-b.i);
 let acc=0,marg=null;
 of.forEach(x=>{x.desde=acc;const c=Math.max(0,Math.min(x.q,o.D-acc));x.cas=c;if(marg===null&&acc+x.q>=o.D)marg=x;acc+=x.q});
 const cub=marg!==null,precio=cub?marg.p:null;
 const ren=of.reduce((s,x)=>s+x.cas*x.ren,0),em=of.reduce((s,x)=>s+x.cas*x.f,0),cas=of.reduce((s,x)=>s+x.cas,0);
 const ingRen=cub?of.reduce((s,x)=>s+x.cas*x.ren*precio,0):0;
 return {of,cub,precio,marg:cub?marg.n:null,ren:ren/o.D,em,int:em/cas*1000,coste:cub?precio*o.D:null,ingRen,cap:acc}}
/* B) Factura doméstica de un mes (30 días). Precios orientativos: punta 0,20, llano 0,13 y valle 0,09 €/kWh; potencia
   0,08 €/kW·día; impuesto eléctrico 5,1127 % de potencia + energía; alquiler del contador 0,027 €/día; IVA 21 %. */
const TAR={punta:0.20,llano:0.13,valle:0.09,pot:0.08,iee:0.051127,alq:0.027,iva:0.21,dias:30};
function factura({Pc,E,pu,va,d}){
 va=Math.min(va,1-pu);const ll=1-pu-va,mov=E*pu*d;
 const Ep=E*pu-mov,El=E*ll,Ev=E*va+mov;
 const tp=Pc*TAR.pot*TAR.dias,te=Ep*TAR.punta+El*TAR.llano+Ev*TAR.valle,iee=(tp+te)*TAR.iee,alq=TAR.alq*TAR.dias,base=tp+te+iee+alq,iva=base*TAR.iva,total=base+iva;
 return {va,ll,Ep,El,Ev,tp,te,iee,alq,base,iva,total,medio:E>0?total/E:null}}
function ahorroFactura(o){return factura({...o,d:0}).total-factura(o).total}
/* ---------- 3 · Consumo y ahorro ----------
   A) Iluminación: consumo = n·P·h·365/1000 kWh · lámparas compradas en 10 años = n·⌈h·3650/vida⌉ · retorno = n·precio_nueva/ahorro anual. */
const LAMP={incandescente:{n:'Incandescente',P:60,vida:1000,c:1},halogena:{n:'Halógena',P:42,vida:2000,c:2.5},compacta:{n:'Fluorescente compacta',P:14,vida:8000,c:5},led:{n:'LED',P:8.5,vida:15000,c:4}};
const ceil=x=>Math.ceil(x-1e-9);
function lamparas({a,b,n,h,pr,f}){
 const A=LAMP[a],B=LAMP[b],ha=h*365;
 const EA=n*A.P*ha/1000,EB=n*B.P*ha/1000,dE=EA-EB,ah=dE*pr,inv=n*B.c;
 const cA=10*EA*pr+n*ceil(h*3650/A.vida)*A.c,cB=10*EB*pr+n*ceil(h*3650/B.vida)*B.c;
 return {EA,EB,dE,ah,inv,ret:ah>0?inv/ah:null,cA,cB,co2:dE*f}}
/* B) Consumo en espera: E = n·P_espera·h·365/1000 kWh */
function espera({n,W,h,pr,f}){const E=n*W*h*365/1000;return {E,c:E*pr,co2:E*f,pct:E/HOGAR*100}}
/* ---------- 4 · Instalaciones de la vivienda ----------
   A) Circuitos interiores (ITC-BT-25, valores habituales): I = P/(230·cos φ) · ΔU = 2·L·I·cos φ/(γ·S), γ = 48 m/(Ω·mm²) (cobre caliente,
   orientativo) · límite del 3 % · pérdidas = R·I², R = 2L/(γ·S). */
const CIRC={C1:{n:'C1 · Iluminación',pia:10,s:1.5},C2:{n:'C2 · Tomas de uso general',pia:16,s:2.5},C3:{n:'C3 · Cocina y horno',pia:25,s:6},C4:{n:'C4 · Lavadora, lavavajillas y termo',pia:20,s:4},C5:{n:'C5 · Tomas de baño y cocina',pia:16,s:2.5}};
const V=230,GAMMA=48,LIM_DU=3;
function circuito({c,P,L,S,fp}){
 const C=CIRC[c],I=P/(V*fp),R=2*L/(GAMMA*S),dU=R*I*fp,pct=dU/V*100,perd=R*I*I;
 const okI=I<=C.pia+1e-9,okS=S>=C.s-1e-9,okU=pct<=LIM_DU+1e-9;
 return {I,S,pia:C.pia,smin:C.s,dU,pct,perd,Pmax:C.pia*V*fp,okI,okS,okU,ok:okI&&okS&&okU}}
/* B) Calefacción y agua caliente: Q_calef = U·A·GD·24/1000 kWh · Q_ACS = L·4,18·45·365/3600 kWh (de 10 a 55 °C) ·
   energía final = (Q_calef + Q_ACS·(1 − f_solar))/rendimiento (COP en la bomba de calor) · coste y CO₂ con precios y factores orientativos. */
const SIST={gas:{n:'Caldera de gas natural',r:0.92,p:0.09,f:0.202},gasoleo:{n:'Caldera de gasóleo',r:0.88,p:0.11,f:0.27},electrico:{n:'Radiadores y termo eléctricos',r:1,p:0.15,f:0.15},bomba:{n:'Bomba de calor (aerotermia)',r:3.5,p:0.15,f:0.15},biomasa:{n:'Caldera de biomasa (pellets)',r:0.85,p:0.07,f:0.018}};
function clima({U,A,GD,L,fs,sis}){
 const S=SIST[sis],Qc=U*A*GD*24/1000,Qa=L*4.18*45*365/3600,sol=Qa*fs,Qn=Qc+Qa-sol,Ef=Qn/S.r;
 return {Qc,Qa,sol,Qn,Ef,coste:Ef*S.p,co2:Ef*S.f,r:S.r}}
/* ---------- 5 · Autoconsumo fotovoltaico ----------
   Producción = P·horas equivalentes · autoconsumida = mín(producción·simultaneidad, consumo) · compensación de excedentes limitada
   al coste de la energía comprada · retorno = inversión/ahorro anual (sin degradación ni cambios de precio). */
const FE_RED=0.15,VIDA=25;
const MES_PROD=[5.5,6.5,8.5,9.5,10.5,11,11.5,10.5,9,7.5,5.5,4.5],MES_CONS=[9.5,8.5,8.5,7.5,7.5,8,9,8.5,7.5,8,8.5,9];
function autoconsumo({kw,he,C,s,pc,pe,ci}){
 const prod=kw*he,auto=Math.min(prod*s,C),exc=prod-auto,red=C-auto,comp=Math.min(exc*pe,red*pc),ah=auto*pc+comp,inv=kw*ci;
 return {prod,auto,exc,red,cob:auto/C,comp,ah,inv,ret:ah>0?inv/ah:null,ben:ah*VIDA-inv,co2:prod*FE_RED}}
/* ---------- Cálculos de la calculadora ---------- */
const hidro=({Q,H,eta,h})=>{const P=RHO_AGUA*G*Q*H*eta/1e6;return {P,E:P*h/1000}};
const aero=({D,v,Cp})=>{const Pv=0.5*RHO_AIRE*PI*D*D/4*v**3/1000;return {A:PI*D*D/4,Pv,P:Pv*Cp}}; /* kW */
function facturaSimple({Pc,E,pe,pp,dias}){const tp=Pc*pp*dias,te=E*pe,iee=(tp+te)*TAR.iee,alq=TAR.alq*dias,base=tp+te+iee+alq,iva=base*TAR.iva;return {tp,te,iee,alq,base,iva,total:base+iva}}
function mejora({P1,P2,h,pr,inv}){const dE=(P1-P2)*h/1000,ah=dE*pr;return {dE,ah,ret:ah>0?inv/ah:null}}
function caida({P,L,S}){const I=P/V,dU=2*L*I/(GAMMA*S);return {I,dU,pct:dU/V*100}}
function transmision({U,A,GD}){const H=U*A;return {H,Q:H*GD*24/1000}}
return {PI,HOGAR,HORAS_ANO,COMB,central,ETA_CC,ETA_CB,ofertas,casacion,TAR,factura,ahorroFactura,LAMP,lamparas,espera,CIRC,V,GAMMA,LIM_DU,circuito,SIST,clima,FE_RED,VIDA,MES_PROD,MES_CONS,autoconsumo,hidro,aero,facturaSimple,mejora,caida,transmision};
})();
