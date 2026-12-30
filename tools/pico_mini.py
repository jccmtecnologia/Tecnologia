"""Sustituto pequeño del módulo «machine» de MicroPython, solo para las pruebas del banco de programación: los programas para Raspberry Pi Pico se
ejecutan con él en Python y, a mano, en MicroPython (ver herramientas/programacion/README.md). Está escrito a partir de la documentación de
MicroPython para la Pico, no del generador, y se niega a usar un pin que la placa no saca o de una forma que no admite.
Comprueba además que, cuando el programa dice «encender rojo» o «calefactor encendido», eso es lo que está encendido. No sustituye a una placa."""
GP = set(range(23)) | {26, 27, 28}                  # los que llegan a las patillas; el LED de la placa se pide por su nombre
LUCES = {'verde': 13, 'ambar': 14, 'rojo': 15}      # la conexión que explica la página
pines = {}; reloj = [0]; entrada = {'boton': None, 'sensor': 0}
class Pin:
    IN, OUT, PULL_UP, PULL_DOWN = 0, 1, 1, 2
    def __init__(self, n, modo=-1, tira=-1):
        if n != 'LED' and n not in GP: raise ValueError('pin %s' % n)
        if n in pines: raise ValueError('pin repetido %s' % n)
        self.n, self.modo, self.tira, self.v = n, modo, tira, 0; pines[n] = self
    def _pon(self, v):
        if self.modo != Pin.OUT: raise ValueError('el pin %s no es una salida' % self.n)
        self.v = v
    def on(self): self._pon(1)
    def off(self): self._pon(0)
    def value(self):
        if self.modo == Pin.OUT: return self.v
        if self.n != 2 or self.tira != Pin.PULL_UP: raise ValueError('entrada %s sin conectar' % self.n)
        return 0 if entrada['boton'] is not None and reloj[0] >= entrada['boton'] else 1
class ADC:
    def __init__(self, p):
        if p.n not in (26, 27, 28): raise ValueError('%s no es una entrada analógica' % p.n)
        self.p = p
    def read_u16(self): return entrada['sensor']
def sleep(s):
    if s < 0: raise ValueError('espera negativa')
    reloj[0] += s
def comprueba(t):
    q = [n for n in pines if pines[n].modo == Pin.OUT and pines[n].v]
    if t.startswith('encender ') and q != [LUCES[t[9:]]]: raise ValueError('%s, pero luce %s' % (t, q))
    if t.startswith('calefactor ') and q != (['LED'] if t == 'calefactor encendido' else []): raise ValueError('%s, pero luce %s' % (t, q))
def escribe(*a):
    print(*a); comprueba(' '.join([str(x) for x in a]))
def prepara(programa, boton=None, sensor=0):
    """El programa, listo para ejecutarse con este sustituto. Solo cambian el reloj y que cada «print» se comprueba."""
    return 'import pico_mini as _m\n_m.entrada.update({"boton": %r, "sensor": %r})\nprint = _m.escribe\n' % (boton, sensor) + programa.replace('from machine import', 'from pico_mini import').replace('from time import', 'from pico_mini import')
