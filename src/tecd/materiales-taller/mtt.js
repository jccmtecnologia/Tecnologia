/* ===== Motor del laboratorio de materiales y taller (funciones puras, sin DOM) =====
   Datos orientativos de 1.º y 3.º de ESO. Densidad en g/cm³, precio en €/kg y huella en kg de CO₂ equivalente por kg de material. */
const MTT=(function(){
const aciertos=(l,r)=>l.reduce((n,c,i)=>n+(r[i]===c[1]?1:0),0);
/* clave: [nombre, familia, densidad, precio, huella de material nuevo, huella de material reciclado, propiedades] */
const MAT={
 carton:['Cartón ondulado','madera y derivados',.15,1.5,1,.8,'renov dobla tijeras'],
 pino:['Madera de pino','madera y derivados',.5,2.5,.4,.4,'renov rigido marq'],
 contra:['Contrachapado','madera y derivados',.6,3,.7,.4,'renov rigido marq'],
 dm:['Tablero DM','madera y derivados',.75,1.5,.8,.5,'renov rigido marq'],
 pp:['Polipropileno (PP)','plástico',.9,4,2.5,1.3,'agua dobla tijeras'],
 pmma:['Metacrilato (PMMA)','plástico',1.18,8,5.5,2.5,'agua rigido transp golpe marq'],
 pla:['PLA de impresora 3D','plástico',1.24,20,3,2,'renov rigido'],
 vidrio:['Vidrio','pétreo',2.5,3,1.4,.8,'agua rigido transp'],
 aluminio:['Aluminio','metal',2.7,8,8,.8,'agua rigido dobla cond muycond'],
 acero:['Acero','metal',7.85,3,2.2,.6,'rigido dobla cond iman solda'],
 cobre:['Cobre','metal',8.96,12,4,1.2,'agua rigido dobla cond muycond solda']};
const tiene=(k,p)=>p==='ligero'?MAT[k][2]<1.5:MAT[k][6].split(' ').includes(p);
/* ---------- 1 · Familias y ensayos ---------- */
const FAM=[['Una viga de roble','ma','Sale del tronco de un árbol.'],['Una lata de refresco','me','Es de aluminio o de hojalata, que es acero con una capa de estaño.'],['Una botella de agua','pl','Es de PET, un plástico que sale del petróleo.'],['Un azulejo','pe','Es cerámica: arcilla cocida.'],['Una camiseta de algodón','te','Se teje con las fibras de la planta del algodón.'],['Una hoja de papel','ma','Se hace con la celulosa de la madera.'],['El cable de cobre, sin su funda','me','El cobre es un metal. La funda sí es de plástico.'],['El cristal de una ventana','pe','El vidrio se hace fundiendo arena.']];
const NFAM=[['ma','madera y derivados'],['me','metal'],['pe','pétreo o cerámico'],['pl','plástico'],['te','textil']];
const MUE=[['pp',40],['acero',20],['pino',60],['aluminio',30],['pmma',25],['cobre',10],['dm',50],['vidrio',35]]; /* material y volumen en cm³ */
const ensayo=k=>({d:MAT[k][2],flota:MAT[k][2]<1,iman:tiene(k,'iman'),cond:tiene(k,'cond')});
/* materiales que encajan con los ensayos hechos: [balanza, agua, imán, pila] */
function encajan(i,on){const e=ensayo(MUE[i][0]);return MUE.map(m=>m[0]).filter(k=>{const q=ensayo(k);return (!on[0]||Math.abs(q.d-e.d)/e.d<.05)&&(!on[1]||q.flota===e.flota)&&(!on[2]||q.iman===e.iman)&&(!on[3]||q.cond===e.cond)})}
function muestra(i,on){const [k,V]=MUE[i];return {k,V,m:MAT[k][2]*V,...ensayo(k),q:encajan(i,on)}}
/* ---------- 2 · Elegir ---------- */
const COND={transp:'Deja pasar la luz y se ve a través',golpe:'Aguanta los golpes mejor que el vidrio',marq:'Se corta con la sierra de marquetería',rigido:'Es rígido',renov:'Viene de una fuente renovable',muycond:'Conduce muy bien la electricidad',solda:'Se suelda con estaño',dobla:'Se dobla sin romperse',agua:'No se estropea con el agua',ligero:'Es ligero',iman:'Lo atrae un imán',tijeras:'Se corta con tijeras fuertes'};
const ENC=[['La ventana',['transp','golpe','marq']],['El suelo',['rigido','renov','marq']],['Los contactos del interruptor',['muycond','solda','dobla']],['El tejado para la terraza',['agua','ligero','dobla']],['El cierre magnético de la puerta',['iman','rigido']],['El primer prototipo de la casa',['tijeras','renov','ligero']]];
const CAN=['carton','pino','contra','dm','pp','pmma','vidrio','aluminio','acero','cobre'];
const encargo=(i,k)=>{const c=ENC[i][1].map(p=>tiene(k,p));return {c,n:c.filter(Boolean).length,ok:c.every(Boolean),sol:CAN.filter(q=>ENC[i][1].every(p=>tiene(q,p)))}};
const PAN=['contra','dm','pp','pmma','aluminio','acero'],AREA=600; /* panel de 30 × 20 cm */
/* w: importancia de [ligereza, precio, huella, resistencia al agua]. Nota: 10 para el mejor y, para el resto, en proporción */
function matriz({t,w}){const f=PAN.map(k=>{const m=MAT[k][2]*AREA*t/10;return {k,m,p:m/1000*MAT[k][3],h:m/1000*MAT[k][4],a:tiene(k,'agua')}}),mi=q=>Math.min(...f.map(x=>x[q])),s=w.reduce((a,b)=>a+b,0);
 f.forEach(x=>{x.n=[10*mi('m')/x.m,10*mi('p')/x.p,10*mi('h')/x.h,x.a?10:0];x.T=s?x.n.reduce((a,b,i)=>a+b*w[i],0)/s:null});return {f,s,g:s?f.reduce((a,b)=>b.T>a.T?b:a):null}}
/* ---------- 3 · Residuos y huella ---------- */
const RES=[['Una caja de cartón limpia y plegada','az','Papel y cartón, sin restos de comida.'],['Una lata de refresco','am','Las latas son envases.'],['Un brik de leche','am','Es un envase, aunque lleve cartón.'],['Un tarro de mermelada, sin la tapa','ve','Los envases de vidrio van al verde. La tapa, al amarillo.'],['Una pila gastada','pu','Contiene sustancias peligrosas: hay puntos de recogida en tiendas y centros.'],['Las peladuras de una fruta','mr','Son materia orgánica: se convierten en compost.'],['Un bolígrafo gastado','gr','No es un envase, aunque sea de plástico.'],['El motor quemado de la maqueta','pu','Es un residuo eléctrico y electrónico.']];
const NRES=[['am','amarillo'],['az','azul'],['gr','gris o de resto'],['mr','marrón'],['pu','punto limpio o de recogida'],['ve','verde']];
const HUE=['carton','contra','pp','pla','pmma','aluminio','acero'],CAM=1e-4,COCHE=.12; /* camión: 0,1 kg por tonelada y km · coche: 0,12 kg por km */
function huella({k,m,r,u,km}){const M=MAT[k],q=m/1000,f=M[4]*(1-r/100)+M[5]*r/100,mat=q*f,tr=q*km*CAM;return {f,mat,tr,T:mat+tr,uso:(mat+tr)/u,base:q*M[4]+tr,coche:(mat+tr)/u/COCHE}}
/* ---------- 4 · Medir y despiezar ---------- */
const cabe=(W,H,a,b,s)=>{const x=Math.floor((W+s)/(a+s)+1e-9),y=Math.floor((H+s)/(b+s)+1e-9);return {x,y,n:x*y,a,b}};
function despiece({W,H,a,b,s}){const p=cabe(W,H,a,b,s),q=cabe(W,H,b,a,s),g=q.n>p.n?q:p;return {...g,gira:q.n>p.n,p:p.n,q:q.n,ap:100*g.n*a*b/(W*H)}}
const calibre=x=>{const d=Math.round(x*10);return {mm:Math.floor(d/10),d:d%10,x:d/10}};
/* ---------- 5 · Taller ---------- */
const HER=[['Cortar una curva en contrachapado fino','mq','Su pelo es muy fino y gira con facilidad.'],['Cortar recto un listón de pino','se','Tiene los dientes grandes, para madera.'],['Cortar una varilla de acero','ar','Su hoja tiene dientes pequeños y muy duros, para metal.'],['Quitar las rebabas de una chapa','li','Sus estrías finas desgastan el metal.'],['Rebajar deprisa el canto de una tabla','es','Sus dientes gruesos arrancan mucha madera. Después se lija.'],['Hacer un agujero para un eje','ta','La broca gira y corta un agujero redondo.'],['Mantener juntas dos piezas mientras seca la cola','sa','Aprieta y sujeta sin cansarse.'],['Trazar una línea perpendicular a un borde','ec','Se apoya en el borde y da 90°.']];
const NHER=[['ec','escuadra'],['es','escofina'],['li','lima'],['sa','sargento'],['se','serrucho'],['ar','sierra de arco'],['mq','sierra de marquetería'],['ta','taladro']];
const COR={pino:['Madera de pino',60],pmma:['Metacrilato',20],aluminio:['Aluminio',60],acero:['Acero',25]},RMAX=3000; /* velocidad de corte en m/min, broca de acero rápido */
/* on: [gafas, pelo recogido y sin colgantes, pieza sujeta, guantes puestos] */
function taladro({k,d,n,on}){const id=1000*COR[k][1]/(Math.PI*d),rec=Math.min(RMAX,id),f=[];if(!on[0])f.push('Ponte las gafas de protección.');if(!on[1])f.push('Recoge el pelo y quítate colgantes, pulseras y bufandas.');if(!on[2])f.push('Sujeta la pieza con una mordaza o un sargento, nunca con la mano.');if(on[3])f.push('Quítate los guantes: la broca puede engancharlos y arrastrar la mano.');
 return {id,rec,v:Math.PI*d*n/1000,f,e:f.length?'para':n>1.5*rec?'rapido':n<.5*rec?'lento':'bien'}}
const DIG={v:30,emax:6,q:8,rho:1.24}; /* láser: 30/grosor mm/s, hasta 6 mm · impresora: 8 mm³/s de PLA */
function digital({a,b,e,n,r,z}){const P=2*(a+b),s=.3+.7*r/100,V=n*a*b*e*s,tl=n*P*e/DIG.v,ti=V/DIG.q;return {P:n*P,V,tl,ti,m:V/1000*DIG.rho,laser:!z&&e<=DIG.emax,c:z?'relieve':e>DIG.emax?'grosor':'laser'}}
return {aciertos,MAT,tiene,FAM,NFAM,MUE,encajan,muestra,COND,ENC,CAN,encargo,PAN,matriz,RES,NRES,HUE,COCHE,huella,despiece,calibre,HER,NHER,COR,RMAX,taladro,DIG,digital}})();
