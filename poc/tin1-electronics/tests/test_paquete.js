"use strict";
/* Paquete y contrato 1.x. El paquete es exactamente motor/, solo crea un nombre, y lo público no desaparece ni cambia.
   `node tests/test_paquete.js --actualizar` añade lo nuevo a tests/datos/contrato_v1.json; nunca quita ni cambia lo que hay. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const base=path.join(__dirname,".."),read=f=>fs.readFileSync(path.join(base,f),"utf8"),{pack,target}=require("../herramientas/empaquetar.js");
const text=fs.readFileSync(target,"utf8");
assert.ok(text===pack(),"el paquete no está al día: node herramientas/empaquetar.js");

// 1. En una página: un solo nombre nuevo, aunque ya existan otros iguales a los de dentro
const page=vm.createContext({E1Solver:"de otro"}),before=Object.keys(page);vm.runInContext(text,page);
assert.deepEqual(Object.keys(page).filter(k=>!before.includes(k)),["EducAppMotor"]);assert.equal(page.E1Solver,"de otro");assert.equal(vm.runInContext("Object.isFrozen(EducAppMotor)",page),true);
const M=require("../paquete/educapp-motor.js");assert.equal(globalThis.EducAppMotor,undefined);
assert.match(M.VERSION,/^1\.\d+\.\d+$/);assert.ok(read("CAMBIOS.md").includes("## "+M.VERSION+" "),"CAMBIOS.md no anota la versión "+M.VERSION);
assert.ok(text.startsWith("/*! EducAppMotor "+M.VERSION+" ")&&text.slice(0,500).includes("CC BY-NC-SA 4.0"));

// 2. La guía: cada ejemplo se ejecuta, y `expresión; // → valor` se comprueba
const same=(a,b,what)=>typeof b==="number"?assert.ok(Math.abs(a-b)<=1e-4*Math.max(1,Math.abs(b)),what+": "+a+" y no "+b):assert.deepEqual(JSON.parse(JSON.stringify(a)),b,what);
let checks=0;const blocks=[...read("GUIA.md").matchAll(/```js\n([\s\S]*?)```/g)].map(m=>m[1]);
const guide=vm.createContext({EducAppMotor:M,__check:(v,want,what)=>{checks++;same(v,want,what);}});
vm.runInContext(blocks.join("\n").replace(/^(.+?);\s*\/\/ → (.+)$/gm,(_,e,v)=>"__check("+e+","+v+","+JSON.stringify(e)+");"),guide);
assert.ok(blocks.length>=5&&checks>=15,"ejemplos de la guía: "+blocks.length+" bloques y "+checks+" valores");
for(const f of fs.readdirSync(base).filter(f=>f.endsWith(".md")))for(const [,link] of read(f).matchAll(/\]\((?!https?:|#)([^)#]+)/g))assert.ok(fs.existsSync(path.join(base,link)),f+" enlaza "+link);

// 3. Contrato 1.x
const SRC={voltage:5,waveform:"dc",frequency:50};
/** Todas las piezas de continua en un circuito, y un programa con todas las funciones. */
const CIRCUIT={name:"Todas las piezas",parts:[["source","F",SRC],["resistor","R1",{resistance:220}],["led","D1",{forwardVoltage:1.8}],["diode","D2",{forwardVoltage:.7}],["resistor","R2",{resistance:1000}],["switch","S1",{closed:true}],["button","P1",{closed:false}],["ldr","LDR1",{illuminance:100}],["ntc","NTC1",{temperature:30}],["voltmeter","V1"],["ammeter","A1"],["potentiometer","POT1",{resistance:10000,position:.25}],["pin","P13",{state:"high"},{pin:"D13"}],["resistor","R3",{resistance:470}],["transistor","Q1",{gain:100}],["motor","M1",{ratedVoltage:6,ratedCurrent:.3}],["supply","B1",{voltage:6}],["servo","SV1"]],
 wires:[["F:0","S1:0"],["S1:1","R1:0"],["R1:1","D1:0"],["D1:1","F:1"],["F:0","D2:0"],["D2:1","R2:0"],["R2:1","A1:0"],["A1:1","F:1"],["F:0","LDR1:0"],["LDR1:1","NTC1:0"],["NTC1:1","F:1"],["V1:0","LDR1:1"],["V1:1","F:1"],["F:0","POT1:0"],["POT1:1","F:1"],["P13:0","R3:0"],["R3:1","Q1:2"],["B1:0","M1:0"],["M1:1","Q1:0"],["Q1:1","F:1"],["B1:1","F:1"],["SV1:0","F:0"],["SV1:1","F:1"],["SV1:2","P13:0"],["P1:0","F:0"],["P1:1","R1:1"]]};
const AC={name:"RLC",parts:[["source","F",{voltage:6,waveform:"ac",frequency:50}],["resistor","R1",{resistance:100}],["inductor","L1",{inductance:.1}],["capacitor","C1",{capacitance:47e-6}]],wires:[["F:0","R1:0"],["R1:1","L1:0"],["L1:1","C1:0"],["C1:1","F:1"]]};
const PROGRAM=`#include <Servo.h>
#define N 3
Servo s; const int T[] = {4, 5, 6}; static long total; float f = 1.5; String txt = "a"; unsigned long t0;
int doble(int x) { return x * 2; }
void setup() {
  Serial.begin(115200); pinMode(13, OUTPUT); pinMode(2, INPUT_PULLUP); s.attach(9); s.write(45); s.writeMicroseconds(1000);
  Serial.println(s.read()); Serial.println(s.readMicroseconds()); Serial.println(s.attached()); s.detach();
  digitalWrite(13, HIGH); analogWrite(5, 64); tone(8, 440); noTone(8); tone(8, 440, 10); delay(2); delayMicroseconds(50); t0 = micros() - millis();
  Serial.println(digitalRead(2)); Serial.println(analogRead(A0));
  for (int i = 0; i < N; i++) { if (i == 1) continue; total += T[i]; } while (total < 20) total++; do { total--; } while (total > 15);
  switch (total) { case 15: Serial.print('q'); break; default: Serial.print("no"); }
  Serial.println(map(5, 0, 10, 0, 100)); Serial.println(constrain(300, 0, 255)); Serial.println(min(2, 3) + max(2, 3)); Serial.println(abs(-4)); Serial.println(sq(5)); Serial.println(round(2.6));
  randomSeed(7); Serial.println(random(100)); Serial.println(random(5, 9)); Serial.println(sqrt(2), 3); Serial.println(pow(2, 10)); Serial.println(sin(1) + cos(1) + tan(1) + atan(1) + atan2(1, 2) + exp(1) + log(2), 3);
  Serial.println(floor(2.7) + ceil(2.1) + fabs(-1.5)); Serial.println(isDigit('7') + isAlpha('b') + isSpace(' ')); Serial.println(lowByte(0x1234) + highByte(0x1234)); Serial.println(bitRead(5, 2) + bit(3));
  byte b = 0; bitSet(b, 1); bitWrite(b, 4, 1); bitClear(b, 1); Serial.println(b, BIN); Serial.println(F("flash")); Serial.write(65); Serial.println(sizeof(T) / sizeof(T[0]));
  txt += 12; txt = txt + 'z' + String(3.14159, 2); txt.toUpperCase(); Serial.println(txt); txt.toLowerCase(); txt.trim(); Serial.println(txt.length() + txt.indexOf("z") + txt.substring(1, 3).toInt());
  Serial.println(txt.startsWith("a") + txt.endsWith("4") + txt.equals("b")); Serial.println(txt.charAt(0)); Serial.println(String("2.5").toFloat()); Serial.println(doble(21)); Serial.println((byte)300 + (5 > 3 ? 1 : 0) + (7 & 3) + (1 << 4) + (~0) + !0);
  Serial.setTimeout(50); Serial.flush();
}
void loop() {
  if (Serial.available()) { Serial.println(Serial.peek()); Serial.println(Serial.read()); Serial.println(Serial.parseInt()); Serial.println(Serial.readStringUntil(';')); Serial.println(Serial.readString()); Serial.flush(); Serial.end(); Serial.begin(9600); Serial.println("fin"); }
}
`;
const round=v=>JSON.parse(JSON.stringify(v,(k,x)=>typeof x==="number"?Number(x.toPrecision(9)):x)),board=M.A1Boards.getBoardProfile("arduino.uno.rev3").profile;
function shape(v){if(v===null||typeof v!=="object")return"valor";if(Array.isArray(v))return v.length&&typeof v[0]==="object"?[shape(v[0])]:"lista";return Object.fromEntries(Object.keys(v).sort().map(k=>[k,shape(v[k])]));}
function describe(){
 const dc=M.E1Circuit.composeCircuit(CIRCUIT),ac=M.E1Circuit.composeCircuit(AC);assert.deepEqual([dc.diagnostics,ac.diagnostics],[[],[]]);
 const checked=M.A1Program.check(PROGRAM);assert.deepEqual(checked.diagnostics,[]);
 const r=M.A1Runtime.create({program:checked.program,board});r.setInput("A0",2);r.advance({micros:3e5});r.send("9-12x;fin");r.advance({micros:3e5});assert.equal(r.status,"running");assert.deepEqual(r.snapshot().diagnostics,[]);
 const link=M.BoardLink.create({circuit:dc.circuit,board}),joined=link.advance(M.A1Runtime.create({program:checked.program,board}),{micros:1000});
 const solved=M.E1Solver.solve(dc.circuit),motor=fs.readdirSync(path.join(base,"motor"),{recursive:true}).filter(f=>f.endsWith(".js")).map(f=>read("motor/"+f.split(path.sep).join("/"))).join("\n");
 const codes=[...motor.matchAll(/(?:code:|stop\((?:"[a-z-]+",)?|\b(?:note|warn|diagnostic|diag|fail|Problem|Fault)\()\s*(?:[\w.=()!]+\?)?("[A-Z][A-Z0-9_]{3,}"(?::"[A-Z][A-Z0-9_]{3,}")?)/g)].flatMap(m=>m[1].replace(/"/g,"").split(":"));
 const {internal,...program}=M.A1Program;assert.ok(internal);
 return{
  funciones:Object.fromEntries(Object.entries({...M,A1Program:program}).filter(([k])=>k!=="VERSION").map(([k,v])=>[k,Object.keys(v).sort()])),
  placa:["advance","micros","pinStates","reset","send","setInput","snapshot","step","takeOutput"].filter(k=>typeof r[k]==="function").concat(["fault","line","status"].filter(k=>k in r)),
  union:Object.keys(link).sort(),
  piezas:Object.fromEntries(Object.entries(M.E1Catalog.CATALOG).map(([k,t])=>[k,{terminales:t.terminals.map(x=>x.name).join(" | "),modelo:t.modelId,modos:[...t.modes].sort(),propiedades:Object.fromEntries(Object.entries(t.properties).map(([p,s])=>[p,s.type+(s.values?": "+s.values.join(", "):"")+(s.unit?" "+s.unit:"")]))}])),
  codigos:[...new Set(codes)].sort(),
  formas:{calculo:shape(solved),comprobacion:shape({...M.A1Program.check("x"),program:null}),avance:shape(r.advance({micros:1})),instantanea:shape({...r.snapshot(),globals:[],locals:[]}),paso:shape(r.step()),union:shape({...joined,result:null})},
  guardado:{esquema:M.E1Circuit.SCHEMA_VERSION,continua:JSON.parse(M.E1Circuit.serializeCircuit(dc.circuit).json),alterna:JSON.parse(M.E1Circuit.serializeCircuit(ac.circuit).json)},
  lecturas:round({continua:solved.components,alterna:M.E1Solver.solve(ac.circuit).components}),
  programa:{fuente:PROGRAM,salida:(()=>{const q=M.A1Runtime.create({program:checked.program,board});q.setInput("A0",2);q.advance({micros:3e5});q.send("9-12x;fin");q.advance({micros:3e5});return q.takeOutput().split("\r\n");})()},
 };
}
/** Lo congelado tiene que seguir ahí, igual. Lo nuevo se admite. */
function kept(old,now,where,missing){
 if(Array.isArray(old)){if(where.endsWith(".salida")){if(JSON.stringify(old)!==JSON.stringify(now))missing.push(where+": cambia la salida");return;}
  for(const x of old)if(typeof x==="object"){kept(x,now[0],where+"[]",missing);}else if(!Array.isArray(now)||!now.includes(x))missing.push(where+": falta "+x);return;}
 if(old&&typeof old==="object"){for(const k of Object.keys(old))if(!now||typeof now!=="object"||!(k in now))missing.push(where+"."+k+": falta");else kept(old[k],now[k],where+"."+k,missing);return;}
 if(typeof old==="string"&&old.startsWith("enum: ")&&typeof now==="string"&&now.startsWith(old+", "))return; // una propiedad con lista de valores puede ganar alguno al final
 if(typeof old==="number"&&typeof now==="number"?Math.abs(old-now)>1e-7*Math.max(1,Math.abs(old)):old!==now)missing.push(where+": era "+old+" y es "+now);
}
const merge=(old,now)=>Array.isArray(old)?(typeof old[0]==="object"?old:[...new Set([...old,...now])]):old&&typeof old==="object"?{...Object.fromEntries(Object.keys(now).map(k=>[k,k in old?merge(old[k],now[k]):now[k]]))}:old;
const file=path.join(__dirname,"datos","contrato_v1.json"),now=describe(),update=process.argv.includes("--actualizar");
const frozen=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,"utf8")):null,missing=[];
if(!frozen&&!update)assert.fail("falta tests/datos/contrato_v1.json");
if(frozen){const {guardado,programa,...rest}=frozen;kept({...rest,programa},{...now,programa:{...now.programa,fuente:programa.fuente}},"contrato",missing);assert.deepEqual(missing,[],"cambios incompatibles con la 1.x");
 // Lo guardado con la 1.0 se abre y da las mismas lecturas; su programa escribe lo mismo
 for(const k of ["continua","alterna"]){const c=M.E1Circuit.deserializeCircuit(JSON.stringify(guardado[k]));assert.ok(c.ok,k);const bad=[];kept(frozen.lecturas[k],round(M.E1Solver.solve(c.circuit).components),"lecturas",bad);assert.deepEqual(bad,[]);}
 const c=M.A1Program.check(programa.fuente);assert.ok(c.ok);const r=M.A1Runtime.create({program:c.program,board});r.setInput("A0",2);r.advance({micros:3e5});r.send("9-12x;fin");r.advance({micros:3e5});assert.deepEqual(r.takeOutput().split("\r\n"),programa.salida);}
if(update){const next=frozen?{...merge(frozen,now),guardado:frozen.guardado,programa:frozen.programa}:now;fs.writeFileSync(file,JSON.stringify(next,null,1)+"\n");console.log("contrato_v1.json actualizado");}
assert.ok(now.codigos.length>150&&Object.keys(now.piezas).length>=17,now.codigos.length+" códigos");
if(!update)assert.deepEqual([now.codigos.filter(c=>!frozen.codigos.includes(c)),Object.keys(now.piezas).filter(c=>!(c in frozen.piezas))],[[],[]],"hay novedades sin anotar: node tests/test_paquete.js --actualizar");

// 4. El ejemplo solo usa el paquete
const example=read("ejemplo/ventilador.js"),html=read("ejemplo/index.html");
assert.deepEqual([...html.matchAll(/src="([^"]+)"/g)].map(m=>m[1]),["../paquete/educapp-motor.js","ventilador.js"]);assert.ok(!/internal|\.cycles|require\(/.test(example));
console.log("PASS: paquete "+M.VERSION+" al día y con un solo nombre, "+checks+" valores de la guía, contrato 1.x ("+now.codigos.length+" códigos y "+Object.keys(now.piezas).length+" piezas) y ejemplo.");
