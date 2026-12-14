/* ===== Retos y test · configuración y generadores del laboratorio de sistemas automáticos ===== */
LAB.quiz=function(h){
const {fmt,pick}=h;
const LABS=[
 {k:'teoria',n:'Teoría',ic:'📚'},{k:'lazos',n:'1 · Lazo abierto y cerrado',ic:'🔁'},{k:'bloques',n:'2 · Álgebra de bloques',ic:'🧩'},{k:'estabilidad',n:'3 · Estabilidad',ic:'📍'},
 {k:'reguladores',n:'4 · Reguladores',ic:'🎛️'},{k:'calculos',n:'Calculadora',ic:'🧮'},{k:'evau',n:'Simulacro PAU',ic:'🎓'},{k:'general',n:'Prueba general',ic:'🏆'}];
const NAME={teoria:'Teoría general',lazos:'Simulación 1 · Lazo abierto y cerrado',bloques:'Simulación 2 · Álgebra de bloques',estabilidad:'Simulación 3 · Estabilidad',reguladores:'Simulación 4 · Reguladores',calculos:'Calculadora técnica',evau:'Simulacro PAU · Ejercicio de sistemas automáticos',general:'Prueba general'};
const GENERAL_PLAN={lazos:3,bloques:4,estabilidad:4,reguladores:3,calculos:2,teoria:4};
const sg=x=>x<0?`− ${fmt(-x,0)}`:`+ ${fmt(x,0)}`;
/* cada reto: {t:enunciado html, f:[{l:etiqueta,u:unidad,a:respuesta}], s:solución html} */
const CH={
lazos:[
 ()=>{const r=pick([150,180,200,220]),Ta=20,Kg=pick([0.5,1,2]),Kp=pick([2,4,5,9]),e=(r-Ta)/(1+Kp*Kg),T=r-e;
  return{t:`Un horno se controla con un regulador <b>proporcional</b> de ganancia <b>Kp = ${Kp}</b>. El conjunto actuador-horno tiene una ganancia estática de <b>${fmt(Kg,1)} °C por unidad de acción</b> sobre la temperatura ambiente de ${Ta} °C. Si la referencia es <b>${r} °C</b>, ¿qué error permanente queda y a qué temperatura se estabiliza?`,
  f:[{l:'Error permanente',u:'°C',a:e},{l:'Temperatura final',u:'°C',a:T}],
  s:`En régimen permanente: T − ${Ta} = Kg·Kp·e y e = ${r} − T ⇒ e = (${r} − ${Ta})/(1 + Kp·Kg) = ${r-Ta}/(1 + ${fmt(Kp*Kg,1)}) = ${fmt(e,2)} °C<br>T = ${r} − ${fmt(e,2)} = ${fmt(T,2)} °C`}},
 ()=>{const r=pick([60,180,200,21,22]),hy=pick([2,4,6,1]),on=r-hy/2,off=r+hy/2;
  return{t:`Un termostato todo-nada tiene la referencia en <b>${r} °C</b> y una histéresis de <b>${hy} °C</b> (centrada en la referencia). ¿A qué temperatura enciende la resistencia y a cuál la apaga?`,
  f:[{l:'Enciende a',u:'°C',a:on},{l:'Apaga a',u:'°C',a:off}],
  s:`Umbrales: referencia ∓ h/2 = ${r} ∓ ${fmt(hy/2,1)} ⇒ enciende a ${fmt(on,1)} °C y apaga a ${fmt(off,1)} °C`}},
 ()=>{const h=pick([80,100,120,150]),k=pick([1.5,2,2.5]),hn=h/(k*k);
  return{t:`Un depósito se llena en <b>lazo abierto</b> con un grifo fijo y se estabiliza a <b>${h} cm</b>. El caudal de salida es proporcional a √h. Si el consumo se multiplica por <b>${fmt(k,1)}</b> (el coeficiente de salida crece ${fmt(k,1)} veces) y nadie toca el grifo, ¿a qué nivel se estabiliza?`,
  f:[{l:'Nuevo nivel',u:'cm',a:hn}],
  s:`Equilibrio: Q<sub>entrada</sub> = c·√h. Con c' = ${fmt(k,1)}·c y la misma entrada: √h' = √h/${fmt(k,1)} ⇒ h' = h/${fmt(k*k,2)} = ${fmt(hn,1)} cm. En lazo abierto la perturbación no se corrige.`}}],
bloques:[
 ()=>{const G1=pick([2,3,4,5]),G2=pick([2,5,10]),H=pick([0.1,0.2,0.5,1]),M=G1*G2/(1+G1*G2*H);
  return{t:`Una cadena directa con <b>G₁ = ${G1}</b> y <b>G₂ = ${G2}</b> en serie tiene realimentación negativa <b>H = ${fmt(H,1)}</b>. Calcula S/E.`,
  f:[{l:'S/E',u:'',a:M}],s:`S/E = G₁G₂/(1 + G₁G₂H) = ${G1*G2}/(1 + ${G1*G2}·${fmt(H,1)}) = ${fmt(M,4)}`}},
 ()=>{const G1=pick([2,4,5]),G2=pick([2,3,10]),H1=pick([0.1,0.2,0.5]),H2=pick([0.5,1,2]),M=G1*G2/(1+G2*H2+G1*G2*H1);
  return{t:`G₁ = <b>${G1}</b> va en serie con un lazo interno formado por G₂ = <b>${G2}</b> y H₂ = <b>${fmt(H2,1)}</b> (negativa). Todo se realimenta negativamente con H₁ = <b>${fmt(H1,1)}</b>. Calcula S/E.`,
  f:[{l:'S/E',u:'',a:M}],s:`Lazo interno: ${G2}/(1 + ${G2}·${fmt(H2,1)}) = ${fmt(G2/(1+G2*H2),4)}<br>S/E = G₁G₂/(1 + G₂H₂ + G₁G₂H₁) = ${G1*G2}/(1 + ${fmt(G2*H2,2)} + ${fmt(G1*G2*H1,2)}) = ${fmt(M,4)}`}},
 ()=>{const G1=pick([1,2,3]),G2=pick([1,2,4]),G3=pick([2,5]),H=pick([0.1,0.2,0.5]),G=(G1+G2)*G3,M=G/(1+G*H);
  return{t:`Dos bloques en paralelo, G₁ = <b>${G1}</b> y G₂ = <b>${G2}</b> (se suman), van en serie con G₃ = <b>${G3}</b>, y el conjunto tiene realimentación negativa H = <b>${fmt(H,1)}</b>. Calcula S/E.`,
  f:[{l:'S/E',u:'',a:M}],s:`Paralelo: ${G1} + ${G2} = ${G1+G2} · Serie: ${G1+G2}·${G3} = ${G}<br>S/E = ${G}/(1 + ${G}·${fmt(H,1)}) = ${fmt(M,4)}`}}],
estabilidad:[
 ()=>{const b=pick([2,3,4,5,6]),c=pick([1,2,4,6]);
  return{t:`La ecuación característica de un sistema es <b>s² + (${b} − K)s + ${c} = 0</b>. ¿Cuál es el valor límite de K a partir del cual deja de ser estable?`,
  f:[{l:'K máximo',u:'',a:b}],s:`Segundo grado: todos los coeficientes positivos ⇒ ${b} − K &gt; 0 ⇒ K &lt; ${b} (el ${c} ya es positivo).`}},
 ()=>{const p1=pick([1,2,3]),p2=pick([2,4,5]),c=p1*p2;
  return{t:`Un proceso G(s) = K/((s + ${p1})(s + ${p2})) se realimenta con realimentación unitaria negativa. Escribe la ecuación característica y calcula el valor mínimo de K para que sea estable.`,
  f:[{l:'K mínimo',u:'',a:-c}],s:`(s + ${p1})(s + ${p2}) + K = 0 ⇒ s² + ${p1+p2}s + (${c} + K) = 0 ⇒ ${c} + K &gt; 0 ⇒ K &gt; −${c}`}},
 ()=>{const b=pick([3,4,5,6]),c=pick([1,2,3]);
  return{t:`La ecuación característica es <b>s² + (${b} − K)s + (${c} + K) = 0</b>. Calcula los límites del rango de K estable.`,
  f:[{l:'K mínimo',u:'',a:-c},{l:'K máximo',u:'',a:b}],s:`${b} − K &gt; 0 ⇒ K &lt; ${b} · ${c} + K &gt; 0 ⇒ K &gt; −${c} ⇒ −${c} &lt; K &lt; ${b}`}},
 ()=>{const a=pick([1,2,3]),w=pick([1,2,3,4]),b=2*a,c=a*a+w*w;
  return{t:`Calcula los polos de <b>s² + ${b}s + ${c} = 0</b> y di si el sistema es estable. Da la parte real y la parte imaginaria (positiva).`,
  f:[{l:'Parte real',u:'',a:-a},{l:'Parte imaginaria',u:'',a:w}],s:`s = [−${b} ± √(${b*b} − ${4*c})]/2 = −${a} ± ${w}j ⇒ parte real negativa ⇒ estable (oscila y se amortigua).`}}],
reguladores:[
 ()=>{const g=pick([1,2,0.5]),Kp=pick([1,3,4,9,19]),e=1/(1+Kp*g);
  return{t:`Un proceso con ganancia estática G(0) = <b>${fmt(g,1)}</b> se controla con un regulador <b>P</b> de Kp = <b>${Kp}</b> y realimentación unitaria. Ante un escalón unitario, calcula el error permanente y el valor final de la salida.`,
  f:[{l:'Error permanente',u:'',a:e},{l:'Valor final',u:'',a:1-e}],s:`e<sub>ss</sub> = 1/(1 + Kp·G(0)) = 1/(1 + ${fmt(Kp*g,1)}) = ${fmt(e,4)} · y<sub>ss</sub> = 1 − ${fmt(e,4)} = ${fmt(1-e,4)}`}},
 ()=>{const g=pick([1,2,0.5]),p=pick([2,5,10]),Kp=(100/p-1)/g;
  return{t:`Un proceso con G(0) = <b>${fmt(g,1)}</b> se controla con un regulador P y realimentación unitaria. ¿Qué Kp hace que el error permanente ante un escalón sea del <b>${p} %</b>?`,
  f:[{l:'Kp',u:'',a:Kp}],s:`1/(1 + Kp·${fmt(g,1)}) = ${p/100} ⇒ 1 + ${fmt(g,1)}·Kp = ${fmt(100/p,1)} ⇒ Kp = ${fmt(Kp,3)}`}},
 ()=>{const tau=pick([2,5,10,20]);
  return{t:`Un proceso de primer orden G(s) = 1/(${tau}s + 1) recibe un escalón. ¿Cuándo alcanza el 63 % del valor final? ¿Y, aproximadamente, el 98 %?`,
  f:[{l:'63 %',u:'s',a:tau},{l:'98 %',u:'s',a:4*tau}],s:`τ = ${tau} s. y(τ) = 1 − e⁻¹ ≈ 63 %. y(4τ) = 1 − e⁻⁴ ≈ 98 % ⇒ ${4*tau} s.`}}],
calculos:[
 ()=>{const k=pick([2,4,5,10]),a=pick([1,2,3,5]),M0=k/(a+k);
  return{t:`G(s) = ${k}/(s + ${a}) con realimentación unitaria negativa. Calcula la ganancia estática del lazo cerrado M(0) y su polo.`,
  f:[{l:'M(0)',u:'',a:M0},{l:'Polo',u:'',a:-(a+k)}],s:`M(s) = ${k}/(s + ${a+k}) ⇒ M(0) = ${k}/${a+k} = ${fmt(M0,4)} · polo s = −${a+k}`}},
 ()=>{const a=pick([2,3,4]),b=pick([2,3,5]);
  return{t:`Ecuación característica <b>s³ + ${a}s² + ${b}s + K = 0</b>. Por Routh, ¿cuál es el valor máximo de K para que sea estable?`,
  f:[{l:'K máximo',u:'',a:a*b}],s:`a₂·a₁ &gt; a₃·a₀ ⇒ ${a}·${b} &gt; K ⇒ 0 &lt; K &lt; ${a*b}`}}]
};
return {LABS,NAME,GENERAL_PLAN,CH,first:'lazos',
 evauIntro:'<p>En la PAU de Castilla-La Mancha los sistemas automáticos aparecen en un ejercicio con <b>opción a o b</b> (en el modelo de 2025-26, el Ejercicio 2; en 2026-27 es el bloque 7 y sale cuando lo toca el sorteo de bloques). La <b>opción a</b> pide el <b>rango de K</b> para que el sistema sea estable; la <b>opción b</b>, la <b>función de transferencia S/E</b> de un diagrama. Aquí tienes las dos, con datos y diagramas aleatorios y la puntuación de cada apartado (2,5 puntos cada una).</p>',
 evauHint:'Resuelve cada ejercicio como en el examen. ',tolNote:'Se admite un 1 % de error. '};
};
