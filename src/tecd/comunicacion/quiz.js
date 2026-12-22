/* ===== Retos y test · configuración y generadores del laboratorio de comunicación y difusión de ideas ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'mensajes',n:'1 · Mensajes',ic:'💬'},{k:'vistas',n:'2 · Vistas',ic:'🧊'},{k:'escalas',n:'3 · Escala',ic:'📏'},{k:'cad',n:'4 · CAD',ic:'🖱️'},{k:'publicar',n:'5 · Publicar',ic:'🌐'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',mensajes:'Simulación 1 · Mensajes claros',vistas:'Simulación 2 · Vistas',escalas:'Simulación 3 · Escala y cotas',cad:'Simulación 4 · Dibujar con CAD',publicar:'Simulación 5 · Publicar',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,mensajes:3,vistas:3,escalas:3,cad:3,publicar:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const N1='<span class="niv n1">1.º</span> ',N3='<span class="niv n3">3.º</span> ',PI=Math.PI;
const CH={
mensajes:[
 ()=>{const n=pick([4,5,6,8]),m=pick([2,3]);
  return{t:N1+`Un grupo de chat tiene <b>${n} personas</b>. Cada una escribe <b>${m} mensajes</b> que solo dicen «ok». ¿Cuántos mensajes son en total? ¿Cuántos avisos recibe cada persona, sin contar los suyos?`,
  f:[{l:'Mensajes',u:'',a:n*m,ex:1},{l:'Avisos',u:'',a:(n-1)*m,ex:1}],s:`${n} · ${m} = ${n*m} · (${n} − 1) · ${m} = ${(n-1)*m}`}},
 ()=>{const T=pick([8,10,12]),n=pick([2,4]),q=pick([2,3]);
  return{t:N1+`Una presentación dura <b>${T} min</b> y se reservan <b>${q} min</b> para preguntas. El resto se reparte entre <b>${n} personas</b>. ¿Cuántos minutos habla cada una? ¿Cuántas palabras son, a <b>120 por minuto</b>?`,
  f:[{l:'Cada una',u:'min',a:(T-q)/n},{l:'Palabras',u:'',a:(T-q)/n*120}],s:`(${T} − ${q})/${n} = ${nf((T-q)/n)} min · por 120 = ${nf((T-q)/n*120)}`}},
 ()=>{const z=pick([1,2,3]),a=z+pick([2,3,4]),l=z+pick([1,3,5]);
  return{t:N3+`Ana cambia <b>${a} datos</b> de un plano y Leo cambia <b>${l}</b>. En <b>${z}</b> de ellos coinciden, con valores distintos. Se envían copias y la de Ana llega la última. ¿Cuántos cambios de Leo se pierden? Con un documento compartido, ¿cuántos datos distintos habrían cambiado?`,
  f:[{l:'Se pierden',u:'',a:l,ex:1},{l:'Datos distintos',u:'',a:a+l-z,ex:1}],s:`Todos los de Leo: ${l} · ${a} + ${l} − ${z} = ${a+l-z}`}}],
vistas:[
 ()=>{const a=pick([1,2,3]),b=pick([1,2,3]),c=pick([1,2,3]),f=pick([2,3]);
  return{t:N1+`Una pieza de cubos tiene, de izquierda a derecha, columnas de <b>${a}</b>, <b>${b}</b> y <b>${c}</b> cubos de alto. Su fondo es de <b>${f} cubos</b>, siempre igual. ¿Cuántas casillas ocupa el alzado? ¿Cuántos cubos tiene la pieza?`,
  f:[{l:'Alzado',u:'casillas',a:a+b+c,ex:1},{l:'Cubos',u:'',a:(a+b+c)*f,ex:1}],s:`${a} + ${b} + ${c} = ${a+b+c} · por ${f} = ${(a+b+c)*f}`}},
 ()=>{const a=pick([40,60,80]),b=pick([20,30,50]),c=pick([15,25,45]);
  return{t:N1+`Una caja mide <b>${a} mm de ancho</b>, <b>${b} mm de alto</b> y <b>${c} mm de fondo</b>. ¿Qué superficie tiene su alzado? ¿Y su planta?`,
  f:[{l:'Alzado',u:'mm²',a:a*b,ex:1},{l:'Planta',u:'mm²',a:a*c,ex:1}],s:`ancho · alto = ${nf(a*b)} mm² · ancho · fondo = ${nf(a*c)} mm²`}},
 ()=>{const c=pick([30,40,60,90]),q=pick([.5,.6,.7]),n=pick([2,5]);
  return{t:N3+`Una pieza tiene <b>${c} mm</b> de fondo. Se dibuja en caballera con un coeficiente de reducción de <b>${nf(q)}</b>. ¿Cuánto mide el fondo en el dibujo a escala natural? ¿Y a escala <b>1 : ${n}</b>?`,
  f:[{l:'Natural',u:'mm',a:c*q},{l:'A 1 : '+n,u:'mm',a:c*q/n}],s:`${c} · ${nf(q)} = ${nf(c*q)} mm · entre ${n} = ${nf(c*q/n)} mm`}}],
escalas:[
 ()=>{const a=pick([3,4,6,8]),b=pick([2,2.5,5]),n=pick([20,50,100]);
  return{t:N1+`Una habitación mide <b>${a} m</b> por <b>${nf(b)} m</b>. Se dibuja a escala <b>1 : ${n}</b>. ¿Cuántos milímetros mide cada lado en el plano?`,
  f:[{l:'Largo',u:'mm',a:a*1000/n},{l:'Ancho',u:'mm',a:b*1000/n}],s:`${a*1000}/${n} = ${nf(a*1000/n)} mm · ${b*1000}/${n} = ${nf(b*1000/n)} mm`}},
 ()=>{const d=pick([24,35,48,60]),n=pick([5,10,20,50]),k=pick([2,5]);
  return{t:N1+`En un plano a escala <b>1 : ${n}</b>, un mueble mide <b>${d} mm</b>. ¿Cuánto mide de verdad, en mm? ¿Cuánto mediría en otro plano a escala <b>1 : ${n*k}</b>?`,
  f:[{l:'Real',u:'mm',a:d*n,ex:1},{l:'En el otro plano',u:'mm',a:d/k}],s:`${d} · ${n} = ${nf(d*n)} mm · entre ${n*k} = ${nf(d/k)} mm`}},
 ()=>{const t=pick([100,120,150]),a=pick([15,20,25]),b=pick([10,30,35]),n=pick([2,3,4]);
  return{t:N3+`Una chapa de <b>${t} mm</b> de largo tiene un agujero a <b>${a} mm</b> del borde izquierdo y otro a <b>${b} mm</b> del derecho. ¿Qué distancia hay entre sus centros? Si en total hubiera <b>${n} agujeros</b> en fila, ¿cuántas cotas horizontales harían falta para situarlos y dar el largo?`,
  f:[{l:'Distancia',u:'mm',a:t-a-b,ex:1},{l:'Cotas',u:'',a:n+1,ex:1}],s:`${t} − ${a} − ${b} = ${t-a-b} mm · posiciones: ${n} centros y 2 bordes = ${n+2} → ${n+1} cotas`}}],
cad:[
 ()=>{const x=pick([10,20,35]),y=pick([15,25,40]),w=pick([60,80,110]),b=pick([30,50,70]);
  return{t:N1+`Un rectángulo empieza en <b>(${x}, ${y})</b> y mide <b>${w} × ${b} mm</b>. ¿Qué coordenadas tiene la esquina opuesta?`,
  f:[{l:'x',u:'mm',a:x+w,ex:1},{l:'y',u:'mm',a:y+b,ex:1}],s:`${x} + ${w} = ${x+w} · ${y} + ${b} = ${y+b}`}},
 ()=>{const a=pick([30,40,60]),b=pick([20,25]),e=pick([4,5,8]),l=pick([50,80,120]),A=a*e+b*e;
  return{t:N3+`Un perfil en L está formado por dos rectángulos, de <b>${a} × ${e}</b> y de <b>${b} × ${e} mm</b>. Se extruye <b>${l} mm</b>. ¿Qué área tiene el perfil? ¿Qué volumen tiene la pieza, en cm³?`,
  f:[{l:'Área',u:'mm²',a:A,ex:1},{l:'Volumen',u:'cm³',a:A*l/1000}],s:`${a*e} + ${b*e} = ${A} mm² · ${A} · ${l} = ${nf(A*l)} mm³ = ${nf(A*l/1000)} cm³`}},
 ()=>{const a=pick([5,8,10]),b=pick([30,40,60]),e=pick([5,10,15]),V=PI*((e+a)**2-e**2)*b/1000;
  return{t:N3+`Un rectángulo de <b>${a} mm de base</b> y <b>${b} mm de altura</b> gira alrededor de un eje vertical. Su lado más cercano está a <b>${e} mm</b> del eje. ¿Qué diámetro exterior tiene el tubo? ¿Qué volumen, en cm³?`,
  f:[{l:'Diámetro',u:'mm',a:2*(e+a),ex:1},{l:'Volumen',u:'cm³',a:V}],s:`2 · (${e} + ${a}) = ${2*(e+a)} mm · ${a*b} · 2 · π · ${nf(e+a/2)} = ${nf(V*1000,0)} mm³ = ${nf(V)} cm³`}}],
publicar:[
 ()=>{const n=pick([8,12,20,25]),m=pick([1.5,2,3]),v=pick([60,80,120]);
  return{t:N1+`Una página web lleva <b>${n} fotos</b> de <b>${nf(m)} MB</b> y un vídeo de <b>${v} MB</b>. ¿Cuánto ocupan las fotos? ¿Y todo junto?`,
  f:[{l:'Fotos',u:'MB',a:n*m},{l:'Total',u:'MB',a:n*m+v}],s:`${n} · ${nf(m)} = ${nf(n*m)} MB · más ${v} = ${nf(n*m+v)} MB`}},
 ()=>{const p=pick([1200,2400,3000,4000]),c=pick([10,20,40]);
  return{t:N3+`Una foto de <b>${p} píxeles</b> de ancho se imprime a <b>${c} cm</b>. ¿Cuántos ppp tiene? ¿A cuántos centímetros se puede imprimir, como mucho, con <b>300 ppp</b>?`,
  f:[{l:'Resolución',u:'ppp',a:p/(c/2.54)},{l:'Ancho máximo',u:'cm',a:p/300*2.54}],s:`${p}/(${c}/2,54) = ${nf(p/(c/2.54),1)} ppp · ${p}/300 · 2,54 = ${nf(p/300*2.54)} cm`}},
 ()=>{const [w,b]=pick([[1600,1200],[2000,1500],[4000,3000]]),q=pick([10,20,30]),v=pick([4,8,16]),M=w*b*3/1e6;
  return{t:N3+`Una foto de <b>${w} × ${b} píxeles</b> usa <b>3 bytes por píxel</b>. ¿Cuántos MB ocupa sin comprimir? Comprimida ocupa <b>${q} veces menos</b>. ¿Cuántos segundos tarda en subir a <b>${v} Mb/s</b>?`,
  f:[{l:'Sin comprimir',u:'MB',a:M},{l:'Subida',u:'s',a:M/q*8/v}],s:`${w} · ${b} · 3 = ${nf(M)} MB · ${nf(M/q,3)} · 8/${v} = ${nf(M/q*8/v,3)} s`}}],
calculos:[
 ()=>{const n=pick([5,10,20,50]),d=pick([30,42,60]),x=pick([15,25,80]);
  return{t:N1+`Una mesa de <b>${nf(d*n)} mm</b> mide <b>${d} mm</b> en el plano. La escala es 1 : n. ¿Cuánto vale n? ¿Cuántos mm mide en ese plano un armario de <b>${nf(x*n)} mm</b>?`,
  f:[{l:'n',u:'',a:n,ex:1},{l:'Armario',u:'mm',a:x}],s:`${nf(d*n)}/${d} = ${n} · ${nf(x*n)}/${n} = ${x} mm`}},
 ()=>{const m=pick([4,5,6]),d=pick([5,8,10]),w=m*120;
  return{t:N1+`Un guion tiene <b>${w} palabras</b> y se lee a <b>120 por minuto</b>. ¿Cuántos minutos dura? Con <b>${d} diapositivas</b>, ¿cuántos segundos toca a cada una?`,
  f:[{l:'Duración',u:'min',a:m,ex:1},{l:'Por diapositiva',u:'s',a:m*60/d}],s:`${w}/120 = ${m} min · ${m*60}/${d} = ${nf(m*60/d)} s`}},
 ()=>{const a=pick([60,80,100]),b=pick([40,50]),e=pick([4,5,10]),d=pick([10,20,30]),V=a*b*e/1000,H=PI*d*d/4*e/1000;
  return{t:N3+`Una placa de <b>${a} × ${b} × ${e} mm</b> tiene un agujero de <b>${d} mm</b> de diámetro que la atraviesa. ¿Qué volumen tiene sin el agujero, en cm³? ¿Y con él?`,
  f:[{l:'Sin agujero',u:'cm³',a:V},{l:'Con agujero',u:'cm³',a:V-H}],s:`${a} · ${b} · ${e} = ${nf(V)} cm³ · agujero: π · ${d/2}² · ${e} = ${nf(H,3)} cm³ · quedan ${nf(V-H,3)} cm³`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'mensajes',tolNote:'Se admite un 1 % de error. '};
};
