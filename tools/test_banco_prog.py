"""Banco de programación virtual (herramientas/programacion/, publicado en dist/herramientas/programacion/).
1. El programa que se copia se ejecuta de verdad en Python, JavaScript (node), C++ (g++, con un sustituto de la placa) y en la placa Arduino
   virtual del repositorio, y su salida se compara con la del banco. Solo se anulan las esperas. También con un modelo independiente en Python.
2. La página: paso a paso, línea marcada en todos los lenguajes, ajustes, copia, móvil, accesibilidad, sin red ni datos guardados.
Necesita dist/ (python3 build.py)."""
import itertools, json, os, random, re, subprocess, sys, tempfile, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from st_mini import ST, ErrorST
import base64, pico_mini, sb3_mini, scratch_mini
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PORT = 8912; H = os.path.join(D, 'herramientas', 'programacion')
fallos = []; TOOLS = os.path.join(D, 'tools')
def ok(c, m):
    print(('✔ ' if c else '✘ ') + m, flush=True)
    if not c: fallos.append(m)
def node(js, *a):
    r = subprocess.run(['node', '-e', js, *a], capture_output=True, text=True, cwd=D)
    if r.returncode: sys.exit('FALLO: node\n' + r.stderr[-2000:])
    return r.stdout

def pico(t, **x):                                   # programa para la Raspberry Pi Pico, con un sustituto de la placa
    r = subprocess.run([sys.executable, '-c', pico_mini.prepara(t, **x)], capture_output=True, text=True, timeout=30, env={**os.environ, 'PYTHONPATH': TOOLS})
    return r.stdout.splitlines() if not r.returncode else ['FALLO', *r.stdout.splitlines()[-3:], r.stderr[-300:]]

# ---------- casos: valores iniciales, extremos y sorteo con semilla fija
PRG = json.loads(node("console.log(JSON.stringify(require('./herramientas/programacion/programas.js').map(p=>({id:p.id,e:p.e,p:p.p}))))"))
rnd = random.Random(20261227); casos = []
for p in PRG:
    r = [range(a[2], a[3] + 1) for a in p['p']]; n = [a[0] for a in p['p']]; todos = list(itertools.product(*r))
    sel = [tuple(a[4] for a in p['p']), todos[0], todos[-1]] + rnd.sample(todos, min(12, len(todos)))
    casos += [(p['id'], dict(zip(n, v))) for v in dict.fromkeys(sel)]
tmp = tempfile.TemporaryDirectory(); f = os.path.join(tmp.name, 'casos.json'); json.dump(casos, open(f, 'w'))
SAL = json.loads(node("""const B=require('./herramientas/programacion/modelo.js'),P=require('./herramientas/programacion/programas.js'),A='./poc/tin1-electronics/motor/a1/',X=require(A+'programa.js'),R=require(A+'ejecucion.js'),T=require(A+'placas.js').listBoardProfiles()[0];
console.log(JSON.stringify(JSON.parse(require('fs').readFileSync(process.argv[1])).map(([id,a])=>{const p=P.find(x=>x.id===id),t={};for(const L of['python','javascript','arduino','pico'])t[L]=B.completo(p,L,a);
 const c=X.check(t.arduino);let ard=null;if(c.ok){const r=R.create({program:c.program,board:T});r.advance({micros:4e8,maxSteps:1e8});ard=r.status==='error'?JSON.stringify(r.fault):r.takeOutput()}
 return{sal:B.ejecuta(p,a).salida,t,ard,diag:c.diagnostics}})))""", f))

def modelo(pid, a):                                 # escrito aparte, sin mirar las instrucciones del banco
    o = []
    if pid == 'semaforo-ciclo': return [x for _ in range(a['vueltas']) for c in ('verde', 'ambar', 'rojo') for x in (f'encender {c}', f'esperar {a[c]}')]
    if pid == 'semaforo-peaton': return ['encender verde'] + ['esperar 1'] * a['pulsa'] + [str(a['pulsa']), 'encender ambar', 'esperar 2', 'encender rojo', f"esperar {a['rojo']}", 'encender verde']
    if pid.startswith('robot'):
        x = y = tot = 0; DX, DY = (1, 0, -1, 0), (0, 1, 0, -1)
        for k in range(4 if pid == 'robot-cuadrado' else a['tramos']):
            n = a['lado'] if pid == 'robot-cuadrado' else (5, 4, 5, 4)[k]
            for _ in range(n): x += DX[k]; y += DY[k]; tot += 1; o.append(f'avanzar {x} {y}')
            o.append(f'girar {(k + 1) % 4}')
        return o + ([str(tot)] if pid == 'robot-paredes' else [])
    t, on, m = a['inicio'], False, a.get('margen', 0)
    for _ in range(a['tiempo']):
        if pid == 'termostato-simple': on = t < a['consigna']; o.append('calefactor ' + ('encendido' if on else 'apagado'))
        elif t < a['consigna'] - m: on = True; o.append('calefactor encendido')
        elif t > a['consigna'] + m: on = False; o.append('calefactor apagado')
        t += 1 if on else -1; o.append('esperar 1')
    return o
mal = {k: [] for k in ('modelo', 'python', 'javascript', 'arduino', 'pico')}
for (pid, a), s in zip(casos, SAL):
    if modelo(pid, a) != s['sal']: mal['modelo'].append((pid, a))
    if s['ard'] is None or s['ard'].split() != ' '.join(s['sal']).split() or s['ard'].count('\n') != len(s['sal']): mal['arduino'].append((pid, a, s['diag'] or s['ard'][-200:]))
    if (y := pico(s['t']['pico'])) != s['sal']: mal['pico'].append((pid, a, y))
    for L, orden, antes in (('python', [sys.executable, '-c'], 'import time\ntime.sleep = lambda s: None\n'), ('javascript', ['node', '-e'], 'globalThis.setTimeout = f => setImmediate(f);\n')):
        r = subprocess.run([*orden, antes + s['t'][L]], capture_output=True, text=True, timeout=30)
        if r.returncode or r.stdout.splitlines() != s['sal']: mal[L].append((pid, a, r.stderr[-300:]))
N, LN = len(casos), sum(len(s['sal']) for s in SAL)
ok(N >= 60 and not mal['modelo'], f'motor: {N} casos de los {len(PRG)} programas ({LN} líneas) coinciden con un modelo independiente {mal["modelo"][:2]}')
for L, n in (('python', 'Python'), ('javascript', 'JavaScript (node)'), ('arduino', 'Arduino, en la placa virtual'), ('pico', 'Raspberry Pi Pico, con un sustituto de la placa')): ok(not mal[L], f'{n}: el programa copiable da la misma salida en los {N} casos {mal[L][:2]}')

# ---------- editor: programas al azar con todas las piezas, y los ejemplos convertidos en editables
def azar(e, n, h=0):
    c = lambda: rnd.choice([['p', rnd.randint(0, 1)]] if e == 'semaforo' else [['l', rnd.randint(0, 1)]] if e == 'robot' else [['t', rnd.choice('<>'), rnd.randint(12, 28)]]) if rnd.random() < .6 else ['v', rnd.randint(0, 2), rnd.choice('<>'), rnd.randint(0, 12)]
    o = []
    for _ in range(rnd.randint(0 if h else 2, n)):
        v = rnd.randint(0, 2); k = rnd.choice({'semaforo': 'eeww', 'robot': 'aaag', 'termostato': 'hfwl'}[e] + 'duo' + ('rms' if h < 3 else ''))
        o.append({'e': ['e', v], 'w': ['w', rnd.randint(1, 5)], 'd': ['d', v, rnd.randint(0, 20)], 'u': ['u', v, rnd.randint(1, 9)], 'l': ['l', v], 'o': ['o', v]}.get(k) or
                 (['r', rnd.randint(1, 4), azar(e, 3, h + 1)] if k == 'r' else ['m', c(), azar(e, 3, h + 1)] if k == 'm' else ['s', c(), azar(e, 3, h + 1), azar(e, 2, h + 1)] if k == 's' else [k]))
    return o
json.dump([[e, azar(e, 6)] for e in ('semaforo', 'robot', 'termostato') for _ in range(60)], open(f, 'w'))
CAB = "global.BP=require('./herramientas/programacion/modelo.js');global.BPE=require('./herramientas/programacion/editable.js');global.BPS=require('./herramientas/programacion/scratch.js');global.BPSB3=require('./herramientas/programacion/sb3.js');const b64=(p,A)=>Buffer.from(BPSB3.archivo(p,A)).toString('base64');const P=require('./herramientas/programacion/programas.js'),RT=require('./herramientas/programacion/retos.js'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);"
ED = json.loads(node(CAB + """const A1='./poc/tin1-electronics/motor/a1/',X=require(A1+'programa.js'),R=require(A1+'ejecucion.js'),T=require(A1+'placas.js').listBoardProfiles()[0];
console.log(JSON.stringify(JSON.parse(require('fs').readFileSync(process.argv[1])).map(([e,y])=>{const b=BPE.lee(y,e),q=BPE.programa(e,b),r=BP.ejecuta(q),d=BPE.descodifica(BPE.codifica(e,b,r.ajustes)),t={};for(const L of['python','javascript','arduino','pico'])t[L]=BP.completo(q,L);
 const c=X.check(t.arduino);let ard=null;if(c.ok&&!r.corte){const z=R.create({program:c.program,board:T});z.advance({micros:4e9,maxSteps:1e8});ard=z.status==='error'?JSON.stringify(z.fault):z.takeOutput()}
 return{e,y,ida:eq(BPE.listas(b),y)||BPE.cuenta(b)>=BPE.BLOQUES,vuelta:Boolean(d)&&eq(d.b,b)&&d.e===e,corte:r.corte,n:r.pasos.length,sal:r.salida,t,ard,ok:c.ok,diag:c.diagnostics}})))""", f))
acaban = [x for x in ED if not x['corte']]; mal = []
for x in acaban:
    if x['ard'] is None or x['ard'].replace('\r', '').splitlines() != x['sal']: mal.append(('arduino', x['t']['arduino'][-600:], x['diag'], (x['ard'] or '')[-200:]))
    if (y := pico(x['t']['pico'])) != x['sal']: mal.append(('pico', x['t']['pico'][-600:], y))
    for L, orden, antes in (('python', [sys.executable, '-c'], 'import time\ntime.sleep = lambda s: None\n'), ('javascript', ['node', '-e'], 'globalThis.setTimeout = f => setImmediate(f);\n')):
        r = subprocess.run([*orden, antes + x['t'][L]], capture_output=True, text=True, timeout=30)
        if r.returncode or r.stdout.splitlines() != x['sal']: mal.append((L, x['t'][L][-600:], r.stderr[-300:]))
ok(len(acaban) >= 100 and not mal, f'editor: {len(acaban)} programas al azar que terminan dan la misma salida en Python, JavaScript, la placa virtual y la Pico {mal[:1]}')
ok(all(x['ok'] and x['ida'] and x['vuelta'] for x in ED) and all(x['n'] == 2000 for x in ED if x['corte']), f'editor: los {len(ED)} programas se comprueban, van y vuelven por el enlace, y los {len(ED) - len(acaban)} que no terminan se paran a los 2000 pasos')
SOL = {'ciclo': [['r', 3, [['e', 0], ['w', 4], ['e', 1], ['w', 1], ['e', 2], ['w', 3]]]], 'peaton': [['e', 0], ['m', ['p', 1], [['w', 1]]], ['e', 1], ['w', 2], ['e', 2], ['w', 5]], 'esquina': [['r', 5, [['a']]], ['g'], ['r', 4, [['a']]]], 'cuadrado': [['r', 4, [['a'], ['a'], ['g']]]],
       'vuelta': [['r', 4, [['m', ['l', 0], [['a']]], ['g']]]], 'contar': [['m', ['l', 0], [['a'], ['u', 0, 1]]], ['o', 0]], 'templada': [['r', 20, [['s', ['t', '<', 21], [['h']], [['f']]], ['w', 1]]]], 'ahorro': [['r', 20, [['s', ['t', '<', 18], [['h']], []], ['s', ['t', '>', 22], [['f']], []], ['w', 1]]]]}
MALAS = {'ciclo': [['r', 2, SOL['ciclo'][0][2]]], 'peaton': [['e', 0], ['w', 3], ['e', 1], ['w', 2], ['e', 2], ['w', 5]], 'esquina': [['r', 5, [['a']]], ['g'], ['r', 5, [['a']]]], 'cuadrado': [['a'], ['a'], ['g']] * 4, 'vuelta': [['r', 5, [['a']]], ['g'], ['r', 4, [['a']]], ['g'], ['r', 5, [['a']]], ['g'], ['r', 4, [['a']]]],
         'contar': [['m', ['l', 0], [['a'], ['u', 0, 1], ['o', 0]]]], 'templada': [['h'], ['r', 20, [['w', 1]]]], 'ahorro': SOL['templada']}
RET = json.loads(node(CAB + "const [S,M]=JSON.parse(process.argv[1]);console.log(JSON.stringify(RT.map(r=>{const f=b=>r.comprueba(BPE.lee(b,r.e)).every(x=>x.ok);return[r.id,f(S[r.id]),f(M[r.id]),f(r.ini),f([]),eq(BPE.listas(BPE.lee(r.ini,r.e)),r.ini)]})))", json.dumps([SOL, MALAS])))
ok(len(RET) == 8 and all(r[1:] == [True, False, False, False, True] for r in RET), f'retos: los {len(RET)} aceptan una solución correcta y rechazan una parecida, el programa inicial y el vacío {[r for r in RET if r[1:] != [True, False, False, False, True]]}')
PUR = json.loads(node(CAB + """const r=[];for(const p of P){for(const A of[{},Object.fromEntries(p.p.map(x=>[x[0],x[2]])),Object.fromEntries(p.p.map(x=>[x[0],x[3]]))]){const B=BP.ajustes(p,A),q=BPE.programa(p.e,BPE.deEjemplo(p,B));r.push(q.p.every(x=>B[x[0]]===undefined||(B[x[0]]>=x[2]&&B[x[0]]<=x[3]))&&eq(BP.ejecuta(q,B).salida,BP.ejecuta(p,B).salida))}}
 const m=[];for(const p of P){const b=BPE.deEjemplo(p),n=BPE.cuenta(b),rec=(l,c)=>l.forEach((s,i)=>{for(const d of[-1,1]){const x=BPE.mueve(b,[...c,i],d);if(x){const v=BPE.mueve(x[0],x[1],-d);m.push(BPE.cuenta(x[0])===n&&eq(BPE.que(...x),s)&&Boolean(v)&&eq(v[0],b))}}if(s.b)rec(s.b,[...c,i,'b']);if(s.z)rec(s.z,[...c,i,'z'])});rec(b,[])}
 const x=t=>Buffer.from(typeof t==='string'?t:JSON.stringify(t)).toString('base64url'),hondo=n=>n?[['r',2,hondo(n-1)]]:[['a']],malos=['','%%',x('{}'),x([2,0,[],[]]),x([1,9,[],[]]),x('hola'),'A'.repeat(7000)].map(BPE.descodifica),raro=BPE.descodifica(x([1,0,['<b>',1],[['e',0],['e',9],['<img>'],['w',1e9],['a'],['d',0,'<script>'],['m',['x'],[]],null,7,['r',-5,'z']]])),prof=BPE.descodifica(x([1,1,[],hondo(9)])),lar=BPE.descodifica(x([1,1,[],Array(400).fill(['a'])]));
 console.log(JSON.stringify([r.every(Boolean),m.length,m.every(Boolean),malos.every(y=>y===null),JSON.stringify([raro.A,BPE.listas(raro.b)]),JSON.stringify(BPE.listas(prof.b)),BPE.cuenta(lar.b)]))"""))
ok(PUR[0], 'editor: los seis ejemplos convertidos en editables dan la misma salida, con valores iniciales, mínimos y máximos')
ok(PUR[1] > 40 and PUR[2], f'editor: {PUR[1]} movimientos arriba y abajo conservan los bloques y se deshacen con el contrario')
ok(PUR[3] and PUR[4] == '[{"pulsa":4},[["e",0],["w",60],["d",0,0],["r",1,[]]]]' and PUR[5] == '[["r",2,[["r",2,[["r",2,[["r",2,[]]]]]]]]]' and PUR[6] == 60, f'enlace manipulado: se descarta lo desconocido y se limitan números, profundidad y tamaño {PUR[3:]}')

# ---------- escribir código: funciones, nombres libres y cuentas. El generador es propio de la prueba
GEN = CAB + r"""global.BPL=require('./herramientas/programacion/lector.js');const A1='./poc/tin1-electronics/motor/a1/',X=require(A1+'programa.js'),R=require(A1+'ejecucion.js'),TP=require(A1+'placas.js').listBoardProfiles()[0];
let s=20261228;const rnd=n=>{s=s+0x6D2B79F5>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return Math.floor(((t^t>>>14)>>>0)/4294967296*n)},uno=a=>a[rnd(a.length)],NO=['contador','pasos','t','Paso','i','lado_2','x'];
const ex=(e,h=0)=>{const r=rnd(6);return h>2||r<2?rnd(30)-(rnd(5)?0:20):r<4?uno(NO):r===4&&e==='termostato'?['t']:[uno('+-*'),ex(e,h+1),ex(e,h+1)]};
const co=(e,h=0)=>{const r=rnd(8);return r<3&&h<3?[uno(['and','or']),co(e,h+1),co(e,h+1)]:r===3?['!',co(e,h+1)]:r<6&&e!=='termostato'?[e==='robot'?uno(['l','ld','li']):'p']:r===6&&!rnd(6)?['si']:[uno(['<','>','<=','>=','==','!=']),ex(e,1),ex(e,1)]};
const gen=(e,h,fs)=>Array.from({length:1+rnd(4)},()=>{const k=uno([...BPE.piezas(e).map(x=>x[0]),'n','u','d'].filter(k=>(h<3||!'rms'.includes(k))&&(k!=='m'||!rnd(4))));return ({e:()=>['e',rnd(3)],w:()=>['w',rnd(2)?1+rnd(9):uno(NO)],r:()=>['r',rnd(3)?1+rnd(4):uno(NO),gen(e,h+1,fs),uno(['i','j','vuelta','x'])],m:()=>['m',['x',co(e)],gen(e,h+1,fs)],s:()=>['s',['x',co(e)],gen(e,h+1,fs),rnd(2)?gen(e,h+1,fs):[]],n:()=>['n',uno(fs)||'no'],d:()=>['d',uno(NO),ex(e)],u:()=>['u',uno(NO),1+rnd(9)],l:()=>['l',uno(NO)],o:()=>['o',ex(e)]}[k]||(()=>[k]))()});
const o=[],mal=[];let n=0,leidos=0;for(let q=0;q<1500;q++){const e=['semaforo','robot','termostato'][q%3],ys=[];for(let j=rnd(3);j>0;j--)ys.push(['fun'+j,gen(e,1,ys.map(y=>y[0]))]);const fs=ys.map(y=>y[0]),f=BPE.leeFun(ys,e),b=BPE.lee(gen(e,0,fs),e,fs);if(BPE.falla(b,f)||BPE.total(b,f)>55)continue;
 const P0=BPE.programa(e,b,f),r=BP.ejecuta(P0),todo=p=>JSON.stringify([BP.LENG.map(l=>BP.lineas(p,l[0]).map(x=>x.t)),BP.ejecuta(p).salida]),W=todo(P0),d=BPE.descodifica(BPE.codifica(e,b,{},f));n++;if(!d||todo(BPE.programa(e,d.b,d.f))!==W)mal.push('enlace '+JSON.stringify(b));
 for(const L of['python','arduino','pico','javascript']){const t=BP.lineas(P0,L).map(x=>x.t).join('\n'),y=BPL.lee(t,L,e);if(y.error||todo(BPE.programa(e,y.b,y.f))!==W)mal.push([L,y.error,t]);else leidos++}
 if(r.corte||r.pasos.length>500||r.pasos.length<8||!r.salida.length||o.length>=240||r.salida.some(x=>/^esperar/.test(x)&&+x.slice(8)>60))continue;const t={};for(const L of['python','javascript','arduino','pico','st','scratch'])t[L]=BP.completo(P0,L);
 const c=X.check(t.arduino);let ard=null;if(c.ok){const z=R.create({program:c.program,board:TP});z.advance({micros:r.salida.filter(x=>/^esperar/.test(x)).reduce((a,x)=>a+ +x.slice(8),0)*1e6+2e6+r.salida.length*2e4,maxSteps:3e6});ard=z.status==='error'?JSON.stringify(z.fault):z.takeOutput()}
 o.push({sb3:b64(P0,r.ajustes),e,t,ard,aj:r.ajustes,sal:r.salida,diag:c.diagnostics})}
console.log(JSON.stringify([n,leidos,mal.slice(0,2),o]))"""
NG, LEI, malG, OG = json.loads(node(GEN))
ok(NG > 1200 and LEI == 4 * NG and not malG, f'escribir: {LEI} textos en Python, Arduino, MicroPython y JavaScript se leen y devuelven el mismo programa, y {NG} enlaces con funciones van y vuelven {malG}')
mal = []
for x in OG:
    if x['ard'] is None or x['ard'].replace('\r', '').splitlines() != x['sal']: mal.append(('arduino', x['t']['arduino'][-600:], x['diag'], (x['ard'] or '')[-200:]))
    if (y := pico(x['t']['pico'])) != x['sal']: mal.append(('pico', x['t']['pico'][-600:], y))
    for L, orden, antes in (('python', [sys.executable, '-c'], 'import time\ntime.sleep = lambda s: None\n'), ('javascript', ['node', '-e'], 'globalThis.setTimeout = f => setImmediate(f);\n')):
        r = subprocess.run([*orden, antes + x['t'][L]], capture_output=True, text=True, timeout=30)
        if r.returncode or [re.sub('^-0$', '0', y) for y in r.stdout.splitlines()] != x['sal']: mal.append((L, x['t'][L][-600:], r.stderr[-300:]))   # -0: rareza de JavaScript, explicada en la página
ok(len(OG) == 240 and len({x['t']['python'] for x in OG}) > 230 and not mal, f'escribir: {len(OG)} programas con funciones ({sum(len(x["sal"]) for x in OG)} líneas) dan la misma salida en Python, JavaScript, la placa virtual y la Pico {mal[:1]}')
# ---------- Scratch: el texto de los bloques se ejecuta en un intérprete escrito aparte (tools/scratch_mini.py)
SC = json.loads(node(CAB + "console.log(JSON.stringify(JSON.parse(process.argv[1]).map(([i,A])=>{const p=P.find(x=>x.id===i),r=BP.ejecuta(p,A);return[p.e,BP.lineas(p,'scratch',A).map(x=>x.t),r.ajustes,r.salida,b64(p,A)]})))", json.dumps(casos)))
SC += [[x['e'], x['t']['scratch'].rstrip('\n').split('\n'), x['aj'], x['sal'], x['sb3']] for x in OG]; mal = []
for e, t, aj, sal, _ in SC:
    try: y = scratch_mini.ejecuta(t, e, aj)
    except Exception as z: y = repr(z)
    if y != sal: mal.append((t, y, sal))
ok(len(SC) >= 300 and not mal, f'Scratch: los bloques de {len(SC)} programas ({sum(len(x[3]) for x in SC)} líneas) hacen lo mismo que el banco {mal[:1]}')
mal = []
for e, t, aj, sal, z in SC:
    try: y = sb3_mini.ejecuta(sb3_mini.abre(base64.b64decode(z)))
    except Exception as q: y = repr(q)
    if y != sal: mal.append((t, y, sal))
ok(not mal, f'archivo .sb3: los {len(SC)} proyectos están bien formados y, ejecutados con sus bloques propios, hacen lo mismo que el banco {mal[:1]}')
r = json.loads(node(CAB + r"""const f=(e,b,F=[])=>BP.lineas(BPE.programa(e,BPE.lee(b,e,F.map(x=>x[0])),BPE.leeFun(F,e)),'scratch').map(x=>x.t.trim()).slice(2).join('|');console.log(JSON.stringify([
 f('robot',[['m',['x',['si']],[['a']]]]),f('robot',[['m',['x',['si']],[['a']]],['g']]),f('robot',[['s',['x',['and',['!',['l']],['<=','x',3]]],[['a']],[['g']]]]),f('semaforo',[['w',3]]),f('semaforo',[['m',['p',1],[['w',1]]]]),f('robot',[['m',['x',['!=','x',3]],[['a']]]]),
 BP.lineas(BPE.programa('robot',BPE.lee([['n','ida']],'robot',['ida']),BPE.leeFun([['ida',[['a']]]],'robot')),'scratch').map(x=>x.t).join('|')]))"""))
ok(r == ['por siempre|avanzar una casilla|fin', 'repetir hasta que <(1) = (2)>|avanzar una casilla|fin|girar a la derecha', 'dar a [x v] el valor (0)|si <<(hay sitio delante) = [no]> y <no <(x) > (3)>>> entonces|avanzar una casilla|si no|girar a la derecha|fin', 'esperar (3) segundos', 'repetir hasta que <(botón pulsado) = [sí]>|esperar (1) segundos|fin', 'dar a [x v] el valor (0)|repetir hasta que <(x) = (3)>|avanzar una casilla|fin', 'definir ida|avanzar una casilla||al hacer clic en ⚑|preparar el escenario|ida'], f'Scratch: lo que no tiene (mientras, ≤, ≠, nada debajo de «por siempre») se escribe de otra forma {r}')
BIEN = [('python', 'robot', '# hola\npasos=0\nwhile casilla_libre() :\n  avanzar( )\n  pasos+=1 # cuento\n\nprint(pasos)', 'avanzar 1 0|avanzar 2 0|avanzar 3 0|avanzar 4 0|avanzar 5 0|5'), ('python', 'semaforo', "for vuelta in range(2):\n    encender('verde')\n    esperar(vuelta + 1)", 'encender verde|esperar 1|encender verde|esperar 2'),
        ('python', 'robot', 'if derecha_libre() and not izquierda_libre():\n    girar_derecha()\nelif casilla_libre():\n    girar_izquierda()\nelse:\n    avanzar()', 'girar 1'), ('python', 'robot', 'total = 0\ndef suma():\n    global total\n    total = total + 2\nfor _ in range(3):\n    suma()\nprint(total)', '6'), ('python', 'robot', 'def f():\n    n = 2\n    print(n)\nf()', '2'),
        ('arduino', 'semaforo', 'int t=3; // tiempo\nvoid setup()\n{\n  prepara();\n  encender( VERDE ); esperar(t);\n  if(!pulsado()) encender(ROJO);\n  else { encender(AMBAR); }\n}\nvoid loop(){}', 'encender verde|esperar 3|encender rojo'), ('arduino', 'robot', 'void setup() { for (int i = 0; i < 3; ++i) { if (casillaLibre() && i != 1) { avanzar(); } else if (i == 1) { girarIzquierda(); } } int n = 0; n++; n += 4; n--; Serial.println(n); }', 'avanzar 1 0|girar 3|4'),
        ('pico', 'semaforo', 't = 2\nencender( ROJO )\nif not pulsado():\n    esperar(t)\n    encender(VERDE)', 'encender rojo|esperar 2|encender verde'),
        ('arduino', 'robot', '/* a\n b */ int a = 1, b = 2;\nvoid setup() { Serial.println((a + b) * 2 - -1); }', '7'), ('javascript', 'semaforo', 'const n = 2\nasync function programa() {\n  for (let k = 0; k < n; k++) {\n    if (k === 1) encender("rojo")\n    else encender("ambar")\n    await esperar(1)\n  }\n}\nprograma()', 'encender ambar|esperar 1|encender rojo|esperar 1')]
P_, A_, J_ = (lambda t, *m, e='robot': ('python', e, t, *m)), (lambda t, *m: ('arduino', 'semaforo', 'void setup() {\n' + t + '\n}', *m)), (lambda t, *m: ('javascript', 'semaforo', 'async function programa() {\n' + t + '\n}\nprograma();', *m))
MAL = [P_('avansar()', 1, 'avanzar'), P_('\navanzar', 2, 'paréntesis'), P_('while casilla_libre()\n    avanzar()', 1, 'dos puntos'), P_('while casilla_libre():\navanzar()', 1, 'sangría'), P_('for i in range(3):\n    avanzar()\n      avanzar()', 3, 'sangría'), P_('girarDerecha()', 1, 'girar_derecha'), P_('encender("verde")', 1, 'semáforo'), P_('esperar(1)', 1, 'robot no usa'), P_('print("hola")', 1, 'números'),
       P_('paso = 1\nprint(pasos)', 2, 'paso»'), P_('x = 7 / 2', 1, 'división'), P_('x = 1\nif x = 3:\n  avanzar()', 2, '=='), P_('año = 3', 1, 'tilde'), P_('constructor = 3', 1, 'otra cosa'), P_('def valueOf():\n    avanzar()', 1, 'otra cosa'), P_('avanzar();', 1, 'punto y coma'), P_('def f():\n    f()\nf()', 2, 'sí misma'), P_('x = 0\ndef f():\n    x = x + 1\nf()', 3, 'global x'), P_('f()\ndef f():\n    avanzar()', 1, 'más arriba'), P_('n = 3\nfor i in range(n):\n    n = n + 1', 2, 'no puede cambiar'), P_('for i in range(2):\n    i = 3', 2, 'cuenta las vueltas'), P_('for i in range(200):\n    avanzar()', 1, '100'),
       *[('pico', 'semaforo', *x) for x in (('encender("rojo")', 1, 'sin comillas y en mayúsculas: ROJO'), ('encender(rojo)', 1, 'ROJO'), ('ROJO.on()', 1, 'encender(ROJO)'), ('from machine import Pin', 1, 'importar'), ('led = Pin(13, Pin.OUT)', 1, 'preparados'), ('Pin = 3', 1, 'otra cosa'), ('encender()', 1, 'encender(VERDE)'), ('encender(VERDE);', 1, 'punto y coma'))],
       A_('encender(VERDE)', 2, 'punto y coma'), A_('encender("verde");', 2, 'VERDE'), A_('delay(1000);', 2, 'esperar'), A_('x = 3;', 2, 'int x'), A_('while (!pulsado()) {\nesperar(1);', 1, 'llave'), A_('while (!pulsado());\n{ esperar(1); }', 2, 'Sobra'), A_('float t = 2;', 2, 'int'), A_('let x = 1;', 2, 'int'), A_('esperar(0);', 2, '1 a 60'), ('arduino', 'semaforo', 'encender(VERDE);', 1, 'setup'), J_('esperar(1);', 2, 'await'), J_('const y = 2; y = 3;', 2, 'constante'), J_('fetch("x");', 2, 'fetch'), J_('constructor();', 2, 'constructor'), ('javascript', 'semaforo', 'async function programa() { }', 1, 'poner en marcha')]
r = json.loads(node(CAB + r"""const L=require('./herramientas/programacion/lector.js'),[b,m]=JSON.parse(process.argv[1]),x=[];for(const [l,e,t,s] of b){const r=L.lee(t,l,e);if(r.error||BP.ejecuta(BPE.programa(e,r.b,r.f)).salida.join('|')!==s)x.push([t,r.error])}
for(const [l,e,t,n,p] of m){const r=L.lee(t,l,e).error;if(!r||r.n!==n||!r.m.includes(p))x.push([t,r])}
let s=7;const rnd=n=>{s=s+0x6D2B79F5>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return Math.floor(((t^t>>>14)>>>0)/4294967296*n)},P0=['while ','casilla_libre()','avanzar()','\n','    ',':','(',')','{','}',';','x',' = ','3','+','for ','int ','def f():','void setup() {','"',"'",'#','//','/*','é','if ','else','.','global ','await ','async function programa() {','programa();','!','==','_','0','\t'];
for(let i=0;i<4000;i++){const t=Array.from({length:rnd(14)},()=>P0[rnd(P0.length)]).join('');for(const l of['python','arduino','pico','javascript']){try{const r=L.lee(t,l,'robot');if(r.error?!(r.error.m&&r.error.n>=1&&r.error.n<=t.split('\n').length):!BP.ejecuta(BPE.programa('robot',r.b,r.f)))x.push([t,r])}catch(e){x.push([t,String(e)])}}}
console.log(JSON.stringify(x.slice(0,3)))""", json.dumps([BIEN, MAL])))
ok(not r, f'escribir: {len(BIEN)} programas con otras formas de escribir se entienden, {len(MAL)} errores se explican en su línea y 16000 textos sin sentido no lo rompen {r}')

# ---------- ST: se ejecuta por ciclos en un intérprete escrito aparte (tools/st_mini.py), con las entradas simuladas aquí
def corre_st(texto, a, dt=.05, tope=400000):
    s = ST(texto); o = []; seg, temp = 0, a.get('inicio', 0); fin = max(int(x) for x in re.findall(r'^  (\d+): ', texto, re.M)); luz = {}
    for _ in range(tope):
        if 'pulsado' in s.entradas: s.v['pulsado'] = seg >= a['pulsa']
        if 'temperatura' in s.entradas: s.v['temperatura'] = temp
        if s.v['paso'] == fin: return o if s.ciclo(dt) == [('paso', fin)] and s.v['paso'] == fin else ['no se queda en el final']
        for h in s.ciclo(dt):
            if h[0] in ('verde', 'ambar', 'rojo'):
                luz[h[0]] = h[1]
                if len(luz) == 3: o.append('encender ' + '+'.join(k for k, v in luz.items() if v)); luz = {}
            elif h[0] == 'calefactor': o.append('calefactor ' + ('encendido' if h[1] else 'apagado'))
            elif h[0] == 'visor': o.append(str(h[1]))
            elif h[0] == 'fin':
                if not h[1] - 1e-6 <= h[2] <= h[1] + 2 * dt: return [f'espera de {h[2]} s en vez de {h[1]}']
                o.append(f'esperar {h[1]}'); seg += h[1]; temp += h[1] if s.v.get('calefactor') else -h[1]
    return ['no termina']
json.dump([[pid, a] for pid, a in casos if not pid.startswith('robot')], open(f, 'w')); f2 = os.path.join(tmp.name, 'azar.json'); json.dump([[x['e'], x['y']] for x in ED if not x['corte'] and x['e'] != 'robot'], open(f2, 'w'))
f3 = os.path.join(tmp.name, 'texto.json'); json.dump([[x['t']['st'], x['aj'], x['sal']] for x in OG if x['e'] != 'robot'], open(f3, 'w'))
STS = json.loads(node(CAB + "const L=n=>JSON.parse(require('fs').readFileSync(process.argv[n]));console.log(JSON.stringify([...L(1).map(([i,a])=>{const p=P.find(x=>x.id===i);return[BP.completo(p,'st',a),BP.ejecuta(p,a).ajustes,BP.ejecuta(p,a).salida]}),...L(3).map(x=>x),...L(2).map(([e,y])=>{const p=BPE.programa(e,BPE.lee(y,e)),r=BP.ejecuta(p);return[BP.completo(p,'st'),r.ajustes,r.salida]})]))", f, f2, f3)); mal = []
for t, a, s in STS:
    try: r = corre_st(t, a)
    except ErrorST as x: r = [f'ErrorST: {x}']
    if r != s: mal.append((r[:12], s[:12], t[-900:]))
ok(len(STS) >= 250 and not mal, f'ST: {len(STS)} programas, {sum(len(s) for *_, s in STS)} líneas, dan la misma salida por ciclos en un intérprete independiente {mal[:1]}')
malos = 0; bueno = STS[0][0]; FIN = re.search(r'(\d+): paso := \1; \(\* fin', bueno).group(1)
for x, y in ((':=', '='), ('END_IF;', ''), ('verde := TRUE', 'azul := TRUE'), ('verde := TRUE', 'verde := 1'), ('T#5s', '5'), ('  1: ', '  0: '), ('reloj : TON', 'reloj : TOF'), ('i < 2', 'NOT NOT i < 2'), (f"paso := {FIN}; (* fin *)", '; (* fin *)')):
    try: assert x in bueno; ST(bueno.replace(x, y, 1))
    except ErrorST: malos += 1
ok(malos == 9 and node(CAB + "console.log(BP.lineas(P[2],'st').length)").strip() == '0', 'ST: el intérprete rechaza nueve errores puestos a propósito, y el robot no tiene versión')

# ---------- paso al banco electrónico: el mismo programa, con el pulsador en D2 y la temperatura en A0
PLA = json.loads(node(CAB + """const A1='./poc/tin1-electronics/motor/a1/',X=require(A1+'programa.js'),R=require(A1+'ejecucion.js'),T=require(A1+'placas.js').listBoardProfiles()[0],o=[];
const corre=(t,entra,s)=>{const c=X.check(t);if(!c.ok)return JSON.stringify(c.diagnostics);const z=R.create({program:c.program,board:T});for(let i=0;i<s*20;i++){entra(z,z.micros()/1e6);z.advance({micros:5e4,maxSteps:1e7})}return z.status==='error'?JSON.stringify(z.fault):z.takeOutput().replace(/\\r/g,'').trim().split('\\n')};
for(const pulsa of[0,3,8]){const r=corre(BP.completo(P[1],'arduino',{},true),(z,t)=>z.setInput('D2',t>=pulsa?0:null),25);o.push(eq(r,BP.ejecuta(P[1],{pulsa}).salida))}
for(const g of[12,19,25]){const r=corre(BP.completo(P[4],'arduino',{tiempo:4},true),z=>z.setInput('A0',(g-10+.5)/20*5),6),w=g<20?'calefactor encendido':'calefactor apagado';o.push(eq(r,[w,'esperar 1',w,'esperar 1',w,'esperar 1',w,'esperar 1']))}
for(const p of[P[0],P[5]])o.push(X.check(BP.completo(p,'arduino',{},true)).ok);console.log(JSON.stringify(o))"""))
ok(len(PLA) == 8 and all(PLA), f'banco electrónico: el programa que se envía lee el pulsador y el potenciómetro de la placa virtual {PLA}')

# ---------- Raspberry Pi Pico: la versión para montarla lee el botón y el potenciómetro; las luces son las que explica la página
PI = json.loads(node(CAB + "const c=(i,A)=>BP.completo(P[i],'pico',A,true);console.log(JSON.stringify([[0,3,8].map(p=>BP.ejecuta(P[1],{pulsa:p}).salida),c(1),c(4,{tiempo:4}),c(5,{tiempo:6}),c(0),BP.ejecuta(P[0]).salida,BP.PINES]))"))
r = [pico(PI[1], boton=b) == PI[0][i] for i, b in enumerate((0, 3, 8))]
for v, w in ((0, 'encendido'), (32700, 'encendido'), (32768, 'apagado'), (65535, 'apagado')): r.append(pico(PI[2], sensor=v) == [f'calefactor {w}', 'esperar 1'] * 4)
r += [pico(PI[3], sensor=0) == ['calefactor encendido', 'esperar 1'] * 6, pico(PI[4]) == PI[5], PI[6] == {**pico_mini.LUCES, 'boton': 2, 'sensor': 26}]
ok(all(r), f'Raspberry Pi Pico: la versión para montarla responde al botón y al sensor, en los pines que explica la página {r}')

# La misma placa virtual del banco electrónico: programas simulados y, con el circuito, el botón y el potenciómetro
json.dump([[s['t']['pico'], s['sal']] for s in SAL] + [[x['t']['pico'], x['sal']] for x in acaban] + [[x['t']['pico'], x['sal']] for x in OG], open(f, 'w'))
r = json.loads(node(CAB + """const M=require('./poc/tin1-electronics/motor/mp/micropython.js'),E=require('./poc/tin1-electronics/electronics-model.js'),T=require('./poc/tin1-electronics/motor/a1/placas.js').getBoardProfile('raspberrypi.pico').profile,mal=[];
const lee=r=>r.takeOutput().trim().split('\\n').filter(Boolean),L=JSON.parse(require('fs').readFileSync(process.argv[1]));for(const [t,s] of L){const c=M.check(t);if(!c.ok){mal.push([t.slice(-300),c.diagnostics]);continue}const r=M.create({program:c.program,board:T});r.advance({micros:4e9,maxSteps:2e7});if(r.status!=='done'||!eq(lee(r),s.map(String).filter(Boolean)))mal.push([t.slice(-300),r.fault,r.status])}
const une=(i,A,mueve,s)=>{const m=E.buildPreset(i===1?'pico-semaforo':'pico-termostato'),r=M.create({program:M.check(BP.completo(P[i],'pico',A,true)).program,board:T});let u=E.link(m,T);for(let k=0;k<s*10&&r.status!=='done';k++){if(mueve(m,k/10))u=E.link(m,T);u.advance(r,{micros:1e5})}return[r.status,lee(r)]};
for(const p of[0,3,8])mal.push(...(eq(une(1,{},(m,t)=>{const b=m.components.find(c=>c.type==='button');if(b.enabled||t<p)return false;return b.enabled=true},40),['done',BP.ejecuta(P[1],{pulsa:p}).salida])?[]:[['semáforo',p]]));
for(const [v,w] of[[10,'encendido'],[90,'apagado']])mal.push(...(eq(une(4,{tiempo:4},(m,t)=>t===0&&(m.components.find(c=>c.type==='potentiometer').value=v,true),9),['done',Array(4).fill(['calefactor '+w,'esperar 1']).flat()])?[]:[['termostato',v]]));
console.log(JSON.stringify([L.length,mal.slice(0,2)]))""", f))
ok(r[0] > 400 and not r[1], f'Pico virtual: {r[0]} programas dan la salida del banco, y el semáforo y el termostato responden al circuito {r[1]}')

# ---------- C++ de verdad: un solo archivo con dos ajustes de cada programa
STUB = '#include <cstdio>\nconst int LOW = 0, HIGH = 1, OUTPUT = 1;\nvoid pinMode(int, int) {}\nvoid digitalWrite(int, int) {}\nvoid delay(unsigned long) {}\nstruct { void begin(long) {} void print(const char* t) { printf("%s", t); } void print(int n) { printf("%d", n); } void println(const char* t) { puts(t); } void println(int n) { printf("%d\\n", n); } } Serial;\n'
vistos = {}; cpp = []
for i, (pid, a) in enumerate(casos):
    if vistos.setdefault(pid, 0) < 2: vistos[pid] += 1; cpp.append(i)
src = STUB + ''.join(f'namespace p{i} {{\n{SAL[i]["t"]["arduino"]}}}\n' for i in cpp) + ''.join(f'namespace g{i} {{\n{x["t"]["arduino"]}}}\n' for i, x in enumerate(OG[:80])) + 'int main() {\n' + ''.join(f'  p{i}::setup(); p{i}::loop(); puts("--");\n' for i in cpp) + ''.join(f'  g{i}::setup(); g{i}::loop(); puts("--");\n' for i in range(80)) + '}\n'
open(os.path.join(tmp.name, 'p.cpp'), 'w').write(src); exe = os.path.join(tmp.name, 'p')
r = subprocess.run(['g++', '-std=c++11', '-Wall', '-Werror', '-Wno-unused-function', '-Wno-unused-variable', '-Wno-unused-but-set-variable', '-Wno-tautological-compare', '-Wno-parentheses', '-o', exe, os.path.join(tmp.name, 'p.cpp')], capture_output=True, text=True)
sal = subprocess.run([exe], capture_output=True, text=True).stdout.split('--\n')[:-1] if not r.returncode else []
ok([x.splitlines() for x in sal] == [SAL[i]['sal'] for i in cpp] + [x['sal'] for x in OG[:80]], f'C++ (g++): {len(cpp) + 80} programas de Arduino se compilan sin avisos y dan la misma salida {r.stderr[:400]}')
JS = ''.join(open(os.path.join(H, x), encoding='utf-8').read() for x in json.load(open(os.path.join(H, 'herramienta.json'), encoding='utf-8'))['scripts'])
ok(not re.search(r'\bfetch\(|XMLHttpRequest|localStorage|sessionStorage|indexedDB|Math\.random|\beval\(|Date\b', JS), 'código: sin red, almacenamiento, azar ni eval')

# ---------- la página
class Q(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = ThreadingHTTPServer(('127.0.0.1', PORT), partial(Q, directory=os.path.join(D, 'dist'))); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f'http://localhost:{PORT}/'; U = B + 'herramientas/programacion/'
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); err = []
    cx = br.new_context(viewport={'width': 1280, 'height': 900}, service_workers='block'); cx.grant_permissions(['clipboard-read', 'clipboard-write'], origin=B[:-1]); pg = cx.new_page()
    pg.on('pageerror', lambda e: err.append(str(e))); pg.on('console', lambda m: err.append(m.text) if m.type == 'error' else None); fuera = []; pg.on('request', lambda q: fuera.append(q.url) if not q.url.startswith((B, 'data:', 'blob:')) else None)
    pg.goto(B); pg.click('.pt-tool a[href="herramientas/programacion/"]'); pg.wait_for_selector('#bpScene svg')
    ok(pg.url == U and 'Banco de programación' in pg.inner_text('h1') and pg.locator('#bpProg option').count() == len(PRG) + 9, 'portada: la tarjeta de Herramientas abre el banco, con todos sus programas')
    MAR = "[...document.querySelectorAll('.bp-l')].map(a=>[...a.querySelectorAll('.on')].map(x=>x.dataset.id))"
    base = pg.evaluate('JSON.stringify(localStorage)'); r = []
    for q in PRG:
        pg.goto(U + '?bloques=botones&programa=' + q['id']); n = pg.evaluate("BP.ejecuta(BP_PROGRAMAS.find(p=>p.id===" + json.dumps(q['id']) + ")).pasos.map(x=>[x.id,x.di])"); bien = pg.input_value('#bpProg') == q['id'] and pg.evaluate(MAR) == [[]] * 4
        for i, (ident, di) in enumerate(n):
            pg.evaluate("document.getElementById('bpNext').click()"); bien &= pg.evaluate(MAR) == [[ident]] * 4 and pg.inner_text('#bpSay').startswith(di)
        r.append(bien and pg.is_disabled('#bpNext') and 'Fin del programa' in pg.inner_text('#bpSay')); pg.click('#bpPrev'); r.append(pg.inner_text('#bpN') == f'Paso {len(n) - 1} de {len(n)}'); pg.click('#bpReset'); r.append(pg.evaluate(MAR) == [[]] * 4 and pg.is_disabled('#bpPrev'))
    ok(all(r), f'paso a paso: en los {len(PRG)} programas cada paso marca la misma instrucción en los cuatro lenguajes y se puede retroceder y reiniciar')
    sp = pg.evaluate("BP.lineas(BP_PROGRAMAS[1],'bloques').map(x=>x.t).join('|')"); ok('repetir mientras el botón no esté pulsado' in sp and 'encender luz roja' in sp, 'bloques: frases en español correcto')
    pg.goto(U + '?bloques=botones&programa=no-existe'); ok(pg.input_value('#bpProg') == PRG[0]['id'], 'un enlace desconocido abre el primer programa')
    pg.select_option('#bpProg', 'robot-cuadrado'); pg.locator('#bpA-lado').press('ArrowRight'); t = pg.inner_text('#bpCods')
    ok('programa=robot-cuadrado' in pg.url and 'repetir 4 veces' in t and 'range(4)' in t and t.count('< 4;') == 4 and pg.inner_text('#bpAj output') == '4', 'ajustes con el teclado: cambian el programa en todos los lenguajes')
    pg.select_option('#bpVel', '300'); pg.click('#bpRun'); pg.wait_for_function("document.getElementById('bpN').textContent.startsWith('Paso 4 ')", timeout=10000); a = pg.inner_text('#bpRun'); pg.click('#bpRun'); s = pg.inner_text('#bpN'); pg.wait_for_timeout(800)
    ok('Pausa' in a and s == pg.inner_text('#bpN') and 'Ejecutar' in pg.inner_text('#bpRun'), 'ejecutar y pausar')
    pg.click('#bpRun'); pg.wait_for_function("document.getElementById('bpNext').disabled", timeout=40000); ok('Repetir' in pg.inner_text('#bpRun') and pg.locator('#bpScene svg').get_attribute('aria-label').startswith('Robot en la columna 1, fila 1, mirando al este'), 'ejecución entera: el robot vuelve al punto de partida')
    r = []
    pg.select_option('#bpPlaca', 'dos')
    for L in ('python', 'arduino', 'pico', 'javascript'):
        pg.click(f'.bp-l[data-l={L}] .bp-copiar'); pg.wait_for_function("document.getElementById('bpCopia').textContent.includes('copiado')"); r.append(pg.evaluate('navigator.clipboard.readText()') == pg.evaluate(f"BP.completo(BP_PROGRAMAS[2],'{L}',{{lado:4}})")); pg.evaluate("document.getElementById('bpCopia').textContent=''")
    ok(all(r), 'copiar: el portapapeles recibe el mismo programa que se ha probado en cada lenguaje')
    pg.select_option('#bpPlaca', 'arduino')
    for L in ('Bloques', 'Python', 'Arduino (C++)', 'JavaScript'): pg.locator('#bpLeng button', has_text=L).click()
    ok(pg.locator('.bp-l').count() == 1 and pg.locator('.bp-l').get_attribute('data-l') == 'javascript', 'elegir lenguajes: siempre queda uno visible')
    ok(pg.locator('#bpTabla tbody tr').count() >= 2 and all(x.count('') and x.strip() for x in pg.locator('#bpTabla td').all_inner_texts()), 'tabla de equivalencias completa')
    ok(pg.evaluate('JSON.stringify(localStorage)') == base and not fuera, f'no guarda datos ni sale a la red {fuera[:2]}')
    # ST y paso al banco electrónico
    pg.goto(U + '?bloques=botones&programa=termostato-simple&lenguajes=st,arduino'); r = [pg.locator('.bp-l').count() == 2, pg.locator('#bpTabla thead th').count() == 6]
    for _ in range(4): pg.click('#bpNext')
    r += [pg.evaluate("[...document.querySelectorAll('.bp-l')].map(a=>[...new Set([...a.querySelectorAll('.on')].map(x=>x.dataset.id))])") == [['0.1']] * 2, 'reloj(IN := TRUE' in ' '.join(pg.locator('[data-l=st] .on').all_inner_texts())]
    pg.click('[data-l=st] .bp-copiar'); pg.wait_for_function("document.getElementById('bpCopia').textContent.includes('copiado')"); r.append(pg.evaluate('navigator.clipboard.readText()') == pg.evaluate("BP.completo(BP_PROGRAMAS[4],'st')"))
    pg.select_option('#bpProg', 'robot-cuadrado'); r += ['no tiene versión en ST' in pg.inner_text('[data-l=st]'), pg.locator('#bpBanco').count() == 0]; pg.goto(U); r.append(pg.locator('.bp-l').count() == 4 and pg.locator('#bpTabla thead th').count() == 5)
    ok(all(r), f'ST en la página: paso marcado, copia, tabla y aviso con el robot; aparece solo si se pide {r}')
    r = []
    for q, a in (('semaforo-peaton', 'encender ambar'), ('termostato-margen', 'calefactor')):
        pg.goto(U + f'?bloques=botones&programa={q}&lenguajes=arduino'); w = pg.evaluate(f"BP.completo(BP_PROGRAMAS.find(p=>p.id==='{q}'),'arduino',{{}},true)")
        with cx.expect_page() as np: pg.click('#bpBanco')
        n = np.value; n.on('pageerror', lambda e: err.append(str(e))); n.wait_for_load_state(); n.wait_for_function("document.getElementById('vStatus')?.textContent.includes('Programa recibido')"); r += [n.input_value('#vCode').strip() == w.strip(), n.input_value('#montageSelect') == 'prog-' + q.split('-')[0], n.locator('#vProblems button').count() == 0]
        n.select_option('#vSpeed', index=n.locator('#vSpeed option').count() - 1); n.click('#bRun')
        if a == 'encender ambar':
            n.wait_for_function("document.getElementById('vSerial').textContent.includes('esperar 1')"); r.append(a not in n.inner_text('#vSerial')); n.locator('#partsList .part', has_text='P1').locator('button').click(); n.wait_for_timeout(200); n.locator('#properties button', has_text='Pulsar').click()
        else:   # a 20 grados está dentro del margen: el calefactor solo cambia al mover el potenciómetro
            n.wait_for_function("document.getElementById('vSerial').textContent.includes('esperar 1')"); r.append(a not in n.inner_text('#vSerial')); n.locator('#partsList .part', has_text='POT1').locator('button').click(); n.wait_for_timeout(200); n.locator('#properties input[type=range]').first.press('Home')
        n.wait_for_function(f"document.getElementById('vSerial').textContent.includes({json.dumps(a)})", timeout=20000); r.append(True); n.close()
    ok(all(r), f'banco electrónico: se abre con el circuito y el programa, y el botón y el calefactor responden {r}')
    # placa: Arduino Uno, Raspberry Pi Pico o las dos
    LV = "[...document.querySelectorAll('.bp-l')].map(x=>x.dataset.l).join()"; TH = lambda: pg.locator('#bpTabla thead th').all_inner_texts(); r = []
    pg.goto(U + '?bloques=botones&programa=semaforo-peaton'); r += [pg.input_value('#bpPlaca') == 'arduino', pg.evaluate(LV) == 'bloques,python,arduino,javascript', not any('Pico' in x for x in TH() + pg.locator('#bpLeng button').all_inner_texts()), 'placa' not in pg.url]
    pg.select_option('#bpPlaca', 'pico'); r += [pg.evaluate(LV) == 'bloques,python,pico,javascript', any('Pico' in x for x in TH()), not any('Arduino' in x for x in TH()), 'encender(VERDE)' in pg.inner_text('[data-l=pico] .bp-cod'), pg.locator('[data-l=pico] .bp-cod .tk').count() > 5, 'placa=pico' in pg.url]
    pg.click('#bpNext'); r += [pg.locator('[data-l=pico] .on').inner_text().strip() == 'encender(VERDE)']; pg.click('#bpMonta'); pg.wait_for_function("document.getElementById('bpCopia').textContent.includes('de verdad')"); r += [pg.evaluate('navigator.clipboard.readText()') == PI[1]]
    pg.click('[data-l=pico] summary:has-text("Cómo se conecta")'); t = pg.inner_text('[data-l=pico]'); r += [all(x in t for x in ('GP13', 'GP14', 'GP15', 'GP2 y GND', '3,3 V')), 'Pin(13, Pin.OUT)' in pg.locator('[data-l=pico] pre').text_content()]
    pg.reload(); r += [pg.input_value('#bpPlaca') == 'pico', pg.evaluate(LV) == 'bloques,python,pico,javascript']; pg.select_option('#bpProg', 'robot-cuadrado'); r += [pg.locator('#bpMonta').count() == 0, 'placa=pico' in pg.url]
    pg.select_option('#bpPlaca', 'dos'); r += [pg.evaluate(LV) == 'bloques,python,arduino,pico,javascript', len(TH()) == 6]
    for q, v, w in (('lenguajes=arduino&placa=pico', 'pico', 'pico'), ('lenguajes=bloques,pico', 'bloques,pico', 'pico'), ('lenguajes=arduino,pico', 'arduino,pico', 'dos'), ('lenguajes=python&placa=pico', 'python', 'pico'), ('lenguajes=arduino&placa=constructor', 'arduino', 'arduino')):
        pg.goto(U + '?bloques=botones&' + q); r.append([pg.evaluate(LV), pg.input_value('#bpPlaca')] == [v, w])
    pg.goto(U + '?bloques=botones&programa=semaforo-ciclo&lenguajes=pico'); pg.click('.bp-escr'); pg.wait_for_selector('.bp-ta .cm-content'); pg.evaluate("document.querySelector('.bp-ta').cuadro.escribe('encender(ROJO)\\nesperar(3)')"); pg.wait_for_timeout(450)
    r += [pg.locator('.bp-ta .tk').count() > 2, pg.locator('.bp-raiz .bp-b').count() == 2]; pg.select_option('#bpPlaca', 'arduino'); t = pg.inner_text('[data-l=arduino] .bp-cod'); r += [pg.locator('.bp-ta').count() == 0, 'encender(ROJO);' in t and 'esperar(3);' in t, 'placa=arduino' in pg.url]; u = pg.url; pg.reload(); r += [pg.evaluate(LV) == 'bloques,arduino' and pg.url == u]
    for q, w in (('semaforo-peaton', 'pico-semaforo'), ('termostato-simple', 'pico-termostato')):
        pg.goto(U + f'?bloques=botones&programa={q}&lenguajes=pico'); t = pg.evaluate(f"BP.completo(BP_PROGRAMAS.find(p=>p.id==='{q}'),'pico',{{}},true)")
        with cx.expect_page() as np: pg.click('#bpBancoPico')
        n = np.value; n.on('pageerror', lambda e: err.append(str(e))); n.wait_for_load_state(); n.wait_for_function("document.getElementById('vStatus')?.textContent.includes('Programa recibido')"); r += [n.input_value('#vCodePico').strip() == t.strip(), n.input_value('#montageSelect') == w, n.locator('#vProblems button').count() == 0, n.input_value('#vKit') == 'pico']
        n.click('#bRun'); n.wait_for_function("document.getElementById('vSerial').textContent.includes('esperar 1')"); n.close()
    ok(all(r), f'placa: se elige Arduino Uno, Raspberry Pi Pico o las dos, con su código, su montaje y su enlace {r}')
    # las esperas duran sus segundos
    NOTA = """(async()=>{const o=[],t0=performance.now(),s=document.getElementById('bpScene'),v=()=>{const x=s.firstElementChild.getAttribute('aria-label');if(!o.length||o[o.length-1][1]!==x)o.push([Math.round(performance.now()-t0),x])};v();new MutationObserver(v).observe(s,{childList:true});document.getElementById('bpRun').click();await new Promise(r=>{const i=setInterval(()=>{if(document.getElementById('bpNext').disabled&&/Repetir/.test(document.getElementById('bpRun').textContent)){clearInterval(i);r()}},20)});return [o,Math.round(performance.now()-t0)]})()"""
    def mio(e, y, a): pg.goto('about:blank'); pg.goto(U + '?bloques=botones#mio=' + node(CAB + f"console.log(BPE.codifica('{e}',BPE.lee({json.dumps(y)},'{e}'),{json.dumps(a)}))").strip())
    mio('semaforo', [['e', 0], ['w', 3], ['e', 2], ['w', 1]], {'pulsa': 2}); o, t = pg.evaluate(NOTA); S = {x: a for a, x in reversed(o)}; seg = lambda n: next(a for a, x in o if f'segundo {n},' in x)
    r = [900 <= seg(1) - 0 - 800 <= 1300, 900 <= seg(2) - seg(1) <= 1200, any('segundo 2, botón pulsado' in x for a, x in o), any('segundo 1, botón sin pulsar' in x for a, x in o), 5500 <= t <= 6600, 'Fin del programa' in pg.inner_text('#bpSay')]
    pg.select_option('#bpVel', '300'); o, t2 = pg.evaluate(NOTA); r += [1300 <= t2 <= 2300]
    pg.select_option('#bpVel', '800'); pg.click('#bpRun'); pg.wait_for_function("document.getElementById('bpSay').textContent.includes('quedan 2 s')", timeout=6000); pg.click('#bpRun'); a = pg.inner_text('#bpSay'); pg.wait_for_timeout(1300); r += ['quedan 2 s' in a and pg.inner_text('#bpSay') == a and 'Ejecutar' in pg.inner_text('#bpRun')]
    pg.click('#bpRun'); pg.wait_for_function("document.getElementById('bpSay').textContent.includes('queda 1 s')", timeout=2500); pg.click('#bpNext'); r += ['roja' in pg.inner_text('#bpSay'), 'segundo 3' in pg.locator('#bpScene svg').get_attribute('aria-label')]
    pg.click('#bpNext'); r += ['segundo 4' in pg.locator('#bpScene svg').get_attribute('aria-label')]
    mio('termostato', [['h'], ['w', 3]], {'inicio': 17}); pg.select_option('#bpVel', '300'); o, t = pg.evaluate(NOTA); r += [[x for a, x in o if 'encendido' in x] == [f'Temperatura {17 + i} °C, calefactor encendido, segundo {i}' for i in range(4)]]
    ok(all(r), f'ejecutar: «esperar» dura sus segundos, con el segundero de uno en uno, y se puede pausar, seguir y saltar {r}')
    # editor, retos y enlaces
    N_ = lambda: pg.inner_text('#bpN')
    pg.goto(U + '?bloques=botones&programa=robot-cuadrado&lenguajes=bloques,python'); ok(pg.locator('.bp-l').count() == 2, 'enlace con lenguajes: solo se muestran los pedidos')
    pg.click('#bpEdita'); pg.wait_for_selector('.bp-edi .bp-ed'); r = ['#mio=' in pg.url and 'programa=' not in pg.url, pg.input_value('#bpProg') == 'propio', pg.is_disabled('#bpDes')]
    pg.locator('.bp-edi input').first.fill('2'); pg.locator('.bp-edi input').first.press('Enter'); r.append('range(2)' in pg.inner_text('[data-l=python]') and pg.evaluate("document.activeElement.dataset.k") == '0:r')
    pg.locator('.bp-raiz > .bp-mas').press('Enter'); r.append('Avanzar' in pg.evaluate("document.activeElement.textContent")); pg.keyboard.press('Escape'); r.append(pg.locator('.bp-pal').count() == 0 and 'Añadir bloque' in pg.evaluate("document.activeElement.textContent"))
    pg.keyboard.press('Enter'); pg.keyboard.press('Enter'); r.append(pg.inner_text('[data-l=python] .bp-cod').rstrip().endswith('avanzar()')); pg.keyboard.press('Enter'); r.append(pg.evaluate("document.activeElement.dataset.k") == '0.b.2:sube')
    t = pg.url; pg.reload(); r.append(pg.url == t and pg.locator('.bp-ed').count() == 5); ok(all(r), f'editor con teclado: cambiar, añadir, mover y recargar sin perder el foco ni el programa {r}')
    for _ in range(3): pg.click('#bpNext')
    ok(pg.evaluate("[...document.querySelectorAll('.bp-l')].map(a=>[...a.querySelectorAll('.on')].map(x=>x.dataset.id))") == [['0.0.0']] * 2, 'editor: el paso a paso marca el bloque que se edita y su línea')
    pg.click('#bpVacia'); a = pg.inner_text('#bpSay'); s = pg.is_disabled('#bpNext'); pg.click('#bpDes'); ok('vacío' in a and s and pg.locator('.bp-ed').count() == 5, 'editor: vaciar y deshacer')
    pg.click('#bpEnlace'); pg.wait_for_function("document.getElementById('bpCopia').textContent.includes('Enlace copiado')"); ok(pg.evaluate('navigator.clipboard.readText()') == pg.url, 'copiar enlace: el portapapeles recibe la dirección con el programa')
    pg.goto('about:blank'); pg.goto(U + '?bloques=botones#mio=' + node(CAB + "console.log(BPE.codifica('semaforo',BPE.lee([['m',['p',1],[['e',0]]]],'semaforo'),{pulsa:4}))").strip()); r = pg.evaluate("BP.ejecuta(BPE.programa('semaforo',BPE.lee([['m',['p',1],[['e',0]]]],'semaforo'))).corte"); pg.select_option('#bpVel', '300')
    pg.evaluate("(()=>{const b=document.getElementById('bpNext');for(let i=0;i<2000;i++)b.click()})()"); ok(r and 'no termina' in pg.inner_text('#bpSay'), 'editor: avisa si el programa no termina')
    r = []
    for q in RET:
        pg.goto('about:blank'); pg.goto(U + '?bloques=botones&reto=' + q[0]); pg.click('#bpComp'); r.append(pg.locator('.bp-res .no').count() > 0 and pg.locator('.bp-res .fin').count() == 0)
        h = node(CAB + "const r=RT.find(x=>x.id===process.argv[1]);console.log(BPE.codifica(r.e,BPE.lee(JSON.parse(process.argv[2]),r.e),{}))", q[0], json.dumps(SOL[q[0]])).strip()
        pg.goto('about:blank'); pg.goto(U + '?bloques=botones&reto=' + q[0] + '#mio=' + h); pg.click('#bpComp2'); r.append(pg.locator('.bp-res .no').count() == 0 and pg.locator('.bp-res .fin').count() == 1)
    ok(all(r), f'retos en la página: los {len(RET)} se abren con su enlace, avisan de lo que falta y se superan')
    ok(pg.evaluate('JSON.stringify(localStorage)') == base and not fuera, f'el editor no guarda datos ni sale a la red {fuera[:2]}')
    # escribir código
    TA, ER, VAL = '.cm-content', lambda: pg.locator('#bpErr').inner_text(), "document.querySelector('.bp-ta').cuadro.value"; lee = lambda: pg.evaluate(VAL)
    def abre(q): pg.click(q); pg.wait_for_selector(TA)
    def pon(t): pg.evaluate("t=>document.querySelector('.bp-ta').cuadro.escribe(t)", t); pg.wait_for_timeout(450)
    r = []
    for q in PRG:
        for L in ('python', 'arduino', 'pico', 'javascript'):
            pg.goto('about:blank'); pg.goto(U + f"?bloques=botones&programa={q['id']}&lenguajes={L}"); a = pg.evaluate(f"BP.ejecuta(BP_PROGRAMAS.find(p=>p.id==='{q['id']}')).salida.join()"); abre('.bp-escr'); r.append('se entiende' in ER() and pg.locator('.bp-l').count() == 2 and pg.evaluate(f"(()=>{{const r=BPL.lee({VAL},'{L}','{q['e']}');return BP.ejecuta(BPE.programa('{q['e']}',r.b,r.f)).salida.join()}})()") == a)
    ok(all(r) and len(r) == 24, 'escribir: los seis ejemplos se abren como texto en Python, Arduino, MicroPython y JavaScript y siguen haciendo lo mismo')
    pg.goto('about:blank'); pg.goto(U + '?bloques=botones&programa=robot-paredes&lenguajes=bloques,python,arduino'); abre('#bpEscribe'); pon('vueltas = 2\nfor lado in range(vueltas):\n    avanzar()\n    girar_izquierda()  # nota\nprint(vueltas)')
    r = ['vueltas' in pg.locator('.bp-edi .bp-raiz select').first.input_value(), 'girarIzquierda();' in pg.inner_text('[data-l=arduino]'), 'nota' in lee()]
    for _ in range(3): pg.click('#bpNext')
    r += [pg.locator('.cm-lineNumbers .aho').inner_text() == '3', pg.locator('[data-l=arduino] .on').inner_text().strip() == 'avanzar();']; bueno = pg.inner_text('[data-l=arduino]'); u = pg.url
    pg.locator(TA).press('Control+End'); pg.keyboard.type('\navansar()'); pg.wait_for_timeout(450); r += ['Línea 6' in ER() and '«avanzar»' in ER(), pg.locator('.cm-lineNumbers .mal').inner_text() == '6', pg.get_attribute(TA, 'aria-invalid') == 'true', pg.inner_text('[data-l=arduino]') == bueno, pg.url == u, pg.evaluate("document.activeElement.className").startswith('cm-content')]
    pg.click('#bpEnlace'); pg.wait_for_function("document.getElementById('bpCopia').textContent.includes('Corrige antes')"); pon(lee().replace('avansar', 'avanzar')); r += ['se entiende' in ER(), pg.url != u]
    pg.click('#bpDes'); r += ['nota' in lee() and 'avanzar()\n' in lee() and not lee().endswith('avanzar()'), pg.url == u]; pg.locator('.bp-raiz input').first.fill('4'); pg.locator('.bp-raiz input').first.press('Enter'); r += ['vueltas = 4' in lee(), 'int vueltas = 4;' in pg.inner_text('[data-l=arduino]')]
    pg.locator(TA).press('Control+End'); pg.keyboard.type('\nif casilla_libre():\navanzar()'); pg.wait_for_timeout(450); r += [lee().endswith('():\n    avanzar()'), 'se entiende' in ER()]
    u = pg.url; pg.reload(); r += [pg.url == u and pg.locator(TA).count() == 0 and pg.locator('.bp-ed').count() == 7]; abre('[data-l=arduino] .bp-escr'); r += ['void setup()' in lee()]; pg.click('[data-l=arduino] .bp-escr'); r += [pg.locator(TA).count() == 0]
    ok(all(r), f'escribir: el texto cambia los bloques y al revés, el error se señala sin perder lo anterior, y deshacer, enlace, sangría y paso a paso funcionan {r}')
    r = []
    for e, q in (('semaforo', 'semaforo-ciclo'), ('robot', 'robot-cuadrado'), ('termostato', 'termostato-simple')):
        for L in ('python', 'arduino', 'pico', 'javascript'):
            pg.goto('about:blank'); pg.goto(U + f'?bloques=botones&programa={q}&lenguajes={L}'); abre('.bp-escr'); n = pg.locator(f'[data-l={L}] .bp-fija button').count()
            for vacio in (0, 1):
                for i in range(n):
                    if vacio: pg.click('#bpVacia') if pg.is_enabled('#bpVacia') else None
                    a = pg.evaluate('BPE.total(BPL.lee(document.querySelector(".bp-ta").cuadro.value,"%s","%s").b||[])' % (L, e)); pg.locator(f'[data-l={L}] .bp-fija button').nth(i).click(); b = pg.evaluate('BPE.total(BPL.lee(document.querySelector(".bp-ta").cuadro.value,"%s","%s").b||[])' % (L, e)); r.append('se entiende' in ER() and b > a or [q, L, vacio, i, lee(), ER()])
                    if not vacio: pg.click('#bpDes')
    ok(len(r) > 150 and all(x is True for x in r), f'bloques predefinidos: {len(r)} toques escriben código correcto en los cuatro lenguajes {[x for x in r if x is not True][:1]}')
    pg.goto('about:blank'); pg.goto(U + '?bloques=botones&programa=robot-cuadrado&lenguajes=python'); pg.click('#bpEdita'); pg.click('#bpVacia'); Z = lambda t: pg.locator('.bp-edi .bp-fija button', has_text=t).first.click(); r = []
    Z('Repetir veces'); Z('Función nueva'); r.append('dentro' not in pg.inner_text('.bp-aqui')); pg.locator('.bp-fun .bp-mas').click(); pg.locator('.bp-fun .bp-pal button', has_text='Girar a la izquierda').click(); Z('Avanzar'); pg.locator('[aria-label="Nombre de la función"]').fill('esquina'); pg.locator('[aria-label="Nombre de la función"]').press('Enter')
    t = pg.inner_text('[data-l=python] .bp-cod'); r += [re.sub(r'\s+', ' ', t).strip() == 'def esquina(): girar_izquierda() avanzar() for i in range(2): esquina()', pg.evaluate("document.activeElement.value") == 'esquina']
    pg.locator('[aria-label="Nombre de la función"]').fill('print'); pg.locator('[aria-label="Nombre de la función"]').press('Enter'); pg.wait_for_timeout(100); r += ['ya significa' in pg.inner_text('#bpCopia'), 'def esquina' in pg.inner_text('[data-l=python] .bp-cod')]
    pg.click('#bpReset'); [pg.click('#bpNext') for _ in range(3)]; r += [pg.evaluate("[...document.querySelectorAll('.bp-l')].map(a=>[...a.querySelectorAll('.on')].map(x=>x.dataset.id))") == [['f0.0']] * 2]
    Z('Guardar un dato'); s = pg.locator('.bp-b.dat select').last; s.select_option(''); pg.locator('.bp-b.dat .bp-nom').fill('mi_dato'); pg.locator('.bp-b.dat .bp-nom').press('Enter'); r += ['mi_dato = 0' in pg.inner_text('[data-l=python] .bp-cod')]; pg.locator('[aria-label^="Borrar la función"]').click(); t = pg.inner_text('[data-l=python] .bp-cod'); r += ['esquina' not in t and 'range(2)' in t]
    ok(all(r), f'bloques: función propia con nombre, giro a la izquierda y variable con nombre libre {r}')
    # termostato: «mostrar» ofrece la medida del sensor; un nombre que no vale se explica al lado; y las variables escritas en el código salen en las listas
    pg.goto('about:blank'); pg.goto(U + '?bloques=botones&lenguajes=bloques,python#mio=' + node(CAB + "process.stdout.write(BPE.codifica('termostato',BPE.lee([['r',3,[['h'],['o','dato'],['w',1]]]],'termostato'),{inicio:17}))")); pg.wait_for_selector('.bp-edi'); r = []
    codPy = lambda: pg.inner_text('[data-l=python] .bp-cod'); lisD = lambda: pg.locator('.bp-b.dat select').last; nomD = pg.locator('.bp-b.dat .bp-nom')
    r += [lisD().locator('option').first.inner_text() == 'temperatura (sensor)', 'print(dato)' in codPy()]; lisD().select_option(label='temperatura (sensor)'); r += ['print(temperatura())' in codPy() and 'dato' not in codPy(), lisD().input_value() == '=temperatura']
    sal = json.loads(node(CAB + "const d=BPE.descodifica(process.argv[1]);console.log(JSON.stringify(BP.ejecuta(BPE.programa(d.e,d.b,d.f),d.A).salida.filter(x=>/^\\d/.test(x))))", pg.evaluate("location.hash.slice(5)"))); r.append(sal == ['17', '18', '19'])
    lisD().select_option('dato'); lisD().select_option(''); nomD.fill('temperatura'); nomD.press('Enter'); r += ['print(temperatura())' in codPy()]
    lisD().select_option('dato'); lisD().select_option(''); nomD.fill('print'); nomD.press('Enter'); r += ['ya significa' in pg.inner_text('.bp-malo'), nomD.get_attribute('aria-invalid') == 'true', pg.locator('.bp-malo').count() == 1]; nomD.fill('medida'); nomD.press('Enter'); r += ['print(medida)' in codPy(), pg.locator('.bp-malo').count() == 0]
    pg.locator('.bp-edi .bp-fija button', has_text='Leer la temperatura').click(); s = pg.locator('.bp-b.dat select').last; r.append('sensor' not in s.inner_text()); s.select_option(''); nomD.fill('Temperatura'); nomD.press('Enter'); r += ['Leer la temperatura' in pg.inner_text('.bp-malo')]
    ok(all(r), f'termostato: «mostrar» enseña la temperatura sin guardarla, y un nombre que no vale se explica a su lado {r}')
    pg.goto('about:blank'); pg.goto(U + '?bloques=botones&programa=termostato-simple&lenguajes=bloques,python'); abre('#bpEscribe'); pon('nueva = 7\nfor vuelta in range(2):\n    print(nueva)\n'); pg.wait_for_timeout(400); a = pg.locator('.bp-b.dat select').last.locator('option').all_inner_texts()
    ok('nueva' in a and 'vuelta' in a and a[0] == 'temperatura (sensor)', f'una variable escrita en el código aparece en las listas de los bloques, y el contador dentro de su repetición {a}')
    # Scratch: dibujo, paso señalado, texto, y sin dibujo
    pg.goto('about:blank'); pg.goto(U + '?bloques=botones&programa=robot-paredes&lenguajes=bloques,scratch'); pg.wait_for_selector('.bp-sc svg'); r = []
    ids = "s=>[...document.querySelectorAll(s)].map(x=>x.dataset.id)"
    for q in PRG:
        pg.select_option('#bpProg', q['id']); a = [pg.evaluate(ids, s) for s in ('[data-l=bloques] [data-id]', '.bp-sc [data-id]', '[data-l=scratch] li[data-id]')]; r.append(a[0] == a[2] and sorted(a[0]) == sorted(a[1]) and len(a[0]) > 3 and pg.locator('.bp-sc .sb3-obsolete').count() == 0)
        for _ in range(5):
            pg.click('#bpNext'); r.append(pg.evaluate("()=>{const f=s=>[...document.querySelectorAll(s)].map(x=>x.dataset.id),a=f('[data-l=bloques] .on'),g=document.querySelector('.bp-sc g.on'),x=document.querySelector('.bp-fle');return a.length===1&&a.join()===f('.bp-sc .on').join()&&a.join()===f('[data-l=scratch] li.on').join()&&!x.hidden&&Math.abs(x.getBoundingClientRect().top-g.getBoundingClientRect().top)<2}"))
    ok(all(r), f'Scratch: cada instrucción tiene su bloque dibujado y escrito, y el paso se señala en los dos {r.count(False)}')
    ok(pg.evaluate("()=>{const t=[...document.querySelectorAll('.bp-sc svg text')].map(x=>x.textContent).join(' ');return t.includes('al hacer clic en')&&t.includes('preparar el escenario')&&document.querySelector('.bp-sc svg').getAttribute('aria-label').includes('Termostato con margen')}"), 'Scratch: el dibujo está en español y lleva su descripción')
    for i in (0, 3, 5):
        q = PRG[i]; pg.select_option('#bpProg', q['id'])
        with pg.expect_download() as z: pg.click('#bpSb3')
        J = sb3_mini.abre(open(z.value.path(), 'rb').read()); r = [z.value.suggested_filename == q['id'] + '.sb3', sb3_mini.ejecuta(J) == [x for x in json.loads(node(CAB + "console.log(JSON.stringify(BP.ejecuta(P.find(p=>p.id===process.argv[1])).salida))", q['id']))], 'descargado' in pg.inner_text('#bpCopia')]
        ok(all(r), f'Scratch: se descarga {q["id"]}.sb3 y hace lo mismo que el banco {r}')
    pg.goto('about:blank'); pg.goto(U + '?bloques=botones&lenguajes=scratch#mio=' + node(CAB + "process.stdout.write(BPE.codifica('robot',BPE.lee([['n','ida'],['o','casillas']],'robot',['ida']),{},BPE.leeFun([['ida',[['d','casillas',7],['a']]]],'robot')))")); pg.wait_for_selector('.bp-sc svg')
    with pg.expect_download() as z: pg.click('#bpSb3')
    y = sb3_mini.ejecuta(sb3_mini.abre(open(z.value.path(), 'rb').read())); ok(z.value.suggested_filename == 'programa-robot.sb3' and y == ['avanzar 1 0', '7'], f'Scratch: se descarga un programa propio, con su función {y}')
    cx2 = br.new_context(service_workers='block'); cx2.route('**/vendor/scratchblocks.js', lambda x: x.abort()); q = cx2.new_page(); q.goto(U + '?bloques=botones&lenguajes=scratch'); q.wait_for_timeout(400)
    ok('no se ha podido descargar' in q.inner_text('.bp-sc') and q.locator('[data-l=scratch] li[data-id]').first.is_visible(), 'Scratch: sin el dibujo, quedan los bloques en texto'); cx2.close()
    pg.goto('about:blank'); pg.goto(U + '?bloques=botones&reto=cuadrado&lenguajes=python'); abre('[data-l=python] .bp-escr'); pon('def lado():\n    avanzar()\n    avanzar()\n    girar_derecha()\nfor i in range(4):\n    lado()'); pg.click('#bpComp'); ok(pg.locator('.bp-res .fin').count() == 1, 'reto resuelto escribiendo en Python, con una función')
    # escribir a mano en el cuadro: varias líneas pegadas, deshacer con el teclado, colores y tabulador
    pg.goto('about:blank'); pg.goto(U + '?bloques=botones&programa=robot-cuadrado&lenguajes=python'); abre('.bp-escr'); a = lee(); pg.keyboard.press('Control+a'); pg.keyboard.type('x = 2\nwhile x < 5:\nx = x + 1\n'); pg.keyboard.press('Backspace'); pg.keyboard.type('print(x)'); pg.wait_for_timeout(450)
    r = [lee() == 'x = 2\nwhile x < 5:\n    x = x + 1\nprint(x)', 'se entiende' in ER(), pg.locator('.cm-line .tk.k').all_inner_texts() == ['while', 'print'], pg.evaluate("EDITOR.carga().then(x=>x)") is True]
    for _ in range(12): pg.keyboard.press('Control+z')
    pg.wait_for_timeout(450); r += [lee() == a]; pg.keyboard.press('Tab'); r += [not pg.evaluate("document.activeElement.className").startswith('cm-')]
    ok(all(r), f'cuadro de CodeMirror: sangría, colores, deshacer con el teclado, y el tabulador sale del cuadro {r}')
    cx2 = br.new_context(viewport={'width': 1200, 'height': 900}, service_workers='block'); cx2.route('**/vendor/codemirror.js', lambda x: x.abort()); q = cx2.new_page(); q.goto(U + '?bloques=botones&programa=robot-paredes&lenguajes=bloques,python,arduino'); q.click('#bpEscribe'); q.wait_for_timeout(300); T = '#bpCods textarea'
    r = [q.locator('.cm-content').count() == 0, 'avanzar()' in q.input_value(T)]; q.locator(T).press('Control+End'); q.keyboard.type('\nif casilla_libre():\navansar()'); q.wait_for_timeout(450); r += ['«avanzar»' in q.inner_text('#bpErr'), q.locator('.bp-num .mal').count() == 1, q.get_attribute(T, 'aria-invalid') == 'true']
    q.fill(T, 'for i in range(2):\n    avanzar()'); q.wait_for_timeout(450); q.locator('.bp-tx button', has_text='Girar a la izquierda').click(); r += [q.input_value(T).endswith('    girar_izquierda()'), 'girarIzquierda();' in q.inner_text('[data-l=arduino]')]; q.click('#bpNext'); r += [q.locator('.bp-num .aho').inner_text() == '1']; cx2.close()
    ok(all(r), f'sin CodeMirror (sin conexión la primera vez), el cuadro de texto hace lo mismo {r}')
    ok(pg.evaluate('JSON.stringify(localStorage)') == base and not fuera, f'escribir no guarda datos ni sale a la red {fuera[:2]}')
    # enlaces desde los laboratorios
    LAB = {x: re.findall(r'href="https://jccmtecnologia\.github\.io/Tecnologia/herramientas/programacion/([^"]*)" target="_blank" rel="noopener noreferrer"', open(os.path.join(D, 'dist', x, 'index.html'), encoding='utf-8').read()) for x in ('desd/programacion-creativa', 'tecd/programacion-robotica', 'pror/programacion', 'dsdo/programacion', 'tei1/programacion', 'tei1/automaticos', 'dasp/ia')}
    IDP, IDR, LEN = {q['id'] for q in PRG}, {q[0] for q in RET}, set(pg.evaluate('BP.LENG.map(x=>x[0])')); r = []
    for x, y in LAB.items():
        for h in y:
            q = dict(z.split('=') for z in h[1:].split('&')) if h else {}; r.append(set(q) <= {'programa', 'reto', 'lenguajes'} and q.get('programa', PRG[0]['id']) in IDP and q.get('reto', RET[0][0]) in IDR and set(q.get('lenguajes', 'python').split(',')) <= LEN)
    ok(all(r) and all('' in y and len(y) >= 2 for y in LAB.values()), f'laboratorios: {len(r)} enlaces desde {len(LAB)} laboratorios, todos a programas, retos y lenguajes que existen')
    pg.goto(U + '?bloques=botones&educapp_context=f2'); pg.click('#volver'); ok(pg.url == B + '?educapp_context=f2', 'el enlace de vuelta conserva el contexto docente')
    axe = os.path.join(D, 'node_modules', 'axe-core', 'axe.min.js')
    if os.path.exists(axe):
        r = []
        for st in ('glass', 'classic', 'paper', 'doodle', 'sketch', 'rough'):
            pg.goto(U + '?bloques=botones&programa=termostato-margen'); pg.evaluate("s=>localStorage.setItem('plat.style',s)", st); pg.reload(); pg.wait_for_timeout(400)
            for _ in range(5): pg.click('#bpNext')
            for x in pg.locator('.bp-l summary').all(): x.click()
            abre('#bpEscribe'); pon('x = 1\nesperar(y)'); pg.locator('.bp-raiz > .bp-mas').click()
            pg.add_script_tag(path=axe); r += [f'{st}:{v}' for v in pg.evaluate("axe.run(document.getElementById('contenido')).then(r=>r.violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>v.id+':'+v.nodes[0].target+' '+(v.nodes[0].any[0]||{}).message))")]
            pg.goto('about:blank'); pg.goto(U + '?bloques=botones&programa=termostato-margen&lenguajes=scratch'); pg.wait_for_selector('.bp-sc svg'); pg.click('#bpNext'); pg.click('[data-l=scratch] summary')
            pg.add_script_tag(path=axe); r += [f'{st}/scratch:{v}' for v in pg.evaluate("axe.run(document.getElementById('codigo')).then(r=>r.violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>v.id+':'+v.nodes[0].target))")]
        ok(not r, f'accesibilidad: axe-core sin fallos graves en los seis estilos {r[:4]}')
    else: print('OMITIDA accesibilidad: axe-core no está instalado')
    m = br.new_page(viewport={'width': 360, 'height': 740}); m.on('pageerror', lambda e: err.append(str(e))); r = []
    for q in PRG:
        m.goto(U + '?bloques=botones&programa=' + q['id']); m.wait_for_timeout(200); r.append(m.evaluate('document.documentElement.scrollWidth') <= 360 and m.locator('.bp-l').count() == 2 and all(x['height'] >= 44 for x in (e.bounding_box() for e in m.locator('.bp-btn .btn').all())))
    m.goto('about:blank'); m.goto(U + '?bloques=botones&programa=termostato-margen&lenguajes=scratch'); m.wait_for_selector('.bp-sc svg'); r.append(m.evaluate('document.documentElement.scrollWidth') <= 360)
    m.goto('about:blank'); m.goto(U + '?bloques=botones&reto=vuelta'); m.locator('.bp-raiz > .bp-mas').click(); m.locator('.bp-pal .bp-pz', has_text='Repetir mientras').click(); r.append(m.evaluate('document.documentElement.scrollWidth') <= 360 and all(min(x['height'], x['width']) >= 44 for x in (e.bounding_box() for e in m.locator('.bp-mini, .bp-mas, .bp-ed select').all())))
    m.goto(U + '?bloques=botones&programa=robot-paredes'); m.wait_for_timeout(200); m.locator('#bpCods').scroll_into_view_if_needed(); a = m.locator('.bp-l').count(); m.click('#bpNext2'); b = m.locator('.bp-barra').bounding_box(); r.append(m.inner_text('#bpN').startswith('Paso 1 ') and m.inner_text('#bpMini').startswith('1/') and b['y'] >= 0 and b['y'] + b['height'] <= 740 and not m.locator('#bpVal').evaluate('e=>e.open'))
    ok(all(r), f'móvil de 360 px: sin desplazamiento horizontal, dos lenguajes a la vista, botones de 44 px y barra de paso junto al código {r}')
    ok(not err, f'sin errores de JavaScript {err[:3]}'); br.close()
srv.shutdown()
print('FALLOS:\n - ' + '\n - '.join(fallos) if fallos else 'Todo correcto: banco de programación virtual'); sys.exit(1 if fallos else 0)
