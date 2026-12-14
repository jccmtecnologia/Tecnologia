/* ===== Motor del laboratorio de producción digital de contenidos (funciones puras, sin DOM) =====
   Hoja de cálculo (fórmulas al estilo español: separador «;» y coma decimal), consultas a una base de datos,
   fiabilidad de fuentes, tamaño de imagen, sonido y vídeo, volúmenes 3D, impresión 3D y animación. */
const CONT=(function(){
/* ---------- hoja de cálculo ---------- */
const COLS='ABCDEF',NR=8,ERR={ref:'#¡REF!',div:'#¡DIV/0!',val:'#¡VALOR!',nom:'#¿NOMBRE?',circ:'#CIRCULAR',sin:'#SINTAXIS'};
const FUN=['SUMA','PROMEDIO','MAX','MIN','CONTAR','CONTAR.SI','SI','REDONDEAR','ABS'];
class XE extends Error{constructor(c){super(c);this.code=c}}
const X=c=>{throw new XE(c)};
const colN=s=>{let n=0;for(const ch of s)n=n*26+(ch.charCodeAt(0)-64);return n};      /* A = 1 … Z = 26, AA = 27 */
const colS=n=>{let s='';while(n>0){const r=(n-1)%26;s=String.fromCharCode(65+r)+s;n=Math.floor((n-1)/26)}return s};
const numTxt=s=>/^\s*-?\d+([.,]\d+)?\s*$/.test(s)?parseFloat(s.replace(',','.')):null;
function tokens(s){
 const t=[],re=/\s+|("[^"]*")|(\$?[A-Z]{1,2}\$?\d+(?::\$?[A-Z]{1,2}\$?\d+)?)(?![A-Za-z0-9.(])|([A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ0-9.]*)(?=\()|(\d+(?:[.,]\d+)?)|(<=|>=|<>|[=<>+\-*/^();])/gy;
 let m;re.lastIndex=0;
 while(re.lastIndex<s.length){const i=re.lastIndex;m=re.exec(s);if(!m||re.lastIndex===i)X(ERR.sin);
  if(m[1])t.push({k:'str',v:m[1].slice(1,-1)});else if(m[2])t.push({k:m[2].includes(':')?'rng':'ref',v:m[2].replace(/\$/g,'')});
  else if(m[3])t.push({k:'fn',v:m[3]});else if(m[4])t.push({k:'num',v:parseFloat(m[4].replace(',','.'))});else if(m[5])t.push({k:'op',v:m[5]})}
 return t}
function parseRef(r){const m=/^([A-Z]{1,2})(\d+)$/.exec(r);return {c:colN(m[1]),r:+m[2]}}
function rango(r){const [a,b]=r.split(':').map(parseRef);const out=[];
 for(let rr=Math.min(a.r,b.r);rr<=Math.max(a.r,b.r);rr++)for(let cc=Math.min(a.c,b.c);cc<=Math.max(a.c,b.c);cc++)out.push(colS(cc)+rr);return out}
const dentro=ref=>{const p=parseRef(ref);return p.c>=1&&p.c<=COLS.length&&p.r>=1&&p.r<=NR};
/* valor de una celda: número, texto, booleano, vacío (null) o lanza un error */
function valor(g,ref,pila){
 if(!dentro(ref))X(ERR.ref);
 const raw=(g[ref]??'').toString();
 if(raw.trim()==='')return null;
 if(raw[0]!=='=')return numTxt(raw)??raw;
 if(pila.includes(ref))X(ERR.circ);
 return formula(g,raw.slice(1).split(/("[^"]*")/).map((p,i)=>i%2?p:p.toUpperCase()).join(''),pila.concat(ref))}
const aNum=v=>{if(v===null)return 0;if(typeof v==='boolean')return v?1:0;if(typeof v==='number')return v;X(ERR.val)};
/* la fórmula se analiza primero (árbol) y después se evalúa de izquierda a derecha; SI solo evalúa la rama elegida */
function analiza(src){
 const t=tokens(src);let i=0;
 const nx=()=>t[i++],esOp=v=>t[i]&&t[i].k==='op'&&t[i].v===v,exp=v=>{if(!esOp(v))X(ERR.sin);i++};
 function comp(){let a=suma();if(t[i]&&t[i].k==='op'&&['=','<>','<','>','<=','>='].includes(t[i].v)){const o=nx().v;a={t:'cmp',o,a,b:suma()}}return a}
 function suma(){let a=prod();while(esOp('+')||esOp('-')){const o=nx().v;a={t:'bin',o,a,b:prod()}}return a}
 function prod(){let a=pot();while(esOp('*')||esOp('/')){const o=nx().v;a={t:'bin',o,a,b:pot()}}return a}
 function pot(){let a=un();while(esOp('^')){nx();a={t:'bin',o:'^',a,b:un()}}return a}
 function un(){if(esOp('-')){nx();return {t:'neg',a:un()}}if(esOp('+')){nx();return {t:'pos',a:un()}}return prim()}
 function prim(){const k=nx();if(!k)X(ERR.sin);
  if(k.k==='num'||k.k==='str'||k.k==='ref'||k.k==='rng')return {t:k.k,v:k.v};
  if(k.k==='op'&&k.v==='('){const v=comp();exp(')');return v}
  if(k.k==='fn'){exp('(');const args=[];if(!esOp(')')){args.push(comp());while(esOp(';')){nx();args.push(comp())}}exp(')');return {t:'fn',n:k.v,args}}
  X(ERR.sin)}
 const r=comp();if(i<t.length)X(ERR.sin);return r}
function formula(g,src,pila){
 const ast=analiza(src);
 const celdas=n=>n.t==='rng'?rango(n.v):[n.v];
 function ev(n){switch(n.t){
  case 'num':case 'str':return n.v;
  case 'ref':return valor(g,n.v,pila);
  case 'rng':X(ERR.val);
  case 'neg':return -aNum(ev(n.a));
  case 'pos':return aNum(ev(n.a));
  case 'cmp':{const a=ev(n.a),b=ev(n.b);return comparar(a,b,n.o)}
  case 'bin':{const a=ev(n.a),b=ev(n.b),x=aNum(a),y=aNum(b);
   if(n.o==='+')return x+y;if(n.o==='-')return x-y;if(n.o==='*')return x*y;if(n.o==='^')return Math.pow(x,y);if(y===0)X(ERR.div);return x/y}
  case 'fn':return llamar(n.n,n.args)}}
 /* números de los argumentos: en rangos y referencias se ignoran textos, vacíos y valores lógicos */
 function nums(args){const out=[];for(const a of args){if(a.t==='rng'||a.t==='ref'){for(const r of celdas(a)){const v=valor(g,r,pila);if(typeof v==='number')out.push(v)}}else out.push(aNum(ev(a)))}return out}
 function llamar(f,a){
  if(!FUN.includes(f))X(ERR.nom);
  const nArg=(m,M)=>{if(a.length<m||a.length>M)X(ERR.val)};
  switch(f){
   case 'SUMA':nArg(1,30);return nums(a).reduce((s,x)=>s+x,0);
   case 'PROMEDIO':{nArg(1,30);const n=nums(a);if(!n.length)X(ERR.div);return n.reduce((s,x)=>s+x,0)/n.length}
   case 'MAX':{nArg(1,30);const n=nums(a);return n.length?Math.max(...n):0}
   case 'MIN':{nArg(1,30);const n=nums(a);return n.length?Math.min(...n):0}
   case 'CONTAR':{nArg(1,30);let c=0;for(const x of a){if(x.t==='rng'||x.t==='ref'){for(const r of celdas(x))if(typeof valor(g,r,pila)==='number')c++}else if(typeof ev(x)==='number')c++}return c}
   case 'CONTAR.SI':{nArg(2,2);if(a[0].t!=='rng'&&a[0].t!=='ref')X(ERR.val);const cr=ev(a[1]);let c=0;for(const r of celdas(a[0]))if(criterio(valor(g,r,pila),cr))c++;return c}
   case 'SI':{nArg(2,3);const c=ev(a[0]);if(typeof c==='string')X(ERR.val);return aNum(c)!==0?ev(a[1]):(a.length>2?ev(a[2]):false)}
   case 'REDONDEAR':{nArg(2,2);const x=aNum(ev(a[0])),n=Math.trunc(aNum(ev(a[1]))),p=Math.pow(10,n);return Math.sign(x)*Math.round(Math.abs(x)*p)/p}
   case 'ABS':nArg(1,1);return Math.abs(aNum(ev(a[0])))}}
 const v=ev(ast);return v===null?0:v}
function comparar(a,b,o){
 if(a===null)a=typeof b==='string'?'':0;if(b===null)b=typeof a==='string'?'':0;
 if(typeof a==='boolean')a=a?1:0;if(typeof b==='boolean')b=b?1:0;
 if(typeof a!==typeof b)X(ERR.val);
 if(typeof a==='string'){a=a.toLowerCase();b=b.toLowerCase()}
 return {'=':a===b,'<>':a!==b,'<':a<b,'>':a>b,'<=':a<=b,'>=':a>=b}[o]}
/* criterio de CONTAR.SI: ">5", "<>0", "=sí", "texto" o un número */
function criterio(v,c){
 let o='=',w=c;
 if(typeof c==='string'){const m=/^(<=|>=|<>|=|<|>)?(.*)$/.exec(c);o=m[1]||'=';w=m[2];const n=numTxt(w);if(n!==null)w=n}
 if(v===null)return false;if(typeof v==='boolean')v=v?1:0;if(typeof w==='boolean')w=w?1:0;
 if(typeof v!==typeof w)return o==='<>';
 return comparar(v,w,o)}
function evaluar(g,ref){try{return {v:valor(g,ref,[])}}catch(e){if(e instanceof XE)return {e:e.code};throw e}}
function mostrar(r){if(r.e)return r.e;const v=r.v;if(v===null)return '';if(typeof v==='boolean')return v?'VERDADERO':'FALSO';if(typeof v==='number')return Number.isFinite(v)?(+v.toPrecision(12)).toLocaleString('es-ES',{maximumFractionDigits:4}):ERR.val;return v}
/* copiar una fórmula: las referencias relativas se desplazan; las partes con $ se quedan fijas */
function desplazar(f,dr,dc){
 return f.split(/("[^"]*")/).map((p,i)=>i%2?p:p.replace(/(?<![A-Za-z0-9.$])(\$?)([A-Z]{1,2})(\$?)(\d+)(?![A-Za-z0-9(])/g,(m,a,c,b,r)=>{
  const nc=a?colN(c):colN(c)+dc,nr=b?+r:+r+dr;if(nc<1||nr<1)return ERR.ref;return a+colS(nc)+b+nr})).join('')}
const HOJA={'A1':'Concepto','B1':'Unidades','C1':'Precio (€)','D1':'Importe (€)','E1':'Con IVA (€)','F1':'IVA',
 'A2':'Autobús','B2':'1','C2':'450','D2':'=B2*C2','E2':'=D2*(1+$F$2)','F2':'0,21',
 'A3':'Entradas','B3':'28','C3':'12','D3':'=B3*C3','E3':'=D3*(1+$F$2)',
 'A4':'Comida','B4':'28','C4':'9,5','D4':'=B4*C4','E4':'=D4*(1+$F$2)',
 'A5':'Seguro','B5':'28','C5':'2','D5':'=B5*C5','E5':'=D5*(1+$F$2)',
 'A6':'Total','D6':'=SUMA(D2:D5)','E6':'=SUMA(E2:E5)',
 'A7':'Por alumno','E7':'=REDONDEAR(E6/B3;2)','A8':'Partidas > 100 €','E8':'=CONTAR.SI(D2:D5;">100")'};
/* ---------- fuentes y base de datos ---------- */
const FUENTE=[['autor','Autoría identificada (persona u organismo)',2],['fecha','Fecha de publicación o de actualización reciente',2],['citas','Cita sus fuentes o enlaza los datos',2],['proposito','Propósito informativo: no vende ni busca indignar',2],['dominio','Organismo, centro educativo o medio reconocido',1],['contraste','Coincide con otra fuente fiable',1]];
const FMAX=FUENTE.reduce((s,f)=>s+f[2],0);
const puntosFuente=sel=>FUENTE.reduce((s,f)=>s+(sel[f[0]]?f[2]:0),0);
const fiabilidad=p=>p>=8?'Fiable':p>=5?'Dudosa: contrástala':'No fiable';
const CAMPOS=[['id','Código','num'],['titulo','Título','txt'],['genero','Género','txt'],['anio','Año','num'],['paginas','Páginas','num'],['prestamos','Préstamos','num']];
const LIBROS=[[1,'Bajo el puente de piedra','Novela',2019,312,14],[2,'Cuaderno de nubes','Poesía',2021,96,3],[3,'El faro de las mareas','Novela',2016,288,22],[4,'Átomos para principiantes','Ciencia',2020,184,9],
 [5,'Viaje al centro del chip','Ciencia',2023,240,17],[6,'La ruta de la lana','Historia',2015,356,6],[7,'Pixel y la nave perdida','Cómic',2022,64,31],[8,'Mapas de una ciudad dormida','Novela',2024,410,11],
 [9,'Versos para un lunes','Poesía',2018,120,2],[10,'Cuando el río habló','Historia',2021,272,8],[11,'Robots en el huerto','Ciencia',2024,152,19],[12,'Gatos de la azotea','Cómic',2019,72,27],
 [13,'Nieve en agosto','Novela',2022,198,16],[14,'Los relojes de arena','Historia',2017,330,4],[15,'Quince lunas','Poesía',2023,88,5]].map(r=>({id:r[0],titulo:r[1],genero:r[2],anio:r[3],paginas:r[4],prestamos:r[5]}));
const tipo=c=>(CAMPOS.find(x=>x[0]===c)||[])[2];
const OPS={num:['=','<>','>','<','>=','<='],txt:['=','<>','contiene']};
const sinAcento=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
function cumple(f,c){if(!c||!c.campo)return true;const ty=tipo(c.campo),v=f[c.campo];
 if(ty==='num'){const w=numTxt(String(c.valor));if(w===null)return null;return {'=':v===w,'<>':v!==w,'>':v>w,'<':v<w,'>=':v>=w,'<=':v<=w}[c.op]}
 const a=sinAcento(v),b=sinAcento(String(c.valor).trim());return c.op==='='?a===b:c.op==='<>'?a!==b:a.includes(b)}
function valida(c){if(!c||!c.campo)return true;const ty=tipo(c.campo);if(!ty||!OPS[ty].includes(c.op))return false;return ty==='txt'?String(c.valor).trim()!=='':numTxt(String(c.valor))!==null}
function sqlCond(c){const ty=tipo(c.campo),v=ty==='num'?String(numTxt(String(c.valor))):`'${String(c.valor).trim().replace(/'/g,"''")}'`;
 return c.op==='contiene'?`${c.campo} LIKE '%${String(c.valor).trim().replace(/'/g,"''")}%'`:`${c.campo} ${c.op} ${v}`}
function consulta(q){
 const c1=q.c1&&q.c1.campo?q.c1:null,c2=q.nexo&&q.c2&&q.c2.campo?q.c2:null;
 if(!valida(c1)||!valida(c2))return {error:'Revisa las condiciones: el operador no vale para ese campo o falta el valor.'};
 let filas=LIBROS.filter(f=>{const a=cumple(f,c1);if(!c2)return a;const b=cumple(f,c2);return q.nexo==='O'?a||b:a&&b});
 const o=q.orden&&q.orden.campo;
 if(o){const ty=tipo(o),d=q.orden.dir==='DESC'?-1:1;filas=filas.map((f,i)=>[f,i]).sort((x,y)=>{const a=x[0][o],b=y[0][o];const r=ty==='num'?a-b:(sinAcento(a)<sinAcento(b)?-1:sinAcento(a)>sinAcento(b)?1:0);return r*d||x[1]-y[1]}).map(p=>p[0])}
 const campos=q.campos&&q.campos.length?q.campos:CAMPOS.map(c=>c[0]);
 let sql='SELECT '+(campos.length===CAMPOS.length?'*':campos.join(', '))+' FROM libros';
 if(c1)sql+=' WHERE '+sqlCond(c1)+(c2?` ${q.nexo==='O'?'OR':'AND'} `+sqlCond(c2):'');
 if(o)sql+=` ORDER BY ${o} ${q.orden.dir==='DESC'?'DESC':'ASC'}`;
 const n=filas.length;
 return {filas,campos,sql:sql+';',n,mediaPag:n?filas.reduce((s,f)=>s+f.paginas,0)/n:null,totalPrest:filas.reduce((s,f)=>s+f.prestamos,0)}}
/* ---------- multimedia ---------- */
const imagen=(w,h,bits)=>({px:w*h,mp:w*h/1e6,colores:Math.pow(2,bits),bytes:w*h*bits/8});
const impresa=(px,ppp)=>px/ppp*2.54;                                       /* cm al imprimir a ppp puntos por pulgada */
const audio=(fs,bits,ch,s)=>({bps:fs*bits*ch,bytes:fs*bits*ch*s/8});
const porTasa=(kbps,s)=>kbps*1000*s/8;                                    /* bytes de un archivo con tasa constante */
const video=(w,h,fps,s,mbps)=>{const raw=w*h*24*fps*s/8,comp=mbps*1e6*s/8;return {raw,comp,ratio:raw/comp,fotogramas:fps*s}};
const subida=(bytes,mbps)=>bytes*8/(mbps*1e6);                           /* segundos */
const RESOL=[['VGA',640,480],['HD 720p',1280,720],['Full HD 1080p',1920,1080],['4K UHD',3840,2160]];
const FORMATOS=[['Imagen','JPEG','con pérdida','fotografías'],['Imagen','PNG','sin pérdida','capturas, logotipos, transparencias'],['Imagen','SVG','vectorial','iconos y gráficos escalables'],['Imagen','WebP','con o sin pérdida','web'],
 ['Sonido','WAV','sin comprimir','edición'],['Sonido','FLAC','sin pérdida','archivo de calidad'],['Sonido','MP3 / AAC','con pérdida','escuchar y compartir'],['Vídeo','MP4 (H.264 / H.265)','con pérdida','publicar y compartir'],['Vídeo','WebM (VP9 / AV1)','con pérdida','web']];
const mb=b=>b/1e6;
/* ---------- modelado 3D, impresión y animación ---------- */
const FORMAS={prisma:['Prisma rectangular',['largo','ancho','alto']],cilindro:['Cilindro',['radio','alto']],tubo:['Tubo',['radio exterior','radio interior','alto']],cono:['Cono',['radio','alto']],esfera:['Esfera',['radio']]};
function volumen(f,d){                                                    /* mm → mm³ */
 switch(f){case 'prisma':return d[0]*d[1]*d[2];case 'cilindro':return Math.PI*d[0]*d[0]*d[1];
  case 'tubo':return d[1]>=d[0]?NaN:Math.PI*(d[0]*d[0]-d[1]*d[1])*d[2];case 'cono':return Math.PI*d[0]*d[0]*d[1]/3;case 'esfera':return 4/3*Math.PI*Math.pow(d[0],3)}return NaN}
const DENS={PLA:1.24,PETG:1.27,ABS:1.04};
/* masa y tiempo aproximados: solo el relleno (sin contar paredes ni soportes) */
function impresion(vmm3,relleno,mat,precio,caudal){const v=vmm3/1000*relleno/100,m=v*DENS[mat];return {vcm3:vmm3/1000,vimp:v,masa:m,coste:m/1000*precio,horas:v/caudal}}
const fotogramas=(fps,s)=>Math.round(fps*s);
const interp=(x0,x1,n,N)=>N<=0?x0:x0+(x1-x0)*n/N;
return {COLS,NR,ERR,FUN,HOJA,tokens,evaluar,mostrar,desplazar,colN,colS,
 FUENTE,FMAX,puntosFuente,fiabilidad,CAMPOS,LIBROS,OPS,tipo,consulta,
 imagen,impresa,audio,porTasa,video,subida,RESOL,FORMATOS,mb,
 FORMAS,volumen,DENS,impresion,fotogramas,interp};
})();
