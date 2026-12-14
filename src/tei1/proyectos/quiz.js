/* ===== Retos y test · configuración y generadores del laboratorio de proyectos ===== */
LAB.quiz=function(h){
const {pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'planificacion',n:'1 · Planificación',ic:'🗓️'},{k:'ideacion',n:'2 · Ideación y viabilidad',ic:'💡'},{k:'producto',n:'3 · Producto y mercado',ic:'📈'},{k:'normalizacion',n:'4 · Normalización',ic:'📐'},{k:'digital',n:'5 · CAD y digital',ic:'🖥️'},{k:'calculos',n:'Calculadora',ic:'🔢'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',planificacion:'Simulación 1 · Planificación del proyecto',ideacion:'Simulación 2 · Ideación y viabilidad',producto:'Simulación 3 · Producto y mercado',normalizacion:'Simulación 4 · Metrología y normalización',digital:'Simulación 5 · Expresión gráfica y herramientas digitales',calculos:'Calculadora',general:'Prueba general'};
const GENERAL_PLAN={teoria:3,planificacion:3,ideacion:3,producto:3,normalizacion:3,digital:3,calculos:3};
const nf=(x,d=2)=>Number(Math.round(x*10**d)/10**d).toLocaleString('es-ES',{maximumFractionDigits:d});
const CH={
planificacion:[
 ()=>{const a=pick([2,3,4]),b=pick([3,4,5,6]),c=pick([1,2,3]),d=pick([2,3,4]),dur=a+Math.max(b,c)+d;
  return{t:`Un proyecto tiene cuatro tareas: A (<b>${a} días</b>), B (<b>${b} días</b>, tras A), C (<b>${c} días</b>, tras A) y D (<b>${d} días</b>, tras B y C). Calcula la duración del proyecto y la holgura de C (días).`,
  f:[{l:'Duración',u:'días',a:dur},{l:'Holgura de C',u:'días',a:Math.max(0,b-c),tol:.01}],s:`A: 0–${a} · B: ${a}–${a+b} · C: ${a}–${a+c} · D empieza el día ${a+Math.max(b,c)} → ${dur} días · holgura de C = ${a+Math.max(b,c)} − ${a+c} = ${Math.max(0,b-c)} días`}},
 ()=>{const d=PRY.TAREAS.map(t=>t.d+pick([-1,0,1,2])),hd=pick([1,2,3]),eur=pick([10,12,15,20]),r=PRY.gantt({d,hd,eur,ret:0,tr:'A'});
  return{t:`En el proyecto de la Simulación 1 las duraciones son ${PRY.TAREAS.map((t,i)=>`${t.id} = <b>${d[i]}</b>`).join(', ')} días (personas: A 2, B 3, C 2, D 1, E 1, F 3, G 3, H 3). Cada persona trabaja <b>${hd} h</b> al día y la hora se valora en <b>${eur} €</b>. Calcula las horas de trabajo y su coste.`,
  f:[{l:'Horas',u:'h',a:r.horas},{l:'Coste',u:'€',a:r.coste}],s:`horas = Σ d·personas·${hd} = ${nf(r.horas,0)} h · coste = ${nf(r.horas,0)}·${eur} = ${nf(r.coste,0)} €`}},
 ()=>{const v=[pick([15,18,20,22]),pick([16,20,24]),pick([18,21,25])],P=pick([120,150,180,240]),hecho=pick([0,20,30,40]),r=PRY.agil({P,v,w:2,hecho});
  return{t:`Un equipo terminó <b>${v.join(', ')}</b> puntos en sus tres últimos sprints de 2 semanas. La pila tiene <b>${P} puntos</b> y ya hay <b>${hecho}</b> terminados. Calcula la velocidad y las semanas que faltan.`,
  f:[{l:'Velocidad',u:'puntos/sprint',a:r.vm},{l:'Semanas',u:'semanas',a:r.sem,tol:.01}],s:`velocidad = (${v.join(' + ')})/3 = ${nf(r.vm,3)} · ${r.pend}/${nf(r.vm,3)} = ${nf(r.pend/r.vm,3)} → ${r.n} sprints = ${r.sem} semanas`}}],
ideacion:[
 ()=>{const w=[pick([4,6,8,10]),pick([2,4,6]),pick([3,5,7])],s=[pick([2,3,4,5]),pick([1,2,3,4,5]),pick([2,3,4,5])],W=w[0]+w[1]+w[2],n=(w[0]*s[0]+w[1]*s[1]+w[2]*s[2])/W;
  return{t:`Una idea se valora con tres criterios de pesos <b>${w.join(', ')}</b> y obtiene <b>${s.join(', ')}</b> puntos (de 1 a 5). Calcula la suma de pesos y su nota ponderada.`,
  f:[{l:'Suma de pesos',u:'',a:W,tol:.01},{l:'Nota',u:'sobre 5',a:n}],s:`Σ pesos = ${W} · nota = (${w.map((x,i)=>x+'·'+s[i]).join(' + ')})/${W} = ${nf(n,3)}`}},
 ()=>{const CF=pick([3000,5000,8000,12000]),cv=pick([6,10,15,20]),p=cv+pick([8,12,15,20,25]),r=PRY.puntoMuerto({CF,cv,p,Q:0});
  return{t:`Un producto tiene <b>${CF} €</b> de costes fijos y <b>${cv} €</b> de coste variable por unidad, y se vende a <b>${p} €</b>. Calcula el punto muerto (unidades, con decimales) y el umbral de ventas (€).`,
  f:[{l:'Punto muerto',u:'unidades',a:r.Qs},{l:'Umbral',u:'€',a:r.umb}],s:`Q* = ${CF}/(${p} − ${cv}) = ${nf(r.Qs,3)} unidades · umbral = ${nf(r.Qs,3)}·${p} = ${nf(r.umb,2)} €`}},
 ()=>{const CF=pick([4000,6000,9000]),cv=pick([8,12,18]),p=cv+pick([10,15,20,27]),Q=pick([300,400,500,800]),r=PRY.puntoMuerto({CF,cv,p,Q});
  return{t:`Con <b>${CF} €</b> de costes fijos, <b>${cv} €</b> de coste variable y un precio de <b>${p} €</b> se prevén vender <b>${Q} unidades</b>. Calcula el beneficio (€, negativo si hay pérdidas) y el precio mínimo para no perder con esas ventas (€).`,
  f:[{l:'Beneficio',u:'€',a:r.ben},{l:'Precio mínimo',u:'€',a:r.pmin}],s:`beneficio = ${Q}·(${p} − ${cv}) − ${CF} = ${nf(r.ben,2)} € · p<sub>mín</sub> = ${cv} + ${CF}/${Q} = ${nf(r.pmin,3)} €`}}],
producto:[
 ()=>{const M=pick([40000,60000,100000]),k=pick([.6,.8,1,1.2]),t0=pick([3,4,5]),a=pick([2,3,4,6]),N=t=>M/(1+Math.exp(-k*(t-t0))),v=N(a)-N(a-1);
  return{t:`Las ventas acumuladas de un producto siguen N(t) = ${M}/(1 + e<sup>−${nf(k,1)}·(t − ${t0})</sup>). Calcula las ventas del año ${a} y el porcentaje del mercado alcanzado al final de ese año.`,
  f:[{l:'Ventas del año',u:'unidades',a:v},{l:'Mercado alcanzado',u:'%',a:N(a)/M*100}],s:`N(${a}) = ${nf(N(a),2)} · N(${a-1}) = ${nf(N(a-1),2)} · ventas = ${nf(v,2)} · ${nf(N(a)/M*100,3)} %`}},
 ()=>{const D=pick([5000,10000,18000,24000]),S=pick([40,60,90,120]),H=pick([1.5,2,2.5,4]),r=PRY.lote({D,S,H,Qu:100,L:1,SS:0});
  return{t:`Se consumen <b>${D}</b> piezas al año; cada pedido cuesta <b>${S} €</b> y almacenar una pieza un año, <b>${nf(H,1)} €</b>. Calcula el lote económico y el coste anual mínimo (sin stock de seguridad).`,
  f:[{l:'Lote económico',u:'piezas',a:r.Qs},{l:'Coste anual',u:'€',a:r.ct}],s:`Q* = √(2·${D}·${S}/${nf(H,1)}) = ${nf(r.Qs,2)} · coste = (${D}/${nf(r.Qs,2)})·${S} + (${nf(r.Qs,2)}/2)·${nf(H,1)} = ${nf(r.ct,2)} €`}},
 ()=>{const D=pick([7300,10950,14600,21900]),L=pick([3,5,7,10]),SS=pick([0,50,100,200]),pp=D/365*L+SS;
  return{t:`Una empresa gasta <b>${D}</b> unidades al año (365 días), el proveedor tarda <b>${L} días</b> y se guarda un stock de seguridad de <b>${SS}</b> unidades. Calcula el consumo diario y el punto de pedido.`,
  f:[{l:'Consumo diario',u:'unidades/día',a:D/365},{l:'Punto de pedido',u:'unidades',a:pp}],s:`${D}/365 = ${nf(D/365,2)} unidades/día · punto de pedido = ${nf(D/365,2)}·${L} + ${SS} = ${nf(pp,2)}`}}],
normalizacion:[
 ()=>{const k=pick(Object.keys(PRY.AJ)),[ES,EI,es,ei]=PRY.AJ[k],r=PRY.ajuste({N:25,ES,EI,es,ei});
  return{t:`Un ajuste de 25 mm tiene el agujero con desviaciones <b>${ES}/${EI} µm</b> y el eje con <b>${es}/${ei} µm</b>. Calcula el juego máximo y el juego mínimo (µm; negativo si es apriete).`,
  f:[{l:'Juego máximo',u:'µm',a:r.Jmax,tol:.01},{l:'Juego mínimo',u:'µm',a:r.Jmin,tol:.01}],s:`J<sub>máx</sub> = ${ES} − (${ei}) = ${r.Jmax} µm · J<sub>mín</sub> = ${EI} − (${es}) = ${r.Jmin} µm · ${PRY.TIPO[r.tipo].toLowerCase()} (${k})`}},
 ()=>{const N=pick([12,20,30,45,60]),ES=pick([15,21,25,30]),es=pick([-5,-10,0,8]),ei=es-pick([8,13,16]),r=PRY.ajuste({N,ES,EI:0,es,ei});
  return{t:`Un agujero de <b>${N} mm</b> tiene ES = <b>${ES} µm</b> y EI = 0; el eje, es = <b>${es} µm</b> y ei = <b>${ei} µm</b>. Calcula la medida máxima del agujero y la mínima del eje (mm).`,
  f:[{l:'Agujero máximo',u:'mm',a:r.Dmax,tol:.0005},{l:'Eje mínimo',u:'mm',a:r.dmin,tol:.0005}],s:`D<sub>máx</sub> = ${N} + ${ES}/1000 = ${nf(r.Dmax,3)} mm · d<sub>mín</sub> = ${N} + (${ei})/1000 = ${nf(r.dmin,3)} mm`}},
 ()=>{const e=pick([[1,2],[1,5],[1,10],[2,1],[5,1],[1,20]]),k=e[0]/e[1],L=e[0]>1?pick([6,8,12,15,24]):pick([300,450,600,800,1200]),r=pick([10,20,25,40]);
  return{t:`Una pieza de <b>${L} mm</b> se dibuja a escala <b>${e[0]}:${e[1]}</b>. ¿Cuánto mide en el dibujo (mm)? ¿Qué medida real tiene una cota que en el dibujo mide <b>${r} mm</b>?`,
  f:[{l:'Medida en el dibujo',u:'mm',a:L*k},{l:'Medida real',u:'mm',a:r/k}],s:`${L}·${e[0]}/${e[1]} = ${nf(L*k,2)} mm · ${r}/(${e[0]}/${e[1]}) = ${nf(r/k,2)} mm`}}],
digital:[
 ()=>{const r=pick([20,30,40,50,60]),a=pick([30,45,60,120,135,150]),dx=r*Math.cos(a*Math.PI/180),dy=r*Math.sin(a*Math.PI/180);
  return{t:`En un programa de CAD se escribe «@${r}&lt;${a}». Calcula el desplazamiento Δx y Δy equivalente.`,
  f:[{l:'Δx',u:'mm',a:dx,tol:.02},{l:'Δy',u:'mm',a:dy,tol:.02}],s:`Δx = ${r}·cos ${a}° = ${nf(dx,3)} · Δy = ${r}·sen ${a}° = ${nf(dy,3)}`}},
 ()=>{const a=pick([40,60,80,100]),b=pick([20,30,50]),c=pick([10,20,30]),r=PRY.polilinea(`0,0\n@${a},0\n@0,${b}\n@-${c},${c}\n0,${b+c}\nC`);
  return{t:`Se dibuja una polilínea con las órdenes 0,0 · @${a},0 · @0,${b} · @-${c},${c} · 0,${b+c} · C. Calcula el perímetro (mm) y el área (mm²).`,
  f:[{l:'Perímetro',u:'mm',a:r.per},{l:'Área',u:'mm²',a:r.area}],s:`puntos (0,0), (${a},0), (${a},${b}), (${a-c},${b+c}), (0,${b+c}) · perímetro = ${nf(r.per,3)} mm · área = ${a}·${b+c} − ${c}·${c}/2 = ${nf(r.area,2)} mm²`}},
 ()=>{const w=pick([10,13,15,20]),hh=pick([9,10,15]),ppp=pick([96,150,300]),bits=pick([8,24]),r=PRY.imagen({w,h:hh,ppp,bits,rc:1,mbps:1});
  return{t:`Una imagen de <b>${w} × ${hh} cm</b> se guarda a <b>${ppp} ppp</b> con <b>${bits} bits</b> por píxel. Calcula sus megapíxeles y su tamaño sin comprimir (MB, 1 MB = 10⁶ bytes).`,
  f:[{l:'Megapíxeles',u:'Mpx',a:r.mpx},{l:'Tamaño',u:'MB',a:r.MB}],s:`${r.pw} × ${r.ph} px = ${nf(r.mpx,3)} Mpx · ${r.pw}·${r.ph}·${bits}/8 = ${nf(r.MB,3)} MB`}}],
calculos:[
 ()=>{const CF=pick([2000,4500,7200]),p=pick([20,30,40]),cv=p-pick([5,8,12,16]),Qs=CF/(p-cv);
  return{t:`Calcula el margen unitario y el punto muerto de un producto con CF = <b>${CF} €</b>, p = <b>${p} €</b> y cv = <b>${cv} €</b>.`,
  f:[{l:'Margen unitario',u:'€',a:p-cv},{l:'Punto muerto',u:'unidades',a:Qs}],s:`margen = ${p} − ${cv} = ${p-cv} € · Q* = ${CF}/${p-cv} = ${nf(Qs,3)}`}},
 ()=>{const R=pick([120,250,400,750,1500]),e=pick([2,5,10,20]),d=R/e;
  return{t:`Una pieza de <b>${R} mm</b> mide <b>${nf(d,2)} mm</b> en el dibujo. Calcula el factor de escala (dibujo/real) y cuántos mm reales representa 1 mm del dibujo.`,
  f:[{l:'Factor de escala',u:'',a:1/e,tol:.0005},{l:'Equivalencia',u:'mm',a:e}],s:`E = ${nf(d,2)}/${R} = ${nf(1/e,4)} → 1:${e} · 1 mm del dibujo = ${e} mm reales`}},
 ()=>{const bits=pick([1,4,8,16,24]),px=pick([640*480,1280*720,1920*1080]);
  return{t:`Una imagen de <b>${nf(px,0)} píxeles</b> tiene <b>${bits} bits</b> por píxel. ¿Cuántos colores puede tener? ¿Cuántos kB ocupa sin comprimir (1 kB = 1000 bytes)?`,
  f:[{l:'Colores',u:'',a:2**bits},{l:'Tamaño',u:'kB',a:px*bits/8/1000}],s:`2^${bits} = ${nf(2**bits,0)} colores · ${nf(px,0)}·${bits}/8/1000 = ${nf(px*bits/8000,2)} kB`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'planificacion',tolNote:'Se admite un 1 % de error. '};
};
