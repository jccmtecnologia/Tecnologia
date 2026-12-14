/* ===== Retos y test · configuración y generadores del laboratorio de sistemas informáticos emergentes ===== */
LAB.quiz=function(h){
const {pick}=h,nf=KIT.nf,ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'ia',n:'1 · Inteligencia artificial',ic:'🧠'},{k:'ciber',n:'2 · Ciberseguridad',ic:'🔐'},{k:'bigdata',n:'3 · Big data e IoT',ic:'📊'},
 {k:'bdd',n:'4 · Bases de datos',ic:'🗄️'},{k:'calculos',n:'Calculadora',ic:'🧮'},{k:'evau',n:'Simulacro PAU',ic:'🎓'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',ia:'Simulación 1 · Inteligencia artificial',ciber:'Simulación 2 · Ciberseguridad',bigdata:'Simulación 3 · Big data e IoT',bdd:'Simulación 4 · Bases de datos',calculos:'Calculadora',evau:'Simulacro PAU · Cuestiones del bloque E',general:'Prueba general'};
const GENERAL_PLAN={teoria:2,ia:3,ciber:3,bigdata:2,bdd:3,calculos:2};
const sup=n=>{if(n<1e6)return nf(n,0);const e=Math.floor(Math.log10(n));return nf(n/10**e,3)+'·10<sup>'+e+'</sup>'};
/* cada reto: {t:enunciado html, f:[{l:etiqueta,u:unidad,a:respuesta}], s:solución html} */
const CH={
ia:[
 ()=>{const n=pick([20,25,40,50]),tp=ri(Math.round(n*.3),Math.round(n*.45)),tn=ri(Math.round(n*.3),n-tp-2),fp=ri(0,n-tp-tn),fn=n-tp-tn-fp,ac=(tp+tn)/n*100;
  return{t:`Un modelo que separa naranjas de limones se prueba con <b>${n}</b> frutas que no ha visto. Acierta <b>${tp}</b> naranjas y <b>${tn}</b> limones; dice «naranja» a <b>${fp}</b> limones y «limón» a <b>${fn}</b> naranjas. Calcula la exactitud y el número de fallos.`,
  f:[{l:'Exactitud',u:'%',a:ac},{l:'Fallos',u:'',a:fp+fn,ex:1}],s:`Aciertos = ${tp} + ${tn} = ${tp+tn} (la diagonal de la matriz de confusión) · exactitud = ${tp+tn}/${n} = ${nf(ac,2)} % · fallos = ${fp} + ${fn} = ${fp+fn}`}},
 ()=>{const n=pick([200,400,500,800,1000]),pt=pick([70,75,80]),tr=n*pt/100,te=n-tr,ok=ri(Math.round(te*.7),te-1);
  return{t:`Se dispone de <b>${n}</b> fotos etiquetadas. Se usa el <b>${pt} %</b> para entrenar y el resto para probar. En la prueba, el modelo acierta <b>${ok}</b>. ¿Cuántas fotos hay de cada tipo y qué exactitud tiene?`,
  f:[{l:'Fotos de entrenamiento',u:'',a:tr,ex:1},{l:'Fotos de prueba',u:'',a:te,ex:1},{l:'Exactitud',u:'%',a:ok/te*100}],s:`Entrenamiento = ${pt} % de ${n} = ${tr} · prueba = ${n} − ${tr} = ${te} · exactitud = ${ok}/${te} = ${nf(ok/te*100,2)} %`}},
 ()=>{const w1=pick([.5,.8,1,1.2,-.4]),w2=pick([.6,1,1.5,-.5]),b=pick([-1,-2,-.5,-1.5]),x1=pick([0,1,2,3]),x2=pick([0,1,2]),s=w1*x1+w2*x2+b;
  return{t:`Una neurona artificial tiene pesos w₁ = <b>${nf(w1,2)}</b> y w₂ = <b>${nf(w2,2)}</b> y sesgo b = <b>${nf(b,2)}</b>. Da 1 si la suma ponderada es mayor o igual que 0, y 0 si no. Calcula la suma y la salida para x₁ = <b>${x1}</b> y x₂ = <b>${x2}</b>.`,
  f:[{l:'Suma ponderada',u:'',a:s,tol:.006},{l:'Salida (1 o 0)',u:'',a:s>=0?1:0,ex:1}],s:`s = w₁·x₁ + w₂·x₂ + b = ${nf(w1,2)}·${x1} + ${nf(w2,2)}·${x2} + (${nf(b,2)}) = ${nf(s,3)} ⇒ salida ${s>=0?1:0}`}}],
ciber:[
 ()=>{const [N,tx]=pick([[10,'solo cifras'],[26,'solo minúsculas'],[36,'minúsculas y cifras'],[62,'letras y cifras']]),L=pick(N===10?[4,6,8]:[5,6,7,8]),c=N**L,b=L*Math.log2(N);
  return{t:`Una contraseña tiene <b>${L}</b> caracteres (${tx}, N = ${N}). Calcula el número de combinaciones y su entropía.`,
  f:[{l:'Combinaciones',u:'',a:c},{l:'Entropía',u:'bits',a:b}],s:`N<sup>L</sup> = ${N}<sup>${L}</sup> = ${sup(c)} · entropía = L·log₂ N = ${L}·${nf(Math.log2(N),4)} = ${nf(b,3)} bits`}},
 ()=>{const N=pick([26,36,62]),L=pick([6,7,8]),v=pick([1e6,1e8,1e9,1e10]),t=N**L/v;const u=t>7200?[3600,'h']:[60,'min'];
  return{t:`Un atacante prueba <b>${sup(v)}</b> contraseñas por segundo. ¿Cuánto tarda, como máximo, en probar todas las de <b>${L}</b> caracteres con N = <b>${N}</b>? ¿Y de media?`,
  f:[{l:'Tiempo máximo',u:u[1],a:t/u[0]},{l:'Tiempo medio',u:u[1],a:t/2/u[0]}],s:`${N}<sup>${L}</sup> = ${sup(N**L)} combinaciones · t = ${sup(N**L)}/${sup(v)} = ${nf(t,1)} s = ${nf(t/u[0],3)} ${u[1]} · de media, la mitad: ${nf(t/2/u[0],3)} ${u[1]}`}},
 ()=>{const [p,q]=pick([[3,11],[5,7],[5,11],[7,11],[3,17],[5,13],[7,13],[11,13]]),phi=(p-1)*(q-1),e=[3,5,7,11,13].find(x=>EM.gcd(x,phi)===1),r=EM.rsa(p,q,e),m=ri(2,Math.min(r.n-1,20));
  return{t:`Bea elige para RSA los primos p = <b>${p}</b> y q = <b>${q}</b> y el exponente e = <b>${e}</b>. Calcula n, φ(n), la clave privada d y el cifrado de m = <b>${m}</b>.`,
  f:[{l:'n',u:'',a:r.n,ex:1},{l:'φ(n)',u:'',a:phi,ex:1},{l:'d',u:'',a:r.d,ex:1},{l:'c = mᵉ mod n',u:'',a:r.enc(m),ex:1}],s:`n = ${p}·${q} = ${r.n} · φ = ${p-1}·${q-1} = ${phi} · d: ${e}·d ≡ 1 (mod ${phi}) ⇒ d = ${r.d} (${e}·${r.d} = ${e*r.d}) · c = ${m}<sup>${e}</sup> mod ${r.n} = ${r.enc(m)}`}}],
bigdata:[
 ()=>{const n=pick([500,1000,2000,5000,10000]),f=pick([1,4,12,60]),b=pick([32,64,100,128]),d=pick([30,365]),B=n*f*24*d*b;
  return{t:`Una red de <b>${nf(n,0)}</b> sensores envía <b>${f}</b> lectura${f>1?'s':''} por hora cada uno, de <b>${b} B</b>. ¿Cuántas lecturas y cuántos gigabytes (SI) se acumulan en <b>${d}</b> días?`,
  f:[{l:'Lecturas',u:'',a:n*f*24*d},{l:'Volumen',u:'GB',a:B/1e9}],s:`Lecturas = ${nf(n,0)}·${f}·24·${d} = ${nf(n*f*24*d,0)} · volumen = lecturas·${b} B = ${nf(B,0)} B = ${nf(B/1e9,4)} GB`}},
 ()=>{const v=[...Array(6)].map(()=>pick([1.2,1.5,1.8,2.1,2.4,2.7,3,3.6,4.2])),h=[18,19,20,21,22,23],m=v.reduce((a,b)=>a+b,0)/6,mx=Math.max(...v),hm=h[v.indexOf(mx)];
  return{t:`Un contador inteligente registra estos consumos (kWh) de 18 h a 23 h: <b>${v.map(x=>nf(x,1)).join(' · ')}</b>. Calcula el consumo total, la media horaria y la hora de máximo consumo.`,
  f:[{l:'Consumo total',u:'kWh',a:v.reduce((a,b)=>a+b,0)},{l:'Media',u:'kWh',a:m},{l:'Hora del máximo',u:'h',a:hm,ex:1}],s:`Total = ${v.map(x=>nf(x,1)).join(' + ')} = ${nf(v.reduce((a,b)=>a+b,0),2)} kWh · media = total/6 = ${nf(m,3)} kWh · máximo ${nf(mx,1)} kWh a las ${hm} h`}},
 ()=>{const G=pick([1.5,2,4.7,8,25]),s=pick([10,50,100,300,600]),t=G*8e9/(s*1e6);
  return{t:`Un conjunto de datos de <b>${nf(G,1)} GB</b> se descarga con una conexión de <b>${s} Mb/s</b>. ¿Cuántos megabits son y cuánto tarda?`,
  f:[{l:'Tamaño',u:'Mb',a:G*8000},{l:'Tiempo',u:'s',a:t}],s:`${nf(G,1)} GB = ${nf(G*1000,0)} MB = ${nf(G*8000,0)} Mb (1 B = 8 bits) · t = ${nf(G*8000,0)}/${s} = ${nf(t,2)} s`}}],
bdd:[
 ()=>{const N=pick([3,5,7]),W=ri(Math.ceil(N/2),N),R=ri(N-W+1,N);
  return{t:`Una base de datos guarda cada dato en <b>N = ${N}</b> réplicas, con quórum de escritura <b>W = ${W}</b> y de lectura <b>R = ${R}</b>. ¿Cuántas réplicas caídas tolera al escribir y al leer? ¿Cuántas réplicas, como mínimo, comparten una lectura y la última escritura?`,
  f:[{l:'Caídas toleradas al escribir',u:'',a:N-W,ex:1},{l:'Caídas toleradas al leer',u:'',a:N-R,ex:1},{l:'Réplicas comunes (mínimo)',u:'',a:W+R-N,ex:1}],s:`Escribir: N − W = ${N-W} · leer: N − R = ${N-R} · W + R − N = ${W}+${R}−${N} = ${W+R-N} réplica${W+R-N>1?'s':''} en común como mínimo (W + R &gt; N ⇒ consistencia)`}},
 ()=>{const p=pick([80,90,95,98]),k=pick([2,3]),q=1-p/100;
  return{t:`Cada servidor de una base de datos está disponible el <b>${p} %</b> del tiempo, y los fallos son independientes. Si un dato se replica en <b>${k}</b> servidores, ¿con qué frecuencia fallan todos a la vez («una vez de cada…»)? ¿Qué porcentaje del tiempo está disponible el dato?`,
  f:[{l:'Fallan todos: una vez de cada',u:'',a:1/q**k},{l:'Disponible',u:'%',a:(1-q**k)*100}],s:`P(fallan los ${k}) = (1 − ${nf(p/100,2)})<sup>${k}</sup> = ${nf(q,2)}<sup>${k}</sup> = ${nf(q**k,6)} ⇒ una vez de cada ${nf(1/q**k,0)} · disponible = 1 − ${nf(q**k,6)} = ${nf((1-q**k)*100,4)} %`}},
 ()=>{const n=pick([1200,2400,3000,6000]),pc=[pick([20,25,30]),pick([15,20]),pick([10,15])],rest=100-pc.reduce((a,b)=>a+b,0),bytes=pick([200,250,400,500]),vb=pick([40,50,60])/100;
  return{t:`Una tabla de <b>${nf(n,0)}</b> clientes (${bytes} B por fila) se fragmenta horizontalmente en cuatro sedes con el ${pc.join(' %, el ')} % y el ${rest} % de las filas. ¿Cuántas filas guarda la última sede y cuántos kB ocupan? Si además se fragmenta verticalmente y el ${nf(vb*100,0)} % de cada fila va a otra sede, ¿cuántos kB se mueven a esa otra sede desde la última?`,
  f:[{l:'Filas de la última sede',u:'',a:n*rest/100,ex:1},{l:'Ocupan',u:'kB',a:n*rest/100*bytes/1000},{l:'Se mueven',u:'kB',a:n*rest/100*bytes*vb/1000}],s:`Última sede: ${rest} % de ${nf(n,0)} = ${nf(n*rest/100,0)} filas · ${nf(n*rest/100,0)}·${bytes} B = ${nf(n*rest/100*bytes/1000,2)} kB · vertical: ${nf(vb*100,0)} % ⇒ ${nf(n*rest/100*bytes*vb/1000,2)} kB`}}],
calculos:[
 ()=>{const G=pick([1,2,4,8,16,64]),B=G*1e9;
  return{t:`Un pendrive anuncia <b>${G} GB</b> (potencias de 1000), pero el ordenador muestra la capacidad en GiB (potencias de 1024). ¿Cuántos bytes tiene y cuántos GiB muestra el ordenador?`,
  f:[{l:'Bytes',u:'B',a:B},{l:'Capacidad',u:'GiB',a:B/2**30}],s:`${G} GB = ${nf(B,0)} B · ${nf(B,0)}/1 073 741 824 = ${nf(B/2**30,3)} GiB`}},
 ()=>{const N=pick([26,36,62,94]),b=pick([40,50,60,64,80]),L=Math.ceil(b/Math.log2(N));
  return{t:`Se quiere que una contraseña tenga al menos <b>${b} bits</b> de entropía usando N = <b>${N}</b> caracteres posibles. ¿Cuántos bits aporta cada carácter? ¿Qué longitud mínima hace falta?`,
  f:[{l:'Bits por carácter',u:'bits',a:Math.log2(N)},{l:'Longitud mínima',u:'',a:L,ex:1}],s:`Cada carácter aporta log₂ ${N} = ${nf(Math.log2(N),4)} bits · L ≥ ${b}/${nf(Math.log2(N),4)} = ${nf(b/Math.log2(N),3)} ⇒ L = ${L}`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'ia',
 evauIntro:'<p>En la PAU de Castilla-La Mancha, el bloque E entra junto a los bloques A y G con un peso de <b>5 sobre 100</b>, y solo con preguntas de teoría. Aquí tienes cuestiones con el formato del examen sobre aprendizaje automático, ciberseguridad, big data e IoT, y bases de datos distribuidas, con algún cálculo sencillo para afianzar las ideas.</p>',
 evauTag:'4 variantes',evauHint:'Responde como en el examen: define, clasifica y pon ejemplos. ',tolNote:'Se admite un 1 % de error. '};
};
