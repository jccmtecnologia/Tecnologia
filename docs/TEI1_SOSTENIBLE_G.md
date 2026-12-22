# Laboratorio de Tecnología Sostenible y bloque G de Tecnología e Ingeniería I

Este documento separa tres niveles que no deben confundirse.

| Nivel | Qué contiene | Estado |
|---|---|---|
| Currículo oficial (Decreto 83/2022, anexo II, bloque G «Tecnología sostenible») | Dos saberes: **G.01** sistemas y mercados energéticos, consumo energético sostenible, técnicas y criterios de ahorro, suministros domésticos; **G.02** instalaciones en viviendas (eléctricas, de agua y climatización, de comunicación y domóticas), energías renovables, eficiencia energética y sostenibilidad. | Texto oficial |
| Catálogo EducApp (`src/curriculo/clm-d83-2022/ti1.json`) | Bloque `clm-d83-2022.ti1.1.sb.G` con G.01 y G.02; criterios 6.1 y 6.2 de la competencia específica 6 | Publicado (v0.2.0) |
| Laboratorio de Tecnología Sostenible (`src/tei1/sostenible/`) | Trabaja G.01, G.02 y los criterios 6.1 y 6.2 (ver abajo) | Propuesta de trabajo |

## Desglose didáctico del laboratorio

| Saber o criterio | Unidades y simulaciones del laboratorio |
|---|---|
| G.01 · Sistemas energéticos · criterio 6.1 | Energía, potencia, rendimiento y fuentes; centrales convencionales (teoría); potencia, energía anual, factor de capacidad, energía primaria, rendimiento y emisiones de centrales hidráulicas, eólicas, fotovoltaicas y térmicas de gas o carbón (simulación 1) |
| G.01 · Mercados energéticos · criterio 6.1 | Sistema eléctrico y mercado marginalista (teoría); casación de una hora con siete ofertas, precio del gas y del CO₂ (simulación 2A) |
| G.01 · Consumo sostenible, ahorro y suministros domésticos | Suministros, factura, técnicas y criterios de ahorro, etiqueta energética (teoría); factura con tres periodos y desplazamiento de consumo (simulación 2B); cambio de iluminación con retorno y coste a 10 años, y consumo en espera (simulación 3) |
| G.02 · Instalaciones eléctricas · criterio 6.2 | Cuadro, protecciones y circuitos C1–C5 (teoría); intensidad, PIA, sección, caída de tensión y pérdidas de un circuito (simulación 4A) |
| G.02 · Agua y climatización · criterio 6.2 | Agua fría, ACS, saneamiento, transmitancia, grados-día y sistemas (teoría); demanda de calefacción y ACS, aporte solar y comparación de cinco sistemas por energía, coste y emisiones (simulación 4B) |
| G.02 · Comunicación y domótica | ICT y domótica al servicio de la eficiencia (teoría y test) |
| G.02 · Renovables, eficiencia y sostenibilidad | Renovables, certificación energética y autoconsumo (teoría); autoconsumo fotovoltaico con compensación de excedentes, retorno y CO₂ evitado (simulación 5) |

La división en unidades es del laboratorio, no del currículo. El análisis del ciclo de vida, la huella de carbono de un producto y la evaluación de impactos están en el laboratorio de Tecnología sostenible de TI II, y los circuitos de corriente continua, en el de Corriente continua (bloque D) de TI I; aquí no se repiten.

## Decisiones de diseño (formulario del 13-12-2026)

- Laboratorio **propio de TI I**, con su motor puro `sos.js` (objeto global `SOS`). No depende del laboratorio de Tecnología sostenible de TI II.
- Sin simulacro PAU. Nivel de los laboratorios de TI I: teoría (13 apartados), cinco simulaciones, calculadora (6 cálculos), banco (10 problemas), 80 preguntas y 18 retos.

## Valores orientativos y límites conocidos

- **Precios e impuestos** de la factura: punta 0,20, llano 0,13 y valle 0,09 €/kWh; potencia 0,08 €/kW·día; impuesto eléctrico 5,1127 %; contador 0,027 €/día; IVA 21 %. Son orientativos y cambian con la tarifa y la normativa.
- **Mercado**: siete ofertas fijas (eólica 28 GW y solar 30 GW a 0 €/MWh según la disponibilidad, nuclear 7 GW a 5, hidráulica 8 GW a 40, cogeneración 4 GW a 60, ciclo combinado 25 GW a (gas + 0,202·CO₂)/0,55 y carbón 2 GW a (12 + 0,341·CO₂)/0,38). El mercado real tiene muchas más ofertas, mercados intradiarios y servicios de ajuste.
- **Factores de emisión**: gas 0,202 y carbón 0,341 t CO₂/MWh de combustible; red eléctrica 0,15 kg/kWh por defecto; gasóleo 0,27 y biomasa 0,018 kg/kWh. Solo emisiones directas de la operación.
- **Rendimientos y precios** de los sistemas de calefacción (gas 0,92 y 0,09 €/kWh; gasóleo 0,88 y 0,11; eléctrico 1 y 0,15; bomba de calor COP 3,5 y 0,15; biomasa 0,85 y 0,07), lámparas (potencia, vida y precio), consumo del hogar medio (3500 kWh/año) y conductividad del cobre (γ = 48 m/(Ω·mm²)): orientativos.
- Los circuitos C1–C5 usan los valores habituales de la electrificación básica de la ITC-BT-25; la caída máxima del 3 % es un valor de referencia. No se calcula la intensidad admisible del cable ni la del neutro.
- La demanda de calefacción es U·A·GD·24, sin ventilación ni ganancias solares o internas. El ACS se calienta de 10 a 55 °C.
- El autoconsumo no tiene degradación de los paneles ni cambios de precio; la simultaneidad es un dato, y el reparto mensual de la figura es orientativo.
