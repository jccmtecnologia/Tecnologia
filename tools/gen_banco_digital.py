"""Banco de problemas tipo PAU de electrónica digital combinacional: genera src/tei2/digital-combinacional/banco.js.
Cada tabla de verdad se calcula aquí y cada simplificación se comprueba buscando, por fuerza bruta, la suma de productos
con menos términos y literales. Las figuras (circuitos y mapas) se dibujan en el navegador con FIG y LG."""
import json, os, itertools

P = {0.25: '0,25', 0.5: '0,5', 0.75: '0,75', 1: '1', 1.25: '1,25', 1.5: '1,5'}
OV = lambda x: f'<span class="ov">{x}</span>'
def tt(n, f):
    """f recibe los bits (primera variable = más peso) y devuelve 0/1"""
    return [int(bool(f(*[(k >> (n - 1 - j)) & 1 for j in range(n)]))) for k in range(2 ** n)]
def ones(t): return [k for k, v in enumerate(t) if v == 1]
def cubes(n):
    for m in range(2 ** n):
        for v in range(2 ** n):
            if v & ~m: continue
            yield (v, m)
has = lambda c, k: (k & c[1]) == (c[0] & c[1])
def minimal(n, on, dc=()):
    """(nº de términos, nº de literales) de la suma de productos mínima, por fuerza bruta"""
    off = [k for k in range(2 ** n) if k not in on and k not in dc]
    ok = [c for c in cubes(n) if not any(has(c, k) for k in off) and any(has(c, k) for k in on)]
    for size in range(1, 6):
        best = None
        for sel in itertools.combinations(ok, size):
            if all(any(has(c, k) for c in sel) for k in on):
                L = sum(bin(c[1]).count('1') for c in sel)
                best = L if best is None else min(best, L)
        if best is not None: return size, best
def check_expr(n, on, dc, g):
    """la expresión g (función de los bits) coincide con la función, salvo en las indiferencias"""
    t = tt(n, g)
    return all(t[k] == (1 if k in on else 0) for k in range(2 ** n) if k not in dc)

def prob(id_, t, enun, aps, sol, ojo=None, res='', fig=None):
    assert abs(sum(p for _, p in aps) - 2.5) < 1e-9, (id_, sum(p for _, p in aps))
    li = ''.join(f'<li>({P[p]} p) {a}</li>' for a, p in aps)
    h = (f'<details data-bp="{id_}"><summary>Problema {id_} · {t} <span class="pts">2,5 p</span></summary>'
         f'<p><b>Enunciado.</b> {enun}</p>' + ('@@FIG@@' if fig else '') + f'<ol type="a">{li}</ol><h4>Solución</h4><div class="eqb">{sol}</div>')
    if ojo: h += f'<div class="warn">⚠ {ojo}</div>'
    return {'id': id_, 't': t, 'html': h + '</details>', 'res': res, 'fig': fig}

B = []
# =============================================================== 1 · NUMERACIÓN
G = []
n = 213; assert bin(n)[2:] == '11010101' and format(n, 'X') == 'D5' and format(n, 'o') == '325'
assert int('2E', 16) == 46 and int('11011001', 2) == 217
G.append(prob('1.1', 'Conversiones de un registro',
    'Un registro de 8 bits de un microcontrolador guarda el número 213. En la documentación aparecen también los valores 2E₁₆ y 1101 1001₂.',
    [('Pasa 213 a binario por divisiones sucesivas.', .75), ('Pasa 213 a hexadecimal y a octal.', .75), ('Pasa 2E₁₆ y 1101 1001₂ a decimal.', 1)],
    'a) 213 ÷ 2 = 106 (resto 1); 106 ÷ 2 = 53 (0); 53 ÷ 2 = 26 (1); 26 ÷ 2 = 13 (0); 13 ÷ 2 = 6 (1); 6 ÷ 2 = 3 (0); 3 ÷ 2 = 1 (1); 1 ÷ 2 = 0 (1). Restos de abajo arriba: <b>11010101</b><br>'
    'b) Grupos de 4 bits: 1101 → D, 0101 → 5 ⇒ <b>D5₁₆</b> · grupos de 3 bits: 011 → 3, 010 → 2, 101 → 5 ⇒ <b>325₈</b><br>'
    'c) 2E₁₆ = 2·16 + 14 = <b>46</b> · 11011001₂ = 128 + 64 + 16 + 8 + 1 = <b>217</b>',
    ojo='Los restos se leen de abajo arriba; los grupos de bits se hacen desde la derecha.', res='11010101₂ = D5₁₆ = 325₈; 46; 217'))
assert format(59, 'b') == '111011' and int('873') == 873
G.append(prob('1.2', 'BCD y binario natural',
    'Un contador de piezas muestra el número 59 en dos displays. Para ello, el circuito lo codifica en BCD.',
    [('Escribe 59 en BCD y en binario natural.', .75), ('¿Cuántos bits necesita cada código?', .75),
     ('¿Qué número decimal representa el código BCD 1000 0111 0011? ¿Es válido en BCD el grupo 1010?', 1)],
    'a) BCD: 5 → 0101, 9 → 1001 ⇒ <b>0101 1001</b> · binario natural: 59 = 32 + 16 + 8 + 2 + 1 ⇒ <b>111011</b><br>'
    'b) BCD: 4 bits por cifra ⇒ <b>8</b> bits · binario natural: <b>6</b> bits (32 ≤ 59 &lt; 64)<br>'
    'c) 1000 → 8, 0111 → 7, 0011 → 3 ⇒ <b>873</b> · 1010 vale 10, que no es una cifra decimal: <b>no es válido</b> en BCD.',
    res='0101 1001 (BCD) y 111011; 8 y 6 bits; 873'))
a_, b_ = 0b10110110, 0b01011011
assert a_ == 182 and b_ == 91 and a_ + b_ == 273 and format(273, 'b') == '100010001'
G.append(prob('1.3', 'Suma binaria y desbordamiento',
    'La unidad aritmética de un procesador de 8 bits suma los registros 1011 0110₂ y 0101 1011₂.',
    [('Haz la suma en binario indicando los acarreos.', 1), ('Comprueba el resultado en decimal.', .75), ('¿Cabe el resultado en un registro de 8 bits? ¿Cuántos bits necesita?', .75)],
    'a) Columna a columna desde la derecha (1 + 1 = 0 y me llevo 1): 10110110 + 01011011 = <b>100010001</b><br>'
    'b) 10110110₂ = 182 · 01011011₂ = 91 ⇒ 182 + 91 = <b>273</b> ✓<br>'
    'c) <b>No</b>: con 8 bits el máximo es 255. El resultado necesita <b>9</b> bits: hay desbordamiento (el acarreo final se pierde).',
    res='100010001₂ = 273; 9 bits (desbordamiento)'))
B.append(('numeracion', 'Simulación 1 · Sistemas de numeración', 'Conversiones entre bases, BCD y suma binaria.', G))
# =============================================================== 2 · PUERTAS Y BOOLE
G = []
t21 = tt(3, lambda A, B, C: (A | B) & (1 - C)); assert ones(t21) == [2, 4, 6]
F21 = ('FIG.circuit({G:[{id:"a",type:"IN",ins:[],lbl:"A"},{id:"b",type:"IN",ins:[],lbl:"B"},{id:"c",type:"IN",ins:[],lbl:"C"},{id:"n",type:"NOT",ins:["c"]},'
       '{id:"o",type:"OR",ins:["a","b"]},{id:"f",type:"AND",ins:["o","n"]}],out:"f"},["A","B","C"],{lbl:"Circuito del problema"})')
G.append(prob('2.1', 'Función de un circuito',
    'Analiza el circuito de la figura.',
    [('Escribe la función F que realiza.', 1), ('Escribe su tabla de verdad e indica sus mintérminos.', 1), ('¿Cuánto vale F con A = 1, B = 0 y C = 1?', .5)],
    f'a) La OR da A + B, la NOT da {OV("C")} y la AND los multiplica: <b>F = (A + B)·{OV("C")}</b><br>'
    'b) F = 1 cuando C = 0 y A o B valen 1: filas 010, 100 y 110 ⇒ <b>F = Σm(2, 4, 6)</b><br>'
    f'c) C = 1 ⇒ {OV("C")} = 0 ⇒ <b>F = 0</b>',
    res='F = (A + B)·C̅ = Σm(2, 4, 6)', fig=(F21, 'Circuito del problema.')))
t22 = tt(2, lambda A, B: (A & B) | (A & (1 - B)) | ((1 - A) & B)); assert ones(t22) == [1, 2, 3] and t22 == tt(2, lambda A, B: A | B)
G.append(prob('2.2', 'Simplificación con el álgebra de Boole',
    f'Un circuito realiza la función F = A·B + A·{OV("B")} + {OV("A")}·B.',
    [('Simplifícala con el álgebra de Boole, indicando las propiedades que usas.', 1), ('Comprueba el resultado con la tabla de verdad e indica los mintérminos.', .75), ('¿Qué puerta única hace la misma función?', .75)],
    f'a) Sacando factor común A: A·(B + {OV("B")}) + {OV("A")}·B = A·1 + {OV("A")}·B = A + {OV("A")}·B = <b>A + B</b> (complemento, elemento neutro y A + {OV("A")}B = A + B)<br>'
    'b) F vale 0 solo con A = B = 0 ⇒ <b>F = Σm(1, 2, 3)</b>, igual que A + B ✓<br>'
    'c) Una puerta <b>OR</b> de dos entradas.',
    res='F = A + B (puerta OR)'))
t23 = tt(3, lambda A, B, C: (1 - (A & B)) ^ C); assert ones(t23) == [0, 2, 4, 7]
F23 = ('FIG.circuit({G:[{id:"a",type:"IN",ins:[],lbl:"A"},{id:"b",type:"IN",ins:[],lbl:"B"},{id:"c",type:"IN",ins:[],lbl:"C"},{id:"x",type:"NAND",ins:["a","b"]},'
       '{id:"f",type:"XOR",ins:["x","c"]}],out:"f"},["A","B","C"],{lbl:"Circuito del problema"})')
G.append(prob('2.3', 'Una NAND y una XOR',
    'En el circuito de la figura, la salida de una NAND con entradas A y B va a una XOR junto con C.',
    [('Escribe la expresión de F.', 1), ('Obtén su tabla de verdad y sus mintérminos.', 1), ('¿En cuántas filas vale F = 1?', .5)],
    f'a) <b>F = {OV("A·B")} ⊕ C</b><br>'
    f'b) {OV("A·B")} vale 1 salvo con A = B = 1. La XOR invierte ese valor cuando C = 1: filas 000, 010, 100 (C = 0, NAND = 1) y 111 (C = 1, NAND = 0) ⇒ <b>F = Σm(0, 2, 4, 7)</b><br>'
    'c) En <b>4</b> filas.',
    res='F = (A·B)̅ ⊕ C = Σm(0, 2, 4, 7)', fig=(F23, 'Circuito del problema.')))
B.append(('puertas', 'Simulación 2 · Puertas lógicas y álgebra de Boole', 'Análisis de circuitos, álgebra de Boole y tablas de verdad.', G))
# =============================================================== 3 · DEL ENUNCIADO A LA TABLA
G = []
t31 = tt(3, lambda A, B, C: (A & B) | (A & C) | (B & C)); assert ones(t31) == [3, 5, 6, 7] and minimal(3, [3, 5, 6, 7]) == (3, 6)
G.append(prob('3.1', 'Votación de un jurado',
    'Un jurado de tres miembros (A, B y C) vota pulsando un botón (1 = a favor). Una lámpara F se enciende si la propuesta se aprueba por mayoría.',
    [('Escribe la tabla de verdad y la función en primera forma canónica.', 1), ('Escribe la segunda forma canónica (maxtérminos).', .75), ('Simplifica la función con Karnaugh.', .75)],
    f'a) F = 1 si hay al menos dos unos: filas 3, 5, 6 y 7 ⇒ <b>F = Σm(3, 5, 6, 7)</b> = {OV("A")}BC + A{OV("B")}C + AB{OV("C")} + ABC<br>'
    f'b) Filas con F = 0: <b>F = ΠM(0, 1, 2, 4)</b> = (A + B + C)(A + B + {OV("C")})(A + {OV("B")} + C)({OV("A")} + B + C)<br>'
    'c) Tres parejas que se solapan en la casilla 7: <b>F = A·B + A·C + B·C</b>',
    res='Σm(3, 5, 6, 7); ΠM(0, 1, 2, 4); F = AB + AC + BC'))
t32 = tt(4, lambda A, B, C, D: A & B & (C | D)); assert ones(t32) == [13, 14, 15] and minimal(4, [13, 14, 15]) == (2, 6)
G.append(prob('3.2', 'Montacargas',
    'Un montacargas se pone en marcha (F = 1) si la puerta está cerrada (A = 1), la carga no supera el límite (B = 1) y se pulsa el botón de la planta baja (C = 1) o el de la planta alta (D = 1).',
    [('Escribe la función como suma de mintérminos.', 1), ('¿Cuántos maxtérminos tiene la segunda forma canónica?', .75), ('Simplifica la función.', .75)],
    'a) A = B = 1 y alguno de los pulsadores: filas 1101, 1110 y 1111 ⇒ <b>F = Σm(13, 14, 15)</b><br>'
    'b) Hay 16 filas y 3 con F = 1 ⇒ <b>13</b> maxtérminos<br>'
    'c) Dos parejas: 13–15 (A·B·D) y 14–15 (A·B·C) ⇒ <b>F = A·B·C + A·B·D</b> = A·B·(C + D)',
    res='Σm(13, 14, 15); F = ABC + ABD'))
on33, dc33 = [0, 1, 3], [4, 5]
assert check_expr(3, on33, dc33, lambda A, B, C: (1 - B) | ((1 - A) & C)) and minimal(3, on33, dc33) == (2, 3)
G.append(prob('3.3', 'Bomba de un depósito (con indiferencias)',
    'Un depósito tiene dos sensores: A (nivel alto) y B (nivel bajo), que valen 1 cuando el agua los moja, y un pulsador de llenado manual C. La bomba F se pone en marcha si el agua está por debajo del sensor de nivel bajo, o si se pulsa C y el depósito no está lleno.',
    [('Escribe la tabla de verdad e indica los mintérminos.', 1), ('¿Qué combinaciones son imposibles? Indícalas como indiferencias.', .5), ('Simplifica la función con Karnaugh usando las indiferencias.', 1)],
    'a) F = 1 con B = 0 (filas 0 y 1) y con C = 1, A = 0 (fila 3) ⇒ <b>F = Σm(0, 1, 3)</b><br>'
    'b) El sensor alto no puede estar mojado si el bajo no lo está (A = 1, B = 0): <b>d(4, 5)</b><br>'
    f'c) Con las X 4 y 5, las filas 0, 1, 4 y 5 forman un cuarteto ({OV("B")}) y las 1 y 3 una pareja ({OV("A")}·C) ⇒ <b>F = {OV("B")} + {OV("A")}·C</b>',
    ojo='Sin las indiferencias haría falta un término más.', res='Σm(0, 1, 3) + d(4, 5); F = B̅ + A̅·C'))
B.append(('tabla', 'Simulación 3 · Del enunciado a la tabla', 'Tablas de verdad desde un enunciado y formas canónicas.', G))
# =============================================================== 4 · KARNAUGH
G = []
on41 = [0, 2, 5, 7, 8, 10, 13, 15]; assert minimal(4, on41) == (2, 4) and check_expr(4, on41, [], lambda A, B, C, D: (B & D) | ((1 - B) & (1 - D)))
G.append(prob('4.1', 'Las cuatro esquinas',
    'Simplifica con un mapa de Karnaugh la función de cuatro variables F = Σm(0, 2, 5, 7, 8, 10, 13, 15), cuyo mapa es el de la figura.',
    [('Escribe la función simplificada.', 1.25), ('¿Cuántos grupos has hecho?', .5), ('¿Cuántos literales tiene la expresión?', .75)],
    f'a) Las cuatro esquinas (0, 2, 8, 10) son vecinas: B = 0 y D = 0 ⇒ {OV("B")}·{OV("D")}. El cuarteto central (5, 7, 13, 15): B = 1 y D = 1 ⇒ B·D. <b>F = B·D + {OV("B")}·{OV("D")}</b> (= {OV("B ⊕ D")})<br>'
    'b) <b>2</b> grupos de 4<br>c) <b>4</b> literales',
    res='F = BD + B̅D̅', fig=('FIG.kmap(4,["A","B","C","D"],(()=>{const t=Array(16).fill(0);[0,2,5,7,8,10,13,15].forEach(k=>t[k]=1);return t})(),{lbl:"Mapa del problema"})', 'Mapa de Karnaugh del problema.')))
on42, dc42 = [6, 7, 8, 9], list(range(10, 16))
assert minimal(4, on42, dc42) == (2, 3) and minimal(4, on42) == (2, 6) and check_expr(4, on42, dc42, lambda A, B, C, D: A | (B & C))
G.append(prob('4.2', 'Dígito BCD mayor o igual que 6',
    'Un circuito recibe un dígito en BCD (A es el bit de peso 8) y su salida F vale 1 si el dígito es 6 o más: F = Σm(6, 7, 8, 9) + d(10, 11, 12, 13, 14, 15).',
    [('Simplifica la función usando las indiferencias.', 1.25), ('¿Cuántos literales tendría la expresión mínima sin usar las indiferencias?', .75), ('¿Cuántos literales tiene con ellas?', .5)],
    f'a) Con las X, el 8 y el 9 entran en el octeto de A = 1, y el 6 y el 7 en el cuarteto 6, 7, 14, 15 (B·C) ⇒ <b>F = A + B·C</b><br>'
    f'b) Sin X: F = A·{OV("B")}·{OV("C")} + {OV("A")}·B·C ⇒ <b>6</b> literales<br>c) <b>3</b> literales',
    res='F = A + BC'))
on43 = [4, 8, 9, 12, 13, 14]
assert minimal(4, on43) == (3, 8) and check_expr(4, on43, [], lambda A, B, C, D: (A & (1 - C)) | (A & B & (1 - D)) | (B & (1 - C) & (1 - D)))
assert ones(tt(4, lambda A, B, C, D: int(2 * A + B > 2 * C + D))) == on43
G.append(prob('4.3', 'Comparador de dos números de dos bits',
    'F vale 1 si el número AB es mayor que el número CD (A y C son los bits de más peso).',
    [('Escribe la función como suma de mintérminos y simplifícala con Karnaugh.', 1.25), ('¿Cuántos términos tiene?', .5), ('¿Cuántos literales?', .75)],
    f'a) AB &gt; CD en las filas 4 (01 &gt; 00), 8, 9 (10 &gt; 00, 01) y 12, 13, 14 (11 &gt; 00, 01, 10) ⇒ F = Σm(4, 8, 9, 12, 13, 14) ⇒ <b>F = A·{OV("C")} + A·B·{OV("D")} + B·{OV("C")}·{OV("D")}</b><br>'
    'b) <b>3</b> términos, los tres esenciales<br>c) 2 + 3 + 3 = <b>8</b> literales',
    res='F = AC̅ + ABD̅ + BC̅D̅'))
B.append(('karnaugh', 'Simulación 4 · Mapas de Karnaugh', 'Simplificación con y sin indiferencias.', G))
# =============================================================== 5 · DISEÑO
G = []
on51 = ones(tt(3, lambda A, B, C: C & (A | B))); assert on51 == [3, 5, 7] and minimal(3, on51) == (2, 4)
G.append(prob('5.1', 'Alarma con puertas NAND',
    'La sirena F de una alarma suena si está conectada (C = 1) y hay abierta una puerta (A = 1) o una ventana (B = 1). Se quiere montar con un solo tipo de circuito integrado: puertas NAND.',
    [('Simplifica la función.', .75), ('¿Cuántas puertas NAND de dos entradas hacen falta?', 1), ('Escribe la expresión solo con NAND.', .75)],
    f'a) F = Σm(3, 5, 7) ⇒ <b>F = A·C + B·C</b><br>'
    f'b) Una NAND por producto y otra final: <b>3</b> NAND (no hay variables negadas)<br>'
    f'c) Doble negación y De Morgan: <b>F = {OV(OV("A·C") + "·" + OV("B·C"))}</b> = NAND(NAND(A, C), NAND(B, C))',
    res='F = AC + BC; 3 NAND'))
on52 = [1, 3, 5, 6, 7]; assert minimal(3, on52) == (2, 3) and check_expr(3, on52, [], lambda A, B, C: C | (A & B))
G.append(prob('5.2', 'Diseño con puertas de dos entradas',
    'Diseña la función F = Σm(1, 3, 5, 6, 7) de tres variables con puertas de dos entradas.',
    [('Simplifica la función con Karnaugh.', 1), ('¿Cuántas puertas de dos entradas hacen falta?', .75), ('¿Cuántas entradas de puerta tiene el circuito en total?', .75)],
    '<b>a)</b> Las filas impares (1, 3, 5, 7) forman un cuarteto: C. Las filas 6 y 7, una pareja: A·B ⇒ <b>F = C + A·B</b><br>'
    'b) Una AND (A·B) y una OR (con C): <b>2</b> puertas<br>c) 2 + 2 = <b>4</b> entradas'.replace('<b>a)</b>', 'a)'),
    res='F = C + AB; 2 puertas'))
on53 = ones(tt(3, lambda A, B, C: (A | B) & ((1 - A) | C))); assert on53 == [2, 3, 5, 7]
G.append(prob('5.3', 'Diseño solo con puertas NOR',
    f'Una función de tres variables es F = (A + B)·({OV("A")} + C). Se quiere montar solo con puertas NOR.',
    [('¿Cuántas puertas NOR hacen falta (las variables negadas también con NOR)?', 1), ('Escribe sus mintérminos.', .75), ('Escribe la expresión solo con NOR.', .75)],
    f'a) Una NOR por cada suma (A + B y {OV("A")} + C), otra para {OV("A")} (NOR con las entradas unidas) y la NOR final: <b>4</b> NOR<br>'
    f'b) F = 1 con A = 0 y B = 1 (filas 2 y 3) o con A = 1 y C = 1 (filas 5 y 7) ⇒ <b>F = Σm(2, 3, 5, 7)</b><br>'
    f'c) <b>F = {OV(OV("A + B") + " + " + OV(OV("A") + " + C"))}</b>',
    res='4 NOR; Σm(2, 3, 5, 7)'))
B.append(('diseno', 'Simulación 5 · Diseño con puertas', 'Circuitos con NAND, con NOR y con puertas de dos entradas.', G))
# =============================================================== 6 · BLOQUES (AMPLIACIÓN)
G = []
G.append(prob('6.1', 'Decodificador de 3 a 8 (ampliación)',
    'Un decodificador de 3 entradas (A₂A₁A₀) activa una de sus salidas Y₀ a Y₇.',
    [('¿Cuántas salidas tiene?', .75), ('¿Qué salida se activa con A₂A₁A₀ = 101?', .75), ('¿Cómo montarías F = Σm(1, 2, 4, 7) con el decodificador?', 1)],
    'a) 2³ = <b>8</b> salidas<br>b) 101₂ = 5 ⇒ se activa <b>Y₅</b><br>c) Cada salida es un mintérmino: se llevan Y₁, Y₂, Y₄ e Y₇ a <b>una puerta OR de 4 entradas</b>.',
    res='8 salidas; Y₅; OR de Y₁, Y₂, Y₄ e Y₇'))
G.append(prob('6.2', 'Multiplexor (ampliación)',
    'Un multiplexor de 4 entradas de datos (I₀ a I₃) recibe I₀ = 0, I₁ = 1, I₂ = 1 e I₃ = 0.',
    [('¿Cuántas entradas de selección tiene?', .75), ('¿Qué valor tiene la salida con S₁S₀ = 10?', .75), ('¿Cuántas entradas de selección necesitaría un multiplexor de 16 datos?', 1)],
    'a) 2² = 4 datos ⇒ <b>2</b> entradas de selección<br>b) S₁S₀ = 10 = 2 ⇒ pasa I₂ ⇒ <b>Y = 1</b><br>c) 2⁴ = 16 ⇒ <b>4</b> entradas de selección',
    res='2; Y = 1; 4'))
assert 0b0111 + 0b0101 == 0b1100
G.append(prob('6.3', 'Sumadores (ampliación)',
    'Se estudian el semisumador y el sumador completo.',
    [('Escribe las expresiones de la suma S y del acarreo C de un semisumador.', .75), ('¿Qué dan S y Cₒ en un sumador completo con A = 1, B = 1 y Cᵢ = 1?', .75),
     ('Suma 0111 + 0101 con sumadores completos encadenados. ¿Cuántos hacen falta y qué resultado dan?', 1)],
    'a) <b>S = A ⊕ B</b> · <b>C = A·B</b><br>b) 1 + 1 + 1 = 3 = 11₂ ⇒ <b>S = 1</b> y <b>Cₒ = 1</b><br>c) <b>4</b> sumadores (uno por bit): 0111 + 0101 = <b>1100</b> (7 + 5 = 12)',
    res='S = A ⊕ B, C = AB; S = 1, Cₒ = 1; 1100'))
B.append(('bloques', 'Simulación 6 · Bloques combinacionales (ampliación)', 'Decodificadores, multiplexores y sumadores.', G))

def js_html(x):
    s_ = json.dumps(x['html'], ensure_ascii=False)
    if not x['fig']: return s_
    expr, cap = x['fig']
    f = 'FIG.cfig(' + expr + ',' + json.dumps(cap, ensure_ascii=False) + ')'
    if expr.startswith('FIG.kmap'): f = '\'<div style="max-width:420px;margin:0 auto">\'+' + f + '+\'</div>\''  # el mapa no se estira a todo el ancho
    return '()=>' + s_.replace('@@FIG@@', '"+' + f + '+"')
parts = []
for k, n_, d_, gg in B:
    ps = ','.join('{id:%s,t:%s,html:%s,res:%s}' % (json.dumps(x['id']), json.dumps(x['t'], ensure_ascii=False), js_html(x), json.dumps(x['res'], ensure_ascii=False)) for x in gg)
    parts.append('{k:%s,n:%s,d:%s,p:[%s]}' % (json.dumps(k), json.dumps(n_, ensure_ascii=False), json.dumps(d_, ensure_ascii=False), ps))
intro = ('<p>Tres problemas completos por simulación con el formato de los ejercicios de la PAU: enunciado, apartados con su puntuación (2,5 puntos en total) y solución razonada. '
         'Los enunciados son originales, con el estilo de los modelos de la UCLM y de las pruebas de otras comunidades. Los de bloques son de ampliación.</p>'
         '<p class="muted">Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>')
out = ('/* ===== Banco de problemas tipo PAU · datos (generados y verificados: tools/gen_banco_digital.py) ===== */\n'
       'LAB.banco={\n intro:' + json.dumps(intro, ensure_ascii=False) + ',\n groups:[' + ',\n'.join(parts) + ']\n};\n')
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'tei2', 'digital-combinacional', 'banco.js')
open(dst, 'w', encoding='utf-8').write(out)
print(len(out), sum(len(g) for *_, g in B), 'problemas ->', os.path.normpath(dst))
