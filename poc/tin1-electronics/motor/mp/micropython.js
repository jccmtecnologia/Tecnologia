(function(root){"use strict";
/**
 * MicroPython para la Raspberry Pi Pico virtual: comprueba y ejecuta la parte del lenguaje que se usa en el aula, con reloj virtual.
 * No usa el reloj real ni temporizadores. Escrito desde cero: no contiene código de MicroPython.
 *
 *   const {ok, program, diagnostics} = MicroPython.check(texto);    // cada diagnóstico lleva line, column, code, severity y message
 *   const r = MicroPython.create({program, board});                 // board: el perfil raspberrypi.pico
 *
 * `r` se maneja como el de A1Runtime: advance, step, setInput, pinStates, snapshot, takeOutput, reset, micros, status, line y fault.
 * `status` puede ser además "done": el programa ha llegado al final y los pines se quedan como estaban.
 * Los decimales son de 32 bits y se escriben con 7 cifras, como en la Pico. Los enteros llegan a 2^53; más allá se para y se explica.
 * Los tiempos de cada instrucción son aproximados; los de sleep y ticks siguen al reloj de la placa.
 */
const VERSION="1.3.0",MAX_SOURCE=40000,DEEP=60,MAX_LIST=20000,MAX_TEXT=20000;
class Bad extends Error{constructor(line,column,code,message){super(message);Object.assign(this,{line,column,code});}}
class Fault extends Error{constructor(code,message){super(message);this.code=code;}}

/* ---------- valores ----------
   Entero: número de JavaScript. Decimal: F. Texto, true, false y null, tal cual. Lista y tupla: {k, a}. El resto lleva también su clase en k. */
class F{constructor(v){this.v=Math.fround(v);}}
const isF=x=>x instanceof F,isInt=x=>typeof x==="number",isNum=x=>isInt(x)||isF(x)||typeof x==="boolean",isSeq=x=>x!==null&&typeof x==="object"&&(x.k==="list"||x.k==="tuple");
const num=x=>isF(x)?x.v:Number(x);
const typeOf=x=>x===null?"NoneType":typeof x==="boolean"?"bool":isInt(x)?"int":isF(x)?"float":typeof x==="string"?"str":x.k==="pin"?"Pin":x.k==="adc"?"ADC":x.k==="pwm"?"PWM":x.k==="list"||x.k==="tuple"||x.k==="range"||x.k==="module"?x.k:x.k==="class"?"type":"function";
const NAMES={NoneType:"None (nada)",bool:"un valor lógico",int:"un número entero",float:"un número decimal",str:"un texto",list:"una lista",tuple:"una tupla",range:"un range",Pin:"un pin",ADC:"una entrada analógica",PWM:"una salida PWM",module:"un módulo",type:"una clase",function:"una función"};
const kind=x=>NAMES[typeOf(x)];
const whole=n=>{if(!Number.isSafeInteger(n))throw new Fault("INT_RANGE","El número es demasiado grande para esta placa virtual.");return n===0?0:n;};
function showFloat(v){
 if(Number.isNaN(v))return"nan";if(!Number.isFinite(v))return v>0?"inf":"-inf";if(v===0)return Object.is(v,-0)?"-0.0":"0.0";
 let [m,e]=v.toExponential(6).split("e");e=Number(e);const trim=s=>s.includes(".")?s.replace(/\.?0+$/,""):s;
 if(e<-4||e>=7)return trim(m)+"e"+(e<0?"-":"+")+String(Math.abs(e)).padStart(2,"0");
 const s=trim(v.toFixed(Math.max(0,6-e)));return s.includes(".")?s:s+".0";
}
const quote=s=>{const q=s.includes("'")&&!s.includes('"')?'"':"'";return q+s.replace(/\\/g,"\\\\").replace(/\n/g,"\\n").replace(/\r/g,"\\r").replace(/\t/g,"\\t").split(q).join("\\"+q)+q;};
const repr=(x,deep=0)=>typeof x==="string"?quote(x):str(x,deep);
function str(x,deep=0){
 if(x===null)return"None";if(x===true)return"True";if(x===false)return"False";if(isInt(x))return String(x);if(isF(x))return showFloat(x.v);if(typeof x==="string")return x;
 if(deep>20)return"...";
 if(x.k==="list")return"["+x.a.map(y=>repr(y,deep+1)).join(", ")+"]";if(x.k==="tuple")return"("+x.a.map(y=>repr(y,deep+1)).join(", ")+(x.a.length===1?",":"")+")";
 if(x.k==="range")return"range("+x.a+", "+x.b+(x.s===1?"":", "+x.s)+")";if(x.k==="pin")return pinText(x);
 return x.k==="fn"?"<function "+x.f.name+">":x.k==="class"?"<class '"+x.name+"'>":x.k==="module"?"<module '"+x.name+"'>":x.k==="adc"?"<ADC channel="+(x.pin.number-26)+">":x.k==="pwm"?"<PWM slice="+x.u.slice.n+" channel="+x.u.n+" invert=0>":"<function>";
}
const pinText=x=>"Pin("+(x.p.name==="LED"?"LED":"GPIO"+x.p.number)+", mode="+(x.p.mode==="OUTPUT"?"OUT":"IN")+(x.p.mode==="INPUT_PULLUP"?", pull=PULL_UP":x.p.mode==="INPUT_PULLDOWN"?", pull=PULL_DOWN":"")+")";
const truth=x=>x===null?false:typeof x==="boolean"?x:isInt(x)?x!==0:isF(x)?x.v!==0:typeof x==="string"?x!=="":isSeq(x)?x.a.length>0:x.k==="range"?span(x)>0:true;
const span=r=>Math.max(0,Math.ceil((r.b-r.a)/r.s));
function equal(a,b){
 if(isNum(a)&&isNum(b))return num(a)===num(b);
 if(isSeq(a)&&isSeq(b)&&a.k===b.k)return a.a.length===b.a.length&&a.a.every((x,i)=>equal(x,b.a[i]));
 if(a&&b&&a.k==="range"&&b.k==="range")return a.a===b.a&&a.b===b.b&&a.s===b.s;
 return a===b;
}
const mixed=(op,a,b)=>new Fault("TYPE_ERROR",(op==="+"&&(typeof a==="string"||typeof b==="string")?"No se puede unir "+kind(a)+" con "+kind(b)+". Para unir un número a un texto, escribe str(número).":"No se puede hacer «"+op+"» entre "+kind(a)+" y "+kind(b)+"."));
const zero=()=>new Fault("DIVISION_BY_ZERO","No se puede dividir entre cero.");
const repeat=(s,n)=>{n=Math.max(0,num(n));const size=(typeof s==="string"?s.length:s.a.length)*n;if(size>MAX_TEXT)throw new Fault("MEMORY","No cabe en la memoria de la placa.");return typeof s==="string"?s.repeat(n):{k:s.k,a:Array.from({length:size},(_,i)=>s.a[i%s.a.length])};};
/** Operaciones con dos valores. En los números, el resultado es decimal si lo es alguno de los dos. */
const BIN={
 "+"(a,b){if(isNum(a)&&isNum(b))return isF(a)||isF(b)?new F(Math.fround(num(a))+Math.fround(num(b))):whole(num(a)+num(b));
  if(typeof a==="string"&&typeof b==="string"){if(a.length+b.length>MAX_TEXT)throw new Fault("MEMORY","El texto no cabe en la memoria de la placa.");return a+b;}if(isSeq(a)&&isSeq(b)&&a.k===b.k)return{k:a.k,a:[...a.a,...b.a]};throw mixed("+",a,b);},
 "-"(a,b){if(isNum(a)&&isNum(b))return isF(a)||isF(b)?new F(Math.fround(num(a))-Math.fround(num(b))):whole(num(a)-num(b));throw mixed("-",a,b);},
 "*"(a,b){if(isNum(a)&&isNum(b))return isF(a)||isF(b)?new F(Math.fround(num(a))*Math.fround(num(b))):whole(num(a)*num(b));
  if((typeof a==="string"||isSeq(a))&&isNum(b)&&!isF(b))return repeat(a,b);if((typeof b==="string"||isSeq(b))&&isNum(a)&&!isF(a))return repeat(b,a);throw mixed("*",a,b);},
 "/"(a,b){if(!isNum(a)||!isNum(b))throw mixed("/",a,b);if(num(b)===0)throw zero();return new F(Math.fround(num(a))/Math.fround(num(b)));},
 "//"(a,b){if(!isNum(a)||!isNum(b))throw mixed("//",a,b);if(num(b)===0)throw zero();if(isF(a)||isF(b))return floatDivmod(a,b)[0];const q=Math.trunc(num(a)/num(b)),r=num(a)%num(b);return whole(r!==0&&(r<0)!==(num(b)<0)?q-1:q);},
 "%"(a,b){if(typeof a==="string")throw new Fault("TYPE_ERROR","Aquí no se puede dar formato con %. Usa str() o un texto con f delante: f\"{valor}\".");if(!isNum(a)||!isNum(b))throw mixed("%",a,b);if(num(b)===0)throw zero();if(isF(a)||isF(b))return floatDivmod(a,b)[1];const r=num(a)%num(b);return whole(r!==0&&(r<0)!==(num(b)<0)?r+num(b):r);},
 "**"(a,b){if(!isNum(a)||!isNum(b))throw mixed("**",a,b);const x=num(a),y=num(b);if(!isF(a)&&!isF(b)&&y>=0)return whole(x**y);if(x===0&&y<0)throw zero();const v=Math.fround(x)**Math.fround(y);if(Number.isNaN(v))throw new Fault("MATH","Esa potencia no da un número real.");return new F(v);},
 "&":(a,b)=>bits("&",a,b,(x,y)=>x&y),"|":(a,b)=>bits("|",a,b,(x,y)=>x|y),"^":(a,b)=>bits("^",a,b,(x,y)=>x^y),
 "<<"(a,b){const [x,n]=shift("<<",a,b);return whole(x*2**n);},">>"(a,b){const [x,n]=shift(">>",a,b);return whole(Math.floor(x/2**n));},
 "=="(a,b){return equal(a,b);},"!="(a,b){return!equal(a,b);},"<":(a,b)=>order("<",a,b)<0,">":(a,b)=>order(">",a,b)>0,"<="(a,b){const c=order("<=",a,b);return c<=0;},">="(a,b){const c=order(">=",a,b);return c>=0;},
 "is":(a,b)=>a===b||isF(a)&&isF(b)&&a.v===b.v,"is not":(a,b)=>!BIN.is(a,b),
 "in"(a,b){if(typeof b==="string"){if(typeof a!=="string")throw mixed("in",a,b);return b.includes(a);}if(isSeq(b))return b.a.some(x=>equal(x,a));if(b&&b.k==="range")return isNum(a)&&num(a)%1===0&&(b.s>0?num(a)>=b.a&&num(a)<b.b:num(a)<=b.a&&num(a)>b.b)&&(num(a)-b.a)%b.s===0;throw mixed("in",a,b);},
 "not in":(a,b)=>!BIN.in(a,b)
};
/** Cociente y resto de decimales, con los pasos de 32 bits de la placa. */
function floatDivmod(a,b){
 const f=Math.fround,x=f(num(a)),y=f(num(b));let m=f(x%y),d=f(f(x-m)/y);
 if(m!==0){if((y<0)!==(m<0)){m=f(m+y);d=f(d-1);}}else m=y<0?-0:0;
 let q;if(d!==0){q=f(Math.floor(d));if(f(d-q)>.5)q=f(q+1);}else q=f(x/y)<0||Object.is(f(x/y),-0)?-0:0;
 return[new F(q),new F(m)];
}
function bits(op,a,b,small){
 if(!isNum(a)||!isNum(b)||isF(a)||isF(b))throw mixed(op,a,b);
 const x=num(a),y=num(b);if((x|0)===x&&(y|0)===y)return small(x,y);const p=BigInt(x),q=BigInt(y);return whole(Number(op==="&"?p&q:op==="|"?p|q:p^q));
}
function shift(op,a,b){if(!isNum(a)||!isNum(b)||isF(a)||isF(b))throw mixed(op,a,b);if(num(b)<0)throw new Fault("VALUE_ERROR","No se puede desplazar un número negativo de bits.");return[num(a),Math.min(num(b),2000)];}
function order(op,a,b){
 if(isNum(a)&&isNum(b)){const x=num(a),y=num(b);return x<y?-1:x>y?1:x===y?0:NaN;}
 if(typeof a==="string"&&typeof b==="string")return a<b?-1:a>b?1:0;
 if(isSeq(a)&&isSeq(b)&&a.k===b.k){for(let i=0;i<Math.min(a.a.length,b.a.length);i++)if(!equal(a.a[i],b.a[i]))return order(op,a.a[i],b.a[i]);return a.a.length-b.a.length;}
 throw new Fault("TYPE_ERROR","No se puede comparar "+kind(a)+" con "+kind(b)+" con «"+op+"».");
}
const UN={"-"(a){if(!isNum(a))throw new Fault("TYPE_ERROR","No se puede cambiar el signo de "+kind(a)+".");return isF(a)?new F(-a.v):whole(-num(a));},"+"(a){if(!isNum(a))throw new Fault("TYPE_ERROR","Aquí hace falta un número, no "+kind(a)+".");return isF(a)?a:num(a);},"~"(a){if(!isNum(a)||isF(a))throw new Fault("TYPE_ERROR","«~» necesita un número entero.");return whole(-num(a)-1);},not:a=>!truth(a)};

/* ---------- palabras ---------- */
const KEYWORDS=new Set("False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" "));
const NOT_HERE={class:"las clases",try:"try y except",except:"try y except",finally:"try y except",lambda:"lambda",with:"with",yield:"yield",async:"async",await:"await",raise:"raise",assert:"assert",del:"del",nonlocal:"nonlocal"};
const OPS=["**=","//=","<<=",">>=","**","//","<<",">>","<=",">=","==","!=","+=","-=","*=","/=","%=","&=","|=","^=","->",":="];
function lex(source){
 const out=[],rows=source.replace(/\r\n?/g,"\n").split("\n"),pad=[0],open=[];let line=0,joined=false;
 const push=(t,v,column,extra)=>out.push({t,v,line:line+1,column:column+1,...extra});
 for(;line<rows.length;line++){
  const s=rows[line];let i=0;
  if(!open.length&&!joined){
   while(s[i]===" "||s[i]==="\t")i++;
   if(i===s.length||s[i]==="#")continue;
   if(s.slice(0,i).includes("\t"))throw new Bad(line+1,1,"TAB","Usa espacios para la sangría, no el tabulador.");
   if(i>pad[pad.length-1]){pad.push(i);push("in","",0);}
   while(i<pad[pad.length-1]){pad.pop();push("de","",0);if(i>pad[pad.length-1])throw new Bad(line+1,1,"INDENT","La sangría de esta línea no coincide con ninguna de las de arriba.");}
  }
  joined=false;
  while(i<s.length){
   const c=s[i],r=s.slice(i);let m;
   if(c===" "||c==="\t"){i++;continue;}if(c==="#")break;
   if(c==="\\"&&i===s.length-1){joined=true;break;}
   if((m=/^(f|F|r|R|b|B)?("""|'''|"|')/.exec(r))){
    const at=i,from=line,prefix=(m[1]||"").toLowerCase(),q=m[2];if(prefix==="b"||prefix==="r")throw new Bad(line+1,i+1,"UNSUPPORTED","Aquí no se admiten los textos con «"+m[1]+"» delante.");
    let text="",row=s;i+=m[0].length;
    for(;;){
     if(i>=row.length){if(q.length===1)throw new Bad(from+1,at+1,"STRING","Faltan las comillas que cierran el texto.");line++;if(line>=rows.length)throw new Bad(from+1,at+1,"STRING","Faltan las tres comillas que cierran el texto.");row=rows[line];i=0;text+="\n";continue;}
     if(row.startsWith(q,i)){i+=q.length;break;}
     if(row[i]==="\\"){const e=row[i+1],x={n:"\n",t:"\t",r:"\r","\\":"\\","'":"'",'"':'"',"0":"\0"}[e];if(x===undefined){text+="\\";i++;}else{text+=x;i+=2;}continue;}
     text+=row[i++];
    }
    out.push({t:prefix==="f"?"fstr":"str",v:text,line:from+1,column:at+1});
    if(line!==from){rows[line]=" ".repeat(i)+row.slice(i);line--;joined=true;break;} // sigue en la fila donde se cerró
    continue;
   }
   if((m=/^(0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+)/.exec(r))){push("num",whole(Number(m[0].replace(/_/g,""))),i);i+=m[0].length;}
   else if((m=/^(\d[\d_]*\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(r))){
    const t=m[0].replace(/_/g,"");if(/^0\d/.test(t)&&!/[.eE]/.test(t)&&!/^0+$/.test(t))throw new Bad(line+1,i+1,"NUMBER","Un número entero no puede empezar por cero.");
    const v=/[.eE]/.test(t)?new F(Number(t)):Number(t);if(isInt(v)&&!Number.isSafeInteger(v))throw new Bad(line+1,i+1,"NUMBER","El número es demasiado grande para esta placa virtual.");
    push("num",v,i);i+=m[0].length;
   }else if((m=/^[A-Za-z_][A-Za-z0-9_]*/.exec(r))){push(KEYWORDS.has(m[0])?"kw":"name",m[0],i);i+=m[0].length;if(/^[^\x00-\x7f]/.test(s.slice(i))&&/^[\p{L}]/u.test(s.slice(i)))throw new Bad(line+1,i+1,"NAME","Los nombres no pueden llevar tildes ni ñ.");continue;}
   else{
    const op=OPS.find(o=>r.startsWith(o))||(/[-+*/%()[\]{},:.;=<>&|^~@]/.test(c)?c:null);
    if(!op)throw new Bad(line+1,i+1,"CHARACTER",/[“”‘’«»]/.test(c)?"Las comillas «"+c+"» no valen: usa las rectas \".":/\p{L}/u.test(c)?"Los nombres no pueden llevar tildes ni ñ.":c==="!"?"En Python se escribe not, no !.":"No entiendo el signo «"+c+"».");
    if("([{".includes(op))open.push({op,line:line+1,column:i+1});
    else if(")]}".includes(op)){const o=open.pop();if(!o||"([{".indexOf(o.op)!==")]}".indexOf(op))throw new Bad(line+1,i+1,"BRACKET","Sobra «"+op+"» o no corresponde con el que se abrió.");}
    push("op",op,i);i+=op.length;continue;
   }
   if(/^[A-Za-z_]/.test(s.slice(i))&&out[out.length-1].t==="num")throw new Bad(line+1,i+1,"NUMBER","Un nombre no puede empezar por un número.");
  }
  if(!open.length&&!joined&&out.length&&out[out.length-1].t!=="nl"&&!["in","de"].includes(out[out.length-1].t))push("nl","",s.length);
 }
 if(open.length){const o=open[open.length-1];throw new Bad(o.line,o.column,"BRACKET","Falta cerrar «"+o.op+"».");}
 line=rows.length-1;while(pad.pop()>0)push("de","",0);push("end","",0);return out;
}

/* ---------- lo que conoce la placa ---------- */
const PIN_CONST={IN:0,OUT:1,PULL_UP:1,PULL_DOWN:2};
const LATER={Timer:"Timer no se puede usar en esta placa virtual.",I2C:"I2C no se puede usar en esta placa virtual.",SPI:"SPI no se puede usar en esta placa virtual.",UART:"UART no se puede usar en esta placa virtual."};
const TIME_NAMES=["sleep","sleep_ms","sleep_us","ticks_ms","ticks_us","ticks_diff","ticks_add"],MODULES={machine:["Pin","ADC","PWM"],time:TIME_NAMES,utime:TIME_NAMES};
const ARDUINO={digitalWrite:"usa pin.on() y pin.off()",digitalRead:"usa pin.value()",pinMode:"escribe Pin(número, Pin.OUT)",analogRead:"usa ADC(Pin(26)).read_u16()",analogWrite:"usa PWM(Pin(13), freq=1000, duty_u16=32768)",Servo:"mueve el servo con PWM a 50 Hz",delay:"usa sleep(segundos)",Serial:"usa print()",HIGH:"usa pin.on()",LOW:"usa pin.off()"};
const METHODS={str:["upper","lower","strip","startswith","endswith","find","replace","split","join"],list:["append","pop","insert","clear","index","count","reverse"],Pin:["on","off","high","low","value","toggle"],ADC:["read_u16"],PWM:["freq","duty_u16","duty_ns","init","deinit"]};
const ATTRS=new Set([...Object.values(METHODS).flat(),...Object.keys(PIN_CONST),"Pin","ADC","PWM",...TIME_NAMES]);
const BUILTINS=["print","range","len","abs","min","max","sum","int","float","str","bool","round","list","tuple","type","sorted"];

/* ---------- árbol ---------- */
function parse(source){
 const T=lex(source);let p=0,inFunction=null,loops=0;const warnings=[];
 const cur=()=>T[p],is=(v,t=p)=>(T[t].t==="op"||T[t].t==="kw")&&T[t].v===v,next=()=>T[p++];
 const name=t=>t.t==="nl"||t.t==="end"?"el final de la línea":t.t==="in"||t.t==="de"?"la sangría":t.t==="str"||t.t==="fstr"?"un texto":"«"+(isF(t.v)?showFloat(t.v.v):t.v)+"»";
 const bad=(t,code,message)=>{throw new Bad(t.line,t.column,code,message);},eat=(v,message)=>is(v)?next():bad(cur(),"EXPECTED",message||"Falta «"+v+"» antes de "+name(cur())+".");
 const ident=what=>cur().t==="name"?next():bad(cur(),"NAME",cur().t==="kw"?"«"+cur().v+"» es una palabra de Python y no se puede usar como nombre.":"Falta "+what+" antes de "+name(cur())+".");
 const node=(k,t,o)=>({k,line:t.line,column:t.column,...o});
 // --- Expresiones
 const left=(sub,ops)=>()=>{let a=sub();while(cur().t==="op"&&ops.includes(cur().v)){const t=next();if("+-".includes(t.v)&&is(t.v)&&T[p+1].t==="nl")bad(t,"OTHER_LANGUAGE","En Python no existe "+t.v+t.v+": escribe "+(a.k==="name"?a.v:"variable")+" "+t.v+"= 1.");a=node("bin",t,{op:t.v,a,b:sub()});}return a;};
 function atom(){
  const t=cur();
  if(t.t==="num"){next();return node("const",t,{v:t.v});}
  if(t.t==="str"||t.t==="fstr"){let parts=[];while(cur().t==="str"||cur().t==="fstr"){const q=next();parts.push(...(q.t==="str"?[node("const",q,{v:q.v})]:fstring(q)));}return parts.every(x=>x.k==="const")?node("const",t,{v:parts.map(x=>x.v).join("")}):node("fstr",t,{parts});}
  if(t.t==="name"){next();return node("name",t,{v:t.v});}
  if(t.t==="kw"){if(t.v==="True"||t.v==="False"||t.v==="None"){next();return node("const",t,{v:t.v==="None"?null:t.v==="True"});}if(NOT_HERE[t.v])bad(t,"UNSUPPORTED","Aquí no se puede usar "+NOT_HERE[t.v]+".");}
  if(is("(")){next();if(is(")")){next();return node("tuple",t,{items:[]});}const e=test();if(!is(",")){eat(")","Falta cerrar un paréntesis.");return{...e,paren:true};}const items=[e];while(is(",")){next();if(is(")"))break;items.push(test());}eat(")","Falta cerrar un paréntesis.");return node("tuple",t,{items});}
  if(is("[")){next();const items=[];while(!is("]")){items.push(test());if(is("for"))bad(cur(),"UNSUPPORTED","Aquí no se pueden crear listas con «for» dentro. Usa un bucle y append().");if(!is(","))break;next();}eat("]","Falta «,» o «]» en la lista.");return node("list",t,{items});}
  if(is("{"))bad(t,"UNSUPPORTED","Aquí no se pueden usar diccionarios ni llaves. En Python, los bloques se hacen con dos puntos y sangría.");
  bad(t,"EXPRESSION",t.t==="nl"||t.t==="end"?"Falta un valor al final de la línea.":"No esperaba "+name(t)+" aquí.");
 }
 /** Partes de un texto con f delante: solo {expresión}. */
 function fstring(q){
  const parts=[];let i=0,text="";const s=q.v,flush=()=>{if(text)parts.push(node("const",q,{v:text}));text="";};
  while(i<s.length){
   if((s[i]==="{"||s[i]==="}")&&s[i+1]===s[i]){text+=s[i];i+=2;continue;}
   if(s[i]==="}")bad(q,"FSTRING","En el texto con f sobra una llave «}».");
   if(s[i]!=="{"){text+=s[i++];continue;}
   const e=s.indexOf("}",i);if(e<0)bad(q,"FSTRING","En el texto con f falta cerrar una llave.");const inside=s.slice(i+1,e);if(!inside.trim())bad(q,"FSTRING","En el texto con f, entre las llaves falta un valor.");
   if(/[:!]/.test(inside.replace(/[!=]=/g,"")))bad(q,"UNSUPPORTED","En el texto con f solo se admite {valor}, sin formato detrás de «:». Para redondear, usa round(valor, 2).");
   flush();let tree;try{tree=parseExpression(inside);}catch(x){if(x instanceof Bad)bad(q,x.code,"En el texto con f: "+x.message);throw x;}
   parts.push(relocate(tree,q));i=e+1;
  }
  flush();return parts.length?parts:[node("const",q,{v:""})];
 }
 function postfix(){
  let a=atom();
  for(;;){
   const t=cur();
   if(is("(")){next();const args=[],kw=[];while(!is(")")){if(is("*")||is("**"))bad(cur(),"UNSUPPORTED","Aquí no se pueden pasar argumentos con *.");if(cur().t==="name"&&is("=",p+1)){const n=next();next();if(kw.some(x=>x[0]===n.v))bad(n,"ARGUMENT","«"+n.v+"» está repetido.");kw.push([n.v,test()]);}else{if(kw.length)bad(cur(),"ARGUMENT","Los valores sin nombre van antes que los que lo llevan.");args.push(test());if(is("for"))bad(cur(),"UNSUPPORTED","Aquí no se puede usar «for» dentro de los paréntesis.");}if(!is(","))break;next();}eat(")","Falta «,» o «)» antes de "+name(cur())+".");a=node("call",t,{f:a,args,kw});}
   else if(is("[")){next();const i=is(":")?bad(cur(),"UNSUPPORTED","Aquí no se pueden tomar trozos con «:»."):test();if(is(":"))bad(cur(),"UNSUPPORTED","Aquí no se pueden tomar trozos con «:».");eat("]","Falta cerrar el corchete.");a=node("index",t,{a,i});}
   else if(is(".")){next();const n=ident("el nombre");a=node("attr",n,{a,v:n.v});}
   else return a;
  }
 }
 const power=()=>{const a=postfix();if(!is("**"))return a;const t=next();return node("bin",t,{op:"**",a,b:unary()});};
 function unary(){const t=cur();if(t.t==="op"&&["-","+","~"].includes(t.v)){next();const a=unary();return a.k==="const"&&isInt(a.v)&&t.v==="-"&&!a.paren?node("const",t,{v:a.v===0?0:-a.v}):node("un",t,{op:t.v,a});}return power();}
 const term=left(unary,["*","/","//","%"]),arith=left(term,["+","-"]),shifts=left(arith,["<<",">>"]),band=left(shifts,["&"]),bxor=left(band,["^"]),bor=left(bxor,["|"]);
 function comparison(){
  const a=bor(),rest=[];
  for(;;){
   const t=cur();let op=null;
   if(t.t==="op"&&["<",">","<=",">=","==","!="].includes(t.v)){next();op=t.v;}else if(is("in")&&!noIn){next();op="in";}else if(is("is")){next();op=is("not")?(next(),"is not"):"is";}else if(is("not")&&is("in",p+1)){next();next();op="not in";}
   if(!op)break;rest.push([op,bor(),t]);
  }
  return rest.length?rest.length===1?node("bin",rest[0][2],{op:rest[0][0],a,b:rest[0][1]}):node("chain",rest[0][2],{a,rest}):a;
 }
 let noIn=false;
 function negation(){const t=cur();if(is("not")){next();return node("un",t,{op:"not",a:negation()});}return comparison();}
 function both(){let a=negation();while(is("and")){const t=next();a=node("and",t,{a,b:negation()});}return a;}
 function either(){let a=both();while(is("or")){const t=next();a=node("or",t,{a,b:both()});}return a;}
 function test(){if(is("lambda"))bad(cur(),"UNSUPPORTED","Aquí no se puede usar lambda.");const a=either();if(is(":="))bad(cur(),"UNSUPPORTED","Aquí no se puede usar «:=».");if(!is("if"))return a;const t=next(),c=either();eat("else","Falta «else» en el valor con condición.");return node("cond",t,{c,a,b:test()});}
 function tests(){const t=cur(),a=test();if(!is(","))return a;const items=[a];while(is(",")){next();if(cur().t==="nl"||is("="))break;items.push(test());}return node("tuple",t,{items});}
 function condition(what){const e=test();if(is("="))bad(cur(),"ASSIGN_CONDITION","Para comparar se escriben dos iguales: ==.");if(!is(":"))bad(cur(),"COLON","Faltan los dos puntos al final de «"+what+"».");return e;}
 // --- Instrucciones
 const line=t=>{if(cur().t==="nl"||cur().t==="end"){if(cur().t==="nl")next();return;}
  if(is("="))bad(cur(),"ASSIGN","Aquí no se puede guardar un valor.");if(is(":"))bad(cur(),"EXTRA","Sobran los dos puntos.");
  bad(cur(),"EXTRA",cur().t==="str"||cur().t==="name"||cur().t==="num"?"No esperaba "+name(cur())+" aquí. ¿Falta un signo, una coma o un paréntesis?":"No esperaba "+name(cur())+" aquí.");};
 function block(t,what){
  eat(":","Faltan los dos puntos al final de «"+what+"».");
  if(cur().t!=="nl"){const out=[];simple(out);return out;}
  next();if(cur().t!=="in")bad(cur().t==="end"||cur().t==="de"?t:cur(),"INDENT","Falta lo de dentro de «"+what+"»: escríbelo en la línea siguiente, con más sangría.");
  next();const out=[];while(cur().t!=="de")statement(out);next();return out;
 }
 function simple(out){for(;;){small(out);if(is(";")){next();if(cur().t==="nl"){next();return;}continue;}line();return;}}
 function target(e){
  if(e.k==="name"){if(BUILTINS.includes(e.v))bad(e,"BUILTIN","«"+e.v+"» es una función de Python. Elige otro nombre.");return e;}
  if(e.k==="index")return e;if(e.k==="tuple"&&e.items.length)return{...e,items:e.items.map(target)};
  if(e.k==="attr")bad(e,"ASSIGN","No se puede guardar un valor en «."+e.v+"». Para cambiar un pin, usa .value(1) o .on().");
  if(e.k==="call")bad(e,"ASSIGN","No se puede guardar un valor en una llamada."+(e.f.k==="attr"&&e.f.v==="value"?" Para cambiar un pin, escribe .value(1).":""));
  bad(e,"ASSIGN","A la izquierda del = va el nombre de una variable.");
 }
 function small(out){
  const t=cur();
  if(t.t==="kw"){
   if(t.v==="pass"){next();out.push(node("pass",t,{}));return;}
   if(t.v==="break"||t.v==="continue"){next();if(!loops)bad(t,"LOOP","«"+t.v+"» solo se usa dentro de una repetición.");out.push(node(t.v,t,{}));return;}
   if(t.v==="return"){next();if(!inFunction)bad(t,"RETURN","«return» solo se usa dentro de una función.");out.push(node("return",t,{e:cur().t==="nl"||is(";")||cur().t==="end"?null:tests()}));return;}
   if(t.v==="global"){next();if(!inFunction)bad(t,"GLOBAL","«global» solo se usa dentro de una función.");do{const n=ident("el nombre de la variable");if(inFunction.params.some(q=>q.name===n.v))bad(n,"GLOBAL","«"+n.v+"» ya es un dato que recibe la función.");inFunction.globals.add(n.v);}while(is(",")&&next());return;}
   if(t.v==="import"||t.v==="from"){imports(out);return;}
   if(NOT_HERE[t.v])bad(t,"UNSUPPORTED","Aquí no se puede usar "+NOT_HERE[t.v]+".");
   if(["if","while","for","def"].includes(t.v))bad(t,"LINE","«"+t.v+"» tiene que empezar en su propia línea.");
  }
  if(is("@"))bad(t,"UNSUPPORTED","Aquí no se pueden usar decoradores.");
  if(t.t==="name"&&["int","void","let","var","const"].includes(t.v)&&T[p+1].t==="name")bad(t,"OTHER_LANGUAGE","En Python no se escribe el tipo ni «"+t.v+"»: basta con "+T[p+1].v+" = valor.");
  if(t.t==="name"&&t.v==="print"&&!is("(",p+1)&&T[p+1].t!=="nl"&&!is("=",p+1))bad(T[p+1],"PRINT","print necesita paréntesis: print(valor).");
  if(t.t==="op"&&/^(\+|-)$/.test(t.v)&&is(t.v,p+1))bad(t,"OTHER_LANGUAGE","En Python no existe "+t.v+t.v+": escribe variable "+t.v+"= 1.");
  const e=tests(),op=cur();
  if(op.t==="op"&&/^(\*\*|\/\/|<<|>>|[-+*/%&|^])=$/.test(op.v)){next();const a=target(e);if(a.k==="tuple")bad(op,"ASSIGN","«"+op.v+"» solo sirve para una variable.");out.push(node("aug",t,{a,op:op.v.slice(0,-1),e:tests()}));return;}
  if(is("=")){const list=[target(e)];let v;for(;;){next();v=tests();if(!is("="))break;list.push(target(v));}if(is(":"))bad(cur(),"EXTRA","Sobran los dos puntos.");out.push(node("set",t,{targets:list,e:v}));return;}
  if(e.k==="attr")warnings.push({line:e.line,column:e.column,code:"NOT_CALLED",severity:"warning",message:"Esta línea no hace nada: para usar «"+e.v+"» faltan los paréntesis, ."+e.v+"()."});
  else if(e.k==="bin"&&e.op==="==")warnings.push({line:e.line,column:e.column,code:"USELESS_COMPARISON",severity:"warning",message:"Esta línea solo compara. Para guardar un valor se escribe un solo =."});
  out.push(node("expr",t,{e}));
 }
 function imports(list){
  const out={push:n=>list.push({...n,more:out.some++>0}),some:0};const t=next(),unknown=n=>bad(n,"MODULE","Aquí solo se pueden importar machine y time, no «"+n.v+"»."),alias=n=>{if(is("as")){next();return ident("el nombre").v;}return n.v;};
  if(t.v==="import"){do{const n=ident("el nombre del módulo");if(!MODULES[n.v])unknown(n);const a=alias(n);out.push(node("import",t,{module:n.v,as:a}));}while(is(",")&&next());return;}
  const m=ident("el nombre del módulo");if(!MODULES[m.v])unknown(m);eat("import","Falta «import» después del nombre del módulo.");
  if(is("*")){next();for(const x of MODULES[m.v])out.push(node("import",t,{module:m.v,item:x,as:x}));return;}
  const paren=is("(")&&next();do{if(paren&&is(")"))break;const n=ident("lo que se importa");if(!MODULES[m.v].includes(n.v))bad(n,"MODULE",m.v==="machine"&&LATER[n.v]||"«"+m.v+"» no tiene «"+n.v+"» en esta placa virtual. Tiene: "+MODULES[m.v].join(", ")+".");const a=alias(n);out.push(node("import",t,{module:m.v,item:n.v,as:a}));}while(is(",")&&next());if(paren)eat(")","Falta cerrar un paréntesis.");
 }
 function statement(out){
  const t=cur();
  if(t.t==="in")bad(t,"INDENT","Esta línea tiene demasiada sangría.");
  if(is("if")){next();const c=condition("if"),s=node("if",t,{c,a:block(t,"if"),b:[]});let q=s;while(is("elif")){const e=next(),d=condition("elif"),y=node("if",e,{c:d,a:block(e,"elif"),b:[]});q.b=[y];q=y;}if(is("else")){const e=next();if(is("if"))bad(e,"ELSE_IF","En Python se escribe elif, no else if.");q.b=block(e,"else");}out.push(s);return;}
  if(is("while")){next();const c=condition("while");loops++;const a=block(t,"while");loops--;noElse();out.push(node("while",t,{c,a}));return;}
  if(is("for")){next();if(is("("))bad(cur(),"FOR","En Python se escribe así: for i in range(3):");noIn=true;const v=target(tests());noIn=false;eat("in","Escribe la repetición así: for i in range(3):");const e=tests();if(!is(":"))bad(cur(),"COLON","Faltan los dos puntos al final de «for».");loops++;const a=block(t,"for");loops--;noElse();out.push(node("for",t,{v,e,a}));return;}
  if(is("def")){
   next();if(inFunction)bad(t,"NESTED","Aquí no se puede escribir una función dentro de otra.");const n=ident("el nombre de la función");if(BUILTINS.includes(n.v))bad(n,"BUILTIN","«"+n.v+"» es una función de Python. Elige otro nombre.");eat("(","Faltan los paréntesis detrás del nombre de la función.");const params=[];
   while(!is(")")){if(is("*")||is("**"))bad(cur(),"UNSUPPORTED","Aquí no se pueden usar parámetros con *.");const q=ident("el nombre de un dato");if(params.some(x=>x.name===q.v))bad(q,"ARGUMENT","«"+q.v+"» está repetido.");let d=null;if(is("=")){next();d=test();}else if(params.some(x=>x.d))bad(q,"ARGUMENT","Los datos sin valor propio van antes que los que lo tienen.");params.push({name:q.v,d});if(!is(","))break;next();}
   eat(")","Falta cerrar el paréntesis de la función.");if(is("->"))bad(cur(),"UNSUPPORTED","Aquí no se indica el tipo con ->.");
   const before=loops;loops=0;inFunction={params,globals:new Set()};const a=block(t,"def"),info=inFunction;inFunction=null;loops=before;out.push(node("def",t,{name:n.v,params,a,globals:info.globals}));return;
  }
  if(is("else")||is("elif"))bad(t,"ELSE","Este «"+t.v+"» no tiene su «if» justo encima, con la misma sangría.");
  simple(out);
 }
 const noElse=()=>{if(is("else"))bad(cur(),"UNSUPPORTED","Aquí no se puede usar «else» detrás de una repetición.");};
 const parseExpression=s=>{const saved=[T.slice(),p];try{const sub=lex(s.trim());T.length=0;T.push(...sub);p=0;const e=test();if(cur().t!=="nl"&&cur().t!=="end")bad(cur(),"EXTRA","No esperaba "+name(cur())+".");return e;}finally{T.length=0;for(const x of saved[0])T.push(x);p=saved[1];}};
 const relocate=(e,q)=>{if(Array.isArray(e))return e.map(x=>relocate(x,q));if(e===null||typeof e!=="object"||isF(e))return e;const o={};for(const k in e)o[k]=relocate(e[k],q);if("line" in e){o.line=q.line;o.column=q.column;}return o;};
 const body=[];while(cur().t!=="end")statement(body);return{body,warnings};
}

/* ---------- instrucciones de la máquina ---------- */
const [CONST,LOADG,STOREG,LOADL,STOREL,BINARY,UNARY,JUMP,JFALSE,JFKEEP,JTKEEP,CALL,RETURN,POP,LINE,LIST,TUPLE,INDEX,SETINDEX,ATTR,ITER,NEXT,DEF,UNPACK,SWAP,DUP2,CHAIN,FSTR,IMPORT,END,DROPITER]=Array(31).keys();
function walk(list,f){for(const s of list){f(s);for(const k of ["a","b"])if(Array.isArray(s[k]))walk(s[k],f);}}
function assigned(list,out=new Set()){const add=t=>{if(t.k==="name")out.add(t.v);else if(t.k==="tuple")t.items.forEach(add);};walk(list,s=>{if(s.k==="set")s.targets.forEach(add);else if(s.k==="aug")add(s.a);else if(s.k==="for")add(s.v);else if(s.k==="import")out.add(s.as);else if(s.k==="def")out.add(s.name);});return out;}
function near(a,b){let f=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const g=[i];for(let j=1;j<=b.length;j++)g[j]=Math.min(f[j]+1,g[j-1]+1,f[j-1]+(a[i-1]!==b[j-1]));f=g;}return f[b.length];}
function compile({body,warnings}){
 const code=[],diagnostics=[...warnings],globals=assigned(body);walk(body,s=>{if(s.k==="def")for(const g of s.globals)if(assigned(s.a).has(g))globals.add(g);});
 const emit=(...i)=>code.push(i)-1,here=()=>code.length;let scope=null,loop=null;const said=new Set();
 const error=(n,c,message)=>diagnostics.push({line:n.line,column:n.column,code:c,severity:"error",message});
 function known(n){
  if(globals.has(n.v)||BUILTINS.includes(n.v)||said.has(n.v))return;said.add(n.v);
  const from=MODULES.machine.includes(n.v)?"from machine import "+n.v:TIME_NAMES.includes(n.v)?"from time import "+n.v:MODULES[n.v]?"import "+n.v:null;
  if(from){error(n,"NOT_IMPORTED","Falta importar «"+n.v+"». Escribe al principio: "+from);return;}
  if(LATER[n.v]){error(n,"UNSUPPORTED",LATER[n.v]);return;}if(Object.prototype.hasOwnProperty.call(ARDUINO,n.v)){error(n,"OTHER_LANGUAGE","«"+n.v+"» es de Arduino. En MicroPython, "+ARDUINO[n.v]+".");return;}
  if(n.v==="true"||n.v==="false"){error(n,"UNKNOWN_NAME","En Python se escribe "+(n.v==="true"?"True":"False")+", con mayúscula.");return;}if(n.v==="input"){error(n,"UNSUPPORTED","input() no se puede usar en esta placa virtual.");return;}
  const c=[...globals,...(scope?scope.names:[]),...BUILTINS].map(x=>[near(n.v.toLowerCase(),x.toLowerCase()),x]).sort((a,b)=>a[0]-b[0])[0];
  error(n,"UNKNOWN_NAME","No conozco «"+n.v+"»."+(n.v.length>2&&c&&c[0]<=Math.max(1,Math.floor(n.v.length/4))?" ¿Querías escribir «"+c[1]+"»?":" Dale un valor antes de usarlo o revisa cómo está escrito."));
 }
 const load=n=>{if(scope&&scope.slot.has(n.v))emit(LOADL,scope.slot.get(n.v),n.v);else{known(n);emit(LOADG,n.v);}},store=n=>{if(scope&&scope.slot.has(n.v))emit(STOREL,scope.slot.get(n.v));else emit(STOREG,n.v);};
 function ex(e){
  switch(e.k){
   case"const":emit(CONST,e.v);break;case"name":load(e);break;case"bin":ex(e.a);ex(e.b);emit(BINARY,BIN[e.op],e.op);break;case"un":ex(e.a);emit(UNARY,UN[e.op]);break;
   case"and":case"or":{ex(e.a);const j=emit(e.k==="and"?JFKEEP:JTKEEP,0);ex(e.b);code[j][1]=here();break;}
   case"cond":{ex(e.c);const j=emit(JFALSE,0);ex(e.a);const k=emit(JUMP,0);code[j][1]=here();ex(e.b);code[k][1]=here();break;}
   case"chain":{ex(e.a);const out=[];e.rest.forEach(([op,b],i)=>{ex(b);if(i<e.rest.length-1){emit(CHAIN,BIN[op]);out.push(emit(JFKEEP,0));}else emit(BINARY,BIN[op],op);});const k=emit(JUMP,0);for(const j of out)code[j][1]=here();emit(SWAP);emit(POP);code[k][1]=here();break;}
   case"list":e.items.forEach(ex);emit(LIST,e.items.length);break;case"tuple":e.items.forEach(ex);emit(TUPLE,e.items.length);break;case"fstr":e.parts.forEach(ex);emit(FSTR,e.parts.length);break;
   case"index":ex(e.a);ex(e.i);emit(INDEX);break;
   case"attr":if(!ATTRS.has(e.v))error(e,"UNKNOWN_ATTRIBUTE",(e.a.k==="name"&&e.a.v==="machine"&&LATER[e.v])||"No conozco «."+e.v+"». "+(()=>{const c=[...ATTRS].map(x=>[near(e.v.toLowerCase(),x.toLowerCase()),x]).sort((a,b)=>a[0]-b[0])[0];return c[0]<=Math.max(1,Math.floor(e.v.length/3))?"¿Querías escribir «."+c[1]+"»?":"Un pin tiene .on(), .off(), .toggle() y .value().";})());ex(e.a);emit(ATTR,e.v);break;
   case"call":ex(e.f);e.args.forEach(ex);e.kw.forEach(k=>ex(k[1]));emit(CALL,e.args.length,e.kw.length?e.kw.map(k=>k[0]):null);break;
  }
 }
 function assign(t){if(t.k==="name")store(t);else if(t.k==="index"){ex(t.a);ex(t.i);emit(SETINDEX);}else{emit(UNPACK,t.items.length);t.items.forEach(assign);}}
 function st(s){
  if(!s.more)emit(LINE,s.line); // «from … import a, b» es un solo paso
  switch(s.k){
   case"expr":ex(s.e);emit(POP);break;
   case"set":ex(s.e);s.targets.forEach((t,i)=>{if(i<s.targets.length-1)emit(DUP2,1);assign(t);});break;
   case"aug":if(s.a.k==="name"){load(s.a);ex(s.e);emit(BINARY,BIN[s.op],s.op);store(s.a);}else{ex(s.a.a);ex(s.a.i);emit(DUP2,2);emit(INDEX);ex(s.e);emit(BINARY,BIN[s.op],s.op);emit(SETINDEX,1);}break;
   case"if":{ex(s.c);const j=emit(JFALSE,0);s.a.forEach(st);if(s.b.length){const k=emit(JUMP,0);code[j][1]=here();s.b.forEach(st);code[k][1]=here();}else code[j][1]=here();break;}
   case"while":{const top=here()-1;ex(s.c);const j=emit(JFALSE,0),old=loop;loop={top,out:[]};s.a.forEach(st);emit(JUMP,top);code[j][1]=here();for(const b of loop.out)code[b][1]=here();loop=old;break;}
   case"for":{ex(s.e);emit(ITER);emit(JUMP,here()+2);const top=emit(LINE,s.line),j=emit(NEXT,0),old=loop;assign(s.v);loop={top,out:[],iter:true};s.a.forEach(st);emit(JUMP,top);const end=here();code[j][1]=end;if(loop.out.length){const k=emit(JUMP,0);code[j][1]=k;for(const b of loop.out)code[b][1]=here();emit(DROPITER);code[k][1]=here();}loop=old;break;}
   case"break":loop.out.push(emit(JUMP,0));break;case"continue":emit(JUMP,loop.top);break;case"pass":break;
   case"return":if(s.e)ex(s.e);else emit(CONST,null);emit(RETURN);break;
   case"import":emit(IMPORT,s.module,s.item||null);store({v:s.as});break;
   case"def":{
    s.params.forEach(q=>{if(q.d)ex(q.d);});const own=assigned(s.a);for(const g of s.globals)own.delete(g);const names=[...new Set([...s.params.map(q=>q.name),...own])],slot=new Map(names.map((n,i)=>[n,i]));
    const f={name:s.name,params:s.params.map(q=>q.name),optional:s.params.filter(q=>q.d).length,names,start:0};emit(DEF,f);store({v:s.name});const over=emit(JUMP,0);f.start=here();
    const before=[scope,loop];scope={slot,names};loop=null;s.a.forEach(st);emit(CONST,null);emit(RETURN);[scope,loop]=before;code[over][1]=here();break;}
  }
 }
 body.forEach(st);emit(END);
 return{program:{language:"micropython",code,globals:[...globals]},diagnostics:diagnostics.sort((a,b)=>a.line-b.line||a.column-b.column)};
}
/** Comprueba un programa. Con errores, `program` es null. */
function check(source){
 const fail=(line,column,code,message)=>({ok:false,program:null,diagnostics:[{line,column,code,severity:"error",message}]});
 if(typeof source!=="string")throw new TypeError("El programa debe ser un texto.");
 if(source.length>MAX_SOURCE)return fail(1,1,"TOO_LONG","El programa es demasiado largo.");
 try{const {program,diagnostics}=compile(parse(source)),ok=!diagnostics.some(d=>d.severity==="error");return{ok,program:ok?program:null,diagnostics};}
 catch(e){if(e instanceof Bad)return fail(e.line,e.column,e.code,e.message);if(e instanceof Fault)return fail(1,1,e.code,e.message);if(e instanceof RangeError)return fail(1,1,"TOO_DEEP","El programa tiene demasiados niveles, uno dentro de otro.");throw e;}
}

/* ---------- funciones ---------- */
const need=(name,args,min,max=min)=>{if(args.length<min||args.length>max)throw new Fault("ARGUMENTS","«"+name+"» "+(max===0?"no recibe ningún valor":"necesita "+(min===max?min+(min===1?" valor":" valores"):"de "+min+" a "+max+" valores"))+" y ha recibido "+args.length+".");};
const integer=(name,v)=>{if(!isNum(v)||isF(v))throw new Fault("TYPE_ERROR","«"+name+"» necesita un número entero, no "+kind(v)+"."+(isF(v)?" Usa int(valor).":""));return num(v);},number=(name,v)=>{if(!isNum(v))throw new Fault("TYPE_ERROR","«"+name+"» necesita un número, no "+kind(v)+".");return num(v);};
const items=(name,v)=>{if(isSeq(v))return v.a;if(typeof v==="string")return[...v];if(v&&v.k==="range"){const n=span(v);if(n>MAX_LIST)throw new Fault("MEMORY","La lista no cabe en la memoria de la placa.");return Array.from({length:n},(_,i)=>v.a+i*v.s);}throw new Fault("TYPE_ERROR","«"+name+"» necesita una lista o un texto, no "+kind(v)+".");};
const best=(name,sign)=>(r,args)=>{const l=args.length===1?items(name,args[0]):args;if(!l.length)throw new Fault("VALUE_ERROR","«"+name+"» ha recibido una lista vacía.");return l.reduce((m,x)=>order("<",x,m)*sign<0?x:m);};
/** Redondea al par más próximo, como Python. */
const even=x=>{const f=Math.floor(x),d=x-f;return d<.5?f:d>.5?f+1:f%2?f+1:f;};
const KW={print:["sep","end"],Pin:["mode","pull","value"],PWM:["freq","duty_u16","duty_ns"],init:["freq","duty_u16","duty_ns"]};
const FN={
 print(r,args,kw){const o=(k,d)=>kw&&k in kw?kw[k]===null?d:typeof kw[k]==="string"?kw[k]:(()=>{throw new Fault("TYPE_ERROR","En print, «"+k+"» tiene que ser un texto.");})():d;r.write(args.map(x=>str(x)).join(o("sep"," "))+o("end","\n"));return null;},
 range(r,args){need("range",args,1,3);const v=args.map(x=>integer("range",x));if(v[2]===0)throw new Fault("VALUE_ERROR","En range, el paso no puede ser 0.");return v.length===1?{k:"range",a:0,b:v[0],s:1}:{k:"range",a:v[0],b:v[1],s:v.length>2?v[2]:1};},
 len(r,args){need("len",args,1);const x=args[0];if(typeof x==="string")return[...x].length;if(isSeq(x))return x.a.length;if(x&&x.k==="range")return span(x);throw new Fault("TYPE_ERROR","len() mide un texto o una lista, no "+kind(x)+".");},
 abs(r,args){need("abs",args,1);const v=number("abs",args[0]);return isF(args[0])?new F(Math.abs(v)):Math.abs(v);},min:best("min",1),max:best("max",-1),
 sum(r,args){need("sum",args,1,2);return items("sum",args[0]).reduce((s,x)=>BIN["+"](s,x),args.length>1?args[1]:0);},
 int(r,args){need("int",args,0,2);if(!args.length)return 0;const x=args[0];if(typeof x==="string"){const base=args.length>1?integer("int",args[1]):10,t=x.trim();if(base===10&&/^[+-]?\d+$/.test(t))return whole(Number(t));if(base===2&&/^[+-]?(0[bB])?[01]+$/.test(t)||base===16&&/^[+-]?(0[xX])?[0-9a-fA-F]+$/.test(t))return whole(parseInt(t.replace(/0[bBxX]/,""),base));throw new Fault("VALUE_ERROR","int() no puede convertir "+quote(x.slice(0,20))+" en un número entero.");}
  if(!isNum(x))throw new Fault("TYPE_ERROR","int() no puede convertir "+kind(x)+".");if(!Number.isFinite(num(x)))throw new Fault("VALUE_ERROR","int() no puede convertir "+str(x)+".");return whole(Math.trunc(num(x)));},
 float(r,args){need("float",args,0,1);if(!args.length)return new F(0);const x=args[0];if(isNum(x))return new F(num(x));if(typeof x==="string"&&/^\s*[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?\s*$/.test(x))return new F(Number(x));throw new Fault("VALUE_ERROR","float() no puede convertir "+(typeof x==="string"?quote(x.slice(0,20)):kind(x))+" en un número.");},
 str(r,args){need("str",args,0,1);return args.length?str(args[0]):"";},bool(r,args){need("bool",args,0,1);return args.length?truth(args[0]):false;},
 round(r,args){need("round",args,1,2);const v=number("round",args[0]);if(!isF(args[0])&&!(typeof args[0]==="boolean"&&args.length>1))return args.length===1||num(args[1])>=0?v:(()=>{const m=10**-integer("round",args[1]);return whole(even(v/m)*m);})();if(args.length===1){if(!Number.isFinite(v))throw new Fault("VALUE_ERROR","No se puede redondear "+str(args[0])+".");return whole(even(v));}
  const n=integer("round",args[1]),f=Math.fround,m=f(10**n);return new F(f(f(even(f(v*m)))/m));},
 list(r,args){need("list",args,0,1);return{k:"list",a:args.length?[...items("list",args[0])]:[]};},tuple(r,args){need("tuple",args,0,1);return{k:"tuple",a:args.length?[...items("tuple",args[0])]:[]};},
 sorted(r,args){need("sorted",args,1);return{k:"list",a:[...items("sorted",args[0])].sort((a,b)=>order("<",a,b))};},
 type(r,args){need("type",args,1);return{k:"class",name:typeOf(args[0])};},
 sleep(r,args){need("sleep",args,1);const s=number("sleep",args[0]);if(s<0)throw new Fault("VALUE_ERROR","No se puede esperar un tiempo negativo.");r.wait(s*1e6);return null;},
 sleep_ms(r,args){need("sleep_ms",args,1);r.wait(Math.max(0,integer("sleep_ms",args[0]))*1e3);return null;},sleep_us(r,args){need("sleep_us",args,1);r.wait(Math.max(0,integer("sleep_us",args[0])));return null;},
 ticks_ms(r,args){need("ticks_ms",args,0);return Math.floor(r.now/1e3)%TICKS;},ticks_us(r,args){need("ticks_us",args,0);return Math.floor(r.now)%TICKS;},
 ticks_diff(r,args){need("ticks_diff",args,2);const d=integer("ticks_diff",args[0])-integer("ticks_diff",args[1])+TICKS/2;return(d%TICKS+TICKS)%TICKS-TICKS/2;},ticks_add(r,args){need("ticks_add",args,2);const d=integer("ticks_add",args[0])+integer("ticks_add",args[1]);return(d%TICKS+TICKS)%TICKS;},
 Pin(r,args,kw){need("Pin",args,1,3);return r.makePin(args[0],args.length>1?args[1]:kw&&"mode" in kw?kw.mode:undefined,args.length>2?args[2]:kw&&"pull" in kw?kw.pull:undefined,kw&&"value" in kw?kw.value:undefined);},
 ADC(r,args){need("ADC",args,1);return r.makeAdc(args[0]);},
 PWM(r,args,kw){need("PWM",args,1,2);return r.makePwm(args[0],settings("PWM",args.slice(1),kw));}
};
const TICKS=2**30;
/** freq, duty_u16 y duty_ns de PWM(…) e init(…). */
const settings=(name,args,kw)=>{const o={...(kw||{})};if(args.length){if("freq" in o)throw new Fault("ARGUMENTS","«"+name+"» recibe «freq» dos veces.");o.freq=args[0];}for(const k in o)o[k]=integer(k,o[k]);return o;};
const native=n=>({k:["Pin","ADC","PWM"].includes(n)?"class":"native",name:n,f:FN[n]}),GLOBAL=Object.fromEntries(BUILTINS.map(n=>[n,native(n)])),LIB=Object.fromEntries([...TIME_NAMES,...MODULES.machine].map(n=>[n,native(n)])),MODULE=Object.fromEntries(Object.keys(MODULES).map(n=>[n,{k:"module",name:n}]));
const text=(name,v)=>{if(typeof v!=="string")throw new Fault("TYPE_ERROR","«"+name+"» necesita un texto, no "+kind(v)+".");return v;};
const place=(a,i,add=0)=>{const n=integer("La posición",i),k=n<0?n+a.length:n;if(k<0||k>=a.length+add)throw new Fault("OUT_OF_RANGE",a.length?"No existe la posición "+n+": hay "+a.length+(a.length===1?" elemento, el 0.":" elementos, del 0 al "+(a.length-1)+"."):"No existe la posición "+n+": está vacío.");return k;};
/** Métodos: (r, objeto, argumentos). */
const METHOD={
 str:{upper:(r,s)=>s.replace(/[a-z]+/g,x=>x.toUpperCase()),lower:(r,s)=>s.replace(/[A-Z]+/g,x=>x.toLowerCase()),strip:(r,s)=>s.replace(/^[ \t\n\r\v\f]+|[ \t\n\r\v\f]+$/g,""),startswith(r,s,a){need("startswith",a,1);return s.startsWith(text("startswith",a[0]));},endswith(r,s,a){need("endswith",a,1);return s.endsWith(text("endswith",a[0]));},
  find(r,s,a){need("find",a,1);const i=s.indexOf(text("find",a[0]));return i<0?-1:[...s.slice(0,i)].length;},replace(r,s,a){need("replace",a,2);return s.split(text("replace",a[0])).join(text("replace",a[1]));},split(r,s,a){need("split",a,0,1);if(a.length&&a[0]==="")throw new Fault("VALUE_ERROR","split necesita un separador.");return{k:"list",a:a.length?s.split(text("split",a[0])):s.split(/[ \t\n\r\v\f]+/).filter(Boolean)};},join(r,s,a){need("join",a,1);return items("join",a[0]).map(x=>text("join",x)).join(s);}},
 list:{append(r,l,a){need("append",a,1);if(l.a.length>=MAX_LIST)throw new Fault("MEMORY","La lista no cabe en la memoria de la placa.");l.a.push(a[0]);return null;},pop(r,l,a){need("pop",a,0,1);if(!l.a.length)throw new Fault("OUT_OF_RANGE","No se puede sacar nada: la lista está vacía.");return l.a.splice(a.length?place(l.a,a[0]):l.a.length-1,1)[0];},
  insert(r,l,a){need("insert",a,2);const n=integer("insert",a[0]);l.a.splice(n<0?Math.max(0,n+l.a.length):Math.min(n,l.a.length),0,a[1]);return null;},clear(r,l,a){need("clear",a,0);l.a.length=0;return null;},reverse(r,l,a){need("reverse",a,0);l.a.reverse();return null;},
  index(r,l,a){need("index",a,1);const i=l.a.findIndex(x=>equal(x,a[0]));if(i<0)throw new Fault("VALUE_ERROR",repr(a[0])+" no está en la lista.");return i;},count(r,l,a){need("count",a,1);return l.a.filter(x=>equal(x,a[0])).length;}},
 Pin:{on(r,o,a){need("on",a,0);r.drive(o.p,1);return null;},off(r,o,a){need("off",a,0);r.drive(o.p,0);return null;},toggle(r,o,a){need("toggle",a,0);r.drive(o.p,o.p.level?0:1);return null;},value(r,o,a){need("value",a,0,1);if(!a.length)return r.digital(o.p);r.drive(o.p,truth(a[0])?1:0);return null;}},
 ADC:{read_u16(r,o,a){need("read_u16",a,0);return r.analog(o.pin);}},
 PWM:{
  freq(r,o,a){need("freq",a,0,1);if(!a.length)return o.u.slice.hz;r.pwmFreq(o,integer("freq",a[0]));return null;},
  duty_u16(r,o,a){need("duty_u16",a,0,1);if(a.length){r.pwmDuty(o,"u16",integer("duty_u16",a[0]));return null;}const s=o.u.slice;return o.u.type&&s.hz?Math.floor((o.u.cc*65535+Math.floor((s.top+1)/2))/(s.top+1)):0;},
  duty_ns(r,o,a){need("duty_ns",a,0,1);if(a.length){r.pwmDuty(o,"ns",integer("duty_ns",a[0]));return null;}const s=o.u.slice;return o.u.type&&s.hz?Math.floor((o.u.cc*1e9+Math.floor(s.tick/2))/s.tick):0;},
  init(r,o,a,kw){need("init",a,0,1);r.pwmSet(o,settings("init",a,kw));return null;},deinit(r,o,a){need("deinit",a,0);o.u.slice.on=false;r.changed=true;return null;}
 }
};
METHOD.Pin.high=METHOD.Pin.on;METHOD.Pin.low=METHOD.Pin.off;METHOD.tuple={index:METHOD.list.index,count:METHOD.list.count};

/* ---------- placa ---------- */
const CLOCK=125e6,TOP=65534,COST=.8,NATIVE=4,PRINT=90; // microsegundos, aproximados
class Runtime{
 constructor(program,board){this.program=program;this.board=board;this.inputs=new Map();this.reset();}
 /** Como desenchufar y volver a enchufar la placa. Lo conectado a los pines sigue conectado. */
 reset(){
  this.now=0;this.wake=0;this.status="ready";this.fault=null;this.line=0;this.steps=0;this.halted=false;this.changed=false;this.diagnostics=[];this.said=new Set();this.out="";
  this.G=new Map();this.S=[];this.L=null;this.pc=0;this.frames=[];
  this.pins=this.board.pins.map(p=>({name:p.name,number:p.number,adc:p.adc||null,mode:"INPUT",set:false,level:0,read:false,analog:false,last:0}));this.led={name:"LED",number:25,adc:null,mode:"INPUT",set:false,level:0,read:false,analog:false,last:0};
  this.byNumber=new Map(this.pins.map(p=>[p.number,p]));this.objects=new Map();
  this.slices=Array.from({length:8},(_,n)=>{const s={n,hz:0,top:0,tick:0,on:false};s.units=[0,1].map(k=>({slice:s,n:k,type:null,duty:0,cc:0}));return s;});return this;
 }
 wait(us){
  for(const p of [...this.pins,this.led])if(p.pwm&&p.pwm.type&&!p.pwm.slice.hz)this.warn("PWM_NO_FREQ","A "+p.name+" le falta la frecuencia: escribe por ejemplo .freq(1000). Hasta entonces no sale nada.",p.name);
  this.wake=this.now+us;
 }
 write(t){this.now+=PRINT;if(t.includes("\0")||/[^\x00-\x7f]/.test(t))t=encodeURIComponent(t.replace(/[\ud800-\udfff]/g,(c,i,s)=>/[\ud800-\udbff][\udc00-\udfff]/.test(s.slice(i,i+2))||/[\ud800-\udbff][\udc00-\udfff]/.test(s.slice(i-1,i+1))?c:"?")).replace(/%([0-9A-F]{2})/g,(_,h)=>String.fromCharCode(parseInt(h,16)));this.out+=t;if(this.out.length>200000)this.out=this.out.slice(-100000);}
 takeOutput(){const t=this.out;this.out="";return t;}
 /** La placa no lee lo que se escribe en el ordenador: input() no se admite. */
 send(){return false;}
 // --- Pines
 find(id,what){
  if(id==="LED"||id===25)return this.led;if(id&&id.k==="pin")return id.p;
  const n=typeof id==="string"?(/^GP(\d+)$/.exec(id)||[])[1]:id;if(n===undefined||n===null||!isNum(Number(n))||isF(id)||typeof id==="boolean"||typeof id==="object")throw new Fault("PIN","«"+what+"» necesita el número del pin, por ejemplo Pin(13), o \"LED\".");
  const p=this.byNumber.get(Number(n));if(!p)throw new Fault("PIN","La Raspberry Pi Pico no tiene el pin GP"+n+". Van del GP0 al GP22 y del GP26 al GP28.");return p;
 }
 object(p){let o=this.objects.get(p.number);if(!o)this.objects.set(p.number,o={k:"pin",p});return o;}
 makePin(id,mode,pull,value){
  const p=this.find(id,"Pin"),o=this.object(p);if(mode===undefined&&pull===undefined&&value===undefined)return o;
  if(mode!==undefined&&mode!==0&&mode!==1&&mode!==null)throw new Fault("PIN","El modo de un pin es Pin.IN o Pin.OUT.");if(pull!==undefined&&pull!==null&&pull!==1&&pull!==2)throw new Fault("PIN","La resistencia interna es Pin.PULL_UP o Pin.PULL_DOWN.");
  p.set=true;p.analog=false;if(p.pwm){p.pwm=null;this.changed=true;}const next=mode===1?"OUTPUT":mode===0?pull===1?"INPUT_PULLUP":pull===2?"INPUT_PULLDOWN":"INPUT":p.mode;
  if(value!==undefined&&value!==null)this.change(p,{level:truth(value)?1:0});this.change(p,{mode:next});return o;
 }
 makeAdc(id){
  let p;if(isInt(id)&&id>=0&&id<=2)p=this.byNumber.get(26+id);else if(id===3||id===4)throw new Fault("UNSUPPORTED","La entrada analógica "+id+" es interna de la placa y no se simula.");else p=this.find(id,"ADC");
  if(!p.adc)throw new Fault("PIN",p.name+" no es una entrada analógica. Usa GP26, GP27 o GP28.");p.set=true;p.analog=true;p.pwm=null;this.change(p,{mode:"INPUT"});return{k:"adc",pin:p};
 }
 // --- PWM: ocho generadores, cada uno con dos salidas (pines par e impar) que comparten frecuencia; GP0 y GP16 son la misma salida, etc.
 makePwm(id,o){
  const p=this.find(id,"PWM"),u=this.slices[(p.number>>1)&7].units[p.number&1],twin=[...this.pins,this.led].find(q=>q!==p&&q.pwm===u);
  if(twin)this.warn("PWM_TWIN",p.name+" y "+twin.name+" usan la misma salida PWM: siempre hacen lo mismo. Elige otro pin.",p.name);
  p.set=true;p.analog=false;u.type=null;const w={k:"pwm",u,p};p.pwm=u;this.change(p,{mode:"OUTPUT"});this.changed=true;this.pwmSet(w,o);return w;
 }
 pwmSet(w,o){if("freq" in o)this.pwmFreq(w,o.freq);if("duty_u16" in o)this.pwmDuty(w,"u16",o.duty_u16);if("duty_ns" in o)this.pwmDuty(w,"ns",o.duty_ns);}
 /** Divisor y tope más próximos a la frecuencia pedida, con un reloj de 125 MHz, divisor en dieciseisavos y tope de 16 bits. */
 pwmFreq(w,hz){
  if(hz<=0)throw new Fault("PWM_FREQ","La frecuencia tiene que ser mayor que 0.");const s=w.u.slice,direct=Math.floor((CLOCK+Math.floor(hz/2))/hz);let div=16,top=direct-1;
  if(direct>=TOP){div=Math.floor((16*CLOCK+TOP*hz-1)/(TOP*hz));top=Math.floor((16*CLOCK+Math.floor(div*hz/2))/(div*hz))-1;}
  if(div>=4096)throw new Fault("PWM_FREQ","La frecuencia más baja es de 8 Hz, y has pedido "+hz+".");if(top<1)throw new Fault("PWM_FREQ","La frecuencia más alta es de 62.500.000 Hz.");
  const real=Math.floor((16*CLOCK+Math.floor(div*(top+1)/2))/(div*(top+1)));const other=[...this.pins,this.led].find(q=>q.pwm&&q.pwm!==w.u&&q.pwm.slice===s);
  if(other&&other.pwm.type&&s.hz&&s.hz!==real)this.warn("PWM_SHARED",w.p.name+" y "+other.name+" comparten la frecuencia: al cambiarla en uno, cambia en los dos.",s.n);
  Object.assign(s,{hz:real,top,tick:Math.floor((16*CLOCK+Math.floor(div/2))/div)});for(const u of s.units)if(u.type)this.pwmLevel(u);this.changed=true;s.on=s.on||Boolean(w.u.type);
 }
 pwmLevel(u){const s=u.slice;u.cc=u.type==="u16"?Math.floor((u.duty*(s.top+1)+32767)/65535):Math.min(s.top+1,Math.floor((u.duty*s.tick+5e8)/1e9));}
 pwmDuty(w,type,v){
  if(v<0||type==="u16"&&v>65535){this.warn("PWM_RANGE",type==="u16"?"duty_u16 admite valores de 0 a 65535 y ha recibido "+v+".":"duty_ns no admite valores negativos.",w.p.name);v=Math.max(0,Math.min(65535,v));}
  const u=w.u;u.type=type;u.duty=v;this.pwmLevel(u);if(u.slice.hz)u.slice.on=true;this.changed=true;
 }
 /** Parte del ciclo en que el pin está a 1, o null si no lleva PWM. */
 duty(p){const u=p.pwm;return u?u.type&&u.slice.on&&u.slice.hz?Math.min(1,u.cc/(u.slice.top+1)):0:null;}
 change(p,next){for(const k in next)if(p[k]!==next[k]){p[k]=next[k];this.changed=true;}}
 drive(p,level){if(p.pwm){this.warn("PWM_BUSY",p.name+" está con PWM: cámbialo con duty_u16(), o vuelve a crearlo con Pin("+(p.name==="LED"?'"LED"':p.number)+", Pin.OUT).",p.name);return;}if(p.mode!=="OUTPUT")this.warn("NOT_OUTPUT",p.name+" no es una salida, así que no cambia. Escribe Pin("+(p.name==="LED"?'"LED"':p.number)+", Pin.OUT).",p.name);this.change(p,{level});}
 volts(p){
  const top=this.board.logicVoltage.value;if(p.pwm)return top*this.duty(p);if(p.mode==="OUTPUT")return p.level?top:0;const v=this.inputs.get(p.number);if(v!==undefined)return v;
  return p.mode==="INPUT_PULLUP"?top:p.mode==="INPUT_PULLDOWN"?0:null;
 }
 digital(p){ // hasta 0,8 V es 0; desde 2 V es 1; entre medias conserva el valor anterior
  p.read=true;if(p.pwm)return this.duty(p)>=.5?1:0;if(p===this.led)return p.level;const v=this.volts(p);
  if(v===null){this.warn("FLOATING","El pin "+p.name+" está al aire: en una placa real daría 0 o 1 al azar. Usa Pin.PULL_UP, Pin.PULL_DOWN o una resistencia.",p.name);return 0;}
  if(v>=2)p.last=1;else if(v<=.8)p.last=0;return p.last;
 }
 analog(p){
  p.read=true;p.analog=true;const v=this.volts(p);if(v===null){this.warn("FLOATING","El pin "+p.name+" está al aire: en una placa real daría valores al azar.",p.name);return 0;}
  const top=2**p.adc.resolutionBits,n=Math.max(0,Math.min(top-1,Math.floor(v*top/p.adc.defaultReferenceVoltage+1e-9)));return n*16+(n>>8); // 12 bits estirados a 16, como read_u16
 }
 setInput(pin,volts){
  const p=this.pins.find(x=>x.name===pin||x.number===pin);if(!p)throw new RangeError("No existe el pin "+pin+".");
  if(volts===null)this.inputs.delete(p.number);else if(Number.isFinite(volts))this.inputs.set(p.number,volts);else throw new TypeError("La tensión debe ser un número o null.");
 }
 warn(code,message,about=""){const key=code+":"+about;if(this.said.has(key))return;this.said.add(key);this.diagnostics.push({code,message,severity:"warning",line:this.line,column:1});}
 // --- Máquina
 attribute(o,n){
  if(o&&o.k==="module"){if(MODULES[o.name].includes(n))return LIB[n];throw new Fault("ATTRIBUTE",o.name==="machine"&&LATER[n]||"«"+o.name+"» no tiene «"+n+"» en esta placa virtual.");}
  if(o&&o.k==="class"&&o.name==="Pin"&&n in PIN_CONST)return PIN_CONST[n];if(o&&o.k==="pin"&&n in PIN_CONST)return PIN_CONST[n];
  const t=typeOf(o),m=METHOD[t];if(m&&Object.prototype.hasOwnProperty.call(m,n))return{k:"bound",o,f:m[n],name:n};
  throw new Fault("ATTRIBUTE",(o===null?"Aquí no hay nada (None)":kind(o)[0].toUpperCase()+kind(o).slice(1))+" no tiene «."+n+"»."+(METHODS[t]?" Tiene: "+METHODS[t].map(x=>"."+x).join(", ")+".":""));
 }
 call(f,args,names){
  let kw=null;if(names){kw={};for(let i=names.length-1;i>=0;i--)kw[names[i]]=args.pop();}
  if(f&&f.k==="fn"){
   const d=f.f,n=d.params.length,L=new Array(d.names.length).fill(undefined);if(args.length>n)throw new Fault("ARGUMENTS","«"+d.name+"» recibe "+n+(n===1?" dato":" datos")+" y le has pasado "+args.length+".");
   for(let i=0;i<args.length;i++)L[i]=args[i];if(kw)for(const k in kw){const i=d.params.indexOf(k);if(i<0)throw new Fault("ARGUMENTS","«"+d.name+"» no recibe ningún dato llamado «"+k+"».");if(L[i]!==undefined)throw new Fault("ARGUMENTS","«"+d.name+"» recibe «"+k+"» dos veces.");L[i]=kw[k];}
   for(let i=0;i<n;i++)if(L[i]===undefined){const j=i-(n-d.optional);if(j<0)throw new Fault("ARGUMENTS","A «"+d.name+"» le falta el dato «"+d.params[i]+"».");L[i]=f.defaults[j];}
   if(this.frames.length>=DEEP)throw new Fault("RECURSION","«"+d.name+"» se llama a sí misma demasiadas veces: no cabe en la memoria de la placa.");
   this.frames.push({pc:this.pc,L:this.L,f:d,depth:this.S.length});this.L=L;this.pc=d.start;return;
  }
  let v;this.now+=NATIVE;
  if(f&&(f.k==="native"||f.k==="class")){if(!f.f){const g=FN[f.name];if(!g)throw new Fault("TYPE_ERROR","No se puede llamar a "+kind(f)+".");v=g(this,args,kw);}else{if(kw)for(const k in kw)if(!(KW[f.name]||[]).includes(k))throw new Fault("ARGUMENTS","«"+f.name+"» no recibe «"+k+"».");v=f.f(this,args,kw);}}
  else if(f&&f.k==="bound"){if(kw&&f.o&&f.o.k==="pwm"&&f.name==="init"){for(const k in kw)if(!KW.init.includes(k))throw new Fault("ARGUMENTS","«init» no recibe «"+k+"».");}else if(kw)throw new Fault("ARGUMENTS","«"+f.name+"» no recibe datos con nombre.");v=f.f(this,f.o,args,kw);}
  else if(f&&f.k==="pin")v=METHOD.Pin.value(this,f,args);
  else throw new Fault("NOT_CALLABLE",kind(f)[0].toUpperCase()+kind(f).slice(1)+" no se puede usar con paréntesis, como una función.");
  this.S.push(v);
 }
 run(limit,steps,byLine,onChange){
  if(this.status==="error")return;if(this.status==="done"){this.now=Math.max(this.now,Number.isFinite(limit)?limit:this.now);return;}
  const code=this.program.code,S=this.S,G=this.G;let left=steps,halt=false,started=!this.halted;this.halted=false;this.status="running";this.changed=false;
  try{
   while(left>0&&!halt){
    left--;if(this.wake>this.now){if(this.wake>limit){this.now=Math.max(this.now,limit);break;}this.now=this.wake;}
    if(this.now>=limit)break;
    const i=code[this.pc++];this.now+=COST;
    switch(i[0]){
     case CONST:S.push(i[1]);break;
     case LOADG:{const v=G.get(i[1]);if(v!==undefined){S.push(v);break;}if(Object.prototype.hasOwnProperty.call(GLOBAL,i[1])){S.push(GLOBAL[i[1]]);break;}throw new Fault("NAME_ERROR","«"+i[1]+"» todavía no tiene valor.");}
     case STOREG:G.set(i[1],S.pop());break;
     case LOADL:{const v=this.L[i[1]];if(v===undefined)throw new Fault("LOCAL_ERROR","«"+i[2]+"» todavía no tiene valor dentro de esta función."+(G.has(i[2])?" Para cambiar la del programa, escribe antes: global "+i[2]:""));S.push(v);break;}
     case STOREL:this.L[i[1]]=S.pop();break;
     case BINARY:{const b=S.pop();S.push(i[1](S.pop(),b));break;}
     case UNARY:S.push(i[1](S.pop()));break;
     case JUMP:this.pc=i[1];break;
     case JFALSE:if(!truth(S.pop()))this.pc=i[1];break;
     case JFKEEP:if(!truth(S[S.length-1]))this.pc=i[1];else S.pop();break;
     case JTKEEP:if(truth(S[S.length-1]))this.pc=i[1];else S.pop();break;
     case CALL:{const n=i[1]+(i[2]?i[2].length:0),args=n?S.splice(S.length-n,n):[];this.call(S.pop(),args,i[2]);break;}
     case RETURN:{const v=S.pop(),f=this.frames.pop();this.pc=f.pc;this.L=f.L;S.length=f.depth;S.push(v);break;} // un for a medias deja su recorrido en la pila
     case POP:S.pop();break;
     case LINE:
      this.now-=COST;if(onChange&&this.changed||byLine&&started){this.pc--;this.halted=halt=true;if(byLine)this.line=i[1];break;}
      started=true;this.line=i[1];break;
     case LIST:S.push({k:"list",a:i[1]?S.splice(S.length-i[1],i[1]):[]});break;
     case TUPLE:S.push({k:"tuple",a:i[1]?S.splice(S.length-i[1],i[1]):[]});break;
     case INDEX:{const k=S.pop(),a=S.pop();if(isSeq(a))S.push(a.a[place(a.a,k)]);else if(typeof a==="string"){const c=[...a];S.push(c[place(c,k)]);}else if(a&&a.k==="range")S.push(a.a+a.s*place({length:span(a)},k));else throw new Fault("TYPE_ERROR",kind(a)[0].toUpperCase()+kind(a).slice(1)+" no tiene posiciones.");break;}
     case SETINDEX:{let v,k,a;if(i[1]){v=S.pop();k=S.pop();a=S.pop();}else{k=S.pop();a=S.pop();v=S.pop();}if(!a||a.k!=="list")throw new Fault("TYPE_ERROR",kind(a)[0].toUpperCase()+kind(a).slice(1)+" no se puede cambiar por posiciones.");a.a[place(a.a,k)]=v;break;}
     case ATTR:S.push(this.attribute(S.pop(),i[1]));break;
     case ITER:{const v=S.pop();S.push(v&&v.k==="range"?{k:"iter",r:v,i:0,n:span(v)}:{k:"iter",a:typeof v==="string"?[...v]:isSeq(v)?v.a:(()=>{throw new Fault("TYPE_ERROR","No se puede recorrer "+kind(v)+" con for."+(isInt(v)?" ¿Querías escribir range("+v+")?":""));})(),i:0});break;}
     case NEXT:{const it=S[S.length-1],n=it.r?it.n:it.a.length;if(it.i>=n){S.pop();this.pc=i[1];}else{S.push(it.r?it.r.a+it.i*it.r.s:it.a[it.i]);it.i++;}break;}
     case DEF:{const f=i[1];S.push({k:"fn",f,defaults:f.optional?S.splice(S.length-f.optional,f.optional):[]});break;}
     case UNPACK:{const v=items("=",S.pop());if(v.length!==i[1])throw new Fault("VALUE_ERROR","Hay "+i[1]+" variables a la izquierda y "+v.length+" valores a la derecha.");for(let k=v.length-1;k>=0;k--)S.push(v[k]);break;}
     case SWAP:{const b=S.pop(),a=S.pop();S.push(b,a);break;}
     case DUP2:if(i[1]===2)S.push(S[S.length-2],S[S.length-1]);else S.push(S[S.length-1]);break;
     case CHAIN:{const b=S.pop(),a=S.pop();S.push(b,i[1](a,b));break;}
     case FSTR:S.push(S.splice(S.length-i[1],i[1]).map(x=>str(x)).join(""));break;
     case IMPORT:S.push(i[2]?LIB[i[2]]:MODULE[i[1]]);break;
     case DROPITER:S.pop();break;
     case END:this.status="done";halt=true;if(Number.isFinite(limit))this.now=Math.max(this.now,limit);break;
    }
   }
  }catch(e){if(!(e instanceof Fault))throw e;this.status="error";this.fault={code:e.code,message:e.message,severity:"error",line:this.line,column:1};this.diagnostics.push(this.fault);}
  this.steps+=steps-left;
 }
 /** Avanza `micros` de tiempo virtual. `behind` es true si se agotaron las instrucciones antes de llegar. */
 advance({micros,maxSteps=2e6,stopOnPinChange=false}={}){
  if(!(micros>=0))throw new TypeError("Indica cuántos microsegundos avanzar.");
  const target=this.now+micros,before=this.steps;this.run(target,maxSteps,false,stopOnPinChange);
  return{status:this.status,micros:this.now,steps:this.steps-before,pinChange:this.changed,behind:this.status!=="error"&&this.now<target};
 }
 /** Ejecuta hasta la línea siguiente. Las esperas se saltan: el reloj virtual avanza de golpe. */
 step(){this.run(Infinity,1e6,true,false);return{status:this.status,micros:this.now,line:this.line};}
 pinStates(){return this.pins.map(p=>({name:p.name,number:p.number,mode:p.mode,used:p.set||p.read,analog:p.analog,pwm:true,level:p.pwm?this.duty(p)>0?1:0:p.mode==="OUTPUT"?p.level:p.mode==="INPUT_PULLUP"?1:0,duty:this.duty(p),freq:p.pwm&&p.pwm.slice.on?p.pwm.slice.hz:null,tone:null,pulse:null,volts:this.volts(p)}));}
 micros(){return this.now;}
 snapshot(){
  const show=(name,v)=>v===undefined||v!==null&&typeof v==="object"&&["fn","module","class","native","bound"].includes(v.k)?null:{name,type:typeOf(v),value:v!==null&&typeof v==="object"?repr(v):v,text:repr(v)},f=this.frames[this.frames.length-1];
  return{status:this.status,micros:this.now,line:this.line,function:f?f.f.name:null,fault:this.fault,waiting:this.wake>this.now,sending:false,reading:false,baud:0,led:this.led.pwm?this.duty(this.led):this.led.mode==="OUTPUT"?this.led.level:0,
   pins:this.pinStates(),globals:[...this.G].map(([n,v])=>show(n,v)).filter(Boolean),locals:f?f.f.names.map((n,k)=>show(n,this.L[k])).filter(Boolean):[],diagnostics:this.diagnostics.slice()};
 }
}
function create({program,board}={}){
 if(!program||program.language!=="micropython")throw new TypeError("Falta un programa comprobado con MicroPython.check.");
 if(!board||!Array.isArray(board.pins)||board.architecture!=="RP2040")throw new TypeError("Falta el perfil de la Raspberry Pi Pico.");
 return new Runtime(program,board);
}
const api={VERSION,check,create};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.MicroPython=api;
})(typeof globalThis!=="undefined"?globalThis:this);
