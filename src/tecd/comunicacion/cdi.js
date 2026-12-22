/* ===== Motor del laboratorio de comunicación y difusión de ideas (funciones puras, sin DOM) =====
   Medidas en mm salvo que se diga otra cosa. Personas y mensajes inventados. */
const CDI=(function(){
const aciertos=(l,r)=>l.reduce((n,c,i)=>n+(r[i]===c[1]?1:0),0);
/* ---------- 1 · Mensajes ---------- */
const VOC=[['«El palo de pie que aguanta el techo»','pi','Está de pie y trabaja sobre todo a compresión.'],['«El palo tumbado que va de un lado a otro»','vi','Se apoya en los pilares y trabaja a flexión.'],['«La rueda con dientes»','en','Transmite el giro a otra rueda dentada.'],['«Lo que enciende y apaga la luz»','in','Abre y cierra el circuito, y se queda como lo dejas.'],['«El dibujo rápido, sin medidas»','bo','Se hace a mano alzada para buscar ideas.'],['«Los números con flechas del plano»','co','Dan las medidas reales de la pieza.'],['«Cuántas veces más pequeño es el dibujo»','es','Compara la medida del dibujo con la real.'],['«El documento que lo explica todo»','me','Reúne el problema, el diseño, los planos, el presupuesto y la evaluación.']];
const NVOC=[['bo','boceto'],['co','cotas'],['en','engranaje'],['es','escala'],['in','interruptor'],['me','memoria técnica'],['pi','pilar'],['vi','viga']];
const CANAL=[['correo','Correo electrónico'],['chat','Chat del grupo de trabajo'],['foro','Foro de la clase'],['priv','Mensaje privado']];
/* situación: [título, canales adecuados, asunto, saludo, mensaje concreto, mensaje vago, despedida] */
const SIT=[
 ['Ha cambiado una medida del plano',['chat'],'Cambia el alto de la puerta','Hola, equipo:','La puerta de la fachada pasa de 80 a 75 mm de alto. El plano nuevo está en la carpeta «Planos». Miradlo antes del jueves.','He cambiado una cosa del plano, miradlo.','Gracias.'],
 ['Tienes una duda sobre tu nota',['correo','priv'],'Duda sobre la nota de la memoria · 1.º B','Buenos días, Elena:','En la memoria de la casa tengo un 6 en «Planos» y no sé qué debo mejorar. ¿Podría verlo con usted el martes en el recreo?','No entiendo mi nota.','Un saludo, Nora.'],
 ['La clase no sabe qué hay que entregar',['foro'],'¿Qué formato tiene la entrega del croquis?','Hola a todos y a todas:','El enunciado del croquis dice «entregar en digital». ¿Vale una foto en JPG o tiene que ser un PDF? La entrega es el viernes.','¿Alguien sabe lo de la entrega?','Gracias de antemano.'],
 ['A Leo le falta subir su parte',['priv'],'Falta la lista de materiales','Hola, Leo:','En la memoria falta tu lista de materiales y entregamos mañana a las 14:00. ¿Puedes subirla hoy? Si vas con poco tiempo, te ayudo.','Oye, falta lo tuyo.','¡Hasta luego!']];
/* on: [asunto, saludo y despedida, datos concretos, ortografía repasada, todo en mayúsculas, reproche, copia a toda la clase] */
function mensaje({i,c,on}){const s=SIT[i],f=[],formal=c==='correo'||c==='foro',canal=s[1].includes(c);
 if(!canal)f.push(['canal',c==='foro'?'Lo leería toda la clase y es un asunto personal o de tu grupo.':c==='chat'?(i===2?'En el chat solo está tu grupo: el resto de la clase se queda sin la respuesta.':'En el chat del grupo lo leería gente a la que no le afecta.'):i===0?'Así no lo ve a la vez todo el grupo ni queda junto a la conversación del proyecto.':i===2?'Respondería solo una persona y la clase no vería la respuesta.':'Para una cosa tan breve entre compañeros, es más directo un mensaje privado.']);
 if(formal&&!on[0])f.push(['claro','Falta un asunto que diga de qué va.']);if(!on[2])f.push(['claro','Faltan datos: qué, dónde y para cuándo.']);if(!on[3])f.push(['claro','Falta repasar la ortografía.']);
 if(formal&&!on[1])f.push(['trato','Falta saludar y despedirse.']);if(on[4])f.push(['trato','En mayúsculas parece que gritas.']);if(on[5])f.push(['trato','El reproche molesta y no arregla nada.']);if(on[6]&&c!=='foro')f.push(['trato','Con copia a toda la clase, molestas a quien no le afecta y expones a la otra persona.']);
 const n=k=>f.filter(x=>x[0]===k).length;return {f,canal:n('canal'),claro:n('claro'),trato:n('trato'),formal,ok:!f.length}}
/* trabajo en equipo: [dato, original, cambio de Ana, cambio de Leo] */
const DOC=[['Largo de la fachada','300 mm','320 mm','310 mm'],['Alto de la puerta','80 mm','75 mm','90 mm'],['Ancho de la ventana','60 mm','50 mm','70 mm'],['Material','contrachapado','cartón pluma','pino']];
/* a y l: qué datos cambia cada uno · modo: 'copias' o 'comp' · ult: quién envía la última copia, 'a' o 'l' */
function equipo({a,l,modo,ult}){const r=DOC.map((d,i)=>{const o=d[1];if(modo==='comp')return a[i]&&l[i]?{v:null,k:'choque'}:{v:a[i]?d[2]:l[i]?d[3]:o,k:a[i]||l[i]?'cambia':'igual'};
  const mio=ult==='a'?a[i]:l[i],otro=ult==='a'?l[i]:a[i];return {v:mio?d[ult==='a'?2:3]:o,k:otro?'pierde':mio?'cambia':'igual'}});
 return {r,per:r.filter(x=>x.k==='pierde').length,cho:r.filter(x=>x.k==='choque').length,tot:a.concat(l).filter(Boolean).length}}
/* ---------- 2 · Vistas ---------- */
/* pieza: h[fila][columna] = cubos apilados. Fila 0, la de delante; columna 0, la de la izquierda */
const PZ=[['Escalera',[[1,1,1],[2,2,2],[3,3,3]]],['Sofá en L',[[1,0,0],[1,0,0],[2,2,2]]],['Casa con patio',[[1,0,1],[1,0,1],[2,3,2]]],['Torre en el centro',[[1,1,1],[1,3,1],[1,1,1]]],['Gradas',[[1,2,3],[1,2,3],[0,0,0]]],['Zigzag',[[3,0,0],[1,1,0],[0,1,2]]]];
const OBJ=[['Encargo 1',[[1,1,1],[1,0,0],[2,0,0]]],['Encargo 2',[[0,2,0],[1,2,1],[0,2,0]]],['Encargo 3',[[2,1,2],[1,1,1],[2,1,2]]],['Encargo 4',[[1,1,3],[1,1,1],[2,1,1]]],['Encargo 5',[[3,0,1],[0,2,0],[1,0,3]]]];
/* cada vista: tres filas de tres casillas, de arriba abajo. Perfil izquierdo: lo de delante queda a la derecha */
function vistas(h){const C=[0,1,2],al=C.map(c=>Math.max(h[0][c],h[1][c],h[2][c])),pe=[2,1,0].map(f=>Math.max(...h[f])),V=q=>[3,2,1].map(z=>q.map(x=>x>=z));return {al:V(al),pe:V(pe),pl:[2,1,0].map(f=>h[f].map(x=>x>0)),A:al,P:pe}}
const cubos=h=>h.flat().reduce((a,b)=>a+b,0);
const difer=(u,v)=>u.flat().reduce((n,x,i)=>n+(!!x!==!!v.flat()[i]?1:0),0);
/* máximo y mínimo de cubos con las mismas tres vistas (prueba todas las piezas posibles) */
function limites(h){const v=vistas(h),P=[...v.P].reverse(),oc=[];h.forEach((r,f)=>r.forEach((x,c)=>{if(x)oc.push([f,c,Math.min(v.A[c],P[f])])}));let mi=99,ma=0;const g=[[0,0,0],[0,0,0],[0,0,0]];
 (function va(k,s){if(k===oc.length){for(let i=0;i<3;i++)if(Math.max(g[0][i],g[1][i],g[2][i])!==v.A[i]||Math.max(...g[i])!==P[i])return;mi=Math.min(mi,s);ma=Math.max(ma,s);return}const [f,c,m]=oc[k];for(let z=1;z<=m;z++){g[f][c]=z;va(k+1,s+z)}g[f][c]=0})(0,0);return {mi,ma}}
/* ---------- 3 · Escala y cotas ---------- */
const OBS=[['La fachada de la maqueta',300,200],['El aula',9000,6000],['Una casa real, vista de frente',12000,7000],['El patio del instituto',40000,25000],['Una llave',58,24],['Una arandela',12,12]];
const ESC=[[20,1],[10,1],[5,1],[2,1],[1,1],[1,2],[1,5],[1,10],[1,20],[1,50],[1,100],[1,200]];
const HOJ={A4:[297,210],A3:[420,297]},MAR=10;
function escala({i,k,p}){const [,L,A]=OBS[i],[W,H]=HOJ[p],u=[W-2*MAR,H-2*MAR],pon=j=>{const [a,b]=ESC[j],x=L*a/b,y=A*a/b;return {x,y,ok:x<=u[0]+1e-9&&y<=u[1]+1e-9}},o=pon(k),m=ESC.findIndex((_,j)=>pon(j).ok);
 return {...o,W,H,u,mejor:m,e:!o.ok?'no':k===m?'mejor':'cabe',t:ESC[k][0]>ESC[k][1]?'ampliación':ESC[k][0]===ESC[k][1]?'natural':'reducción'}}
/* pieza en L de 80 × 60 con un agujero. Cotas: [eje, desde, hasta]; ø es el diámetro */
const PX=[0,20,50,80],PY=[0,25,40,60],DIA=16;
const COT=[['x',0,20],['x',20,50],['x',50,80],['x',0,50],['x',0,80],['y',0,25],['y',0,40],['y',40,60],['y',0,60],['d',0,16]];
function acotar(on){const eje=(n,P)=>{const g=P.map((_,i)=>i),raiz=i=>g[i]===i?i:raiz(g[i]);let so=0;COT.forEach((c,j)=>{if(!on[j]||c[0]!==n)return;const a=raiz(P.indexOf(c[1])),b=raiz(P.indexOf(c[2]));if(a===b)so++;else g[a]=b});return {fa:g.filter((x,i)=>x===i).length-1,so}};
 const x=eje('x',PX),y=eje('y',PY),d=on[9]?0:1,fa=x.fa+y.fa+d,so=x.so+y.so,tot=!!on[4]&&!!on[8];return {fa,so,n:on.filter(Boolean).length,tot,e:fa&&so?'ambas':fa?'faltan':so?'sobran':tot?'bien':'total'}}
/* ---------- 4 · CAD ---------- */
const PLA=[200,150];
const NC={rect:4,circ:3,linea:4,copia:2};
/* lee órdenes, una por línea. Devuelve las figuras y los errores [línea, motivo] */
function lee(t){const f=[],er=[];String(t).split('\n').forEach((l,i)=>{const p=l.trim().toLowerCase().replace('línea','linea').split(/\s+/);if(!p[0])return;const n=NC[p[0]],k=i+1;if(!n){er.push([k,`no conozco la orden «${p[0].replace(/[<>&"]/g,'').slice(0,14)}»`]);return}
  const v=p.slice(1).map(x=>/^-?\d+([.,]\d+)?$/.test(x)?+x.replace(',','.'):NaN);if(v.length!==n||v.some(x=>!isFinite(x))){er.push([k,`«${p[0]}» lleva ${n} números separados por espacios`]);return}
  let q;if(p[0]==='copia'){const u=f[f.length-1];if(!u){er.push([k,'no hay ninguna figura que copiar']);return}q={t:u.t,v:u.t==='linea'?[u.v[0]+v[0],u.v[1]+v[1],u.v[2]+v[0],u.v[3]+v[1]]:[u.v[0]+v[0],u.v[1]+v[1],...u.v.slice(2)]}}else q={t:p[0],v};
  if((q.t==='rect'&&(q.v[2]<=0||q.v[3]<=0))||(q.t==='circ'&&q.v[2]<=0)){er.push([k,'las medidas deben ser mayores que 0']);return}
  if(q.t==='linea'&&q.v[0]===q.v[2]&&q.v[1]===q.v[3]){er.push([k,'la línea empieza y acaba en el mismo punto']);return}
  const c=caja(q);if(c[0]<0||c[1]<0||c[2]>PLA[0]||c[3]>PLA[1]){er.push([k,'la figura se sale de la hoja']);return}f.push(q)});return {f,er}}
const caja=q=>{const v=q.v;return q.t==='rect'?[v[0],v[1],v[0]+v[2],v[1]+v[3]]:q.t==='circ'?[v[0]-v[2],v[1]-v[2],v[0]+v[2],v[1]+v[2]]:[Math.min(v[0],v[2]),Math.min(v[1],v[3]),Math.max(v[0],v[2]),Math.max(v[1],v[3])]};
const largo=q=>q.t==='rect'?2*(q.v[2]+q.v[3]):q.t==='circ'?2*Math.PI*q.v[2]:Math.hypot(q.v[2]-q.v[0],q.v[3]-q.v[1]);
const clave=q=>{let v=q.v.map(x=>Math.round(x*100)/100);if(q.t==='linea'&&(v[0]>v[2]||(v[0]===v[2]&&v[1]>v[3])))v=[v[2],v[3],v[0],v[1]];return q.t+v.join(' ')};
/* modelos: [nombre, enunciado, solución] */
const MOD=[
 ['Fachada con puerta y ventana','La pared empieza en (20, 20) y mide 160 × 100. La puerta empieza en (40, 20) y mide 30 × 60. La ventana empieza en (110, 60) y mide 40 × 30.','rect 20 20 160 100\nrect 40 20 30 60\nrect 110 60 40 30'],
 ['Placa con cuatro agujeros','La placa empieza en (30, 25) y mide 140 × 100. Los agujeros tienen 6 mm de radio. Sus centros están a 15 mm de los bordes de la placa.','rect 30 25 140 100\ncirc 45 40 6\ncopia 110 0\ncopia 0 70\ncopia -110 0'],
 ['Casa con tejado','La pared empieza en (50, 20) y mide 100 × 60. El tejado es un triángulo con vértices en (40, 80), (160, 80) y (100, 125).','rect 50 20 100 60\nlinea 40 80 160 80\nlinea 160 80 100 125\nlinea 100 125 40 80'],
 ['Dibujo libre','Dibuja lo que quieras en una hoja de 200 × 150 mm.','']];
function dibujo(t,m){const o=lee(t),B=o.f.map(caja),r={...o,L:o.f.reduce((s,q)=>s+largo(q),0),c:B.length?[Math.min(...B.map(b=>b[0])),Math.min(...B.map(b=>b[1])),Math.max(...B.map(b=>b[2])),Math.max(...B.map(b=>b[3]))]:null},s=lee(MOD[m][2]).f;
 if(!s.length)return {...r,s,ok:null};const q=o.f.map(clave),z=s.map(clave);let n=0;z.forEach(k=>{const j=q.indexOf(k);if(j>=0){q.splice(j,1);n++}});return {...r,s,n,fa:z.length-n,so:q.length,ok:n===z.length&&!q.length&&!o.er.length}}
/* perfil: rectángulo o triángulo rectángulo de base a y altura b. Extruir: longitud l. Revolucionar: su lado vertical queda a una distancia e del eje */
function solido({op,p,a,b,l,e}){const A=p==='rect'?a*b:a*b/2,g=e+(p==='rect'?a/2:a/3),V=op==='ext'?A*l:2*Math.PI*g*A,D=2*(e+a);
 return {A,V,g,caja:op==='ext'?[a,l,b]:[D,D,b],n:op==='ext'?(p==='rect'?'prisma rectangular':'prisma triangular (cuña)'):p==='rect'?(e?'tubo':'cilindro'):e?'cono con un agujero':'cono'}}
/* ---------- 5 · Publicar ---------- */
const FOR=[['Entregar la memoria para que se vea igual en cualquier ordenador','pdf','Conserva letras, imágenes y páginas en su sitio.'],['Que el grupo siga escribiendo la memoria','odt','Es un documento de texto editable.'],['Poner una foto de la maqueta en la web','jpg','Comprime mucho las fotos, con una pérdida que apenas se nota.'],['Un dibujo de colores planos con el fondo transparente','png','Comprime sin perder calidad y admite transparencia.'],['Un logotipo que sirva para una tarjeta y para una pancarta','svg','Es vectorial: se agranda sin que se vean cuadraditos.'],['Enviar la pieza al programa de la impresora 3D','stl','Guarda la superficie de la pieza con triángulos.'],['Enseñar cómo sube el ascensor','mp4','Es un formato de vídeo que se abre casi en cualquier sitio.'],['Un presupuesto que se suma solo','ods','Es una hoja de cálculo, con sus fórmulas.']];
const NFOR=[['jpg','JPG'],['mp4','MP4'],['ods','ODS o XLSX'],['odt','ODT o DOCX'],['pdf','PDF'],['png','PNG'],['stl','STL'],['svg','SVG']];
/* licencia: [nombre, BY, NC, ND, SA] */
const LIC={cero:['CC0 o dominio público',0,0,0,0],by:['CC BY',1,0,0,0],bysa:['CC BY-SA',1,0,0,1],bync:['CC BY-NC',1,1,0,0],bynd:['CC BY-ND',1,0,1,0],byncsa:['CC BY-NC-SA',1,1,0,1],byncnd:['CC BY-NC-ND',1,1,1,0],todos:['Sin licencia: todos los derechos reservados',1,1,1,0]};
/* on: [nombro al autor y la licencia, la cambio, gano dinero, publico lo mío con la misma licencia] */
function licencia({k,on}){if(k==='todos')return {ok:false,f:['Pide permiso a su autor o autora, o busca otra imagen con licencia abierta.']};const [,BY,NC,ND,SA]=LIC[k],f=[];if(BY&&!on[0])f.push('Pon quién la ha hecho, el enlace y la licencia.');if(ND&&on[1])f.push('No puedes publicarla modificada: úsala tal cual.');if(NC&&on[2])f.push('No puedes usarla para ganar dinero.');if(SA&&on[1]&&!on[3])f.push('Si la cambias, publica el resultado con la misma licencia.');return {ok:!f.length,f}}
const CAL={1:'Sin comprimir',10:'JPG de calidad alta',30:'JPG de calidad baja'};
/* w × h píxeles, n fotos, impresas a cm de ancho, compresión q, subida de v Mb/s. Color de 3 bytes por píxel; 1 MB = 1 000 000 bytes */
function foto({w,h,n,cm,q,v}){const M=w*h*3/q/1e6;return {mp:w*h/1e6,M,T:M*n,t:M*n*8/v,ppp:w/(cm/2.54),alto:cm*h/w,max:w/300*2.54,get e(){return this.ppp>=300?'nitida':this.ppp>=150?'vale':'mal'}}}
return {aciertos,VOC,NVOC,CANAL,SIT,mensaje,DOC,equipo,PZ,OBJ,vistas,cubos,difer,limites,OBS,ESC,HOJ,MAR,escala,PX,PY,DIA,COT,acotar,PLA,lee,caja,MOD,dibujo,solido,FOR,NFOR,LIC,licencia,CAL,foto}})();
