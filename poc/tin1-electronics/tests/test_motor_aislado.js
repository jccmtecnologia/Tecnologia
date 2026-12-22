"use strict";
/* El motor es independiente: sin página, red, almacenamiento, reloj ni azar; sin asignaturas; y solo se importa a sí mismo. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const base=path.join(__dirname,".."),dir=path.join(base,"motor");
const files=fs.readdirSync(dir,{recursive:true}).filter(f=>f.endsWith(".js")).map(f=>path.join(dir,f)).sort();
assert.ok(files.length>=3);
for(const f of files){
 const name=path.relative(base,f),code=fs.readFileSync(f,"utf8").replace(/\/\*[\s\S]*?\*\//g,"").replace(/^\s*\/\/.*$/gm,"");
 for(const word of ["document","window","navigator","localStorage","sessionStorage","fetch","XMLHttpRequest","eval","Date"])
  assert.ok(!new RegExp("\\b"+word+"\\b").test(code),name+" usa "+word);
 assert.ok(!/\b(setTimeout|setInterval|requestAnimationFrame)\s*\(/.test(code),name+" usa un temporizador"); // Serial.setTimeout es otra cosa
 assert.ok(!/Math\.random|process\./.test(code),name+" no es determinista");
 assert.ok(!/\b(TIN1|TIN2|PROR|DASP|DSDO|Bachillerato|ESO)\b/.test(code),name+" nombra una asignatura");
 for(const [,target] of code.matchAll(/require\("([^"]+)"\)/g))assert.ok(path.resolve(path.dirname(f),target).startsWith(dir+path.sep),name+" importa "+target);
}
// En el navegador: los archivos del motor, en el orden de la página, bastan para resolver un circuito sin nada más alrededor
const order=[...fs.readFileSync(path.join(base,"index.html"),"utf8").matchAll(/src="(motor\/[^"]+)"/g)].map(m=>m[1]);
assert.deepEqual([...order].sort(),files.map(f=>path.relative(base,f).split(path.sep).join("/")),"la página carga todo el motor");
const alone=vm.createContext({});for(const f of order)vm.runInContext(fs.readFileSync(path.join(base,f),"utf8"),alone);
const value=vm.runInContext(`(()=>{let c=E1Circuit.createCircuit({id:"a",name:"a"}).circuit;
 for(const p of [E1Catalog.build("source","F","Fuente",{voltage:9,waveform:"dc",frequency:50}),E1Catalog.build("resistor","R1","R1",{resistance:450})])c=E1Circuit.addComponent(c,p).circuit;
 c=E1Circuit.connectTerminals(c,"F:0","R1:0").circuit;c=E1Circuit.connectTerminals(c,"R1:1","F:1").circuit;return E1Solver.solve(c).source.current.value})()`,alone);
assert.ok(Math.abs(value-.02)<1e-12);
const led=vm.runInContext(`(()=>{const {program}=A1Program.check("void setup(){pinMode(13,OUTPUT);digitalWrite(13,HIGH);} void loop(){}");
 const r=A1Runtime.create({program,board:A1Boards.listBoardProfiles()[0]});r.advance({micros:1000});return r.snapshot().pins.find(p=>p.name==="D13").level})()`,alone);
assert.equal(led,1);
// E1 y A1 no se conocen entre sí: solo el puente conoce a los dos
for(const f of files){if(f.includes(path.sep+"puente"+path.sep))continue;const code=fs.readFileSync(f,"utf8");assert.ok(!(f.includes(path.sep+"e1"+path.sep)?/\bA1[A-Z]/:/\bE1[A-Z]/).test(code),f+" usa el otro motor");}
console.log("PASS: motor aislado ("+files.length+" archivos) y utilizable sin la página.");
