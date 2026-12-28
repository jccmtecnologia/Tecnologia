"""Intérprete pequeño de texto estructurado (ST, IEC 61131-3), solo para las pruebas del banco de programación.
Está escrito a partir de la norma, no del generador, y se niega a ejecutar lo que no conoce. Cubre: PROGRAM, VAR/VAR_INPUT/VAR_OUTPUT, BOOL, INT (16 bits),
TON, CASE, IF/ELSE, asignación, + - * comparaciones, AND, OR, NOT, T#<n>s y T#1s * entero. No sustituye a un compilador ni a un autómata."""
import re
TOK = re.compile(r'\s+|\(\*.*?\*\)|(T#\d+s|:=|[A-Za-z_]\w*|\d+|<=|>=|<>|[:;,()<>=+\-*.])', re.S)
RESERVADAS = {'PROGRAM', 'END_PROGRAM', 'VAR', 'VAR_INPUT', 'VAR_OUTPUT', 'END_VAR', 'BOOL', 'INT', 'TON', 'CASE', 'OF', 'END_CASE', 'IF', 'THEN', 'ELSE', 'END_IF', 'TRUE', 'FALSE', 'NOT', 'AND', 'OR'}
class ErrorST(Exception): pass

class ST:
    def __init__(self, texto):
        self.t, i = [], 0
        while i < len(texto):
            m = TOK.match(texto, i)
            if not m: raise ErrorST(f'carácter no válido: {texto[i:i + 20]!r}')
            if m.group(1): self.t.append(m.group(1))
            i = m.end()
        self.i = 0; self.tipo = {}; self.v = {}; self.entradas, self.salidas = set(), set()
        self.pide('PROGRAM'); self.nombre = self.ident()
        while self.ve() in ('VAR', 'VAR_INPUT', 'VAR_OUTPUT'): self.declara()
        self.cuerpo = self.lista({'END_PROGRAM'}); self.pide('END_PROGRAM')
        if self.i != len(self.t): raise ErrorST('sobra texto tras END_PROGRAM')
        self.reloj = 0.0; self.hecho = []
    def ve(self): return self.t[self.i] if self.i < len(self.t) else ''
    def saca(self): self.i += 1; return self.t[self.i - 1] if self.i <= len(self.t) else ''
    def pide(self, x):
        y = self.saca()
        if y != x: raise ErrorST(f'se esperaba {x!r} y hay {y!r}')
    def ident(self):
        x = self.saca()
        if not re.fullmatch(r'[A-Za-z]\w*', x) or x.upper() in RESERVADAS: raise ErrorST(f'nombre no válido: {x!r}')
        return x.lower()
    def declara(self):
        clase = self.saca()
        while self.ve() != 'END_VAR':
            n = [self.ident()]
            while self.ve() == ',': self.saca(); n.append(self.ident())
            self.pide(':'); t = self.saca(); ini = {'BOOL': False, 'INT': 0, 'TON': None}
            if t not in ini: raise ErrorST(f'tipo no conocido: {t}')
            val = ini[t]
            if self.ve() == ':=': self.saca(); val = int(self.saca())
            self.pide(';')
            for x in n:
                if x in self.tipo or x == self.nombre: raise ErrorST(f'nombre repetido: {x}')
                self.tipo[x] = t; self.v[x] = {'IN': False, 'desde': 0.0, 'Q': False, 'PT': 0} if t == 'TON' else val
                if clase == 'VAR_INPUT': self.entradas.add(x)
                if clase == 'VAR_OUTPUT': self.salidas.add(x)
        self.saca()
    def lista(self, fin):
        o = []
        while self.ve() not in fin and not (fin == {'CASO'} and (self.ve() == 'END_CASE' or (self.ve().isdigit() and self.t[self.i + 1] == ':'))):
            if not self.ve(): raise ErrorST('el programa acaba antes de tiempo')
            o.append(self.sentencia())
        return o
    def sentencia(self):
        x = self.ve()
        if x == ';': self.saca(); return ('nada',)
        if x == 'IF':
            self.saca(); c = self.expr('BOOL'); self.pide('THEN'); a = self.lista({'ELSE', 'END_IF'}); b = []
            if self.ve() == 'ELSE': self.saca(); b = self.lista({'END_IF'})
            self.pide('END_IF'); self.pide(';'); return ('si', c, a, b)
        if x == 'CASE':
            self.saca(); c = self.expr('INT'); self.pide('OF'); r = {}
            while self.ve() != 'END_CASE':
                n = int(self.saca()); self.pide(':')
                if n in r: raise ErrorST(f'caso repetido: {n}')
                r[n] = self.lista({'CASO'})
                if all(s[0] == 'nada' for s in r[n]): raise ErrorST(f'caso sin instrucciones: {n}')   # MATIEC lo rechaza
            self.saca(); self.pide(';'); return ('caso', c, r)
        n = self.ident()
        if n not in self.tipo: raise ErrorST(f'variable sin declarar: {n}')
        if self.tipo[n] == 'TON':
            self.pide('('); self.pide('IN'); self.pide(':='); e = self.expr('BOOL'); pt = None
            if self.ve() == ',':
                self.saca(); self.pide('PT'); self.pide(':='); m = re.fullmatch(r'T#(\d+)s', self.saca())
                if not m: raise ErrorST('tiempo no válido')
                pt = ('n', int(m.group(1)))
                if self.ve() == '*':
                    self.saca(); b, u = self.unario(); pt = ('*', pt, b)
                    if u != 'INT': raise ErrorST('un tiempo solo se multiplica por un entero')
            self.pide(')'); self.pide(';'); return ('ton', n, e, pt)
        if n in self.entradas: raise ErrorST(f'no se puede escribir en la entrada {n}')
        self.pide(':='); e = self.expr(self.tipo[n]); self.pide(';'); return ('pon', n, e)
    def expr(self, quiere):
        e, t = self.nivel(0)
        if t != quiere: raise ErrorST(f'se esperaba {quiere} y la expresión es {t}')
        return e
    NIVELES = (('OR',), ('AND',), ('=', '<>'), ('<', '>', '<=', '>='), ('+', '-'), ('*',))
    def nivel(self, n):                 # prioridades de la norma, de menor a mayor
        if n == len(self.NIVELES): return self.unario()
        e, t = self.nivel(n + 1)
        while self.ve() in self.NIVELES[n]:
            o = self.saca(); b, u = self.nivel(n + 1); pide = 'BOOL' if n < 2 else 'INT'
            if (t, u) != (pide, pide): raise ErrorST(f'{o} necesita dos datos {pide}')
            e, t = (o, e, b), 'BOOL' if n < 4 else 'INT'
        return e, t
    def unario(self):
        if self.ve() == 'NOT':
            self.saca()
            if self.ve() == 'NOT': raise ErrorST('NOT NOT necesita paréntesis')   # MATIEC lo rechaza
            e, t = self.unario()
            if t != 'BOOL': raise ErrorST('NOT necesita un BOOL')
            return ('NOT', e), t
        if self.ve() == '-':
            self.saca(); e, t = self.unario()
            if t != 'INT': raise ErrorST('el signo menos necesita un INT')
            return ('-', ('n', 0), e), t
        if self.ve() == '(':
            self.saca(); e, t = self.nivel(0); self.pide(')'); return e, t
        return self.dato()
    def dato(self):
        x = self.ve()
        if x.isdigit(): self.saca(); return ('n', int(x)), 'INT'
        if x in ('TRUE', 'FALSE'): self.saca(); return ('n', x == 'TRUE'), 'BOOL'
        n = self.ident()
        if n not in self.tipo: raise ErrorST(f'variable sin declarar: {n}')
        if self.tipo[n] == 'TON': self.pide('.'); self.pide('Q'); return ('q', n), 'BOOL'
        return ('v', n), self.tipo[n]
    def val(self, e):
        k = e[0]
        if k == 'AND': return self.val(e[1]) and self.val(e[2])
        if k == 'OR': return self.val(e[1]) or self.val(e[2])
        if k == 'n': return e[1]
        if k == 'v': return self.v[e[1]]
        if k == 'q': return self.v[e[1]]['Q']
        if k == 'NOT': return not self.val(e[1])
        a, b = self.val(e[1]), self.val(e[2])
        if k in ('<', '>', '<=', '>=', '=', '<>'): return {'<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b, '=': a == b, '<>': a != b}[k]
        return ((a + b if k == '+' else a - b if k == '-' else a * b) + 32768) % 65536 - 32768
    def corre(self, l):
        for s in l:
            k = s[0]
            if k == 'si': self.corre(s[2] if self.val(s[1]) else s[3])
            elif k == 'caso': self.corre(s[2].get(self.val(s[1]), []))
            elif k == 'pon': self.v[s[1]] = self.val(s[2]); self.hecho.append((s[1], self.v[s[1]]))
            elif k == 'ton':
                r, on = self.v[s[1]], self.val(s[2])
                if s[3] is not None: r['PT'] = self.val(s[3])
                if on and not r['IN']: r['desde'] = self.reloj
                elif not on and r['IN']: self.hecho.append(('fin', r['PT'], self.reloj - r['desde']))
                r['IN'] = on; r['Q'] = on and self.reloj - r['desde'] >= r['PT'] - 1e-9
    def ciclo(self, dt):
        """Una vuelta del autómata. Devuelve lo que se ha escrito, en orden."""
        self.hecho = []; self.corre(self.cuerpo); self.reloj += dt; return self.hecho
