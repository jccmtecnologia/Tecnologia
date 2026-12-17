/* ===== Motor de cálculo del laboratorio de materiales y fabricación (funciones puras, sin DOM) =====
   Unidades: ρ en kg/m³, E en GPa, σ en MPa (límite elástico; en frágiles y polímeros, resistencia a tracción o flexión),
   k en W/(m·K), precio en €/kg, huella en kg CO₂e por kg de material primario.
   Todos los valores son orientativos y redondeados, propios de este laboratorio didáctico: no sustituyen a la ficha técnica del fabricante. */
const MAT=(function(){
const PI=Math.PI;
/* id, nombre, familia, ρ, E, σ, k, precio, CO₂ primario, relación CO₂ reciclado/primario, reciclabilidad, nuevo material, frágil */
const MATS=[
 ['acero','Acero al carbono (S275)','Metal férreo',7850,210,275,50,0.9,1.9,0.4,'Sí',0],
 ['inox','Acero inoxidable (AISI 304)','Metal férreo',7900,193,215,16,3.5,5.5,0.35,'Sí',0],
 ['aluminio','Aleación de aluminio (6061-T6)','Metal no férreo',2700,69,275,167,3,9,0.07,'Sí',0],
 ['cobre','Cobre','Metal no férreo',8940,120,70,390,9,4,0.3,'Sí',0],
 ['titanio','Aleación de titanio (Ti-6Al-4V)','Metal no férreo',4430,114,880,7,30,40,0.3,'Sí',0],
 ['pla','PLA (bioplástico)','Polímero termoplástico',1240,3.5,50,0.13,2.5,2,0.6,'Limitada',1],
 ['abs','ABS','Polímero termoplástico',1050,2.2,40,0.17,2.5,3.5,0.5,'Limitada',0],
 ['pead','Polietileno de alta densidad (PEAD)','Polímero termoplástico',960,1,26,0.45,1.4,1.9,0.5,'Sí',0],
 ['epoxi','Resina epoxi','Polímero termoestable',1200,3,60,0.2,6,6,1,'No',0],
 ['pino','Madera de pino (en la dirección de la fibra)','Madera',500,10,40,0.12,0.6,0.4,1,'Sí',0],
 ['vidrio','Vidrio sodocálcico','Cerámico y vidrio',2500,70,45,1,1.2,1.1,0.7,'Sí',0,1],
 ['alumina','Alúmina (cerámica técnica)','Cerámico y vidrio',3900,370,300,30,20,3,1,'No',0,1],
 ['gfrp','Fibra de vidrio con poliéster (GFRP)','Material compuesto',1900,25,250,0.4,4.5,7,1,'No',0],
 ['cfrp','Fibra de carbono con epoxi (CFRP)','Material compuesto',1600,70,600,5,40,30,1,'Limitada',1]
].map(a=>({id:a[0],n:a[1],fam:a[2],rho:a[3],E:a[4],sy:a[5],k:a[6],precio:a[7],co2:a[8],krec:a[9],rec:a[10],nuevo:!!a[11],fragil:!!a[12]}));
/* Materiales candidatos para piezas estructurales: se excluyen los frágiles (vidrio, cerámicas), que rompen sin aviso a tracción o flexión */
const ESTR=()=>MATS.filter(m=>!m.fragil).map(m=>m.id);
const get=id=>MATS.find(m=>m.id===id);
/* Propiedades específicas: E/ρ en MJ/kg (= 10⁶ m²/s²) y σ/ρ en kJ/kg */
function props(id){const m=get(id);return Object.assign({},m,{Esp:m.E*1000/m.rho,Ssp:m.sy*1000/m.rho})}
/* Pieza de volumen V (cm³): masa (kg), coste (€) y huella (kg CO₂e) del material primario */
function pieza(id,V){const m=get(id),masa=m.rho*V*1e-6;return {masa,coste:masa*m.precio,co2:masa*m.co2}}
/* Tirante a tracción: F en kN, L en m, alargamiento máximo d en mm, coeficiente de seguridad n.
   A por resistencia = n·F/σ · A por rigidez = F·L/(E·d) · se toma la mayor (mm²) */
function tirante({id,F,L,d,n}){
 const m=get(id),N=F*1e3,Lmm=L*1e3,Ar=n*N/m.sy,Ak=N*Lmm/(m.E*1e3*d),A=Math.max(Ar,Ak),masa=m.rho*A*1e-6*L;
 return {id,Ar,Ak,A,manda:Ar>=Ak?'resistencia':'rigidez',masa,coste:masa*m.precio,co2:masa*m.co2}}
/* Ménsula (voladizo) de sección cuadrada de lado b con la carga F (N) en el extremo, L en mm, flecha máxima d en mm.
   σ = 6·F·L/b³ ≤ σ/n ⇒ b = (6·n·F·L/σ)^(1/3) · flecha = 4·F·L³/(E·b⁴) ≤ d ⇒ b = (4·F·L³/(E·d))^(1/4) */
function voladizo({id,F,L,d,n}){
 const m=get(id),br=Math.cbrt(6*n*F*L/m.sy),bk=Math.pow(4*F*L*L*L/(m.E*1e3*d),.25),b=Math.max(br,bk),masa=m.rho*b*b*L*1e-9;
 return {id,br,bk,b,manda:br>=bk?'resistencia':'rigidez',masa,coste:masa*m.precio,co2:masa*m.co2}}
/* Selección ponderada entre los materiales no frágiles: puntuación = Σ wᵢ·(mejor valor / valor del material) / Σ wᵢ (1 = el mejor en todo).
   modo 'tirante' (F kN, L m, d mm) o 'voladizo' (F N, L mm, d mm); pesos de masa, coste y huella entre 0 y 5. */
function ranking({modo,F,L,d,n,wm,wc,wh,ids}){
 const f=modo==='voladizo'?voladizo:tirante,list=(ids||ESTR()).map(id=>f({id,F,L,d,n}));
 const mn=k=>Math.min(...list.map(x=>x[k])),bm=mn('masa'),bc=mn('coste'),bh=mn('co2'),W=wm+wc+wh||1;
 list.forEach(x=>{x.punt=(wm*bm/x.masa+wc*bc/x.coste+wh*bh/x.co2)/W});
 return list.sort((a,b)=>b.punt-a.punt)}
/* Ciclo de vida simplificado (kg CO₂e), método de cargas evitadas:
   material = m·[(1−r)·c + r·c·krec] · fabricación = m·e·f · transporte = (m/1000)·D·fT · uso = P·h·años·f/1000 · fin de vida = −m·rFin·c·(1−krec) */
const PROC={inyeccion:['Moldeo por inyección',2],mecanizado:['Mecanizado (arranque de viruta)',3],deformacion:['Conformado por deformación (estampado, plegado)',0.6],fundicion:['Fundición y moldeo de metales',2.5],fdm:['Impresión 3D FDM',15]};
const TRANS={camion:['Camión',0.1],tren:['Tren de mercancías',0.03],barco:['Barco portacontenedores',0.015],avion:['Avión de carga',0.8]};
function acv({id,m,r,proc,D,modo,P,h,anios,f,rFin}){
 const x=get(id),c=x.co2,mat=m*((1-r)*c+r*c*x.krec),fab=m*PROC[proc][1]*f,tra=m/1000*D*TRANS[modo][1],uso=P*h*anios*f/1000,fin=-m*rFin*c*(1-x.krec);
 const fases={mat,fab,tra,uso,fin},tot=mat+fab+tra+uso+fin,pos=['mat','fab','tra','uso'],dom=pos.reduce((a,k)=>fases[k]>fases[a]?k:a,'mat');
 return {fases,tot,dom,bruto:mat+fab+tra+uso}}
const FASE={mat:'Materia prima',fab:'Fabricación',tra:'Transporte',uso:'Uso',fin:'Fin de vida'};
/* Generador determinista (mulberry32) y normal por Box-Muller: la misma semilla da la misma muestra */
function rnd(seed){let a=seed>>>0;return ()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
function muestra({nom,mu,s,n,seed}){const g=rnd(seed),xs=[];
 for(let k=0;k<n;k++){const u=Math.max(g(),1e-12),v=g(),z=Math.sqrt(-2*Math.log(u))*Math.cos(2*PI*v);xs.push(Math.round((nom+mu+s*z)*1000)/1000)}
 return xs}
/* Estadística de control: media, desviación típica muestral, piezas fuera de tolerancia, Cp = (LSS−LSI)/6s, Cpk = mín(LSS−x̄, x̄−LSI)/3s */
function control(xs,nom,tol){
 const n=xs.length,me=xs.reduce((a,b)=>a+b,0)/n,s=n>1?Math.sqrt(xs.reduce((a,b)=>a+(b-me)*(b-me),0)/(n-1)):0,LSI=nom-tol,LSS=nom+tol,fuera=xs.filter(x=>x<LSI-1e-9||x>LSS+1e-9).length;
 const Cp=s>0?2*tol/(6*s):Infinity,Cpk=s>0?Math.min(LSS-me,me-LSI)/(3*s):Infinity;
 return {n,me,s,min:Math.min(...xs),max:Math.max(...xs),LSI,LSS,fuera,pf:fuera/n*100,Cp,Cpk,veredicto:Cpk>=1.33?'capaz':Cpk>=1?'justo':'no capaz'}}
/* Pie de rey (calibre): apreciación = 1/n mm · lectura = L₀ + k·apreciación (k = división del nonio que coincide) */
function nonio({L0,n,k}){const a=1/n;return {a,lect:L0+k*a}}
/* Impresión 3D FDM, modelo simplificado: las paredes (perímetros × ancho de extrusión) cubren toda la superficie y el resto se rellena.
   forma 'prisma' (a × b × c) o 'cilindro' (diámetro a, altura c); medidas en mm; filamento de 1,75 mm */
function fdm({forma,a,b,c,rell,capa,per,ancho,caudal,rho,precio,P,maq}){
 const V=forma==='cilindro'?PI*a*a/4*c:a*b*c,S=forma==='cilindro'?PI*a*c+2*PI*a*a/4:2*(a*b+a*c+b*c);
 const Vp=Math.min(V,S*per*ancho),Vf=Vp+(V-Vp)*rell,masa=Vf/1000*rho,t=Vf/caudal/3600;
 return {V,S,Vp,Vf,masa,lon:Vf/(PI*0.875*0.875)/1000,t,capas:Math.ceil(c/capa-1e-9),E:P*t/1000,coste:masa/1000*precio+t*maq}}
/* Técnicas de fabricación (coste fijo de preparación o utillaje y coste por pieza, orientativos para una pieza pequeña) */
const TEC=[
 {id:'fdm',n:'Impresión 3D FDM',Cf:0,cu:3,nota:'Prototipos y series muy cortas; sin utillaje.'},
 {id:'sla',n:'Impresión 3D de resina (SLA)',Cf:0,cu:6,nota:'Mucho detalle y buen acabado; resina con precauciones de manipulación.'},
 {id:'laser',n:'Corte láser de chapa o tablero',Cf:30,cu:1.5,nota:'Sólo piezas planas o montadas a partir de piezas planas.'},
 {id:'cnc',n:'Fresado CNC',Cf:120,cu:8,nota:'Metales y plásticos técnicos; programación y amarre de la pieza.'},
 {id:'iny',n:'Moldeo por inyección',Cf:4000,cu:0.4,nota:'Grandes series; el molde es caro y tarda en fabricarse.'}];
const tec=id=>TEC.find(t=>t.id===id);
/* Punto de equilibrio entre dos técnicas: N* = (Cf₂ − Cf₁)/(cu₁ − cu₂), sólo si existe (N* > 0) */
function equilibrio({Cf1,cu1,Cf2,cu2}){if(cu1===cu2)return {N:null};const N=(Cf2-Cf1)/(cu1-cu2);return {N:N>0?N:null}}
const total=(t,N)=>t.Cf+t.cu*N;
/* Técnica más barata para N piezas; por defecto entre las que fabrican piezas en tres dimensiones (sin el corte láser) */
function mejorTec(N,ids){const l=(ids||['fdm','sla','cnc','iny']).map(tec);return l.reduce((a,t)=>total(t,N)<total(a,N)?t:a,l[0])}
/* Seguridad e higiene: riesgos y medidas de protección por proceso del taller (criterio didáctico) */
const SEG={
 fdm:{n:'Impresora 3D FDM',r:['Quemaduras con la boquilla y la cama caliente','Partículas ultrafinas y vapores al fundir el plástico (más con ABS)','Atrapamiento con los ejes en movimiento'],m:['Ventilar el aula o usar impresora con carcasa y filtro','No tocar la boquilla ni la cama hasta que se enfríen','Retirar la pieza con la espátula y guantes si está caliente','No meter las manos mientras imprime']},
 laser:{n:'Cortadora láser',r:['Radiación láser que daña ojos y piel','Incendio del material','Humos tóxicos (el PVC desprende cloro: está prohibido cortarlo)'],m:['Tapa cerrada con enclavamiento: no se anula nunca','Extracción de humos encendida','Vigilar el corte sin ausentarse y tener extintor de CO₂ cerca','Cortar sólo materiales autorizados']},
 cnc:{n:'Fresadora CNC',r:['Proyección de virutas','Atrapamiento con la herramienta o el husillo','Cortes y ruido'],m:['Gafas de protección y carenado cerrado','Pelo recogido, sin prendas sueltas y sin guantes cerca de la herramienta','Protección auditiva si hay ruido continuo','Amarre firme de la pieza y parada de emergencia a mano']},
 taladro:{n:'Taladro de columna',r:['Atrapamiento con la broca','Proyección de virutas','Giro de la pieza si no está sujeta'],m:['Gafas de protección','Sujetar la pieza con mordaza, nunca con la mano','Pelo recogido y sin guantes ni prendas sueltas','Retirar la llave del portabrocas antes de arrancar']},
 soldadura:{n:'Soldador de estaño (electrónica)',r:['Quemaduras con la punta caliente','Humos del fundente','Salpicaduras de estaño'],m:['Soldador siempre en su soporte','Extracción o ventilación de humos','Gafas de protección','Lavarse las manos al terminar']},
 resinas:{n:'Resinas, adhesivos y lijado',r:['Inhalación de vapores y de polvo fino','Irritación o sensibilización de la piel','Salpicaduras en los ojos'],m:['Mascarilla con filtro adecuado (FFP2 para polvo)','Guantes de nitrilo','Gafas de protección','Trabajar con ventilación y leer la ficha de seguridad']}};
return {MATS,ESTR,get,props,pieza,tirante,voladizo,ranking,PROC,TRANS,acv,FASE,rnd,muestra,control,nonio,fdm,TEC,tec,equilibrio,total,mejorTec,SEG}})();
