/* ===== Motor del laboratorio de ciudadanía digital (funciones puras, sin DOM) =====
   Difusión de un bulo, titulares para clasificar, licencias Creative Commons y su combinación, métricas y sesgo de un
   clasificador automático, factura con IVA y huella de carbono digital (valores orientativos). */
const CIU=(function(){
/* ---------- noticias falsas: difusión ---------- */
/* cada persona que comparte lo enseña a k contactos y cada uno lo comparte con probabilidad p (reducida si una
   fracción v lo verifica antes y no lo comparte). R = k · p' es el número de reproducción. */
function difusion(k,p,n,v=0){const q=p*(1-v),R=k*q,pasos=[];let nuevos=1,vistas=0,comparten=1;
 for(let i=1;i<=n;i++){const ven=nuevos*k;vistas+=ven;nuevos=ven*q;comparten+=nuevos;pasos.push({paso:i,ven,vistas,nuevos})}
 return {R,q,vistas,comparten,pasos,limite:R<1?k/(1-R):Infinity}}
const TIPOS=['bulo','noticia','opinión','sátira'];
const TITULARES=[
 ['«¡Urgente! Beber agua caliente cada 15 minutos elimina cualquier virus. Compártelo antes de que lo borren.»','bulo','urgencia, sin fuente, promesa milagrosa, pide difundir'],
 ['«El ayuntamiento de Villaejemplo abre el plazo de becas de transporte hasta el 30 de enero», con enlace a la sede del ayuntamiento.','noticia','fecha, organismo identificado y enlace a la fuente oficial'],
 ['«Por qué creo que los móviles deberían quedarse en la mochila durante el recreo», firmado por una profesora.','opinión','primera persona, firma visible, argumenta una postura'],
 ['«Un estudio revela que los lunes duran 36 horas», publicado en una web de humor conocida.','sátira','exageración evidente, web de humor'],
 ['Audio reenviado «de un amigo de un policía» que avisa de un secuestro masivo esta noche en todos los centros comerciales.','bulo','fuente anónima de segunda mano, miedo, sin confirmación oficial'],
 ['«La agencia meteorológica activa el aviso amarillo por lluvias en la provincia», con la hora de publicación y el mapa oficial.','noticia','organismo oficial, hora, datos comprobables']];
/* ---------- licencias Creative Commons ---------- */
const CC=['CC0','BY','BY-SA','BY-NC','BY-NC-SA','BY-ND','BY-NC-ND'];
const elementos=l=>l==='CC0'?[]:l.split('-');
function permisos(l){const e=elementos(l);return {atribucion:e.includes('BY'),comercial:!e.includes('NC'),derivadas:!e.includes('ND'),compartirIgual:e.includes('SA')}}
function construir(comercial,derivadas,sa){if(sa&&!derivadas)return null;return 'BY'+(comercial?'':'-NC')+(derivadas?(sa?'-SA':''):'-ND')}
const nombreCC=l=>l==='CC0'?'CC0 1.0 (dominio público)':'CC '+l+' 4.0';
/* ¿se pueden mezclar dos obras en una obra derivada? Y si se puede, con qué licencia como mínimo */
function combinar(a,b){
 const ea=elementos(a),eb=elementos(b);
 if(ea.includes('ND')||eb.includes('ND'))return {ok:false,motivo:'Una de las obras no permite obras derivadas (ND).'};
 const u=new Set([...ea,...eb]),res=u.size?['BY','NC','SA'].filter(x=>u.has(x)).join('-'):'CC0';
 for(const l of [a,b])if(elementos(l).includes('SA')&&l!==res)return {ok:false,motivo:`${nombreCC(l)} obliga a compartir con su misma licencia, y la otra obra exige condiciones distintas.`};
 return {ok:true,res,motivo:res==='CC0'?'Las dos obras son de dominio público: puedes elegir la licencia.':`La obra derivada debe usar como mínimo ${nombreCC(res)}.`}}
/* ---------- inteligencia artificial: clasificador de bulos ---------- */
/* puntuación (0 a 1) que da un modelo inventado a 40 mensajes; real = 1 si de verdad es un bulo.
   Grupo A: mensajes en castellano (abundantes al entrenar); grupo B: mensajes en otras lenguas (escasos). */
const POS_A=[.95,.9,.88,.83,.79,.74,.7,.66,.58,.45],NEG_A=[.05,.1,.12,.18,.22,.27,.31,.36,.42,.55];
const POS_B=[.96,.91,.85,.8,.77,.72,.68,.61,.52,.4],NEG_B_SESGO=[.2,.28,.35,.41,.48,.53,.57,.62,.67,.74],NEG_B_EQ=[.06,.11,.15,.19,.24,.29,.33,.38,.44,.52];
const mk=(g,real,xs)=>xs.map(s=>({g,real,s}));
const DATOS={sesgado:[...mk('A',1,POS_A),...mk('A',0,NEG_A),...mk('B',1,POS_B),...mk('B',0,NEG_B_SESGO)],equilibrado:[...mk('A',1,POS_A),...mk('A',0,NEG_A),...mk('B',1,POS_B),...mk('B',0,NEG_B_EQ)]};
function matriz(items,u){let tp=0,fp=0,fn=0,tn=0;for(const x of items){const pr=x.s>=u;if(pr&&x.real)tp++;else if(pr)fp++;else if(x.real)fn++;else tn++}return {tp,fp,fn,tn}}
function metricas(m){const n=m.tp+m.fp+m.fn+m.tn,d=(a,b)=>b?a/b:null;
 return {n,exactitud:d(m.tp+m.tn,n),precision:d(m.tp,m.tp+m.fp),exhaustividad:d(m.tp,m.tp+m.fn),fpr:d(m.fp,m.fp+m.tn),fnr:d(m.fn,m.fn+m.tp)}}
function evaluaIA(conjunto,u){const it=DATOS[conjunto],r={total:metricas(matriz(it,u))};
 for(const g of ['A','B']){const m=matriz(it.filter(x=>x.g===g),u);r[g]=Object.assign(metricas(m),m)}
 Object.assign(r.total,matriz(it,u));r.brecha=r.B.fpr-r.A.fpr;return r}
/* ---------- administración y comercio electrónico: factura ---------- */
const IVAS=[21,10,4,0];
/* líneas {c: cantidad, p: precio unitario sin IVA, iva: %} · descuento d % sobre cada línea · importes en céntimos redondeados */
const r2=x=>Math.round(+(x*100).toPrecision(12))/100;   /* redondeo al céntimo, mitades hacia arriba, sin arrastrar errores de coma flotante */
function factura(lineas,d=0){const porTipo={};let base=0;
 for(const l of lineas){const imp=r2(l.c*l.p*(1-d/100));base+=imp;porTipo[l.iva]=(porTipo[l.iva]||0)+imp}
 const tipos=Object.keys(porTipo).map(Number).sort((a,b)=>b-a).map(t=>({iva:t,base:r2(porTipo[t]),cuota:r2(porTipo[t]*t/100)}));
 const cuota=r2(tipos.reduce((s,t)=>s+t.cuota,0));base=r2(base);return {tipos,base,cuota,total:r2(base+cuota)}}
/* ---------- huella de carbono digital (valores orientativos, editables) ---------- */
const HUELLA={kwhVideo:0.08,gCorreo:4,factor:150,fabMovil:60,vida:3};
function huella(o){const v=o.horasVideo*365*o.kwhVideo*o.factor/1000,c=o.correos*365*o.gCorreo/1000,f=o.fabMovil/o.vida;return {video:v,correos:c,fabricacion:f,total:v+c+f}}
return {difusion,TIPOS,TITULARES,CC,elementos,permisos,construir,nombreCC,combinar,DATOS,matriz,metricas,evaluaIA,IVAS,factura,r2,HUELLA,huella};
})();
