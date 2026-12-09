/* ===== Simulación 1 · Variables, tipos y expresiones ===== */
(function(){
const EJ=['7 // 2 + 3 * 2','2 ** 3 ** 2','(5 + 3) * 2 - 4 / 2','17 % 5 == 2 and 3 > 1','"ab" * 3 + "c"','abs(-4) + max(3, 9, 5)','int(7 / 2) + float(1)','not (4 < 2) or 10 // 3 == 0'];
$('tpEj').innerHTML='<option value="">—</option>'+EJ.map(e=>`<option>${e.replace(/"/g,'&quot;')}</option>`).join('');
function pinta(){
 const t=$('tpD').value,a=+$('tpA').value,b=+$('tpB').value,lit=x=>t==='float'?(Number.isInteger(x)?x.toFixed(1):String(x)):String(x);
 $('tpAV').textContent=lit(a);$('tpBV').textContent=lit(b);
 const A=lit(a<0?a:a),B=lit(b);const wrap=x=>x.startsWith('-')?'('+x+')':x;
 const ops=['+','-','*','/','//','%','**'];
 const res=ops.map(o=>{const r=PROG.evalExpr(wrap(A)+' '+o+' '+wrap(B));return {o,txt:wrap(A)+' '+o+' '+wrap(B),r}});
 $('tpFig').innerHTML=FIG.memoria([{n:'a',v:A,t:t},{n:'b',v:B,t:t}]);
 kcards('tpKp',res.map(x=>[x.o==='//'?'División entera':x.o==='%'?'Resto':x.o==='**'?'Potencia':x.o==='/'?'División':x.o==='*'?'Producto':x.o==='-'?'Resta':'Suma',x.r.ok?PROG.show(x.r.v):'error',x.r.ok?x.txt+' → '+x.r.v[0]:x.r.error.kind+': '+x.r.error.msg]));
 $('tpTxt').innerHTML=t==='int'?'Con enteros, <b>/</b> siempre da un decimal (float), mientras que <b>//</b> y <b>%</b> dan enteros: a = (a // b) · b + (a % b).':'Con decimales todas las operaciones dan float, también // y %.'}
function expr(){
 const e=$('tpE').value,r=PROG.evalExpr(e);
 $('tpEo').innerHTML=r.ok?`<p>Resultado: <b>${PROG.repr(r.v)}</b> · tipo <b>${r.v[0]}</b></p>`:`<p class="edko">${r.error.kind}: ${r.error.msg}</p>`}
['tpA','tpB','tpD'].forEach(id=>$(id).addEventListener('input',pinta));
$('tpE').addEventListener('input',expr);
$('tpEj').addEventListener('change',()=>{if($('tpEj').value){$('tpE').value=$('tpEj').value;expr()}});
$('tpRes').addEventListener('click',()=>{$('tpA').value=17;$('tpB').value=5;$('tpD').value='int';$('tpE').value=EJ[0];pinta();expr()});
pinta();expr();window.__tp={pinta,expr};
})();
