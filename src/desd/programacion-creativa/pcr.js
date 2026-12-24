/* ===== Motor del laboratorio de programación creativa (funciones puras, sin DOM) =====
   Bloques, dos personajes, eventos, avisos y reloj propio. El mismo programa se escribe también en texto. No guarda nada. */
const PCR=(function(){
const aciertos=(l,r)=>l.reduce((n,c,i)=>n+(r[i]===c[1]?1:0),0);
const r9=x=>+x.toFixed(9),lim=(x,a,b)=>Math.max(a,Math.min(b,x));
/* ---------- 1 · Escenario ---------- */
/* centro en (0, 0); x de −240 a 240 e y de −120 a 120. r, radio de cada personaje a tamaño 100 */
const XM=240,YM=120,FAROL=[100,40],PER=[{n:'Lumi',v:'lumi',r:20},{n:'Bruno',v:'bruno',r:26}],EVE=['al empezar','al tocar','al recibir el aviso'],EVT=['al_empezar','al_tocar','al_recibir_aviso'];
const NOT=['Do','Re','Mi','Fa','Sol','La','Si','Do agudo'],HZ=[262,294,330,349,392,440,494,523];
/* un programa son seis listas de bloques: tres eventos de Lumi y tres de Bruno. Campos que se pueden ajustar en cada bloque */
const CAM={ir:'xy',cx:'n',cy:'n',ta:'n',df:'',di:'ms',mo:'',oc:'',fo:'',so:'ks',es:'s',pu:'q',en:'',re:'r',ha:'c',ps:'',si:'c'};
const INI={x:0,y:0,n:20,m:'¡Hola!',s:.5,k:0,q:1,r:4,c:'bo',u:0,z:3};
function bloque(t){const b={t};[...CAM[t]].forEach(c=>{b[c]=INI[c]});if(CAM[t]==='c'){b.u=INI.u;b.z=INI.z}if('re ha ps si'.split(' ').includes(t))b.a=[];if(t==='si')b.o=[];return b}
const CON=['bo','ot','xm','ym','no','pt'];
const nu=x=>String(x).replace('-','−').replace('.',',');
const cond=(b,p)=>({bo:'toca el borde',ot:'toca a '+PER[1-p].n,xm:'x es mayor que '+nu(b.u),ym:'y es mayor que '+nu(b.u),no:'es de noche',pt:'hay '+b.z+(b.z===1?' punto':' puntos')+' o más'})[b.c];
const sum=n=>(n<0?'resta ':'suma ')+Math.abs(n);
/* nombre de cada bloque; p, personaje */
const nom=(b,p)=>({ir:()=>`ve a x: ${nu(b.x)}, y: ${nu(b.y)}`,cx:()=>sum(b.n)+' a x',cy:()=>sum(b.n)+' a y',ta:()=>sum(b.n)+' al tamaño',df:()=>'siguiente disfraz',di:()=>`di «${b.m}» durante ${nu(b.s)} s`,mo:()=>'muéstrate',oc:()=>'escóndete',fo:()=>'cambia el fondo',so:()=>`toca ${NOT[b.k]} durante ${nu(b.s)} s`,es:()=>`espera ${nu(b.s)} s`,pu:()=>sum(b.q)+' a los puntos',en:()=>'envía el aviso',re:()=>`repite ${b.r} ${b.r===1?'vez':'veces'}`,ha:()=>'repite hasta que '+cond(b,p),ps:()=>'repite siempre',si:()=>`si ${cond(b,p)}, entonces`})[b.t]();
const cuenta=l=>l.reduce((n,b)=>n+1+(b.a?cuenta(b.a):0)+(b.o?cuenta(b.o):0),0),total=P=>P.reduce((n,l)=>n+cuenta(l),0);
/* programa en texto, con la forma de Python: [línea, ruta del bloque] */
function texto(P){const o=[];
 P.forEach((l,j)=>{if(!l.length)return;const p=j/3|0,v=PER[p].v,w=PER[1-p].v,con=b=>({bo:v+'.toca_borde()',ot:`${v}.toca(${w})`,xm:`${v}.x > ${b.u}`,ym:`${v}.y > ${b.u}`,no:'juego.es_de_noche',pt:'juego.puntos >= '+b.z})[b.c],mas=(q,n)=>`${q} ${n<0?'-':'+'}= ${Math.abs(n)}`;
  const T={ir:b=>`${v}.ve_a(${b.x}, ${b.y})`,cx:b=>mas(v+'.x',b.n),cy:b=>mas(v+'.y',b.n),ta:b=>mas(v+'.tamaño',b.n),df:()=>v+'.siguiente_disfraz()',di:b=>`${v}.di(${JSON.stringify(b.m)}, ${b.s})`,mo:()=>v+'.muestra()',oc:()=>v+'.oculta()',fo:()=>'juego.cambia_fondo()',so:b=>`juego.toca("${NOT[b.k]}", ${b.s})`,es:b=>`juego.espera(${b.s})`,pu:b=>mas('juego.puntos',b.q),en:()=>'juego.envia_aviso()',re:b=>`for i in range(${b.r}):`,ha:b=>`while not ${con(b)}:`,ps:()=>'while True:',si:b=>`if ${con(b)}:`};
  const baja=(l,q,s)=>{if(!l.length)o.push([s+'pass',null]);l.forEach((b,i)=>{const r=q+'.'+i;o.push([s+T[b.t](b),r]);if(b.a)baja(b.a,r+'.a',s+'    ');if(b.o&&b.o.length){o.push([s+'else:',null]);baja(b.o,r+'.o',s+'    ')}})};
  if(o.length)o.push(['',null]);o.push([`def ${v}_${EVT[j%3]}():`,null]);baja(l,String(j),'    ')});
 return o.length?o:[['# Todavía no hay órdenes',null]]}
/* ---------- reloj: cada orden dura una décima; esperar, decir y tocar duran lo que digan ---------- */
const MAX=1200;
function crea(P,{pos,noche}={}){const q=pos||[[-160,20],[180,-30]];return {t:0,u:0,s:q.map(([x,y])=>({x,y,tam:100,d:0,v:true,f:null})),pts:0,noche:!!noche,h:P.map((l,j)=>j%3===0?arranca(l,j):null),pen:[],son:null,av:false,fin:false}}
const arranca=(l,j)=>l.length?{j,c:0,w:0,p:[{l,i:0,q:String(j)}],id:null,habla:false}:null;
const radio=(E,p)=>PER[p].r*E.s[p].tam/100;
const tocan=E=>E.s[0].v&&E.s[1].v&&r9(Math.hypot(E.s[0].x-E.s[1].x,E.s[0].y-E.s[1].y))<=r9(radio(E,0)+radio(E,1));
function vale(E,p,b){const s=E.s[p];return {bo:()=>r9(Math.abs(s.x)+radio(E,p))>=XM||r9(Math.abs(s.y)+radio(E,p))>=YM,ot:()=>tocan(E),xm:()=>s.x>b.u,ym:()=>s.y>b.u,no:()=>E.noche,pt:()=>E.pts>=b.z}[b.c]()}
/* siguiente orden de un programa en marcha. Repetir y decidir no gastan tiempo; una vuelta vacía, una décima */
function sigue(E,h){const p=h.j/3|0;for(;;){const f=h.p[h.p.length-1];if(!f)return null;
 if(f.i<f.l.length){const i=f.i++,b=f.l[i],q=f.q+'.'+i;h.id=q;const abre=k=>h.p.push({l:b.a,i:0,q:q+'.a',k,b,n:b.r-1,c:h.c});
  if(b.t==='re'){if(b.r>0)abre('re')}else if(b.t==='ps')abre('ps');else if(b.t==='ha'){if(!vale(E,p,b))abre('ha')}else if(b.t==='si'){const r=vale(E,p,b);h.p.push({l:r?b.a:b.o,i:0,q:q+(r?'.a':'.o')})}else return b}
 else if(!f.k)h.p.pop();else if(h.c===f.c)return {t:'na'};
 else if(f.k==='ps'||(f.k==='re'&&f.n-->0)||(f.k==='ha'&&!vale(E,p,f.b))){f.i=0;f.c=h.c}else h.p.pop()}}
/* una décima de segundo. toques: personajes que se acaban de tocar */
function tic(E,P,toques){const pen=[...new Set([...E.pen,...(toques||[]).map(p=>p*3+1)])];E.pen=[];E.son=null;E.av=false;
 pen.forEach(j=>{if(E.h[j]&&E.h[j].habla)E.s[j/3|0].f=null;E.h[j]=arranca(P[j],j)});let oc=false;
 for(let j=0;j<6;j++){const h=E.h[j],s=E.s[j/3|0];if(!h)continue;if(h.w>0){h.w--;oc=true;continue}if(h.habla){s.f=null;h.habla=false}
  const b=sigue(E,h);if(!b){E.h[j]=null;continue}oc=true;let d=1;
  switch(b.t){case 'ir':s.x=b.x;s.y=b.y;break;case 'cx':s.x=lim(s.x+b.n,-XM,XM);break;case 'cy':s.y=lim(s.y+b.n,-YM,YM);break;case 'ta':s.tam=lim(s.tam+b.n,20,300);break;case 'df':s.d=1-s.d;break;case 'mo':s.v=true;break;case 'oc':s.v=false;break;case 'fo':E.noche=!E.noche;break;case 'pu':E.pts+=b.q;break;case 'en':E.pen=[2,5];E.av=true;break;
   case 'di':s.f=b.m;h.habla=true;d=Math.round(b.s*10);break;case 'so':E.son=[b.k,b.s];d=Math.round(b.s*10);break;case 'es':d=Math.round(b.s*10)}
  h.w=d-1;h.c+=d}
 E.t++;if(oc)E.u=E.t;E.fin=!oc&&!E.pen.length;return E}
const foto=E=>({t:E.t,s:E.s.map(s=>({...s})),pts:E.pts,noche:E.noche,son:E.son,av:E.av,id:E.h.map(h=>h?h.id:null),toc:tocan(E)});
/* ejecuta de una vez; toques: {décima: [personajes]} */
function corre(P,op={},toques={},max=600){const E=crea(P,op),L=[foto(E)],ult=Math.max(0,...Object.keys(toques).map(Number));while(E.t<max&&!(E.fin&&E.t>ult)){tic(E,P,toques[E.t]);L.push(foto(E))}return {E,L,lleno:!E.fin}}
/* ---------- misiones ---------- */
const di=(m,s)=>({t:'di',m,s});
const MIS=[
{n:'Programa libre',t:'Aquí no hay nada que comprobar: cambia el programa, añade bloques y prueba.',p:'Toca un bloque del programa para cambiar sus números. El siguiente que añadas irá detrás.',pre:()=>[[{t:'re',r:8,a:[{t:'cx',n:30},{t:'df'},{t:'es',s:.1}]}],[],[],[],[di('¡Buh!',1)],[]]},
{n:'Lumi sale a escena',pos:[[-200,-60],[180,-30]],t:'Lleva a Lumi hasta el farol, que está en <b>x: 100, y: 40</b>. Cuando llegue, y no antes, tiene que decir algo.',p:'Puedes usar «ve a», o sumar a x y a y. El bloque «di» va el último.'},
{n:'Un vuelo con aleteo',pos:[[-200,0],[180,-90]],t:'Lumi cruza hasta <b>x: 200</b>. En cada salto avanza <b>40 como mucho</b>, y entre salto y salto cambia de disfraz. Con <b>6 bloques como mucho</b>.',p:'De −200 a 200 hay 400. Si cada salto es de 40, ¿cuántas veces lo repites?'},
{n:'Arréglalo: Bruno se adelanta',pos:[[-200,60],[180,-30]],t:'Bruno sale de <b>x: −180</b>, vuela hasta <b>x: 60</b> en saltos de 40 como mucho y, <b>al llegar</b>, avisa. Este programa hace las cosas en otro orden y se queda corto.',p:'Usa ▲ y ▼ para mover los bloques. De −180 a 60 hay 240: ¿cuántos saltos de 30 son?',pre:()=>[[],[],[],[di('¡Ya he llegado!',1),{t:'ir',x:-180,y:-30},{t:'re',r:5,a:[{t:'cx',n:30}]}],[],[]]},
{n:'De día y de noche',t:'Si <b>es de noche</b>, Bruno se coloca en <b>y: 60</b>. <b>Si no</b>, dice algo y no se mueve. Se prueba con los dos fondos.',p:'Pon «si» en el programa de Bruno y elige «es de noche». Una orden va dentro del «si», y la otra, en el «si no».'},
{n:'El juego: ¡tócala!',t:'Cada vez que alguien <b>toque a Lumi</b>, se suma <b>un punto</b> y suena <b>una nota</b>. Si nadie la toca, no pasa nada.',p:'Usa el evento «al tocar a Lumi», no «al empezar».'},
{n:'Escena a dúo',pos:[[-200,-30],[150,-30]],t:'Lumi vuela, en saltos de 40 como mucho, <b>hasta que toca a Bruno</b>, y entonces envía el aviso. Bruno habla <b>al recibirlo</b>, y no antes.',p:'Para Lumi, «repite hasta que toca a Bruno» y, detrás, «envía el aviso». Para Bruno, el evento «al recibir el aviso».'}];
const vacio=()=>[[],[],[],[],[],[]],previo=m=>MIS[m].pre?MIS[m].pre():vacio();
const hay=(l,t)=>l.some(b=>b.t===t||(b.a&&hay(b.a,t))||(b.o&&hay(b.o,t)));
/* lista de [requisito, cumplido] */
function revisa(P,m){const M=MIS[m],r=(no,tq)=>corre(P,{pos:M.pos,noche:no},tq),A=r(false),L=A.L,F=L[L.length-1],en=(p,x,y)=>q=>q.s[p].x===x&&(y==null||q.s[p].y===y),habla=(l,p)=>l.filter(q=>q.s[p].f!=null);
 const saltos=(l,p,mx)=>l.every((q,i)=>!i||Math.hypot(q.s[p].x-l[i-1].s[p].x,q.s[p].y-l[i-1].s[p].y)<=mx),para=['El programa termina',!A.lleno];
 if(m===1){const h=habla(L,0);return [['Lumi acaba en el farol',en(0,100,40)(F)],['Dice algo',h.length>0],['Solo habla cuando ya ha llegado',h.length>0&&h.every(en(0,100,40))],para]}
 if(m===2){let u=null,alt=true,n=0;L.forEach((q,i)=>{if(!i)return;const a=L[i-1].s[0],b=q.s[0];if(a.x!==b.x||a.y!==b.y){n++;if(u!=null&&u===a.d)alt=false;u=a.d}});return [['Lumi acaba en x: 200',en(0,200)(F)],['Ningún salto pasa de 40',n>0&&saltos(L,0,40)],['Cambia de disfraz entre salto y salto',n>1&&alt],['Usa 6 bloques como mucho',total(P)>0&&total(P)<=6],para]}
 if(m===3){const i=L.findIndex((q,k)=>k&&q.s[1].x===-180),h=habla(L,1);return [['Bruno sale de x: −180',i>0],['Vuela a saltos de 40 como mucho',i>0&&F.s[1].x!==-180&&saltos(L.slice(i),1,40)],['Acaba en x: 60',en(1,60)(F)],['Avisa solo al llegar',h.length>0&&h.every(en(1,60))],para]}
 if(m===4){const B=r(true),G=B.L[B.L.length-1],q0=L[0].s[1];return [['De noche, acaba en y: 60',G.s[1].y===60],['De día, dice algo',habla(L,1).length>0],['De día, no se mueve',L.every(q=>q.s[1].x===q0.x&&q.s[1].y===q0.y)&&!L.some(q=>q.noche)],['Usa una condición',hay([...P[3],...P[4],...P[5]],'si')],['El programa termina',!A.lleno&&!B.lleno]]}
 if(m===5){const T=r(false,{5:[0],35:[0],65:[0]}),G=T.L[T.L.length-1],s=(a,b)=>T.L.some(q=>q.son&&q.t>a&&q.t<=b);return [['Con tres toques, tres puntos',G.pts===3],['Suena una nota en cada toque',s(5,35)&&s(35,65)&&s(65,1e9)],['Sin toques, ni puntos ni notas',F.pts===0&&!L.some(q=>q.son)]]}
 if(m===6){const k=L.findIndex(q=>q.av),h=habla(L,1);return [['Lumi llega a tocar a Bruno',F.toc],['Lumi vuela a saltos de 40 como mucho',F.s[0].x!==-200&&saltos(L,0,40)],['El aviso sale cuando se tocan',k>0&&L[k].toc&&hay([...P[0],...P[1],...P[2]],'en')],['Bruno habla al recibir el aviso, y no antes',k>0&&h.length>0&&h[0].t>k&&hay(P[5],'di')],para]}
 return []}
/* ---------- tipos de bloque ---------- */
const TIP=[['Al tocar a Lumi','eve','Pone en marcha un programa cuando ocurre algo.'],['Suma 20 a x','mov','La x cambia: el personaje va hacia la derecha.'],['Siguiente disfraz','apa','Cambia el dibujo, no el sitio.'],['Toca Sol durante 0,5 s','son','Es una orden de sonido.'],['Repite 10 veces','con','Decide cuántas veces se hacen otras órdenes.'],['Suma 1 a los puntos','dat','Cambia una variable: un dato que el programa recuerda.'],['Si toca el borde, entonces…','con','Decide si se hacen otras órdenes.'],['Al recibir el aviso','eve','Espera a que otro personaje avise.']];
const NTIP=[['eve','Evento'],['mov','Movimiento'],['apa','Apariencia'],['son','Sonido'],['con','Control'],['dat','Datos']];
/* ---------- 2 · Orden ---------- */
const cx=n=>({t:'cx',n}),cy=n=>({t:'cy',n}),ir=a=>({t:'ir',x:a,y:0}),re=(r,...a)=>({t:'re',r,a});
const PRO=[['Una orden detrás de otra',(a,n)=>[ir(a),cx(20),cx(-10*n),cx(30)]],['El orden importa',(a,n)=>[cx(10*n),ir(a),cx(20)]],['Repetir',(a,n)=>[ir(a),re(n,cx(10)),cy(20)]],['Repetir dentro de repetir',(a,n)=>[ir(a),re(3,re(n,cx(5)),cy(10))]],['Repetir y decidir',(a,n)=>[ir(a),re(n,{t:'si',c:'xm',u:0,a:[cx(-20)],o:[cx(30)]})]],['Repetir hasta que',(a,n)=>[ir(a),{t:'ha',c:'xm',u:100,a:[cx(5*n)]}]]];
function traza({p,a,n}){const P=vacio();P[0]=PRO[p][1](a,n);const {E,L}=corre(P,{pos:[[0,0],[180,-30]]}),q=L.slice(1,E.u+1);return {P,L:q,x:L[L.length-1].s[0].x,y:L[L.length-1].s[0].y,esc:cuenta(P[0]),n:q.length}}
/* condición doble: na y nb niegan; o es «y» u «o». Filas: noche y ruido */
const DEC=[['Bruno vuela solo de noche y sin ruido',(n,r)=>n&&!r],['Bruno se esconde cuando es de día o cuando hay ruido',(n,r)=>!n||r],['Bruno se queda en la rama siempre, menos si es de día y hay ruido',(n,r)=>n||!r],['Bruno protesta solo si hay ruido de día',(n,r)=>!n&&r]];
function decide({m,na,nb,o}){const F=[[0,0],[0,1],[1,0],[1,1]].map(([n,r])=>{const a=na?!n:!!n,b=nb?!r:!!r;return {n,r,tu:o==='y'?a&&b:a||b,ha:!!DEC[m][1](n,r)}});return {F,ok:F.filter(f=>f.tu===f.ha).length}}
/* s salida, p paso, c condición de parada. Farol en x = 100; tocarlo es estar a 30 o menos. Al llegar al borde no avanza más */
const PARA=[['ig','x es igual a 100'],['ma','x es 100 o más'],['to','toca el farol']];
function hasta({s,p,c}){const X=[s],f=x=>c==='ig'?x===100:c==='ma'?x>=100:Math.abs(x-100)<=30;while(!f(X[X.length-1])&&X.length<=60)X.push(Math.min(XM,X[X.length-1]+p));const x=X[X.length-1],no=!f(x);return {X,x,n:X.length-1,no,e:no?'nunca':x===100?'justo':c==='to'?'toca':'pasa'}}
/* ---------- 3 · Animación ---------- */
const ESP=[.02,.05,.1,.2,.5];
function anima({p,e,d}){const f=r9(1/e),v=r9(p*f);return {f,v,t:2*XM/v,e:f<8?'saltos':p>30?'lejos':v<40?'lenta':v>600?'rapida':d===1?'quieta':'bien'}}
/* l, ocho notas (−1, silencio); s segundos de cada una; r veces */
function musica({l,s,r}){let p=[1,2,4,8].find(k=>l.every((x,i)=>x===l[i%k]));const b=l.slice(0,p).map(k=>k<0?{t:'es',s}:{t:'so',k,s}),v=8/p*r,P=vacio();P[0]=v>1?[re(v,...b)]:b;return {p,P,sin:8*r,con:cuenta(P[0]),dur:r9(8*r*s),e:l.every(x=>x<0)?'nada':p<8?'patron':r>1?'vuelta':'sin'}}
/* ---------- 4 · Equipo ---------- */
/* k bloques por farola, n farolas, u sitios de la historia donde se usa: [bloques, cambios para corregir un número] */
const SOL=['Copiar y pegar','Con «repite»','Con un bloque propio'];
function compara({k,n,u}){const b=[k*n*u,(k+1)*u,k+2+u],c=[n*u,u,1],m=Math.min(...b);return {b,c,m,g:b.map((x,i)=>x===m?i:-1).filter(i=>i>=0)}}
const TAR=[['Escribir el guion',1,[]],['Dibujar los personajes',2,[0]],['Pintar los fondos',1,[0]],['Programar los movimientos',2,[1]],['Buscar los sonidos',1,[0]],['Juntarlo todo y probar',1,[2,3,4]]],GEN=['Vega','Hugo','Rocío'];
/* a: a quién le toca cada tarea. Cada persona hace una tarea a la vez, y las hace en el orden de la lista */
function reparte(a){const lib=[0,0,0],car=[0,0,0],T=[];TAR.forEach(([,d,dep],i)=>{const ini=Math.max(lib[a[i]],0,...dep.map(j=>T[j].b));T.push({a:ini,b:ini+d,q:a[i]});lib[a[i]]=ini+d;car[a[i]]+=d});const fin=Math.max(...T.map(t=>t.b));return {T,car,fin,e:car.includes(0)?'sin':Math.max(...car)>4?'mucho':fin>6?'larga':'bien'}}
const COL=[['Vais a cambiar algo que ahora funciona','ver','Si sale mal, vuelves a la copia anterior.'],['Hugo y Rocío quieren tocar el mismo programa a la vez','rep','Si cada uno cambia su copia, al juntarlas se pierde trabajo.'],['Rocío abre el programa de Vega y no sabe para qué sirve cada parte','com','Una nota corta y buenos nombres ahorran preguntas.'],['Habéis juntado las dos mitades del juego','pro','Lo que va bien por separado puede fallar junto.'],['Usáis un dibujo con licencia CC BY','cit','Con esa licencia, basta con decir quién lo ha hecho.'],['Partís del proyecto que otra clase ha compartido con licencia libre','cit','Se nombra el original y se cuenta qué habéis cambiado.'],['Hay una variable que se llama «cosa2»','com','«vidas» o «puntos» se entienden sin preguntar.'],['El juego está listo, pero solo lo ha usado quien lo ha hecho','pro','Quien no lo conoce encuentra fallos que tú ya no ves.']];
const NCOL=[['ver','Guardar una versión'],['rep','Repartir las partes'],['com','Poner nombres claros y comentarios'],['pro','Probar'],['cit','Nombrar a quien lo hizo']];
return {aciertos,XM,YM,FAROL,PER,EVE,NOT,HZ,CAM,CON,bloque,cond,nom,cuenta,total,texto,MAX,crea,tic,tocan,corre,MIS,vacio,previo,revisa,TIP,NTIP,PRO,traza,DEC,decide,PARA,hasta,ESP,anima,musica,SOL,compara,TAR,GEN,reparte,COL,NCOL}})();
