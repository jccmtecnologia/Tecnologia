(function(root){"use strict";
/**
 * Motor A1 · lectura y comprobación de programas de Arduino (subconjunto de C++ para placas AVR de 8 bits).
 *
 *   check(source) → {ok, diagnostics:[{code, message, severity, line, column}], program}
 *
 * Si `ok` es false no hay programa. Lo que no se admite se rechaza con su línea: nunca se ejecuta a medias ni se ignora.
 * Los tipos tienen el tamaño real de la placa: int, 16 bits; long y float, 32. El programa resultante es una lista de
 * instrucciones sencillas para una pila, que ejecuta `ejecucion.js`.
 */
const VERSION="1.0.0",MAX_SOURCE=40000,SRAM=2048;

// ---------- Tipos ----------
const T={
 void:{size:0},bool:{size:1,int:true,max:1,min:0},char:{size:1,int:true,min:-128,max:127},i8:{size:1,int:true,min:-128,max:127},byte:{size:1,int:true,min:0,max:255},
 int:{size:2,int:true,min:-32768,max:32767},uint:{size:2,int:true,min:0,max:65535},long:{size:4,int:true,min:-2147483648,max:2147483647},ulong:{size:4,int:true,min:0,max:4294967295},
 float:{size:4},text:{size:2},String:{size:6},Servo:{size:3},
};
const NAMES={void:"void",bool:"bool",char:"char",i8:"int8_t",byte:"byte",int:"int",uint:"unsigned int",long:"long",ulong:"unsigned long",float:"float",text:"texto",String:"String",Servo:"Servo"};
const typeName=t=>t.array?NAMES[t.array]+"[]":NAMES[t];
const isInt=t=>Boolean(T[t]&&T[t].int),isNumber=t=>isInt(t)||t==="float",isText=t=>t==="text"||t==="String"||(t&&t.array==="char");
const TYPE_WORDS={void:"void",bool:"bool",boolean:"bool",byte:"byte",word:"uint",float:"float",double:"float",String:"String",
 int8_t:"i8",uint8_t:"byte",int16_t:"int",uint16_t:"uint",int32_t:"long",uint32_t:"ulong",size_t:"uint"};
const TYPE_PARTS=new Set(["int","char","long","short","unsigned","signed"]),QUALIFIERS=new Set(["const","static","volatile","constexpr","PROGMEM"]);
/** Ajusta un número al tamaño de su tipo, como hace la placa. */
const WRAP={
 bool:v=>v?1:0,char:v=>(fix(v)<<24)>>24,i8:v=>(fix(v)<<24)>>24,byte:v=>fix(v)&255,int:v=>(fix(v)<<16)>>16,uint:v=>fix(v)&65535,long:v=>fix(v)|0,ulong:v=>fix(v)>>>0,float:v=>Math.fround(v),
};
function fix(v){return Number.isInteger(v)?v:Number.isFinite(v)?Math.trunc(v):0;}
const promote=t=>isInt(t)&&T[t].size<2?"int":t;
function common(a,b){
 a=promote(a);b=promote(b);
 if(a==="float"||b==="float")return"float";
 for(const t of ["ulong","long","uint"])if(a===t||b===t)return t;
 return"int";
}

// ---------- Operaciones. Reciben valores ya convertidos al tipo `t` ----------
class Fault extends Error{constructor(code,message){super(message);this.code=code;}}
const zero=()=>{throw new Fault("DIVISION_BY_ZERO","División entre cero. Comprueba el divisor antes de dividir.");};
const ARITH={
 "+":t=>{const w=WRAP[t];return(a,b)=>w(a+b);},"-":t=>{const w=WRAP[t];return(a,b)=>w(a-b);},
 "*":t=>{const w=WRAP[t];return t==="float"?(a,b)=>w(a*b):t==="ulong"?(a,b)=>Math.imul(a,b)>>>0:(a,b)=>w(Math.imul(a,b));},
 "/":t=>{const w=WRAP[t];return t==="float"?(a,b)=>w(a/b):(a,b)=>b===0?zero():w(Math.trunc(a/b));},
 "%":t=>{const w=WRAP[t];return(a,b)=>b===0?zero():w(a%b);},
 "&":t=>{const w=WRAP[t];return(a,b)=>w(a&b);},"|":t=>{const w=WRAP[t];return(a,b)=>w(a|b);},"^":t=>{const w=WRAP[t];return(a,b)=>w(a^b);},
 "<<":t=>{const w=WRAP[t],n=T[t].size*8;return(a,b)=>b<0||b>=n?0:w(a<<b);},
 ">>":t=>{const n=T[t].size*8,s=T[t].min<0;return s?(a,b)=>a>>(b<0||b>=n?31:b):(a,b)=>b<0||b>=n?0:a>>>b;},
};
const COMPARE={"==":(a,b)=>a===b?1:0,"!=":(a,b)=>a!==b?1:0,"<":(a,b)=>a<b?1:0,">":(a,b)=>a>b?1:0,"<=":(a,b)=>a<=b?1:0,">=":(a,b)=>a>=b?1:0};
/** Ciclos de reloj aproximados de una operación en una placa de 8 bits. */
function cost(op,t){
 const k=t==="float"?2:T[t].size>2?1:0;
 if(op==="/"||op==="%")return[200,600,480][k];
 if(op==="*")return[8,60,150][k];
 if(op==="<<"||op===">>")return[10,30,0][k];
 return[2,4,100][k];
}

// ---------- Errores ----------
class Problem extends Error{constructor(code,message,at){super(message);this.code=code;this.at=at;}}
const quote=s=>"«"+s+"»";
function distance(a,b){
 let row=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));row=next;}
 return row[b.length];
}
function similar(name,known){
 const low=name.toLowerCase();let best=null,score=name.length>4?3:2;
 if(name.length<3)score=.4;
 for(const k of known){const d=k.toLowerCase()===low?0:distance(low,k.toLowerCase())+.5;if(d<score){score=d;best=k;}}
 return best;
}

// ---------- Lectura de palabras ----------
/** Los textos se guardan como los bytes UTF-8 que tendría la placa: «ñ» ocupa dos. */
function bytes(text){
 let out="";
 for(const ch of text){const c=ch.codePointAt(0);
  if(c<128)out+=ch;else if(c<2048)out+=String.fromCharCode(192|c>>6,128|c&63);
  else if(c<65536)out+=String.fromCharCode(224|c>>12,128|c>>6&63,128|c&63);else out+=String.fromCharCode(240|c>>18,128|c>>12&63,128|c>>6&63,128|c&63);}
 return out;
}
const OPERATORS=["<<=",">>=","...","++","--","&&","||","==","!=","<=",">=","+=","-=","*=","/=","%=","&=","|=","^=","<<",">>","->","::","+","-","*","/","%","=","<",">","!","~","&","|","^","?",":",";",",",".","(",")","[","]","{","}"];
const ESCAPES={n:"\n",r:"\r",t:"\t","0":"\0","\\":"\\","\"":"\"","'":"'",a:"\x07",b:"\b",f:"\f",v:"\v"};
function tokenize(source,warn){
 const out=[],macros=new Map();let i=0,line=1,start=0,fresh=true;
 const here=()=>({line,column:i-start+1});
 const fail=(code,message,at=here())=>{throw new Problem(code,message,at);};
 function word(){ // una palabra, un número, un texto o un signo
  const at=here(),rest=source.slice(i,i+80);let m;
  const token=(t,v,n,extra)=>{const k={t,v,...at,raw:source.slice(i,i+n),...extra};i+=n;k.after=here();return k;};
  if((m=/^[A-Za-z_]\w*/.exec(source.slice(i,i+200))))return token("id",m[0],m[0].length);
  if((m=/^(0[xX][0-9a-fA-F]+|0[bB][01]+|\d+)([uUlL]*)(?![\w.])/.exec(rest))){
   const d=m[1],hex=/^0[xX]/.test(d),bin=/^0[bB]/.test(d),octal=!hex&&!bin&&/^0\d/.test(d);
   if(octal&&/[89]/.test(d))fail("BAD_NUMBER","El número "+d+" empieza por 0 y eso significa octal (solo cifras del 0 al 7). Quita el 0 inicial.");
   const v=octal?parseInt(d,8):Number(d),s=m[2].toLowerCase();
   if(octal)warn("OCTAL","Un número que empieza por 0 está en octal: "+d+" vale "+v+". Quita el 0 inicial si querías "+Number(d)+".",at);
   if(v>4294967295)fail("BAD_NUMBER","El número "+d+" no cabe en ningún tipo entero.");
   const fits=["int",...(hex||bin||octal?["uint"]:[]),"long","ulong"].filter(t=>v<=T[t].max&&(!s.includes("u")||T[t].min===0)&&(!s.includes("l")||T[t].size===4));
   if(s.includes("u")&&!s.includes("l")&&v<=65535)fits.unshift("uint");
   return token("num",v,m[0].length,{ty:fits[0]||"ulong"});
  }
  if((m=/^(\d+\.\d*|\.\d+|\d+(?=[eE]))([eE][+-]?\d+)?[fF]?(?!\w)/.exec(rest)))return token("num",Math.fround(parseFloat(m[0])),m[0].length,{ty:"float"});
  if(/^\.?\d/.test(rest))fail("BAD_NUMBER","No se entiende el número "+quote(/^[\w.]+/.exec(rest)[0])+". Los decimales llevan punto y un nombre no puede empezar por una cifra.");
  const c=source[i];
  if(c==="\""||c==="'"){
   let j=i+1,v="";
   for(;;j++){
    if(j>=source.length||source[j]==="\n")fail("UNCLOSED_TEXT",c==="\""?"Falta cerrar las comillas del texto.":"Falta cerrar la comilla simple.",at);
    if(source[j]===c)break;
    if(source[j]!=="\\"){v+=source[j];continue;}
    const e=source[++j],x=/^x([0-9a-fA-F]{1,2})/.exec(source.slice(j,j+3));
    if(x){v+=String.fromCharCode(parseInt(x[1],16));j+=x[1].length;}
    else if(e in ESCAPES)v+=ESCAPES[e];else fail("BAD_ESCAPE","No se admite \\"+e+" dentro de un texto.",at);
   }
   if(c==="\"")return token("str",/\\x/.test(source.slice(i,j))?v:bytes(v),j-i+1);
   if(v.length!==1||v.charCodeAt(0)>255||(v.charCodeAt(0)>127&&!/\\x/.test(source.slice(i,j))))fail("BAD_CHAR","Entre comillas simples va un solo carácter, sin tildes ni ñ. Para un texto, usa comillas dobles.",at);
   return token("num",WRAP.char(v.charCodeAt(0)),j-i+1,{ty:"char"});
  }
  const op=OPERATORS.find(o=>rest.startsWith(o));
  if(op)return token("op",op,op.length);
  if("“”«»‘’".includes(c))fail("SMART_QUOTES","Esas comillas son de un procesador de textos. Escribe comillas rectas: \" o '.");
  fail("BAD_CHARACTER","El carácter "+quote(String.fromCodePoint(source.codePointAt(i)))+" no puede ir aquí."+(/[À-ÿ]/.test(c)?" Los nombres no llevan tildes ni ñ.":""));
 }
 const skip=()=>{ // espacios y comentarios; devuelve true si cambia de línea
  let jumped=false;
  for(;;){
   const c=source[i];
   if(c==="\n"){i++;line++;start=i;jumped=true;fresh=true;}
   else if(c===" "||c==="\t"||c==="\r"||c==="\u00a0"||c==="\ufeff")i++;
   else if(source.startsWith("//",i)){while(i<source.length&&source[i]!=="\n")i++;}
   else if(source.startsWith("/*",i)){
    const at=here(),end=source.indexOf("*/",i+2);if(end<0)fail("UNCLOSED_COMMENT","Este comentario /* no se cierra con */.",at);
    for(;i<end+2;i++)if(source[i]==="\n"){line++;start=i+1;jumped=true;}
   }else return jumped;
  }
 };
 function put(token,open=[]){ // sustituye las constantes de #define
  if(token.t!=="id"||!macros.has(token.v)||open.includes(token.v)){out.push(token);return;}
  for(const k of macros.get(token.v))put({...k,line:token.line,column:token.column,after:token.after},[...open,token.v]);
 }
 for(;;){
  skip();if(i>=source.length)break;
  if(source[i]==="#"&&fresh){
   const at=here(),text=source.slice(i,source.indexOf("\n",i)<0?source.length:source.indexOf("\n",i)),d=/^#\s*(\w*)/.exec(text)[1];
   if(d==="include"){
    const lib=(/[<"]([^>"]+)/.exec(text)||[])[1]||"";
    if(lib==="Servo.h")out.servo=true;else if(lib!=="Arduino.h")fail("NO_LIBRARY","El simulador no incluye la biblioteca "+quote(lib.replace(/\.h$/,""))+". Solo admite Servo.",at);
    i+=text.length;continue;
   }
   if(d!=="define")fail("UNSUPPORTED","No se admite #"+d+". De las órdenes con #, solo se admite #define con una constante.",at);
   i+=/^#\s*define/.exec(text)[0].length;skip();const name=word();
   if(name.t!=="id"||name.line!==at.line)fail("BAD_DEFINE","Después de #define va un nombre y su valor.",at);
   if(source[i]==="(")fail("UNSUPPORTED","No se admite #define con paréntesis. Escribe una función.",at);
   const body=[];while(!skip()&&i<source.length)body.push(word());
   if(body.length&&body[body.length-1].v===";")warn("DEFINE_SEMICOLON","#define no lleva punto y coma: se copiaría en cada uso de "+name.v+".",at);
   if(body.length&&body[0].v==="=")fail("BAD_DEFINE","#define no lleva el signo =. Escribe: #define "+name.v+" valor",at);
   macros.set(name.v,body);fresh=true;continue;
  }
  fresh=false;put(word());
  if(out.length>20000)fail("TOO_LONG","El programa es demasiado largo para el simulador.");
 }
 out.push({t:"eof",v:"el final del programa",raw:"el final del programa",...here()});
 return out;
}

// ---------- Estructura del programa ----------
const ASSIGN=new Set(["=","+=","-=","*=","/=","%=","&=","|=","^=","<<=",">>="]);
const LEVELS=[["||"],["&&"],["|"],["^"],["&"],["==","!="],["<",">","<=",">="],["<<",">>"],["+","-"],["*","/","%"]];
const STATEMENTS=new Set(["if","else","for","while","do","switch","case","default","break","continue","return"]);
const UNSUPPORTED_WORDS={goto:"goto",struct:"struct",class:"class",enum:"enum",typedef:"typedef",union:"union",template:"template",new:"new",delete:"delete",try:"try",namespace:"namespace",using:"using",auto:"auto"};
function parse(tokens){
 let p=0;const braces=[],words=tokens.servo?{...TYPE_WORDS,Servo:"Servo"}:TYPE_WORDS;
 const peek=(n=0)=>tokens[Math.min(p+n,tokens.length-1)],is=v=>peek().t==="op"&&peek().v===v,isWord=v=>peek().t==="id"&&peek().v===v;
 const take=()=>tokens[p<tokens.length-1?p++:p],accept=v=>is(v)?take():null;
 const fail=(code,message,at=peek())=>{throw new Problem(code,message,at);};
 const shown=t=>t.t==="eof"?t.v:quote(t.raw);
 function expect(v,where=""){
  if(is(v))return take();
  const prev=tokens[p-1]||peek();
  if(v===";"){
   if(peek().line===prev.line&&[")","]"].includes(peek().v))fail("UNBALANCED","Sobra "+shown(peek())+": no hay ninguno abierto.");
   if(peek().line===prev.line&&peek().t!=="eof"&&peek().v!=="}")fail("MISSING_SEMICOLON","Falta un punto y coma o un signo entre "+shown(prev)+" y "+shown(peek())+".");
   fail("MISSING_SEMICOLON","Falta un punto y coma (;) después de "+shown(prev)+".",prev.after?{line:prev.line,column:prev.after.column}:prev);
  }
  if(peek().t==="eof"&&braces.length)fail("UNCLOSED_BRACE","Falta cerrar la llave { de la línea "+braces[braces.length-1].line+".",braces[braces.length-1]);
  fail(v===")"||v==="]"?"UNBALANCED":"SYNTAX",(v===")"?"Falta cerrar un paréntesis":v==="]"?"Falta cerrar un corchete":"Falta "+quote(v))+where+". En su lugar aparece "+shown(peek())+".",peek().line===prev.line?peek():prev);
 }
 function name(what){
  const t=peek();if(t.t==="num"&&tokens[p-1].v===","&&tokens[p-2]&&tokens[p-2].t==="num")fail("DECIMAL_COMMA","Los decimales llevan punto: "+tokens[p-2].raw+"."+t.raw+".",tokens[p-2]);
  if(t.t!=="id")fail("BAD_NAME","Falta el nombre de "+what+". En su lugar aparece "+shown(t)+".");
  if(Object.hasOwn(words,t.v)||TYPE_PARTS.has(t.v)||STATEMENTS.has(t.v))fail("BAD_NAME",quote(t.v)+" es una palabra reservada: no puede ser el nombre de "+what+".");
  return take();
 }
 const startsType=()=>peek().t==="id"&&(TYPE_PARTS.has(peek().v)||QUALIFIERS.has(peek().v)||(Object.hasOwn(words,peek().v)&&!(peek(1).t==="op"&&peek(1).v==="(")));
 function type(){
  const at=peek(),q={const:false,static:false},parts=[];let base=null;
  for(;peek().t==="id";){
   const w=peek().v;
   if(QUALIFIERS.has(w)){take();if(w==="const"||w==="constexpr")q.const=true;if(w==="static")q.static=true;}
   else if(!base&&TYPE_PARTS.has(w))parts.push(take().v);
   else if(!base&&!parts.length&&Object.hasOwn(words,w)){take();base=words[w];}
   else break;
  }
  if(!base){
   const n=w=>parts.filter(x=>x===w).length,un=n("unsigned")>0;
   if(!parts.length)fail("BAD_TYPE","Falta el tipo de la variable (int, float, bool…).",at);
   if(n("long")>1)fail("UNSUPPORTED","No se admite long long.",at);
   base=n("char")?(un?"byte":n("signed")?"i8":"char"):n("long")?(un?"ulong":"long"):un?"uint":"int";
  }
  if(is("*")){if(base!=="char")fail("UNSUPPORTED","No se admiten punteros (*).");take();base="text";if(isWord("const"))take();}
  if(is("&"))fail("UNSUPPORTED","No se admiten parámetros por referencia (&). Devuelve el valor con return o usa una variable global.");
  return{ty:base,...q,at};
 }
 const node=(k,at,more)=>({k,line:at.line,column:at.column,...more});

 // Expresiones
 function expression(){const e=assignment();if(!is(","))return e;const list=[e];while(accept(","))list.push(assignment());return node("comma",e,{list});}
 function assignment(){
  const left=ternary();
  if(peek().t==="op"&&ASSIGN.has(peek().v)){const op=take();return node("assign",op,{op:op.v,left,right:assignment()});}
  return left;
 }
 function ternary(){const c=binary(0);if(!is("?"))return c;const at=take(),a=assignment();expect(":"," de la condición con ?");return node("ternary",at,{c,a,b:assignment()});}
 function binary(level){
  if(level===LEVELS.length)return unary();
  let left=binary(level+1);
  while(peek().t==="op"&&LEVELS[level].includes(peek().v)){const op=take();left=node("binary",op,{op:op.v,left,right:binary(level+1)});}
  return left;
 }
 function unary(){
  const t=peek();
  if(t.t==="op"){
   if(["!","-","+","~"].includes(t.v)){take();return node("unary",t,{op:t.v,e:unary()});}
   if(t.v==="++"||t.v==="--"){take();return node("step",t,{delta:t.v==="++"?1:-1,prefix:true,e:unary()});}
   if(t.v==="&"||t.v==="*")fail("UNSUPPORTED","No se admiten punteros ("+t.v+").");
   if(t.v==="("&&peek(1).t==="id"&&(TYPE_PARTS.has(peek(1).v)||Object.hasOwn(TYPE_WORDS,peek(1).v))&&!(peek(2).t==="op"&&peek(2).v==="(")){take();const to=type();expect(")");return node("cast",t,{to:to.ty,e:unary()});}
  }
  return postfix();
 }
 function args(){const list=[];expect("(");if(!is(")"))do list.push(assignment());while(accept(","));expect(")");return list;}
 function postfix(){
  let e=primary();
  for(;;){
   const t=peek();
   if(is("[")){take();const i=expression();expect("]");e=node("index",t,{a:e,i});}
   else if(is(".")){take();const m=name("la función después del punto");if(!is("("))fail("UNSUPPORTED","Después de ."+m.v+" van paréntesis.",m);e=node("method",m,{object:e,name:m.v,args:args()});}
   else if(is("++")||is("--")){take();e=node("step",t,{delta:t.v==="++"?1:-1,prefix:false,e});}
   else return e;
  }
 }
 function primary(){
  const t=peek();
  if(t.t==="num"){take();return node("num",t,{v:t.v,ty:t.ty});}
  if(t.t==="str"){let v="";while(peek().t==="str")v+=take().v;return node("str",t,{v});}
  if(accept("(")){const e=expression();expect(")");return node("group",t,{e});}
  if(t.t==="id"&&!STATEMENTS.has(t.v)){
   if(Object.hasOwn(UNSUPPORTED_WORDS,t.v))fail("UNSUPPORTED","No se admite "+t.v+".");
   if(t.v==="sizeof"){take();expect("(");let r;if(startsType())r=node("sizeof",t,{to:type().ty});else r=node("sizeof",t,{e:expression()});expect(")");return r;}
   if(TYPE_PARTS.has(t.v)||Object.hasOwn(TYPE_WORDS,t.v)){const to=type().ty,a=args();return node("convert",t,{to,args:a});}
   take();if(is("("))return node("call",t,{name:t.v,args:args()});
   return node("name",t,{name:t.v});
  }
  if(t.t==="op"&&t.v==="{")fail("UNSUPPORTED","Una lista { } solo puede dar los valores iniciales de una tabla.");
  if(t.t==="eof"&&braces.length)expect("}");
  fail("SYNTAX",p&&tokens[p-1].t==="op"&&!["(","{",";","}"].includes(tokens[p-1].v)?"Falta un valor después de "+shown(tokens[p-1])+". En su lugar aparece "+shown(t)+".":"No se esperaba "+shown(t)+" aquí.");
 }

 // Instrucciones
 function declarators(q,first,global){
  const list=[];
  for(let n=first||name("la variable");;n=name("la variable")){
   let size=null,init=null,dims=0;
   while(accept("[")){if(++dims>1)fail("UNSUPPORTED","No se admiten tablas de dos dimensiones.",tokens[p-1]);size=is("]")?"auto":expression();expect("]");}
   if(accept("=")){
    if(is("{")){const at=take(),values=[];while(!is("}")){values.push(assignment());if(!accept(","))break;}expect("}");init=node("list",at,{values});}
    else init=assignment();
   }else if(is("(")){if(!global&&(q.ty==="void"||n.v==="loop"||n.v==="setup"))fail("UNCLOSED_BRACE","La función "+n.v+"() empieza dentro de otra: falta cerrar la llave { de la línea "+braces[braces.length-1].line+".",braces[braces.length-1]);fail("UNSUPPORTED",global?"Aquí se esperaba una función con sus parámetros: tipo y nombre.":"Da el valor inicial con el signo =.");}
   if(peek().t==="op"&&peek().v==="{")fail("UNSUPPORTED","Da el valor inicial con el signo =.");
   list.push(node("var",n,{name:n.v,ty:q.ty,const:q.const,static:q.static||Boolean(global),size,init}));
   if(!accept(","))break;
  }
  expect(";");return list;
 }
 function block(){const at=expect("{"),body=[];braces.push(at);while(!is("}")){if(peek().t==="eof")expect("}");body.push(statement());}take();braces.pop();return node("block",at,{body});}
 const empty=(s,word,at)=>{if(s.k==="empty")s.suspicious=word;return s;};
 function statement(){
  const t=peek();
  if(is("{"))return block();
  if(accept(";"))return node("empty",t);
  if(t.t==="id"){
   if(startsType())return node("declare",t,{list:declarators(type(),null,false)});
   switch(t.v){
    case"if":{take();expect("("," después de if");const c=expression();expect(")");const a=empty(statement(),"if");let b=null;if(isWord("else")){take();b=statement();}return node("if",t,{c,a,b});}
    case"else":fail("ORPHAN_ELSE","Este else no tiene un if delante. Revisa las llaves o un punto y coma después de if ( ).");break;
    case"while":{take();expect("("," después de while");const c=expression();expect(")");return node("while",t,{c,body:empty(statement(),"while")});}
    case"do":{take();const body=statement();if(!isWord("while"))fail("SYNTAX","Después de do { } va while (condición);");take();expect("(");const c=expression();expect(")");expect(";");return node("do",t,{c,body});}
    case"for":{
     take();expect("("," después de for");let init=null,c=null,step=null;
     if(!accept(";")){if(startsType())init=node("declare",peek(),{list:declarators(type(),null,false)});else{init=node("expr",peek(),{e:expression()});expect(";");}}
     if(!is(";"))c=expression();
     if(is(")"))fail("BAD_FOR","Un for lleva tres partes separadas por dos puntos y coma: for (inicio; condición; paso).");
     expect(";");if(!is(")"))step=expression();expect(")");return node("for",t,{init,c,step,body:empty(statement(),"for")});
    }
    case"switch":{
     take();expect("("," después de switch");const e=expression();expect(")");const at=expect("{"),cases=[];braces.push(at);
     while(!is("}")){
      const s=peek();
      if(isWord("case")){take();const v=ternary();if(is("..."))fail("UNSUPPORTED","No se admiten rangos (...) en case.");expect(":"," después de case");cases.push({v,at:s,body:[]});}
      else if(isWord("default")){take();expect(":"," después de default");cases.push({v:null,at:s,body:[]});}
      else if(s.t==="eof")expect("}");
      else if(!cases.length)fail("SYNTAX","Dentro de switch, lo primero es un case.");
      else cases[cases.length-1].body.push(statement());
     }
     take();braces.pop();return node("switch",t,{e,cases});
    }
    case"case":case"default":fail("SYNTAX",quote(t.v)+" solo puede ir dentro de un switch.");break;
    case"break":case"continue":take();expect(";");return node(t.v,t);
    case"return":{take();const e=is(";")?null:expression();expect(";");return node("return",t,{e});}
   }
   if(Object.hasOwn(UNSUPPORTED_WORDS,t.v))fail("UNSUPPORTED","No se admite "+t.v+".");
   if(peek(1).t==="id"&&!STATEMENTS.has(peek(1).v))unknownType(t);
  }
  const e=expression();expect(";");return node("expr",t,{e});
 }
 function unknownType(t){
  if(t.v==="Servo")fail("UNKNOWN_TYPE","Para usar un Servo falta #include <Servo.h> en la primera línea.",t);
  const near=similar(t.v,[...Object.keys(TYPE_WORDS),"int","char","long","unsigned","const"]);
  fail("UNKNOWN_TYPE",quote(t.v)+" no es un tipo conocido."+(near?" ¿Querías decir "+quote(near)+"?":" El simulador no incluye bibliotecas."));
 }

 // Programa completo
 const globals=[],functions=[];
 while(peek().t!=="eof"){
  if(accept(";"))continue;
  const t=peek();
  if(is("}"))fail("UNBALANCED","Sobra una llave }: no hay ninguna abierta.");
  if(!startsType()){
   if(t.t==="id"&&Object.hasOwn(UNSUPPORTED_WORDS,t.v))fail("UNSUPPORTED","No se admite "+t.v+".");
   if(t.t==="id"&&peek(1).t==="id")unknownType(t);
   if((t.v==="setup"||t.v==="loop")&&peek(1).v==="(")fail("MISSING_VOID","Falta void delante de "+t.v+"().");
   fail("OUTSIDE","Esta instrucción está fuera de las funciones. Ponla dentro de setup() o de loop().");
  }
  const q=type(),n=name("la función o la variable");
  if(!is("(")){if(q.ty==="void")fail("BAD_TYPE","Una variable no puede ser de tipo void.",q.at);globals.push(...declarators(q,n,true));continue;}
  take();const params=[];
  if(isWord("void")&&peek(1).v===")")take();
  if(!is(")"))do{
   const pq=type(),pn=is(")")||is(",")?{v:"",line:pq.at.line,column:pq.at.column}:name("el parámetro");let array=false;
   if(accept("[")){if(!is("]"))expression();expect("]");array=true;}
   if(is("="))fail("UNSUPPORTED","No se admiten parámetros con valor por defecto.");
   params.push(node("param",pn,{name:pn.v,ty:array?{array:pq.ty}:pq.ty,const:pq.const}));
  }while(accept(","));
  expect(")");
  if(accept(";"))continue; // solo se anuncia: el orden de las funciones no importa
  if(!is("{"))fail("SYNTAX","Falta la llave { de la función "+n.v+"().",tokens[p-1]);
  functions.push(node("function",n,{name:n.v,ty:q.ty,params,body:block()}));
 }
 return{globals,functions};
}

// ---------- Instrucciones de la máquina ----------
const OP={CONST:0,LOADG:1,STOREG:2,LOADL:3,STOREL:4,INDEX:5,STOREI:6,STEP:7,BIN:8,CONV:9,JMP:10,JZ:11,JNZ:12,CALL:13,RET:14,NATIVE:15,POP:16,DUP:17,LINE:18,ARRAY:19,KILL:20,DUP2:21};

/** Constantes y nombres propios de la placa. */
const CONSTANTS={HIGH:["int",1],LOW:["int",0],INPUT:["int",0],OUTPUT:["int",1],INPUT_PULLUP:["int",2],LED_BUILTIN:["int",13],true:["bool",1],false:["bool",0],
 PI:["float",Math.fround(Math.PI)],HALF_PI:["float",Math.fround(Math.PI/2)],TWO_PI:["float",Math.fround(2*Math.PI)],DEC:["int",10],HEX:["int",16],OCT:["int",8],BIN:["int",2],
 A0:["byte",14],A1:["byte",15],A2:["byte",16],A3:["byte",17],A4:["byte",18],A5:["byte",19]};
/** Funciones con parámetros fijos: [tipo devuelto, tipos de los parámetros, cuántos son opcionales]. */
const FUNCTIONS={
 pinMode:["void",["byte","byte"]],digitalWrite:["void",["byte","byte"]],digitalRead:["int",["byte"]],analogRead:["int",["byte"]],analogWrite:["void",["byte","int"]],
 delay:["void",["ulong"]],delayMicroseconds:["void",["uint"]],millis:["ulong",[]],micros:["ulong",[]],tone:["void",["byte","uint","ulong"],1],noTone:["void",["byte"]],
 map:["long",["long","long","long","long","long"]],random:["long",["long","long"],1],randomSeed:["void",["ulong"]],
 sqrt:["float",["float"]],pow:["float",["float","float"]],sin:["float",["float"]],cos:["float",["float"]],tan:["float",["float"]],atan:["float",["float"]],atan2:["float",["float","float"]],exp:["float",["float"]],log:["float",["float"]],
 floor:["float",["float"]],ceil:["float",["float"]],fabs:["float",["float"]],
 isDigit:["bool",["int"]],isAlpha:["bool",["int"]],isSpace:["bool",["int"]],lowByte:["byte",["ulong"]],highByte:["byte",["uint"]],
};
const SPECIAL=["min","max","abs","constrain","round","sq","bit","bitRead","bitSet","bitClear","bitWrite","F"];
const SERIAL={begin:["void",["ulong"]],end:["void",[]],available:["int",[]],read:["int",[]],peek:["int",[]],flush:["void",[]],parseInt:["long",[]],readString:["String",[]],readStringUntil:["String",["char"]],setTimeout:["void",["ulong"]]};
const STRING={length:["uint",[]],charAt:["char",["uint"]],toInt:["long",[]],toFloat:["float",[]],indexOf:["int",["String","uint"],1],substring:["String",["uint","uint"],1],startsWith:["bool",["String"]],endsWith:["bool",["String"]],equals:["bool",["String"]]};
const SERVO={attach:["void",["byte"]],write:["void",["int"]],writeMicroseconds:["void",["int"]],read:["int",[]],readMicroseconds:["int",[]],attached:["bool",[]],detach:["void",[]]};
const MUTATE=["trim","toUpperCase","toLowerCase"];
const NOT_YET={attachInterrupt:"las interrupciones",detachInterrupt:"las interrupciones",interrupts:"las interrupciones",noInterrupts:"las interrupciones",pulseIn:"la medida de pulsos (pulseIn)",shiftOut:"shiftOut",shiftIn:"shiftIn",analogReference:"analogReference",
 Wire:"la comunicación I²C (Wire)",SPI:"la comunicación SPI",EEPROM:"la memoria EEPROM",Serial1:"un segundo puerto serie",printf:"printf",sprintf:"sprintf",strcmp:"strcmp",strlen:"strlen",malloc:"malloc"};

// ---------- Comprobación de tipos y traducción ----------
function translate(tree,warn,problems){
 const functions=new Map(),scopes=[new Map()],globals=[],code=[],lines=new Set();let current=null,loops=[],slots=0,top=0,memory=0,work=0;
 const fail=(code,message,at)=>{throw new Problem(code,message,at);};
 /** Sigue con la instrucción siguiente aunque una tenga un error: así se ven varios a la vez. */
 const guard=(fn,fallback)=>{try{return fn();}catch(e){if(!(e instanceof Problem))throw e;problems.push(e);if(problems.length>=10)throw e;return fallback;}};
 const label=()=>({at:-1}),mark=l=>["LABEL",l];
 const K=(ty,v)=>({c:[[OP.CONST,v]],ty,k:v});
 const lookup=name=>{for(let i=scopes.length-1;i>=0;i--)if(scopes[i].has(name))return scopes[i].get(name);return null;};
 const known=()=>[...scopes.flatMap(s=>[...s.keys()]),...functions.keys(),...Object.keys(CONSTANTS),...Object.keys(FUNCTIONS),...SPECIAL,"Serial","String"];
 function unknown(name,at,call){
  if(Object.hasOwn(NOT_YET,name))fail("UNSUPPORTED","El simulador todavía no admite "+NOT_YET[name]+".",at);
  const near=similar(name,known());
  fail("UNKNOWN_NAME",(call?"No existe la función "+quote(name+"()"):"No se ha declarado "+quote(name))+"."+(near&&near!==name?" ¿Querías decir "+quote(near)+"?"+(near.toLowerCase()===name.toLowerCase()?" Las mayúsculas importan.":""):call?"":" Declárala antes de usarla, por ejemplo: int "+name+";"),at);
 }
 /** Convierte una expresión al tipo pedido, o explica por qué no se puede. */
 function convert(r,to,at,explicit){
  if(r.ty===to)return r;
  if(r.ty==="void")fail("VOID_VALUE","Esta función no devuelve ningún valor.",at);
  if(to==="String"&&isText(r.ty))return r.ty.array?{c:[...r.c,[OP.NATIVE,"chars",1]],ty:to}:{...r,ty:to};
  if(to==="text"&&r.ty.array==="char")return{c:[...r.c,[OP.NATIVE,"chars",1]],ty:to};
  if(isNumber(to)&&isNumber(r.ty)){
   if(r.k!==undefined){
    const v=WRAP[to](r.k);
    if(!explicit&&to!=="bool"&&isInt(to)&&isInt(r.ty)&&v!==r.k&&!(r.k===-1&&T[to].min===0))warn("OVERFLOW",r.k+" no cabe en "+article(to)+", que va de "+T[to].min+" a "+T[to].max+": se guardaría "+v+".",at);
    return K(to,v);
   }
   return{c:[...r.c,[OP.CONV,WRAP[to],isInt(r.ty)===isInt(to)?1:60]],ty:to};
  }
  if(r.ty.array)fail("TYPE","Aquí va un solo valor, no la tabla entera. Escribe su posición entre corchetes.",at);
  fail("TYPE","No se puede usar "+article(r.ty)+" como "+typeName(to)+"."+(to==="String"||to==="text"?" Escribe String(valor).":isText(r.ty)?" Para pasar un texto a número usa .toInt().":""),at);
 }
 const article=t=>isText(t)?"un texto":"un "+typeName(t);
 const number=(r,at)=>{if(!isNumber(r.ty))convert(r,"int",at);return r;};
 const condition=(node)=>{
  const inner=node.k==="group"?node.e:node;
  if(inner.k==="assign"&&inner.op==="=")warn("ASSIGN_IN_CONDITION","Un solo = guarda un valor; para comparar se usa ==.",inner);
  const r=expr(node);if(!isNumber(r.ty))convert(r,"bool",node);return r;
 };
 function binary(op,a,b,at,ka,kb){
  const ty=op==="<<"||op===">>"?promote(a.ty):common(a.ty,b.ty);
  if(["%","&","|","^","<<",">>"].includes(op)&&(a.ty==="float"||b.ty==="float"))fail("TYPE","La operación "+op+" solo admite números enteros.",at);
  const l=convert(a,ty,ka,true),r=convert(b,op==="<<"||op===">>"?"int":ty,kb,true);
  if((op==="/"||op==="%")&&r.k===0&&ty!=="float")fail("DIVISION_BY_ZERO","División entre cero.",at);
  const compare=COMPARE[op],f=compare||ARITH[op](ty),to=compare?"bool":ty;
  if(l.k!==undefined&&r.k!==undefined){
   const v=f(l.k,r.k);
   if(!compare&&isInt(ty)&&"+-*".includes(op)&&ty!=="ulong"&&ty!=="uint"){
    const real=op==="+"?l.k+r.k:op==="-"?l.k-r.k:l.k*r.k;
    if(real!==v)warn("OVERFLOW",l.k+" "+op+" "+r.k+" son "+real+" y no cabe en "+article(ty)+": el resultado es "+v+"."+(ty==="int"?" Escribe una L en un número ("+l.k+"L) para calcular en long.":""),at);
   }
   return K(to,v);
  }
  return{c:[...l.c,...r.c,[OP.BIN,f,cost(op,ty)]],ty:to};
 }
 /** Lugar donde se puede guardar un valor. */
 function place(e,write){
  if(e.k==="group")return place(e.e,write);
  if(e.k==="name"){
   const v=lookup(e.name);
   if(!v){if(Object.hasOwn(CONSTANTS,e.name))fail("CONSTANT",e.name+" es una constante: no se puede cambiar.",e);unknown(e.name,e);}
   if(write&&v.const)fail("CONSTANT",quote(e.name)+" es constante (const): no se puede cambiar.",e);
   if(write&&v.ty.array)fail("TYPE","No se puede cambiar una tabla entera de una vez. Cambia sus posiciones: "+e.name+"[0]…",e);
   return{v,ty:v.ty};
  }
  if(e.k==="index"){
   const a=expr(e.a);
   if(!a.ty.array)fail("TYPE",isText(a.ty)?"Las letras de un String no se pueden cambiar así.":"Los corchetes [ ] solo se usan con tablas.",e);
   if(write&&a.const)fail("CONSTANT","La tabla es constante (const): no se puede cambiar.",e);
   const i=number(expr(e.i),e.i);if(i.ty==="float")fail("TYPE","La posición de una tabla es un número entero.",e.i);
   if(i.k!==undefined&&a.ty.size!==undefined&&(i.k<0||i.k>=a.ty.size))fail("OUT_OF_RANGE","La tabla tiene "+a.ty.size+" posiciones, de la 0 a la "+(a.ty.size-1)+": la "+i.k+" no existe.",e.i);
   return{c:[...a.c,...i.c],ty:a.ty.array};
  }
  fail("NOT_ASSIGNABLE","Solo se puede guardar un valor en una variable.",e);
 }
 const load=v=>[v.global?OP.LOADG:OP.LOADL,v.slot],store=v=>[v.global?OP.STOREG:OP.STOREL,v.slot];
 const KIND=t=>t==="char"?"char":t==="float"?"float":isInt(t)?"int":"text";
 const asString=(r,at)=>{if(isText(r.ty))return convert(r,"String",at);number(r,at);return{c:[...r.c,[OP.CONST,KIND(r.ty)],[OP.CONST,KIND(r.ty)==="float"?2:10],[OP.NATIVE,"toString",3]],ty:"String"};};
 const concat=(a,b)=>({c:[...a.c,...b.c,[OP.BIN,(x,y)=>x+y,200]],ty:"String"});
 function call(spec,native,list,at,label){
  const [ty,params,optional=0]=spec;
  if(list.length>params.length||list.length<params.length-optional)fail("ARGUMENTS",label+" necesita "+(params.length===0?"los paréntesis vacíos":(optional?"de "+(params.length-optional)+" a ":"")+params.length+(params.length===1?" valor":" valores"))+" entre paréntesis y tiene "+list.length+".",at);
  const c=[];list.forEach((a,i)=>{
   let r=expr(a);if(params[i]==="String"&&r.ty==="char")r=asString(r,a);
   c.push(...convert(r,params[i],a).c);
  });
  for(let i=list.length;i<params.length;i++)c.push([OP.CONST,null]);
  return{c:[...c,[OP.NATIVE,native,params.length]],ty};
 }
 function special(e){
  const n=e.name,a=e.args,want=(k)=>{if(a.length!==k)fail("ARGUMENTS",n+"() necesita "+k+(k===1?" valor":" valores")+" entre paréntesis y tiene "+a.length+".",e);};
  const fake=(k,more)=>({k,line:e.line,column:e.column,...more});
  if(n==="F"){want(1);return expr(a[0]);}
  // En la placa son macros: cada valor se calcula otra vez al usarlo, y min(random(9), 5) gasta dos números
  const op=(o,left,right)=>fake("binary",{op:o,left,right}),choose=(c,x,y)=>expr(fake("ternary",{c,a:x,b:y})),num=(v,ty)=>fake("num",{v,ty});
  if(n==="min"||n==="max"){want(2);return choose(op(n==="min"?"<":">",a[0],a[1]),a[0],a[1]);}
  if(n==="constrain"){want(3);return choose(op("<",a[0],a[1]),a[1],fake("ternary",{c:op(">",a[0],a[2]),a:a[2],b:a[0]}));}
  want(n==="bitRead"||n==="bitSet"||n==="bitClear"?2:n==="bitWrite"?3:1);
  if(n==="abs")return choose(op(">",a[0],num(0,"int")),a[0],fake("unary",{op:"-",e:a[0]}));
  if(n==="round"){const half=o=>fake("cast",{to:"long",e:op(o,a[0],num(.5,"float"))});return choose(op(">=",a[0],num(0,"int")),half("+"),half("-"));}
  if(n==="sq")return binary("*",number(expr(a[0]),a[0]),number(expr(a[0]),a[0]),e,a[0],a[0]);
  if(n==="bitRead")return expr(op("&",op(">>",a[0],a[1]),num(1,"int")));
  const one=fake("num",{v:1,ty:"ulong"}),mask=i=>fake("binary",{op:"<<",left:one,right:i});
  if(n==="bit")return expr(mask(a[0]));
  const set=fake("assign",{op:"|=",left:a[0],right:mask(a[1])}),clear=fake("assign",{op:"&=",left:a[0],right:fake("unary",{op:"~",e:mask(a[1])})});
  return expr(n==="bitSet"?set:n==="bitClear"?clear:fake("ternary",{c:a[2],a:set,b:clear}));
 }
 function print(e){
  const line=e.name==="println";
  if(e.args.length>2||(!line&&!e.args.length))fail("ARGUMENTS","Serial."+e.name+"() lleva un valor y, si hace falta, su formato. Para escribir varias cosas, usa varias líneas.",e);
  if(!e.args.length)return{c:[[OP.CONST,""],[OP.CONST,"text"],[OP.CONST,10],[OP.CONST,1],[OP.NATIVE,"print",4]],ty:"uint"};
  let r=expr(e.args[0]);if(r.ty==="void"||r.ty==="Servo")convert(r,"int",e.args[0]);
  if(r.ty.array&&r.ty.array!=="char")fail("TYPE","No se puede escribir la tabla entera. Recórrela con un for.",e.args[0]);
  if(r.ty.array)r=convert(r,"text",e.args[0]);
  let kind=KIND(r.ty),format=[[OP.CONST,kind==="float"?2:10]];
  if(e.args.length===2){if(kind==="text")fail("ARGUMENTS","Un texto no lleva formato. Para escribir dos cosas, usa dos líneas.",e.args[1]);format=convert(expr(e.args[1]),"int",e.args[1]).c;if(kind==="char")kind="int";}
  return{c:[...r.c,[OP.CONST,kind],...format,[OP.CONST,line?1:0],[OP.NATIVE,"print",4]],ty:"uint"};
 }
 function method(e){
  if(e.object.k==="name"&&!lookup(e.object.name)){
   if(e.object.name==="Serial"){
    if(e.name==="print"||e.name==="println")return print(e);
    if(e.name==="write"){if(e.args.length!==1)fail("ARGUMENTS","Serial.write() lleva un solo valor.",e);const r=expr(e.args[0]);return{c:[...(isText(r.ty)?convert(r,"String",e):convert(r,"byte",e.args[0],true)).c,[OP.NATIVE,"write",1]],ty:"uint"};}
    if(Object.hasOwn(SERIAL,e.name))return call(SERIAL[e.name],"serial_"+e.name,e.args,e,"Serial."+e.name+"()");
    const near=similar(e.name,[...Object.keys(SERIAL),"print","println","write"]);
    fail("UNKNOWN_NAME","No existe Serial."+e.name+"() en el simulador."+(near?" ¿Querías decir Serial."+near+"()?":""),e);
   }
   unknown(e.object.name,e.object);
  }
  const o=expr(e.object);
  if(o.ty==="Servo"){
   if(!Object.hasOwn(SERVO,e.name)){const near=similar(e.name,Object.keys(SERVO));fail("UNKNOWN_NAME","Un Servo no tiene la función ."+e.name+"()."+(near?" ¿Querías decir ."+near+"()?":""),e);}
   const r=call(SERVO[e.name],"servo_"+e.name,e.args,e,"."+e.name+"()");r.c[r.c.length-1]=[OP.NATIVE,"servo_"+e.name,SERVO[e.name][1].length+1];return{c:[...o.c,...r.c],ty:r.ty};
  }
  if(o.ty!=="String")fail("TYPE",o.ty==="text"||isText(o.ty)?"Para usar ."+e.name+"(), guarda el texto en una variable String.":"Un valor de tipo "+typeName(o.ty)+" no tiene funciones con punto.",e);
  if(MUTATE.includes(e.name)){
   const p=place(e.object,true);if(!p.v)fail("UNSUPPORTED","Guarda antes el texto en una variable.",e);
   if(e.args.length)fail("ARGUMENTS","."+e.name+"() no lleva valores.",e);
   return{c:[load(p.v),[OP.NATIVE,"string_"+e.name,1],store(p.v),[OP.CONST,0]],ty:"void"};
  }
  if(!Object.hasOwn(STRING,e.name))fail("UNKNOWN_NAME","El simulador no admite ."+e.name+"() en un String.",e);
  const [ty,params,optional=0]=STRING[e.name],r=call([ty,params,optional],"string_"+e.name,e.args,e,"."+e.name+"()");
  r.c[r.c.length-1]=[OP.NATIVE,"string_"+e.name,params.length+1];return{c:[...o.c,...r.c],ty};
 }
 /** Traduce una expresión: {c: instrucciones, ty: tipo, k: valor si es constante}. Siempre deja un valor en la pila. */
 function expr(e){
  if(++work>200000)fail("TOO_LONG","El programa es demasiado complejo para el simulador.",e);
  switch(e.k){
   case"num":return K(e.ty,e.v);
   case"str":return{c:[[OP.CONST,e.v]],ty:"text",literal:e.v};
   case"group":return expr(e.e);
   case"comma":{const c=[];let last;e.list.forEach((x,i)=>{last=expr(x);c.push(...last.c);if(i<e.list.length-1)c.push([OP.POP]);});return{c,ty:last.ty};}
   case"name":{
    const v=lookup(e.name);
    if(v)return v.k!==undefined?K(v.ty,v.k):{c:[load(v)],ty:v.ty,const:v.const};
    if(Object.hasOwn(CONSTANTS,e.name)){const [ty,k]=CONSTANTS[e.name];return K(ty,k);}
    if(/^B[01]{1,8}$/.test(e.name))return K("int",parseInt(e.name.slice(1),2));
    if(e.name==="Serial")return K("bool",1); // while (!Serial): en esta placa el puerto está siempre listo
    if(functions.has(e.name)||Object.hasOwn(FUNCTIONS,e.name))fail("MISSING_PARENTHESES","Para usar la función "+e.name+" hacen falta paréntesis: "+e.name+"().",e);
    return unknown(e.name,e);
   }
   case"index":{
    const s=e.a.k==="name"&&lookup(e.a.name);
    if(s&&s.ty==="String"){const o=expr(e.a),i=convert(number(expr(e.i),e.i),"uint",e.i);return{c:[...o.c,...i.c,[OP.NATIVE,"string_charAt",2]],ty:"char"};}
    const p=place(e);return{c:[...p.c,[OP.INDEX]],ty:p.ty};
   }
   case"unary":{
    const r=number(expr(e.e),e.e);
    if(e.op==="!")return r.k!==undefined?K("bool",r.k?0:1):{c:[...r.c,[OP.CONV,v=>v?0:1,1]],ty:"bool"};
    const ty=promote(r.ty),v=convert(r,ty,e.e);
    if(e.op==="~"&&ty==="float")fail("TYPE","La operación ~ solo admite números enteros.",e);
    if(e.op==="+")return v;
    const w=WRAP[ty],f=e.op==="-"?x=>w(-x):x=>w(~x);
    return v.k!==undefined?K(ty,f(v.k)):{c:[...v.c,[OP.CONV,f,2]],ty};
   }
   case"step":{
    const p=place(e.e,true);if(!isNumber(p.ty))fail("TYPE",(e.delta>0?"++":"--")+" solo se usa con números.",e);
    const w=WRAP[p.ty],how={delta:e.delta,prefix:e.prefix,wrap:w,where:p.v?(p.v.global?"g":"l"):"i",slot:p.v?p.v.slot:0};
    return{c:[...(p.c||[]),[OP.STEP,how,T[p.ty].size>2?6:3]],ty:p.ty};
   }
   case"assign":{
    const p=place(e.left,true);let r;
    if(e.op==="="){r=expr(e.right);if(p.ty==="String"&&r.ty==="char")r=asString(r,e.right);r=convert(r,p.ty,e.right);
     return p.v?{c:[...r.c,[OP.DUP],store(p.v)],ty:p.ty}:{c:[...p.c,...r.c,[OP.STOREI]],ty:p.ty};}
    const old={c:p.v?[load(p.v)]:[[OP.DUP2],[OP.INDEX]],ty:p.ty},value=expr(e.right),op=e.op.slice(0,-1);
    if(p.ty==="String"){if(op!=="+")fail("TYPE","Con un String solo se puede usar = y +=.",e);r=concat(old,asString(value,e.right));}
    else{if(!isNumber(p.ty))fail("TYPE","Con este tipo no se puede usar "+e.op+".",e);r=convert(binary(op,old,number(value,e.right),e,e.left,e.right),p.ty,e,true);}
    return p.v?{c:[...r.c,[OP.DUP],store(p.v)],ty:p.ty}:{c:[...p.c,...r.c,[OP.STOREI]],ty:p.ty};
   }
   case"binary":{
    if(e.op==="&&"||e.op==="||"){
     const a=condition(e.left),b=condition(e.right),end=label(),bool=[OP.CONV,WRAP.bool,1];
     if(a.k!==undefined&&b.k!==undefined)return K("bool",e.op==="&&"?(a.k&&b.k?1:0):(a.k||b.k?1:0));
     return{c:[...a.c,bool,[OP.DUP],[e.op==="&&"?OP.JZ:OP.JNZ,end],[OP.POP],...b.c,bool,mark(end)],ty:"bool"};
    }
    const a=expr(e.left),b=expr(e.right);
    if(isText(a.ty)||isText(b.ty)){
     if(a.ty!=="String"&&b.ty!=="String"){
      if(Object.hasOwn(COMPARE,e.op))fail("TYPE","Así no se comparan dos textos: guarda uno de ellos en un String.",e);
      fail("TYPE","Para unir textos con +, el primero tiene que ser un String: String(\"…\") + …",e);
     }
     if(e.op==="+")return concat(asString(a,e.left),asString(b,e.right));
     if(Object.hasOwn(COMPARE,e.op)){if(!isText(a.ty)||!isText(b.ty))fail("TYPE","No se puede comparar un texto con un número. Usa .toInt() o comillas.",e);return{c:[...convert(a,"String",e.left).c,...convert(b,"String",e.right).c,[OP.BIN,COMPARE[e.op],100]],ty:"bool"};}
     fail("TYPE","Con textos no se puede usar "+e.op+".",e);
    }
    return binary(e.op,number(a,e.left),number(b,e.right),e,e.left,e.right);
   }
   case"ternary":{
    const c=condition(e.c),a=expr(e.a),b=expr(e.b),no=label(),end=label();
    const ty=a.ty===b.ty?a.ty:isText(a.ty)&&isText(b.ty)?"String":common(number(a,e.a).ty,number(b,e.b).ty);
    if(c.k!==undefined)return convert(c.k?a:b,ty,e);
    return{c:[...c.c,[OP.JZ,no],...convert(a,ty,e.a).c,[OP.JMP,end],mark(no),...convert(b,ty,e.b).c,mark(end)],ty};
   }
   case"cast":return to(e.to,e.e,e);
   case"convert":
    if(e.to==="String"){
     if(!e.args.length)return{c:[[OP.CONST,""]],ty:"String"};
     if(e.args.length>2)fail("ARGUMENTS","String() lleva un valor y, si hace falta, sus decimales.",e);
     const r=expr(e.args[0]);if(e.args.length===1)return asString(r,e.args[0]);
     number(r,e.args[0]);return{c:[...r.c,[OP.CONST,KIND(r.ty)==="char"?"int":KIND(r.ty)],...convert(expr(e.args[1]),"int",e.args[1]).c,[OP.NATIVE,"toString",3]],ty:"String"};
    }
    if(e.args.length!==1)fail("ARGUMENTS",typeName(e.to)+"() lleva un valor entre paréntesis.",e);
    return to(e.to,e.args[0],e);
   case"sizeof":{
    if(e.to)return K("uint",T[e.to].size);
    const r=expr(e.e);if(r.ty.array&&r.ty.size===undefined)fail("UNSUPPORTED","Dentro de la función no se conoce el tamaño de la tabla. Pásalo como otro parámetro.",e);
    return K("uint",r.ty.array?T[r.ty.array].size*r.ty.size:r.literal!==undefined?r.literal.length+1:T[r.ty].size);
   }
   case"call":{
    const f=functions.get(e.name);
    if(f){
     if(e.args.length!==f.params.length)fail("ARGUMENTS",quote(e.name+"()")+" necesita "+f.params.length+(f.params.length===1?" valor":" valores")+" entre paréntesis y tiene "+e.args.length+".",e);
     const c=[];e.args.forEach((a,i)=>{const want=f.params[i].ty;let r=expr(a);
      if(want.array){if(r.ty.array!==want.array)fail("TYPE","Aquí va una tabla de "+typeName(want.array)+".",a);}
      else{if(want==="String"&&r.ty==="char")r=asString(r,a);r=convert(r,want,a);}
      c.push(...r.c);});
     return{c:[...c,[OP.CALL,f]],ty:f.ty};
    }
    if(lookup(e.name))fail("TYPE",quote(e.name)+" es una variable, no una función.",e);
    if(SPECIAL.includes(e.name))return special(e);
    if(!Object.hasOwn(FUNCTIONS,e.name))return unknown(e.name,e,true);
    return call(FUNCTIONS[e.name],e.name,e.args,e,e.name+"()");
   }
   case"method":return method(e);
   case"list":fail("TYPE","Una lista { } solo puede dar los valores iniciales de una tabla.",e);
  }
  throw new Error("Expresión sin traducir: "+e.k);
 }
 const to=(ty,e,at)=>{const r=expr(e);if(ty==="void")fail("TYPE","No se puede convertir a void.",at);if(isInt(ty)&&isText(r.ty))fail("TYPE","Para pasar un texto a número usa .toInt().",at);if(ty==="String")return asString(r,at);return convert(r,ty,e,true);};

 // Variables
 function declare(d){
  const scope=scopes[scopes.length-1],global=d.static,out=[];
  if(scope.has(d.name))fail("DUPLICATE",quote(d.name)+" ya está declarada en la línea "+scope.get(d.name).line+"."+(d.init?" Para cambiar su valor, quita el tipo.":""),d);
  if(d.ty==="void")fail("BAD_TYPE","Una variable no puede ser de tipo void.",d);
  if(d.name==="setup"||d.name==="loop"||Object.hasOwn(CONSTANTS,d.name))fail("BAD_NAME",quote(d.name)+" ya tiene un significado propio: elige otro nombre.",d);
  let ty=d.ty,init=null;const v={name:d.name,const:d.const,global,line:d.line};
  if(d.ty==="Servo"){
   if(current)fail("UNSUPPORTED","Declara el Servo fuera de las funciones, al principio del programa.",d);
   if(d.size!==null)fail("UNSUPPORTED","No se admiten tablas de Servo. Declara uno por cada servo.",d);
   if(d.init)fail("TYPE","Un Servo no lleva valor inicial. Se conecta con "+d.name+".attach(pin); en setup().",d.init);
   init=K("int",globals.length);
  }else if(d.size!==null){
   let n=null,values=[];
   if(d.size!=="auto"){const s=expr(d.size);if(s.k===undefined||!isInt(s.ty))fail("ARRAY_SIZE","El tamaño de una tabla es un número entero fijo, escrito o guardado en una constante (const int).",d.size.line?d.size:d);n=s.k;if(n<1)fail("ARRAY_SIZE","Una tabla necesita al menos una posición.",d);}
   if(d.init){
    if(d.init.k==="list")values=d.init.values;
    else if(d.ty==="char"&&d.init.k==="str")values=[...d.init.v+"\0"].map(ch=>({k:"num",v:WRAP.char(ch.charCodeAt(0)),ty:"char",line:d.line,column:d.column}));
    else fail("TYPE","Los valores de una tabla van entre llaves: { 1, 2, 3 }.",d.init);
   }
   if(n===null){if(!values.length)fail("ARRAY_SIZE","Falta el tamaño de la tabla entre los corchetes.",d);n=values.length;}
   if(values.length>n)fail("ARRAY_SIZE","La tabla tiene "+n+(n===1?" posición":" posiciones")+" y se le dan "+values.length+" valores.",d);
   if(n*T[d.ty].size>SRAM)fail("MEMORY","La tabla ocupa "+n*T[d.ty].size+" bytes y la placa solo tiene "+SRAM+" de memoria.",d);
   init={c:[...values.flatMap(x=>{let r=expr(x);if(d.ty==="String"&&r.ty==="char")r=asString(r,x);return convert(r,d.ty,x).c;}),[OP.ARRAY,{ty:d.ty,size:n,empty:d.ty==="String"||d.ty==="text"?"":0},values.length]]};
   ty={array:d.ty,size:n};
  }else if(d.init){
   if(d.init.k==="list")fail("TYPE",quote(d.name)+" no es una tabla. Para declararla como tabla escribe "+d.name+"[].",d.init);
   let r=expr(d.init);if(d.ty==="String"&&r.ty==="char")r=asString(r,d.init);
   init=convert(r,d.ty,d.init);
   if(d.const&&init.k!==undefined&&isNumber(d.ty))v.k=init.k;
  }else if(d.const)fail("CONSTANT",quote(d.name)+" es constante (const) y necesita un valor.",d);
  else init=K(ty,ty==="String"||ty==="text"?"":0);
  v.ty=ty;v.slot=global?globals.length:slots++;
  const size=ty.array?T[ty.array].size*ty.size:T[ty].size;
  if(global){globals.push(v);if(v.k===undefined)memory+=size;}else{top=Math.max(top,slots);current.bytes+=size;current.names[v.slot]=v;}
  scope.set(d.name,v);
  if(d.static&&current){ // static dentro de una función: solo la primera vez
   const skip=label(),flag={name:null,global:true,slot:globals.length,ty:"bool"};globals.push(flag);memory+=1;
   return[load(flag),[OP.JNZ,skip],[OP.CONST,1],store(flag),...init.c,store(v),mark(skip)];
  }
  out.push(...init.c,store(v));return out;
 }

 /** Si la declaración tiene un error, el nombre queda apuntado igualmente: así no aparece un segundo error falso al usarlo. */
 function register(d){
  const scope=scopes[scopes.length-1];
  try{return declare(d);}catch(e){if(e instanceof Problem&&!scope.has(d.name)&&d.ty!=="void")scope.set(d.name,{name:d.name,ty:d.size===null?d.ty:{array:d.ty},slot:0,line:d.line});throw e;}
 }

 // Instrucciones
 const line=s=>{lines.add(s.line);return[OP.LINE,s.line];};
 function block(body){
  scopes.push(new Map());const from=slots,c=body.flatMap(s=>guard(()=>statement(s),[]));
  scopes.pop();if(slots>from){c.push([OP.KILL,from,slots]);slots=from;}
  return c;
 }
 function statement(s){
  if(s.suspicious)warn("EMPTY_BODY","Este punto y coma deja vacío el "+s.suspicious+": lo que sigue se ejecuta siempre."+(s.suspicious==="while"?" Si solo quieres esperar, escribe { }.":""),s);
  switch(s.k){
   case"block":return block(s.body);
   case"empty":return[];
   case"declare":return[line(s),...s.list.flatMap(d=>guard(()=>register(d),[]))];
   case"expr":{
    const r=expr(s.e),inner=s.e.k==="group"?s.e.e:s.e;
    if(inner.k==="binary"&&inner.op==="==")warn("NO_EFFECT","Esto compara y no guarda nada. Para guardar un valor se usa un solo =.",s);
    else if(["binary","name","num","str","index","unary"].includes(inner.k))warn("NO_EFFECT","Esta línea no hace nada: calcula un valor y lo pierde.",s);
    return[line(s),...r.c,[OP.POP]];
   }
   case"if":{
    const c=condition(s.c),no=label(),end=label(),a=block([s.a]),b=s.b?block([s.b]):[];
    return[line(s),...c.c,[OP.JZ,no],...a,...(s.b?[[OP.JMP,end]]:[]),mark(no),...b,mark(end)];
   }
   case"while":case"do":{
    const start=label(),test=label(),end=label(),c=condition(s.c);loops.push({end,next:test});const body=block([s.body]);loops.pop();
    return s.k==="while"?[mark(test),line(s),...c.c,[OP.JZ,end],...body,[OP.JMP,test],mark(end)]:[mark(start),...body,mark(test),[OP.LINE,s.c.line],...c.c,[OP.JNZ,start],mark(end)];
   }
   case"for":{
    scopes.push(new Map());const from=slots,init=s.init?guard(()=>statement(s.init),[]):[],test=label(),next=label(),end=label();
    const c=s.c?condition(s.c):null,step=s.step?expr(s.step):null;loops.push({end,next});const body=block([s.body]);loops.pop();scopes.pop();
    const kill=slots>from?[[OP.KILL,from,slots]]:[];slots=from;
    return[...init,mark(test),line(s),...(c?[...c.c,[OP.JZ,end]]:[]),...body,mark(next),...(step?[...step.c,[OP.POP]]:[]),[OP.JMP,test],mark(end),...kill];
   }
   case"switch":{
    const r=number(expr(s.e),s.e);if(r.ty==="float")fail("TYPE","switch solo admite números enteros o letras.",s.e);
    const ty=promote(r.ty),end=label(),slot=slots++,from=slot;top=Math.max(top,slots);current.bytes+=T[ty].size;
    const c=[line(s),...convert(r,ty,s.e).c,[OP.STOREL,slot]],seen=new Set();let other=end;
    scopes.push(new Map());loops.push({end,next:null});
    const bodies=s.cases.flatMap(k=>{
     const here=label();
     if(k.v){
      const v=expr(k.v);if(v.k===undefined||!isInt(v.ty))fail("CASE","Después de case va un valor fijo: un número, una letra o una constante (const).",k.v);
      const n=WRAP[ty](v.k);if(seen.has(n))fail("CASE","El valor "+(v.ty==="char"?"'"+String.fromCharCode(v.k)+"'":n)+" ya tiene su case.",k.v);seen.add(n);
      c.push([OP.LOADL,slot],[OP.CONST,n],[OP.BIN,COMPARE["=="],2],[OP.JNZ,here]);
     }else{if(other!==end)fail("CASE","Solo puede haber un default.",k.at);other=here;}
     return[mark(here),...k.body.flatMap(x=>guard(()=>statement(x),[]))];
    });
    loops.pop();scopes.pop();const to=slots;slots=from;
    return[...c,[OP.JMP,other],...bodies,mark(end),[OP.KILL,from,to]];
   }
   case"break":{if(!loops.length)fail("MISPLACED","break solo puede ir dentro de un bucle o de un switch.",s);return[line(s),[OP.JMP,loops[loops.length-1].end]];}
   case"continue":{const l=loops.filter(x=>x.next).pop();if(!l)fail("MISPLACED","continue solo puede ir dentro de un bucle.",s);return[line(s),[OP.JMP,l.next]];}
   case"return":{
    if(s.e&&current.ty==="void")fail("RETURN",quote(current.name+"()")+" es void: no puede devolver un valor.",s);
    if(!s.e&&current.ty!=="void")fail("RETURN",quote(current.name+"()")+" debe devolver "+article(current.ty)+".",s);
    let r=s.e?expr(s.e):K("int",0);if(s.e){if(current.ty==="String"&&r.ty==="char")r=asString(r,s.e);r=convert(r,current.ty,s.e);}
    return[line(s),...r.c,[OP.RET]];
   }
  }
  throw new Error("Instrucción sin traducir: "+s.k);
 }

 // Programa: primero los nombres de las funciones, para que el orden no importe
 for(const f of tree.functions)guard(()=>{
  if(functions.has(f.name))fail("DUPLICATE","La función "+quote(f.name+"()")+" ya existe, en la línea "+functions.get(f.name).line+".",f);
  if(Object.hasOwn(CONSTANTS,f.name))fail("BAD_NAME",quote(f.name)+" ya tiene un significado propio: elige otro nombre.",f);
  if((f.name==="setup"||f.name==="loop")&&(f.ty!=="void"||f.params.length))fail("BAD_ENTRY",f.name+"() es siempre void y no lleva parámetros.",f);
  functions.set(f.name,{name:f.name,ty:f.ty,params:f.params,line:f.line,start:-1,slots:0,bytes:0,names:[]});
 });
 const boot=tree.globals.flatMap(d=>guard(()=>register(d),[]));
 for(const n of ["setup","loop"])if(!functions.has(n)){
  const near=[...functions.keys()].find(k=>k.toLowerCase()===n);
  problems.push(new Problem("MISSING_ENTRY","Falta la función void "+n+"() { }."+(near?" Está escrita como "+quote(near)+": las mayúsculas importan.":" Todo programa necesita setup() y loop()."),near?functions.get(near):{line:1,column:1}));
 }
 const bodies=tree.functions.map(f=>{
  const info=functions.get(f.name);current=info;slots=0;top=0;loops=[];scopes.push(new Map());
  guard(()=>f.params.forEach(p=>{
   if(!p.name)fail("BAD_NAME","Falta el nombre del parámetro.",p);if(p.ty==="void")fail("BAD_TYPE","Un parámetro no puede ser de tipo void.",p);
   if(scopes[scopes.length-1].has(p.name))fail("DUPLICATE","Hay dos parámetros con el nombre "+quote(p.name)+".",p);
   const v={name:p.name,ty:p.ty,const:p.const,global:false,slot:slots++,line:p.line};info.names[v.slot]=v;info.bytes+=p.ty.array?2:T[p.ty].size;scopes[scopes.length-1].set(p.name,v);}));
  top=slots;const c=block(f.body.body);scopes.pop();info.slots=top;
  return[info,[...c,[OP.CONST,f.ty==="String"||f.ty==="text"?"":0],[OP.RET]]];
 });
 if(memory>SRAM)problems.push(new Problem("MEMORY","Las variables globales ocupan "+memory+" bytes y la placa solo tiene "+SRAM+".",{line:1,column:1}));
 if(problems.length)return null;
 const again=label(),all=[...boot,[OP.CALL,functions.get("setup")],[OP.POP],mark(again),[OP.CALL,functions.get("loop")],[OP.POP],[OP.JMP,again]];
 const place2=list=>{for(const x of list)if(x[0]==="LABEL")x[1].at=code.length;else code.push(x);};
 place2(all);for(const [info,c] of bodies){info.start=code.length;place2(c);}
 for(const x of code)if(x[0]===OP.JMP||x[0]===OP.JZ||x[0]===OP.JNZ)x[1]=x[1].at;
 return{code,globals:globals.map(g=>({name:g.name,type:g.ty,constant:Boolean(g.const)})),memory,lines:[...lines].sort((a,b)=>a-b)};
}

function check(source){
 const diagnostics=[],seen=new Set();
 const add=(severity,code,message,at)=>{const d={code,message,severity,line:(at&&at.line)||1,column:(at&&at.column)||1},key=code+d.line+":"+d.column;if(!seen.has(key)){seen.add(key);diagnostics.push(d);}};
 const warn=(code,message,at)=>add("warning",code,message,at),done=program=>({ok:!diagnostics.some(d=>d.severity==="error")&&Boolean(program),diagnostics:diagnostics.sort((a,b)=>(a.severity==="error"?0:1)-(b.severity==="error"?0:1)||a.line-b.line),program:program||null});
 if(typeof source!=="string"){add("error","INVALID_SOURCE","El programa debe ser un texto.");return done();}
 if(source.length>MAX_SOURCE){add("error","TOO_LONG","El programa supera los "+MAX_SOURCE+" caracteres que admite el simulador.");return done();}
 const problems=[];let program=null;
 try{program=translate(parse(tokenize(source.replace(/\r\n?/g,"\n"),warn)),warn,problems);}
 catch(e){if(e instanceof RangeError)problems.push(new Problem("TOO_DEEP","El programa tiene demasiados niveles anidados.",null));else if(!(e instanceof Problem))throw e;else if(!problems.includes(e))problems.push(e);}
 for(const e of problems)add("error",e.code,e.message,e.at);
 return done(problems.length?null:program);
}
const api={VERSION,check,typeName,internal:{OP,WRAP,Fault,bytes}}; // `internal` es para ejecucion.js y puede cambiar
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.A1Program=api;
})(typeof globalThis!=="undefined"?globalThis:this);
