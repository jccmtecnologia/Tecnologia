/* Retos: cada uno se comprueba ejecutando el programa en varias situaciones. Los id son públicos (?reto=<id>).
   m: condiciones [texto, función(resultados, programa)]. Un resultado es lo que devuelve BP.ejecuta, con sus ajustes. */
const BP_RETOS=(()=>{
const U=r=>r.pasos.length?r.pasos[r.pasos.length-1].s:null,acaba=['El programa termina',R=>R.every(r=>!r.corte&&r.pasos.length>0)],igual=(r,t)=>r.salida.join('|')===t.join('|');
const max=n=>[`Usa ${n} bloques como mucho`,(R,b,F)=>BPE.total(b,F)<=n],choca=['No choca con ninguna pared',R=>R.every(r=>!r.salida.includes('choca'))];
const usa=(k,t)=>['Usa '+t,(R,b,F)=>{const v=l=>l.some(s=>s.k===k||(s.b&&v(s.b))||(s.z&&v(s.z)));return v(b)||F.some(q=>v(q.b))}];
const tras=(r,s)=>r.pasos.filter(p=>p.s.seg>=s).map(p=>p.s.temp),seg=n=>[`Dura ${n} segundos o más`,R=>R.every(r=>U(r)&&U(r).seg>=n)];
const ciclo=['encender verde','esperar 4','encender ambar','esperar 1','encender rojo','esperar 3'];
const casillas=r=>new Set(['0,0',...r.pasos.map(p=>p.s.x+','+p.s.y)]);
return [
{id:'ciclo',e:'semaforo',t:'Tres ciclos de semáforo',d:'El semáforo hace tres veces el mismo ciclo: verde 4 s, ámbar 1 s y rojo 3 s.',pista:'Monta un ciclo entero y después mételo dentro de «Repetir veces».',ini:[['e',0],['w',4]],
 m:[acaba,['Hace los tres ciclos con las luces y los tiempos pedidos',R=>igual(R[0],[...ciclo,...ciclo,...ciclo])],max(7)]},
{id:'peaton',e:'semaforo',t:'Paso de peatones',d:'La luz verde sigue encendida hasta que alguien pulsa el botón. Después, ámbar 2 s y rojo 5 s. Se prueba pulsando en momentos distintos.',pista:'Mientras el botón no esté pulsado, espera de segundo en segundo.',ini:[['e',0]],casos:[{pulsa:0},{pulsa:3},{pulsa:9}],
 m:[acaba,['Sigue en verde justo hasta que se pulsa el botón',R=>R.every(r=>{const i=r.salida.indexOf('encender ambar'),t=r.salida.slice(0,i).filter(x=>x.startsWith('esperar')).reduce((a,x)=>a+ +x.slice(8),0);return i>0&&r.salida[0]==='encender verde'&&!r.salida.slice(1,i).some(x=>x.startsWith('encender'))&&t===r.ajustes.pulsa})],['Acaba con ámbar 2 s y rojo 5 s',R=>R.every(r=>igual({salida:r.salida.slice(-4)},['encender ambar','esperar 2','encender rojo','esperar 5']))]]},
{id:'esquina',e:'robot',t:'Encuentra el error',d:'El robot debería llegar a la esquina de abajo a la derecha (columna 6, fila 5) sin chocar. El programa tiene fallos: corrígelo.',pista:'Ejecuta paso a paso y cuenta las casillas de cada tramo.',ini:[['r',6,[['a']]],['g'],['r',3,[['a']]]],
 m:[acaba,choca,['Termina en la columna 6, fila 5',R=>{const s=U(R[0]);return s&&s.x===5&&s.y===4}]]},
{id:'cuadrado',e:'robot',t:'Cuadrado con pocos bloques',d:'El robot recorre un cuadrado de dos casillas de lado y vuelve a la salida mirando al este.',pista:'Un lado es avanzar, avanzar y girar. ¿Cuántas veces se repite?',ini:[['a'],['a'],['g']],
 m:[acaba,['Recorre el cuadrado y vuelve a la salida',R=>igual(R[0],['avanzar 1 0','avanzar 2 0','girar 1','avanzar 2 1','avanzar 2 2','girar 2','avanzar 1 2','avanzar 0 2','girar 3','avanzar 0 1','avanzar 0 0','girar 0'])],max(5)]},
{id:'vuelta',e:'robot',t:'La vuelta a la habitación',d:'El robot pasa por todas las casillas pegadas a la pared y vuelve a la salida. Tiene que usar su sensor.',pista:'Mientras haya sitio delante, avanza. Cuando no lo haya, gira.',ini:[],
 m:[acaba,choca,['Pasa por todo el borde',R=>{const c=casillas(R[0]);for(let x=0;x<6;x++)if(!c.has(x+',0')||!c.has(x+',4'))return false;for(let y=0;y<5;y++)if(!c.has('0,'+y)||!c.has('5,'+y))return false;return true}],['Termina en la salida',R=>{const s=U(R[0]);return s&&s.x===0&&s.y===0}],usa('while','«Repetir mientras»')]},
{id:'contar',e:'robot',t:'Cuenta los pasos',d:'El robot avanza hasta la primera pared, cuenta las casillas y al final muestra el número.',pista:'Suma 1 al contador cada vez que avances y muéstralo fuera de la repetición.',ini:[['m',['l',0],[['a']]]],
 m:[acaba,['Llega a la pared',R=>{const s=U(R[0]);return s&&s.x===5&&s.y===0}],['Muestra 5 una sola vez, al final',R=>R[0].salida[R[0].salida.length-1]==='5'&&R[0].salida.filter(x=>/^\d+$/.test(x)).length===1],usa('while','«Repetir mientras»')]},
{id:'templada',e:'termostato',t:'Habitación templada',d:'Durante al menos 20 segundos, la temperatura se acerca a 21 °C y después no se aleja más de 1 °C. Se prueba empezando con frío y con calor.',pista:'Dentro de una repetición: si hace menos de 21, enciende; si no, apaga. Y espera 1 s.',ini:[['r',20,[['w',1]]]],casos:[{inicio:16},{inicio:21},{inicio:27}],
 m:[acaba,seg(20),['Desde el segundo 8 está entre 20 y 22 °C',R=>R.every(r=>{const t=tras(r,8);return t.length>0&&t.every(x=>x>=20&&x<=22)})]]},
{id:'ahorro',e:'termostato',t:'Pocos encendidos',d:'Durante al menos 20 segundos, la temperatura se mantiene entre 17 y 23 °C, pero el calefactor cambia de estado tres veces como mucho.',pista:'Usa dos condiciones separadas: una para encender cuando hace frío y otra para apagar cuando hace calor.',ini:[['r',20,[['s',['t','<',20],[['h']],[['f']]],['w',1]]]],casos:[{inicio:19},{inicio:21}],
 m:[acaba,seg(20),['Siempre está entre 17 y 23 °C',R=>R.every(r=>r.pasos.every(p=>p.s.temp>=17&&p.s.temp<=23))],['El calefactor cambia tres veces como mucho',R=>R.every(r=>{let n=0,a=false;r.pasos.forEach(p=>{if(p.s.cal!==a){n++;a=p.s.cal}});return n<=3})]]}
].map(r=>({...r,comprueba(b,F=[]){const R=(r.casos||[{}]).map(A=>BP.ejecuta(BPE.programa(r.e,b,F),A));return r.m.map(([t,f])=>{let ok=false;try{ok=Boolean(f(R,b,F))}catch{}return {t,ok}})}}))})();
if(typeof module!=='undefined'&&module.exports)module.exports=BP_RETOS;
