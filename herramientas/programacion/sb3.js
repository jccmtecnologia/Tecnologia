/* ===== Banco de programación · archivo de Scratch 3 (.sb3) =====
   Escribe el árbol de bloques de scratch.js como un proyecto que se abre y se sigue en Scratch: project.json y los dibujos, en un ZIP sin comprimir.
   Los bloques propios (encender luz, avanzar una casilla…) van hechos dentro del archivo, con bloques normales. Dibujos propios: no hay nada de Scratch.
   Todo es puro menos «blob»: sin página, red, reloj ni azar. */
const BPSB3=(()=>{
const B=(o,...p)=>({o,p}),pro=(n,...p)=>({o:'propio',n,p}),V=v=>({v}),D=d=>({d}),si=(c,b,z)=>({o:'si',p:[c],b,...(z?{z}:{})}),da=(v,x)=>B('dar',D(v),x),es=(v,x)=>B('=',V(v),x);
/* clase de bloque → [código de Scratch, huecos]. Hueco: nombre y, detrás, cómo es: n número, p número positivo, e entero, g ángulo, t texto, b condición, v variable, d disfraz */
const OP={bandera:['event_whenflagclicked'],pulsar:['event_whenthisspriteclicked'],esperar:['control_wait','DURATION:p'],repetir:['control_repeat','TIMES:e'],siempre:['control_forever'],hasta:['control_repeat_until','CONDITION:b'],si:['control_if','CONDITION:b'],
 decir:['looks_say','MESSAGE:t'],dar:['data_setvariableto','VARIABLE:v','VALUE:t'],sumar:['data_changevariableby','VARIABLE:v','VALUE:n'],disfraz:['looks_switchcostumeto','COSTUME:d'],
 ir:['motion_gotoxy','X:n','Y:n'],deslizar:['motion_glidesecstoxy','SECS:n','X:n','Y:n'],apuntar:['motion_pointindirection','DIRECTION:g'],derecha:['motion_turnright','DEGREES:n'],izquierda:['motion_turnleft','DEGREES:n'],
 '+':['operator_add','NUM1:n','NUM2:n'],'-':['operator_subtract','NUM1:n','NUM2:n'],'*':['operator_multiply','NUM1:n','NUM2:n'],mod:['operator_mod','NUM1:n','NUM2:n'],
 '<':['operator_lt','OPERAND1:t','OPERAND2:t'],'>':['operator_gt','OPERAND1:t','OPERAND2:t'],'=':['operator_equals','OPERAND1:t','OPERAND2:t'],and:['operator_and','OPERAND1:b','OPERAND2:b'],or:['operator_or','OPERAND1:b','OPERAND2:b'],no:['operator_not','OPERAND:b']};
const TIPO={n:4,p:5,e:6,g:8,t:10};

/* ---------- dibujos: [huella md5, ancho, alto, SVG]. Si se cambia uno hay que cambiar su huella (lo comprueba la prueba) ---------- */
const svg=(w,h,t)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${t}</svg>`,rect=(x,y,w,h,f,m='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${m}/>`;
const luces=k=>svg(100,260,rect(4,4,92,252,'#1f2937',' rx="18" stroke="#0b1220" stroke-width="4"')+[['#ef4444',50],['#fbbf24',130],['#22c55e',210]].map(([c,y],i)=>`<circle cx="50" cy="${y}" r="32" fill="${i===k?c:'#475569'}" stroke="${i===k?'#ffffff':'#334155'}" stroke-width="4"/>`).join(''));
const robot=c=>svg(48,48,rect(4,2,40,8,'#1f2937',' rx="3"')+rect(4,38,40,8,'#1f2937',' rx="3"')+rect(6,7,36,34,c,' rx="7" stroke="#0b1220" stroke-width="2"')+'<path d="M26 14L38 24L26 34Z" fill="#ffffff"/><circle cx="16" cy="24" r="5" fill="#0b1220"/>');
const radiador=on=>svg(160,150,(on?[40,80,120].map(x=>`<path d="M${x} 46q-10 -10 0 -20t0 -20" fill="none" stroke="#ea580c" stroke-width="5" stroke-linecap="round"/>`).join(''):'')+rect(6,56,148,84,on?'#fdba74':'#cbd5e1',' rx="10" stroke="#1f2937" stroke-width="4"')+[34,65,95,126].map(x=>`<path d="M${x} 68V128" stroke="#1f2937" stroke-width="5" stroke-linecap="round"/>`).join(''));
const fondo=t=>svg(480,360,rect(0,0,480,360,'#e0f2fe')+t),COL=BP.COL,FIL=BP.FIL,L=60,X0=110,Y0=30;
const rejilla=fondo(rect(X0,Y0,COL*L,FIL*L,'#ffffff')+Array.from({length:COL-1},(_,i)=>`<path d="M${X0+(i+1)*L} ${Y0}v${FIL*L}" stroke="#94a3b8" stroke-width="2"/>`).join('')+Array.from({length:FIL-1},(_,i)=>`<path d="M${X0} ${Y0+(i+1)*L}h${COL*L}" stroke="#94a3b8" stroke-width="2"/>`).join('')+rect(X0,Y0,COL*L,FIL*L,'none',' stroke="#0f172a" stroke-width="6"'));
const suelo=fondo(rect(0,290,480,70,'#94a3b8'));
const DIBUJO={apagado:['74391d747dea3222ab2973af4abdc4db',100,260,luces(-1)],verde:['dbc9d10b3ed275ef7d5726638a3af52c',100,260,luces(2)],'ámbar':['8a1f3ad7c358eeda755bb57f72a015bb',100,260,luces(1)],roja:['4003d2684aa0c1e2fffa785076054dae',100,260,luces(0)],robot:['a1c4ab3c04e26d6c37229d4c2d515b78',48,48,robot('#60a5fa')],choque:['51d2084c73bebd9a9de651c5cab4740a',48,48,robot('#f87171')],frío:['92ea8926984981e641c86e0f8dda4f03',160,150,radiador(false)],caliente:['5ebe1092a9145c1099bed3495e240d82',160,150,radiador(true)],rejilla:['58df04d6976c3cefd53e62cef1544fbf',480,360,rejilla],suelo:['d86f76b875a83ff70a59d21470426858',480,360,suelo]};
/* objeto de cada escenario: [nombre, disfraces, fondo, x, y] */
const OBJETO={semaforo:['Semáforo',['apagado','verde','ámbar','roja'],'suelo',60,20],robot:['Robot',['robot','choque'],'rejilla',X0+L/2-240,180-Y0-L/2],termostato:['Calefactor',['frío','caliente'],'suelo',60,-40]};

/* ---------- los bloques propios de cada escenario: {nombre: [datos, bloques, rápido]} ---------- */
const COLU='columna del robot',FILA='fila del robot',RUMB='rumbo del robot',SITIO='hay sitio',SEG='segundos que han pasado',CAL='calefactor encendido',{VE,PREPARA}=BPS;
function propios(P,A){const n=f=>BP.ORDENES[f][0],arg={a:'n'},E=n('encender')+' %s',W='esperar %s segundos',mide=BPS.mide(P);
 if(P.e==='semaforo')return {[PREPARA]:[[],[B('disfraz','apagado'),B('decir',''),...(mide?[da(SEG,0),da(VE.pulsado,'no'),pro('mirar el botón')]:[])]],[E]:[['color'],[B('disfraz',{a:'color'})]],
  ...(mide?{[W]:[['n'],[{o:'repetir',p:[arg],b:[B('esperar',1),B('sumar',D(SEG),1),pro('mirar el botón')]}]],'mirar el botón':[[],[si(B('no',B('<',V(SEG),A.pulsa)),[da(VE.pulsado,'sí')])],true]}:{})};
 if(P.e==='termostato')return {[PREPARA]:[[],[B('disfraz','frío'),B('decir',''),da(VE.temperatura,A.inicio??0),da(CAL,'no')]],[n('calentar')]:[[],[da(CAL,'sí'),B('disfraz','caliente')]],[n('enfriar')]:[[],[da(CAL,'no'),B('disfraz','frío')]],
  [W]:[['n'],[{o:'repetir',p:[arg],b:[B('esperar',1),si(es(CAL,'sí'),[B('sumar',D(VE.temperatura),1)],[B('sumar',D(VE.temperatura),-1)])]}]]};
 const lugar=[B('-',B('*',V(COLU),L),L/2+240-X0),B('-',180-Y0+L/2,B('*',V(FILA),L))],mira=pro('mirar alrededor'),paso=(r,v,k)=>si(es(RUMB,r),[B('sumar',D(v),k)]),hay=(r,c)=>si(B('and',B('=',{a:'rumbo'},r),c),[da(SITIO,'sí')]),lado=k=>B('mod',B('+',V(RUMB),k),4);
 return {[PREPARA]:[[],[B('disfraz','robot'),B('decir',''),da(COLU,1),da(FILA,1),da(RUMB,0),B('ir',...lugar),B('apuntar',90),mira]],
  [n('avanzar')]:[[],[si(es(VE.libre,'sí'),[paso(0,COLU,1),paso(1,FILA,1),paso(2,COLU,-1),paso(3,FILA,-1),B('deslizar',.4,...lugar)],[B('disfraz','choque'),B('esperar',.4),B('disfraz','robot')]),mira]],
  [n('girar')]:[[],[da(RUMB,lado(1)),B('derecha',90),B('esperar',.2),mira]],[n('izquierda')]:[[],[da(RUMB,lado(3)),B('izquierda',90),B('esperar',.2),mira]],
  'mirar alrededor':[[],[pro('mirar hacia %s',V(RUMB)),da(VE.libre,V(SITIO)),pro('mirar hacia %s',lado(1)),da(VE.derLibre,V(SITIO)),pro('mirar hacia %s',lado(3)),da(VE.izqLibre,V(SITIO))],true],
  'mirar hacia %s':[['rumbo'],[da(SITIO,'no'),hay(0,B('<',V(COLU),COL)),hay(1,B('<',V(FILA),FIL)),hay(2,B('>',V(COLU),1)),hay(3,B('>',V(FILA),1))],true]}}
const NOTA={semaforo:'Los bloques rosas están hechos en este archivo, aquí debajo. Si el programa mira el botón, también puedes pulsarlo tú: haz clic en el semáforo.',robot:'Los bloques rosas están hechos en este archivo, aquí debajo. El robot sabe si tiene sitio por las variables «hay sitio…».',termostato:'Los bloques rosas están hechos en este archivo, aquí debajo. La temperatura cambia un grado cada segundo que se espera.'};

/* ---------- proyecto ---------- */
function proyecto(P,AA){const A=BP.ajustes(P,AA),Q=Object.assign(Object.create(null),propios(P,A)),bl={},vars=new Map();let n=0;
 const nuevo=()=>'b'+(++n),idVar=v=>{if(!vars.has(v))vars.set(v,'v'+(vars.size+1));return vars.get(v)},datos=c=>(Q[c]?Q[c][0]:[]).map((x,i)=>[`${c}·${i+1}`,x]);
 const muta=(c,def)=>{const d=datos(c);return {tagName:'mutation',children:[],proccode:c,argumentids:JSON.stringify(d.map(x=>x[0])),...(def?{argumentnames:JSON.stringify(d.map(x=>x[1])),argumentdefaults:JSON.stringify(d.map(()=>''))}:{}),warp:String(Boolean(Q[c]&&Q[c][2]))}};
 const pon=(id,opcode,parent,x)=>(bl[id]={opcode,next:null,parent,inputs:{},fields:{},shadow:false,topLevel:false,...x});
 /** Valor de un hueco. Si es otro bloque, debajo queda el hueco vacío, como en Scratch. */
 function mete(yo,x,t){if(t==='b')return [2,pieza(x,yo)];let base=[TIPO[t],t==='t'?'':'0'];
  if(t==='d'){const m=nuevo();pon(m,'looks_costume',yo,{fields:{COSTUME:[typeof x==='string'?x:OBJETO[P.e][1][0],null]},shadow:true});if(typeof x==='string')return [1,m];base=m}
  if(typeof x!=='object')return [1,[TIPO[t],String(x)]];if(x.v!==undefined)return [3,[12,x.v,idVar(x.v)],base];return [3,pieza(x,yo),base]}
 function pieza(x,padre){const id=nuevo();
  if(x.a!==undefined){pon(id,'argument_reporter_string_number',padre,{fields:{VALUE:[x.a,null]}});return id}
  if(x.o==='propio'){const b=pon(id,'procedures_call',padre,{mutation:muta(x.n)});datos(x.n).forEach(([d],i)=>{b.inputs[d]=mete(id,x.p[i],'t')});return id}
  if(x.o==='define'){const p=nuevo();pon(id,'procedures_definition',padre,{inputs:{custom_block:[1,p]}});const b=pon(p,'procedures_prototype',id,{shadow:true,mutation:muta(x.n,true)});datos(x.n).forEach(([d,t])=>{const r=nuevo();pon(r,'argument_reporter_string_number',p,{fields:{VALUE:[t,null]},shadow:true});b.inputs[d]=[1,r]});return id}
  const [op,...h]=OP[x.o],b=pon(id,x.z?'control_if_else':op,padre);h.forEach((y,i)=>{const [c,t]=y.split(':');if(t==='v')b.fields[c]=[x.p[i].d,idVar(x.p[i].d)];else b.inputs[c]=mete(id,x.p[i],t)});
  if(x.b&&x.b.length)b.inputs.SUBSTACK=[2,pila(x.b,id)];if(x.z&&x.z.length)b.inputs.SUBSTACK2=[2,pila(x.z,id)];return id}
 function pila(l,padre){let ant=padre,uno=null;for(const x of l){const id=pieza(x,ant);if(uno)bl[ant].next=id;else uno=id;ant=id}return uno}
 const alto=l=>l.reduce((s,x)=>s+56+(x.b?alto(x.b)+30:0)+(x.z?alto(x.z)+30:0),0),pos=[0,300],suelta=(l,c)=>{const id=pila(l,null);Object.assign(bl[id],{topLevel:true,x:c*640,y:pos[c]});pos[c]+=alto(l)+90};
 const prog=BPS.arbol(P,A);[prog[prog.length-1],...prog.slice(0,-1)].forEach(l=>suelta(l,0));const mias=[...vars.keys()].filter(v=>!Object.values(VE).includes(v)),ve=Object.values(VE).filter(v=>vars.has(v));
 for(const [c,[,b]] of Object.entries(Q))suelta([{o:'define',n:c,p:[]},...b],1);if(P.e==='semaforo'&&BPS.mide(P))suelta([{o:'pulsar',p:[]},da(VE.pulsado,'sí')],1);
 const [nom,dis,fon,x,y]=OBJETO[P.e],ini={[VE.temperatura]:A.inicio??0,[VE.pulsado]:'no'},vale=v=>(Object.hasOwn(ini,v)?ini[v]:undefined)??(/^hay sitio|encendido$/.test(v)?'no':0),traje=d=>{const [m,w,h]=DIBUJO[d];return {name:d,bitmapResolution:1,dataFormat:'svg',assetId:m,md5ext:m+'.svg',rotationCenterX:w/2,rotationCenterY:h/2}};
 const comun={lists:{},broadcasts:{},currentCostume:0,sounds:[],volume:100};
 return {targets:[{isStage:true,name:'Stage',variables:Object.fromEntries([...vars].map(([v,i])=>[i,[v,vale(v)]])),...comun,blocks:{},comments:{},costumes:[traje(fon)],layerOrder:0,tempo:60,videoTransparency:50,videoState:'on',textToSpeechLanguage:null},
  {isStage:false,name:nom,variables:{},...comun,blocks:bl,comments:{c1:{blockId:null,x:640,y:0,width:320,height:240,minimized:false,text:`${P.t}. Hecho con el banco de programación de EducAPP.\n\n${NOTA[P.e]}`}},costumes:dis.map(traje),layerOrder:1,visible:true,x,y,size:100,direction:90,draggable:false,rotationStyle:'all around'}],
  monitors:[...mias,...ve].map((v,i)=>({id:vars.get(v),mode:'default',opcode:'data_variable',params:{VARIABLE:v},spriteName:null,value:vale(v),width:0,height:0,...(/^hay sitio/.test(v)?{x:X0,y:333,visible:v===VE.libre}:{x:5,y:5+27*i,visible:i<12}),sliderMin:0,sliderMax:100,isDiscrete:true})),extensions:[],meta:{semver:'3.0.0',vm:'0.2.0',agent:'EducAPP'}}}
const dibujos=P=>[...OBJETO[P.e][1],OBJETO[P.e][2]].map(d=>[DIBUJO[d][0]+'.svg',DIBUJO[d][3]]);

/* ---------- ZIP sin comprimir ---------- */
const CRC=Array.from({length:256},(_,i)=>{for(let k=0;k<8;k++)i=i&1?0xEDB88320^i>>>1:i>>>1;return i>>>0}),crc=b=>{let c=~0;for(const x of b)c=CRC[(c^x)&255]^c>>>8;return ~c>>>0};
function zip(F){const T=new TextEncoder(),o=[],dir=[];let pos=0;const num=(...p)=>{const b=[];p.forEach(([v,n])=>{for(let i=0;i<n;i++)b.push(v>>>8*i&255)});return Uint8Array.from(b)},echa=(l,...b)=>b.forEach(x=>{l.push(x);if(l===o)pos+=x.length});
 for(const [nom,t] of F){const n=T.encode(nom),d=T.encode(t),c=[[20,2],[0x800,2],[0,2],[0,2],[0x5A21,2],[crc(d),4],[d.length,4],[d.length,4],[n.length,2],[0,2]];echa(dir,num([0x02014B50,4],[20,2],...c,[0,2],[0,2],[0,2],[0,4],[pos,4]),n);echa(o,num([0x04034B50,4],...c),n,d)}
 const ini=pos,tam=dir.reduce((s,x)=>s+x.length,0);echa(o,...dir,num([0x06054B50,4],[0,2],[0,2],[F.length,2],[F.length,2],[tam,4],[ini,4],[0,2]));const r=new Uint8Array(pos);let i=0;for(const x of o){r.set(x,i);i+=x.length}return r}
/** El archivo entero, en bytes. */
const archivo=(P,A)=>zip([['project.json',JSON.stringify(proyecto(P,A))],...dibujos(P)]);
const nombre=P=>`${P.id&&P.id!=='propio'?P.id:'programa-'+P.e}.sb3`;
return {proyecto,dibujos,archivo,nombre,DIBUJO}})();
if(typeof module!=='undefined'&&module.exports)module.exports=BPSB3;
