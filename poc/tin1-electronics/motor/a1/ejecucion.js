(function(root){"use strict";
/**
 * Motor A1 · ejecución de un programa con reloj virtual. No usa el reloj real ni temporizadores: quien lo usa decide cuánto avanza.
 *
 *   const r = A1Runtime.create({program, board});     // program: de A1Program.check
 *   r.advance({micros, maxSteps, stopOnPinChange})    // avanza como mucho ese tiempo virtual; nunca se queda bloqueado
 *   r.step()                                          // hasta la línea siguiente
 *   r.setInput(pin, voltios | null)                   // tensión aplicada a un pin; null, al aire
 *   r.send(texto)                                     // lo que se escribe en el monitor serie hacia la placa
 *   r.pinStates()                                     // solo los pines
 *   r.snapshot()                                      // estado: pines, variables, línea, avisos
 *   r.takeOutput()                                    // texto enviado por el puerto serie desde la última vez
 *
 * También son públicos `status` ("ready", "running" o "error"), `line` y `fault`, el diagnóstico que paró el programa. Lo demás es interno.
 * Los tiempos de cada instrucción son aproximados; los de delay, millis, la conversión analógica y el puerto serie siguen a la placa.
 */
const programs=typeof module!=="undefined"&&module.exports?require("./programa.js"):root.A1Program;
const {WRAP,Fault,bytes}=programs.internal;
const VERSION="1.3.0",BUFFER=64,SRAM=2048,WAIT={},NEVER=Infinity;
const SERVO_MIN=544,SERVO_MAX=2400,SERVO_PERIOD=20000; // microsegundos, los de la biblioteca Servo
const MODES=["INPUT","OUTPUT","INPUT_PULLUP"];

/** Número entero en una base; los negativos, en 32 bits si la base no es 10. */
const integer=(v,base)=>base===10?String(v):(v>>>0).toString(base<2||base>36?10:base).toUpperCase();
/** Decimales como los escribe la placa: suma medio paso y va sacando cifras en 32 bits. */
function decimal(v,digits){
 const f=Math.fround;
 if(Number.isNaN(v))return"nan";if(!Number.isFinite(v))return"inf";if(Math.abs(v)>4294967040)return"ovf";
 let out="";if(v<0){out="-";v=-v;}
 digits=digits<0?2:Math.min(digits,60);let half=.5;for(let i=0;i<digits;i++)half=f(half/10);
 v=f(v+half);let rest=f(v-Math.trunc(v));out+=Math.trunc(v);if(digits)out+=".";
 for(;digits>0;digits--){rest=f(rest*10);const d=Math.trunc(rest);out+=d;rest=f(rest-d);}
 return out;
}
/** Decimales de String(valor, cifras): otra rutina de la placa, que redondea bien pero solo conserva 8 cifras. */
function fixed(v,digits){
 if(!Number.isFinite(v))return Number.isNaN(v)?"NAN":v<0?"-INF":"INF";
 digits=Math.max(0,Math.min(digits,60));const whole=Math.abs(v)>=1?String(Math.trunc(Math.abs(v))).length:0;
 return(v<0||Object.is(v,-0)?"-":"")+Math.abs(whole+digits>8?Number(v.toPrecision(8)):v).toFixed(digits);
}
const text=(v,kind,format)=>kind==="float"?decimal(v,format):kind==="char"?String.fromCharCode(v&255):kind==="int"?integer(v,format):v;
const atol=s=>{const m=/^\s*([+-]?\d+)/.exec(s);return m?Number(BigInt.asIntN(32,BigInt(m[1]))):0;};

/** Funciones de la placa: (r, S, p) → valor. Los argumentos empiezan en S[p]. */
const N=Object.create(null);
const CYCLES={digitalWrite:72,digitalRead:58,pinMode:70,analogRead:1790,analogWrite:90,millis:26,micros:50,map:850,random:1500,print:60,toString:200};
Object.assign(N,{
 pinMode(r,S,p){const pin=r.pin(S[p]);if(!pin)return 0;const mode=S[p+1];if(mode>2){r.warn("BAD_MODE","pinMode solo admite INPUT, OUTPUT o INPUT_PULLUP.");return 0;}
  r.change(pin,{mode:MODES[mode],duty:null,...(mode===2?{level:1}:mode===0?{level:0}:{})});return 0;},
 digitalWrite(r,S,p){const pin=r.pin(S[p]);if(!pin)return 0;
  if(pin.mode!=="OUTPUT")r.warn("NOT_OUTPUT","El pin "+pin.name+" no es una salida. Escribe pinMode("+pin.name.replace(/^D/,"")+", OUTPUT); en setup().",pin.name);
  r.change(pin,{level:S[p+1]?1:0,duty:null,...(pin.mode==="OUTPUT"?{}:{mode:S[p+1]?"INPUT_PULLUP":"INPUT"})});return 0;},
 digitalRead(r,S,p){const pin=r.pin(S[p]);if(!pin)return 0;pin.read=true;return r.digital(pin);},
 analogRead(r,S,p){
  const n=S[p],pin=r.analog[n<14?n:n-14];
  if(!pin){r.warn("NOT_ANALOG","analogRead solo funciona en los pines A0 a A"+(r.analog.length-1)+".",n);return 0;}
  pin.read=true;pin.analog=true;const v=r.volts(pin);
  if(v===null){r.warn("FLOATING","El pin "+pin.name+" está al aire: en una placa real daría valores al azar.",pin.name);return 0;}
  const top=2**pin.adc.resolutionBits;return Math.max(0,Math.min(top-1,Math.floor(v*top/pin.adc.defaultReferenceVoltage+1e-9)));},
 analogWrite(r,S,p){
  const pin=r.pin(S[p]),v=S[p+1];if(!pin)return 0;
  if(v<0||v>255)r.warn("PWM_RANGE","analogWrite admite valores de 0 a 255 y ha recibido "+v+".",pin.name);
  if(v<=0||v===255){r.change(pin,{mode:"OUTPUT",level:v===255?1:0,duty:null});return 0;}
  if(r.servos.size&&(pin.number===9||pin.number===10)){r.warn("SERVO_PWM","Con la biblioteca Servo, los pines 9 y 10 pierden el PWM. Para analogWrite, usa el 3, el 5, el 6 o el 11.",pin.name);r.change(pin,{mode:"OUTPUT",level:v<128?0:1,duty:null});return 0;}
  if(!pin.pwm){r.warn("NOT_PWM","El pin "+pin.name+" no tiene PWM: solo se enciende o se apaga. Usa uno de estos: "+r.pwm+".",pin.name);r.change(pin,{mode:"OUTPUT",level:v<128?0:1,duty:null});return 0;}
  r.change(pin,{mode:"OUTPUT",level:1,duty:v&255});return 0;},
 tone(r,S,p){const pin=r.pin(S[p]);if(!pin)return 0;if(S[p+1]<31)r.warn("TONE_RANGE","tone admite frecuencias desde 31 Hz.",pin.name);
  if(pin.mode!=="OUTPUT")r.change(pin,{mode:"OUTPUT"});r.change(pin,{tone:S[p+1]});pin.toneEnd=S[p+2]?r.cycles+S[p+2]*16000:NEVER;return 0;},
 noTone(r,S,p){const pin=r.pin(S[p]);if(pin)r.change(pin,{tone:null,level:0});return 0;},
 delay(r,S,p){r.sleep(S[p]*16000);return 0;},
 delayMicroseconds(r,S,p){if(S[p]>16383)r.warn("DELAY_RANGE","delayMicroseconds solo es fiable hasta 16383. Para más tiempo, usa delay.");r.sleep(S[p]*16);return 0;},
 millis:r=>Math.floor(r.cycles/16000)%4294967296,
 micros:r=>Math.floor(r.cycles/64)*4%4294967296,
 map(r,S,p){const w=WRAP.long,[x,a,b,c,d]=S.slice(p,p+5),span=w(b-a);
  if(span===0)throw new Fault("DIVISION_BY_ZERO","map() necesita dos valores de origen distintos.");
  return w(Math.trunc(Math.imul(w(x-a),w(d-c))/span)+c);},
 randomSeed(r,S,p){if(S[p])r.seed=S[p]>>>0;return 0;},
 random(r,S,p){ // generador de Park y Miller, el de la placa: sin randomSeed, siempre la misma serie
  const one=S[p+1]===null,a=one?0:S[p],b=one?S[p]:S[p+1];if(one?b===0:a>=b)return a;
  let x=r.seed||123459876;x=16807*(x%127773)-2836*Math.trunc(x/127773);if(x<0)x+=2147483647;r.seed=x;
  return WRAP.long(x%2147483648%WRAP.long(b-a)+a);},
 lowByte:(r,S,p)=>S[p]&255,highByte:(r,S,p)=>S[p]>>>8,
 isDigit:(r,S,p)=>S[p]>=48&&S[p]<=57?1:0,isAlpha:(r,S,p)=>/^[A-Za-z]$/.test(String.fromCharCode(S[p]&65535))?1:0,isSpace:(r,S,p)=>S[p]===32||S[p]>=9&&S[p]<=13?1:0,
 chars(r,S,p){const d=S[p].data,end=d.indexOf(0);return d.slice(0,end<0?d.length:end).map(c=>String.fromCharCode(c&255)).join("");},
 toString:(r,S,p)=>S[p+1]==="float"?fixed(S[p],S[p+2]):text(S[p],S[p+1],S[p+2]),
 print(r,S,p){const t=text(S[p],S[p+1],S[p+2])+(S[p+3]?"\r\n":"");r.transmit(t);return t.length;},
 write(r,S,p){const t=typeof S[p]==="string"?S[p]:String.fromCharCode(S[p]);r.transmit(t);return t.length;},
 serial_begin(r,S,p){if(S[p]<300||S[p]>2e6)r.warn("BAUD","La velocidad "+S[p]+" no es habitual. Lo normal es 9600 o 115200.");r.baud=Math.max(1,S[p]);return 0;},
 serial_end(r){r.baud=0;return 0;},
 serial_available(r){r.listening();return r.rx.length;},
 serial_read(r){r.listening();return r.rx.length?r.rx.shift():-1;},
 serial_peek(r){r.listening();return r.rx.length?r.rx[0]:-1;},
 serial_flush(r){if(r.txEnd>r.cycles)r.sleep(r.txEnd-r.cycles);return 0;},
 serial_setTimeout(r,S,p){r.timeout=S[p]*16000;return 0;},
 serial_readString:r=>r.collect(()=>false),
 serial_readStringUntil:(r,S,p)=>r.collect(c=>c===(S[p]&255)),
 serial_parseInt(r){ // salta lo que no es una cifra; termina en la primera que no lo es, sin gastarla
  const w=r.blocked||(r.blocked={text:"",last:r.cycles});r.listening();
  while(r.rx.length){
   const c=r.rx[0],digit=c>=48&&c<=57;
   if(!digit&&!(c===45&&w.text==="")){if(w.text!==""&&w.text!=="-"){r.blocked=null;return atol(w.text);}w.text="";r.rx.shift();w.last=r.cycles;continue;}
   w.text+=String.fromCharCode(c);r.rx.shift();w.last=r.cycles;
  }
  if(r.cycles-w.last>=r.timeout){r.blocked=null;return atol(w.text);}
  return r.waitInput(w.last+r.timeout);},
 servo_attach(r,S,p){const pin=r.pin(S[p+1]);if(!pin)return 0;const s=r.servo(S[p]);if(s.pin)r.change(s.pin,{pulse:null});s.pin=pin;r.servos.add(s);r.change(pin,{mode:"OUTPUT",level:0,duty:null,pulse:s.us});return 0;},
 servo_detach(r,S,p){const s=r.servo(S[p]);if(s.pin)r.change(s.pin,{pulse:null});s.pin=null;r.servos.delete(s);return 0;},
 servo_write(r,S,p){const v=S[p+1];if(v>=SERVO_MIN)return N.servo_writeMicroseconds(r,S,p);
  if(v<0||v>180)r.warn("SERVO_RANGE","Un servo admite ángulos de 0 a 180 y ha recibido "+v+".");
  return r.moveServo(S[p],SERVO_MIN+Math.trunc(Math.max(0,Math.min(180,v))*(SERVO_MAX-SERVO_MIN)/180));},
 servo_writeMicroseconds(r,S,p){const v=S[p+1];if(v<SERVO_MIN||v>SERVO_MAX)r.warn("SERVO_RANGE","Un servo admite pulsos de "+SERVO_MIN+" a "+SERVO_MAX+" microsegundos y ha recibido "+v+".");return r.moveServo(S[p],Math.max(SERVO_MIN,Math.min(SERVO_MAX,v)));},
 servo_read:(r,S,p)=>Math.trunc((r.servo(S[p]).us+1-SERVO_MIN)*180/(SERVO_MAX-SERVO_MIN)),servo_readMicroseconds:(r,S,p)=>r.servo(S[p]).us,servo_attached:(r,S,p)=>r.servo(S[p]).pin?1:0,
 string_length:(r,S,p)=>S[p].length,string_charAt:(r,S,p)=>S[p+1]<S[p].length?WRAP.char(S[p].charCodeAt(S[p+1])):0,
 string_toInt:(r,S,p)=>atol(S[p]),string_toFloat:(r,S,p)=>Math.fround(parseFloat(S[p])||0),
 string_indexOf:(r,S,p)=>S[p].indexOf(S[p+1],S[p+2]||0),
 string_substring(r,S,p){let a=S[p+1],b=S[p+2]===null?S[p].length:S[p+2];if(a>b)[a,b]=[b,a];return S[p].slice(a,b);},
 string_startsWith:(r,S,p)=>S[p].startsWith(S[p+1])?1:0,string_endsWith:(r,S,p)=>S[p].endsWith(S[p+1])?1:0,string_equals:(r,S,p)=>S[p]===S[p+1]?1:0,
 string_trim:(r,S,p)=>S[p].replace(/^[\s]+|[\s]+$/g,""),string_toUpperCase:(r,S,p)=>S[p].replace(/[a-z]+/g,x=>x.toUpperCase()),string_toLowerCase:(r,S,p)=>S[p].replace(/[A-Z]+/g,x=>x.toLowerCase()),
});
for(const n of ["sqrt","sin","cos","tan","atan","exp","log","floor","ceil"])N[n]=(r,S,p)=>Math.fround(Math[n](S[p]));
N.fabs=(r,S,p)=>Math.abs(S[p]);for(const n of ["pow","atan2"])N[n]=(r,S,p)=>Math.fround(Math[n](S[p],S[p+1]));

class Runtime{
 constructor(program,board){this.program=program;this.board=board;this.inputs=new Map();this.reset();}
 /** Como el botón de la placa: borra las variables y vuelve a setup(). Lo conectado a los pines sigue conectado. */
 reset(){
  this.cycles=0;this.wake=0;this.status="ready";this.fault=null;this.line=0;this.steps=0;this.halted=false;this.seed=1;this.blocked=null;this.diagnostics=[];this.said=new Set();
  this.baud=0;this.servos=new Set();this.servoList=new Map();this.tx="";this.txEnd=0;this.rx=[];this.arriving=[];this.timeout=16e6;
  this.G=new Array(this.program.globals.length).fill(undefined);this.S=[];this.sp=0;this.base=0;this.pc=0;this.frames=[];this.ram=this.program.memory;this.changed=false;
  this.pins=this.board.pins.map(p=>({name:p.name,number:p.number,pwm:p.capabilities.includes("pwm-output"),adc:p.adc||null,led:Boolean(p.builtInLed),mode:"INPUT",set:false,level:0,duty:null,tone:null,pulse:null,toneEnd:NEVER,read:false,analog:false,last:0}));
  this.byNumber=new Map(this.pins.map(p=>[p.number,p]));this.analog=this.pins.filter(p=>p.adc);this.pwm=this.pins.filter(p=>p.pwm).map(p=>p.name.replace(/^D/,"")).join(", ");
  return this;
 }
 // --- Pines
 pin(n){const p=this.byNumber.get(n);if(!p)this.warn("NO_PIN","Esta placa no tiene el pin "+n+".",n);return p||null;}
 change(pin,next){
  pin.set=true;
  if(next.level!==undefined||next.duty!==undefined)if(pin.tone!==null&&next.tone===undefined)next={...next,tone:null};
  for(const k in next)if(pin[k]!==next[k]){pin[k]=next[k];this.changed=true;}
  if(this.baud&&pin.number<2)this.warn("SERIAL_PIN","Los pines 0 y 1 son los del puerto serie: si usas Serial, elige otros.",pin.name);
 }
 /** Tensión en un pin de entrada, o null si está al aire. */
 volts(pin){
  if(pin.mode==="OUTPUT")return pin.level?this.board.logicVoltage.value:0;
  const v=this.inputs.get(pin.number);if(v!==undefined)return v;
  return pin.mode==="INPUT_PULLUP"?this.board.logicVoltage.value:null;
 }
 digital(pin){ // por debajo del 30 % es LOW, por encima del 60 % es HIGH; entre medias conserva el valor anterior
  const v=this.volts(pin),top=this.board.logicVoltage.value;
  if(v===null){this.warn("FLOATING","El pin "+pin.name+" está al aire: en una placa real daría HIGH o LOW al azar. Usa INPUT_PULLUP o una resistencia.",pin.name);return 0;}
  if(v>=.6*top)pin.last=1;else if(v<=.3*top)pin.last=0;return pin.last;
 }
 setInput(pin,volts){
  const p=this.pins.find(x=>x.name===pin||x.number===pin);if(!p)throw new RangeError("No existe el pin "+pin+".");
  if(volts===null)this.inputs.delete(p.number);else if(Number.isFinite(volts))this.inputs.set(p.number,volts);else throw new TypeError("La tensión debe ser un número o null.");
 }
 servo(id){if(!this.servoList.has(id))this.servoList.set(id,{pin:null,us:1502});return this.servoList.get(id);}
 moveServo(id,us){const s=this.servo(id);s.us=us;if(s.pin)this.change(s.pin,{pulse:us});else this.warn("SERVO_DETACHED","El servo no está conectado a ningún pin: falta .attach(pin); en setup().",id);return 0;}
 // --- Tiempo y puerto serie
 sleep(cycles){this.wake=this.cycles+cycles;}
 byteTime(){return Math.round(16e6*10/this.baud);}
 /** Cada carácter tarda lo que marca la velocidad. Si se llena la memoria de salida, el programa espera. */
 transmit(t){
  if(!this.baud){if(t)this.warn("NO_SERIAL","Falta Serial.begin(9600); en setup(): no se envía nada.");return;}
  const each=this.byteTime();this.txEnd=Math.max(this.txEnd,this.cycles)+t.length*each;this.cycles+=t.length*80;
  this.tx+=t;if(this.tx.length>200000)this.tx=this.tx.slice(-100000);
  const room=this.txEnd-(BUFFER+1)*each;if(room>this.cycles)this.sleep(room-this.cycles);
 }
 send(t){
  if(!this.baud)return false;
  const each=this.byteTime();let at=Math.max(this.cycles,this.arriving.length?this.arriving[this.arriving.length-1][0]:0);
  for(const c of bytes(String(t))){at+=each;this.arriving.push([at,c.charCodeAt(0)]);}
  if(this.blocked&&this.arriving.length)this.wake=Math.min(this.wake,this.arriving[0][0]);
  return true;
 }
 listening(){
  if(!this.baud)this.warn("NO_SERIAL","Falta Serial.begin(9600); en setup(): no se recibe nada.");
  while(this.arriving.length&&this.arriving[0][0]<=this.cycles){
   const c=this.arriving.shift()[1];
   if(this.rx.length<BUFFER-1)this.rx.push(c);else this.warn("RX_FULL","Se han perdido datos: el programa no lee el puerto serie a tiempo y solo caben "+(BUFFER-1)+" caracteres en espera.");
  }
 }
 waitInput(limit){this.wake=Math.max(this.cycles+1,Math.min(limit,this.arriving.length?this.arriving[0][0]:NEVER));return WAIT;}
 collect(ends){
  const w=this.blocked||(this.blocked={text:"",last:this.cycles});this.listening();
  while(this.rx.length){const c=this.rx.shift();w.last=this.cycles;if(ends(c)){this.blocked=null;return w.text;}w.text+=String.fromCharCode(c);}
  if(this.cycles-w.last>=this.timeout){this.blocked=null;return w.text;}
  return this.waitInput(w.last+this.timeout);
 }
 takeOutput(){const t=this.tx;this.tx="";return t;}
 // --- Avisos
 warn(code,message,about=""){const key=code+":"+about;if(this.said.has(key))return;this.said.add(key);this.diagnostics.push({code,message,severity:"warning",line:this.line});}
 stop(code,message){this.status="error";this.fault={code,message,severity:"error",line:this.line};this.diagnostics.push(this.fault);}
 // --- Máquina
 /** Avanza hasta `limit` ciclos, `steps` instrucciones o, con `byLine`, la línea siguiente. */
 run(limit,steps,byLine,onChange){
  const code=this.program.code,S=this.S,G=this.G;let {sp,base,pc}=this,left=steps,halt=false,started=!this.halted;
  if(this.status==="error")return;this.halted=false;
  this.status="running";this.changed=false;
  try{
   while(left>0&&!halt){
    left--;
    if(this.wake>this.cycles){if(this.wake>limit){this.cycles=Math.max(this.cycles,limit);break;}this.cycles=this.wake;}
    if(this.cycles>=limit)break;
    const i=code[pc++];this.cycles+=2;
    switch(i[0]){
     case 0:S[sp++]=i[1];break;
     case 1:S[sp++]=G[i[1]];break;
     case 2:G[i[1]]=S[--sp];break;
     case 3:S[sp++]=S[base+i[1]];break;
     case 4:S[base+i[1]]=S[--sp];break;
     case 5:{const k=S[--sp],a=S[sp-1];if(k<0||k>=a.data.length)throw outside(a,k);S[sp-1]=a.data[k];break;}
     case 6:{const v=S[--sp],k=S[--sp],a=S[sp-1];if(k<0||k>=a.data.length)throw outside(a,k);a.data[k]=v;S[sp-1]=v;break;}
     case 7:{
      const h=i[1];let old,now;
      if(h.where==="i"){const k=S[--sp],a=S[sp-1];if(k<0||k>=a.data.length)throw outside(a,k);old=a.data[k];now=a.data[k]=h.wrap(old+h.delta);S[sp-1]=h.prefix?now:old;}
      else{if(h.where==="g"){old=G[h.slot];now=G[h.slot]=h.wrap(old+h.delta);}else{old=S[base+h.slot];now=S[base+h.slot]=h.wrap(old+h.delta);}S[sp++]=h.prefix?now:old;}
      this.cycles+=i[2];break;}
     case 8:sp--;S[sp-1]=i[1](S[sp-1],S[sp]);this.cycles+=i[2];break;
     case 9:S[sp-1]=i[1](S[sp-1]);this.cycles+=i[2];break;
     case 10:pc=i[1];break;
     case 11:if(!S[--sp])pc=i[1];break;
     case 12:if(S[--sp])pc=i[1];break;
     case 13:{
      const f=i[1],n=f.params.length;this.ram+=f.bytes+4;
      if(this.ram>SRAM)throw new Fault("STACK_OVERFLOW","La memoria se ha llenado: «"+f.name+"()» se llama a sí misma demasiadas veces.");
      this.frames.push([pc,base,f]);base=sp-n;for(let k=n;k<f.slots;k++)S[base+k]=undefined;sp=base+f.slots;pc=f.start;this.cycles+=8;break;}
     case 14:{const v=S[sp-1],[back,old,f]=this.frames.pop();this.ram-=f.bytes+4;sp=base;S[sp++]=v;base=old;pc=back;this.cycles+=8;break;}
     case 15:{
      const p=sp-i[2],v=N[i[1]](this,S,p);
      if(v===WAIT){pc--;this.cycles-=2;break;}
      sp=p;S[sp++]=v;this.cycles+=CYCLES[i[1]]||20;
      if(onChange&&this.changed)halt=true;
      break;}
     case 16:sp--;break;
     case 17:S[sp]=S[sp-1];sp++;break;
     case 18:this.cycles-=2;if(byLine&&started){pc--;halt=true;this.line=i[1];this.halted=true;break;}started=true;this.line=i[1];break;
     case 19:{const h=i[1],data=new Array(h.size).fill(h.empty);for(let k=0;k<i[2];k++)data[k]=S[sp-i[2]+k];sp-=i[2];S[sp++]={type:h.ty,data};break;}
     case 20:for(let k=i[1];k<i[2];k++)S[base+k]=undefined;this.cycles-=2;break;
     case 21:S[sp]=S[sp-2];S[sp+1]=S[sp-1];sp+=2;break;
    }
   }
  }catch(e){if(!(e instanceof Fault))throw e;this.stop(e.code,e.message);}
  this.steps+=steps-left;this.sp=sp;this.base=base;this.pc=pc;
  for(const p of this.pins)if(p.tone!==null&&p.toneEnd<=this.cycles)p.tone=null;
 }
 /** Avanza `micros` de tiempo virtual. `behind` es true si se agotaron las instrucciones antes de llegar. */
 advance({micros,maxSteps=2e6,stopOnPinChange=false}={}){
  if(!(micros>=0))throw new TypeError("Indica cuántos microsegundos avanzar.");
  const target=this.cycles+micros*16,before=this.steps;this.run(target,maxSteps,false,stopOnPinChange);
  return{status:this.status,micros:this.cycles/16,steps:this.steps-before,pinChange:this.changed,behind:this.status!=="error"&&this.cycles<target};
 }
 /** Ejecuta hasta la línea siguiente. Las esperas (delay) se saltan: el reloj virtual avanza de golpe. */
 step(){this.run(Infinity,1e6,true,false);return{status:this.status,micros:this.cycles/16,line:this.line};}
 /** Estado de los pines, sin el resto de `snapshot`. `duty` es la parte del tiempo en HIGH (PWM o pulsos de un servo); `pulse`, en µs. */
 pinStates(){
  return this.pins.map(p=>({name:p.name,number:p.number,mode:p.mode,used:p.set||p.read,analog:p.analog,pwm:p.pwm,level:p.mode==="OUTPUT"?p.level:p.mode==="INPUT_PULLUP"?1:0,duty:p.pulse!==null?p.pulse/SERVO_PERIOD:p.duty===null?null:p.duty/255,tone:p.tone,pulse:p.pulse,volts:this.volts(p)}));
 }
 /** Reloj de la placa en microsegundos. */
 micros(){return this.cycles/16;}
 snapshot(){
  const show=(v,g)=>({name:g.name,type:g.type||g.ty,value:v&&v.data?v.data.slice():v}),f=this.frames[this.frames.length-1];
  const locals=f?f[2].names.map((g,k)=>g&&this.S[this.base+k]!==undefined?show(this.S[this.base+k],g):null).filter(Boolean):[];
  return{status:this.status,micros:this.cycles/16,line:this.line,function:f?f[2].name:null,fault:this.fault,waiting:this.wake>this.cycles,sending:this.txEnd>this.cycles,reading:Boolean(this.blocked),baud:this.baud,
   pins:this.pinStates(),
   globals:this.program.globals.map((g,k)=>g.name&&!g.constant&&g.type!=="Servo"&&this.G[k]!==undefined?show(this.G[k],g):null).filter(Boolean),locals,diagnostics:this.diagnostics.slice()};
 }
}
const outside=(a,k)=>new Fault("OUT_OF_RANGE","Posición "+k+" fuera de la tabla, que va de la 0 a la "+(a.data.length-1)+". En una placa real se estropearían otras variables.");
function create({program,board}={}){
 if(!program||!Array.isArray(program.code))throw new TypeError("Falta un programa comprobado con A1Program.check.");
 if(!board||!Array.isArray(board.pins))throw new TypeError("Falta el perfil de la placa.");
 if(board.architecture!==undefined&&board.architecture!=="AVR")throw new TypeError("A1 ejecuta programas de Arduino Uno: la Raspberry Pi Pico se programa con MicroPython.");
 return new Runtime(program,board);
}
const api={VERSION,create};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.A1Runtime=api;
})(typeof globalThis!=="undefined"?globalThis:this);
