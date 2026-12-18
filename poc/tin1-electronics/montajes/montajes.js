(function(root){"use strict";
/**
 * Montajes precargados, por asignatura. Son datos: el motor no los conoce.
 * Los valores van en las unidades del banco (Ω, µF, mH, V, Hz, lx, °C); en un LED, su color, y en un contacto, si está cerrado. Los `id` son públicos (?montaje=…): no se cambian ni se borran.
 */
const PRESETS=[
 {id:"tin1-ohm",subject:"TIN1",lab:"Corriente continua",label:"Ley de Ohm · 100 Ω",mode:"dc",frequency:50,sourceVoltage:6,parts:[["resistor","R1",100]],wires:[["SRC:0","R1:0"],["R1:1","SRC:1"]]},
 {id:"tin1-series",subject:"TIN1",lab:"Asociación de resistencias",label:"Resistencias en serie · 100 Ω + 220 Ω",mode:"dc",frequency:50,sourceVoltage:6,parts:[["resistor","R1",100],["resistor","R2",220]],wires:[["SRC:0","R1:0"],["R1:1","R2:0"],["R2:1","SRC:1"]]},
 {id:"tin1-parallel",subject:"TIN1",lab:"Asociación de resistencias",label:"Resistencias en paralelo · 100 Ω ∥ 220 Ω",mode:"dc",frequency:50,sourceVoltage:6,parts:[["resistor","R1",100],["resistor","R2",220]],wires:[["SRC:0","R1:0"],["SRC:0","R2:0"],["R1:1","SRC:1"],["R2:1","SRC:1"]]},
 {id:"tin1-mixed-a",subject:"TIN1",lab:"Asociación de resistencias",label:"Mixto · R1 + (R2 ∥ R3)",mode:"dc",frequency:50,sourceVoltage:6,parts:[["resistor","R1",100],["resistor","R2",220],["resistor","R3",330]],wires:[["SRC:0","R1:0"],["R1:1","R2:0"],["R1:1","R3:0"],["R2:1","SRC:1"],["R3:1","SRC:1"]]},
 {id:"tin1-mixed-b",subject:"TIN1",lab:"Asociación de resistencias",label:"Mixto · (R1 ∥ R2) + R3",mode:"dc",frequency:50,sourceVoltage:6,parts:[["resistor","R1",100],["resistor","R2",220],["resistor","R3",330]],wires:[["SRC:0","R1:0"],["SRC:0","R2:0"],["R1:1","R3:0"],["R2:1","R3:0"],["R3:1","SRC:1"]]},
 {id:"tin2-wave",subject:"TIN2",lab:"Señal alterna y osciloscopio",label:"Onda sinusoidal · carga resistiva",mode:"ac",frequency:50,sourceVoltage:6,parts:[["resistor","R1",100]],wires:[["SRC:0","R1:0"],["R1:1","SRC:1"]]},
 {id:"tin2-rlc-resonance",subject:"TIN2",lab:"Circuito RLC serie",label:"RLC serie · resonancia",mode:"ac",frequency:50.32921210448704,sourceVoltage:6,parts:[["resistor","R1",100],["inductor","L1",100],["capacitor","C1",100]],wires:[["SRC:0","R1:0"],["R1:1","L1:0"],["L1:1","C1:0"],["C1:1","SRC:1"]]},
 {id:"tin2-rlc-inductive",subject:"TIN2",lab:"Circuito RLC serie",label:"RLC serie · comportamiento inductivo",mode:"ac",frequency:100,sourceVoltage:6,parts:[["resistor","R1",100],["inductor","L1",100],["capacitor","C1",100]],wires:[["SRC:0","R1:0"],["R1:1","L1:0"],["L1:1","C1:0"],["C1:1","SRC:1"]]},
 {id:"tin2-rlc-capacitive",subject:"TIN2",lab:"Circuito RLC serie",label:"RLC serie · comportamiento capacitivo",mode:"ac",frequency:25,sourceVoltage:6,parts:[["resistor","R1",100],["inductor","L1",100],["capacitor","C1",100]],wires:[["SRC:0","R1:0"],["R1:1","L1:0"],["L1:1","C1:0"],["C1:1","SRC:1"]]},
 {id:"tin2-rlc-parallel",subject:"TIN2",lab:"Circuito RLC paralelo",label:"RLC paralelo · ramas R, L y C",mode:"ac",frequency:50.32921210448704,sourceVoltage:6,parts:[["resistor","R1",100],["inductor","L1",100],["capacitor","C1",100]],wires:[["SRC:0","R1:0"],["SRC:0","L1:0"],["SRC:0","C1:0"],["R1:1","SRC:1"],["L1:1","SRC:1"],["C1:1","SRC:1"]]},
 {id:"pror-led",subject:"PROR",lab:"LED y resistencia",label:"LED rojo con su resistencia",mode:"dc",frequency:50,sourceVoltage:5,parts:[["resistor","R1",220],["led","D1","rojo"]],wires:[["SRC:0","R1:0"],["R1:1","D1:0"],["D1:1","SRC:1"]]},
 {id:"pror-led-inverso",subject:"PROR",lab:"LED y resistencia",label:"LED al revés: ¿por qué no luce?",mode:"dc",frequency:50,sourceVoltage:5,parts:[["resistor","R1",220],["led","D1","rojo"]],wires:[["SRC:0","R1:0"],["R1:1","D1:1"],["D1:0","SRC:1"]]},
 {id:"pror-led-paralelo",subject:"PROR",lab:"LED y resistencia",label:"Dos LED en paralelo, cada uno con su resistencia",mode:"dc",frequency:50,sourceVoltage:5,parts:[["resistor","R1",220],["resistor","R2",150],["led","D1","rojo"],["led","D2","azul"]],wires:[["SRC:0","R1:0"],["SRC:0","R2:0"],["R1:1","D1:0"],["R2:1","D2:0"],["D1:1","SRC:1"],["D2:1","SRC:1"]]},
 {id:"pror-pulsador",subject:"PROR",lab:"Entradas digitales",label:"Pulsador con resistencia a masa",mode:"dc",frequency:50,sourceVoltage:5,parts:[["button","P1",false],["resistor","R1",10000],["voltmeter","V1"]],wires:[["SRC:0","P1:0"],["P1:1","R1:0"],["R1:1","SRC:1"],["P1:1","V1:0"],["V1:1","SRC:1"]]},
 {id:"pror-ldr",subject:"PROR",lab:"Sensores analógicos",label:"Sensor de luz (LDR) en un divisor",mode:"dc",frequency:50,sourceVoltage:5,parts:[["ldr","LDR1",500],["resistor","R1",10000],["voltmeter","V1"]],wires:[["SRC:0","LDR1:0"],["LDR1:1","R1:0"],["R1:1","SRC:1"],["LDR1:1","V1:0"],["V1:1","SRC:1"]]},
 {id:"pror-ntc",subject:"PROR",lab:"Sensores analógicos",label:"Sensor de temperatura (NTC) en un divisor",mode:"dc",frequency:50,sourceVoltage:5,parts:[["ntc","NTC1",25],["resistor","R1",10000],["voltmeter","V1"]],wires:[["SRC:0","NTC1:0"],["NTC1:1","R1:0"],["R1:1","SRC:1"],["NTC1:1","V1:0"],["V1:1","SRC:1"]]}
];
if(typeof module!=="undefined"&&module.exports)module.exports=PRESETS;
root.ElectronicsMontages=PRESETS;
})(typeof globalThis!=="undefined"?globalThis:this);
