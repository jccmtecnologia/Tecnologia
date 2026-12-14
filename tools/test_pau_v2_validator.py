#!/usr/bin/env python3
"""Pruebas del validador de configuraciones PAU v2 con fixture sintético, sin activar 2026-27."""
import copy, json, os, subprocess, sys, tempfile
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0,ROOT)
from tools.validar_pau import reglas_v2

with open(os.path.join(ROOT,'tools/fixtures/conv_v2_valid.json'),encoding='utf-8') as f:
    base=json.load(f)

def lab(name):
    return {'groups':[{'k':'g','p':[{'id':str(i),'t':name+str(i)} for i in range(1,21)]},
                      {'k':'g2','p':[{'id':str(i+20),'t':name+str(i+20)} for i in range(1,21)]}]}
data={'labs':{'a':lab('A'),'b':lab('B'),'c':lab('C')}}
def check(cfg):
    err=[];avi=[]
    reglas_v2(cfg,data,err,avi,'fixture v2')
    return err,avi

err,avi=check(base)
assert not err,err

mutations=[]
def add(fn): mutations.append(fn)
add(lambda x:x.pop('title'))
add(lambda x:x.update(minutes=0))
add(lambda x:x.update(instructions=''))
add(lambda x:x.update(criteria=[]))
add(lambda x:x.update(units=[]))
add(lambda x:x['codigo'].update(formato='v1'))
add(lambda x:x['codigo'].update(etiqueta='2!'))
add(lambda x:x['codigo'].update(simbolosPorIndice=3))
add(lambda x:x['correccion'].update(motor='v1'))
add(lambda x:x.pop('reglas'))
add(lambda x:x['reglas'].update(ejercicios=5))
add(lambda x:x['reglas'].update(optativos=3))
add(lambda x:x['reglas'].update(competencialesMin=3))
add(lambda x:x['reglas'].update(pts=0))
add(lambda x:x['reglas'].update(opcionesMismoBloque=False))
add(lambda x:x.update(bloques={}))
add(lambda x:x['bloques'].update({'9':{'peso':1,'pool':{'a':['g1']}}}))
add(lambda x:x['bloques']['1'].update(peso=0))
add(lambda x:x['bloques']['1'].update(pool={}))
add(lambda x:x['bloques']['1'].update(pool={'missing':['g1']}))
add(lambda x:x['bloques']['1'].update(pool={'a':['no-existe']}))
add(lambda x:x['bloques']['1'].update(pool={'a':['g','g2']}))
add(lambda x:x['bloques']['1'].update(excluir=['a:999']))
add(lambda x:x['competenciales'].update({'z:999':{'ce':['CE1'],'contexto':'x','apartadoCritico':'c'}}))
add(lambda x:x['competenciales'].update({'c:1':{}}))
add(lambda x:x.update(escenarios=[]))
add(lambda x:x['escenarios'][0].update(autorizado='sí'))
add(lambda x:x['escenarios'][0].update(id=''))
add(lambda x:x['escenarios'][0].update(plantilla=x['escenarios'][0]['plantilla'][:3]))
add(lambda x:x['escenarios'][0]['plantilla'][0].update(tipo='doble'))
add(lambda x:(x['escenarios'][0]['plantilla'][2].update(competencial=False),x['escenarios'][0]['plantilla'][3].update(competencial=False)))
add(lambda x:x['escenarios'][0].update(bloques=['1','2','3']))
add(lambda x:x['escenarios'][0].update(bloques=['1','2','8','1']))
add(lambda x:x['escenarios'][0].update(bloques=['1','2','1','1']))
add(lambda x:x['codigo'].update(etiqueta='2'))
add(lambda x:x.update(criteria=[{'texto':'Criterio sin referencia'}]))
for i,mutate in enumerate(mutations,1):
    bad=copy.deepcopy(base);mutate(bad)
    errors,_=check(bad)
    assert errors,(f'configuración defectuosa {i} no detectada',bad)

# ---------------------------------------------------------------- C1: autorización y valores competenciales
# Un escenario autorizado genera exámenes: todos sus valores competenciales tienen que estar resueltos.
pending=copy.deepcopy(base)
pending['escenarios'][0]['plantilla'][2]['competencial']=None
pending['escenarios'][0]['plantilla'][3]['competencial']=True
pending['competenciales']['a:1']={'ce':['CE1'],'contexto':'caso real','apartadoCritico':'c'}
err,_=check(pending)
assert any('escenario autorizado con valores competenciales pendientes (null) en los ejercicios 3' in e for e in err),err
uno_pendiente=copy.deepcopy(base); uno_pendiente['escenarios'][0]['plantilla'][3]['competencial']=None
err,_=check(uno_pendiente)
assert any('pendientes (null) en los ejercicios 4' in e for e in err),err
# No autorizado: puede conservar valores pendientes (configuración válida), pero no genera examen (lo prueba la paridad)
pending_no=copy.deepcopy(pending); pending_no['escenarios'][0]['autorizado']=False
err,_=check(pending_no)
assert not err,err
unauthorized=copy.deepcopy(base)
unauthorized['escenarios'][0]['autorizado']=False
err,_=check(unauthorized)
assert not err,err
# Autorizado y completamente resuelto (la fixture): aceptado
err,_=check(base)
assert not err,err
validas=['fixture','no autorizado con pendientes','no autorizado resuelto']

# Dos símbolos permiten pools de 40; el mismo pool no cabe con un símbolo.
wide=copy.deepcopy(base)
wide['codigo']['simbolosPorIndice']=2
wide['bloques']['1']['pool']['a']=['g','g2']
err,_=check(wide)
assert not err,err
validas.append('dos símbolos por índice')

# ---------------------------------------------------------------- C3: exactamente cuatro ejercicios
def con_ejercicios(n):
    c=copy.deepcopy(base)
    T=c['escenarios'][0]['plantilla']; B=c['escenarios'][0]['bloques']
    if n<4: T[:]=T[:n]; B[:]=B[:n]
    for _ in range(n-4): T.append({'tipo':'unico','competencial':False}); B.append('2')
    c['reglas']['ejercicios']=n
    return c
for n in (3,5):
    err,_=check(con_ejercicios(n))
    assert any(f'reglas.ejercicios: el esquema v2 exige exactamente 4 ejercicios (hay {n})' in e for e in err),(n,err)
err,_=check(con_ejercicios(4))
assert not err,err
for no in (1,3):
    c=copy.deepcopy(base); c['reglas']['optativos']=no
    err,_=check(c)
    assert any('reglas.optativos: el esquema v2 exige 2 optativos y 2 únicos' in e for e in err),(no,err)
validas.append('cuatro ejercicios')

# ---------------------------------------------------------------- puntos: el motor exige que sumen 10
pts=copy.deepcopy(base); pts['reglas']['pts']=3
err,_=check(pts)
assert any('suman 12; tienen que sumar 10' in e for e in err),err
pts_ok=copy.deepcopy(base)
for x,v in zip(pts_ok['escenarios'][0]['plantilla'],(3,3,2,2)): x['pts']=v
err,_=check(pts_ok)
assert not err,err
validas.append('puntos por ejercicio 3+3+2+2')

# ---------------------------------------------------------------- C2: asignación de problemas distintos
def con_bloques(bloques,asig=('1','2','3','4'),autorizado=True):
    c=copy.deepcopy(base)
    c['bloques'].update(copy.deepcopy(bloques))
    c['escenarios'][0]['bloques']=list(asig); c['escenarios'][0]['autorizado']=autorizado
    return c
posibles={
    'disjuntos':con_bloques({'4':{'peso':1,'pool':{'b':['g2']}}},('1','2','3','4')),
    'solapados':con_bloques({'1':{'peso':1,'pool':{'a':['1','2','3']}},'4':{'peso':1,'pool':{'a':['3','4']}}}),
    'trampa del voraz':con_bloques({'1':{'peso':1,'pool':{'a':['1','2','3']}},'4':{'peso':1,'pool':{'a':['1']}}}),
}
for nombre,c in posibles.items():
    err,_=check(c)
    assert not err,(nombre,err)
    validas.append('C2 '+nombre)
imposibles={
    'Hall: 3 huecos para 2 problemas':(con_bloques({'1':{'peso':1,'pool':{'a':['1','2']}},'4':{'peso':1,'pool':{'a':['1','2']}}}),'1a, 1b, 4'),
    'optativo con un solo problema':(con_bloques({'1':{'peso':1,'pool':{'a':['1']}},'4':{'peso':1,'pool':{'b':['g2']}}}),'1a, 1b'),
    'exclusiones':(con_bloques({'1':{'peso':1,'pool':{'a':['1','2','3']},'excluir':['a:2','a:3']},'4':{'peso':1,'pool':{'b':['g2']}}}),'1a, 1b'),
    'exclusiones cruzadas':(con_bloques({'1':{'peso':1,'pool':{'a':['1','2','3']},'excluir':['a:3']},'4':{'peso':1,'pool':{'a':['1','2']}}}),'1a, 1b, 4'),
}
# dos únicos competenciales del mismo bloque con un solo problema marcado
comp2=copy.deepcopy(base); comp2['escenarios'][0]['bloques']=['1','2','3','3']; comp2['escenarios'][0]['plantilla'][3]['competencial']=True
imposibles['dos competenciales con un solo problema marcado']=(comp2,'3, 4')
for nombre,(c,huecos) in imposibles.items():
    err,_=check(c)
    assert any(f'no existe ninguna asignación de problemas distintos para los 6 huecos (los huecos {huecos} ' in e for e in err),(nombre,err)
# sin autorizar, una configuración imposible solo da un aviso (no puede generar todavía)
c_no=copy.deepcopy(imposibles['Hall: 3 huecos para 2 problemas'][0]); c_no['escenarios'][0]['autorizado']=False
err,avi=check(c_no)
assert not err and any('no existe ninguna asignación' in a and 'antes de autorizarlo' in a for a in avi),(err,avi)
validas.append('C2 imposible sin autorizar (aviso)')

# ---------------------------------------------------------------- paridad con PAU_CONV.makeExamV2
# El build no puede aceptar lo que el motor rechaza: para cada configuración, si el validador no da errores, todo
# escenario autorizado genera examen y 200 sorteos sin repetir problemas, y todo escenario no autorizado no genera;
# si el motor rechaza un escenario autorizado, el validador tiene que dar error.
casos=[('fixture',base),('no autorizado con pendientes',pending_no),('no autorizado resuelto',unauthorized),
       ('autorizado con pendientes',pending),('autorizado con un pendiente',uno_pendiente),('dos símbolos',wide),
       ('3 ejercicios',con_ejercicios(3)),('5 ejercicios',con_ejercicios(5)),('4 ejercicios',con_ejercicios(4)),
       ('pts 3',pts),('pts 3+3+2+2',pts_ok)]
casos+=[('C2 '+k,v) for k,v in posibles.items()]+[('C2 '+k,v[0]) for k,v in imposibles.items()]
for i,mutate in enumerate(mutations,1):
    bad=copy.deepcopy(base)
    try: mutate(bad)
    except Exception: continue
    casos.append((f'defectuosa {i}',bad))
datos_motor={'labs':{k:dict(v,id=k) for k,v in data['labs'].items()}}
with tempfile.NamedTemporaryFile('w',suffix='.json',delete=False,encoding='utf-8') as tf:
    json.dump({'data':datos_motor,'casos':[{'nombre':n,'conv':dict(c,esquema=2,id='2099-00')} for n,c in casos]},tf,ensure_ascii=False)
r=subprocess.run(['node','tools/pau_v2_paridad.mjs',tf.name],cwd=ROOT,capture_output=True,text=True)
os.unlink(tf.name)
assert r.returncode==0,r.stderr[-800:]
motor={x['nombre']:x for x in json.loads(r.stdout)}
incoherentes=[]
for n,c in casos:
    err,_=check(c)
    for j,e in enumerate(motor[n]['escenarios']):
        if e['autorizado'] and not err and not (e['ok'] and e['sorteos']==200 and e['repetidos']==0):
            incoherentes.append((n,j,'validador acepta y el motor no genera o repite',e['error'],e['repetidos']))
        if e['autorizado'] and not e['ok'] and not err:
            incoherentes.append((n,j,'el motor rechaza y el validador no',e['error']))
        if not e['autorizado'] and (e['ok'] or 'no está autorizado' not in (e['error'] or '')):
            incoherentes.append((n,j,'un escenario no autorizado genera examen',e['error']))
assert not incoherentes,incoherentes
aceptadas=sum(1 for n,c in casos if not check(c)[0])
sorteos=sum(e['sorteos'] for x in motor.values() for e in x['escenarios'])

print(f'✔ validar_pau v2: {len(validas)} configuraciones válidas y {len(mutations)} defectuosas rechazadas; '
      f'C1 pendientes en escenarios autorizados rechazados; C3 3 y 5 ejercicios rechazados; '
      f'C2 {len(posibles)} asignaciones posibles y {len(imposibles)} imposibles; '
      f'paridad con makeExamV2 en {len(casos)} configuraciones ({aceptadas} aceptadas, {sorteos} sorteos sin repetir)')

# ---------------------------------------------------------------- PR-08: sorteo ponderado, aviso y nombre de bloque
pond=copy.deepcopy(base)
pond['bloques']['4']={'peso':5,'nombre':'Bloque cuatro','pool':{'a':['g2']}}
pond['bloques']['1']['nombre']='Materiales'
pond['escenarios'][0].update(sorteo='ponderado',aviso='Modelo provisional')
err,_=check(pond); assert not err,err
casos_pr08=[
    ('sorteo desconocido', lambda x:x['escenarios'][0].update(sorteo='uniforme'), 'solo admite «ponderado»'),
    ('ponderado con 3 bloques', lambda x:x['bloques'].pop('4'), 'necesita al menos 4 bloques'),
    ('ponderado sin competenciales', lambda x:x.update(competenciales={}), 'ningún bloque tiene problemas marcados'),
    ('aviso vacío', lambda x:x['escenarios'][0].update(aviso=' '), '.aviso: tiene que ser un texto'),
    ('nombre de bloque vacío', lambda x:x['bloques']['1'].update(nombre=''), '.nombre: tiene que ser un texto'),
]
for n,mut,txt in casos_pr08:
    bad=copy.deepcopy(pond); mut(bad); err,_=check(bad)
    assert any(txt in e for e in err),(n,err)
print(f'✔ validar_pau v2 (PR-08): sorteo ponderado con aviso y nombres de bloque válido; {len(casos_pr08)} defectos rechazados')

# ---------------------------------------------------------------- PR-12: valores de correccion.prefijos y equivalentes
for n,mut,txt in [('prefijos desconocido', lambda x:x['correccion'].update(prefijos='siempre'), 'correccion.prefijos'),
                  ('equivalentes desconocido', lambda x:x['correccion'].update(equivalentes='error'), 'correccion.equivalentes')]:
    bad=copy.deepcopy(base); mut(bad); err,_=check(bad)
    assert any(txt in e for e in err),(n,err)
ok12=copy.deepcopy(base); ok12['correccion'].update(prefijos='error-de-unidad',equivalentes='aviso'); err,_=check(ok12); assert not err,err
print('✔ validar_pau v2 (PR-12): prefijos «pendiente»/«error-de-unidad» y equivalentes «pendiente»/«aviso»; otros valores rechazados')
