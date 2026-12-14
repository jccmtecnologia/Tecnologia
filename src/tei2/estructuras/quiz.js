/* ===== Retos y test · configuración y generadores del laboratorio de estructuras ===== */
LAB.quiz=function(h){
const {pick}=h,nf=ES.nf;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'esfuerzos',n:'1 · Esfuerzos y estabilidad',ic:'🧱'},{k:'reacciones',n:'2 · Reacciones',ic:'⚖️'},{k:'diagramas',n:'3 · Cortantes y flectores',ic:'📉'},
 {k:'celosias',n:'4 · Celosías',ic:'🔺'},{k:'tension',n:'5 · Tensión y deformación',ic:'📏'},{k:'flexion',n:'6 · Flexión y pandeo',ic:'🏛️'},{k:'calculos',n:'Calculadora',ic:'🧮'},
 {k:'evau',n:'Simulacro PAU',ic:'🎓'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',esfuerzos:'Simulación 1 · Esfuerzos y estabilidad',reacciones:'Simulación 2 · Vigas: reacciones',diagramas:'Simulación 3 · Cortantes y flectores',celosias:'Simulación 4 · Celosías',
 tension:'Simulación 5 · Tensión y deformación',flexion:'Simulación 6 · Flexión y pandeo',calculos:'Calculadora',evau:'Simulacro PAU · Ejercicio de estructuras',general:'Prueba general'};
const GENERAL_PLAN={esfuerzos:2,reacciones:3,diagramas:3,celosias:2,tension:2,flexion:1,teoria:2,calculos:1};
const PI=Math.PI,D2R=PI/180;
const xs2=L=>{let a,b;do{a=1+Math.floor(Math.random()*(2*L-3))/2;b=1+Math.floor(Math.random()*(2*L-3))/2}while(Math.abs(a-b)<.9);return [Math.min(a,b),Math.max(a,b)]};
/* cada reto: {t:enunciado html, f:[{l:etiqueta,u:unidad,a:respuesta}], s:solución html} */
const CH={
esfuerzos:[
 ()=>{const P=pick([2,3,4,5,6,8]),b=pick([.6,.8,1,1.2,1.5]),F=pick([.5,.8,1,1.2,1.5,2]),hF=pick([1.5,2,2.5,3]),Mv=F*hF,Me=P*b/2;
  return{t:`Un cartel de <b>${nf(P,1)} kN</b> de peso y <b>${nf(b,2)} m</b> de base recibe un empuje del viento de <b>${nf(F,2)} kN</b> a <b>${nf(hF,2)} m</b> de altura. Calcula el momento de vuelco, el momento estabilizador y la fuerza máxima del viento sin que vuelque.`,
  f:[{l:'Momento de vuelco',u:'kN·m',a:Mv},{l:'Momento estabilizador',u:'kN·m',a:Me},{l:'Fuerza máxima',u:'kN',a:P*b/(2*hF)}],
  s:`M<sub>v</sub> = F·h = ${nf(F,2)}·${nf(hF,2)} = ${nf(Mv,3)} kN·m · M<sub>e</sub> = P·b/2 = ${nf(P,1)}·${nf(b/2,3)} = ${nf(Me,3)} kN·m ⇒ ${Mv>Me?'vuelca':'no vuelca'} · F<sub>máx</sub> = P·b/(2·h) = ${nf(P*b/(2*hF),3)} kN`}},
 ()=>{const P=pick([1,1.5,2,2.5,3]),F=pick([.2,.3,.4,.5]),hF=pick([1.2,1.5,1.8,2]),cs=pick([1.5,2]),b=2*cs*F*hF/P;
  return{t:`Una estantería de <b>${nf(P,1)} kN</b> puede recibir un empuje de <b>${nf(F,2)} kN</b> a <b>${nf(hF,2)} m</b> de altura. ¿Qué base mínima necesita para tener un coeficiente de seguridad al vuelco de <b>${nf(cs,1)}</b>? ¿Cuánto vale el momento de vuelco?`,
  f:[{l:'Momento de vuelco',u:'kN·m',a:F*hF},{l:'Base mínima',u:'m',a:b}],s:`M<sub>v</sub> = ${nf(F,2)}·${nf(hF,2)} = ${nf(F*hF,3)} kN·m · C<sub>s</sub> = P·(b/2)/M<sub>v</sub> ⇒ b = 2·C<sub>s</sub>·M<sub>v</sub>/P = ${nf(b,3)} m`}}],
reacciones:[
 ()=>{const L=pick([4,5,6,8]),[a,b]=xs2(L),F1=pick([4,6,8,10,12]),F2=pick([5,10,15,20]),RB=(F1*a+F2*b)/L,RA=F1+F2-RB;
  return{t:`Una viga de <b>${L} m</b> apoyada en sus extremos (A fijo, B móvil) soporta <b>${F1} kN</b> a ${nf(a,2)} m de A y <b>${F2} kN</b> a ${nf(b,2)} m de A. Calcula las reacciones.`,
  f:[{l:'R<sub>A</sub>',u:'kN',a:RA},{l:'R<sub>B</sub>',u:'kN',a:RB}],s:`ΣM<sub>A</sub> = 0: R<sub>B</sub>·${L} = ${F1}·${nf(a,2)} + ${F2}·${nf(b,2)} ⇒ R<sub>B</sub> = ${nf(RB,3)} kN · R<sub>A</sub> = ${F1+F2} − ${nf(RB,3)} = ${nf(RA,3)} kN`}},
 ()=>{const L=pick([2,2.5,3,4]),a=pick([.5,1,1.5].filter(x=>x<L)),F1=pick([2,3,4,5]),F2=pick([2,4,6,8]),R=F1+F2,ME=F1*a+F2*L;
  return{t:`Un voladizo de <b>${nf(L,2)} m</b>, empotrado en A, soporta <b>${F1} kN</b> a ${nf(a,2)} m de A y <b>${F2} kN</b> en su extremo libre. Calcula la reacción vertical y el momento de empotramiento.`,
  f:[{l:'Reacción R',u:'kN',a:R},{l:'Momento M<sub>E</sub>',u:'kN·m',a:ME}],s:`R = ${F1} + ${F2} = ${R} kN · M<sub>E</sub> = ${F1}·${nf(a,2)} + ${F2}·${nf(L,2)} = ${nf(ME,3)} kN·m`}},
 ()=>{const L=pick([6,8]),q=pick([2,3,4,5]),a=pick([0,1,2]),b=L-pick([0,1,2]),W=q*(b-a),xc=(a+b)/2,RB=W*xc/L,RA=W-RB;
  return{t:`Una viga de <b>${L} m</b> apoyada en sus extremos soporta una carga repartida de <b>${q} kN/m</b> entre x = ${a} m y x = ${b} m. Calcula la fuerza equivalente y las reacciones.`,
  f:[{l:'Fuerza equivalente W',u:'kN',a:W},{l:'R<sub>A</sub>',u:'kN',a:RA},{l:'R<sub>B</sub>',u:'kN',a:RB}],s:`W = q·l = ${q}·${b-a} = ${W} kN en x = ${nf(xc,2)} m · R<sub>B</sub> = ${W}·${nf(xc,2)}/${L} = ${nf(RB,3)} kN · R<sub>A</sub> = ${nf(RA,3)} kN`}}],
diagramas:[
 ()=>{const L=pick([4,5,6,8]),a=pick([1,1.5,2,2.5,3].filter(x=>x<L-.5)),P=pick([6,8,10,12,15,20]),b=L-a,RA=P*b/L;
  return{t:`Viga apoyada de <b>${L} m</b> con una carga de <b>${P} kN</b> a ${nf(a,2)} m de A. Calcula el cortante en el primer tramo y el flector máximo.`,
  f:[{l:'Cortante entre A y la carga',u:'kN',a:RA},{l:'Flector máximo',u:'kN·m',a:P*a*b/L}],s:`R<sub>A</sub> = P·b/L = ${P}·${nf(b,2)}/${L} = ${nf(RA,3)} kN = V en el primer tramo · M<sub>máx</sub> = R<sub>A</sub>·a = P·a·b/L = ${nf(P*a*b/L,3)} kN·m, bajo la carga`}},
 ()=>{const L=pick([6,8]),[a,b]=xs2(L),F1=pick([4,6,8,10]),F2=pick([5,10,15]),B={L,sup:'apoyada',a:0,b:L,loads:[{t:'P',x:a,F:F1},{t:'P',x:b,F:F2}]},r=ES.beam(B);let x;do{x=Math.round(Math.random()*L*2)/2}while(x<=0||x>=L||x===a||x===b);
  return{t:`Viga apoyada de <b>${L} m</b> con <b>${F1} kN</b> a ${nf(a,2)} m y <b>${F2} kN</b> a ${nf(b,2)} m de A. Calcula el cortante y el flector en x = <b>${nf(x,2)} m</b>.`,
  f:[{l:'Cortante V',u:'kN',a:r.V(x)},{l:'Flector M',u:'kN·m',a:r.M(x)}],s:`R<sub>A</sub> = ${nf(r.RA,3)} kN, R<sub>B</sub> = ${nf(r.RB,3)} kN · V(${nf(x,2)}) = ${nf(r.V(x),3)} kN · M(${nf(x,2)}) = ${nf(r.M(x),3)} kN·m (fuerzas a la izquierda)`}},
 ()=>{const L=pick([2,3,4]),P=pick([3,4,5,6,8]),x=pick([.5,1,1.5].filter(v=>v<L));
  return{t:`Voladizo de <b>${L} m</b> empotrado a la izquierda con <b>${P} kN</b> en el extremo libre. Calcula el flector en el empotramiento y en x = ${nf(x,2)} m (con su signo).`,
  f:[{l:'Flector en el empotramiento',u:'kN·m',a:-P*L},{l:`Flector en x = ${nf(x,2)} m`,u:'kN·m',a:-P*(L-x)}],s:`M(0) = −P·L = ${nf(-P*L,2)} kN·m · M(${nf(x,2)}) = −P·(L − x) = ${nf(-P*(L-x),2)} kN·m (negativos: tracciona la cara superior)`}}],
celosias:[
 ()=>{const L=pick([3,4,6,8]),hh=pick([1,1.5,2,2.5,3]),P=pick([6,8,10,12,20]),th=Math.atan2(hh,L/2),Fc=P/(2*Math.sin(th)),Ft=Fc*Math.cos(th);
  return{t:`Cercha triangular de <b>${L} m</b> de luz y <b>${nf(hh,2)} m</b> de altura con <b>${P} kN</b> en el vértice. Calcula el esfuerzo en las barras inclinadas (compresión) y en el tirante inferior (tracción), en valor absoluto.`,
  f:[{l:'Barras inclinadas',u:'kN',a:Fc},{l:'Tirante',u:'kN',a:Ft}],s:`tg θ = ${nf(hh,2)}/${nf(L/2,2)} ⇒ θ = ${nf(th/D2R,2)}° · nudo superior: 2·F·sen θ = P ⇒ F = ${nf(Fc,3)} kN (compresión) · nudo A: tirante = F·cos θ = ${nf(Ft,3)} kN (tracción)`}},
 ()=>{const L=pick([1.5,2,2.5,3]),H=pick([1,1.5,2]),P=pick([2,4,5,6,8]),Ft=P*L/H,Fc=P*Math.hypot(L,H)/H;
  return{t:`Una ménsula de pared tiene un tirante horizontal de <b>${nf(L,2)} m</b> y un puntal inclinado anclado <b>${nf(H,2)} m</b> más abajo. En el extremo cuelga una carga de <b>${P} kN</b>. Calcula el esfuerzo en el tirante y en el puntal.`,
  f:[{l:'Tirante (tracción)',u:'kN',a:Ft},{l:'Puntal (compresión)',u:'kN',a:Fc}],s:`Nudo del extremo: ΣF<sub>y</sub>: F<sub>puntal</sub>·sen θ = P, con sen θ = ${nf(H,2)}/${nf(Math.hypot(L,H),3)} ⇒ F<sub>puntal</sub> = ${nf(Fc,3)} kN · ΣF<sub>x</sub>: F<sub>tirante</sub> = F<sub>puntal</sub>·cos θ = P·L/H = ${nf(Ft,3)} kN`}}],
tension:[
 ()=>{const F=pick([10,20,30,40,50]),d=pick([10,12,16,20,25]),L=pick([1,1.5,2,3]),E=pick([70,210]),A=PI*d*d/4,s=F*1000/A,dL=s/(E*1000)*L*1000;
  return{t:`Una barra de ${E===210?'acero':'aluminio'} (E = <b>${E} GPa</b>) de <b>${d} mm</b> de diámetro y <b>${nf(L,2)} m</b> soporta <b>${F} kN</b> a tracción. Calcula la tensión y el alargamiento.`,
  f:[{l:'Tensión σ',u:'MPa',a:s},{l:'Alargamiento ΔL',u:'mm',a:dL}],s:`A = π·${d}²/4 = ${nf(A,2)} mm² · σ = ${F*1000}/${nf(A,2)} = ${nf(s,3)} MPa · ΔL = σ·L₀/E = ${nf(s,3)}·${L*1000}/${E*1000} = ${nf(dL,4)} mm`}},
 ()=>{const F=pick([20,30,50,80,100]),se=pick([235,275,355]),n=pick([1.5,2,2.5,3]),A=n*F*1000/se,d=Math.sqrt(4*A/PI);
  return{t:`Un tirante de acero (σe = <b>${se} MPa</b>) soporta <b>${F} kN</b>. Con un coeficiente de seguridad de <b>${nf(n,1)}</b>, calcula la tensión admisible y el diámetro mínimo.`,
  f:[{l:'Tensión admisible',u:'MPa',a:se/n},{l:'Diámetro mínimo',u:'mm',a:d}],s:`σ<sub>adm</sub> = σe/n = ${nf(se/n,3)} MPa · A = F/σ<sub>adm</sub> = ${nf(A,2)} mm² · d = √(4A/π) = ${nf(d,3)} mm`}}],
flexion:[
 ()=>{const L=pick([2,3,4]),P=pick([2,4,5,6]),b=pick([40,50,60]),hh=pick([100,120,150,200]),M=P*L/4,W=b*hh*hh/6,s=M*1e6/W;
  return{t:`Una viga de madera de <b>${b} × ${hh} mm</b> (de canto), apoyada con <b>${nf(L,2)} m</b> de luz, soporta <b>${P} kN</b> en el centro. Calcula el flector máximo, el módulo resistente y la tensión máxima.`,
  f:[{l:'Flector máximo',u:'kN·m',a:M},{l:'Módulo resistente W',u:'cm³',a:W/1000},{l:'Tensión máxima',u:'MPa',a:s}],s:`M = P·L/4 = ${nf(M,3)} kN·m · W = b·h²/6 = ${nf(W,0)} mm³ = ${nf(W/1000,3)} cm³ · σ = M/W = ${nf(M*1e6,0)}/${nf(W,0)} = ${nf(s,3)} MPa`}},
 ()=>{const d=pick([20,30,40,50]),L=pick([1,1.5,2,3]),bk=pick(['ab','el','ee']),beta=ES.BETA[bk].b,I=PI*Math.pow(d,4)/64,Lk=beta*L*1000,Fcr=PI*PI*210000*I/(Lk*Lk)/1000;
  return{t:`Una barra de acero (E = 210 GPa) de <b>${d} mm</b> de diámetro y <b>${nf(L,2)} m</b>, ${ES.BETA[bk].n.toLowerCase()} (β = ${nf(beta,1)}). Calcula su momento de inercia y la carga crítica de Euler.`,
  f:[{l:'Momento de inercia',u:'cm⁴',a:I/1e4},{l:'Carga crítica',u:'kN',a:Fcr}],s:`I = π·d⁴/64 = ${nf(I,0)} mm⁴ = ${nf(I/1e4,3)} cm⁴ · L<sub>k</sub> = ${nf(Lk,0)} mm · F<sub>cr</sub> = π²·E·I/L<sub>k</sub>² = ${nf(Fcr,3)} kN`}}],
calculos:[
 ()=>{const P=pick([5,6,8,10,12]),a=pick([30,37,45,53,60]),Fd=P/Math.sin(a*D2R),Fh=P/Math.tan(a*D2R);
  return{t:`En un nudo con una carga de <b>${P} kN</b> hacia abajo se unen una barra horizontal y otra inclinada <b>${a}°</b> respecto a la horizontal (que baja hacia el apoyo). Calcula el esfuerzo en cada barra, en valor absoluto.`,
  f:[{l:'Barra inclinada',u:'kN',a:Fd},{l:'Barra horizontal',u:'kN',a:Fh}],s:`ΣF<sub>y</sub>: F<sub>incl</sub>·sen ${a}° = ${P} ⇒ F<sub>incl</sub> = ${nf(Fd,3)} kN · ΣF<sub>x</sub>: F<sub>hor</sub> = F<sub>incl</sub>·cos ${a}° = ${nf(Fh,3)} kN`}},
 ()=>{const d=pick([20,25,30,40]),M=pick([.1,.2,.3,.5]),W=PI*Math.pow(d,3)/32;
  return{t:`Un eje macizo de <b>${d} mm</b> de diámetro soporta un flector de <b>${nf(M,2)} kN·m</b>. Calcula su módulo resistente y la tensión máxima de flexión.`,
  f:[{l:'Módulo resistente W',u:'mm³',a:W},{l:'Tensión máxima',u:'MPa',a:M*1e6/W}],s:`W = π·d³/32 = ${nf(W,1)} mm³ · σ = M/W = ${nf(M*1e6,0)}/${nf(W,1)} = ${nf(M*1e6/W,3)} MPa`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'reacciones',
 evauIntro:'<p>En la PAU de Castilla-La Mancha las estructuras (bloque C, peso orientativo 12 sobre 100) pueden aparecer como <b>opción a o b</b> de cualquiera de los tres primeros ejercicios. El documento de la UCLM pide reacciones y diagramas de cortantes y flectores de <b>vigas simplemente apoyadas</b> y de <b>voladizos</b> con una o dos cargas puntuales. Aquí tienes esas dos variantes y, de ampliación, una celosía y una barra a tracción. Cada resultado numérico lleva su <b>selector de unidad</b>: se corrige el valor convertido y se cuentan los errores de unidades con el criterio de la UCLM.</p>',
 evauTag:'4 variantes',evauHint:'Resuelve el ejercicio como en el examen, con fórmulas y unidades. ',tolNote:'Se admite un 1 % de error. '};
};
