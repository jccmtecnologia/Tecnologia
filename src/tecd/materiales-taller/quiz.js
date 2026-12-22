/* ===== Retos y test · configuración y generadores del laboratorio de materiales y taller ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'familias',n:'1 · Familias',ic:'🔎'},{k:'elegir',n:'2 · Elegir',ic:'🧩'},{k:'impacto',n:'3 · Residuos',ic:'♻️'},{k:'medir',n:'4 · Medir',ic:'📏'},{k:'taller',n:'5 · Taller',ic:'🛠️'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',familias:'Simulación 1 · Familias y ensayos',elegir:'Simulación 2 · Elegir el material',impacto:'Simulación 3 · Residuos y huella',medir:'Simulación 4 · Medir y despiezar',taller:'Simulación 5 · Taller seguro',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,familias:3,elegir:3,impacto:3,medir:3,taller:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const N1='<span class="niv n1">1.º</span> ',N3='<span class="niv n3">3.º</span> ',M=MTT.MAT,PI=Math.PI;
const CH={
familias:[
 ()=>{const [a,b,c]=pick([[12,5,8],[10,6,4],[15,3,7],[9,8,3]]),n=pick([2,4,5]);
  return{t:N1+`Un mueble tiene <b>${a} piezas de madera</b>, <b>${b} de metal</b> y <b>${c} de plástico</b>. ¿Cuántas piezas tiene en total? ¿Cuántas piezas de metal hacen falta para <b>${n} muebles</b>?`,
  f:[{l:'Total',u:'piezas',a:a+b+c,ex:1},{l:'De metal',u:'piezas',a:b*n,ex:1}],s:`${a} + ${b} + ${c} = ${a+b+c} · ${b} · ${n} = ${b*n}`}},
 ()=>{const k=pick(['pino','pmma','aluminio','acero','cobre','vidrio']),V=pick([20,25,40,50,80]),d=M[k][2];
  return{t:N3+`Una muestra ocupa <b>${V} cm³</b> y tiene una masa de <b>${nf(d*V)} g</b>. ¿Cuál es su densidad? ¿Qué masa tendrían <b>10 cm³</b> del mismo material?`,
  f:[{l:'Densidad',u:'g/cm³',a:d},{l:'Masa',u:'g',a:10*d}],s:`${nf(d*V)}/${V} = ${nf(d)} g/cm³ (${M[k][0]}) · 10 · ${nf(d)} = ${nf(10*d)} g`}},
 ()=>{const v0=pick([50,60,80,100]),dv=pick([12,15,20,30]),d=pick([2.7,7.85,8.96]);
  return{t:N3+`Al meter una pieza metálica en una probeta, el agua sube de <b>${v0} mL</b> a <b>${v0+dv} mL</b>. La densidad del metal es <b>${nf(d)} g/cm³</b>. ¿Qué volumen tiene la pieza? ¿Y qué masa?`,
  f:[{l:'Volumen',u:'cm³',a:dv,ex:1},{l:'Masa',u:'g',a:d*dv}],s:`${v0+dv} − ${v0} = ${dv} cm³ · ${nf(d)} · ${dv} = ${nf(d*dv)} g`}}],
elegir:[
 ()=>{const p=pick([4,6,9,12]),n=pick([3,4,5]),s=pick([1.5,2,2.5]);
  return{t:N1+`Un tablero cuesta <b>${p} €</b> y salen <b>${n} maquetas</b>. Cada maqueta lleva además <b>${nf(s)} €</b> en tornillos y cola. ¿Cuánto cuesta la madera de una maqueta? ¿Y la maqueta completa?`,
  f:[{l:'Madera',u:'€',a:p/n},{l:'Completa',u:'€',a:p/n+s}],s:`${p}/${n} = ${nf(p/n)} € · más ${nf(s)} = ${nf(p/n+s)} €`}},
 ()=>{const w=pick([[5,3,2],[4,4,2],[2,3,5],[6,3,1]]),a=pick([[9,6,4],[7,8,5],[10,3,6]]),b=pick([[5,9,8],[6,5,10],[4,10,7]]),N=x=>(w[0]*x[0]+w[1]*x[1]+w[2]*x[2])/10;
  return{t:N3+`Los pesos de ligereza, precio y huella son <b>${w.join(', ')}</b>. El material A saca <b>${a.join(', ')}</b> y el B, <b>${b.join(', ')}</b>, en ese orden. ¿Qué nota final tiene cada uno?`,
  f:[{l:'A',u:'',a:N(a)},{l:'B',u:'',a:N(b)}],s:`A: (${w.map((x,i)=>x+' · '+a[i]).join(' + ')})/10 = ${nf(N(a))} · B: (${w.map((x,i)=>x+' · '+b[i]).join(' + ')})/10 = ${nf(N(b))}`}},
 ()=>{const [k,q]=pick([['contra','aluminio'],['pp','acero'],['pmma','vidrio'],['dm','aluminio']]),m=pick([200,300,450]);
  return{t:N3+`Un panel de <b>${M[k][0]}</b> (${nf(M[k][2])} g/cm³) tiene una masa de <b>${m} g</b>. ¿Qué volumen ocupa? ¿Qué masa tendría el mismo panel de <b>${M[q][0]}</b> (${nf(M[q][2])} g/cm³)?`,
  f:[{l:'Volumen',u:'cm³',a:m/M[k][2]},{l:'Masa',u:'g',a:m/M[k][2]*M[q][2]}],s:`${m}/${nf(M[k][2])} = ${nf(m/M[k][2])} cm³ · por ${nf(M[q][2])} = ${nf(m/M[k][2]*M[q][2])} g`}}],
impacto:[
 ()=>{const n=pick([20,24,25,30]),g=pick([40,50,80]),r=pick([10,20,25,50]);
  return{t:N1+`Cada uno de los <b>${n} alumnos</b> tira <b>${g} g</b> de recortes en un proyecto. ¿Cuántos gramos son en total? Si reutilizan el <b>${r} %</b>, ¿cuántos gramos se tiran entonces?`,
  f:[{l:'Total',u:'g',a:n*g,ex:1},{l:'Se tiran',u:'g',a:n*g*(1-r/100)}],s:`${n} · ${g} = ${n*g} g · quitando el ${r} %: ${nf(n*g*(1-r/100))} g`}},
 ()=>{const k=pick(['pp','pmma','aluminio','acero']),m=pick([100,250,400,600]),u=pick([2,4,5]),T=m/1000*M[k][4]*1000;
  return{t:N3+`Una pieza lleva <b>${m} g</b> de ${M[k][0]} nuevo, que emite <b>${nf(M[k][4])} kg de CO₂e por kilo</b>. ¿Cuántos gramos de CO₂e son? ¿Cuántos por uso si se usa <b>${u} veces</b>?`,
  f:[{l:'Total',u:'g',a:T},{l:'Por uso',u:'g',a:T/u}],s:`${nf(m/1000,3)} kg · ${nf(M[k][4])} = ${nf(T)} g · entre ${u} = ${nf(T/u)} g`}},
 ()=>{const k=pick(['pp','pmma','aluminio','acero']),r=pick([20,25,50,80]),m=pick([2,3,5]),f=M[k][4]*(1-r/100)+M[k][5]*r/100;
  return{t:N3+`El ${M[k][0]} nuevo emite <b>${nf(M[k][4])} kg de CO₂e por kilo</b> y el reciclado, <b>${nf(M[k][5])}</b>. Se usa un <b>${r} %</b> de reciclado. ¿Cuánto emite cada kilo de la mezcla? ¿Y <b>${m} kg</b>?`,
  f:[{l:'Por kilo',u:'kg',a:f},{l:'En total',u:'kg',a:f*m}],s:`${nf(M[k][4])} · ${nf(1-r/100)} + ${nf(M[k][5])} · ${nf(r/100)} = ${nf(f,3)} · por ${m} = ${nf(f*m,3)} kg`}}],
medir:[
 ()=>{const W=pick([500,600,800]),H=pick([300,400]),a=pick([95,110,145,170]),b=pick([60,72,85]),s=pick([2,3]),x=Math.floor((W+s)/(a+s)),y=Math.floor((H+s)/(b+s));
  return{t:N1+`En un tablero de <b>${W} × ${H} mm</b> se cortan piezas de <b>${a} × ${b} mm</b>, con el lado de ${a} a lo largo del de ${W}. Cada corte se come <b>${s} mm</b>. ¿Cuántas caben en una fila? ¿Cuántas en todo el tablero?`,
  f:[{l:'En una fila',u:'',a:x,ex:1},{l:'En total',u:'',a:x*y,ex:1}],s:`(${W} + ${s})/(${a} + ${s}) → ${x} · (${H} + ${s})/(${b} + ${s}) → ${y} filas · ${x} · ${y} = ${x*y}`}},
 ()=>{const [W,H]=pick([[500,400],[600,300],[1000,500]]),n=pick([6,8,10]),a=pick([150,180]),b=pick([80,100]),q=100*n*a*b/(W*H);
  return{t:N1+`De un tablero de <b>${W} × ${H} mm</b> se sacan <b>${n} piezas</b> de <b>${a} × ${b} mm</b>. ¿Qué superficie ocupan las piezas, en cm²? ¿Qué tanto por ciento del tablero se aprovecha?`,
  f:[{l:'Superficie',u:'cm²',a:n*a*b/100},{l:'Aprovechado',u:'%',a:q}],s:`${n} · ${a/10} · ${b/10} = ${nf(n*a*b/100)} cm² · tablero: ${nf(W*H/100)} cm² → ${nf(q)} %`}},
 ()=>{const m=pick([4,7,12,18,25]),d=pick([1,2,3,4,6,7,8,9]),g=pick([.2,.3,.5]);
  return{t:N3+`En un calibre, el 0 del nonio está entre <b>${m}</b> y <b>${m+1} mm</b> y coincide su raya <b>${d}</b>. ¿Cuánto mide el eje? ¿Qué diámetro debe tener el agujero para que quede una holgura de <b>${nf(g)} mm</b>?`,
  f:[{l:'Eje',u:'mm',a:m+d/10,ex:1},{l:'Agujero',u:'mm',a:m+d/10+g,ex:1}],s:`${m} + ${nf(d/10)} = ${nf(m+d/10)} mm · más ${nf(g)} = ${nf(m+d/10+g)} mm`}}],
taller:[
 ()=>{const n=pick([4,6,8]),c=pick([3,5,6]),l=pick([2,4]),p=pick([10,15,20]);
  return{t:N1+`Una caja lleva <b>${n} piezas</b>. Cortar cada una cuesta <b>${c} min</b> y lijarla, <b>${l} min</b>. Pegarlas todas lleva <b>${p} min</b>. ¿Cuántos minutos son en total? ¿Cuántas clases de <b>50 min</b> hacen falta, redondeando hacia arriba?`,
  f:[{l:'Total',u:'min',a:n*(c+l)+p,ex:1},{l:'Clases',u:'',a:Math.ceil((n*(c+l)+p)/50),ex:1}],s:`${n} · (${c} + ${l}) + ${p} = ${n*(c+l)+p} min · entre 50 y hacia arriba: ${Math.ceil((n*(c+l)+p)/50)}`}},
 ()=>{const [v,q]=pick([[25,'acero'],[60,'aluminio'],[20,'metacrilato']]),d=pick([5,6,8,10]),n=1000*v/(PI*d);
  return{t:N3+`Se taladra <b>${q}</b> con una velocidad de corte de <b>${v} m/min</b> y una broca de <b>${d} mm</b>. ¿A cuántas rpm debe girar? ¿Y con una broca del doble de diámetro?`,
  f:[{l:'Velocidad',u:'rpm',a:n},{l:'Con el doble',u:'rpm',a:n/2}],s:`1000 · ${v}/(π · ${d}) = ${nf(n,0)} rpm · la mitad: ${nf(n/2,0)} rpm`}},
 ()=>{const a=pick([80,100,150]),b=pick([40,60,90]),v=pick([5,7.5,10]),n=pick([4,6,10]);
  return{t:N3+`Un láser corta placas de <b>${a} × ${b} mm</b> a <b>${nf(v)} mm/s</b>. ¿Cuánto mide el contorno de una placa? ¿Cuántos segundos tarda en cortar <b>${n}</b>?`,
  f:[{l:'Contorno',u:'mm',a:2*(a+b),ex:1},{l:'Tiempo',u:'s',a:2*(a+b)*n/v}],s:`2 · (${a} + ${b}) = ${2*(a+b)} mm · ${n} · ${2*(a+b)}/${nf(v)} = ${nf(2*(a+b)*n/v)} s`}}],
calculos:[
 ()=>{const l=pick([40,60,80]),a=pick([30,40,50]),e=pick([3,4,5,10]),V=l*a*e/10;
  return{t:N1+`Un tablero mide <b>${l} cm × ${a} cm</b> y tiene <b>${e} mm</b> de grosor. ¿Qué superficie tiene una cara? ¿Qué volumen tiene?`,
  f:[{l:'Superficie',u:'cm²',a:l*a,ex:1},{l:'Volumen',u:'cm³',a:V}],s:`${l} · ${a} = ${l*a} cm² · ${e} mm = ${nf(e/10)} cm → ${nf(V)} cm³`}},
 ()=>{const V=pick([5,8,12,20]),q=pick([5,8,10]);
  return{t:N3+`Una pieza impresa lleva <b>${V} cm³</b> de PLA (1,24 g/cm³). La impresora deposita <b>${q} mm³/s</b>. ¿Qué masa tiene? ¿Cuántos minutos tarda?`,
  f:[{l:'Masa',u:'g',a:V*1.24},{l:'Tiempo',u:'min',a:V*1000/q/60}],s:`${V} · 1,24 = ${nf(V*1.24)} g · ${V*1000}/${q} = ${nf(V*1000/q)} s = ${nf(V*1000/q/60)} min`}},
 ()=>{const V=pick([500,800,1200]),d=pick([.6,.9,1.18]),p=pick([3,4,8]);
  return{t:N3+`Un panel ocupa <b>${V} cm³</b>, tiene una densidad de <b>${nf(d)} g/cm³</b> y su material cuesta <b>${p} € el kilo</b>. ¿Qué masa tiene, en gramos? ¿Cuánto cuesta?`,
  f:[{l:'Masa',u:'g',a:V*d},{l:'Precio',u:'€',a:V*d/1000*p}],s:`${V} · ${nf(d)} = ${nf(V*d)} g · ${nf(V*d/1000,3)} · ${p} = ${nf(V*d/1000*p)} €`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'familias',tolNote:'Se admite un 1 % de error. '};
};
