(()=>{"use strict";
/* Ejemplo de laboratorio ajeno: un ventilador que se pone en marcha con el calor. Solo usa el paquete (EducAppMotor). */
const {E1Circuit,A1Program,A1Runtime,A1Boards,BoardLink}=EducAppMotor;
const $=id=>document.getElementById(id),board=A1Boards.getBoardProfile("arduino.uno.rev3").profile;

const PROGRAMA=`const int SENSOR = A0;
const int AVISO = 8;
const int VENTILADOR = 5;

void setup() {
  pinMode(AVISO, OUTPUT);
  pinMode(VENTILADOR, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int calor = analogRead(SENSOR);          // sube con la temperatura
  int fuerza = map(constrain(calor, 560, 760), 560, 760, 0, 255);
  digitalWrite(AVISO, calor > 760);
  analogWrite(VENTILADOR, fuerza);
  Serial.println(calor);
  delay(250);
}
`;
/** NTC en un divisor hacia A0, LED de aviso en el pin 8 y motor con transistor en el 5. */
const circuito=temperatura=>E1Circuit.composeCircuit({name:"Ventilador automático",
 parts:[["source","F",{voltage:5,waveform:"dc",frequency:50}],["ntc","NTC1",{temperature:temperatura}],["resistor","R1",{resistance:10000}],["pin","PA0",{state:"input"},{pin:"A0"}],
  ["pin","P8",{state:"input"},{pin:"D8"}],["resistor","R2",{resistance:220}],["led","D1",{forwardVoltage:1.8}],
  ["pin","P5",{state:"input"},{pin:"D5"}],["resistor","R3",{resistance:470}],["transistor","Q1",{gain:100}],["motor","M1",{ratedVoltage:6,ratedCurrent:.3}],["supply","PILA",{voltage:6}]],
 wires:[["F:0","NTC1:0"],["NTC1:1","R1:0"],["R1:1","F:1"],["NTC1:1","PA0:0"],["P8:0","R2:0"],["R2:1","D1:0"],["D1:1","F:1"],
  ["P5:0","R3:0"],["R3:1","Q1:2"],["PILA:0","M1:0"],["M1:1","Q1:0"],["Q1:1","F:1"],["PILA:1","F:1"]]}).circuit;

let placa=null,union=null,antes=null,texto="";
function arranca(){
 const r=A1Program.check($("programa").value);
 $("avisos").textContent=r.diagnostics.map(d=>"Línea "+d.line+": "+d.message).join("\n");
 placa=r.ok?A1Runtime.create({program:r.program,board}):null;antes=null;texto="";
}
function ajusta(){const t=Number($("temperatura").value);$("grados").textContent=t+" °C";union=BoardLink.create({circuit:circuito(t),board});}
function fotograma(ahora){
 const micros=antes===null?0:Math.max(0,Math.min(100,ahora-antes))*1000;antes=ahora;
 if(placa){
  const {result,status}=union.advance(placa,{micros});
  if(status==="error"){$("avisos").textContent="Línea "+placa.fault.line+": "+placa.fault.message;placa=null;}
  else{
   const fuerza=result.ok?result.components.M1.voltage.value/6:0,aviso=result.ok&&result.components.D1.current.value>.005;
   $("ventilador").textContent=Math.round(fuerza*100)+" %";$("barra").value=fuerza;$("aviso").textContent=aviso?"encendido":"apagado";
   texto=(texto+placa.takeOutput()).slice(-400);$("serie").textContent=texto.trim().split(/\r?\n/).slice(-4).join("\n");
  }
 }
 requestAnimationFrame(fotograma);
}
$("programa").value=PROGRAMA;$("version").textContent=EducAppMotor.VERSION;
$("temperatura").addEventListener("input",ajusta);$("cargar").addEventListener("click",arranca);
ajusta();arranca();requestAnimationFrame(fotograma);
})();
