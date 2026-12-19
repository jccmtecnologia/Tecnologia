/* ===== Retos y test · configuración y generadores del laboratorio de diseño 3D y fabricación digital ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'modelar',n:'1 · Modelar',ic:'🧊'},{k:'vistas',n:'2 · Vistas',ic:'📐'},{k:'imprimir',n:'3 · Imprimir',ic:'🖨️'},{k:'cortar',n:'4 · Cortar',ic:'✂️'},{k:'encajar',n:'5 · Ajustes',ic:'🔩'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',modelar:'Simulación 1 · Modelar',vistas:'Simulación 2 · Vistas y cotas',imprimir:'Simulación 3 · Imprimir en 3D',cortar:'Simulación 4 · Cortar',encajar:'Simulación 5 · Ajustes y fallos',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,modelar:3,vistas:3,imprimir:3,cortar:3,encajar:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d}),PI=Math.PI;
const CH={
modelar:[
 ()=>{const a=pick([40,50,60]),b=pick([20,30]),c=pick([4,5,8]),d=pick([6,8,10]),n=pick([2,4]),v=a*b*c-n*PI*d*d/4*c;
  return{t:`Una placa de <b>${a} × ${b} × ${c} mm</b> tiene <b>${n} agujeros</b> pasantes de <b>${d} mm</b> de diámetro. ¿Qué volumen tiene, en cm³? ¿Cuánto pesa maciza en PLA (1,24 g/cm³)?`,
  f:[{l:'Volumen',u:'cm³',a:v/1000},{l:'Masa',u:'g',a:v/1000*1.24}],s:`${a*b*c} − ${n}·π·${nf(d/2)}²·${c} = ${nf(v)} mm³ · ·1,24 = ${nf(v/1000*1.24)} g`}},
 ()=>{const a=pick([50,60,80]),b=pick([40,50]),c=pick([20,30]),e=pick([2,3]),v=a*b*c-(a-2*e)*(b-2*e)*(c-e);
  return{t:`Una caja sin tapa mide por fuera <b>${a} × ${b} × ${c} mm</b> y tiene paredes y fondo de <b>${e} mm</b>. ¿Cuánto cabe dentro, en cm³? ¿Qué volumen de material tiene, en cm³?`,
  f:[{l:'Dentro',u:'cm³',a:(a-2*e)*(b-2*e)*(c-e)/1000},{l:'Material',u:'cm³',a:v/1000}],s:`${a-2*e}·${b-2*e}·${c-e} = ${nf((a-2*e)*(b-2*e)*(c-e),0)} mm³ · ${nf(a*b*c,0)} − eso = ${nf(v,0)} mm³`}},
 ()=>{const f=pick([1.5,2,3]),v=pick([4,6,10]),s=pick([20,30,45]);
  return{t:`Una pieza de <b>${v} cm³</b> y <b>${s} cm²</b> de superficie se amplía <b>${nf(f)} veces</b> en las tres direcciones. ¿Qué volumen tiene ahora? ¿Y qué superficie?`,
  f:[{l:'Volumen',u:'cm³',a:v*f**3},{l:'Superficie',u:'cm²',a:s*f*f}],s:`${v}·${nf(f)}³ = ${nf(v*f**3)} · ${s}·${nf(f)}² = ${nf(s*f*f)}`}}],
vistas:[
 ()=>{const r=pick([45,80,120,150]),[a,b]=pick([[1,2],[1,5],[2,1],[5,1]]),d=pick([12,20,30]);
  return{t:`Una pieza mide <b>${r} mm</b> y se dibuja a escala <b>${a}:${b}</b>. ¿Cuánto mide en el papel? Otra línea del mismo plano mide <b>${d} mm</b> en el papel: ¿cuánto mide en la pieza?`,
  f:[{l:'En el papel',u:'mm',a:r*a/b},{l:'En la pieza',u:'mm',a:d*b/a}],s:`${r}·${a}/${b} = ${nf(r*a/b)} · ${d}·${b}/${a} = ${nf(d*b/a)}`}},
 ()=>{const w=pick([60,80,100]),f=pick([30,40,50]),z=pick([20,25,35]);
  return{t:`Una pieza mide <b>${w} mm</b> de ancho, <b>${f} mm</b> de fondo y <b>${z} mm</b> de alto. ¿Qué superficie, en cm², ocupa el rectángulo de su planta? ¿Y el de su perfil izquierdo?`,
  f:[{l:'Planta',u:'cm²',a:w*f/100},{l:'Perfil',u:'cm²',a:f*z/100}],s:`ancho·fondo = ${w}·${f} = ${w*f} mm² · fondo·alto = ${f}·${z} = ${f*z} mm²`}},
 ()=>{const w=pick([80,100,120]),f=pick([40,60]),z=pick([30,50]),e=pick([[1,1],[1,2]]),k=e[0]/e[1],g=pick([20,30]);
  return{t:`Se dibujan alzado, planta y perfil de una pieza de <b>${w} × ${f} × ${z} mm</b> (ancho, fondo y alto) a escala <b>${e.join(':')}</b>, con <b>${g} mm</b> entre vistas. ¿Cuánto mide el conjunto de ancho? ¿Y de alto?`,
  f:[{l:'Ancho',u:'mm',a:(w+f)*k+g},{l:'Alto',u:'mm',a:(z+f)*k+g}],s:`(${w} + ${f})·${nf(k)} + ${g} = ${nf((w+f)*k+g)} · (${z} + ${f})·${nf(k)} + ${g} = ${nf((z+f)*k+g)}`}}],
imprimir:[
 ()=>{const z=pick([18,24,30,42]),c=pick([.1,.2,.3]),t=pick([12,20,25]),n=Math.round(z/c);
  return{t:`Una pieza de <b>${z} mm</b> de alto se imprime con capas de <b>${nf(c)} mm</b>. Cada capa tarda <b>${t} s</b>. ¿Cuántas capas tiene? ¿Cuántos minutos tarda?`,
  f:[{l:'Capas',u:'',a:n,ex:1},{l:'Tiempo',u:'min',a:n*t/60}],s:`${z}/${nf(c)} = ${n} · ${n}·${t}/60 = ${nf(n*t/60)} min`}},
 ()=>{const v=pick([12,20,32]),p=pick([30,45,60]),[m,d,e]=pick([['PLA',1.24,20],['PETG',1.27,22]]),g=v*p/100*d;
  return{t:`Una pieza de <b>${v} cm³</b> se imprime en <b>${m}</b> (<b>${nf(d)} g/cm³</b>, <b>${e} €/kg</b>) con el <b>${p} %</b> del material de una maciza. ¿Cuántos gramos gasta? ¿Cuánto cuesta el plástico?`,
  f:[{l:'Masa',u:'g',a:g},{l:'Coste',u:'€',a:g*e/1000}],s:`${v}·${nf(p/100)}·${nf(d)} = ${nf(g)} g · ·${e}/1000 = ${nf(g*e/1000)} €`}},
 ()=>{const v=pick([40,50,80]),c=pick([.2,.3]),V=pick([6,9,15]),q=.4*c*v;
  return{t:`Una boquilla de 0,4 mm deposita capas de <b>${nf(c)} mm</b> a <b>${v} mm/s</b>. ¿Cuántos mm³ de plástico suelta por segundo? ¿Cuántos minutos necesita para <b>${V} cm³</b>, sin contar paradas?`,
  f:[{l:'Caudal',u:'mm³/s',a:q},{l:'Tiempo',u:'min',a:V*1000/q/60}],s:`0,4·${nf(c)}·${v} = ${nf(q)} mm³/s · ${V*1000}/${nf(q)}/60 = ${nf(V*1000/q/60)} min`}}],
cortar:[
 ()=>{const k=pick([.1,.15,.2,.25]),p=pick([8,10,12]);
  return{t:`Se dibuja una pestaña de <b>${p} mm</b> y su hueco, también de ${p} mm. El ancho de corte es de <b>${nf(k)} mm</b>. ¿Cuánto mide la pestaña cortada? ¿Qué juego queda?`,
  f:[{l:'Pestaña',u:'mm',a:p-k,tol:.001},{l:'Juego',u:'mm',a:2*k,tol:.001}],s:`${p} − ${nf(k)} = ${nf(p-k)} · (${p} + ${nf(k)}) − ${nf(p-k)} = ${nf(2*k)} mm`}},
 ()=>{const w=pick([80,100,120]),d=pick([60,70]),z=pick([40,50]),e=pick([3,4,5]);
  return{t:`Una caja cerrada mide por fuera <b>${w} × ${d} × ${z} mm</b> y se corta en plancha de <b>${e} mm</b>. ¿Cuál es su ancho interior? ¿Cuántos cm³ caben dentro?`,
  f:[{l:'Ancho',u:'mm',a:w-2*e,ex:1},{l:'Interior',u:'cm³',a:(w-2*e)*(d-2*e)*(z-2*e)/1000}],s:`${w} − 2·${e} = ${w-2*e} · ${w-2*e}·${d-2*e}·${z-2*e}/1000 = ${nf((w-2*e)*(d-2*e)*(z-2*e)/1000)} cm³`}},
 ()=>{const l=pick([1200,1800,2600]),v=pick([10,15,20]),n=pick([4,6,10]);
  return{t:`Cortar una pieza supone recorrer <b>${nf(l,0)} mm</b> a <b>${v} mm/s</b>. ¿Cuántos segundos tarda? ¿Cuántos minutos hacen falta para <b>${n}</b> piezas iguales?`,
  f:[{l:'Una',u:'s',a:l/v},{l:'Todas',u:'min',a:l/v*n/60}],s:`${l}/${v} = ${nf(l/v)} s · ·${n}/60 = ${nf(l/v*n/60)} min`}}],
encajar:[
 ()=>{const d=pick([4,5,6,8]),j=pick([.1,.2,.3]),e=pick([.1,.2,.25]);
  return{t:`Un eje mide <b>${d} mm</b>. Se busca una holgura de <b>${nf(j)} mm</b> y los agujeros encogen <b>${nf(e)} mm</b>. ¿Qué diámetro debe tener el agujero ya impreso? ¿Y en el dibujo?`,
  f:[{l:'Impreso',u:'mm',a:d+j,tol:.001},{l:'Dibujo',u:'mm',a:d+j+e,tol:.001}],s:`${d} + ${nf(j)} = ${nf(d+j)} · + ${nf(e)} = ${nf(d+j+e)} mm`}},
 ()=>{const n=pick([5,10,20]),a=pick([40,60,90]),b=pick([1.5,2,3]);
  return{t:`Una pieza tarda <b>${a} min</b> en la impresora y <b>${nf(b)} min</b> en la cortadora láser. ¿Cuántas horas tardan <b>${n}</b> piezas impresas? ¿Cuántos minutos, cortadas?`,
  f:[{l:'Impresas',u:'h',a:n*a/60},{l:'Cortadas',u:'min',a:n*b}],s:`${n}·${a}/60 = ${nf(n*a/60)} h · ${n}·${nf(b)} = ${nf(n*b)} min`}},
 ()=>{const n=pick([8,10,12]),t=n*10,k=pick([.1,.15,.2,.25]),m=t-n*k;
  return{t:`Para medir el ancho de corte se cortan <b>${n} tiras</b> de 10 mm. Juntas miden <b>${nf(m)} mm</b> en lugar de ${t}. ¿Cuánto material se ha perdido en total? ¿Cuál es el ancho de corte?`,
  f:[{l:'Perdido',u:'mm',a:t-m,tol:.001},{l:'Ancho de corte',u:'mm',a:k,tol:.001}],s:`${t} − ${nf(m)} = ${nf(t-m)} mm · /${n} = ${nf(k)} mm`}}],
calculos:[
 ()=>{const g=pick([15,28,40]),d=1.24,m=g/d/(PI*.0875**2)/100;
  return{t:`Una pieza gasta <b>${g} g</b> de PLA (<b>1,24 g/cm³</b>) con hilo de 1,75 mm de diámetro. ¿Qué volumen de plástico es? ¿Cuántos metros de hilo?`,
  f:[{l:'Volumen',u:'cm³',a:g/d},{l:'Hilo',u:'m',a:m}],s:`${g}/1,24 = ${nf(g/d)} cm³ · /(π·0,0875²)/100 = ${nf(m)} m`}},
 ()=>{const b=pick([250,500,1000]),g=pick([12,18,35]),q=pick([20,24]);
  return{t:`Una bobina de <b>${b} g</b> cuesta a <b>${q} €/kg</b>. Cada pieza gasta <b>${g} g</b>. ¿Cuántas piezas completas salen? ¿Cuánto plástico, en euros, lleva cada una?`,
  f:[{l:'Piezas',u:'',a:Math.floor(b/g),ex:1},{l:'Cada una',u:'€',a:g*q/1000}],s:`${b}/${g} = ${nf(b/g)} → ${Math.floor(b/g)} · ${g}·${q}/1000 = ${nf(g*q/1000)} €`}},
 ()=>{const D=pick([40,50,60]),d=pick([6,8,10]),z=pick([8,10,12]),v=PI*(D*D-d*d)/4*z;
  return{t:`Una rueda maciza tiene <b>${D} mm</b> de diámetro, <b>${z} mm</b> de grosor y un agujero central de <b>${d} mm</b>. ¿Qué volumen tiene, en cm³? ¿Y si se imprime con el <b>40 %</b> de material, cuántos gramos de PLA (1,24 g/cm³) gasta?`,
  f:[{l:'Volumen',u:'cm³',a:v/1000},{l:'Masa',u:'g',a:v/1000*.4*1.24}],s:`π·(${D/2}² − ${d/2}²)·${z} = ${nf(v)} mm³ · ·0,4·1,24 = ${nf(v/1000*.4*1.24)} g`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'modelar',tolNote:'Se admite un 1 % de error en los resultados con decimales. '};
};
