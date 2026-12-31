"use strict";
/* MicroPython para la Raspberry Pi Pico virtual. Referencia: salidas guardadas de MicroPython 1.24.1 real (datos/programas_micropython.json).
   Los pines, el tiempo y los errores se comprueban a mano; la última cifra de un decimal puede cambiar entre versiones de MicroPython. */
const assert=require("node:assert/strict"),M=require("../motor/mp/micropython.js"),E=require("../electronics-model.js"),Programs=require("../programas/pico.js");
const board=require("../motor/a1/placas.js").getBoardProfile("raspberrypi.pico").profile,{casos}=require("./datos/programas_micropython.json");
const load=s=>{const c=M.check(s);assert.ok(c.ok,JSON.stringify(c.diagnostics)+"\n"+s);return M.create({program:c.program,board});},text=r=>Buffer.from(r.takeOutput(),"latin1").toString("utf8");
const run=(s,micros=1e9)=>{const r=load(s);r.advance({micros,maxSteps:3e6});return r;},pin=(r,n)=>r.pinStates().find(p=>p.name===n);
const HEAD="from machine import Pin, ADC\nfrom time import sleep, sleep_ms, ticks_ms, ticks_diff\n";

const PWM_REAL="50 4915 1500005\n1000 32768 499999\n1000 65535 999998\n440 1 35\n8 40000 76296243\n100000 786 120\n2976190 29647 152\n50 4915 1500005 <PWM slice=6 channel=1 invert=0>\n";
// 1. Lo mismo que el MicroPython real
let lines=0;for(const {fuente,salida,error} of casos){
 const c=M.check(fuente);if(!c.ok){assert.ok(error,"se rechaza un programa correcto: "+JSON.stringify(c.diagnostics)+"\n"+fuente);continue;}
 const r=M.create({program:c.program,board});r.advance({micros:1e9,maxSteps:3e6});assert.equal(text(r),salida,fuente);assert.equal(r.status,error?"error":"done",fuente);if(typeof error==="number")assert.equal(r.fault.line,error,fuente);lines+=salida.split("\n").length-1;
}
assert.ok(casos.length>=130&&lines>1500,casos.length+" "+lines);

// 2. Errores: se dicen antes de ejecutar, con su línea y en español
for(const [s,line,code,words] of [
 ["led = Pin(13, Pin.OUT)",1,"NOT_IMPORTED",/from machine import Pin/],["sleep(1)",1,"NOT_IMPORTED",/from time import sleep/],["x = 1\nwhile x > 0\n    x = 0",2,"COLON",/dos puntos.*while/],["if True:\nprint(1)",2,"INDENT",/más sangría/],["x = 1\n  y = 2",2,"INDENT",/demasiada sangría/],
 ["if True:\n\tpass",2,"TAB",/tabulador/],["x = 3\nif x = 3:\n    pass",2,"ASSIGN_CONDITION",/==/],["x = 1\nx++",2,"OTHER_LANGUAGE",/x \+= 1/],["int x = 3",1,"OTHER_LANGUAGE",/no se escribe el tipo/],["digitalWrite(13, 1)",1,"OTHER_LANGUAGE",/Arduino/],["contador = 0\nprint(contadr)",2,"UNKNOWN_NAME",/«contador»/],
 ["print(true)",1,"UNKNOWN_NAME",/True/],["print 3",1,"PRINT",/paréntesis/],["from machine import Timer",1,"MODULE",/Timer no se puede/],["import machine\nmachine.I2C(1)",2,"UNKNOWN_ATTRIBUTE",/I2C no se puede/],["led = PWM(Pin(1))",1,"NOT_IMPORTED",/import PWM/],["analogWrite(3, 5)",1,"OTHER_LANGUAGE",/duty_u16/],["import random",1,"MODULE",/machine y time/],["d = {}",1,"UNSUPPORTED",/diccionarios/],["try:\n    pass\nexcept:\n    pass",1,"UNSUPPORTED",/try/],["año = 3",1,"NAME",/tildes/],["print(“a”)",1,"CHARACTER",/comillas/],
 ["x = (1 + 2",1,"BRACKET",/cerrar/],["x = 'a",1,"STRING",/comillas/],["return 3",1,"RETURN",/función/],["break",1,"LOOP",/repetición/],["def f():\n    x = 1\n  y = 2",3,"INDENT",/sangría/],["print = 3",1,"BUILTIN",/print/],["x = 1 2",1,"EXTRA",/2/],["else:\n    pass",1,"ELSE",/if/],[HEAD+"p = Pin(3, Pin.OUT)\np.onn()",4,"UNKNOWN_ATTRIBUTE",/«\.on»/],["f'{1:.2f}'",1,"UNSUPPORTED",/round/],["x = [i for i in range(3)]",1,"UNSUPPORTED",/append/],["input()",1,"UNSUPPORTED",/input/],
]){const c=M.check(s);assert.equal(c.ok,false,s);const d=c.diagnostics.find(x=>x.severity==="error");assert.deepEqual([d.line,d.code],[line,code],s+" → "+JSON.stringify(d));assert.match(d.message,words,s);assert.ok(d.column>=1);}
for(const [s,code] of [["led.on","NOT_CALLED"],["led == 3","USELESS_COMPARISON"]]){const c=M.check(HEAD+"led = Pin(13, Pin.OUT)\n"+s);assert.ok(c.ok);assert.deepEqual(c.diagnostics.map(d=>[d.code,d.line,d.severity]),[[code,4,"warning"]]);}
for(const [s,line,code,words] of [["Pin(23, Pin.OUT)",3,"PIN",/GP23/],["ADC(Pin(3))",3,"PIN",/GP26, GP27 o GP28/],["Pin(3.5)",3,"PIN",/número del pin/],["x = 'a' + 1",3,"TYPE_ERROR",/str\(número\)/],["Pin(2, Pin.IN)()\nprint(9 // 0)",4,"DIVISION_BY_ZERO",/cero/],["def f():\n    f()\nf()",4,"RECURSION",/sí misma/],["x = 9 ** 99",3,"INT_RANGE",/demasiado grande/],["n = 0\ndef f():\n    n += 1\nf()",5,"LOCAL_ERROR",/global n/],["sleep(-1)",3,"VALUE_ERROR",/negativo/],["def f(a, b):\n    pass\nf(1)",5,"ARGUMENTS",/«b»/],["ADC(26).on()",3,"ATTRIBUTE",/read_u16/],["l = []\nwhile True: l.append(1)",4,"MEMORY",/memoria/]]){const r=run(HEAD+s);assert.equal(r.status,"error",s);assert.deepEqual([r.fault.line,r.fault.code],[line,code],s+" → "+JSON.stringify(r.fault));assert.match(r.fault.message,words);const n=r.micros();r.advance({micros:1000});assert.equal(r.micros(),n);}

// 3. Pines
{let r=run(HEAD+"led = Pin(13, Pin.OUT)\nled.on()\nb = Pin(14, Pin.OUT, value=1)\nb.toggle()\nc = Pin('LED', Pin.OUT)\nc.value(1)\nprint(led.value(), b(), c.value(), Pin(13) is led, led == b, led)\nPin(15, Pin.IN).on()");
 assert.equal(text(r),"1 0 1 True False Pin(GPIO13, mode=OUT)\n");assert.deepEqual([pin(r,"GP13").level,pin(r,"GP14").level,pin(r,"GP15").mode,r.snapshot().led],[1,0,"INPUT",1]);assert.deepEqual(r.snapshot().diagnostics.map(d=>d.code),["NOT_OUTPUT"]);
 r=load(HEAD+"a = Pin(2, Pin.IN, Pin.PULL_UP)\nb = Pin(3, Pin.IN, Pin.PULL_DOWN)\nc = Pin(4, Pin.IN)\nwhile True:\n    print(a.value(), b.value(), c.value())\n    sleep(1)");
 r.advance({micros:5e5});assert.equal(text(r),"1 0 0\n");assert.deepEqual(r.snapshot().diagnostics.map(d=>d.code),["FLOATING"]);const mide=v=>{for(const n of ["GP2","GP3","GP4"])r.setInput(n,v);r.advance({micros:1e6});return text(r).trim();};
 assert.deepEqual([3.3,1.5,.8,1.5,2,null].map(mide),["1 1 1","1 1 1","0 0 0","0 0 0","1 1 1","1 0 0"]);assert.throws(()=>r.setInput("GP23",1),RangeError);assert.throws(()=>r.setInput("GP2",NaN),TypeError);
 // ADC: 12 bits estirados a 16
 r=load(HEAD+"s = ADC(Pin(26))\nwhile True:\n    print(s.read_u16())\n    sleep(1)");const lee=v=>{r.setInput("GP26",v);r.advance({micros:1e6});return Number(text(r));};assert.deepEqual([0,3.3,5,3.3/2,1].map(lee),[0,65535,65535,2048*16+8,1241*16+4]);}

// 3 bis. PWM: valores que da la Pico, calculados con las fórmulas de su puerto de MicroPython (reloj de 125 MHz)
{const PW="from machine import Pin, PWM\nfrom time import sleep\n";let r=run(PW+"for f, d in ((50, 4915), (1000, 32768), (1000, 65535), (440, 1), (8, 40000), (100000, 777), (3000000, 30000)):\n    p = PWM(Pin(13), freq=f, duty_u16=d)\n    print(p.freq(), p.duty_u16(), p.duty_ns())\np.freq(50)\np.duty_ns(1500000)\nprint(p.freq(), p.duty_u16(), p.duty_ns(), p)");
 assert.equal(text(r),PWM_REAL);let p=pin(r,"GP13");assert.ok(p.mode==="OUTPUT"&&Math.abs(p.duty-.075)<1e-4&&p.freq===50&&Math.abs(p.volts-3.3*.075)<1e-3);
 r=run(PW+"a = PWM(Pin(14), freq=1000, duty_u16=20000)\nb = PWM(Pin(15), freq=50, duty_u16=20000)\nprint(a.freq())\nc = PWM(Pin(6))\nc.duty_u16(9)\nsleep(1)\nPin(14).on()\nb.duty_u16(70000)");assert.equal(text(r),"50\n");assert.deepEqual(r.snapshot().diagnostics.map(d=>d.code),["PWM_SHARED","PWM_NO_FREQ","PWM_BUSY","PWM_RANGE"]);assert.equal(pin(r,"GP6").duty,0);
 r=run(PW+"a = PWM(Pin(0), freq=1000, duty_u16=60000)\nb = PWM(Pin(16), freq=1000, duty_u16=100)");assert.deepEqual([r.snapshot().diagnostics[0].code,pin(r,"GP0").duty===pin(r,"GP16").duty],["PWM_TWIN",true]);
 r=run(PW+"a = PWM(Pin('LED'), freq=1000, duty_u16=32768)\nsleep(1)\na.deinit()\nb = PWM(Pin(3), freq=100, duty_u16=100)\nPin(3, Pin.OUT).on()");assert.deepEqual([r.snapshot().led,pin(r,"GP3").duty,pin(r,"GP3").level],[0,null,1]);
 for(const [s,w] of [["PWM(Pin(1), freq=7)",/8 Hz/],["PWM(Pin(1), freq=0)",/mayor que 0/],["PWM(Pin(1), freq=99999999)",/más alta/],["PWM(Pin(1), freq=50).duty_u16(1.5)",/int\(valor\)/],["PWM(Pin(1), brillo=3)",/brillo/],["PWM(Pin(23))",/GP23/]]){r=run(PW+s);assert.equal(r.status,"error",s);assert.match(r.fault.message,w);}}

// 4. Tiempo: esperas exactas, reloj, paso a paso y avance por partes
{let r=load(HEAD+"led = Pin(13, Pin.OUT)\nwhile True:\n    led.toggle()\n    sleep(0.5)");const seen=[];for(let k=0;k<8;k++){r.advance({micros:25e4});seen.push(pin(r,"GP13").level);}assert.deepEqual(seen,[1,1,0,0,1,1,0,0]);
 r=run(HEAD+"t = ticks_ms()\nsleep_ms(250)\nsleep(1)\nprint(ticks_diff(ticks_ms(), t))\nprint(ticks_diff(5, 1073741820))");assert.equal(text(r),"1250\n9\n");assert.equal(r.status,"done");
 const long=HEAD+"n = 0\nfor i in range(300):\n    n += i\n    sleep_ms(3)\n    if n % 7 == 0:\n        print(i, n)";const one=text(run(long)),p=load(long);let parts="";for(let k=0;k<5000&&p.status!=="done";k++){p.advance({micros:777,maxSteps:50+k%90});parts+=text(p);}assert.equal(parts,one);
 r=load("x = 1\nfor i in range(2):\n    x += i\nprint(x)");const path=[];for(let k=0;k<12&&r.status!=="done";k++)path.push(r.step().line);assert.deepEqual(path,[1,2,3,2,3,2,4,4]);assert.equal(text(r),"2\n");
 r=load(HEAD+"sleep(100)\nprint(1)");r.step();r.step();r.step();r.step();r.step();assert.ok(r.micros()>=1e8);
 r=load("while True:\n    pass");const o=r.advance({micros:1e9,maxSteps:1e5});assert.ok(o.behind&&o.steps===1e5&&o.status==="running");r.reset();assert.deepEqual([r.status,r.micros()],["ready",0]);
 r=run("a = 2\nb = 'ñ'\ndef f():\n    pass\nl = [1, 2.5]");assert.deepEqual(r.snapshot().globals.map(v=>[v.name,v.type,v.text]),[["a","int","2"],["b","str","'ñ'"],["l","list","[1, 2.5]"]]);}

// 5. Con el circuito: los ejemplos, con su montaje
{const mount=(id,change)=>{const m=E.buildPreset(id);if(change)change(m);return{m,link:E.link(m,board)};},led=(o,id)=>E.ledState(o.result,{id,type:"led"})!=="off";
 for(const p of Programs.list()){const c=M.check(p.source);assert.deepEqual(c.diagnostics,[],p.id);assert.ok(E.listPresets().some(x=>x.id===p.id),p.id);const r=M.create({program:c.program,board}),{m,link}=mount(p.id);const o=link.advance(r,{micros:2e6});assert.deepEqual([o.status,o.behind,o.diagnostics],["running",false,[]],p.id);const used=r.pinStates().filter(x=>x.used).map(x=>x.name);assert.deepEqual(used.sort(),E.boardPins(m.components).sort(),p.id+": el montaje lleva los pines del programa");}
 let r=load(Programs.get("pico-led").source),{link}=mount("pico-led");assert.deepEqual([5e5,7e5,5e5].map(t=>led(link.advance(r,{micros:t}),"D1")),[true,false,true]);
 r=load(Programs.get("pico-semaforo").source);const sin=mount("pico-semaforo").link,con=mount("pico-semaforo",m=>{m.components.find(c=>c.id==="P1").enabled=true;}).link,luces=o=>["D1","D2","D3"].map(id=>led(o,id));
 assert.deepEqual(luces(sin.advance(r,{micros:3e6})),[true,false,false]);assert.deepEqual([5e5,1e6,2e6,4e6].map(t=>luces(con.advance(r,{micros:t}))),[[true,false,false],[false,true,false],[false,false,true],[true,false,false]]);assert.match(text(r),/^Peatón esperando\n/);
 r=load(Programs.get("pico-pulsador").source);const a=mount("pico-pulsador").link,b=mount("pico-pulsador",m=>{m.components.find(c=>c.id==="P1").enabled=true;}).link;const v=a.advance(r,{micros:1e5}).volts.GP2;assert.ok(Math.abs(v)<1e-6,"PULL_DOWN: "+v);for(let k=0;k<3;k++){assert.ok(Math.abs(b.advance(r,{micros:1e5}).volts.GP2-3.3)<1e-6);a.advance(r,{micros:1e5});}assert.equal(text(r),"Pulsaciones: 1\nPulsaciones: 2\nPulsaciones: 3\n");assert.equal(pin(r,"GP13").level,1);
 r=load(Programs.get("pico-termostato").source);const t=x=>mount("pico-termostato",m=>{m.components.find(c=>c.id==="POT1").value=x;}).link;assert.deepEqual([10,50,90,50].map(x=>{t(x).advance(r,{micros:1e6});return r.snapshot().led;}),[1,1,0,0]);
 // PWM en el circuito: el brillo, la media; el servo, su ángulo, su alimentación y su señal
 const gira=(id,x,fn)=>mount(id,m=>{m.components.find(c=>c.id==="POT1").value=x;if(fn)fn(m);}).link;
 r=load(Programs.get("pico-brillo").source);const mA=[0,25,50,100].map(x=>gira("pico-brillo",x).advance(r,{micros:1e5}).result.components.D1.current.value*1000);[0,1.704,3.409,6.818].forEach((v,i)=>assert.ok(Math.abs(mA[i]-v)<.01,"brillo "+i+": "+mA[i]));
 r=load(Programs.get("pico-servo").source);const ang=[0,50,100].map(x=>gira("pico-servo",x).advance(r,{micros:1e5}));assert.deepEqual(ang.map(o=>[Math.round(o.servos.SV1.angle),o.servos.SV1.powered,o.diagnostics.length]),[[0,true,0],[88,true,0],[180,true,0]]);assert.ok(Math.abs(ang[0].result.components.PINVBUS.current.value)>.009);
 let o=gira("pico-servo",50,m=>{for(const w of m.wires)if(w.a==="PINVBUS:0")w.a="SRC:0";m.components=m.components.filter(c=>c.id!=="PINVBUS");}).advance(r,{micros:1e5});assert.deepEqual([o.servos.SV1.powered,o.diagnostics.map(d=>d.code)],[false,["SERVO_POWER"]]);assert.match(o.diagnostics[0].message,/VBUS/);
 for(const [s,w] of [["freq=1000, duty_u16=30000",/freq\(50\)/],["freq=50, duty_u16=32768",/10 ms/]]){r=load("from machine import Pin, PWM\nfrom time import sleep\np = PWM(Pin(15), "+s+")\nsleep(9)");o=gira("pico-servo",50).advance(r,{micros:1e5});assert.deepEqual([o.servos.SV1.angle,o.diagnostics.map(d=>d.code)],[null,["SERVO_SIGNAL"]]);assert.match(o.diagnostics[0].message,w);}
 // VBUS: 5 V, con aviso si llegan a un pin o si se le pide demasiado
 const vb=(parts,wires)=>E.link({components:[E.makeComponent("pin","PINVBUS"),...parts],wires:wires.map(([a,b])=>({a,b}))},board),res=v=>{const c=E.makeComponent("resistor","R1");c.value=v;return c;},gp=E.makeComponent("pin","PINGP2");
 o=vb([res(1000),gp],[["PINVBUS:0","R1:0"],["R1:1","PINGP2:0"]]).solve(E.handStates([gp]));assert.deepEqual(o.diagnostics.map(d=>d.code),["PIN_OVERVOLTAGE"]);o=vb([res(8)],[["PINVBUS:0","R1:0"],["R1:1","SRC:1"]]).solve([]);assert.deepEqual(o.diagnostics.map(d=>[d.code,/VBUS/.test(d.message)]),[["BOARD_SUPPLY",true]]);
 const read=E.componentReading(o.result,E.makeComponent("pin","PINVBUS"),[{a:"PINVBUS:0",b:"R1:0"}]);assert.ok(Math.abs(read.voltage-5)<1e-9&&Math.abs(read.current-.625)<1e-6,JSON.stringify(read));}

// 6. Texto sin sentido: siempre un resultado, sin excepciones ni bloqueos
{let s=7;const rnd=n=>{s=(s*1103515245+12345)%2147483648;return Math.floor(s/2147483648*n);},P=["while ","x","y","led",".on()",".value(","for ","in ","range(","3","0.5","\n","\n    ","\n        ",":","(",")","[","]","{","}","=","==","+","-","*","//","%","if ","else","elif ","def f(","return ","global ","print(","'","\"","f\"{","}\"","#","\\","not ","and ","True","None","import ","from ","machine","Pin","é","\t",",",";","1e999","0x","lambda ","break","**","<<","sleep(",".","@","\u0000","😀"];let good=0;
 for(let k=0;k<20000;k++){const t=Array.from({length:1+rnd(14)},()=>P[rnd(P.length)]).join(""),c=M.check(t);if(!c.ok){const d=c.diagnostics.find(x=>x.severity==="error");assert.ok(d&&d.message&&d.line>=1&&d.line<=t.split("\n").length,t+JSON.stringify(c.diagnostics));continue;}good++;const r=M.create({program:c.program,board});r.advance({micros:1e6,maxSteps:2e4});r.snapshot();text(r);}
 assert.ok(good>300,String(good));for(const t of ["(".repeat(20000),"[".repeat(9000)+"]".repeat(9000),"not ".repeat(9000)+"1","x="+"-".repeat(30000)+"1"])assert.equal(typeof M.check(t).ok,"boolean");}
assert.throws(()=>M.check(3),TypeError);assert.throws(()=>M.create({program:null,board}),TypeError);assert.throws(()=>M.create({program:M.check("x=1").program,board:require("../motor/a1/placas.js").listBoardProfiles()[0]}),TypeError);
console.log("PASS: MicroPython: "+casos.length+" programas ("+lines+" líneas) como el real, errores, pines, tiempo, PWM, seis ejemplos con su circuito y 20.000 textos sin sentido.");
