/* ===== Datos de materiales y modelos de los ensayos (valores orientativos) ===== */
const MAT=(function(){
/* E en GPa, tensiones en MPa, deformaciones en tanto por uno, Z en %, durezas orientativas */
const L=[
 {id:'s275',n:'Acero S275 (estructural)',red:'BCC',E:210,se:275,sR:430,eu:.18,er:.28,Z:60,plateau:.018,HB:130,HV:135,HRB:74,HRC:null,K:30,ch:{lo:6,hi:150,T0:-15,C:18},c:'#9fb4c8'},
 {id:'c45',n:'Acero C45 templado y revenido',red:'BCC',E:210,se:490,sR:700,eu:.10,er:.16,Z:45,HB:210,HV:220,HRB:95,HRC:18,K:30,ch:{lo:5,hi:80,T0:5,C:20},c:'#7fa0c0'},
 {id:'temp',n:'Acero templado (herramientas)',red:'BCC',E:210,se:1500,sR:1800,eu:.03,er:.045,Z:15,HB:600,HV:700,HRB:null,HRC:60,K:30,ch:{lo:4,hi:20,T0:40,C:25},c:'#6d84a8'},
 {id:'inox',n:'Acero inoxidable austenítico',red:'FCC',E:193,se:215,sR:540,eu:.45,er:.55,Z:65,HB:160,HV:170,HRB:82,HRC:null,K:30,ch:{lo:180,hi:200,T0:-150,C:40},c:'#c6d2de'},
 {id:'al',n:'Aluminio 6061-T6',red:'FCC',E:69,se:275,sR:310,eu:.08,er:.12,Z:40,HB:95,HV:107,HRB:60,HRC:null,K:10,ch:{lo:18,hi:22,T0:-150,C:40},c:'#d7dde6'},
 {id:'cu',n:'Cobre recocido',red:'FCC',E:117,se:70,sR:220,eu:.35,er:.45,Z:70,HB:45,HV:50,HRB:null,HRC:null,K:10,ch:{lo:60,hi:70,T0:-150,C:40},c:'#d9925f'},
 {id:'lat',n:'Latón CuZn37',red:'FCC',E:105,se:150,sR:350,eu:.40,er:.50,Z:60,HB:100,HV:105,HRB:55,HRC:null,K:10,ch:{lo:40,hi:50,T0:-150,C:40},c:'#d8b65a'},
 {id:'fg',n:'Fundición gris (frágil)',red:'—',E:100,se:200,sR:200,eu:.004,er:.004,Z:0,brittle:true,HB:200,HV:210,HRB:94,HRC:null,K:30,ch:{lo:3,hi:4,T0:0,C:30},c:'#8a8f96'}];
const byId=id=>L.find(m=>m.id===id)||L[0];
/* curva convencional σ(ε) del ensayo de tracción */
function sigma(m,e){const Ee=m.E*1000,ey=m.se/Ee;
 if(e<=0)return 0;
 if(m.brittle)return e<=m.er?m.sR*(1-Math.pow(1-e/m.er,1.6)):0;
 if(m.plateau){if(e<=ey)return Ee*e;if(e<=m.plateau)return m.se;
  if(e<=m.eu){const x=(e-m.plateau)/(m.eu-m.plateau);return m.se+(m.sR-m.se)*(1-Math.pow(1-x,2.2))}}
 else{const ep=ey*.8;if(e<=ep)return Ee*e;
  if(e<=m.eu){/* transición suave: Ramberg-Osgood invertido numéricamente */return roInv(m,e)}}
 if(e<=m.er){const x=(e-m.eu)/(m.er-m.eu);return m.sR-(m.sR*.22)*x*x}
 return 0}
function roInv(m,e){const Ee=m.E*1000,n=Math.log((m.eu-m.sR/Ee)/.002)/Math.log(m.sR/m.se);
 const eps=s=>s/Ee+.002*Math.pow(s/m.se,n);let lo=0,hi=m.sR;for(let i=0;i<50;i++){const mid=(lo+hi)/2;if(eps(mid)<e)lo=mid;else hi=mid}return Math.min(lo,m.sR)}
/* el límite elástico convencional (0,2 %) de la curva coincide con m.se */
function curve(m,N=400){const out={e:[],s:[]};for(let i=0;i<=N;i++){const e=m.er*i/N;out.e.push(e);out.s.push(sigma(m,e))}return out}
/* dureza: huellas a partir de la dureza del material */
const brinellD=(HB,P,D)=>{const k=2*P/(Math.PI*D*HB);return Math.sqrt(D*D-(D-k)*(D-k))};
const HBof=(P,D,d)=>2*P/(Math.PI*D*(D-Math.sqrt(D*D-d*d)));
const vickersD=(HV,P)=>Math.sqrt(1.8544*P/HV),HVof=(P,d)=>1.8544*P/(d*d);
/* Charpy: energía absorbida según la temperatura (transición dúctil-frágil) */
const charpyE=(m,T)=>m.ch.lo+(m.ch.hi-m.ch.lo)/2*(1+Math.tanh((T-m.ch.T0)/m.ch.C));
const G=9.81;
return {L,byId,sigma,curve,brinellD,HBof,vickersD,HVof,charpyE,G};
})();
