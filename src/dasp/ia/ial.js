/* ===== Motor del laboratorio de inteligencia artificial en el sector (funciones puras, sin DOM) =====
   Modelos simplificados y didácticos. Las empresas, los datos y los textos son ficticios; precios y rendimientos son orientativos. */
const IAL=(function(){
function rnd(seed){let a=seed>>>0;return ()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
const gauss=g=>Math.sqrt(-2*Math.log(Math.max(g(),1e-12)))*Math.cos(2*Math.PI*g());
/* ---------- 1 · Usos por sector y neurona que aprende ---------- */
const TAR=[['ver','ver (visión artificial)'],['pre','predecir'],['opt','optimizar'],['len','usar el lenguaje']];
const USOS=[
 ['Mecatrónica: una cámara aparta las piezas con grietas','ver','Reconoce un patrón en una imagen.'],
 ['Energía: estimar la demanda eléctrica de mañana','pre','Anticipa un valor futuro a partir del pasado.'],
 ['Logística: calcular el reparto con menos kilómetros','opt','Busca la mejor opción entre muchas.'],
 ['Servicios: responder por chat a las preguntas de los clientes','len','Entiende preguntas y redacta respuestas.'],
 ['Mantenimiento: avisar de que un rodamiento fallará en unas semanas','pre','Anticipa una avería con la vibración medida.'],
 ['Sanidad: señalar zonas sospechosas en una radiografía','ver','Analiza imágenes; decide el personal médico.'],
 ['Industria química: hallar la mezcla más barata que cumple la calidad','opt','Ajusta variables para reducir el coste.'],
 ['Documentación técnica: resumir un manual de 400 páginas','len','Trabaja con texto.']];
const aciertos=(l,r)=>l.reduce((n,c,i)=>n+(r[i]===c[1]?1:0),0);
/* Piezas con brillo (a) y rugosidad (b) entre 0 y 1; y = 1 si es defectuosa */
function piezas({n,mez,seed}){const g=rnd(seed),c=x=>Math.round(Math.min(1,Math.max(0,x))*100)/100,l=[];for(let i=0;i<n;i++){const y=i%2,m=y?.66:.34;l.push({a:c(m+mez*gauss(g)),b:c(m+mez*gauss(g)),y})}return l}
/* medidas con 2 decimales: se redondea para que un empate (suma 0) no dependa de la coma flotante */
const suma=(w,p)=>Math.round((w[0]*p.a+w[1]*p.b+w[2])*1e4)/1e4,sale=(w,p)=>suma(w,p)>=0?1:0;
/* Regla del perceptrón: si falla, cada peso cambia en (correcto − respuesta)·entrada. Empieza con pesos 0 */
function entrena(l,pas){const w=[0,0,0],err=[];for(let k=0;k<pas;k++){let e=0;for(const p of l){const d=p.y-sale(w,p);if(d){e++;w[0]=Math.round((w[0]+d*p.a)*100)/100;w[1]=Math.round((w[1]+d*p.b)*100)/100;w[2]+=d}}err.push(e)}return {w,err}}
const acierto=(w,l)=>l.filter(p=>sale(w,p)===p.y).length/l.length;
/* ---------- 2 · Inspección por cámara: puntuación 0–100 con desviación típica 12 ---------- */
const DT=12,FA=.01,OPE=20,DIA=220;
function erf(x){const a=Math.abs(x);if(a<3){let s=a,t=a;for(let n=1;n<80;n++){t*=-a*a/n;s+=t/(2*n+1)}s*=2/Math.sqrt(Math.PI);return x<0?-s:s}let f=0;for(let k=40;k>0;k--)f=k/2/(a+f);const r=1-Math.exp(-a*a)/Math.sqrt(Math.PI)/(a+f);return x<0?-r:r}
const cola=(u,m)=>.5*(1-erf((u-m)/DT/Math.SQRT2)); /* parte de las puntuaciones que superan el umbral */
function camara({U,sep,P,t,cf,cn}){const se=cola(U,50+sep/2),fa=cola(U,50-sep/2),FP=P*(1-t)*fa,FN=P*t*(1-se);return {se,fa,FP,FN,c:FP*cf+FN*cn+OPE}}
function mejorU(o){let b=null;for(let U=0;U<=100;U++){const r=camara({...o,U});if(!b||r.c<b.c-1e-9)b={U,...r}}return b}
function inspecc(o){const r=camara(o),act=o.P*(1-o.t)*FA*o.cf+o.P*o.t*(1-o.h)*o.cn+o.ch,ah=(act-r.c)*DIA;return {...r,act,ah,mes:ah>1e-9?o.inv/ah*12:null,mej:mejorU(o)}}
/* ---------- 3 · Optimizar la velocidad de corte (vida de la herramienta según Taylor: v·T^n = C) ---------- */
const DP=50,LP=100,AV=.2,TM=.5,VMIN=40,VMAX=400; /* pieza Ø50 × 100 mm, avance 0,2 mm/vuelta, 0,5 min de carga */
const vida=(v,C,n)=>Math.pow(C/v,1/n),corte=v=>Math.PI*DP*LP/(1000*v*AV);
function pieza(v,{C,n,cm,tc,ch}){const t=corte(v),T=vida(v,C,n),u=t/T;return {t,T,u,c:cm*(t+TM)+u*(cm*tc+ch),h:60/(t+TM+u*tc)}}
/* Búsqueda por sección áurea: cada ensayo descarta una parte del intervalo */
function busca(N,o){const F=(Math.sqrt(5)-1)/2,l=[];let a=VMIN,b=VMAX;const f=v=>{const c=pieza(v,o).c;l.push({v,c});return c};let x=b-F*(b-a),y=a+F*(b-a),p=f(x),q=f(y);while(l.length<N){if(p<q){b=y;y=x;q=p;x=b-F*(b-a);p=f(x)}else{a=x;x=y;p=q;y=a+F*(b-a);q=f(y)}}return {l,mej:l.reduce((m,z)=>z.c<m.c?z:m),a,b}}
/* ---------- 4 · Datos, acierto y rentabilidad ---------- */
const MANT=.15;
const curva=(n,{A,be,q})=>50+((A-(A-50)*Math.pow(100/n,be))-50)*(1-2*q);
function rent(o){const a=curva(o.n,o),me=a-o.H,ing=Math.max(0,me)*o.V*o.Y,dat=o.n*o.c,fij=o.F*(1+MANT*o.Y);return {a,me,ing,dat,fij,neto:ing-dat-fij,roi:(ing-dat-fij)/(dat+fij)}}
function mejorN(o){let b=null;for(let n=100;n<=20000;n+=100){const r=rent({...o,n});if(!b||r.neto>b.neto+1e-9)b={n,...r}}return b}
/* ---------- 5 · Lenguajes y pequeño modelo de lenguaje ---------- */
const LENG=[['py','Python'],['cp','C++'],['sq','SQL'],['r','R'],['js','JavaScript'],['st','texto estructurado']];
const TAREAS=[
 ['Entrenar una red neuronal con miles de fotos usando bibliotecas ya hechas','py','Es el lenguaje con más bibliotecas de IA.'],
 ['Lograr que el modelo responda en un microcontrolador con muy poca memoria','cp','Es rápido y controla la memoria.'],
 ['Pedir a la base de datos las medidas de la última semana','sq','Es un lenguaje para consultar datos.'],
 ['Hacer un estudio estadístico con contrastes y gráficas','r','Nació para la estadística.'],
 ['Enseñar el resultado en una página web interactiva','js','Es el lenguaje del navegador.'],
 ['Parar la cinta desde el autómata al recibir el aviso','st','Es uno de los lenguajes de la norma IEC 61131-3 para autómatas.']];
const TEXTO='el motor vibra mucho . el motor se calienta . el rodamiento vibra mucho . el rodamiento está gastado . cambiar el rodamiento . cambiar el filtro . el filtro está sucio . limpiar el filtro . el motor está parado . revisar el motor . revisar el filtro sucio .';
const PAL=TEXTO.split(' ');
/* cuenta de palabras que siguen a «w»; el punto marca el final y el comienzo de una frase */
function siguen(w){const c={};PAL.forEach((p,i)=>{if((i?PAL[i-1]:'.')===w)c[p]=(c[p]||0)+1});return c}
function probs(c,T){const k=Object.keys(c),m=Math.max(...Object.values(c)),v=k.map(x=>Math.pow(c[x]/m,1/T)),s=v.reduce((a,b)=>a+b,0);return k.map((x,i)=>({w:x,n:c[x],p:v[i]/s})).sort((a,b)=>b.p-a.p||b.n-a.n||(a.w<b.w?-1:1))}
function genera(w0,T,seed){const g=rnd(seed),f=w0==='.'?[]:[w0];let w=w0,p=1;while(f.length<12){const l=probs(siguen(w),T);let u=g(),q=l[l.length-1];for(const x of l){if(u<x.p){q=x;break}u-=x.p}p*=q.p;if(q.w==='.')break;f.push(q.w);w=q.w}return {f:f.join(' '),p}}
const FRASES=TEXTO.split(' .').map(s=>s.trim()).filter(Boolean),copia=f=>FRASES.some(x=>(' '+x+' ').includes(' '+f+' '));
return {TAR,USOS,aciertos,piezas,suma,sale,entrena,acierto,DT,FA,OPE,DIA,camara,mejorU,inspecc,TM,VMIN,VMAX,vida,corte,pieza,busca,MANT,curva,rent,mejorN,LENG,TAREAS,TEXTO,PAL,FRASES,siguen,probs,genera,copia}})();
