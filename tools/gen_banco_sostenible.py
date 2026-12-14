"""Banco de problemas tipo PAU de tecnología sostenible: genera src/tei2/sostenible/banco.js.
Los resultados numéricos (huella de carbono, energía, amortización, matriz de impactos e importancia de Conesa)
se calculan aquí en Python y se comprueban con valores esperados."""
import math
from banco_comun import prob, tabla, write, fmt

B = []
# =============================================================== 1 · HUELLA DE CARBONO
G = []
mA, fA, eF, fe = .35, 6, 3, .15; fab = mA * fA + eF * fe; lav = .01 * fe * 1000; pet = 100 / 2; N11 = fab * 1000 / (pet - lav)
assert abs(fab - 2.55) < 1e-9 and abs(lav - 1.5) < 1e-9 and abs(N11 - 52.577) < .01
G.append(prob('1.1', 'Botella reutilizable o de un solo uso',
    'Una botella de acero inoxidable de 0,75 L pesa 0,35 kg. El acero inoxidable tiene un factor de emisión de 6 kg CO₂e/kg y fabricar la botella consume 3 kWh de electricidad (0,15 kg CO₂e/kWh). '
    'Cada lavado consume 0,01 kWh. Una botella de agua de PET de 1,5 L tiene una huella de 100 g CO₂e (incluido su transporte).',
    [('Calcula la huella de fabricación de la botella de acero.', 1), ('Calcula la huella de cada lavado, en gramos.', .75),
     ('¿A partir de cuántos rellenos de 0,75 L compensa la botella de acero frente a comprar agua en PET?', .75)],
    f'a) Material: 0,35 × 6 = {fmt(mA * fA, 2)} kg · energía: 3 × 0,15 = {fmt(eF * fe, 2)} kg ⇒ <b>{fmt(fab, 2)} kg CO₂e</b><br>'
    f'b) 0,01 kWh × 0,15 kg/kWh = 0,0015 kg = <b>{fmt(lav, 1)} g CO₂e</b><br>'
    f'c) 0,75 L de agua en PET: 100/2 = {fmt(pet)} g · N = {fmt(fab * 1000)} / ({fmt(pet)} − {fmt(lav, 1)}) = <b>{fmt(N11, 1)}</b> ⇒ compensa a partir del relleno <b>{math.ceil(N11)}</b>.',
    res=f'{fmt(fab, 2)} kg; {fmt(lav, 1)} g; {math.ceil(N11)} rellenos'))
n12, P1, P2, h12, d12, pr, cl = 20, 36, 18, 8, 180, .2, 8
E1 = n12 * P1 * h12 * d12 / 1000; E2 = n12 * P2 * h12 * d12 / 1000; ah = E1 - E2; co2 = ah * fe; eur = ah * pr; pb = n12 * cl / eur
assert abs(E1 - 1036.8) < 1e-9 and abs(E2 - 518.4) < 1e-9 and abs(co2 - 77.76) < 1e-9 and abs(pb - 1.5432) < 1e-3
G.append(prob('1.2', 'Eficiencia energética en el aula',
    f'Un aula tiene {n12} tubos fluorescentes de {P1} W que funcionan {h12} h al día durante {d12} días lectivos. Se pueden cambiar por tubos LED de {P2} W que dan la misma luz y cuestan {cl} € cada uno. '
    f'La electricidad cuesta {fmt(pr, 2)} €/kWh y su factor de emisión es 0,15 kg CO₂e/kWh.',
    [('Calcula la energía anual con cada tipo de tubo.', 1), ('¿Cuánto CO₂e se evita al año con los LED?', .75), ('¿En cuántos años se amortiza el cambio?', .75)],
    f'a) Fluorescentes: {n12} × {P1} W × {h12} h × {d12} = {fmt(n12 * P1 * h12 * d12)} Wh = <b>{fmt(E1, 1)} kWh</b> · LED: <b>{fmt(E2, 1)} kWh</b><br>'
    f'b) Ahorro: {fmt(E1, 1)} − {fmt(E2, 1)} = {fmt(ah, 1)} kWh × 0,15 = <b>{fmt(co2, 2)} kg CO₂e</b> al año<br>'
    f'c) Ahorro económico: {fmt(ah, 1)} × {fmt(pr, 2)} = {fmt(eur, 2)} €/año · inversión: {n12} × {cl} = {n12 * cl} € ⇒ <b>{fmt(pb, 2)} años</b>',
    res=f'{fmt(E1, 1)} y {fmt(E2, 1)} kWh; {fmt(co2, 2)} kg; {fmt(pb, 2)} años'))
k13, fp, fr = 2, 11, .6; ah13 = k13 * (fp - fr); pc = (1 - fr / fp) * 100; tb = 1 * 9000 * .015; ta = 1 * 9000 * .8
assert abs(ah13 - 20.8) < 1e-9 and abs(pc - 94.545) < .01 and abs(tb - 135) < 1e-9 and abs(ta - 7200) < 1e-9
G.append(prob('1.3', 'Ciclo de vida y materiales',
    'Una empresa diseña una pieza de 2 kg de aluminio. El aluminio primario tiene un factor de 11 kg CO₂e/kg y el reciclado, de 0,6 kg CO₂e/kg. Las piezas se envían en lotes de 1 t a 9000 km de distancia; el barco emite 0,015 kg CO₂e por tonelada y kilómetro y el avión, 0,8.',
    [('¿Qué es el análisis de ciclo de vida y qué es la unidad funcional?', .75), ('¿Cuánto CO₂e se ahorra por pieza con aluminio reciclado? ¿Qué porcentaje es?', 1), ('Compara la huella de transportar un lote en barco y en avión.', .75)],
    'a) El ACV estudia los impactos de un producto en todas las fases de su vida: materias primas, fabricación, distribución, uso y fin de vida. La unidad funcional es la función que cumple el producto, medida igual para todos los que se comparan.<br>'
    f'b) Primario: 2 × 11 = 22 kg · reciclado: 2 × 0,6 = 1,2 kg ⇒ ahorro <b>{fmt(ah13, 1)} kg CO₂e</b> = <b>{fmt(pc, 1)} %</b><br>'
    f'c) Barco: 1 t × 9000 km × 0,015 = <b>{fmt(tb)} kg CO₂e</b> · avión: 1 × 9000 × 0,8 = <b>{fmt(ta)} kg CO₂e</b>, más de 50 veces más.',
    res=f'{fmt(ah13, 1)} kg ({fmt(pc, 1)} %); {fmt(tb)} y {fmt(ta)} kg'))
B.append(('huella', 'Simulación 1 · Huella de carbono', 'Productos reutilizables, eficiencia energética y elección de materiales y transporte.', G))
# =============================================================== 2 · INFORME ECOSOCIAL
G = []
G.append(prob('2.1', 'Evaluación de impacto ambiental',
    'Una empresa quiere construir una planta solar fotovoltaica de 50 hectáreas en terrenos de secano de La Mancha, con una línea eléctrica de 8 km hasta la subestación.',
    [('¿Qué es la evaluación de impacto ambiental y qué documento redacta el promotor?', .75), ('¿Qué contenidos debe tener ese documento?', 1), ('¿En qué se diferencian la EIA ordinaria y la simplificada?', .75)],
    'a) Es el procedimiento que, <b>antes de autorizar un proyecto</b>, identifica y valora sus efectos sobre el medio ambiente y fija medidas para evitarlos, reducirlos o compensarlos. El promotor redacta el <b>estudio de impacto ambiental</b>.<br>'
    'b) Descripción del proyecto; examen de alternativas, incluida la de no hacerlo; inventario ambiental; identificación y valoración de impactos; medidas preventivas, correctoras y compensatorias; programa de vigilancia ambiental; y documento de síntesis.<br>'
    'c) La <b>ordinaria</b> se aplica a los proyectos con efectos más significativos y termina con la <b>declaración de impacto ambiental</b>. La <b>simplificada</b>, a los de menor entidad, y termina con un <b>informe de impacto ambiental</b>, que dice si basta o si hace falta la ordinaria.',
    res='Estudio de impacto ambiental; declaración o informe de impacto ambiental'))
G.append(prob('2.2', 'EIA y EAE',
    'Un ayuntamiento tramita: (1) un nuevo plan de ordenación municipal; (2) la construcción de un polideportivo; (3) un plan de movilidad urbana sostenible; (4) una depuradora de aguas residuales.',
    [('¿Qué tipo de evaluación necesita cada caso?', 1), ('Explica dos diferencias entre la EIA y la EAE.', .75), ('¿Con qué documento termina cada procedimiento ordinario?', .75)],
    'a) (1) <b>EAE</b> · (2) <b>EIA</b> · (3) <b>EAE</b> · (4) <b>EIA</b>: los planes y programas llevan evaluación ambiental estratégica y los proyectos concretos, evaluación de impacto ambiental.<br>'
    'b) Objeto: la EAE evalúa planes y programas; la EIA, proyectos. Momento y alcance: la EAE es anterior y global (alternativas estratégicas, efectos acumulados); la EIA es posterior y concreta (diseño y ubicación de un proyecto).<br>'
    'c) EIA ordinaria → <b>declaración de impacto ambiental</b> · EAE ordinaria → <b>declaración ambiental estratégica</b>.',
    res='EAE, EIA, EAE, EIA'))
G.append(prob('2.3', 'Informe ecosocial de un parque eólico',
    'Un informe ecosocial sobre un parque eólico de 20 aerogeneradores identifica: (1) reduce las emisiones de CO₂ de la electricidad; (2) mortalidad de aves por choque con las palas; (3) empleo e ingresos para el municipio; (4) impacto visual y ruido para los vecinos. '
    'Se proponen tres medidas: (A) no instalar aerogeneradores en los corredores de aves migratorias; (B) parar las turbinas en los periodos de paso de aves; (C) restaurar un humedal cercano.',
    [('Clasifica los impactos (1)-(4) en ambientales o sociales y positivos o negativos.', 1), ('¿De qué tipo es cada medida (A), (B) y (C)?', .75), ('¿A qué ODS contribuye el parque? ¿A cuál podría perjudicar?', .75)],
    'a) (1) <b>ambiental positivo</b> · (2) <b>ambiental negativo</b> · (3) <b>social positivo</b> · (4) <b>social negativo</b><br>'
    'b) (A) <b>preventiva</b>: evita el impacto con el diseño · (B) <b>correctora</b>: reduce el impacto durante el funcionamiento · (C) <b>compensatoria</b>: compensa lo que no se puede evitar.<br>'
    'c) Contribuye al ODS 7 (energía asequible y no contaminante) y al 13 (acción por el clima), y al 8 (trabajo decente) por el empleo. Puede perjudicar al ODS 15 (vida de ecosistemas terrestres) si afecta a las aves.',
    res='+ amb, − amb, + soc, − soc; preventiva, correctora, compensatoria'))
B.append(('informe', 'Simulación 2 · Informe ecosocial', 'Evaluación de impacto ambiental, evaluación ambiental estratégica, impactos, medidas y ODS.', G))
# =============================================================== 3 · MATRIZ DE IMPACTOS
G = []
F = ['Ruido', 'Suelo', 'Empleo']; A = ['Construcción', 'Funcionamiento', 'Desmantelamiento']
V = [[(-5, 4), (-2, 3), (-4, 3)], [(-6, 6), (0, 0), (3, 4)], [(4, 3), (5, 5), (2, 2)]]
cols = [sum(V[i][j][0] * V[i][j][1] for i in range(3)) for j in range(3)]; rows = [sum(m * im for m, im in r) for r in V]; tot = sum(rows)
assert cols == [-44, 19, 4] and rows == [-38, -24, 41] and tot == -21
G.append(prob('3.1', 'Matriz de impactos',
    'La matriz simplificada de impactos de un polígono industrial recoge, para cada cruce, magnitud/importancia:' +
    tabla(['Factor \\ Acción'] + A, [[F[i]] + [f'{m:+d}/{im}' if m else '0' for m, im in V[i]] for i in range(3)]),
    [('Calcula el valor total de cada acción (Σ M·I por columnas).', 1), ('Calcula el total de cada factor. ¿Cuál es el más perjudicado?', .75), ('¿Cuál es el balance global? ¿Dónde deben centrarse las medidas?', .75)],
    f'a) Construcción: (−5)·4 + (−6)·6 + 4·3 = <b>{cols[0]}</b> · funcionamiento: (−2)·3 + 0 + 5·5 = <b>{cols[1]}</b> · desmantelamiento: (−4)·3 + 3·4 + 2·2 = <b>{cols[2]}</b><br>'
    f'b) Ruido: <b>{rows[0]}</b> · suelo: <b>{rows[1]}</b> · empleo: <b>{rows[2]}</b> ⇒ el más perjudicado es el <b>ruido</b>.<br>'
    f'c) Balance: {cols[0]} + {cols[1]} + {cols[2]} = <b>{tot}</b>, desfavorable. Las medidas deben centrarse en la <b>construcción</b> (ruido y ocupación del suelo).',
    res=f'{cols[0]}, {cols[1]}, {cols[2]}; ruido {rows[0]}; balance {tot}'))
v = dict(IN=4, EX=2, MO=4, PE=4, RV=2, SI=1, AC=1, EF=4, PR=2, MC=2); I = 3 * v['IN'] + 2 * v['EX'] + sum(v[k] for k in ['MO', 'PE', 'RV', 'SI', 'AC', 'EF', 'PR', 'MC'])
v2 = dict(v, IN=2, MC=1); I2 = 3 * v2['IN'] + 2 * v2['EX'] + sum(v2[k] for k in ['MO', 'PE', 'RV', 'SI', 'AC', 'EF', 'PR', 'MC'])
assert I == 36 and I2 == 29
G.append(prob('3.2', 'Importancia de un impacto',
    'Se valora con el método de Conesa el ruido de una carretera nueva sobre una urbanización cercana: intensidad alta (IN = 4), extensión parcial (EX = 2), momento inmediato (MO = 4), persistencia permanente (PE = 4), reversibilidad a medio plazo (RV = 2), sin sinergia (SI = 1), simple (AC = 1), directo (EF = 4), periódico (PR = 2) y recuperable a medio plazo (MC = 2).',
    [('Calcula la importancia del impacto.', 1), ('¿A qué categoría corresponde?', .75), ('Unas pantallas acústicas bajan la intensidad a media (IN = 2) y hacen la recuperación inmediata (MC = 1). ¿Cuánto vale ahora la importancia?', .75)],
    f'a) I = −(3·4 + 2·2 + 4 + 4 + 2 + 1 + 1 + 4 + 2 + 2) = <b>−{I}</b><br>'
    f'b) |I| = {I}, entre 25 y 50: impacto <b>moderado</b>.<br>'
    f'c) I = −(3·2 + 2·2 + 4 + 4 + 2 + 1 + 1 + 4 + 2 + 1) = <b>−{I2}</b>: sigue siendo moderado, pero más cerca de compatible.',
    res=f'−{I}; moderado; −{I2}'))
G.append(prob('3.3', 'Tipos de impactos y medidas',
    'En la construcción de una presa se identifican estos impactos: (1) ruido de la maquinaria durante las obras; (2) inundación de un valle con un bosque de ribera centenario; (3) el embalse cambia el microclima y favorece la llegada de mosquitos; (4) los vertidos del pueblo, que antes diluía el río, se concentran ahora en el embalse.',
    [('Clasifica cada impacto: temporal y reversible, permanente e irreversible, indirecto o sinérgico.', 1), ('¿Qué diferencia hay entre un impacto directo y uno indirecto?', .75), ('Propón una medida preventiva, una correctora y una compensatoria.', .75)],
    'a) (1) <b>temporal y reversible</b> · (2) <b>permanente e irreversible</b> · (3) <b>indirecto</b> · (4) <b>sinérgico</b> (dos efectos que juntos empeoran la calidad del agua más que por separado)<br>'
    'b) El <b>directo</b> lo produce la acción misma (talar árboles para la obra); el <b>indirecto</b> es consecuencia de otro efecto (el cambio de clima local que favorece plagas).<br>'
    'c) Preventiva: elegir un emplazamiento que no inunde el bosque o trabajar fuera de las horas de descanso. Correctora: depurar los vertidos del pueblo antes de que lleguen al embalse. Compensatoria: replantar un bosque de ribera equivalente en otro tramo del río.',
    res='Temporal, irreversible, indirecto, sinérgico'))
B.append(('matriz', 'Simulación 3 · Matriz de impactos', 'Matriz de impactos, importancia de Conesa, tipos de impactos y medidas.', G))

intro = ('<p>Tres problemas por simulación con el formato de los ejercicios de la PAU: enunciado, apartados con su puntuación (2,5 puntos en total) y solución razonada. '
         'Los enunciados son originales. En la PAU de la UCLM el bloque G entra solo con preguntas de teoría (impacto social y ambiental, EIA y EAE); los cálculos de huella, energía e importancia son de ampliación y se relacionan con la valoración ambiental de los materiales del bloque B.</p>'
         '<p class="muted">Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>')
write(B, intro, 'sostenible', 'gen_banco_sostenible.py')
