"use strict";
/* Motor A1: lectura, comprobación y ejecución de programas de Arduino. La referencia es un ATmega328P emulado (tests/datos). */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const P=require("../motor/a1/programa.js"),R=require("../motor/a1/ejecucion.js"),B=require("../motor/a1/placas.js"),Programs=require("../programas/programas.js");
const board=B.listBoardProfiles()[0],near=(a,b,t,m)=>assert.ok(Math.abs(a-b)<=t,m+": "+a+" y no "+b);
const codes=(src,severity="error")=>P.check(src).diagnostics.filter(d=>d.severity===severity).map(d=>d.code+":"+d.line);
function load(src){const c=P.check(src);assert.ok(c.ok,JSON.stringify(c.diagnostics)+"\n"+src);return R.create({program:c.program,board});}
const wrap=body=>"void setup(){\n"+body+"\n}\nvoid loop(){}";
const output=(src,ms=2000,prepare)=>{const r=load(src);if(prepare)prepare(r);r.advance({micros:ms*1000,maxSteps:1e8});assert.notEqual(r.status,"error",JSON.stringify(r.fault));return r.takeOutput();};
const serial=(body,ms)=>output(wrap("Serial.begin(115200);\n"+body),ms).split("\r\n").slice(0,-1);
const pin=(r,name)=>r.snapshot().pins.find(p=>p.name===name);

// 1. Igual que la placa: programas al azar compilados con avr-gcc
const avr=JSON.parse(fs.readFileSync(path.join(__dirname,"datos","programas_avr.json"),"utf8")).programs;let lines=0;
for(const [i,p] of avr.entries()){
 const got=output(p.source+"void loop(){}",5000).split("\n").slice(0,-1).filter(x=>x.endsWith("\r")).map(x=>x.slice(0,-1).replace(/[\x00-\x1f]/g,"."));
 got.forEach((x,k)=>assert.equal(x,p.output[k],"programa "+i+", línea "+k));assert.equal(got.length,p.output.length);lines+=got.length;
}
assert.ok(avr.length>=10&&lines>400);

// 2. El programa publicado para la placa real también funciona aquí y cumple su protocolo
{
 const text=output(fs.readFileSync(path.join(__dirname,"..","arduino","potentiometer_json_v1.ino"),"utf8"),1050,r=>r.setInput("A0",2.5)).trim().split("\r\n");
 const {parseLine}=require("../arduino-serial.js");assert.equal(text.length,10);for(const l of text)assert.equal(parseLine(l).raw,512);
}

// 3. Pines
{
 let r=load("void setup(){pinMode(13,OUTPUT);}\nvoid loop(){digitalWrite(13,HIGH);delay(1000);digitalWrite(13,LOW);delay(500);}");
 const seen=[];for(let i=0;i<6;i++){const a=r.advance({micros:1e7,stopOnPinChange:true});seen.push([Math.round(a.micros/1000),pin(r,"D13").level]);}
 assert.deepEqual(seen.slice(1),[[0,1],[1000,0],[1500,1],[2500,0],[3000,1]]);assert.equal(seen[0][1],0);
 r=load("int v;void setup(){pinMode(2,INPUT_PULLUP);pinMode(3,INPUT);}\nvoid loop(){v=digitalRead(2)*10+digitalRead(3);}");
 const v=()=>{r.advance({micros:1000});return r.snapshot().globals[0].value;};r.setInput(3,5);assert.equal(v(),11);r.setInput(2,0);assert.equal(v(),1);r.setInput(3,0);assert.equal(v(),0);
 r.setInput(3,2.9);assert.equal(v(),0,"entre 1,5 y 3 V conserva el valor");r.setInput(3,3);assert.equal(v(),1);r.setInput(3,2.3);assert.equal(v(),1);r.setInput(2,null);assert.equal(v(),11);
 assert.deepEqual(r.diagnostics,[]);r.setInput(3,null);v();assert.equal(r.diagnostics[0].code,"FLOATING");
 r=load("int a,b;void setup(){}\nvoid loop(){a=analogRead(A0);b=analogRead(1);}");
 for(const [x,n] of [[0,0],[2.5,512],[5,1023],[7,1023],[-1,0],[4.9,1003]]){r.setInput("A0",x);r.setInput("A1",5-x);r.advance({micros:1000});assert.equal(r.snapshot().globals[0].value,n,x+" V");}
 const pwm=(p,n)=>{const r=load(wrap("analogWrite("+p+","+n+");"));r.advance({micros:1000});return[pin(r,"D"+p).level,pin(r,"D"+p).duty,r.diagnostics.map(d=>d.code)];};
 assert.deepEqual(pwm(9,51),[1,.2,[]]);assert.deepEqual(pwm(9,0),[0,null,[]]);assert.deepEqual(pwm(9,255),[1,null,[]]);assert.deepEqual(pwm(4,100),[0,null,["NOT_PWM"]]);assert.deepEqual(pwm(4,200),[1,null,["NOT_PWM"]]);assert.deepEqual(pwm(9,300)[2],["PWM_RANGE"]);
 r=load(wrap("pinMode(8,OUTPUT);tone(8,440,100);"));r.advance({micros:5e4});assert.equal(pin(r,"D8").tone,440);r.advance({micros:6e4});assert.equal(pin(r,"D8").tone,null);
 r=load(wrap("digitalWrite(7,HIGH);"));r.advance({micros:1000});assert.deepEqual([pin(r,"D7").mode,r.diagnostics[0].code],["INPUT_PULLUP","NOT_OUTPUT"]);
 r=load(wrap("pinMode(40,OUTPUT);"));r.advance({micros:1000});assert.equal(r.diagnostics[0].code,"NO_PIN");
}

// 3 bis. Servo: los mismos pulsos que la biblioteca, de 544 a 2400 µs
{
 const S="#include <Servo.h>\nServo s,t;\n";
 const r=load(S+"int a,b;void setup(){s.attach(9);}\nvoid loop(){for(int i=0;i<=180;i+=45){s.write(i);a=s.read();b=s.readMicroseconds();delay(10);}}");
 const seen=[];r.advance({micros:200});for(let i=0;i<5;i++){const q=pin(r,"D9"),v=Object.fromEntries(r.snapshot().globals.map(g=>[g.name,g.value]));seen.push([v.a,v.b,q.pulse,q.mode]);near(q.duty,q.pulse/20000,1e-12,"pulso cada 20 ms");r.advance({micros:10050});}
 assert.deepEqual(seen,[[0,544,544,"OUTPUT"],[45,1008,1008,"OUTPUT"],[90,1472,1472,"OUTPUT"],[135,1936,1936,"OUTPUT"],[180,2400,2400,"OUTPUT"]]);assert.deepEqual(r.diagnostics,[]);
 assert.equal(r.snapshot().globals.some(g=>g.type==="Servo"),false);
 const end=(body)=>{const r=load(S+wrap(body));r.advance({micros:3000});return[r.diagnostics.map(d=>d.code),pin(r,"D9").pulse,pin(r,"D9").duty];};
 assert.deepEqual(end("s.attach(9);s.write(300);"),[["SERVO_RANGE"],2400,.12]);assert.deepEqual(end("s.attach(9);s.write(1000);"),[[],1000,.05]);assert.deepEqual(end("s.attach(9);"),[[],1502,.0751]);
 assert.deepEqual(end("s.write(90);"),[["SERVO_DETACHED"],null,null]);assert.deepEqual(end("s.attach(9);s.detach();"),[[],null,null]);assert.deepEqual(end("s.write(0);s.attach(9);"),[["SERVO_DETACHED"],544,.0272]);
 assert.deepEqual(end("s.attach(5);t.attach(6);analogWrite(9,100);"),[["SERVO_PWM"],null,null]);
}

// 4. Tiempo y puerto serie
{
 near(Number(serial("delay(250);Serial.println(millis());")[0]),250,1,"delay y millis");near(Number(serial("unsigned long t=micros();delayMicroseconds(700);Serial.println(micros()-t);")[0]),700,12,"delayMicroseconds");
 const r=load(wrap("Serial.begin(9600);for(int i=0;i<100;i++)Serial.print(\"0123456789\");digitalWrite(13,HIGH);"));
 const t=r.advance({micros:5e6,stopOnPinChange:true}).micros/1000;near(t,1000*1000/960-66,12,"1.000 caracteres a 9600 baudios, menos los 65 que esperan");
 const echo=load("void setup(){Serial.begin(9600);}\nvoid loop(){if(Serial.available()){char c=Serial.read();Serial.print(c);}}");assert.equal(echo.send("x"),false,"el puerto aún no está abierto");
 echo.advance({micros:1000});assert.equal(echo.send("Año"),true);echo.advance({micros:1500});assert.equal(echo.takeOutput(),"A","un carácter cada 1,04 ms");echo.advance({micros:1e4});assert.equal(Buffer.from(echo.takeOutput(),"latin1").toString("utf8"),"ño");
 const ask=load("long n;String s;void setup(){Serial.begin(9600);}\nvoid loop(){n=Serial.parseInt();Serial.read();s=Serial.readStringUntil(';');Serial.print(n);Serial.println(s);}");
 ask.advance({micros:1000});ask.send("a-42,hola;");ask.advance({micros:1e5});assert.equal(ask.takeOutput(),"-42hola\r\n");assert.equal(ask.snapshot().reading,true);ask.advance({micros:3e6});assert.equal(ask.takeOutput(),"0\r\n","sin datos, termina al cabo de un segundo");
 const lost=load("void setup(){Serial.begin(9600);delay(500);}\nvoid loop(){Serial.available();}");lost.advance({micros:1e4});lost.send("x".repeat(100));lost.advance({micros:1e6});assert.equal(lost.rx.length,63);assert.equal(lost.diagnostics[0].code,"RX_FULL");
 const mute=load(wrap("Serial.println(1);"));mute.advance({micros:1e4});assert.equal(mute.takeOutput(),"");assert.equal(mute.diagnostics[0].code,"NO_SERIAL");
}

// 5. Un programa sin fin no bloquea, el reloj manda y la parada por error se explica
{
 const r=load(wrap("while(true){}"));const a=r.advance({micros:1e9,maxSteps:1e5});assert.equal(a.behind,true);assert.equal(a.status,"running");assert.ok(r.advance({micros:100}).micros>a.micros);
 const t=process.hrtime.bigint();load("long n;void setup(){}\nvoid loop(){n=n*3+1;if(n%2==0)n/=2;}").advance({micros:1e6,maxSteps:1e8});assert.ok(Number(process.hrtime.bigint()-t)/1e6<800,"un segundo de placa cuesta mucho menos de un segundo");
 for(const [body,code,line] of [["int d=0;\nint x=5/d;","DIVISION_BY_ZERO",3],["int v[3];\nint i=3;\nv[i]=1;","OUT_OF_RANGE",4],["int v[3];int i=-1;\nint x=v[i];","OUT_OF_RANGE",3]]){const r=load(wrap(body));r.advance({micros:1e5});assert.deepEqual([r.status,r.fault.code,r.fault.line],["error",code,line]);const at=r.cycles;r.advance({micros:1e5});assert.equal(r.cycles,at,"parado");r.reset();assert.equal(r.status,"ready");}
 const deep=load("int f(int n){\nreturn f(n+1)+1;\n}\n"+wrap("f(0);"));deep.advance({micros:1e6});assert.equal(deep.fault.code,"STACK_OVERFLOW");
 const s=load("int n=1;\nvoid suma(){\n  n++;\n}\nvoid setup(){\n  suma();\n  delay(1000);\n}\nvoid loop(){\n  n=5;\n}");assert.deepEqual([1,2,3,4,5].map(()=>s.step().line),[6,3,7,10,10]);near(s.cycles/16000,1000,1,"paso a paso salta la espera");
 const w=load(wrap("int suma=0;for(int i=0;i<3;i++){byte doble=i*2;suma+=doble;}suma++;"));const names=()=>w.snapshot().locals.map(v=>v.name+"="+v.value).join();for(let i=0;i<5;i++)w.step();assert.equal(names(),"suma=0,i=0,doble=0");for(let i=0;i<30&&names()!=="suma=6";i++)w.step();assert.equal(names(),"suma=6","al salir del bucle, sus variables desaparecen");
 const same=()=>output("void setup(){Serial.begin(9600);for(int i=0;i<9;i++)Serial.println(random(1000));}\nvoid loop(){}");assert.equal(same(),same(),"el resultado se repite");
}

// 6. Errores y avisos, cada uno en su línea
const L="void loop(){}\n";
for(const [src,want] of [
 ["void setup(){\npinMode(13,OUTPUT)\ndigitalWrite(13,HIGH);\n}\n"+L,["MISSING_SEMICOLON:2"]],["void setup(){\ndigitalwrite(13,HIGH);\nx=1;\n}\n"+L,["UNKNOWN_NAME:2","UNKNOWN_NAME:3"]],
 ["void setup(){}\nvoid Loop(){}",["MISSING_ENTRY:2"]],["void setup(){\nif(true){\n}\nvoid loop(){\n}",["UNCLOSED_BRACE:1"]],["void setup(){\ndigitalWrite(13,HIGH));\n}\n"+L,["UNBALANCED:2"]],["void setup(){}\n}\n"+L,["UNBALANCED:2"]],
 ["#include <Wire.h>\nvoid setup(){}\n"+L,["NO_LIBRARY:1"]],["Servo s;\nvoid setup(){}\n"+L,["UNKNOWN_TYPE:1"]],["#include <Servo.h>\nServo v[2];\nvoid setup(){\nServo s;\nint Servo;\n}\n"+L,["BAD_NAME:5"]],
 ["#include <Servo.h>\nServo v[2];\nServo a=3;\nServo s;\nvoid setup(){\nServo t;\ns.girar(3);\ns.write();\nint x=s;\nSerial.print(s);\n}\n"+L,["UNSUPPORTED:2","TYPE:3","UNSUPPORTED:6","UNKNOWN_NAME:7","ARGUMENTS:8","TYPE:9","TYPE:10"]],["void setup(){\nattachInterrupt(0,0,1);\n}\n"+L,["UNSUPPORTED:2"]],["int *p;\nvoid setup(){}\n"+L,["UNSUPPORTED:1"]],["int m[2][2];\nvoid setup(){}\n"+L,["UNSUPPORTED:1"]],["struct a{};\n",["UNSUPPORTED:1"]],
 ["digitalWrite(13,HIGH);\nvoid setup(){}\n"+L,["OUTSIDE:1"]],["const int A=1;\nvoid setup(){\nA=2;\n}\n"+L,["CONSTANT:3"]],["int f(){\nreturn;\n}\nvoid setup(){\nreturn 1;\n}\n"+L,["RETURN:2","RETURN:5"]],["void setup(){\nint x=1;\nint x=2;\n}\n"+L,["DUPLICATE:3"]],
 ["void setup(){\nint v[2]={1,2,3};\nint w[2];\nw[2]=0;\n}\n"+L,["ARRAY_SIZE:2","OUT_OF_RANGE:4"]],["void setup(){\nString s=5;\nint n=\"3\";\ns=\"a\"+1;\n}\n"+L,["TYPE:2","TYPE:3","TYPE:4"]],["void setup(){\ndelay();\nmap(1,2,3);\n}\n"+L,["ARGUMENTS:2","ARGUMENTS:3"]],
 ["void setup(){\nint x=3,5;\n}\n"+L,["DECIMAL_COMMA:2"]],["void setup(){\nSerial.print(\"hola);\n}\n"+L,["UNCLOSED_TEXT:2"]],["void setup(){\n/* sin cerrar\n}\n"+L,["UNCLOSED_COMMENT:2"]],["void setup(){\nint año=1;\n}\n"+L,["BAD_CHARACTER:2"]],["void setup(){\nSerial.print(“a”);\n}\n"+L,["SMART_QUOTES:2"]],
 ["void setup(){\nbreak;\n}\n"+L,["MISPLACED:2"]],["void setup(){\nswitch(1){case 1:case 1:break;}\n}\n"+L,["CASE:2"]],["void setup(){\nelse{}\n}\n"+L,["ORPHAN_ELSE:2"]],["void setup(){\nint x=millis;\n}\n"+L,["MISSING_PARENTHESES:2"]],["void setup(){\nint x=5/0;\n}\n"+L,["DIVISION_BY_ZERO:2"]],["long v[600];\nvoid setup(){}\n"+L,["MEMORY:1"]],["",["MISSING_ENTRY:1"]],["long v[300];\nlong w[300];\nvoid setup(){}\n"+L,["MEMORY:1"]],
])assert.deepEqual(codes(src),want,src);
assert.deepEqual(codes("void setup(){\ndelay(60*1000);\nint a=40000;\nif(a=3){}\nif(a);\na==3;\nint b=010;\n}\n"+L,"warning"),["OVERFLOW:2","OVERFLOW:3","ASSIGN_IN_CONDITION:4","EMPTY_BODY:5","NO_EFFECT:6","OCTAL:7"]);
assert.match(P.check("void setup(){delay(60*1000);}\n"+L).diagnostics[0].message,/60 \* 1000 son 60000 .* Escribe una L/);
assert.match(P.check("void setup(){digitalwrite(1,1);}\n"+L).diagnostics[0].message,/¿Querías decir «digitalWrite»\? Las mayúsculas importan/);
assert.equal(P.check(null).ok,false);assert.equal(codes("("+"(".repeat(30000))[0].startsWith("TOO"),true);assert.equal(P.check("x".repeat(50000)).diagnostics[0].code,"TOO_LONG");
{ // textos estropeados al azar: siempre un diagnóstico o un programa que se puede ejecutar, nunca una excepción
 let seed=7;const rnd=n=>(seed=(Math.imul(seed,1103515245)+12345)>>>0,Math.floor((seed>>>8)/16777216*n)),src=Programs.list().map(p=>Programs.get(p.id).source);let fine=0;
 for(let i=0;i<3000;i++){let s=src[rnd(src.length)];for(let k=1+rnd(3);k>0;k--){const a=rnd(s.length),b=a+rnd(6);s=rnd(2)?s.slice(0,a)+s.slice(b):s.slice(0,a)+"(){};,=+-*/<>!&|[]\"'0aint".split("")[rnd(26)]+s.slice(a);}
  const c=P.check(s);assert.equal(c.ok,!c.diagnostics.some(d=>d.severity==="error"));assert.ok(c.diagnostics.every(d=>d.line>=1&&d.line<=s.split("\n").length&&d.message));if(c.ok){fine++;const r=R.create({program:c.program,board});r.advance({micros:2e5,maxSteps:2e4});r.snapshot();}}
 assert.ok(fine>300);
}

// 7. Programas de ejemplo
assert.deepEqual(Programs.list().map(p=>p.id),["arduino-parpadeo","arduino-semaforo","arduino-pulsador","arduino-potenciometro","arduino-millis","arduino-ordenes","arduino-luz-nocturna","arduino-servo"],"nombres públicos: no se cambian");
for(const {id} of Programs.list())assert.deepEqual(P.check(Programs.get(id).source).diagnostics,[],id);
{
 const get=id=>load(Programs.get(id).source);let r=get("arduino-semaforo");const lit=()=>["D8","D9","D10"].map(n=>pin(r,n).level).join("");r.advance({micros:2e6});assert.equal(lit(),"100");r.advance({micros:2.5e6});assert.equal(lit(),"010");r.advance({micros:2e6});assert.equal(lit(),"001");
 r=get("arduino-potenciometro");r.setInput("A0",2.5);r.advance({micros:1e5});near(pin(r,"D9").duty,127/255,1e-9,"brillo");assert.equal(r.takeOutput(),"Lectura: 512  Brillo: 127\r\n");
 r=get("arduino-millis");r.advance({micros:1e5});for(let i=0;i<7;i++){r.setInput(2,0);r.advance({micros:3e4});r.setInput(2,null);r.advance({micros:3e4});}assert.ok(r.takeOutput().endsWith("Pulsaciones: 7\r\n"),"no pierde pulsaciones");
 r=get("arduino-ordenes");r.advance({micros:1e5});r.send("A120;\nB300;Z1;");r.advance({micros:5e5});assert.deepEqual(r.takeOutput().trim().split("\r\n").slice(1),["Motor A: 120","Motor B: 255","Orden desconocida"]);near(pin(r,"D5").duty,120/255,1e-9,"motor A");
}
console.log("PASS: A1.2 Arduino virtual: "+avr.length+" programas iguales que en un ATmega328P emulado ("+lines+" líneas), pines, tiempo, puerto serie, errores y 3000 programas estropeados.");
