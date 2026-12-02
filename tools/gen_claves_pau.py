"""Claves de respuesta del simulacro PAU en pantalla: genera src/tei2/pau_claves.json.

Cada apartado de los 174 problemas de los bancos lleva uno o varios campos:
  N      valor numérico con desplegable de unidades (o sin unidad); la fórmula sirve para la clave y para los resultados
         encadenados (se recalcula con los resultados anteriores del alumno)
  SET    varios valores sin orden (p. ej. dos polos reales)
  SEL    desplegable con la respuesta completa (o sí/no)
  CHK    casillas de afirmaciones verdaderas y falsas
  NAME   un desplegable por elemento (nombrar componentes, emparejar)
  EXPR   expresión (función de transferencia), comparada numéricamente en varios puntos
  EQ     ecuación característica (igual salvo un factor constante)
  RANGE  intervalo de K (un extremo vacío = sin límite)
Comprobaciones: la fórmula se evalúa aquí y cada resultado numérico tiene que aparecer en la solución publicada del banco
(tools/pau_data.js), y cada apartado del banco tiene su clave. Las fórmulas usan una sintaxis válida en Python y en JS."""
import json, math, os, re, subprocess, sys
from math import sqrt, pi, log, exp, cos, sin, acos, floor, radians, degrees, tan, atan

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'src', 'tei2', 'pau_claves.json')

# ---------------- unidades: [etiqueta, factor a la unidad de referencia(, desplazamiento)] ----------------
UNITS = {
 'adim': [['sin unidad', 1], ['%', 0.01]],
 'energia': [['J', 1], ['kJ', 1e3], ['MJ', 1e6], ['Wh', 3600], ['kWh', 3.6e6], ['cal', 4.184], ['kcal', 4184]],
 'potencia': [['W', 1], ['kW', 1e3], ['MW', 1e6], ['CV', 735.5]],
 'temp': [['K', 1, 0], ['°C', 1, 273.15]],
 'presion': [['Pa', 1], ['kPa', 1e3], ['bar', 1e5], ['MPa', 1e6], ['atm', 101325], ['N/m²', 1], ['N/cm²', 1e4]],
 'fuerza': [['N', 1], ['kN', 1e3], ['daN', 10], ['kp', 9.81]],
 'long': [['nm', 1e-9], ['µm', 1e-6], ['mm', 1e-3], ['cm', 1e-2], ['m', 1]],
 'vol': [['cm³', 1e-6], ['mm³', 1e-9], ['mL', 1e-6], ['L', 1e-3], ['dm³', 1e-3], ['m³', 1]],
 'caudal': [['L/min', 1e-3 / 60], ['L/s', 1e-3], ['m³/s', 1], ['m³/h', 1 / 3600], ['cm³/min', 1e-6 / 60], ['cm³/s', 1e-6]],
 'vel': [['m/s', 1], ['cm/s', 0.01], ['mm/s', 0.001], ['km/h', 1 / 3.6]],
 'tiempo': [['s', 1], ['min', 60], ['h', 3600], ['ms', 1e-3]],
 'par': [['N·m', 1], ['kN·m', 1e3]],
 'velang': [['rad/s', 1], ['rpm', 2 * pi / 60]],
 'masa': [['g', 1e-3], ['kg', 1], ['t', 1e3]],
 'caudalm': [['kg/h', 1], ['kg/s', 3600], ['g/h', 1e-3]],
 'dens': [['g/cm³', 1], ['kg/m³', 1e-3], ['kg/dm³', 1], ['kg/L', 1]],
 'consesp': [['g/kWh', 1], ['kg/kWh', 1e3]],
 'tension': [['MPa', 1], ['N/mm²', 1], ['GPa', 1e3], ['Pa', 1e-6], ['kp/mm²', 9.81]],
 'dureza': [['kp/mm²', 1], ['N/mm²', 1 / 9.81], ['MPa', 1 / 9.81], ['sin unidad (HB, HV)', 1]],
 'resil': [['J/cm²', 1], ['J/mm²', 100], ['kJ/m²', 0.1], ['J/m²', 1e-4]],
 'angulo': [['°', 1], ['rad', 180 / pi]],
 'dinero': [['€', 1], ['céntimos', 0.01]],
 'cons100': [['L/100 km', 1], ['L/km', 100]],
 'volt': [['V', 1], ['kV', 1e3], ['mV', 1e-3]],
 'corriente': [['A', 1], ['mA', 1e-3], ['kA', 1e3]],
 'imped': [['Ω', 1], ['kΩ', 1e3], ['mΩ', 1e-3]],
 'potact': [['W', 1], ['kW', 1e3], ['MW', 1e6]],
 'reactiva': [['var', 1], ['kvar', 1e3]],
 'aparente': [['VA', 1], ['kVA', 1e3]],
 'frec': [['Hz', 1], ['kHz', 1e3]],
 'capac': [['µF', 1e-6], ['nF', 1e-9], ['mF', 1e-3], ['F', 1]],
 'induc': [['mH', 1e-3], ['H', 1]],
 'area': [['mm²', 1], ['cm²', 100], ['m²', 1e6]],
 'inercia': [['cm⁴', 1], ['mm⁴', 1e-4], ['m⁴', 1e8]],
 'datos': [['B', 1], ['kB', 1e3], ['MB', 1e6], ['GB', 1e9], ['TB', 1e12], ['KiB', 1024], ['MiB', 1048576], ['GiB', 1073741824]],
}
# unidades de otra magnitud que se ofrecen como distractores (cuentan como error de unidades)
WRONG = {'adim': ['J', 'W', 'mm'], 'energia': ['W', 'kW', 'N'], 'potencia': ['J', 'kJ', 'kWh'], 'temp': ['J', 'Pa'],
 'presion': ['N', 'J'], 'fuerza': ['Pa', 'kg', 'N·m'], 'long': ['m²', 'cm²'], 'vol': ['cm²', 'L/min'], 'caudal': ['L', 'm³'],
 'vel': ['m', 'm/s²'], 'tiempo': ['Hz', 'm'], 'par': ['N', 'J'], 'velang': ['Hz', 'm/s'], 'masa': ['N', 'kp'],
 'caudalm': ['kg', 'L/h'], 'dens': ['kg', 'g'], 'consesp': ['g', 'kWh'], 'tension': ['N', 'N·m'], 'dureza': ['kp', 'N', 'mm²'],
 'resil': ['J', 'N/mm²'], 'angulo': ['rad/s'], 'dinero': ['kWh'], 'cons100': ['L', 'km'],
 'volt': ['A', 'W', 'Ω'], 'corriente': ['V', 'Ω', 'W'], 'imped': ['A', 'V', 'H'], 'potact': ['VA', 'var', 'kWh'], 'reactiva': ['W', 'VA'],
 'aparente': ['W', 'var'], 'frec': ['rad/s', 's'], 'capac': ['H', 'Ω'], 'induc': ['F', 'Ω'],
 'area': ['mm', 'mm³'], 'inercia': ['cm³', 'mm²'], 'datos': ['Mb/s', 'Hz']}
DEFAULT_MAG = {}
for m_, us in UNITS.items():
    for u in us: DEFAULT_MAG.setdefault(u[0], m_)
DEFAULT_MAG.update({'MPa': 'tension', 'GPa': 'tension', 'kp/mm²': 'dureza', 'Pa': 'presion', '%': 'adim'})

# ---------------- tipos de campo ----------------
def N(n, l, u, f, mag=None, tol=None, ab=False, raw=None):
    """u = '' → número sin unidad (sin desplegable). tol: tolerancia absoluta en la unidad u (por defecto, 1 % relativo).
    ab: se compara el valor absoluto (parte imaginaria ±). raw: texto con el que se muestra la respuesta correcta
    (códigos binarios: 0101 1001 y no 1.011.001)."""
    if u and (mag or DEFAULT_MAG.get(u)) is None: raise ValueError('unidad desconocida ' + u)
    d = {'t': 'num', 'n': n, 'l': l, 'u': u, 'f': f}
    if u: d['m'] = mag or DEFAULT_MAG[u]
    if tol is not None: d['tol'] = tol
    if ab: d['ab'] = 1
    if raw is not None: d['raw'] = raw
    return d
def I(n, l, v, raw=None):
    """número entero exacto sin unidad (recuentos, valores decimales, códigos binarios escritos como cifras)"""
    if raw is not None: assert int(raw.replace(' ', '')) == v, (raw, v)
    return N(n, l, '', str(v), tol=0.4, raw=raw)
def SET(l, vals, tol=0.02): return {'t': 'set', 'l': l, 'a': vals, 'tol': tol}
def SEL(l, o, a=0): return {'t': 'sel', 'l': l, 'o': o, 'a': a}
def CHK(l, it): return {'t': 'chk', 'l': l, 'o': [[t, bool(v)] for t, v in it]}
def NAME(l, it, cat): return {'t': 'name', 'l': l, 'it': it, 'o': cat}
def EXPR(n, l, a, v, at=None): return {'t': 'expr', 'n': n, 'l': l, 'a': a, 'v': v}
def EQ(l, a, v): return {'t': 'eq', 'l': l, 'a': a, 'v': v}
def RANGE(l, lo, hi, v='K'): return {'t': 'range', 'l': l, 'lo': lo, 'hi': hi, 'v': v}
def EV(n, l, expr_name, at):
    """valor numérico de una expresión anterior (S/E con valores dados); encadenado: se evalúa la expresión del alumno"""
    return {'t': 'num', 'n': n, 'l': l, 'u': '', 'ev': expr_name, 'at': at}

KEYS = {}
def K(lab, id_, datos=None, **parts):
    KEYS.setdefault(lab, {})[id_] = {'d': datos or {}, 'p': parts}

YES_NO = ['Sí', 'No']
# =================================================================== MÁQUINAS TÉRMICAS
L = 'maquinas-termicas'
K(L, '1.1', dict(Qc=50, Qf=32, f=5),
  a=[N('W', 'Trabajo por ciclo', 'kJ', 'Qc-Qf'), N('eta', 'Rendimiento', 'sin unidad', 'W/Qc')],
  b=[N('P', 'Potencia útil', 'kW', 'W*f')],
  c=[N('Q10', 'Calor cedido en 10 minutos', 'MJ', 'Qf*f*600/1000')])
K(L, '1.2', dict(Pu=40, eta=0.25, PCI=42),
  a=[N('Pc', 'Potencia aportada por el combustible', 'kW', 'Pu/eta')],
  b=[N('Qf', 'Calor cedido en una hora', 'MJ', '(Pc-Pu)*3600/1000')],
  c=[N('m', 'Combustible consumido por hora', 'kg/h', 'Pc*3600/1000/PCI'), N('b', 'Consumo específico', 'g/kWh', 'm*1000/Pu')])
K(L, '1.3', dict(Tc=300, Tf=30, Qc=600, W=350),
  a=[N('etaC', 'Rendimiento máximo (Carnot)', 'sin unidad', '1-(Tf+273)/(Tc+273)')],
  b=[N('etai', 'Rendimiento que declara el inventor', 'sin unidad', 'W/Qc')],
  c=[SEL('¿Es posible?', ['No: su rendimiento supera el de Carnot y violaría el segundo principio', 'Sí: su rendimiento es menor que el de Carnot',
                         'Sí: basta con que el trabajo sea menor que el calor absorbido', 'No: un motor nunca puede ceder calor al foco frío']),
     N('Wmax', 'Trabajo máximo por ciclo', 'kJ', 'etaC*Qc')])
K(L, '2.1', dict(n=2, R=8.314, p=2e5, V1=0.010, V2=0.025),
  a=[N('T1', 'Temperatura inicial', 'K', 'p*V1/(n*R)'), N('T2', 'Temperatura final', 'K', 'p*V2/(n*R)')],
  b=[N('W', 'Trabajo realizado por el gas', 'J', 'p*(V2-V1)')],
  c=[N('dU', 'Variación de energía interna', 'J', 'n*1.5*R*(T2-T1)'), N('Q', 'Calor absorbido', 'J', 'dU+W')])
K(L, '2.2', dict(p1=3e5, p2=1e5, Va=2e-3, Vb=6e-3, Qa=2400),
  a=[SEL('Sentido del ciclo (el dibujo no se corrige aquí)', ['Horario', 'Antihorario']), N('W12', 'Trabajo en la isóbara 1→2', 'J', 'p1*(Vb-Va)'),
     N('W34', 'Trabajo en la isóbara 3→4', 'J', 'p2*(Va-Vb)')],
  b=[N('Wn', 'Trabajo neto', 'J', 'W12+W34')],
  c=[N('eta', 'Rendimiento', 'sin unidad', 'Wn/Qa'), N('Qc', 'Calor cedido', 'J', 'Qa-Wn'), SEL('Funciona como', ['Motor', 'Máquina frigorífica'])])
K(L, '2.3', dict(n=0.5, R=8.314, T=400, V1=0.005, V2=0.010, g=1.4),
  a=[N('p1', 'Presión inicial', 'bar', 'n*R*T/V1/1e5')],
  b=[N('Wi', 'Trabajo en la isoterma', 'J', 'n*R*T*log(V2/V1)'), N('Qi', 'Calor en la isoterma', 'J', 'Wi')],
  c=[N('T2', 'Temperatura final', 'K', 'T*(V1/V2)**(g-1)'), N('Wa', 'Trabajo en la adiabática', 'J', 'n*2.5*R*(T-T2)')])
K(L, '3.1', dict(Tc=400, Tf=40, Qc=900),
  a=[N('eta', 'Rendimiento', 'sin unidad', '1-(Tf+273)/(Tc+273)')],
  b=[N('W', 'Trabajo por ciclo', 'kJ', 'eta*Qc')],
  c=[N('Qf', 'Calor cedido al foco frío', 'kJ', 'Qc-W')])
K(L, '3.2', dict(Tc=480, Tf=35, fr=0.55, Pu=12),
  a=[N('etaC', 'Rendimiento de Carnot', 'sin unidad', '1-(Tf+273)/(Tc+273)')],
  b=[N('eta', 'Rendimiento real', 'sin unidad', 'fr*etaC')],
  c=[N('Pc', 'Potencia térmica absorbida', 'MW', 'Pu/eta'), N('Pf', 'Potencia térmica cedida', 'MW', 'Pc-Pu')])
K(L, '3.3', dict(eta=0.4, Qf=1200, tf=27),
  a=[N('Tf', 'Temperatura del foco frío', 'K', 'tf+273')],
  b=[N('Tc', 'Temperatura del foco caliente', 'K', 'Tf/(1-eta)'), N('tc', 'Temperatura del foco caliente en °C', '°C', 'Tc-273')],
  c=[N('Qc', 'Calor absorbido', 'J', 'Qf/(1-eta)'), N('W', 'Trabajo producido', 'J', 'Qc-Qf')])
K(L, '4.1', dict(COP=3.2, P=400, tf=-20, tc=25, h=2),
  a=[N('Qf', 'Energía extraída del interior', 'MJ', 'COP*P*h*3600/1e6')],
  b=[N('Qc', 'Energía cedida al ambiente', 'MJ', 'Qf+P*h*3600/1e6')],
  c=[N('COPC', 'COP máximo teórico', 'sin unidad', '(tf+273)/(tc-tf)'), N('Pmin', 'Potencia eléctrica mínima', 'W', 'COP*P/COPC')])
K(L, '4.2', dict(COP=4, Qc=8, h=8, pr=0.18),
  a=[N('W', 'Potencia eléctrica consumida', 'kW', 'Qc/COP')],
  b=[N('Qf', 'Potencia térmica tomada del exterior', 'kW', 'Qc-W')],
  c=[N('cb', 'Coste diario de la bomba', '€', 'W*h*pr'), N('cr', 'Coste diario de la resistencia', '€', 'Qc*h*pr')])
K(L, '4.3', dict(tf=5, tc=25, W=1.2, fr=0.3),
  a=[N('COP', 'COP de la bomba ideal', 'sin unidad', '(tc+273)/(tc-tf)')],
  b=[N('Qc', 'Potencia calorífica entregada', 'kW', 'COP*W'), N('Qf', 'Potencia tomada del exterior', 'kW', 'Qc-W')],
  c=[N('Qr', 'Potencia calorífica de la bomba real', 'kW', 'fr*COP*W')])
K(L, '5.1', dict(D=8.8, L=8.2, r=11, n=6000),
  a=[N('Vd', 'Cilindrada', 'cm³', 'pi*D**2*L/4')],
  b=[N('Vc', 'Volumen de la cámara de combustión', 'cm³', 'Vd/(r-1)')],
  c=[N('f', 'Carreras de expansión por segundo', '', 'n/120'), N('Vm', 'Volumen de mezcla desplazado por minuto', 'L/min', 'Vd*n/2/1000')])
K(L, '5.2', dict(D=7.6, L=8.2, r=10.5, P=85000, n=5500, z=4),
  a=[N('Vd', 'Cilindrada unitaria', 'cm³', 'pi*D**2*L/4'), N('Vt', 'Cilindrada total', 'cm³', 'z*Vd')],
  b=[N('Vc', 'Volumen de la cámara de cada cilindro', 'cm³', 'Vd/(r-1)')],
  c=[N('w', 'Velocidad angular', 'rad/s', '2*pi*n/60'), N('M', 'Par motor', 'N·m', 'P/w')])
K(L, '5.3', dict(M1=280, n1=1800, P2=70000, n2=3800),
  a=[N('P1', 'Potencia con el par máximo', 'kW', 'M1*2*pi*n1/60/1000')],
  b=[N('M2', 'Par con la potencia máxima', 'N·m', 'P2/(2*pi*n2/60)')],
  c=[N('cv', 'Potencia máxima', 'CV', 'P2/735.5'), N('Ek', 'Energía útil en 15 minutos', 'kWh', 'P2/1000*0.25'), N('Em', 'Energía útil en 15 minutos, en MJ', 'MJ', 'Ek*3.6')])
K(L, '6.1', dict(Vh=28, rho=0.75, PCI=44, Pu=90),
  a=[N('m', 'Caudal másico de combustible', 'kg/h', 'Vh*rho')],
  b=[N('Pc', 'Potencia suministrada por el combustible', 'kW', 'm*PCI*1000/3600')],
  c=[N('eta', 'Rendimiento', 'sin unidad', 'Pu/Pc'), N('b', 'Consumo específico', 'g/kWh', 'm*1000/Pu')])
K(L, '6.2', dict(Pi=80, r1=0.12, r2=0.06, n=3000),
  a=[N('Pp', 'Potencia total perdida', 'kW', '(r1+r2)*Pi')],
  b=[N('Pe', 'Potencia efectiva', 'kW', 'Pi-Pp'), N('etam', 'Rendimiento mecánico', 'sin unidad', 'Pe/Pi')],
  c=[N('M', 'Par motor efectivo', 'N·m', 'Pe*1000/(2*pi*n/60)')])
K(L, '6.3', dict(P=18, t=2, eta=0.3, PCI=42, rho=0.84, km=180),
  a=[N('Ek', 'Energía útil', 'kWh', 'P*t'), N('Em', 'Energía útil en MJ', 'MJ', 'Ek*3.6')],
  b=[N('Es', 'Energía suministrada por el combustible', 'MJ', 'Em/eta'), N('m', 'Masa de combustible', 'kg', 'Es/PCI')],
  c=[N('V', 'Volumen de gasóleo', 'L', 'm/rho'), N('c', 'Consumo', 'L/100 km', 'V/km*100')])

# =================================================================== NEUMÁTICA E HIDRÁULICA
L = 'neumatica'
K(L, '1.1', dict(m=1200, g=9.81, D2=25, D1=2.5, x1=6, h=15),
  a=[N('p', 'Presión del aceite', 'bar', 'm*g/(pi*(D2/100)**2/4)/1e5')],
  b=[N('F1', 'Fuerza sobre el émbolo de la bomba', 'N', 'm*g*(D1/D2)**2')],
  c=[N('n', 'Número de emboladas', '', 'h/(x1*(D1/D2)**2)', tol=0.5)])
K(L, '1.2', dict(V=300, p=8, Qc=200, Qu=120, p2=6),
  a=[N('Vcn', 'Aire libre en el depósito lleno', 'L', 'V*(p+1)')],
  b=[N('t', 'Tiempo de llenado', 'min', '(Vcn-V)/Qc')],
  c=[N('t2', 'Tiempo hasta 6 bar', 'min', 'V*(p-p2)/Qu')])
K(L, '1.3', dict(V=10, p=200, c=1.5, pmin=10, p6=6),
  a=[N('Vcn', 'Aire libre en la botella', 'L', 'V*(p+1)')],
  b=[N('n', 'Ciclos completos', '', 'floor((Vcn-V*(pmin+1))/c)', tol=0.5)],
  c=[N('V6', 'Volumen a 6 bar', 'L', 'Vcn/(p6+1)')])
K(L, '2.1', dict(Qc=400, V=500, pon=6, poff=8, Qu=150),
  a=[N('dV', 'Aire útil entre parada y arranque', 'L', 'V*(poff-pon)')],
  b=[N('ton', 'Tiempo en marcha', 'min', 'dV/(Qc-Qu)'), N('toff', 'Tiempo parado', 'min', 'dV/Qu')],
  c=[N('pt', 'Porcentaje del tiempo en marcha', '%', '100*ton/(ton+toff)'), N('arr', 'Arranques por hora', '', '60/(ton+toff)', tol=0.06)])
K(L, '2.2', dict(Qc=500, Qu=250, nmax=10, dp=2),
  a=[N('T', 'Duración mínima del ciclo', 'min', '60/nmax')],
  b=[N('Vmin', 'Volumen mínimo del depósito', 'L', 'T*Qu*(Qc-Qu)/Qc/dp')],
  c=[SEL('Depósito comercial elegido', ['100 L', '150 L', '200 L', '270 L', '300 L', '500 L', '750 L', '1000 L'], 5),
     N('arr', 'Arranques por hora', '', '60/(500*dp*Qc/(Qu*(Qc-Qu)))')])
K(L, '2.3', dict(D1=4, L1=10, n1=20, D2=6.3, d2=2, L2=25, n2=8, p=6, fug=0.2, Qcomp=300, Pm=2.2, h=8),
  a=[N('Qcil', 'Consumo de los cilindros', 'L/min', '(2*pi*D1**2/4*L1*(p+1)*n1+(pi*D2**2/4+pi*(D2**2-d2**2)/4)*L2*(p+1)*n2)/1000')],
  b=[N('Qu', 'Consumo total con fugas', 'L/min', 'Qcil*(1+fug)'), N('pt', 'Tiempo de trabajo del compresor', '%', '100*Qu/Qcomp')],
  c=[N('E', 'Energía diaria del compresor', 'kWh', 'Pm*h*Qu/Qcomp'), N('Ef', 'Energía perdida por las fugas', 'kWh', 'Pm*h*(Qu-Qcil)/Qcomp')])
K(L, '3.1', dict(L=20, p=6, V=1.1, n=15, r1=0.06, r2=0.10),
  a=[N('Q', 'Consumo a 15 ciclos/min', 'L/min', 'V*n')],
  b=[N('D', 'Diámetro del cilindro', 'mm', 'sqrt(4*(V*1000/(L*(p+1)))/pi)*10')],
  c=[N('Fef', 'Fuerza efectiva de avance', 'N', 'p*1e5*pi*(D/1000)**2/4*(1-r1-r2)')])
K(L, '3.2', dict(D=8, dv=2.5, L=40, p=7, r=0.08, n=6),
  a=[N('Fa', 'Fuerza efectiva de avance', 'N', 'p*1e5*pi*D**2/4*1e-4*(1-r)')],
  b=[N('Fr', 'Fuerza efectiva de retroceso', 'N', 'p*1e5*pi*(D**2-dv**2)/4*1e-4*(1-r)')],
  c=[N('Q', 'Consumo de aire', 'L/min', '(pi*D**2/4+pi*(D**2-dv**2)/4)*L*(p+1)*n/1000')])
K(L, '3.3', dict(F=2500, p=6, r=0.10, dv=25),
  a=[N('Dmin', 'Diámetro mínimo del émbolo', 'mm', 'sqrt(4*F/(p*1e5*(1-r))/pi)*1000')],
  b=[SEL('Diámetro normalizado', ['63 mm', '76,8 mm', '80 mm', '100 mm'], 2), N('Fa', 'Fuerza efectiva de avance', 'N', 'p*1e5*pi*0.08**2/4*(1-r)')],
  c=[N('Fr', 'Fuerza efectiva de retroceso', 'N', 'p*1e5*pi*(0.08**2-(dv/1000)**2)/4*(1-r)'), SEL('¿Llega a 2500 N?', ['No', 'Sí'])])
CN = ['Cilindro de simple efecto con retorno por muelle', 'Cilindro de doble efecto', 'Válvula 3/2 NC, pulsador y retorno por muelle',
      'Válvula 3/2 NA, pulsador y retorno por muelle', 'Válvula 3/2 NC, rodillo (final de carrera) y retorno por muelle',
      'Válvula 3/2 NC, palanca y retorno por muelle', 'Válvula 5/2 biestable, pilotada en los dos lados', 'Válvula 5/2, palanca y retorno por muelle',
      'Válvula 5/2 monoestable, pilotaje neumático y retorno por muelle', 'Válvula 5/3 de centro cerrado, palanca y centrada por muelles',
      'Válvula selectora (función O)', 'Válvula de simultaneidad (función Y)', 'Válvula estranguladora unidireccional']
c1, c2, p32, rod, pal, b52, p52, v53, sel_, sim = CN[0], CN[1], CN[2], CN[4], CN[5], CN[6], CN[7], CN[9], CN[10], CN[11]
NM = 'Nombra cada elemento con su accionamiento'
EXP = 'Marca las afirmaciones correctas'
K(L, '4.1', a=[NAME(NM, [['1.0', c2], ['1.1', b52], ['1.2', p32], ['1.3', p32]], CN)],
  b=[CHK(EXP, [('En reposo la cámara delantera tiene presión y el cilindro está dentro', 1), ('Al pulsar 1.2 se pilota la entrada 14 de 1.1 y el cilindro avanza', 1),
               ('Al soltar 1.2 el cilindro retrocede solo', 0), ('La válvula 1.1 es biestable: conserva su posición sin señal', 1),
               ('Al pulsar 1.3 se pilota la entrada 12 y el cilindro retrocede', 1), ('Los pulsadores alimentan directamente las cámaras del cilindro', 0),
               ('Si se pulsan 1.2 y 1.3 a la vez, el cilindro retrocede', 0)])])
K(L, '4.2', a=[NAME(NM, [['1.0', c1], ['1.2', p32], ['1.4', p32], ['1.6', sel_]], CN)],
  b=[CHK(EXP, [('Pulsando 1.2 o 1.4 el cilindro avanza', 1), ('Hay que pulsar 1.2 y 1.4 a la vez para que avance', 0),
               ('Al soltar, el muelle hace retroceder el cilindro', 1), ('La selectora 1.6 evita que el aire de una válvula escape por la vía 3 de la otra', 1),
               ('La válvula 1.6 es de simultaneidad (función Y)', 0), ('En reposo el cilindro está fuera', 0)])])
K(L, '4.3', a=[NAME(NM, [['1.0', c2], ['1.1', p52]], CN)],
  b=[CHK(EXP, [('En reposo la cámara delantera recibe aire y el cilindro está dentro', 1), ('Al accionar la palanca el cilindro avanza', 1),
               ('Al soltar la palanca el cilindro se queda fuera', 0), ('Es un mando directo: la válvula gobierna el cilindro', 1),
               ('Para que se quede fuera hay que usar una válvula biestable (palanca con enclavamiento o accionada en los dos lados)', 1),
               ('Para que se quede fuera basta con añadir una estranguladora', 0)])])
K(L, '5.1', a=[NAME(NM, [['1.0', c2], ['1.1', b52], ['1.2', p32], ['a1', rod]], CN)],
  b=[CHK(EXP, [('Al pulsar 1.2 el cilindro avanza (A+)', 1), ('Al llegar al final, a1 pilota la entrada 12 y el cilindro retrocede solo', 1),
               ('El cilindro retrocede al soltar 1.2', 0), ('Si se mantiene pulsado 1.2, el cilindro se queda fuera hasta que se suelta', 1),
               ('Si se mantiene pulsado 1.2, el cilindro hace ciclos continuos', 0), ('a1 es un final de carrera accionado por rodillo', 1)])])
K(L, '5.2', a=[NAME(NM, [['1.0', c2], ['1.1', b52], ['1.2', pal], ['1.8', sim], ['a0', rod], ['a1', rod]], CN)],
  b=[CHK(EXP, [('Con la marcha puesta, el cilindro hace ciclos A+ A− continuos', 1), ('La válvula 1.8 solo deja empezar un ciclo con la marcha puesta y el cilindro dentro (a0)', 1),
               ('La válvula 1.8 es una selectora (función O)', 0), ('Al quitar la marcha, el cilindro se para donde esté', 0),
               ('Al quitar la marcha, el cilindro termina el ciclo y se para dentro', 1), ('a1 pilota la entrada 12 y hace retroceder el cilindro', 1)])])
K(L, '5.3', a=[NAME(NM, [['1.0', c2], ['1.1', v53]], CN)],
  b=[CHK(EXP, [('Sin accionar, los muelles centran la válvula y el cilindro queda quieto', 1), ('Si se suelta la palanca a mitad de carrera, el cilindro se para donde está', 1),
               ('Accionando hacia el lado 12 el cilindro avanza', 0), ('Con carga variable la parada es precisa porque el aire no se comprime', 0),
               ('Con carga variable la parada no es precisa porque el aire es compresible', 1), ('Para posicionar con precisión se usa la hidráulica', 1)])])
K(L, '6.1', dict(D=0.1, pt=120, F1=60000),
  a=[N('p', 'Presión del manómetro', 'bar', 'F1/(pi*D**2/4)/1e5')],
  b=[N('Fmax', 'Fuerza máxima', 'kN', 'pt*1e5*pi*D**2/4/1000')],
  c=[SEL('¿Qué ocurre con 100 kN?', ['La presión sube hasta 120 bar, la limitadora abre y devuelve el caudal al tanque: el cilindro se para y el circuito queda protegido',
                                     'La bomba sube la presión hasta vencer los 100 kN', 'La limitadora se cierra y el cilindro avanza más despacio',
                                     'El cilindro aplasta la pieza porque la presión la da la bomba'])])
K(L, '6.2', dict(D=0.08, dv=0.045, L=0.6, Q=18),
  a=[N('va', 'Velocidad de avance', 'cm/s', 'Q/60000/(pi*D**2/4)*100'), N('vr', 'Velocidad de retroceso', 'cm/s', 'Q/60000/(pi*(D**2-dv**2)/4)*100')],
  b=[N('t', 'Duración del ciclo completo', 's', 'L*100/va+L*100/vr')],
  c=[N('Q2', 'Caudal para avanzar a 10 cm/s', 'L/min', '0.1*pi*D**2/4*60000')])
K(L, '6.3', dict(Q=25, p=90, eta=0.8, pl=140),
  a=[N('P', 'Potencia hidráulica al avanzar', 'W', 'p*1e5*Q/60000')],
  b=[N('Pm', 'Potencia del motor eléctrico', 'W', 'P/eta')],
  c=[N('Pc', 'Potencia perdida en calor', 'W', 'pl*1e5*Q/60000'),
     SEL('¿Cómo se evita?', ['Con una distribuidora de centro en tándem o abierto, parando la bomba o con una bomba de caudal variable',
                             'Tarando la limitadora a más presión', 'Con una distribuidora de centro cerrado más grande', 'Aumentando el caudal de la bomba'])])
K(L, '7.1', dict(L=30, p=7, V=2.4, n=10, r=0.15),
  a=[N('Q', 'Consumo a 10 ciclos/min', 'L/min', 'V*n')],
  b=[N('D', 'Diámetro del cilindro', 'mm', 'sqrt(4*(V*1000/(L*(p+1)))/pi)*10')],
  c=[N('Fef', 'Fuerza efectiva de avance', 'N', 'p*1e5*pi*(D/1000)**2/4*(1-r)')])
K(L, '7.2', dict(m=3000, g=9.81, D=0.1, Q=30, eta=0.85),
  a=[N('p', 'Presión necesaria', 'bar', 'm*g/(pi*D**2/4)/1e5')],
  b=[N('v', 'Velocidad de subida', 'cm/s', 'Q/60000/(pi*D**2/4)*100')],
  c=[N('P', 'Potencia hidráulica', 'W', 'p*1e5*Q/60000'), N('Pm', 'Potencia del motor', 'W', 'P/eta')])
K(L, '7.3', dict(D=5, dd=2, L=20, n=10, p=6, D2=3.2, L2=5, n2=30, mar=0.25),
  a=[N('Q1', 'Consumo de un cilindro de doble efecto', 'L/min', '(pi*D**2/4+pi*(D**2-dd**2)/4)*L*(p+1)*n/1000')],
  b=[N('Qt', 'Consumo total de la máquina', 'L/min', '3*Q1+2*pi*D2**2/4*L2*(p+1)*n2/1000')],
  c=[N('Qc', 'Caudal mínimo del compresor', 'L/min', '(1+mar)*Qt')])

# =================================================================== SISTEMAS AUTOMÁTICOS
L = 'automaticos'
K(L, '1.1', a=[NAME('Componente real de cada elemento (el dibujo no se corrige aquí)',
                    [['Comparador y regulador', 'El termostato todo-nada'], ['Actuador', 'El relé y la resistencia'], ['Proceso', 'El horno'],
                     ['Sensor', 'El termopar'], ['Perturbación', 'Abrir la puerta o el ambiente']],
                    ['El termostato todo-nada', 'El relé y la resistencia', 'El horno', 'El termopar', 'Abrir la puerta o el ambiente', 'La temperatura de 200 °C'])],
  b=[N('ton', 'Se enciende a', '°C', '200-4'), N('toff', 'Se apaga a', '°C', '200+4')],
  c=[CHK(EXP, [('Al abrir la puerta la temperatura baja y el termopar lo detecta', 1), ('El termostato mantiene la resistencia encendida más tiempo hasta recuperar la referencia', 1),
               ('En lazo abierto con temporizador la temperatura se queda baja: la perturbación no se corrige', 1),
               ('En lazo abierto el temporizador alarga el encendido al abrir la puerta', 0), ('El lazo cerrado no puede corregir perturbaciones', 0)])])
K(L, '1.2', a=[SEL('Versión A (programador)', ['Lazo abierto', 'Lazo cerrado'], 0), SEL('Versión B (sensor de humedad)', ['Lazo abierto', 'Lazo cerrado'], 1)],
  b=[NAME('Elementos de la versión B', [['Referencia', 'La humedad deseada'], ['Comparador y regulador', 'El controlador de riego'], ['Actuador', 'La electroválvula'],
                                        ['Proceso', 'El suelo del jardín'], ['Sensor', 'La sonda de humedad'], ['Perturbación', 'La lluvia, el calor o el viento']],
          ['La humedad deseada', 'El controlador de riego', 'La electroválvula', 'El suelo del jardín', 'La sonda de humedad', 'La lluvia, el calor o el viento', 'El programador horario'])],
  c=[SEL('Una ventaja de B', ['No riega si ha llovido y riega más si hace calor: ahorra agua', 'Es más barata', 'No necesita mantenimiento', 'Riega siempre a la misma hora']),
     SEL('Un inconveniente de B', ['Es más cara y hay que mantener el sensor', 'Gasta más agua', 'No se adapta al tiempo', 'Riega aunque haya llovido'])])
K(L, '1.3', dict(Tref=180, Ta=20),
  a=[N('e', 'Error permanente (°C)', '', '(Tref-Ta)/(1+4)'), N('T', 'Temperatura final', '°C', 'Tref-e')],
  b=[N('Kp', 'Kp necesaria', '', '(Tref-Ta)/5-1')],
  c=[SEL('Acción que anula el error', ['Integral (regulador PI): acumula el error y sigue actuando hasta anularlo', 'Derivativa: anticipa los cambios del error',
                                       'Subir mucho Kp hasta que el error sea cero', 'Ninguna: con realimentación el error siempre es cero'])])
SE = 'Función de transferencia S/E'
K(L, '2.1', a=[EXPR('S', SE, 'G1*G2/(1+G1*G2*H1)', ['G1', 'G2', 'H1'])], b=[EV('v', 'Valor de S/E', 'S', {'G1': 10, 'G2': 2, 'H1': 0.2})])
K(L, '2.2', a=[EXPR('S', SE, 'G1*G2/(1+G2*H2+G1*G2*H1)', ['G1', 'G2', 'H1', 'H2'])], b=[EV('v', 'Valor de S/E', 'S', {'G1': 2, 'G2': 4, 'H2': 0.5, 'H1': 0.25})])
K(L, '2.3', a=[EXPR('S', SE, '(G1+G2)*G3/(1+(G1+G2)*G3*H1)', ['G1', 'G2', 'G3', 'H1'])], b=[EV('v', 'Valor de S/E', 'S', {'G1': 3, 'G2': 1, 'G3': 5, 'H1': 0.1})])
K(L, '3.1', a=[EXPR('M', 'Función de transferencia en lazo cerrado M(s)', 'K*(4-s)/((s+1)*(s+3)+K*(4-s))', ['s', 'K']),
               EQ('Ecuación característica', 's^2+(4-K)*s+3+4*K', ['s', 'K'])],
  b=[RANGE('Valores de K estables', -0.75, 4)])
POLE_IM = 'Parte imaginaria de los polos complejos (±)'
K(L, '3.2', a=[N('p1', 'Polo real', '', '-3'), N('re', 'Parte real de los polos complejos', '', '-1'), N('im', POLE_IM, '', '3', ab=True)],
  b=[SEL('Estabilidad y respuesta al escalón', ['Estable: todos los polos tienen parte real negativa; la salida oscila amortiguándose hasta su valor final',
                                                 'Estable y sin oscilaciones, porque hay un polo real', 'Inestable: los polos complejos hacen crecer la salida',
                                                 'Críticamente estable: oscila sin amortiguarse'])])
K(L, '3.3', a=[EXPR('M', 'Función de transferencia en lazo cerrado M(s)', 'K/(s^2+5*s+K)', ['s', 'K'])],
  b=[RANGE('Valores de K estables', 0, None)],
  c=[SET('Polos para K = 6', [-2, -3]), N('re', 'K = 10: parte real de los polos', '', '-2.5'), N('im', 'K = 10: parte imaginaria (±)', '', 'sqrt(10-6.25)', ab=True),
     SEL('¿En qué caso oscila la respuesta?', ['Con K = 10', 'Con K = 6', 'En los dos', 'En ninguno'])])
K(L, '4.1', dict(Kp=4, G0=2, es=0.05),
  a=[N('e', 'Error en régimen permanente', '', '1/(1+Kp*G0)', tol=0.002), N('y', 'Valor final de la salida', '', '1-e', tol=0.002)],
  b=[N('Kp2', 'Kp necesaria', '', '(1/es-1)/G0')],
  c=[SEL('¿Por qué no basta la acción proporcional?', ['Si el error fuera cero, la acción P sería cero y la salida no se mantendría: hace falta acción integral',
                                                       'Porque Kp nunca puede ser mayor que 1', 'Porque la acción proporcional hace inestable el sistema',
                                                       'Sí basta: con una Kp muy grande el error se anula'])])
K(L, '4.2', a=[EXPR('M', 'Función de transferencia en lazo cerrado M(s)', '5/(s^2+2*s+5)', ['s'])],
  b=[N('re', 'Parte real de los polos', '', '-1'), N('im', 'Parte imaginaria (±)', '', '2', ab=True),
     SEL('Estabilidad', ['Estable, con oscilación amortiguada', 'Estable, sin oscilación', 'Inestable', 'Críticamente estable'])],
  c=[N('e', 'Error permanente ante un escalón', '', '0', tol=0.005),
     SEL('Justificación', ['G(s) tiene un polo en s = 0 (integrador): M(0) = 1 y la salida llega a la referencia', 'Porque Kp = 5 es grande',
                           'Porque el sistema es de segundo orden', 'Porque los polos son complejos'])])
K(L, '4.3', a=[N('tau', 'Constante de tiempo en lazo abierto', 's', '10'), N('k', 'Ganancia estática en lazo abierto', '', '5')],
  b=[EXPR('M', 'Función de transferencia en lazo cerrado M(s)', '5/(10*s+6)', ['s']), N('tau2', 'Constante de tiempo en lazo cerrado', 's', '10/6'),
     N('k2', 'Ganancia estática en lazo cerrado', '', '5/6', tol=0.005)],
  c=[CHK(EXP, [('El lazo cerrado es unas 6 veces más rápido', 1), ('El lazo cerrado corrige las perturbaciones', 1),
               ('Queda un error permanente de casi el 17 % con solo acción proporcional', 1), ('El lazo cerrado anula el error permanente', 0),
               ('El lazo cerrado es más lento que el abierto', 0)])])
K(L, '5.1', a=[EXPR('S', SE, '10/(s^2+s+10)', ['s'])],
  b=[N('re', 'Parte real de los polos', '', '-0.5'), N('im', 'Parte imaginaria (±)', '', 'sqrt(39)/2', ab=True), SEL('Estabilidad', ['Estable', 'Inestable', 'Críticamente estable'])])
K(L, '5.2', a=[EXPR('M', 'Función de transferencia en lazo cerrado M(s)', 'K/(s^2+6*s+8-K)', ['s', 'K'])],
  b=[RANGE('Valores de K estables', None, 8)],
  c=[SET('Polos para K = 5', [-3 - sqrt(6), -3 + sqrt(6)])])
K(L, '5.3', a=[SEL('Función de transferencia', ['El cociente entre la transformada de Laplace de la salida y la de la entrada, con condiciones iniciales nulas',
                                                'El cociente entre la entrada y la salida medidas en el tiempo', 'La diferencia entre la referencia y la salida',
                                                'La derivada de la salida respecto a la entrada'])],
  b=[SEL('Sistema estable', ['Ante una entrada acotada la salida está acotada; ocurre si todos los polos tienen parte real negativa',
                             'La salida nunca oscila; ocurre si todos los polos son reales', 'La salida llega justo a la referencia; ocurre si no hay polos en s = 0',
                             'La salida crece sin límite; ocurre si algún polo es positivo'])],
  c=[N('p1', 'Polo real', '', '2'), N('re', 'Parte real de los polos complejos', '', '-0.5'), N('im', POLE_IM, '', 'sqrt(3)/2', ab=True),
     SEL('Estabilidad', ['Inestable: hay un polo con parte real positiva', 'Estable: hay polos con parte real negativa', 'Críticamente estable'])])

# =================================================================== MATERIALES Y ENSAYOS
L = 'materiales'
NA = 6.022e23
K(L, '1.1', dict(R=0.124, M=55.85, NA=NA),
  a=[N('n', 'Átomos por celda (el dibujo no se corrige aquí)', '', '2', tol=0)],
  b=[N('a', 'Parámetro de red', 'nm', '4*R/sqrt(3)')],
  c=[N('rho', 'Densidad', 'g/cm³', 'n*M/(NA*(a*1e-7)**3)')])
K(L, '1.2', dict(R=0.143, M=26.98, NA=NA),
  a=[N('a', 'Parámetro de red', 'nm', '2*sqrt(2)*R')],
  b=[N('FE', 'Factor de empaquetamiento', 'sin unidad', '4*4/3*pi*R**3/a**3'),
     SEL('¿Qué significa?', ['El 74 % del volumen de la celda está ocupado por átomos, el máximo posible', 'La celda tiene 74 átomos',
                             'El material es un 74 % más denso que el hierro', 'El 74 % de los átomos están en los vértices'])],
  c=[N('rho', 'Densidad', 'g/cm³', '4*M/(NA*(a*1e-7)**3)'),
     SEL('¿Por qué se usa en aviación?', ['Es casi tres veces menos denso que el hierro y, con buena resistencia específica, aligera las estructuras',
                                          'Es más duro que el acero', 'Es más denso y aguanta más carga', 'Es el único metal que no se oxida'])])
K(L, '1.3', a=[NAME('Definición de cada propiedad', [['Dureza', 'Resistencia a ser rayado o penetrado'], ['Tenacidad', 'Capacidad de absorber energía deformándose antes de romper'],
                                                     ['Elasticidad', 'Capacidad de recuperar la forma al retirar la carga'],
                                                     ['Fatiga', 'Rotura por cargas repetidas, aunque sean menores que el límite elástico']],
                    ['Resistencia a ser rayado o penetrado', 'Capacidad de absorber energía deformándose antes de romper', 'Capacidad de recuperar la forma al retirar la carga',
                     'Rotura por cargas repetidas, aunque sean menores que el límite elástico', 'Rotura sin deformación previa'])],
  b=[NAME('Propiedad y ensayo de cada pieza', [['Broca', 'Dureza · Brinell, Vickers o Rockwell'], ['Cable del ascensor', 'Límite elástico y resistencia · tracción'],
                                               ['Depósito a −160 °C', 'Resiliencia en frío · Charpy'], ['Muelles', 'Elasticidad y fatiga · tracción y fatiga']],
          ['Dureza · Brinell, Vickers o Rockwell', 'Límite elástico y resistencia · tracción', 'Resiliencia en frío · Charpy', 'Elasticidad y fatiga · tracción y fatiga',
           'Conductividad · ensayo eléctrico'])],
  c=[SEL('Material para el depósito', ['Inoxidable austenítico (FCC): no tiene transición dúctil-frágil y sigue siendo tenaz a −160 °C',
                                       'Acero al carbono (BCC): es más tenaz en frío', 'Acero al carbono (BCC): es más barato y el frío no le afecta',
                                       'Cualquiera de los dos: la temperatura no influye'])])
K(L, '2.1', dict(d0=12, L0=100, F=22000, dL=8.5, se=250),
  a=[N('s', 'Tensión máxima', 'MPa', 'F/(pi*d0**2/4)')],
  b=[SEL('¿Quedará con deformación permanente?', ['No: σ es menor que el límite elástico y trabaja en la zona elástica', 'Sí: σ supera el límite elástico',
                                                  'Sí: todo alargamiento deja deformación permanente', 'No: el acero nunca se deforma plásticamente'])],
  c=[N('e', 'Alargamiento unitario', 'sin unidad', 'dL/L0')])
K(L, '2.2', dict(d0=10, L0=50, F1=15700, dL1=0.048, Fe=21600, Fm=33000, Lu=61, du=6),
  a=[N('E', 'Módulo de elasticidad', 'GPa', 'F1/(pi*d0**2/4)/(dL1/L0)/1000')],
  b=[N('se', 'Límite elástico', 'MPa', 'Fe/(pi*d0**2/4)'), N('sr', 'Resistencia a la tracción', 'MPa', 'Fm/(pi*d0**2/4)')],
  c=[N('A', 'Alargamiento de rotura', '%', '100*(Lu-L0)/L0'), N('Z', 'Estricción', '%', '100*(d0**2-du**2)/d0**2')])
K(L, '2.3', dict(E=70000, se=270, L=2000, F=30000, n=2, db=18),
  a=[N('st', 'Tensión admisible', 'MPa', 'se/n')],
  b=[N('d', 'Diámetro mínimo', 'mm', 'sqrt(4*F/st/pi)')],
  c=[N('dL', 'Alargamiento con la carga', 'mm', 'F/(pi*db**2/4)/E*L')])
K(L, '3.1', dict(KK=30, D=10, d=4),
  a=[N('P', 'Carga en kp', 'kp', 'KK*D**2'), N('PN', 'Carga en N', 'N', 'P*9.81')],
  b=[N('HB', 'Dureza Brinell', 'kp/mm²', '2*P/(pi*D*(D-sqrt(D**2-d**2)))')],
  c=[SEL('Expresión normalizada', ['229 HB 10 3000 15', '229 HB 3000 10 15', '229 kp/mm² 10 15', 'HB 229']),
     SEL('¿Es válido el ensayo?', ['Sí: 0,25·D ≤ d ≤ 0,6·D', 'No: la huella es demasiado grande', 'No: la huella es demasiado pequeña'])],
  d=[SEL('¿Sirve el acero para el eje?', ['Sí: supera los 200 HB', 'No: no llega a 200 HB'])])
K(L, '3.2', dict(D=5, HB=100),
  a=[N('KK', 'Constante K', '', '10', tol=0), N('P', 'Carga', 'kp', 'KK*D**2')],
  b=[N('d', 'Diámetro de huella esperado', 'mm', 'sqrt(D**2-(D-2*P/(pi*D*HB))**2)')],
  c=[SEL('¿Estaría la huella en el rango válido?', ['Sí: está entre 0,25·D y 0,6·D', 'No: es menor que 0,25·D', 'No: es mayor que 0,6·D'])])
K(L, '3.3', dict(P=30, d1=0.4, d2=0.42, e1=0.08, e2=0.12),
  a=[N('HV', 'Dureza Vickers', 'kp/mm²', '1.8544*P/((d1+d2)/2)**2'), SEL('Expresión (15 s)', ['331 HV 30 15', '331 HV 15 30', 'HV 331', '331 HRC 30 15'])],
  b=[N('HRC', 'Dureza HRC', '', '100-e1/0.002')],
  c=[N('HRB', 'Dureza HRB', '', '130-e2/0.002'),
     SEL('¿Por qué otra escala?', ['La escala B (bola de 1/16", 100 kp) es para materiales blandos: el cono de diamante de la C penetraría demasiado',
                                   'La escala B es para materiales templados', 'La escala C solo sirve para aceros inoxidables', 'Da igual: las dos escalas dan el mismo número'])])
K(L, '4.1', dict(m=25, g=9.81, L=0.9, al=160, be=70, S=80),
  a=[N('E0', 'Energía al soltarlo', 'J', 'm*g*L*(1-cos(radians(al)))')],
  b=[N('E', 'Energía absorbida', 'J', 'm*g*L*(cos(radians(be))-cos(radians(al)))')],
  c=[N('r1', 'Resiliencia en J/cm²', 'J/cm²', 'E/(S/100)'), N('r2', 'Resiliencia en J/mm²', 'J/mm²', 'E/S')])
K(L, '4.2', dict(m=20, g=9.81, h0=1.5, h1=1.38, S=80),
  a=[N('E', 'Energía absorbida', 'J', 'm*g*(h0-h1)')],
  b=[N('r', 'Resiliencia', 'J/cm²', 'E/(S/100)')],
  c=[SEL('¿Cumple? ¿Qué le ocurre al acero?', ['No cumple: es un acero BCC por debajo de su temperatura de transición dúctil-frágil; alternativa: grano fino o inoxidable austenítico (FCC)',
                                               'Sí cumple: supera los 40 J/cm²', 'No cumple porque la probeta era pequeña: basta con repetir el ensayo',
                                               'Sí cumple: a baja temperatura el acero es más tenaz'])])
K(L, '4.3', dict(m=20, g=9.81, L=0.8, al=150, E=120, S=50),
  a=[N('E0', 'Energía máxima', 'J', 'm*g*L*(1-cos(radians(al)))')],
  b=[N('be', 'Ángulo de subida', '°', 'degrees(acos(cos(radians(al))+E/(m*g*L)))')],
  c=[N('r', 'Resiliencia', 'J/cm²', 'E/(S/100)')])
K(L, '5.1', a=[SEL('Primer tratamiento', ['Temple: calentar por encima de la austenización y enfriar muy rápido', 'Recocido: calentar y enfriar lentamente en el horno',
                                          'Revenido: calentar por debajo de la austenización después del temple', 'Normalizado: calentar y enfriar al aire']),
               SEL('Segundo tratamiento', ['Revenido: calentar por debajo de la austenización después del temple y enfriar', 'Temple: calentar por encima de la austenización y enfriar muy rápido',
                                           'Cementación: añadir carbono a la superficie', 'Recocido: calentar y enfriar lentamente en el horno'])],
  b=[CHK(EXP, [('Con el temple sube mucho la dureza (martensita)', 1), ('Con el temple baja la tenacidad y quedan tensiones internas', 1),
               ('Con el revenido se eliminan tensiones y sube la tenacidad', 1), ('El revenido aumenta todavía más la dureza', 0), ('El temple aumenta la tenacidad', 0)])],
  c=[SEL('Si se enfriara dentro del horno', ['Sería un recocido: el acero quedaría blando y dúctil, no apto para un cincel', 'Sería un temple más intenso',
                                             'No cambiaría nada', 'Sería una cementación'])])
K(L, '5.2', dict(e1=0.6, t1=4, t2=16, e3=1.5),
  a=[CHK(EXP, [('Se añade carbono a la superficie calentando la pieza en un medio rico en carbono', 1), ('Después se templa la pieza', 1),
               ('Se consigue una superficie dura y un núcleo tenaz', 1), ('Se cubre la pieza con una capa de otro metal', 0), ('Se endurece toda la pieza por igual', 0)])],
  b=[N('e2', 'Profundidad en 16 h', 'mm', 'e1*sqrt(t2/t1)')],
  c=[N('t3', 'Tiempo para 1,5 mm', 'h', 't1*(e3/e1)**2')])
TR = ['Recocido', 'Nitruración', 'Metalización (cincado)', 'Cromado', 'Normalizado', 'Temple', 'Cementación']
K(L, '5.3', a=[NAME('Tratamiento de cada caso', [['(1) Chapa endurecida por la laminación', 'Recocido'], ['(2) Cigüeñal con superficie muy dura', 'Nitruración'],
                                                 ['(3) Valla a la intemperie', 'Metalización (cincado)'], ['(4) Grifo resistente y con buen aspecto', 'Cromado'],
                                                 ['(5) Acero forjado de grano grueso', 'Normalizado']], TR)],
  b=[NAME('Tipo de cada tratamiento', [['Recocido', 'Térmico'], ['Normalizado', 'Térmico'], ['Nitruración', 'Termoquímico'], ['Metalización (cincado)', 'Superficial'],
                                       ['Cromado', 'Superficial']], ['Térmico', 'Termoquímico', 'Superficial', 'Mecánico'])],
  c=[SEL('Diferencia', ['El termoquímico cambia la composición de la superficie del propio material (C, N); el superficial añade una capa de otro material',
                        'El termoquímico añade una capa de otro metal; el superficial cambia la composición', 'Son lo mismo con distinto nombre',
                        'El termoquímico se hace en frío y el superficial en caliente'])])

# =================================================================== CORRIENTE ALTERNA
L = 'alterna'
K(L, '1.1', dict(Vef=230, f=50, t=0.003),
  a=[N('Vm', 'Valor máximo', 'V', 'Vef*sqrt(2)'), N('Vpp', 'Valor pico a pico', 'V', '2*Vm'), N('Vmed', 'Valor medio (en un semiperiodo)', 'V', '2*Vm/pi')],
  b=[N('T', 'Periodo', 'ms', '1000/f'), N('w', 'Pulsación', 'rad/s', '2*pi*f'),
     SEL('Expresión del valor instantáneo', ['v(t) = 325,27·sen(314,16·t) V', 'v(t) = 230·sen(314,16·t) V', 'v(t) = 325,27·sen(50·t) V', 'v(t) = 325,27·cos(314,16·t) V'])],
  c=[N('v', 'Valor instantáneo a los 3 ms', 'V', 'Vm*sin(w*t)')])
K(L, '1.2', dict(dv=3.2, sv=50, dt=8, st=2.5),
  a=[N('Vm', 'Valor máximo', 'V', 'dv*sv'), N('Vef', 'Valor eficaz', 'V', 'Vm/sqrt(2)'), N('Vmed', 'Valor medio (en un semiperiodo)', 'V', '2*Vm/pi')],
  b=[N('T', 'Periodo', 'ms', 'dt*st'), N('f', 'Frecuencia', 'Hz', '1000/T'), N('w', 'Pulsación', 'rad/s', '2*pi*f')],
  c=[N('ff', 'Factor de forma', '', 'Vef/Vmed'), N('fp', 'Factor de pico', '', 'Vm/Vef')])
K(L, '1.3', dict(N=200, B=0.25, S=0.01, rpm=3000),
  a=[N('f', 'Frecuencia', 'Hz', 'rpm/60'), N('w', 'Pulsación', 'rad/s', '2*pi*f')],
  b=[N('Em', 'Fem máxima', 'V', 'N*B*S*w'), N('Eef', 'Fem eficaz', 'V', 'Em/sqrt(2)')],
  c=[CHK('Marca las afirmaciones correctas', [('Con transformadores se eleva la tensión para transportar la energía con menos corriente y menos pérdidas', 1),
     ('La alterna se transporta mejor porque no tiene pérdidas por efecto Joule', 0), ('La electrónica, las baterías y la electrólisis usan corriente continua', 1),
     ('Los motores de alterna necesitan escobillas y colector: por eso son más robustos', 0)])])
K(L, '2.1', dict(Pe=2000, V=230, h=3, prc=0.15),
  a=[N('I', 'Corriente eficaz', 'A', 'Pe/V'), N('R', 'Resistencia', 'Ω', 'V/I')],
  b=[N('Im', 'Corriente máxima', 'A', 'I*sqrt(2)'), SEL('Desfase entre la tensión y la corriente', ['En fase (φ = 0°)', 'La corriente se retrasa 90°', 'La corriente se adelanta 90°'])],
  c=[N('E', 'Energía en 3 h', 'kWh', 'Pe/1000*h'), N('c', 'Coste', '€', 'E*prc')])
K(L, '2.2', dict(Lb=0.2, V=230, f=50, f2=60),
  a=[N('XL', 'Reactancia inductiva', 'Ω', '2*pi*f*Lb'), N('I', 'Corriente', 'A', 'V/XL')],
  b=[N('P', 'Potencia activa', 'W', '0', mag='potact', tol=0.5), N('Q', 'Potencia reactiva', 'var', 'V*I'),
     SEL('Desfase', ['La corriente se retrasa 90° respecto a la tensión', 'La corriente se adelanta 90° respecto a la tensión', 'Están en fase'])],
  c=[N('I2', 'Corriente a 60 Hz', 'A', 'V/(2*pi*f2*Lb)')])
K(L, '2.3', dict(Cf=50e-6, V=230, f=50),
  a=[N('XC', 'Reactancia capacitiva', 'Ω', '1/(2*pi*f*Cf)'), N('I', 'Corriente', 'A', 'V/XC')],
  b=[N('Q', 'Potencia reactiva (capacitiva)', 'var', '-V*I', ab=True), N('Im', 'Corriente máxima', 'A', 'I*sqrt(2)'),
     SEL('Desfase', ['La corriente se adelanta 90° respecto a la tensión', 'La corriente se retrasa 90° respecto a la tensión', 'Están en fase'])],
  c=[N('I2', 'Corriente a 100 Hz', 'A', '2*I')])
K(L, '3.1', dict(V=230, f=50, R=40, Lb=0.25, Cf=60e-6),
  a=[N('XL', 'Reactancia inductiva', 'Ω', '2*pi*f*Lb'), N('XC', 'Reactancia capacitiva', 'Ω', '1/(2*pi*f*Cf)'), N('Z', 'Impedancia', 'Ω', 'sqrt(R**2+(XL-XC)**2)')],
  b=[N('I', 'Intensidad', 'A', 'V/Z'), N('cf', 'Factor de potencia', '', 'R/Z'), N('VR', 'Tensión en la resistencia', 'V', 'I*R'),
     N('VL', 'Tensión en la bobina', 'V', 'I*XL'), N('VC', 'Tensión en el condensador', 'V', 'I*XC')],
  c=[N('P', 'Potencia activa', 'W', 'I**2*R', mag='potact'), N('Q', 'Potencia reactiva', 'var', 'I**2*(XL-XC)'), N('S', 'Potencia aparente', 'VA', 'V*I')])
K(L, '3.2', dict(Vdc=12, Idc=2, Vac=12, Iac=1.2, f=50),
  a=[N('R', 'Resistencia', 'Ω', 'Vdc/Idc'), N('Z', 'Impedancia en alterna', 'Ω', 'Vac/Iac')],
  b=[N('XL', 'Reactancia inductiva', 'Ω', 'sqrt(Z**2-R**2)'), N('Lb', 'Coeficiente de autoinducción', 'mH', 'XL/(2*pi*f)*1000')],
  c=[N('cf', 'Factor de potencia', '', 'R/Z'), N('P', 'Potencia activa', 'W', 'Iac**2*R', mag='potact')])
K(L, '3.3', dict(V=100, R=10, Lb=0.1, Cf=25e-6, f=50),
  a=[N('f0', 'Frecuencia de resonancia', 'Hz', '1/(2*pi*sqrt(Lb*Cf))')],
  b=[N('I0', 'Corriente en resonancia', 'A', 'V/R'), N('VL', 'Tensión en la bobina en resonancia', 'V', 'I0*2*pi*f0*Lb')],
  c=[N('Z', 'Impedancia a 50 Hz', 'Ω', 'sqrt(R**2+(2*pi*f*Lb-1/(2*pi*f*Cf))**2)'), N('I', 'Corriente a 50 Hz', 'A', 'V/Z'), SEL('Carácter del circuito a 50 Hz', ['Capacitivo', 'Inductivo', 'Resistivo'])])
K(L, '4.1', dict(V=230, f=50, R=46, Lb=0.1),
  a=[N('IR', 'Corriente por la resistencia', 'A', 'V/R'), N('IL', 'Corriente por la bobina', 'A', 'V/(2*pi*f*Lb)'), N('I', 'Corriente total', 'A', 'sqrt(IR**2+IL**2)')],
  b=[N('Z', 'Impedancia equivalente', 'Ω', 'V/I'), N('cf', 'Factor de potencia', '', 'IR/I')],
  c=[N('P', 'Potencia activa', 'W', 'V*IR', mag='potact'), N('Q', 'Potencia reactiva', 'var', 'V*IL'), N('S', 'Potencia aparente', 'VA', 'V*I')])
K(L, '4.2', dict(V=100, R1=8, X1=6, X2=20),
  a=[N('Z1', 'Módulo de Z₁', 'Ω', 'sqrt(R1**2+X1**2)'), N('a1', 'Ángulo de Z₁', '°', 'degrees(atan(X1/R1))'), N('Z2', 'Módulo de Z₂', 'Ω', 'X2'), N('a2', 'Ángulo de Z₂', '°', '-90')],
  b=[N('I1', 'Corriente del motor', 'A', 'V/Z1'), N('I2', 'Corriente del condensador', 'A', 'V/Z2'),
     N('I', 'Corriente total', 'A', 'sqrt((V/Z1*cos(radians(a1)))**2+(V/Z2-V/Z1*sin(radians(a1)))**2)'),
     N('aI', 'Ángulo de la corriente total', '°', 'degrees(atan((V/Z2-V/Z1*sin(radians(a1)))/(V/Z1*cos(radians(a1)))))')],
  c=[N('P', 'Potencia activa', 'W', 'V*V/Z1*cos(radians(a1))', mag='potact'), N('Q', 'Potencia reactiva', 'var', 'V*(V/Z1*sin(radians(a1))-V/Z2)'), N('cf', 'Factor de potencia', '', 'cos(radians(aI))')])
K(L, '4.3', dict(V=230, R1=10, XL=20, R2=20),
  a=[N('Rt', 'Parte real de Z', 'Ω', 'R1+R2*XL**2/(R2**2+XL**2)'), N('Xt', 'Parte imaginaria de Z', 'Ω', 'R2**2*XL/(R2**2+XL**2)'), N('Z', 'Módulo de Z', 'Ω', 'sqrt(Rt**2+Xt**2)')],
  b=[N('I', 'Corriente total', 'A', 'V/Z'), N('VR1', 'Tensión en R₁', 'V', 'I*R1'), N('Vp', 'Tensión del paralelo', 'V', 'I*sqrt((Rt-R1)**2+Xt**2)')],
  c=[N('IL', 'Corriente por la bobina', 'A', 'Vp/XL'), N('IR2', 'Corriente por R₂', 'A', 'Vp/R2'), N('cf', 'Factor de potencia', '', 'Rt/Z')])
K(L, '5.1', dict(P1=5000, c1=0.8, P2=2000, P3=3000, c3=0.7, V=230),
  a=[N('Q1', 'Reactiva del motor de 5 kW', 'var', 'P1*sqrt(1-c1**2)/c1'), N('Q3', 'Reactiva del motor de 3 kW', 'var', 'P3*sqrt(1-c3**2)/c3'),
     N('P', 'Potencia activa total', 'W', 'P1+P2+P3', mag='potact'), N('Q', 'Potencia reactiva total', 'var', 'Q1+Q3')],
  b=[N('S', 'Potencia aparente', 'VA', 'sqrt(P**2+Q**2)'), N('cf', 'Factor de potencia', '', 'P/S'), N('I', 'Corriente de la línea', 'A', 'S/V')],
  c=[CHK('Marca las afirmaciones correctas', [('Las corrientes de los receptores están desfasadas y se suman como vectores', 1), ('La corriente total es la suma aritmética de las corrientes', 0),
     ('Las potencias activas y las reactivas se suman (teorema de Boucherot)', 1), ('Las potencias aparentes se suman', 0)])])
K(L, '5.2', dict(P=10000, c1=0.7, c2=0.95, V=230, f=50),
  a=[N('Q1', 'Potencia reactiva', 'var', 'P*sqrt(1-c1**2)/c1'), N('S1', 'Potencia aparente', 'VA', 'P/c1'), N('I1', 'Corriente', 'A', 'S1/V')],
  b=[N('Qc', 'Reactiva de la batería', 'var', 'P*(sqrt(1-c1**2)/c1-sqrt(1-c2**2)/c2)'), N('C', 'Capacidad de la batería', 'µF', 'Qc/(2*pi*f*V**2)*1e6')],
  c=[N('I2', 'Corriente después de corregir', 'A', 'P/(V*c2)'), CHK('Ventajas de mejorar el factor de potencia', [('Menos pérdidas por efecto Joule en la línea', 1),
     ('Cables y transformadores más pequeños', 1), ('Los motores dan más potencia útil', 0), ('No se paga el recargo por energía reactiva', 1)])])
K(L, '5.3', dict(V=230, I=8, Pw=1500, f=50),
  a=[N('S', 'Potencia aparente', 'VA', 'V*I'), N('cf', 'Factor de potencia', '', 'Pw/S')],
  b=[N('Q', 'Potencia reactiva', 'var', 'sqrt(S**2-Pw**2)'), N('phi', 'Ángulo de desfase', '°', 'degrees(acos(cf))')],
  c=[N('R', 'Resistencia equivalente', 'Ω', 'Pw/I**2'), N('X', 'Reactancia equivalente', 'Ω', 'Q/I**2'), N('Lb', 'Inductancia', 'mH', 'X/(2*pi*f)*1000')])
K(L, '6.1', dict(VL=400, R=16, X=12),
  a=[N('Vf', 'Tensión de fase', 'V', 'VL/sqrt(3)'), N('Z', 'Impedancia de fase', 'Ω', 'sqrt(R**2+X**2)')],
  b=[N('If', 'Corriente de fase', 'A', 'Vf/Z'), N('IL', 'Corriente de línea', 'A', 'If')],
  c=[N('P', 'Potencia activa', 'W', 'sqrt(3)*VL*IL*R/Z', mag='potact'), N('Q', 'Potencia reactiva', 'var', 'sqrt(3)*VL*IL*X/Z'), N('S', 'Potencia aparente', 'VA', 'sqrt(3)*VL*IL')])
K(L, '6.2', dict(VL=400, R=16, X=12),
  a=[N('Vf', 'Tensión de fase', 'V', 'VL'), N('If', 'Corriente de fase', 'A', 'VL/sqrt(R**2+X**2)')],
  b=[N('IL', 'Corriente de línea', 'A', 'sqrt(3)*If')],
  c=[N('P', 'Potencia activa', 'W', 'sqrt(3)*VL*IL*R/sqrt(R**2+X**2)', mag='potact'), N('Q', 'Potencia reactiva', 'var', 'sqrt(3)*VL*IL*X/sqrt(R**2+X**2)'), N('S', 'Potencia aparente', 'VA', 'sqrt(3)*VL*IL')])
K(L, '6.3', dict(VL=400, Pu=7500, eta=0.88, cf=0.85),
  a=[N('Pab', 'Potencia absorbida', 'W', 'Pu/eta', mag='potact')],
  b=[N('IL', 'Corriente de línea', 'A', 'Pab/(sqrt(3)*VL*cf)')],
  c=[N('S', 'Potencia aparente', 'VA', 'Pab/cf'), N('Q', 'Potencia reactiva', 'var', 'sqrt(S**2-Pab**2)')])

# =================================================================== ELECTRÓNICA DIGITAL COMBINACIONAL
# Los números (decimales, recuentos y códigos binarios) son enteros exactos: I(). Las expresiones booleanas se eligen
# entre varias (la mínima, una equivalente sin simplificar o un error típico) para no depender del modo de escribirlas.
L = 'digital-combinacional'
K(L, '1.1', a=[I('b', '213 en binario', 11010101, raw='11010101')],
  b=[SEL('213 en hexadecimal', ['D5', '5D', 'C5', 'D3']), I('o', '213 en octal', 325)],
  c=[I('d1', '2E₁₆ en decimal', 46), I('d2', '1101 1001₂ en decimal', 217)])
K(L, '1.2', a=[I('bcd', '59 en BCD', 1011001, raw='0101 1001'), I('bn', '59 en binario natural', 111011, raw='111011')],
  b=[I('nb', 'Bits en BCD', 8), I('nn', 'Bits en binario natural', 6)],
  c=[I('d', 'Número decimal', 873), SEL('¿Es válido 1010 en BCD?', ['No: vale 10, que no es una cifra decimal', 'Sí: es el 10 en BCD', 'Sí: es el 5 en BCD'])])
K(L, '1.3', a=[I('s', 'Suma en binario', 100010001, raw='100010001')],
  b=[I('d', 'Resultado en decimal', 273)],
  c=[SEL('¿Cabe en un registro de 8 bits?', ['No: el máximo es 255 y hay desbordamiento', 'Sí: con 8 bits se llega hasta 511', 'Sí, porque el acarreo final se desprecia']),
     I('nb', 'Bits necesarios', 9)])
K(L, '2.1', a=[SEL('Función del circuito', ['F = (A + B)·C̅', 'F = A + B·C̅', 'F = (A + B)·C', 'F = A·B·C̅'])],
  b=[SET('Mintérminos', [2, 4, 6])],
  c=[I('F', 'Valor de F', 0)])
K(L, '2.2', a=[SEL('Función simplificada', ['F = A + B', 'F = A·B', 'F = A ⊕ B', 'F = 1'])],
  b=[SET('Mintérminos', [1, 2, 3])],
  c=[SEL('Puerta equivalente', ['OR', 'AND', 'XOR', 'NAND'])])
K(L, '2.3', a=[SEL('Expresión de F', ['F = NAND(A, B) ⊕ C', 'F = (A·B) ⊕ C', 'F = NAND(A, B) + C', 'F = NAND(A, B)·C'])],
  b=[SET('Mintérminos', [0, 2, 4, 7])],
  c=[I('n', 'Filas con F = 1', 4)])
K(L, '3.1', a=[SET('Mintérminos', [3, 5, 6, 7])],
  b=[SET('Maxtérminos', [0, 1, 2, 4])],
  c=[SEL('Función simplificada', ['F = A·B + A·C + B·C', 'F = A·B·C', 'F = A + B + C', 'F = A·B + C'])])
K(L, '3.2', a=[SET('Mintérminos', [13, 14, 15])],
  b=[I('nM', 'Número de maxtérminos', 13)],
  c=[SEL('Función simplificada', ['F = A·B·C + A·B·D', 'F = A·B·C·D', 'F = A·B + C + D', 'F = A + B·(C + D)'])])
K(L, '3.3', a=[SET('Mintérminos', [0, 1, 3])],
  b=[SET('Indiferencias', [4, 5])],
  c=[SEL('Función simplificada', ['F = B̅ + A̅·C', 'F = A̅·B̅ + A̅·C', 'F = B̅ + C', 'F = A̅ + B̅'])])
K(L, '4.1', a=[SEL('Función simplificada', ['F = B·D + B̅·D̅', 'F = B ⊕ D', 'F = B̅·D + B·D̅', 'F = A·B + C·D'])],
  b=[I('g', 'Número de grupos', 2)],
  c=[I('nl', 'Número de literales', 4)])
K(L, '4.2', a=[SEL('Función simplificada', ['F = A + B·C', 'F = A·B̅·C̅ + A̅·B·C', 'F = A + B', 'F = B·C'])],
  b=[I('l1', 'Literales sin indiferencias', 6)],
  c=[I('l2', 'Literales con indiferencias', 3)])
K(L, '4.3', a=[SET('Mintérminos', [4, 8, 9, 12, 13, 14]),
               SEL('Función simplificada', ['F = A·C̅ + A·B·D̅ + B·C̅·D̅', 'F = A·C̅ + B·D̅', 'F = A·B + C̅·D̅', 'F = A·C̅ + A·B·D̅'])],
  b=[I('nt', 'Número de términos', 3)],
  c=[I('nl', 'Número de literales', 8)])
K(L, '5.1', a=[SEL('Función simplificada', ['F = A·C + B·C', 'F = A + B + C', 'F = A·B·C', 'F = A·B + C'])],
  b=[I('n', 'Puertas NAND', 3)],
  c=[SEL('Expresión con NAND', ['F = NAND(NAND(A, C), NAND(B, C))', 'F = NAND(A, B, C)', 'F = NAND(NAND(A, B), C)', 'F = NOR(NOR(A, C), NOR(B, C))'])])
K(L, '5.2', a=[SEL('Función simplificada', ['F = C + A·B', 'F = A·B·C', 'F = A + B + C', 'F = C·(A + B)'])],
  b=[I('n', 'Puertas de dos entradas', 2)],
  c=[I('e', 'Entradas de puerta', 4)])
K(L, '5.3', a=[I('n', 'Puertas NOR', 4)],
  b=[SET('Mintérminos', [2, 3, 5, 7])],
  c=[SEL('Expresión con NOR', ['F = NOR(NOR(A, B), NOR(NOR(A, A), C))', 'F = NOR(A, B, C)', 'F = NOR(NOR(A, B), NOR(A, C))', 'F = NAND(NAND(A, B), NAND(A, C))'])])
K(L, '6.1', a=[I('n', 'Número de salidas', 8)],
  b=[SEL('Salida activa', ['Y₅', 'Y₂', 'Y₃', 'Y₆'])],
  c=[SEL('Montaje de F', ['Una OR con las salidas Y₁, Y₂, Y₄ e Y₇', 'Una AND con las salidas Y₁, Y₂, Y₄ e Y₇', 'Una OR con las salidas Y₀, Y₃, Y₅ e Y₆', 'No se puede: hace falta un multiplexor'])])
K(L, '6.2', a=[I('n', 'Entradas de selección', 2)],
  b=[I('Y', 'Salida', 1)],
  c=[I('n16', 'Entradas de selección con 16 datos', 4)])
K(L, '6.3', a=[SEL('Semisumador', ['S = A ⊕ B y C = A·B', 'S = A + B y C = A·B', 'S = A·B y C = A ⊕ B', 'S = A ⊕ B y C = A + B'])],
  b=[I('S', 'Suma S', 1), I('Co', 'Acarreo Cₒ', 1)],
  c=[I('n', 'Sumadores completos', 4), I('s', 'Resultado', 1100, raw='1100')])

# =================================================================== ESTRUCTURAS
L = 'estructuras'
TCS = ['Compresión', 'Tracción', 'Barra nula']
K(L, '1.1', a=[SEL('El cable y el tirante trabajan a…', ['Tracción', 'Compresión', 'Flexión', 'Torsión'])],
  b=[SEL('La torre trabaja principalmente a…', ['Compresión', 'Tracción', 'Torsión', 'Cortadura'])],
  c=[SEL('¿Por qué son estructuras trianguladas?', ['Porque el triángulo es indeformable: rigidez con poco peso', 'Para que las barras trabajen a flexión', 'Porque los triángulos pesan menos que los cuadrados', 'Para que la estructura sea hiperestática'])])
K(L, '1.2', dict(P=5, b=1.5, F=2, h=2.4),
  a=[N('Mv', 'Momento de vuelco', 'kN·m', 'F*h'), N('Me', 'Momento estabilizador', 'kN·m', 'P*b/2')],
  b=[SEL('¿Vuelca?', ['Sí: el momento de vuelco supera al estabilizador', 'No: el peso lo impide', 'No se puede saber sin la altura del cartel']), N('Cs', 'Coeficiente de seguridad al vuelco', '', 'Me/Mv')],
  c=[N('bmin', 'Base mínima', 'm', '2*1.5*Mv/P')])
K(L, '1.3', dict(P=1.2, b=0.4, F=0.3, h=1.8),
  a=[N('Mv', 'Momento de vuelco', 'kN·m', 'F*h'), N('Me', 'Momento estabilizador', 'kN·m', 'P*b/2'), SEL('¿Vuelca?', ['Sí', 'No'])],
  b=[N('Q', 'Lastre mínimo', 'kN', '2*Mv/b-P')],
  c=[SEL('¿Cómo se rigidiza?', ['Triangulándolo con diagonales (cruz de San Andrés)', 'Haciendo las baldas más gruesas', 'Aflojando los tornillos de los nudos', 'Poniéndole ruedas'])])
K(L, '2.1', dict(L=5, F=15, x=2),
  a=[N('RB', 'Reacción en B', 'kN', 'F*x/L')], b=[N('RA', 'Reacción en A', 'kN', 'F-RB')],
  c=[SEL('Tipo de estructura', ['Isostática: tres incógnitas y tres ecuaciones', 'Hiperestática: más incógnitas que ecuaciones', 'Hipostática: menos incógnitas que ecuaciones'])])
K(L, '2.2', dict(F1=10, x1=2, F2=20, x2=5, L=8),
  a=[N('RB', 'Reacción en B', 'kN', '(F1*x1+F2*x2)/L')], b=[N('RA', 'Reacción en A', 'kN', 'F1+F2-RB')],
  c=[N('RB2', 'Nueva reacción en B', 'kN', '(F1*x1+F2*L/2)/L')])
K(L, '2.3', dict(F1=4, x1=1, F2=6, L=2),
  a=[N('R', 'Reacción vertical', 'kN', 'F1+F2')], b=[N('ME', 'Momento de empotramiento', 'kN·m', 'F1*x1+F2*L')],
  c=[SEL('Sentido del momento de empotramiento', ['Antihorario', 'Horario'])])
K(L, '3.1', dict(P=12, L=6),
  a=[N('RA', 'Reacción en cada apoyo', 'kN', 'P/2')],
  b=[N('V1', 'Cortante en el primer tramo', 'kN', 'P/2'), N('V2', 'Cortante en el segundo tramo', 'kN', '-P/2'), N('M', 'Flector bajo la carga', 'kN·m', 'P*L/4')],
  c=[SEL('Forma del diagrama de flectores', ['Un triángulo con el máximo bajo la carga', 'Una parábola', 'Un rectángulo'])])
K(L, '3.2', dict(F1=6, x1=1.5, F2=12, x2=4, L=6),
  a=[N('RB', 'Reacción en B', 'kN', '(F1*x1+F2*x2)/L'), N('RA', 'Reacción en A', 'kN', 'F1+F2-RB')],
  b=[N('V1', 'Cortante 0–1,5 m', 'kN', 'RA'), N('V2', 'Cortante 1,5–4 m', 'kN', 'RA-F1'), N('V3', 'Cortante 4–6 m', 'kN', '-RB'),
     N('M1', 'Flector en x = 1,5 m', 'kN·m', 'RA*x1'), N('M2', 'Flector en x = 4 m', 'kN·m', 'RA*x2-F1*(x2-x1)')],
  c=[SEL('¿Dónde está el flector máximo?', ['Bajo la carga de 12 kN, donde el cortante cambia de signo', 'En el centro de la viga', 'En el apoyo A']), N('Mmax', 'Flector máximo', 'kN·m', 'M2')])
K(L, '3.3', dict(F1=2, x1=1, F2=5, L=3),
  a=[N('R', 'Reacción vertical', 'kN', 'F1+F2'), N('ME', 'Momento de empotramiento', 'kN·m', 'F1*x1+F2*L')],
  b=[N('V1', 'Cortante 0–1 m', 'kN', 'R'), N('V2', 'Cortante 1–3 m', 'kN', 'F2'), N('M0', 'Flector en el empotramiento', 'kN·m', '-ME'), N('M1', 'Flector en x = 1 m', 'kN·m', 'R*x1-ME')],
  c=[SEL('¿Dónde es máximo el flector?', ['En el empotramiento', 'En el extremo libre', 'Bajo la carga de 2 kN']), SEL('Cara traccionada', ['La superior', 'La inferior'])])
K(L, '4.1', dict(L=6, H=2, P=12),
  a=[N('V', 'Reacción en cada apoyo', 'kN', 'P/2')],
  b=[N('Fi', 'Esfuerzo en las barras inclinadas', 'kN', 'P/(2*sin(atan(H/(L/2))))'), SEL('Las barras inclinadas trabajan a…', TCS)],
  c=[N('Ft', 'Esfuerzo en el tirante AB', 'kN', 'Fi*cos(atan(H/(L/2)))'), SEL('El tirante trabaja a…', TCS, 1)])
K(L, '4.2', dict(L=2, H=1.5, P=6),
  a=[N('Fp', 'Esfuerzo en el puntal BC', 'kN', 'P*sqrt(L**2+H**2)/H'), SEL('El puntal trabaja a…', TCS)],
  b=[N('Ft', 'Esfuerzo en el tirante AC', 'kN', 'P*L/H'), SEL('El tirante trabaja a…', TCS, 1)],
  c=[N('HA', 'Fuerza horizontal en el anclaje A', 'kN', 'Ft')])
K(L, '4.3', dict(L=8, H=3, P=10),
  a=[N('V', 'Reacción en cada apoyo', 'kN', 'P/2')],
  b=[N('Fp', 'Esfuerzo en los pares (compresión)', 'kN', 'P*sqrt(H**2+(L/2)**2)/(2*H)'), N('Ft', 'Esfuerzo en el tirante (tracción)', 'kN', 'Fp*(L/2)/sqrt(H**2+(L/2)**2)')],
  c=[N('Fn', 'Esfuerzo en el pendolón', 'kN', '0', tol=0.05), SEL('El pendolón es…', ['Una barra nula con esta carga', 'Un tirante muy cargado', 'Un puntal a compresión'])])
K(L, '5.1', dict(d=16, F=25, L=3, E=210, se=275),
  a=[N('s', 'Tensión', 'MPa', 'F*1000/(pi*d**2/4)')], b=[N('dL', 'Alargamiento', 'mm', 's/(E*1000)*L*1000')], c=[N('n', 'Coeficiente de seguridad', '', 'se/s')])
K(L, '5.2', dict(se=355, n=2.5, F=60),
  a=[N('sadm', 'Tensión admisible', 'MPa', 'se/n')], b=[N('A', 'Área mínima', 'mm²', 'F*1000/sadm'), N('dmin', 'Diámetro mínimo', 'mm', 'sqrt(4*A/pi)')],
  c=[SEL('Diámetro comercial', ['El de 25 mm', 'El de 22 mm', 'El de 20 mm', 'El de 30 mm'])])
K(L, '5.3', dict(a=300, F=900, L=3, E=27, fck=25),
  a=[N('s', 'Tensión de compresión', 'MPa', 'F*1000/a**2')], b=[N('dL', 'Acortamiento', 'mm', 's/(E*1000)*L*1000')], c=[N('n', 'Coeficiente de seguridad', '', 'fck/s')])
K(L, '6.1', dict(b=60, h=180, L=3, P=4),
  a=[N('M', 'Flector máximo', 'kN·m', 'P*L/4')], b=[N('W', 'Módulo resistente de canto', 'cm³', 'b*h**2/6/1000'), N('s1', 'Tensión máxima de canto', 'MPa', 'M*1e6/(b*h**2/6)')],
  c=[N('s2', 'Tensión máxima tumbada', 'MPa', 'M*1e6/(h*b**2/6)'), SEL('¿Resiste tumbada?', ['No: supera la resistencia de la madera', 'Sí, con margen', 'Sí, justo en el límite'])])
K(L, '6.2', dict(q=10, L=5, se=275, n=1.5),
  a=[N('M', 'Flector máximo', 'kN·m', 'q*L**2/8')], b=[N('W', 'Módulo resistente mínimo', 'cm³', 'M*1e6/(se/n)/1000')],
  c=[SEL('Perfil elegido', ['IPE 200', 'IPE 180', 'IPE 160']), N('s', 'Tensión máxima con ese perfil', 'MPa', 'M*1e6/194000')])
K(L, '6.3', dict(d=40, L=2, E=210, F=20),
  a=[N('I', 'Momento de inercia', 'cm⁴', 'pi*d**4/64/1e4')], b=[N('Fcr', 'Carga crítica', 'kN', 'pi**2*E*1000*(pi*d**4/64)/(L*1000)**2/1000'), N('n', 'Coeficiente de seguridad a pandeo', '', 'Fcr/F')],
  c=[N('Fcr2', 'Carga crítica biempotrada', 'kN', '4*Fcr')])

# =================================================================== ELECTRÓNICA DIGITAL SECUENCIAL
L = 'digital-secuencial'
DIF = ['Sus salidas dependen de las entradas y del estado anterior: tiene memoria y realimentación', 'Sus salidas dependen solo de las entradas de ese instante',
       'Usa puertas NAND y NOR en lugar de AND y OR', 'Trabaja con señales analógicas']
K(L, '1.1', a=[SEL('¿Qué distingue a un circuito secuencial?', DIF)],
  b=[CHK('Circuitos secuenciales', [('Contador', 1), ('Registro de desplazamiento', 1), ('Biestable JK', 1), ('Decodificador', 0), ('Multiplexor', 0), ('Sumador completo', 0)])],
  c=[I('n', 'Biestables para un byte', 8)])
K(L, '1.2', a=[I('Q', 'Q después de cada combinación (seis bits)', 110011, raw='1 1 0 0 1 1')],
  b=[SEL('S = R = 1', ['Es la combinación prohibida: Q y Q̅ valen 0 y después el estado es imprevisible', 'El biestable bascula', 'Pone Q a 1', 'Mantiene el estado'])],
  c=[SEL('Entradas con puertas NAND', ['Activas a nivel bajo (S̅ y R̅): actúan con un 0', 'Activas a nivel alto, igual que con NOR', 'Síncronas, con reloj', 'No tiene entradas: oscila'])])
K(L, '1.3', a=[I('Q', 'Q después de cada flanco (cinco bits)', 10010, raw='1 0 0 1 0')],
  b=[SEL('De JK a T', ['Uniendo J y K, que pasan a ser la entrada T', 'Uniendo J con Q y K con Q̅', 'Poniendo J = 1 y K = 0', 'Quitando la entrada de reloj'])],
  c=[N('f', 'Frecuencia de Q', 'Hz', '1000')])
K(L, '2.1', a=[I('Q', 'Q después de cada flanco (ocho bits)', 11010011, raw='1 1 0 1 0 0 1 1')], b=[I('c', 'Cambios de Q', 5)],
  c=[SEL('Funcionamiento', ['Copia D en Q en cada flanco activo y lo mantiene hasta el siguiente', 'Invierte Q en cada flanco', 'Sigue a D en todo momento, sin reloj', 'Pone Q a 1 cuando D = 0'])])
K(L, '2.2', a=[I('Q', 'Q después de cada flanco de bajada (ocho bits)', 11010110, raw='1 1 0 1 0 1 1 0')], b=[SET('Flancos en los que bascula', [3, 4])],
  c=[SEL('Mantiene el estado con', ['J = K = 0', 'J = K = 1', 'J = 1 y K = 0', 'J = 0 y K = 1'])])
K(L, '2.3', a=[I('Q', 'Q después de cada flanco (ocho bits)', 10010111, raw='1 0 0 1 0 1 1 1')], b=[I('c', 'Cambios de Q', 5)],
  c=[SEL('Biestable T con un D', ['Con una XOR: D = T ⊕ Q', 'Con una AND: D = T·Q', 'Uniendo D con T directamente', 'Con una NOT: D = T̅'])])
K(L, '3.1', a=[I('M', 'Número de estados', 8), I('u', 'Último estado antes de volver a 0', 7)],
  b=[I('e', 'Estado tras 13 pulsos (decimal)', 5), I('b', 'Estado tras 13 pulsos (binario)', 101, raw='101')],
  c=[N('f0', 'Frecuencia de Q0', 'Hz', '2000'), N('f1', 'Frecuencia de Q1', 'Hz', '1000'), N('f2', 'Frecuencia de Q2', 'Hz', '500')])
K(L, '3.2', a=[I('n', 'Biestables', 4)],
  b=[I('d', 'Estado que se detecta (decimal)', 10), I('b', 'Estado que se detecta (binario)', 1010, raw='1010'), SET('Salidas que van a la NAND (sus números)', [1, 3])],
  c=[I('e', 'Estado tras 27 pulsos', 7), N('f', 'Frecuencia de Q3', 'Hz', '100')])
K(L, '3.3', a=[I('n', 'Biestables', 3), I('l', 'Estados sin usar', 2)],
  b=[SEL('J₂', ['J₂ = Q₁·Q₀', 'J₂ = Q₀', 'J₂ = Q₂·Q₁', 'J₂ = 1']), SEL('K₂', ['K₂ = Q₀', 'K₂ = Q₁·Q₀', 'K₂ = 1', 'K₂ = Q̅₀']),
     SEL('J₁', ['J₁ = Q̅₂·Q₀', 'J₁ = Q₀', 'J₁ = Q₂·Q₀', 'J₁ = Q̅₀']), SEL('K₁', ['K₁ = Q₀', 'K₁ = Q̅₂·Q₀', 'K₁ = 1', 'K₁ = Q₂'])],
  c=[N('f', 'Frecuencia de Q2', 'Hz', '100')])
K(L, '4.1', a=[I('s2', 'Q0Q1Q2Q3 tras el 2.º pulso', 1100, raw='1100'), I('s4', 'Q0Q1Q2Q3 tras el 4.º pulso', 1011, raw='1011')],
  b=[I('p', 'Pulsos para meter 4 bits', 4)],
  c=[SEL('Tipo de registro', ['Serie-paralelo (SIPO): entra en serie y se lee en paralelo', 'Paralelo-serie (PISO)', 'Paralelo-paralelo (PIPO)', 'Contador en anillo'])])
K(L, '4.2', a=[I('n', 'Estados del contador en anillo', 4), I('s', 'Contenido tras 6 pulsos', 10, raw='0010')],
  b=[I('n2', 'Estados del contador Johnson', 8), I('s2', 'Contenido tras 5 pulsos', 111, raw='0111')])
K(L, '4.3', a=[I('b', 'Contenido en binario', 1010, raw='1010'), I('d', 'Número en decimal', 10)],
  b=[I('b2', 'Contenido en binario', 100, raw='0100'), I('d2', 'Número en decimal', 4)],
  c=[I('d3', 'Número tras el primer desplazamiento hacia Q0', 5), I('d4', 'Número tras el segundo', 2)])
K(L, '5.1', a=[N('f0', 'Frecuencia de Q0', 'Hz', '4000'), N('f1', 'Frecuencia de Q1', 'Hz', '2000')],
  b=[I('s3', 'Q1Q0 tras 3 pulsos', 11, raw='11'), I('s6', 'Q1Q0 tras 6 pulsos', 10, raw='10')],
  c=[SEL('Sentido de la cuenta', ['Hacia arriba: Q1 cambia cuando Q0 pasa de 1 a 0', 'Hacia abajo: Q1 cambia cuando Q0 pasa de 0 a 1', 'No cuenta: los dos biestables cambian a la vez'])])
K(L, '5.2', a=[SEL('Valor de D', ['T = 0: D = Q (mantiene); T = 1: D = Q̅ (cambia)', 'T = 0: D = 0; T = 1: D = 1', 'T = 0: D = Q̅; T = 1: D = Q', 'D = T siempre'])],
  b=[I('Q', 'Q después de cada flanco (seis bits)', 100110, raw='1 0 0 1 1 0')],
  c=[SEL('Equivale a', ['Un biestable T', 'Un biestable D', 'Un biestable RS', 'Un latch por nivel'])])
K(L, '5.3', a=[I('F', 'F después de cada flanco (siete bits)', 100110, raw='0 1 0 0 1 1 0')], b=[I('n', 'Veces con F = 1', 3)],
  c=[SEL('Tipo de circuito', ['Secuencial: F depende también de los valores anteriores de A', 'Combinacional: F depende solo de A', 'Combinacional, porque tiene una puerta AND'])])
K(L, '6.1', a=[I('e', 'Estados', 4), I('b', 'Biestables', 2)],
  b=[I('Z', 'Z después de cada pulso (siete bits)', 1010, raw='0 0 0 1 0 1 0'), I('d', 'Secuencias detectadas', 2)],
  c=[SEL('Ecuación de D₀', ['D₀ = X', 'D₀ = Q₀·X', 'D₀ = Q₁ ⊕ X', 'D₀ = X̅'])])
K(L, '6.2', a=[I('b', 'Biestables', 2), I('l', 'Códigos libres', 1)],
  b=[SEL('Color final', ['Rojo', 'Verde', 'Ámbar']), I('n', 'Pulsos en ámbar', 2)],
  c=[SEL('D₁', ['D₁ = Q₀', 'D₁ = Q₁', 'D₁ = P', 'D₁ = Q̅₀']), SEL('V', ['V = Q̅₁·Q̅₀', 'V = Q₁·Q₀', 'V = Q₀', 'V = Q̅₁'])])
K(L, '6.3', a=[I('e', 'Estados', 2), I('b', 'Biestables', 1)], b=[I('P', 'P después de cada pulso (seis bits)', 110110, raw='1 1 0 1 1 0')],
  c=[SEL('Ecuación del biestable D', ['D = Q ⊕ X', 'D = Q·X', 'D = X', 'D = Q̅']), SEL('Sin puertas', ['Un biestable T con T = X', 'Un biestable D con D = X', 'Un RS con S = X', 'Un JK con J = 1 y K = 0'])])

# =================================================================== SISTEMAS INFORMÁTICOS EMERGENTES (bloque E)
L = 'informaticos'
TIPOS_A = ['Supervisado', 'No supervisado', 'Semisupervisado', 'Por refuerzo']
K(L, '1.1', a=[SEL('Aprendizaje automático', ['Parte de la IA en la que un sistema aprende patrones a partir de datos, sin programar las reglas', 'Programa que sigue reglas escritas por expertos', 'Robot que imita los movimientos humanos', 'Búsqueda de información en Internet'])],
  b=[NAME('Tipo de aprendizaje', [['(1) Filtro de correo con ejemplos marcados', 'Supervisado'], ['(2) Agrupar al alumnado por los libros', 'No supervisado'], ['(3) Robot que gana y pierde puntos', 'Por refuerzo'], ['(4) Fotos: 300 con nombre y 30 000 sin nombre', 'Semisupervisado']], TIPOS_A)],
  c=[SEL('Qué recibe el robot', ['Recompensas y penalizaciones según el resultado de sus acciones', 'Ejemplos resueltos con la respuesta correcta', 'Datos sin etiquetar para agruparlos', 'Reglas escritas por el profesor'])])
K(L, '1.2', dict(tp=50, tn=120, fp=18, fn=12),
  a=[I('ac', 'Aciertos', 170), N('ex', 'Exactitud', '%', '100*(tp+tn)/(tp+tn+fp+fn)')], b=[N('se', 'Defectuosas detectadas', '%', '100*tp/(tp+fn)')],
  c=[SEL('Qué le pasa', ['Está sobreajustado: ha memorizado los datos de entrenamiento', 'Está perfectamente entrenado', 'Le faltan épocas de entrenamiento', 'Los datos de prueba están mal'])])
K(L, '1.3', a=[SEL('Aprendizaje profundo', ['Redes neuronales con muchas capas; destaca con imágenes, audio, vídeo y texto', 'Reglas escritas a mano; destaca con tablas pequeñas', 'Un único perceptrón; destaca con pocos datos', 'Búsqueda en bases de datos; destaca con texto ordenado'])],
  b=[I('np', 'Palabras de la frase', 6), I('nu', 'Palabras sin las vacías', 2), SEL('Intención', ['Matrícula', 'Horario', 'Becas', 'Biblioteca'])],
  c=[CHK('Aplicaciones del PLN', [['Traductores automáticos', 1], ['Asistentes de voz', 1], ['Análisis de opiniones en redes sociales', 1], ['Correctores ortográficos y gramaticales', 1], ['Cortafuegos de red', 0], ['Hojas de cálculo', 0], ['Contadores inteligentes de la luz', 0]])])
AMEN = ['Phishing', 'Ransomware', 'Denegación de servicio distribuida (DDoS)', 'Ingeniería social', 'Malware (troyano)']
K(L, '2.1', a=[NAME('Amenaza', [['(1) SMS de «Correos»', 'Phishing'], ['(2) Archivos cifrados y rescate', 'Ransomware'], ['(3) Web caída por miles de equipos', 'Denegación de servicio distribuida (DDoS)'], ['(4) Llamada fingiendo ser la jefa', 'Ingeniería social']], AMEN)],
  b=[SEL('Ransomware', ['Malware que cifra los archivos y pide un rescate; copias de seguridad desconectadas y actualizaciones', 'Correo que suplanta a un banco; borrar el correo', 'Saturar un servidor; comprar otro servidor', 'Programa que muestra anuncios; desinstalarlo'])],
  c=[SEL('DoS y DDoS', ['El DoS se lanza desde uno o pocos equipos; el DDoS, desde miles a la vez (botnet)', 'El DoS roba datos y el DDoS los cifra', 'El DDoS es un tipo de antivirus', 'Son lo mismo con distinto nombre'])])
HERR = ['Antivirus', 'Cortafuegos', 'Servidor proxy', 'Escáner de vulnerabilidades', 'Cifrado de extremo a extremo']
K(L, '2.2', a=[NAME('Qué hace', [['Detecta y elimina software malicioso', 'Antivirus'], ['Filtra el tráfico de red según reglas', 'Cortafuegos'], ['Hace de intermediario con Internet y oculta las direcciones internas', 'Servidor proxy'], ['Busca fallos conocidos antes que el atacante', 'Escáner de vulnerabilidades']], HERR)],
  b=[I('np', 'Conexiones que pasan', 3)],
  c=[SEL('Ventaja', ['Solo el emisor y el receptor pueden leer el mensaje: el servidor ve datos ilegibles', 'El mensaje llega más rápido', 'El servidor puede revisar el contenido para filtrar virus', 'No hace falta contraseña'])])
K(L, '2.3', dict(N=36, L=8, v=1e10),
  a=[N('c', 'Contraseñas distintas', '', 'N**L'), N('b', 'Entropía (bits)', '', 'L*log(N)/log(2)')], b=[N('t', 'Tiempo máximo', 's', 'c/v'), SEL('Qué aumenta más el tiempo', ['Hacerla más larga', 'Añadir un número al final', 'Poner la primera letra en mayúscula'])],
  c=[SEL('PAU con clave 3', ['SDX', 'RCV', 'SCX', 'QBV']), SEL('Por qué no es seguro', ['Solo hay 27 claves y conserva las frecuencias de las letras', 'La clave es demasiado larga', 'No se puede descifrar', 'Usa números primos pequeños'])])
UVES = ['Volumen', 'Velocidad', 'Variedad', 'Veracidad', 'Valor']
K(L, '3.1', a=[CHK('Las cinco V', [['Volumen', 1], ['Velocidad', 1], ['Variedad', 1], ['Veracidad', 1], ['Valor', 1], ['Visibilidad', 0], ['Versatilidad', 0], ['Voltaje', 0]])],
  b=[NAME('V de cada situación', [['(1) Miles de lecturas por segundo', 'Velocidad'], ['(2) Contadores que envían ceros', 'Veracidad'], ['(3) Números, fotos y partes escritos', 'Variedad'], ['(4) Varios petabytes', 'Volumen'], ['(5) Ajustar la producción', 'Valor']], UVES)])
K(L, '3.2', dict(n=20000, f=4, b=80),
  a=[I('l', 'Lecturas al día', 1920000, raw='1 920 000'), N('V', 'Volumen en un año', 'GB', 'n*f*24*365*b/1e9')], b=[N('t', 'Tiempo de descarga', 's', 'V*8000/100')],
  c=[SEL('Por qué es IoT', ['Son objetos con sensor y conexión que envían datos sin intervención humana', 'Porque usan inteligencia artificial', 'Porque están en una base de datos centralizada', 'Porque los lee una persona cada mes'])])
K(L, '3.3', dict(s=13.5),
  a=[N('m', 'Media', 'kWh', 's/6'), N('mx', 'Máximo', 'kWh', '3.6')], b=[N('m2', 'Media sin el error', 'kWh', 's/5'), SEL('V', ['Veracidad', 'Velocidad', 'Volumen', 'Variedad'])],
  c=[SEL('Interpretación', ['Relación inversa fuerte, pero una correlación sola no demuestra la causa', 'Relación directa débil', 'Demuestra que el frío causa el consumo', 'No hay ninguna relación'])])
K(L, '4.1', a=[SEL('Diferencia', ['Centralizada: todo en un servidor; distribuida: datos repartidos en varios nodos en red que funcionan como una sola', 'Centralizada: en la nube; distribuida: en papel', 'Son lo mismo con más ordenadores', 'Distribuida: cada nodo es una base de datos independiente sin relación'])],
  b=[CHK('Ventajas de la distribuida', [['Si cae un nodo, el resto sigue funcionando', 1], ['Consultas locales más rápidas', 1], ['Se puede crecer añadiendo nodos', 1], ['Es más sencilla de administrar', 0], ['No necesita red', 0], ['Nunca tiene datos desactualizados', 0]])],
  c=[SEL('Inconveniente', ['Es más compleja: coordinar nodos y mantener iguales las copias', 'Tiene un único punto de fallo', 'No se puede consultar desde lejos', 'No admite tablas'])])
K(L, '4.2', dict(nT=2000, nt=6000, by=250),
  a=[I('f', 'Filas en Toledo', 2000, raw='2000'), N('kT', 'Ocupan', 'kB', 'nT*by/1000')], b=[N('kC', 'kB en Ciudad Real', 'kB', 'nt*by*0.6/1000')],
  c=[SEL('Nivel de transparencia', ['Transparencia de localización', 'Transparencia de fragmentación', 'Transparencia de correspondencia local', 'No hay transparencia'])])
K(L, '4.3', a=[I('tw', 'Caídas al escribir', 2), I('tr', 'Caídas al leer', 3)],
  b=[SEL('¿Último dato siempre?', ['No, porque W + R no es mayor que N', 'Sí, porque W + R = N', 'Sí, porque W > R']), I('R', 'R mínimo', 3)], c=[I('u', 'Una vez de cada', 3200000, raw='3 200 000')])
# =================================================================== PROYECTOS DE INVESTIGACIÓN Y DESARROLLO (bloque A)
L = 'proyectos'
K(L, '1.1', a=[CHK('Estrategias', [['Metas y roles claros', 1], ['Comunicación abierta', 1], ['Resolución constructiva de conflictos', 1], ['Reconocer los logros', 1], ['Que decida siempre la misma persona', 0], ['Evitar hablar de los problemas', 0], ['Buscar culpables cuando algo falla', 0]])],
  b=[SEL('Desacuerdo', ['Hablarlo pronto, con hechos y criterios, probar los diseños y decidir con datos', 'Votar sin hablarlo', 'Que decida quien más insista', 'Dejar cada uno su diseño'])],
  c=[SEL('Ante el fallo', ['Verlo como aprendizaje, sin culpables, y analizarlo en una retrospectiva', 'Buscar al responsable', 'Empezar de cero sin analizar', 'Ocultarlo al profesorado'])])
M6 = ['Método', 'Máquina', 'Material', 'Mano de obra', 'Medición', 'Medio ambiente']
K(L, '1.2', a=[CHK('Normas de la tormenta de ideas', [['No se critican las ideas mientras se generan', 1], ['Cuantas más ideas, mejor', 1], ['Se pueden mejorar las ideas de otros', 1], ['Al final se agrupan y se eligen', 1], ['Solo habla quien coordina', 0], ['Se elige la primera idea', 0]])],
  b=[NAME('Categoría (6 M)', [['(1) Cama mal nivelada', 'Máquina'], ['(2) Filamento con humedad', 'Material'], ['(3) Corrientes de aire frío', 'Medio ambiente'], ['(4) Altura de la boquilla a ojo', 'Medición']], M6)],
  c=[SEL('Ishikawa', ['Diagrama causa-efecto: el problema en la cabeza y las causas en espinas por categorías', 'Diagrama de barras de las tareas en el tiempo', 'Tablero con columnas por hacer, en curso y hecho', 'Mapa de lo que piensa y siente el usuario'])])
K(L, '1.3', a=[N('k1', 'KR1', '', '(82-40)/(100-40)'), N('k2', 'KR2', '', '(9-6)/(20-6)'), N('k3', 'KR3', '', '150/150'), N('o', 'Objetivo', '', '(k1+k2+k3)/3')],
  b=[SEL('¿Conseguido?', ['No del todo: la media no llega a 0,7', 'Sí, porque supera 0,5', 'Sí, porque el KR3 está al 100 %', 'No, porque no llega a 1'])],
  c=[CHK('Zonas del mapa de empatía', [['Qué piensa y siente', 1], ['Qué ve', 1], ['Qué oye', 1], ['Qué dice y hace', 1], ['Esfuerzos y resultados', 1], ['Cuánto cobra', 0], ['Qué notas saca', 0]])])
PRINC = ['Colaboración', 'Retroalimentación continua', 'Adaptabilidad', 'Autoorganización', 'Mejora continua']
K(L, '2.1', a=[CHK('Principios ágiles', [['Colaboración', 1], ['Retroalimentación continua', 1], ['Adaptabilidad', 1], ['Autoorganización', 1], ['Mejora continua', 1], ['Planificación cerrada', 0], ['Entrega única al final', 0]])],
  b=[SEL('Diferencia con la cascada', ['En cascada se planifica todo al principio y se entrega al final; en ágil, ciclos cortos con entregas y cambios aceptados', 'La cascada es más rápida siempre', 'En ágil no se planifica nada', 'Son lo mismo'])],
  c=[NAME('Principio', [['Prueba cada dos semanas', 'Retroalimentación continua'], ['El equipo decide quién hace qué', 'Autoorganización'], ['Reordena ante el cambio de horarios', 'Adaptabilidad']], PRINC)])
K(L, '2.2', dict(w=9, t=3),
  a=[SEL('Límite WIP', ['Número máximo de tareas en curso a la vez', 'Duración de cada sprint', 'Número de personas del equipo', 'Presupuesto del proyecto'])],
  b=[N('lt', 'Plazo medio (semanas)', '', 'w/t'), N('lt2', 'Con la mitad de WIP (semanas)', '', 'w/2/t')],
  c=[SEL('Por qué', ['El trabajo se reparte entre más tareas y se pierde tiempo al cambiar de una a otra', 'Porque hay menos personas', 'Porque las tareas son más largas', 'No es cierto: cuantas más, antes acaba cada una'])])
ROLES = ['Propietario del producto', 'Scrum Master', 'Desarrolladores']
K(L, '2.3', dict(P=140, v=25, C=30, d=4, D=10),
  a=[NAME('Rol', [['Ordena la pila del producto', 'Propietario del producto'], ['Facilita el método y elimina obstáculos', 'Scrum Master'], ['Construyen el producto', 'Desarrolladores']], ROLES)],
  b=[I('n', 'Sprints', 6), I('s', 'Semanas', 12)], c=[N('id', 'Puntos ideales', '', 'C*(1-d/D)'), N('r', 'Retraso (puntos)', '', '24-id')])
K(L, '3.1', a=[I('T', 'Duración (días)', 14), SEL('Camino crítico', ['A–B–D–E–G–H', 'A–C–E–G–H', 'A–B–F–G–H', 'A–B–D–E–F–G–H'])],
  b=[I('hc', 'Holgura de C (días)', 1), I('hf', 'Holgura de F (días)', 1)], c=[I('T2', 'Nueva duración (días)', 16)])
K(L, '3.2', a=[I('T', 'Duración (días)', 11)], b=[I('h', 'Holgura de D (días)', 5)],
  c=[SEL('Gantt', ['Barras de cada actividad sobre un eje de tiempo: qué se hace cada día y qué se solapa', 'Red de causas de un problema', 'Tablero de tareas por columnas', 'Lista de historias de usuario'])])
K(L, '3.3', a=[N('tb', 'tₑ de B (días)', '', '(3+4*5+13)/6'), N('Te', 'Duración esperada (días)', '', '4+tb+2')], b=[N('s', 'σ del proyecto (días)', '', 'sqrt(((6-2)/6)**2+((13-3)/6)**2+((3-1)/6)**2)')],
  c=[N('P', 'Probabilidad', '%', '86.32')])
DOCS = ['Memoria', 'Planos', 'Pliego de condiciones', 'Presupuesto']
K(L, '4.1', a=[NAME('Documento', [['(1) Vistas acotadas de la caja', 'Planos'], ['(2) Protección IP65 y normas', 'Pliego de condiciones'], ['(3) Alternativas y solución elegida', 'Memoria'], ['(4) Unidades y precios', 'Presupuesto']], DOCS)],
  b=[CHK('Apartados de la memoria', [['Objeto y necesidad', 1], ['Estudio de alternativas', 1], ['Descripción del funcionamiento', 1], ['Cálculos justificativos', 1], ['Vistas acotadas', 0], ['Precios unitarios', 0]])],
  c=[CHK('Anexos', [['Código del programa', 1], ['Hojas de características', 1], ['Manual de uso y mantenimiento', 1], ['Cálculos detallados', 1], ['Objeto del proyecto', 0], ['Resumen del presupuesto', 0]])])
K(L, '4.2', dict(pem=160.7), a=[N('pem', 'PEM', '€', '24.5+3*6.9+15.9+9.6+6*15')], b=[N('gg', 'Gastos generales', '€', '0.13*pem'), N('bi', 'Beneficio industrial', '€', '0.06*pem'), N('pec', 'PEC', '€', 'pem+gg+bi')],
  c=[N('iva', 'IVA', '€', '0.21*pec'), N('tot', 'Total', '€', 'pec+iva')])
K(L, '4.3', a=[SEL('Referencia UNE-ISO 690', ['GARCÍA LÓPEZ, Ana María. Proyectos de electrónica con Arduino. 2.ª ed. Barcelona: Marcombo, 2023.', 'Ana María García López (2023). Proyectos de electrónica con Arduino.', 'Proyectos de electrónica con Arduino, Marcombo, García.', 'García, A. Arduino. 2023. Barcelona.'])],
  b=[SEL('Cita APA', ['(García López, 2023)', '[1]', '(Marcombo, 2023)', '(Proyectos de electrónica con Arduino)'])],
  c=[CHK('CC BY-NC-SA permite', [['Copiar y distribuir citando a los autores', 1], ['Adaptar la obra', 1], ['Las obras derivadas llevan la misma licencia', 1], ['Usarla con fines comerciales', 0], ['Publicarla sin citar a los autores', 0]])])
# =================================================================== TECNOLOGÍA SOSTENIBLE (bloque G)
L = 'sostenible'
K(L, '1.1', a=[N('h', 'Huella de fabricación', 'kg', '0.35*6+3*0.15')], b=[N('l', 'Huella de cada lavado', 'g', '0.01*0.15*1000')], c=[N('n', 'Rellenos para compensar', '', '2550/(50-1.5)', tol=1)])
K(L, '1.2', a=[N('E1', 'Energía con fluorescentes', 'kWh', '20*36*8*180/1000'), N('E2', 'Energía con LED', 'kWh', '20*18*8*180/1000')], b=[N('co', 'CO₂e evitado al año', 'kg', '(E1-E2)*0.15')], c=[N('pb', 'Amortización (años)', '', '20*8/((E1-E2)*0.2)')])
K(L, '1.3', a=[SEL('ACV y unidad funcional', ['El ACV estudia todas las fases de la vida del producto; la unidad funcional es la función que cumple, medida igual para comparar', 'El ACV mide solo la fabricación; la unidad funcional es el peso', 'El ACV calcula el precio; la unidad funcional es el número de piezas', 'Son lo mismo'])],
  b=[N('ah', 'Ahorro por pieza', 'kg', '2*(11-0.6)'), N('pc', 'Porcentaje', '%', '100*(1-0.6/11)')], c=[N('tb', 'Barco', 'kg', '1*9000*0.015'), N('ta', 'Avión', 'kg', '1*9000*0.8')])
K(L, '2.1', a=[SEL('EIA', ['Procedimiento previo a autorizar un proyecto para identificar, valorar y corregir sus efectos; el promotor redacta el estudio de impacto ambiental', 'Inspección después de construir; el ayuntamiento redacta un acta', 'Plan de urbanismo; el promotor redacta el plan', 'Licencia de obras; la redacta el constructor'])],
  b=[CHK('Contenido del estudio', [['Descripción del proyecto', 1], ['Alternativas, incluida la de no hacerlo', 1], ['Inventario ambiental', 1], ['Identificación y valoración de impactos', 1], ['Medidas preventivas, correctoras y compensatorias', 1], ['Programa de vigilancia ambiental', 1], ['Presupuesto de publicidad', 0], ['Lista de clientes', 0]])],
  c=[SEL('Ordinaria y simplificada', ['La ordinaria, para efectos más significativos, termina con la declaración de impacto ambiental; la simplificada, con un informe de impacto ambiental', 'La simplificada no tiene ningún documento', 'La ordinaria es para planes y la simplificada para proyectos', 'Son iguales'])])
K(L, '2.2', a=[NAME('Evaluación', [['(1) Plan de ordenación municipal', 'EAE'], ['(2) Polideportivo', 'EIA'], ['(3) Plan de movilidad urbana', 'EAE'], ['(4) Depuradora', 'EIA']], ['EIA', 'EAE'])],
  b=[SEL('Diferencias', ['La EAE evalúa planes y programas, antes y de forma global; la EIA, proyectos concretos', 'La EIA es para planes y la EAE para proyectos', 'La EAE se hace después de construir', 'No hay diferencias'])],
  c=[NAME('Documento final', [['EIA ordinaria', 'Declaración de impacto ambiental'], ['EAE ordinaria', 'Declaración ambiental estratégica']], ['Declaración de impacto ambiental', 'Declaración ambiental estratégica', 'Informe de impacto ambiental', 'Informe ambiental estratégico'])])
K(L, '2.3', a=[NAME('Tipo de impacto', [['(1) Reduce el CO₂', 'Ambiental positivo'], ['(2) Mortalidad de aves', 'Ambiental negativo'], ['(3) Empleo e ingresos', 'Social positivo'], ['(4) Impacto visual y ruido', 'Social negativo']], ['Ambiental positivo', 'Ambiental negativo', 'Social positivo', 'Social negativo'])],
  b=[NAME('Medida', [['(A) Evitar los corredores de aves', 'Preventiva'], ['(B) Parar en el paso de aves', 'Correctora'], ['(C) Restaurar un humedal', 'Compensatoria']], ['Preventiva', 'Correctora', 'Compensatoria'])],
  c=[CHK('ODS a los que contribuye', [['7 · Energía asequible y no contaminante', 1], ['13 · Acción por el clima', 1], ['8 · Trabajo decente y crecimiento económico', 1], ['14 · Vida submarina', 0], ['2 · Hambre cero', 0], ['5 · Igualdad de género', 0]])])
K(L, '3.1', a=[I('c1', 'Construcción', -44), I('c2', 'Funcionamiento', 19), I('c3', 'Desmantelamiento', 4)],
  b=[I('r1', 'Ruido', -38), I('r2', 'Suelo', -24), I('r3', 'Empleo', 41), SEL('Más perjudicado', ['Ruido', 'Suelo', 'Empleo'])],
  c=[I('t', 'Balance', -21), SEL('Medidas', ['En la construcción: ruido y ocupación del suelo', 'En el funcionamiento', 'En el empleo', 'No hacen falta'])])
K(L, '3.2', a=[I('I', '|I|', 36)], b=[SEL('Categoría', ['Moderado', 'Compatible', 'Severo', 'Crítico'])], c=[I('I2', '|I| con las pantallas', 29)])
K(L, '3.3', a=[NAME('Tipo', [['(1) Ruido de la maquinaria', 'Temporal y reversible'], ['(2) Bosque de ribera inundado', 'Permanente e irreversible'], ['(3) Mosquitos por el cambio de clima', 'Indirecto'], ['(4) Vertidos concentrados', 'Sinérgico']], ['Temporal y reversible', 'Permanente e irreversible', 'Indirecto', 'Sinérgico'])],
  b=[SEL('Directo e indirecto', ['El directo lo produce la acción misma; el indirecto es consecuencia de otro efecto', 'El directo es positivo y el indirecto negativo', 'El directo dura poco y el indirecto mucho', 'Son lo mismo'])],
  c=[CHK('Medidas bien clasificadas', [['Preventiva: elegir otro emplazamiento', 1], ['Correctora: depurar los vertidos del pueblo', 1], ['Compensatoria: replantar un bosque de ribera en otro tramo', 1], ['Preventiva: replantar después de inundar', 0], ['Compensatoria: trabajar fuera de las horas de descanso', 0]])])

# =================================================================== COMPROBACIONES
FN = dict(sqrt=sqrt, pi=pi, log=log, exp=exp, cos=cos, sin=sin, acos=acos, floor=floor, radians=radians, degrees=degrees, abs=abs, min=min, max=max, tan=tan, atan=atan)
NUM = re.compile(r'[−-]?\d{1,3}(?:[   ]\d{3})+(?:,\d+)?|[−-]?\d+(?:,\d+)?')
def nums(text):
    out = []
    for m in NUM.finditer(text):
        s = m.group(0).replace('−', '-').replace(' ', '').replace(' ', '').replace(' ', '').replace(',', '.')
        try: out.append(float(s))
        except ValueError: pass
    # potencias de diez escritas como 1,684·10⁻³
    for m in re.finditer(r'([\d,]+)·10([⁻]?)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)', text):
        e = int(''.join(str('⁰¹²³⁴⁵⁶⁷⁸⁹'.index(c)) for c in m.group(3))) * (-1 if m.group(2) else 1)
        out.append(float(m.group(1).replace(',', '.')) * 10 ** e)
    return out
def pyexpr(s): return s.replace('^', '**')

data = json.loads(subprocess.run(['node', os.path.join(ROOT, 'tools', 'pau_data.js'), os.path.join(ROOT, 'src', 'tei2'), '--sin-claves', '--todos'],
                                 capture_output=True, text=True, check=True).stdout)
errs, checked = [], 0
for lab, L_ in data['labs'].items():
    for g in L_['groups']:
        for p in g['p']:
            k = KEYS.get(lab, {}).get(p['id'])
            if not k: errs.append(f'{lab} {p["id"]}: sin clave'); continue
            letters = [pt['l'] for pt in p['parts']]
            if sorted(k['p']) != sorted(letters): errs.append(f'{lab} {p["id"]}: apartados {letters} y claves {sorted(k["p"])}')
            sol = re.sub(r'<[^>]+>', ' ', re.sub(r'<svg[\s\S]*?</svg>', '', p['sol'])).replace('&lt;', '<').replace('&gt;', '>')
            # trozo de la solución de cada apartado: «a) …», «b) …» en orden (una «a)» dentro de una fórmula no cuenta)
            pos, want = [], 0
            for m in re.finditer(r'(?:^|\s)([a-e])\)\s', sol):
                if want < len(letters) and m.group(1) == letters[want]: pos.append((m.group(1), m.end())); want += 1
            segs = {l: sol[e:(pos[i + 1][1] - 3 if i + 1 < len(pos) else len(sol))] for i, (l, e) in enumerate(pos)}
            ns = dict(FN, **k['d']); exprs = {}
            for l in letters:
                for f in k['p'].get(l, []):
                    if f['t'] == 'expr':
                        exprs[f['n']] = f['a']
                    if f['t'] == 'num':
                        if 'ev' in f: v = eval(pyexpr(exprs[f['ev']]), dict(f['at']))
                        else: v = eval(f['f'], dict(ns))
                        ns[f['n']] = v
                        cand = nums(segs.get(l, '')) or nums(sol)
                        if 'raw' in f and f['raw'] not in segs.get(l, ''): errs.append(f'{lab} {p["id"]}{l} {f["n"]}: «{f["raw"]}» no aparece en la solución')
                        okv = ('raw' in f and f['raw'] in segs.get(l, '')) or any(abs(abs(c) - abs(v)) <= max(0.011 * abs(v), 0.006, f.get('tol', 0) or 0) for c in cand)
                        if not okv: errs.append(f'{lab} {p["id"]}{l} {f["n"]} = {v:.6g} no aparece en la solución: {segs.get(l, "")[:120]}')
                        checked += 1
                    if f['t'] == 'set':
                        for v in f['a']:
                            if not any(abs(c - v) <= 0.011 * abs(v) + 0.006 for c in nums(segs.get(l, ''))): errs.append(f'{lab} {p["id"]}{l} polo {v} no aparece')
                        checked += 1
                    if f['t'] == 'name':
                        for tag, a in f['it']:
                            if a not in f['o']: errs.append(f'{lab} {p["id"]}{l}: «{a}» no está en el catálogo')
                    if f['t'] == 'sel' and not 0 <= f['a'] < len(f['o']): errs.append(f'{lab} {p["id"]}{l}: índice de SEL')
                    if f['t'] == 'chk' and not any(v for _, v in f['o']): errs.append(f'{lab} {p["id"]}{l}: CHK sin verdaderas')
                    if f['t'] == 'num' and f.get('u') and f['u'] not in [u[0] for u in UNITS[f['m']]]: errs.append(f'{lab} {p["id"]}{l}: unidad {f["u"]} fuera de {f["m"]}')
for lab, ks in KEYS.items():
    for id_ in ks:
        if not any(p['id'] == id_ for g in data['labs'][lab]['groups'] for p in g['p']): errs.append(f'{lab} {id_}: clave sin problema')
if errs:
    print('\n'.join(errs)); sys.exit(1)
out = {'units': UNITS, 'wrong': WRONG, 'keys': KEYS}
open(OUT, 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
print(f'{sum(len(v) for v in KEYS.values())} problemas, {checked} resultados numéricos comprobados con las soluciones → {os.path.relpath(OUT, ROOT)}')
