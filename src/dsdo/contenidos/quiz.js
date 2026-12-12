/* ===== Retos y test · configuración y generadores del laboratorio de producción digital de contenidos ===== */
LAB.quiz=function(h){
const {pick}=h,ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'hoja',n:'1 · Hoja de cálculo',ic:'📊'},{k:'datos',n:'2 · Fuentes y bases de datos',ic:'🗂️'},{k:'multimedia',n:'3 · Multimedia',ic:'🎞️'},{k:'modelado',n:'4 · 3D y animación',ic:'🧊'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',hoja:'Simulación 1 · Hoja de cálculo',datos:'Simulación 2 · Fuentes y bases de datos',multimedia:'Simulación 3 · Imagen, sonido y vídeo',modelado:'Simulación 4 · Modelado 3D y animación',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,hoja:3,datos:3,multimedia:2,modelado:2,calculos:2};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const lista=a=>a.map(x=>nf(x,1)).join('; ');
const GEN=[...new Set(CONT.LIBROS.map(l=>l.genero))];
const CH={
hoja:[
 ()=>{const c=ri(1,4),r=ri(2,6),dr=ri(1,5),dc=ri(0,3),ref=CONT.colS(c)+r;return{t:`La fórmula <b>=${ref}*$F$2</b> se copia <b>${dr}</b> filas hacia abajo y <b>${dc}</b> columnas a la derecha. ¿Qué fila y qué número de columna (A = 1, B = 2…) tiene la referencia relativa resultante?`,
  f:[{l:'Fila',u:'',a:r+dr},{l:'Columna',u:'',a:c+dc}],s:`${ref} → ${CONT.colS(c+dc)}${r+dr}: fila ${r} + ${dr} = ${r+dr}, columna ${c} + ${dc} = ${c+dc}; $F$2 no cambia`}},
 ()=>{const v=[...Array(5)].map(()=>ri(0,20)/2),s=v.reduce((a,b)=>a+b,0);return{t:`El rango A1:A5 contiene ${lista(v)}. ¿Qué devuelven <b>=SUMA(A1:A5)</b> y <b>=PROMEDIO(A1:A5)</b>?`,
  f:[{l:'SUMA',u:'',a:s},{l:'PROMEDIO',u:'',a:s/5}],s:`suma = ${nf(s,2)} · media = ${nf(s,2)} / 5 = ${nf(s/5,3)}`}},
 ()=>{const v=[...Array(6)].map(()=>ri(0,10)),k=ri(3,8),n=v.filter(x=>x>=k).length;return{t:`El rango B1:B6 contiene ${v.join('; ')}. ¿Qué devuelven <b>=CONTAR.SI(B1:B6;"&gt;=${k}")</b> y <b>=MAX(B1:B6)</b>?`,
  f:[{l:'CONTAR.SI',u:'',a:n},{l:'MAX',u:'',a:Math.max(...v)}],s:`valores ≥ ${k}: ${v.filter(x=>x>=k).join(', ')||'ninguno'} ⇒ ${n} · máximo ${Math.max(...v)}`}}],
datos:[
 ()=>{const sel=CONT.FUENTE.filter(()=>Math.random()<.5),p=sel.reduce((s,f)=>s+f[2],0);return{t:`Una fuente cumple estos criterios: <b>${sel.length?sel.map(f=>f[1].toLowerCase()).join('; '):'ninguno'}</b> (pesos: autoría, fecha, citas y propósito 2 cada uno; dominio y contraste 1). ¿Cuántos puntos obtiene de ${CONT.FMAX} y cuántos criterios le faltan?`,
  f:[{l:'Puntos',u:'',a:p},{l:'Criterios que faltan',u:'',a:CONT.FUENTE.length-sel.length}],s:`${p} puntos: ${CONT.fiabilidad(p)} · faltan ${CONT.FUENTE.length-sel.length}`}},
 ()=>{const g=pick(GEN),n=pick([80,100,150,200,250,300]),r=CONT.consulta({c1:{campo:'genero',op:'=',valor:g},nexo:'Y',c2:{campo:'paginas',op:'>',valor:String(n)}});return{t:`En la biblioteca de la simulación, ¿cuántos libros devuelve <span class="mono">SELECT * FROM libros WHERE genero = '${g}' AND paginas &gt; ${n};</span> y cuántos préstamos suman?`,
  f:[{l:'Libros',u:'',a:r.n},{l:'Préstamos',u:'',a:r.totalPrest}],s:`${r.n} libros (${r.filas.map(f=>f.id).join(', ')||'ninguno'}) · ${r.totalPrest} préstamos`}},
 ()=>{const y=ri(2018,2024),p=ri(10,30),r=CONT.consulta({c1:{campo:'anio',op:'>=',valor:String(y)},nexo:'O',c2:{campo:'prestamos',op:'>',valor:String(p)}});return{t:`¿Cuántos libros devuelve <span class="mono">SELECT * FROM libros WHERE anio &gt;= ${y} OR prestamos &gt; ${p};</span> y cuántos préstamos suman?`,
  f:[{l:'Libros',u:'',a:r.n},{l:'Préstamos',u:'',a:r.totalPrest}],s:`${r.n} libros (${r.filas.map(f=>f.id).join(', ')}) · ${r.totalPrest} préstamos`}}],
multimedia:[
 ()=>{const R=pick(CONT.RESOL),b=pick([8,16,24,32]),x=CONT.imagen(R[1],R[2],b);return{t:`Una imagen de <b>${R[1]} × ${R[2]}</b> píxeles tiene <b>${b}</b> bits por píxel. ¿Cuántos megapíxeles tiene y cuántos MB ocupa sin comprimir?`,
  f:[{l:'Megapíxeles',u:'Mpx',a:x.mp},{l:'Tamaño',u:'MB',a:CONT.mb(x.bytes)}],s:`${R[1]} · ${R[2]} = ${nf(x.px,0)} px · ${nf(x.px,0)} · ${b} / 8 = ${nf(x.bytes,0)} bytes = ${nf(CONT.mb(x.bytes),3)} MB`}},
 ()=>{const fs=pick([8000,22050,44100,48000]),b=pick([8,16,24]),c=ri(1,2),s=pick([30,60,90,120,180]),x=CONT.audio(fs,b,c,s);return{t:`Un sonido de <b>${s} s</b> se graba a <b>${fs} Hz</b>, <b>${b} bits</b> y <b>${c===1?'1 canal (mono)':'2 canales (estéreo)'}</b>. Calcula su tasa de bits en kbit/s y lo que ocupa sin comprimir en MB.`,
  f:[{l:'Tasa',u:'kbit/s',a:x.bps/1000},{l:'Tamaño',u:'MB',a:CONT.mb(x.bytes)}],s:`${fs} · ${b} · ${c} = ${nf(x.bps,0)} bit/s · · ${s} / 8 = ${nf(x.bytes,0)} bytes`}},
 ()=>{const m=pick([2,4,5,6,8,10,12]),s=pick([30,45,60,90,120,180]),u=pick([5,10,20,50]),bytes=CONT.porTasa(m*1000,s);return{t:`Un vídeo de <b>${s} s</b> está comprimido a <b>${m} Mbit/s</b>. ¿Cuántos MB ocupa y cuántos segundos tarda en subirse con <b>${u} Mbit/s</b> de subida?`,
  f:[{l:'Tamaño',u:'MB',a:CONT.mb(bytes)},{l:'Subida',u:'s',a:CONT.subida(bytes,u)}],s:`${m} · ${s} / 8 = ${nf(CONT.mb(bytes),2)} MB · ${nf(CONT.mb(bytes),2)} · 8 / ${u} = ${nf(CONT.subida(bytes,u),2)} s`}}],
modelado:[
 ()=>{const r=ri(5,30),hh=ri(10,60),q=pick([10,15,20,25,50,100]),v=CONT.volumen('cilindro',[r,hh]),x=CONT.impresion(v,q,'PLA',20,12);return{t:`Un cilindro de <b>${r} mm</b> de radio y <b>${hh} mm</b> de alto se imprime en PLA (1,24 g/cm³) con un <b>${q} %</b> de relleno. ¿Qué volumen tiene en cm³ y qué masa de plástico necesita (solo el relleno)?`,
  f:[{l:'Volumen',u:'cm³',a:v/1000},{l:'Masa',u:'g',a:x.masa}],s:`π · ${r}² · ${hh} = ${nf(v,0)} mm³ = ${nf(v/1000,3)} cm³ · · ${q} % · 1,24 = ${nf(x.masa,3)} g`}},
 ()=>{const l=ri(2,10),a=ri(2,10),hh=ri(1,6),k=pick([25,50,75,150,200,250,300]),v=l*a*hh;return{t:`Un prisma de <b>${l} × ${a} × ${hh} cm</b> se escala al <b>${k} %</b>. ¿Qué volumen tenía y qué volumen tiene ahora (cm³)?`,
  f:[{l:'Volumen inicial',u:'cm³',a:v},{l:'Volumen escalado',u:'cm³',a:v*(k/100)**3}],s:`${l} · ${a} · ${hh} = ${v} cm³ · ${v} · ${nf(k/100,2)}³ = ${nf(v*(k/100)**3,3)} cm³`}},
 ()=>{const fps=pick([12,24,25,30]),s=ri(1,4),x0=ri(0,10)*10,x1=x0+ri(10,50)*10,N=CONT.fotogramas(fps,s),n=ri(1,N-1);return{t:`Una animación de <b>${s} s</b> a <b>${fps} fps</b> mueve un objeto de x = <b>${x0}</b> px a x = <b>${x1}</b> px con interpolación lineal. ¿Cuántos fotogramas tiene y dónde está el objeto en el fotograma <b>${n}</b>?`,
  f:[{l:'Fotogramas',u:'',a:N},{l:'Posición',u:'px',a:CONT.interp(x0,x1,n,N)}],s:`${fps} · ${s} = ${N} · ${x0} + (${x1} − ${x0}) · ${n} / ${N} = ${nf(CONT.interp(x0,x1,n,N),3)} px`}}],
calculos:[
 ()=>{const v=ri(5,120),q=pick([10,20,30,50,100]),p=pick([15,18,20,25,30]),x=CONT.impresion(v*1000,q,'PLA',p,12);return{t:`Una pieza de <b>${v} cm³</b> se imprime en PLA (1,24 g/cm³) con un <b>${q} %</b> de relleno y el filamento cuesta <b>${p} €/kg</b>. Calcula la masa (solo el relleno) y el coste.`,
  f:[{l:'Masa',u:'g',a:x.masa},{l:'Coste',u:'€',a:x.coste}],s:`${v} · ${q} % · 1,24 = ${nf(x.masa,3)} g · ${nf(x.masa,3)} / 1000 · ${p} = ${nf(x.coste,3)} €`}},
 ()=>{const w=pick([1200,2400,3000,3600,4000,6000]),hh=Math.round(w*pick([.5,.6,.75])),p=pick([150,200,300]);return{t:`Una foto de <b>${w} × ${hh}</b> píxeles se imprime a <b>${p} ppp</b>. ¿Cuántos centímetros mide de ancho y de alto?`,
  f:[{l:'Ancho',u:'cm',a:CONT.impresa(w,p)},{l:'Alto',u:'cm',a:CONT.impresa(hh,p)}],s:`${w} / ${p} · 2,54 = ${nf(CONT.impresa(w,p),3)} cm · ${hh} / ${p} · 2,54 = ${nf(CONT.impresa(hh,p),3)} cm`}},
 ()=>{const k=pick([64,96,128,192,256,320]),mi=ri(1,10),s=mi*60,mp3=CONT.porTasa(k,s),cd=CONT.audio(44100,16,2,s).bytes;return{t:`Una canción de <b>${mi} min</b> se guarda en MP3 a <b>${k} kbit/s</b>. ¿Cuántos MB ocupa y cuántas veces menos que en calidad CD (44 100 Hz, 16 bits, estéreo)?`,
  f:[{l:'MP3',u:'MB',a:CONT.mb(mp3)},{l:'Veces menos',u:'',a:cd/mp3}],s:`${k} · 1000 · ${s} / 8 = ${nf(CONT.mb(mp3),3)} MB · CD: 1 411,2 / ${k} = ${nf(cd/mp3,3)}`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'hoja',tolNote:'Se admite un 1 % de error. '};
};
