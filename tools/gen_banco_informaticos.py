"""Banco de problemas tipo PAU de sistemas informáticos emergentes: genera src/tei2/informaticos/banco.js.
Los resultados numéricos se calculan aquí con un modelo independiente (Python: hashlib, aritmética entera,
el procesamiento del chatbot y el cortafuegos reescritos) y se comprueban con valores esperados."""
import math, unicodedata
from banco_comun import prob, tabla, write, fmt

B = []
# =============================================================== 1 · INTELIGENCIA ARTIFICIAL
G = []
G.append(prob('1.1', 'Tipos de aprendizaje automático',
    'Un instituto estudia varios usos de la inteligencia artificial: (1) un filtro que aprende a separar el correo basura con miles de correos marcados como «spam» o «no spam»; '
    '(2) un programa que agrupa al alumnado de la biblioteca por los libros que saca, sin decirle qué grupos hay; (3) un robot de la clase de Tecnología que aprende a seguir una línea ganando puntos cuando avanza y perdiéndolos cuando se sale; '
    '(4) un clasificador de fotos del archivo del centro entrenado con 300 fotos con el nombre de la persona y 30 000 sin nombre.',
    [('Define aprendizaje automático.', .75), ('¿Qué tipo de aprendizaje usa cada caso? Justifícalo.', 1), ('¿Qué recibe el robot del caso 3 para aprender? ¿Qué otro ejemplo de ese tipo conoces?', .75)],
    'a) El <b>aprendizaje automático</b> es la parte de la inteligencia artificial en la que un sistema aprende patrones a partir de datos, sin que nadie programe las reglas, y los usa para predecir o decidir con datos nuevos.<br>'
    'b) (1) <b>Supervisado</b>: los ejemplos llevan la respuesta (la etiqueta). (2) <b>No supervisado</b>: los datos no llevan etiqueta y el algoritmo busca grupos. (3) <b>Por refuerzo</b>: aprende por prueba y error con recompensas. (4) <b>Semisupervisado</b>: pocos datos etiquetados y muchos sin etiquetar.<br>'
    'c) Recibe <b>recompensas y penalizaciones</b> (puntos) según el resultado de sus acciones; no hay ejemplos resueltos. Otro ejemplo: un programa que aprende a jugar al ajedrez jugando contra sí mismo.',
    res='Supervisado, no supervisado, por refuerzo y semisupervisado'))
tp, tn, fp, fn = 50, 120, 18, 12; n12 = tp + tn + fp + fn; ac12 = (tp + tn) / n12 * 100; se12 = tp / (tp + fn) * 100
assert n12 == 200 and abs(ac12 - 85) < 1e-9 and abs(se12 - 80.645) < .01
G.append(prob('1.2', 'Evaluar un clasificador',
    'Una fábrica entrena un modelo que detecta piezas defectuosas a partir de fotos. Lo prueba con 200 piezas que no ha visto: '
    f'acierta {tn} piezas correctas y detecta {tp} defectuosas, da la alarma con {fp} piezas correctas y deja pasar {fn} defectuosas.',
    [('Construye la matriz de confusión. ¿Cuántos aciertos hay y qué exactitud tiene?', 1), ('¿Qué porcentaje de las piezas defectuosas detecta?', .75),
     ('Con los datos de entrenamiento, la exactitud era del 99 %. ¿Qué le pasa al modelo y cómo se podría mejorar?', .75)],
    tabla(['Real \\ Predicho', 'Correcta', 'Defectuosa'], [['Correcta', tn, fp], ['Defectuosa', fn, tp]]) +
    f'a) Aciertos = {tn} + {tp} = <b>{tn + tp}</b> (la diagonal) · exactitud = {tn + tp}/{n12} = <b>{fmt(ac12)} %</b><br>'
    f'b) Defectuosas = {tp} + {fn} = {tp + fn} · detectadas: {tp}/{tp + fn} = <b>{fmt(se12)} %</b><br>'
    'c) Acierta mucho más con los datos que ya ha visto que con los nuevos: está <b>sobreajustado</b> (ha memorizado). Se mejora con más datos y más variados, un modelo más sencillo o parando antes el entrenamiento.',
    res=f'{tn + tp} aciertos, {fmt(ac12)} %; {fmt(se12)} %; sobreajuste'))
# chatbot: modelo independiente del procesamiento
STOP = set('el la los las un una unos unas de del al a en y o u que por para con sin se me mi mis te tu tus su sus es son esta este esto hay como cuando donde quien cual cuanto cuantos cuanta cuantas puedo quiero saber hola buenas buenos dias tardes gracias favor porfa lo le les nos ya muy mas pero si no'.split())
def plain(s): return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')
def tokens(s): return ''.join(c if c.isalnum() and c.isascii() or c == ' ' else ' ' for c in plain(s)).split()
q13 = '¿Cuándo es el plazo de matrícula?'; tk = tokens(q13); kept = [w for w in tk if w not in STOP]
assert tk == ['cuando', 'es', 'el', 'plazo', 'de', 'matricula'] and kept == ['plazo', 'matricula']
G.append(prob('1.3', 'Aprendizaje profundo y chatbot',
    f'La secretaría del instituto prueba un chatbot. Un alumno escribe: «{q13}». El chatbot separa la frase en palabras, quita las palabras vacías y compara las que quedan con el vocabulario de cada tema (horario, matrícula, becas…).',
    [('¿Qué es el aprendizaje profundo y con qué tipo de datos destaca?', .75), ('¿Cuántas palabras tiene la frase y cuántas quedan sin las palabras vacías? ¿Qué intención detectará?', 1),
     ('Define el procesamiento del lenguaje natural y pon dos aplicaciones distintas del chatbot.', .75)],
    'a) Es un tipo de aprendizaje automático que usa <b>redes neuronales artificiales con muchas capas</b>; cada capa aprende rasgos más complejos. Necesita muchos datos y destaca con datos <b>no estructurados</b>: imágenes, audio, vídeo y texto.<br>'
    f'b) Palabras: {" · ".join(tk)} ⇒ <b>{len(tk)}</b>. Sin «cuándo», «es», «el» y «de» quedan <b>{len(kept)}</b>: «plazo» y «matrícula» ⇒ intención <b>matrícula</b>.<br>'
    'c) El PLN es la parte de la IA que permite a los ordenadores entender, interpretar y generar lenguaje humano. Aplicaciones: traductores automáticos, asistentes de voz, análisis de opiniones en redes sociales, correctores o resúmenes automáticos.',
    res=f'{len(tk)} palabras, {len(kept)} útiles; matrícula'))
B.append(('ia', 'Simulación 1 · Inteligencia artificial', 'Tipos de aprendizaje, evaluación de modelos, aprendizaje profundo y procesamiento del lenguaje natural.', G))
# =============================================================== 2 · CIBERSEGURIDAD
G = []
G.append(prob('2.1', 'Amenazas habituales',
    'Identifica la amenaza en cada caso: (1) un SMS de «Correos» pide pagar 1,99 € en un enlace para liberar un paquete; (2) los ordenadores de un ayuntamiento amanecen con los archivos cifrados y un mensaje que exige un pago; '
    '(3) la web de venta de entradas de un concierto se cae porque miles de equipos infectados la saturan a peticiones; (4) alguien llama a un empleado haciéndose pasar por su jefa y le pide con prisa una transferencia.',
    [('¿Qué amenaza es cada caso?', 1), ('¿Qué es el ransomware? Propón dos medidas para protegerse.', .75), ('¿Qué diferencia hay entre un ataque DoS y uno DDoS?', .75)],
    'a) (1) <b>Phishing</b> (por SMS, smishing) · (2) <b>ransomware</b> · (3) <b>denegación de servicio distribuida (DDoS)</b> · (4) <b>ingeniería social</b>.<br>'
    'b) Malware que <b>cifra los archivos</b> de la víctima y exige un rescate por la clave. Medidas: copias de seguridad periódicas y desconectadas; antivirus y sistema actualizados; no abrir adjuntos ni enlaces sospechosos.<br>'
    'c) Los dos buscan saturar un servicio para que no atienda a los usuarios legítimos. El <b>DoS</b> se lanza desde un equipo o unos pocos; el <b>DDoS</b>, desde miles de equipos a la vez (una red de equipos infectados o botnet), y es mucho más difícil de bloquear.',
    res='Phishing, ransomware, DDoS, ingeniería social'))
# cortafuegos: modelo independiente
rules = [('permitir', 443, '*'), ('permitir', 80, '*'), ('permitir', 22, 'interna'), ('bloquear', '*', '*')]
pk = [('externa', 443), ('externa', 22), ('interna', 22), ('externa', 3389), ('externa', 80), ('interna', 3306)]
def decide(src, port):
    for acc, p_, s_ in rules:
        if (p_ == '*' or p_ == port) and (s_ == '*' or s_ == src): return acc
    return 'bloquear'
dec = [decide(*x) for x in pk]; npass = dec.count('permitir')
assert dec == ['permitir', 'bloquear', 'permitir', 'bloquear', 'permitir', 'bloquear'] and npass == 3
G.append(prob('2.2', 'Herramientas de protección',
    'El cortafuegos del instituto tiene estas reglas, que se leen en orden: 1) permitir el puerto 443 (HTTPS) desde cualquier origen; 2) permitir el 80 (HTTP) desde cualquier origen; 3) permitir el 22 (SSH) solo desde la red interna; 4) bloquear todo lo demás. '
    'Llegan seis conexiones: HTTPS desde Internet, SSH desde Internet, SSH desde la red interna, escritorio remoto (3389) desde Internet, HTTP desde Internet y base de datos (3306) desde la red interna.',
    [('Explica qué hacen un antivirus, un cortafuegos, un servidor proxy y un escáner de vulnerabilidades.', 1), ('¿Cuántas de las seis conexiones deja pasar el cortafuegos? ¿Cuáles?', .75),
     ('¿Qué aporta el cifrado de extremo a extremo frente a cifrar solo la conexión con el servidor?', .75)],
    'a) <b>Antivirus</b>: detecta y elimina software malicioso comparando con firmas y comportamientos. <b>Cortafuegos</b>: filtra el tráfico de red según reglas (orígenes, puertos, servicios). <b>Proxy</b>: intermediario entre la red e Internet que hace las peticiones en su nombre, oculta las direcciones internas y puede filtrar. <b>Escáner de vulnerabilidades</b>: busca fallos conocidos (programas sin actualizar, puertos abiertos, contraseñas por defecto).<br>'
    f'b) Pasan <b>{npass}</b>: HTTPS desde Internet (regla 1), SSH desde la red interna (regla 3) y HTTP desde Internet (regla 2). El resto cae en la regla 4.<br>'
    'c) El mensaje se cifra en el dispositivo del emisor y solo se descifra en el del receptor: el servidor (o quien lo asalte) solo ve datos ilegibles. Con cifrado hasta el servidor, la empresa puede leerlo.',
    res=f'{npass} conexiones pasan'))
N23, L23 = 36, 8; comb = N23 ** L23; bits = L23 * math.log2(N23); t23 = comb / 1e10
assert comb == 2821109907456 and abs(bits - 41.36) < .01 and abs(t23 - 282.11) < .01
AB = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'
def caesar(s, k): return ''.join(AB[(AB.index(c) + k) % 27] if c in AB else c for c in s)
c23 = caesar('PAU', 3); assert c23 == 'SDX' and caesar(c23, -3) == 'PAU'
G.append(prob('2.3', 'Contraseñas y cifrado (ampliación)',
    'Una web obliga a usar contraseñas de 8 caracteres con minúsculas y cifras (N = 36). Un atacante ha robado las huellas de las contraseñas y prueba 10<sup>10</sup> combinaciones por segundo.',
    [('¿Cuántas contraseñas distintas hay? ¿Cuál es su entropía en bits?', 1), ('¿Cuánto tarda, como máximo, en probarlas todas? ¿Qué cambio aumentaría más ese tiempo?', .75),
     ('Con el cifrado César de clave 3 (alfabeto español de 27 letras), ¿cómo se cifra «PAU»? ¿Por qué no es seguro?', .75)],
    f'a) N<sup>L</sup> = 36<sup>8</sup> = <b>{fmt(comb)}</b> ≈ 2,82·10¹² · entropía = 8·log₂ 36 = <b>{fmt(bits)} bits</b><br>'
    f'b) t = {fmt(comb)}/10<sup>10</sup> = <b>{fmt(t23)} s</b> (menos de 5 minutos). Lo que más aumenta el tiempo es la <b>longitud</b>: cada carácter más lo multiplica por 36.<br>'
    f'c) P → S, A → D, U → X: «<b>{c23}</b>». Solo hay 27 claves posibles (se prueban todas al instante) y conserva las frecuencias de las letras, así que se rompe con un análisis de frecuencias.',
    res=f'{fmt(comb)} contraseñas, {fmt(bits)} bits; {fmt(t23)} s; {c23}'))
B.append(('ciber', 'Simulación 2 · Ciberseguridad', 'Amenazas habituales, herramientas de protección, contraseñas y cifrado.', G))
# =============================================================== 3 · BIG DATA E IoT
G = []
G.append(prob('3.1', 'Las cinco V del big data',
    'Una compañía eléctrica analiza los datos de sus contadores inteligentes. Situaciones: (1) cada segundo llegan miles de lecturas que hay que analizar al momento; (2) algunos contadores averiados envían ceros durante días; '
    '(3) además de lecturas numéricas, se guardan fotos de las instalaciones y partes de avería escritos; (4) los datos acumulados ocupan varios petabytes; (5) con el análisis se ajusta la producción a las horas punta.',
    [('Define big data y enumera las cinco V.', 1.25), ('¿Qué V corresponde a cada situación?', 1.25)],
    'a) Big data son los conjuntos de datos tan grandes, que llegan tan deprisa o tan variados que no se pueden guardar ni analizar con herramientas tradicionales, y las técnicas para extraer de ellos información útil. Las cinco V: <b>volumen, velocidad, variedad, veracidad y valor</b>.<br>'
    'b) (1) <b>Velocidad</b> · (2) <b>veracidad</b> · (3) <b>variedad</b> · (4) <b>volumen</b> · (5) <b>valor</b>.',
    res='Velocidad, veracidad, variedad, volumen, valor'))
n32, f32, b32 = 20000, 4, 80; lec = n32 * f32 * 24; B32 = lec * 365 * b32; t32 = B32 * 8 / 100e6
assert lec == 1920000 and B32 == 56064000000 and abs(t32 - 4485.12) < 1e-6
G.append(prob('3.2', 'Contadores inteligentes',
    f'Una ciudad instala {fmt(n32)} contadores inteligentes de agua que envían una lectura cada 15 minutos. Cada lectura ocupa {b32} B (identificador, fecha, hora y consumo).',
    [('¿Cuántas lecturas llegan al día? ¿Qué volumen de datos (en GB) se acumula en un año?', 1), ('¿Cuánto se tarda en descargar los datos de un año con una conexión de 100 Mb/s?', .75),
     ('¿Por qué estos contadores son un ejemplo de Internet de las cosas? Cita otro ejemplo.', .75)],
    f'a) Lecturas al día = {fmt(n32)} × 4 × 24 = <b>{fmt(lec)}</b> · al año: {fmt(lec)} × 365 × {b32} B = {fmt(B32)} B = <b>{fmt(B32 / 1e9, 3)} GB</b><br>'
    f'b) {fmt(B32 / 1e9, 3)} GB × 8 = {fmt(B32 * 8 / 1e6)} Mb · t = {fmt(B32 * 8 / 1e6)}/100 = <b>{fmt(t32)} s</b> ≈ {fmt(t32 / 60, 1)} min<br>'
    'c) Son objetos físicos con un <b>sensor</b> y <b>conexión</b> que envían datos por Internet sin intervención humana. Otros ejemplos: termostatos inteligentes, relojes deportivos, sensores de humedad en un cultivo.',
    res=f'{fmt(lec)} lecturas/día; {fmt(B32 / 1e9, 3)} GB; {fmt(t32)} s'))
v33 = [1.8, 2.4, 3.0, 0.0, 3.6, 2.7]; h33 = [18, 19, 20, 21, 22, 23]
m33 = sum(v33) / 6; mx = max(v33); m33b = sum(x for x in v33 if x > 0) / 5
assert abs(m33 - 2.25) < 1e-9 and mx == 3.6 and abs(m33b - 2.7) < 1e-9
G.append(prob('3.3', 'Analizar los datos',
    'Un contador de una vivienda registra estos consumos (kWh) entre las 18 h y las 23 h: ' + ' · '.join(f'{h} h: {fmt(v, 1)}' for h, v in zip(h33, v33)) +
    '. El valor de las 21 h es un error del contador. Además, con los datos de todo el invierno se obtiene una correlación r = −0,82 entre la temperatura exterior y el consumo.',
    [('Calcula la media y el valor máximo con los seis datos tal como llegan.', 1), ('Repite la media quitando la lectura errónea. ¿Qué V del big data trata este problema?', .75),
     ('Interpreta el coeficiente de correlación. ¿Demuestra que el frío causa el consumo?', .75)],
    f'a) Media = ({" + ".join(fmt(v, 1) for v in v33)})/6 = {fmt(sum(v33), 1)}/6 = <b>{fmt(m33)} kWh</b> · máximo: <b>{fmt(mx, 1)} kWh</b> (22 h)<br>'
    f'b) Sin el 0: {fmt(sum(v33), 1)}/5 = <b>{fmt(m33b)} kWh</b>. Es la <b>veracidad</b>: hay que limpiar los datos erróneos antes de analizarlos.<br>'
    'c) r = −0,82 indica una relación <b>inversa y fuerte</b>: cuando baja la temperatura, sube el consumo. Una correlación sola no demuestra la causa, aunque aquí hay una explicación razonable (la calefacción).',
    res=f'{fmt(m33)} kWh y {fmt(mx, 1)} kWh; {fmt(m33b)} kWh; relación inversa fuerte'))
B.append(('bigdata', 'Simulación 3 · Big data e IoT', 'Las cinco V, volumen de datos de sensores, limpieza y correlación.', G))
# =============================================================== 4 · BASES DE DATOS
G = []
G.append(prob('4.1', 'Centralizada y distribuida',
    'Una cadena de supermercados con tiendas en las cinco provincias de Castilla-La Mancha guarda en una base de datos los productos, el stock de cada tienda y las ventas.',
    [('Explica la diferencia entre una base de datos centralizada y una distribuida.', 1), ('Indica dos ventajas de que sea distribuida.', .75), ('Indica un inconveniente de la distribuida.', .75)],
    'a) <b>Centralizada</b>: todos los datos están en un único servidor y las tiendas acceden a él por la red. <b>Distribuida</b>: los datos se reparten entre varios servidores (nodos) conectados en red, por ejemplo uno por provincia, y el sistema los presenta como una sola base de datos.<br>'
    'b) Más <b>disponibilidad</b> (si cae un nodo, el resto sigue funcionando), consultas locales <b>más rápidas</b>, <b>escalabilidad</b> (se añaden nodos) y se adapta a una organización repartida.<br>'
    'c) Es más <b>compleja</b>: hay que coordinar los nodos, mantener iguales las copias y proteger más puntos de ataque; las consultas de toda la región son más lentas.',
    res='Un servidor frente a varios nodos vistos como uno'))
prov = {'AB': 1200, 'CR': 1500, 'CU': 600, 'GU': 700, 'TO': 2000}; tot = sum(prov.values()); by = 250
kTO = prov['TO'] * by / 1000; kCR = tot * by * .6 / 1000
assert tot == 6000 and kTO == 500 and kCR == 900
G.append(prob('4.2', 'Fragmentación y transparencia',
    'La Consejería guarda en una tabla el alumnado de Bachillerato de las cinco provincias: ' + ', '.join(f'{k} {fmt(v)}' for k, v in prov.items()) + f' alumnos. Cada fila ocupa {by} B.',
    [('Si se fragmenta horizontalmente por provincias, ¿cuántas filas y cuántos kB guarda el nodo de Toledo?', 1),
     ('Si en su lugar se fragmenta verticalmente y el 60 % de cada fila (los datos académicos, con la clave) va al nodo de Ciudad Real, ¿cuántos kB guarda ese nodo?', .75),
     ('Un profesor consulta la nota de un alumno sin saber en qué nodo está. ¿Qué nivel de transparencia es?', .75)],
    f'a) Horizontal: cada nodo guarda las filas de su provincia ⇒ Toledo: <b>{fmt(prov["TO"])}</b> filas × {by} B = {fmt(prov["TO"] * by)} B = <b>{fmt(kTO)} kB</b><br>'
    f'b) Vertical: todas las filas ({fmt(tot)}) pero solo el 60 % de cada una: {fmt(tot)} × {by} × 0,6 = {fmt(tot * by * .6)} B = <b>{fmt(kCR)} kB</b><br>'
    'c) <b>Transparencia de localización</b> (ubicación): el usuario no necesita saber en qué nodo está cada dato. Si además no supiera que la tabla está partida, sería transparencia de fragmentación.',
    res=f'{fmt(prov["TO"])} filas, {fmt(kTO)} kB; {fmt(kCR)} kB; localización'))
N43, W43, R43, p43 = 5, 3, 2, .95; q = (1 - p43) ** N43; una = round(1 / q)
assert W43 + R43 == N43 and una == 3200000
G.append(prob('4.3', 'Réplicas y quórum (ampliación)',
    f'Un servicio guarda cada dato en N = {N43} réplicas, con quórum de escritura W = {W43} y de lectura R = {R43}. Cada servidor está disponible el 95 % del tiempo, con fallos independientes.',
    [('¿Cuántas réplicas caídas se toleran al escribir y al leer?', .75), ('¿Se lee siempre el último dato escrito? ¿Qué valor mínimo de R lo garantiza?', 1), ('¿Con qué frecuencia fallan las cinco réplicas a la vez?', .75)],
    f'a) Al escribir: N − W = <b>{N43 - W43}</b> · al leer: N − R = <b>{N43 - R43}</b><br>'
    f'b) W + R = {W43 + R43} no es mayor que N = {N43}: <b>no</b>, una lectura puede tocar solo réplicas sin la última escritura. Hace falta W + R &gt; N ⇒ R mínimo = <b>{N43 - W43 + 1}</b>.<br>'
    f'c) P = 0,05<sup>5</sup> = 3,125·10⁻⁷ ⇒ una vez de cada <b>{fmt(una)}</b>.',
    res=f'{N43 - W43} y {N43 - R43}; no, R = {N43 - W43 + 1}; 1 de cada {fmt(una)}'))
B.append(('bdd', 'Simulación 4 · Bases de datos', 'Centralizadas y distribuidas, fragmentación, transparencia y réplicas.', G))

intro = ('<p>Tres problemas por simulación con el formato de los ejercicios de la PAU: enunciado, apartados con su puntuación (2,5 puntos en total) y solución razonada. '
         'Los enunciados son originales. En la PAU de la UCLM el bloque E entra solo con preguntas de teoría; los cálculos (exactitud, volumen de datos, contraseñas, quórum) ayudan a entenderla. Los marcados como ampliación van más allá de lo que pide la UCLM.</p>'
         '<p class="muted">Intenta resolver cada problema en tu cuaderno antes de abrir la solución.</p>')
write(B, intro, 'informaticos', 'gen_banco_informaticos.py')
