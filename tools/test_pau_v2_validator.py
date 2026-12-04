#!/usr/bin/env python3
"""Pruebas del validador de configuraciones PAU v2 con fixture sintético, sin activar 2026-27."""
import copy, json, os, sys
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

# Los valores competenciales pendientes son válidos si quedan explícitos para resolver por el profesor.
pending=copy.deepcopy(base)
pending['escenarios'][0]['plantilla'][2]['competencial']=None
pending['escenarios'][0]['plantilla'][3]['competencial']=True
pending['competenciales']['a:1']={'ce':['CE1'],'contexto':'caso real','apartadoCritico':'c'}
err,_=check(pending)
assert not err,err

# Un escenario no autorizado es válido en configuración, pero no se puede generar desde makeExamV2.
unauthorized=copy.deepcopy(base)
unauthorized['escenarios'][0]['autorizado']=False
err,_=check(unauthorized)
assert not err,err

# Dos símbolos permiten pools de 40; el mismo pool no cabe con un símbolo.
wide=copy.deepcopy(base)
wide['codigo']['simbolosPorIndice']=2
wide['bloques']['1']['pool']['a']=['g1','g2']
err,_=check(wide)
assert not err,err

print(f'✔ validar_pau v2: 4 configuraciones válidas y {len(mutations)} defectuosas rechazadas')
