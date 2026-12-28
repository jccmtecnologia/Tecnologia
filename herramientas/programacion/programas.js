/* Programas del banco. id: dirección pública (?programa=<id>), no se cambia. e: escenario. p: ajustes [nombre, rótulo, mínimo, máximo, inicial, unidad]. */
const BP_PROGRAMAS=(()=>{
const c=(f,...a)=>({k:'cmd',f,a}),p=n=>({p:n}),mas=(v,n)=>({k:'set',v,e:{o:'+',a:v,b:n}}),T={f:'temperatura'};
return [
{id:'semaforo-ciclo',e:'semaforo',t:'Semáforo que repite su ciclo',d:'Enciende las tres luces por turnos y repite el ciclo.',i:'Secuencia y repetición',
 p:[['vueltas','Ciclos',1,3,2,''],['verde','Tiempo en verde',2,9,5,' s'],['ambar','Tiempo en ámbar',1,3,2,' s'],['rojo','Tiempo en rojo',2,9,4,' s']],
 b:[{k:'rep',n:p('vueltas'),b:[c('encender','verde'),c('esperar',p('verde')),c('encender','ambar'),c('esperar',p('ambar')),c('encender','rojo'),c('esperar',p('rojo'))]}]},
{id:'semaforo-peaton',e:'semaforo',t:'Semáforo con botón para peatones',d:'Sigue en verde hasta que alguien pulsa el botón. Entonces para a los coches.',i:'Repetir mientras se cumpla una condición',
 p:[['pulsa','El botón se pulsa en el segundo',0,8,4,''],['rojo','Tiempo en rojo',2,9,5,' s']],
 b:[c('encender','verde'),{k:'set',v:'espera',e:0},{k:'while',c:{no:{f:'pulsado'}},b:[c('esperar',1),mas('espera',1)]},{k:'say',e:'espera'},c('encender','ambar'),c('esperar',2),c('encender','rojo'),c('esperar',p('rojo')),c('encender','verde')]},
{id:'robot-cuadrado',e:'robot',t:'Robot que recorre un cuadrado',d:'Cuatro lados iguales y cuatro giros: una repetición dentro de otra.',i:'Repeticiones anidadas',
 p:[['lado','Casillas por lado',1,4,3,'']],
 b:[{k:'rep',n:4,b:[{k:'rep',n:p('lado'),b:[c('avanzar')]},c('girar')]}]},
{id:'robot-paredes',e:'robot',t:'Robot que avanza hasta la pared',d:'Avanza mientras tiene sitio, gira al llegar a la pared y cuenta sus pasos.',i:'Sensor, contador y condición',
 p:[['tramos','Tramos',1,4,3,'']],
 b:[{k:'set',v:'pasos',e:0},{k:'rep',n:p('tramos'),b:[{k:'while',c:{f:'libre'},b:[c('avanzar'),mas('pasos',1)]},c('girar')]},{k:'say',e:'pasos'}]},
{id:'termostato-simple',e:'termostato',t:'Termostato sencillo',d:'Cada segundo compara la temperatura con la deseada y enciende o apaga.',i:'Decidir: si… si no…',
 p:[['consigna','Temperatura deseada',17,24,20,' °C'],['inicio','Temperatura inicial',14,26,17,' °C'],['tiempo','Duración',4,20,10,' s']],
 b:[{k:'rep',n:p('tiempo'),b:[{k:'if',c:{o:'<',a:T,b:p('consigna')},b:[c('calentar')],z:[c('enfriar')]},c('esperar',1)]}]},
{id:'termostato-margen',e:'termostato',t:'Termostato con margen',d:'Deja un margen por encima y por debajo para no encender y apagar a cada momento.',i:'Dos decisiones y un dato leído',
 p:[['consigna','Temperatura deseada',17,24,20,' °C'],['margen','Margen',1,3,2,' °C'],['inicio','Temperatura inicial',14,26,17,' °C'],['tiempo','Duración',6,24,16,' s']],
 ed:A=>[{k:'rep',n:A.tiempo,b:[{k:'if',c:{o:'<',a:T,b:A.consigna-A.margen},b:[c('calentar')],z:[]},{k:'if',c:{o:'>',a:T,b:A.consigna+A.margen},b:[c('enfriar')],z:[]},c('esperar',1)]}],   // versión para el editor: misma salida, sin variables
 b:[{k:'set',v:'deseada',e:p('consigna')},{k:'rep',n:p('tiempo'),b:[{k:'set',v:'t',e:T},{k:'if',c:{o:'<',a:'t',b:{o:'-',a:'deseada',b:p('margen')}},b:[c('calentar')]},{k:'if',c:{o:'>',a:'t',b:{o:'+',a:'deseada',b:p('margen')}},b:[c('enfriar')]},c('esperar',1)]}]}
]})();
if(typeof module!=='undefined'&&module.exports)module.exports=BP_PROGRAMAS;
