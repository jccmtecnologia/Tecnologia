# Genera banco.js (problemas tipo EvAU por laboratorio) con TODOS los resultados calculados aquí
import json
from math import pi,log
R=8.314
def es(x,d=2):
    s=f"{x:,.{d}f}".replace(',','§').replace('.',',').replace('§',' ')
    return s
def pts(p):return es(p,2).rstrip('0').rstrip(',') if ',' in es(p,2) else es(p,0)
def P(p):  # puntos
    return {0.5:'0,5',0.75:'0,75',1:'1',1.5:'1,5',0.25:'0,25'}[p]
K=lambda c:c+273
def prob(id_,t,enun,aps,sol,ojo=None,res=''):
    assert abs(sum(p for _,p in aps)-2.5)<1e-9,(id_,sum(p for _,p in aps))
    li=''.join(f'<li>({P(p)} p) {a}</li>' for a,p in aps)
    h=f'<details data-bp="{id_}"><summary>Problema {id_} · {t} <span class="pts">2,5 p</span></summary><p><b>Enunciado.</b> {enun}</p><ol type="a">{li}</ol><h4>Solución</h4><div class="eqb">{sol}</div>'
    if ojo:h+=f'<div class="warn">⚠ {ojo}</div>'
    h+='</details>'
    return {'id':id_,'t':t,'html':h,'res':res}
B=[]
# ---------------- 1 · MOTOR TÉRMICO ----------------
g=[]
Qc,Qf,f=50,32,5;W=Qc-Qf;eta=W/Qc;Pu=W*f;Qf10=Qf*f*600/1000
g.append(prob('1.1','Motor térmico: trabajo, potencia y calor cedido',
 f'Un motor térmico absorbe {Qc} kJ del foco caliente en cada ciclo, cede {Qf} kJ al foco frío y realiza {f} ciclos por segundo.',
 [('Trabajo por ciclo y rendimiento.',.75),('Potencia útil en kW.',.75),('Calor cedido al foco frío en 10 minutos, en MJ.',1)],
 f'a) W = Qc − Qf = {Qc} − {Qf} = {W} kJ<br>   η = W/Qc = {W}/{Qc} = {es(eta,2)} = {es(eta*100,0)} %<br>b) P = W · f = {W} kJ · {f} s⁻¹ = {Pu} kJ/s = {Pu} kW<br>c) Qf(10 min) = {Qf} kJ · {f} s⁻¹ · 600 s = {es(Qf*f*600,0)} kJ = {es(Qf10,0)} MJ',
 'Comprueba que el rendimiento queda entre 0 y 1 y que W = Qc − Qf. Si cambias de kJ a MJ, hazlo al final y con la unidad escrita.',
 f'η = {es(eta*100,0)} %; P = {Pu} kW; Qf = {es(Qf10,0)} MJ'))
Pu,eta,PCI=40,.25,42
Pc=Pu/eta;Qf_h=(Pc-Pu)*3600/1000;m=Pc*3600/(PCI*1000);b=m*1000/Pu
g.append(prob('1.2','Consumo de combustible y calor perdido',
 f'Un motor térmico entrega una potencia útil de {Pu} kW con un rendimiento del {es(eta*100,0)} %. Funciona con gasóleo de PCI = {PCI} MJ/kg.',
 [('Potencia térmica aportada por el combustible.',.75),('Calor cedido al foco frío en una hora, en MJ.',.75),('Masa de combustible consumida por hora y consumo específico en g/kWh.',1)],
 f'a) η = Pu/Pc ⇒ Pc = Pu/η = {Pu}/{es(eta,2)} = {es(Pc,0)} kW<br>b) Pf = Pc − Pu = {es(Pc,0)} − {Pu} = {es(Pc-Pu,0)} kW ⇒ Qf = {es(Pc-Pu,0)} kJ/s · 3600 s = {es(Qf_h*1000,0)} kJ = {es(Qf_h,0)} MJ<br>c) m = Pc·t/PCI = {es(Pc*3600/1000,0)} MJ / {PCI} MJ/kg = {es(m,2)} kg/h<br>   b = m/Pu = {es(m*1000,0)} g / {Pu} kWh = {es(b,1)} g/kWh',
 'El consumo específico se da en g por kWh de energía <b>útil</b>, no de energía del combustible.',
 f'Pc = {es(Pc,0)} kW; Qf = {es(Qf_h,0)} MJ/h; m = {es(m,1)} kg/h; b = {es(b,0)} g/kWh'))
Tcc,Tfc,Qc,W=300,30,600,350
eC=1-K(Tfc)/K(Tcc);e=W/Qc;Wmax=eC*Qc
g.append(prob('1.3','¿Es posible este motor? (análisis crítico)',
 f'Un inventor afirma que su motor, que trabaja entre {Tcc} °C y {Tfc} °C, absorbe {Qc} kJ del foco caliente en cada ciclo y produce {W} kJ de trabajo.',
 [('Rendimiento máximo que permite el segundo principio.',1),('Rendimiento que declara el inventor.',.75),('¿Es posible? Justifica la respuesta y calcula el trabajo máximo por ciclo.',.75)],
 f'a) Tc = {Tcc} + 273 = {K(Tcc)} K ; Tf = {Tfc} + 273 = {K(Tfc)} K<br>   ηC = 1 − Tf/Tc = 1 − {K(Tfc)}/{K(Tcc)} = {es(eC,3)} = {es(eC*100,1)} %<br>b) η = W/Qc = {W}/{Qc} = {es(e,3)} = {es(e*100,1)} %<br>c) {es(e*100,1)} % &gt; {es(eC*100,1)} %: <b>no es posible</b>, ningún motor supera a Carnot entre esos focos.<br>   Wmáx = ηC · Qc = {es(eC,3)} · {Qc} = {es(Wmax,0)} kJ por ciclo (y no {W} kJ)',
 'Pide «interpretar» o «justificar»: no basta con el número, hay que decir que viola el segundo principio.',
 f'ηC = {es(eC*100,1)} %; declarado {es(e*100,1)} % ⇒ imposible; Wmáx = {es(Wmax,0)} kJ'))
B.append(('motor','Simulación 1 · Motor térmico','Balance de energía, rendimiento, potencia y consumo.',g))
# ---------------- 2 · CICLOS Y TRANSFORMACIONES ----------------
g=[]
n,p,V1,V2=2,2e5,10e-3,25e-3
T1=p*V1/(n*R);T2=p*V2/(n*R);Wi=p*(V2-V1);dU=n*1.5*R*(T2-T1);Q=dU+Wi
g.append(prob('2.1','Calentamiento isóbaro de un gas monoatómico',
 f'Un gas ideal monoatómico (n = {n} mol, cv = 3R/2, R = 8,314 J/(mol·K)) se calienta a presión constante de 2 bar desde V₁ = 10 L hasta V₂ = 25 L.',
 [('Temperaturas inicial y final.',.75),('Trabajo realizado por el gas.',.75),('Variación de energía interna y calor absorbido.',1)],
 f'a) T = p·V/(n·R):  T₁ = {es(p,0)}·{es(V1,3)}/({n}·8,314) = {es(T1,1)} K ;  T₂ = {es(p,0)}·{es(V2,3)}/({n}·8,314) = {es(T2,1)} K<br>b) W = p·(V₂ − V₁) = {es(p,0)}·{es(V2-V1,3)} = {es(Wi,0)} J<br>c) ΔU = n·cv·ΔT = {n}·1,5·8,314·{es(T2-T1,1)} = {es(dU,0)} J<br>   Q = ΔU + W = {es(dU,0)} + {es(Wi,0)} = {es(Q,0)} J  (comprobación: Q = n·cp·ΔT con cp = 5R/2)',
 'Convierte litros a m³ (1 L = 10⁻³ m³) y bar a Pa (1 bar = 10⁵ Pa) antes de calcular.',
 f'T₁ = {es(T1,0)} K, T₂ = {es(T2,0)} K; W = {es(Wi,0)} J; ΔU = {es(dU,0)} J; Q = {es(Q,0)} J'))
W12=3e5*4e-3;W34=1e5*(-4e-3);Wn=W12+W34;Qabs=2400;eta=Wn/Qabs;Qfc=Qabs-Wn
g.append(prob('2.2','Ciclo rectangular en el diagrama p–V',
 'Un gas describe el ciclo 1→2→3→4→1: 1→2 isóbara a 3 bar (V de 2 L a 6 L); 2→3 isócora (p baja de 3 a 1 bar); 3→4 isóbara a 1 bar (V de 6 L a 2 L); 4→1 isócora (p sube de 1 a 3 bar). En todo el ciclo el gas absorbe 2,4 kJ.',
 [('Dibuja el ciclo en un diagrama p–V, indica su sentido y calcula el trabajo en las dos isóbaras.',.75),('Trabajo neto del ciclo.',.75),('Rendimiento y calor cedido, e indica si funciona como motor o como máquina frigorífica.',1)],
 f'a) Sentido horario (1→2 arriba, 3→4 abajo). Las isócoras no hacen trabajo.<br>   W₁₂ = p·ΔV = 3·10⁵ · 4·10⁻³ = {es(W12,0)} J ;  W₃₄ = 1·10⁵ · (−4·10⁻³) = {es(W34,0)} J<br>b) Wneto = W₁₂ + W₃₄ = {es(Wn,0)} J  (= área del rectángulo = Δp·ΔV = 2·10⁵·4·10⁻³)<br>c) η = W/Qabs = {es(Wn,0)}/{es(Qabs,0)} = {es(eta,3)} = {es(eta*100,1)} %<br>   Qced = Qabs − W = {es(Qabs,0)} − {es(Wn,0)} = {es(Qfc,0)} J<br>   Sentido horario y W &gt; 0 ⇒ funciona como <b>motor</b>',
 'El trabajo neto es el área encerrada; el sentido horario indica motor, el antihorario máquina frigorífica.',
 f'W₁₂ = {es(W12,0)} J, W₃₄ = {es(W34,0)} J; Wneto = {es(Wn,0)} J; η = {es(eta*100,1)} %; Qced = {es(Qfc,0)} J'))
n,T,Va,Vb,gam=.5,400,5e-3,10e-3,1.4
p1=n*R*T/Va;Wiso=n*R*T*log(Vb/Va);T2=T*(Va/Vb)**(gam-1);cv=2.5*R;Wad=n*cv*(T-T2)
g.append(prob('2.3','Expansión isoterma y expansión adiabática',
 f'Un gas ideal diatómico (n = {es(n,1)} mol, γ = 1,4, cv = 5R/2) está a {T} K con V₁ = 5 L. Se expande hasta V₂ = 10 L: primero por una isoterma y, en otro proceso, por una adiabática reversible.',
 [('Presión inicial en bar.',.75),('Trabajo y calor en la expansión isoterma.',.75),('Temperatura final y trabajo en la expansión adiabática.',1)],
 f'a) p₁ = n·R·T/V₁ = {es(n,1)}·8,314·{T}/0,005 = {es(p1,0)} Pa = {es(p1/1e5,2)} bar<br>b) Isoterma: ΔU = 0 ⇒ Q = W = n·R·T·ln(V₂/V₁) = {es(n,1)}·8,314·{T}·ln 2 = {es(Wiso,0)} J<br>c) Adiabática: T·V^(γ−1) = cte ⇒ T₂ = {T}·(5/10)^0,4 = {es(T2,1)} K<br>   Q = 0 ⇒ W = −ΔU = n·cv·(T₁ − T₂) = {es(n,1)}·{es(cv,2)}·{es(T-T2,1)} = {es(Wad,0)} J',
 'A igual expansión, la isoterma da más trabajo que la adiabática, porque en esta la temperatura baja y la presión cae más deprisa.',
 f'p₁ = {es(p1/1e5,2)} bar; Wiso = {es(Wiso,0)} J; T₂ = {es(T2,0)} K; Wad = {es(Wad,0)} J'))
B.append(('ciclos','Simulación 2 · Ciclos y transformaciones p–V','Isóbara, isócora, isoterma y adiabática; trabajo, ΔU, Q y rendimiento del ciclo.',g))
# ---------------- 3 · CARNOT ----------------
g=[]
Tcc,Tfc,Qc=400,40,900
eC=1-K(Tfc)/K(Tcc);W=eC*Qc;Qf=Qc-W
g.append(prob('3.1','Motor de Carnot entre dos focos',
 f'Un motor de Carnot trabaja entre {Tcc} °C y {Tfc} °C y absorbe {Qc} kJ del foco caliente en cada ciclo.',
 [('Rendimiento del motor.',1),('Trabajo por ciclo.',.75),('Calor cedido al foco frío.',.75)],
 f'a) Tc = {K(Tcc)} K ; Tf = {K(Tfc)} K ; η = 1 − Tf/Tc = 1 − {K(Tfc)}/{K(Tcc)} = {es(eC,3)} = {es(eC*100,1)} %<br>b) W = η·Qc = {es(eC,3)}·{Qc} = {es(W,1)} kJ<br>c) Qf = Qc − W = {Qc} − {es(W,1)} = {es(Qf,1)} kJ',
 'Las temperaturas de Carnot siempre en kelvin.',
 f'η = {es(eC*100,1)} %; W = {es(W,1)} kJ; Qf = {es(Qf,1)} kJ'))
Tcc,Tfc,k,Pu=480,35,.55,12
eC=1-K(Tfc)/K(Tcc);e=k*eC;Pc=Pu/e;Pf=Pc-Pu
g.append(prob('3.2','Turbina real como fracción de Carnot',
 f'Una turbina de vapor trabaja entre {Tcc} °C y {Tfc} °C y su rendimiento es el {es(k*100,0)} % del de Carnot. Entrega {Pu} MW de potencia útil.',
 [('Rendimiento de Carnot entre esos focos.',.75),('Rendimiento real de la turbina.',.75),('Potencia térmica absorbida y potencia térmica cedida al foco frío.',1)],
 f'a) Tc = {K(Tcc)} K ; Tf = {K(Tfc)} K ; ηC = 1 − {K(Tfc)}/{K(Tcc)} = {es(eC,3)} = {es(eC*100,1)} %<br>b) η = {es(k,2)}·ηC = {es(k,2)}·{es(eC,3)} = {es(e,3)} = {es(e*100,1)} %<br>c) Pc = Pu/η = {Pu}/{es(e,3)} = {es(Pc,1)} MW ;  Pf = Pc − Pu = {es(Pc,1)} − {Pu} = {es(Pf,1)} MW',
 'Primero Carnot y después la fracción: la turbina real siempre rinde menos que Carnot.',
 f'ηC = {es(eC*100,1)} %; η = {es(e*100,1)} %; Pc = {es(Pc,1)} MW; Pf = {es(Pf,1)} MW'))
eta,Qf,Tfc=.4,1200,27
Tf=K(Tfc);Tc=Tf/(1-eta);Qc=Qf/(1-eta);W=Qc-Qf
g.append(prob('3.3','Despejar temperaturas y calores en Carnot',
 f'Un motor de Carnot tiene un rendimiento del {es(eta*100,0)} % y cede {Qf} J al foco frío, que está a {Tfc} °C.',
 [('Temperatura del foco frío en kelvin.',.75),('Temperatura del foco caliente en K y en °C.',1),('Calor absorbido y trabajo producido.',.75)],
 f'a) Tf = {Tfc} + 273 = {Tf} K<br>b) η = 1 − Tf/Tc ⇒ Tc = Tf/(1 − η) = {Tf}/{es(1-eta,1)} = {es(Tc,0)} K = {es(Tc-273,0)} °C<br>c) Qf/Qc = 1 − η ⇒ Qc = Qf/(1 − η) = {Qf}/{es(1-eta,1)} = {es(Qc,0)} J ;  W = Qc − Qf = {es(W,0)} J',
 None,
 f'Tf = {Tf} K; Tc = {es(Tc,0)} K ({es(Tc-273,0)} °C); Qc = {es(Qc,0)} J; W = {es(W,0)} J'))
B.append(('carnot','Simulación 3 · Ciclo de Carnot','Rendimiento máximo, fracción de Carnot, temperaturas y calores.',g))
# ---------------- 4 · FRÍO Y BOMBA ----------------
g=[]
cop,Pe,Tfc,Tac,t=3.2,400,-20,25,2
Qf=cop*Pe*t*3600/1e6;Wt=Pe*t*3600/1e6;Qc=Qf+Wt
copC=K(Tfc)/(K(Tac)-K(Tfc));Pmin=cop*Pe/copC
g.append(prob('4.1','Congelador doméstico',
 f'Un congelador con una eficiencia (COP) real de {es(cop,1)} consume {Pe} W y mantiene su interior a {Tfc} °C en una cocina a {Tac} °C. Durante {t} horas:',
 [('Energía extraída del interior, en MJ.',1),('Energía cedida al ambiente, en MJ.',.5),('COP máximo teórico entre esas temperaturas y potencia eléctrica mínima para extraer el mismo calor por segundo.',1)],
 f'a) W = P·t = {Pe}·{t}·3600 = {es(Pe*t*3600,0)} J = {es(Wt,3)} MJ<br>   Qf = COP·W = {es(cop,1)}·{es(Wt,3)} = {es(Qf,3)} MJ<br>b) Qc = Qf + W = {es(Qf,3)} + {es(Wt,3)} = {es(Qc,3)} MJ<br>c) Tf = {K(Tfc)} K ; Tc = {K(Tac)} K ; COPC = Tf/(Tc − Tf) = {K(Tfc)}/{K(Tac)-K(Tfc)} = {es(copC,2)}<br>   Qf por segundo = COP·P = {es(cop,1)}·{Pe} = {es(cop*Pe,0)} W ⇒ Pmín = {es(cop*Pe,0)}/{es(copC,2)} = {es(Pmin,0)} W',
 'El COP real (3,2) es siempre menor que el de Carnot (5,6): si te sale mayor, hay un error.',
 f'Qf = {es(Qf,2)} MJ; Qc = {es(Qc,2)} MJ; COPC = {es(copC,2)}; Pmín = {es(Pmin,0)} W'))
Qc,cop,hh,tar=8,4,8,.18
Pel=Qc/cop;Qfx=Qc-Pel;Eh=Pel*hh;cost=Eh*tar;Er=Qc*hh;costr=Er*tar
g.append(prob('4.2','Bomba de calor frente a resistencia eléctrica',
 f'Una bomba de calor con COP = {cop} aporta {Qc} kW de calefacción a una vivienda y funciona {hh} h al día. El kWh eléctrico cuesta {es(tar,2)} €.',
 [('Potencia eléctrica consumida.',.75),('Potencia térmica que toma del exterior.',.75),('Coste diario de la bomba y de una resistencia eléctrica que diera la misma calefacción.',1)],
 f'a) COP = Qc/W ⇒ W = {Qc}/{cop} = {es(Pel,1)} kW<br>b) Qf = Qc − W = {Qc} − {es(Pel,1)} = {es(Qfx,1)} kW<br>c) Bomba: {es(Pel,1)} kW · {hh} h = {es(Eh,0)} kWh ⇒ {es(Eh,0)}·{es(tar,2)} = {es(cost,2)} €<br>   Resistencia: {Qc} kW · {hh} h = {es(Er,0)} kWh ⇒ {es(Er,0)}·{es(tar,2)} = {es(costr,2)} €',
 'En una bomba de calor lo útil es el calor <b>entregado</b> Qc, no el extraído: COPBC = Qc/W.',
 f'W = {es(Pel,1)} kW; Qf = {es(Qfx,1)} kW; coste {es(cost,2)} € frente a {es(costr,2)} €'))
Tfc,Tcc,Wp,k=5,25,1.2,.3
cc=K(Tcc)/(K(Tcc)-K(Tfc));Qc=cc*Wp;Qf=Qc-Wp;cr=k*cc;Qcr=cr*Wp
g.append(prob('4.3','Bomba de calor de Carnot y bomba real',
 f'Una bomba de calor ideal (Carnot) toma calor del exterior a {Tfc} °C y calienta una vivienda a {Tcc} °C. Consume {es(Wp,1)} kW.',
 [('Eficiencia (COP) de la bomba ideal.',1),('Potencia calorífica entregada y potencia que toma del exterior.',.75),('Potencia calorífica si una bomba real, con la misma potencia eléctrica, alcanza el 30 % del COP ideal.',.75)],
 f'a) Tc = {K(Tcc)} K ; Tf = {K(Tfc)} K ; COPBC,C = Tc/(Tc − Tf) = {K(Tcc)}/{K(Tcc)-K(Tfc)} = {es(cc,1)}<br>b) Qc = COP·W = {es(cc,1)}·{es(Wp,1)} = {es(Qc,1)} kW ;  Qf = Qc − W = {es(Qc,1)} − {es(Wp,1)} = {es(Qf,1)} kW<br>c) COP real = {es(k,1)}·{es(cc,1)} = {es(cr,2)} ⇒ Qc = {es(cr,2)}·{es(Wp,1)} = {es(Qcr,2)} kW',
 'Cuidado con la fórmula: la bomba usa Tc/(Tc − Tf) y la frigorífica Tf/(Tc − Tf).',
 f'COPC = {es(cc,1)}; Qc = {es(Qc,1)} kW; Qf = {es(Qf,1)} kW; Qc real = {es(Qcr,1)} kW'))
B.append(('frio','Simulación 4 · Frigorífico y bomba de calor','COP, calor extraído y cedido, Carnot y comparación con la máquina real.',g))
# ---------------- 5 · CUATRO TIEMPOS ----------------
g=[]
D,L,r,n=88,82,11,6000
Vd=pi*D**2/4*L/1000;Vc=Vd/(r-1);f=n/120;Vasp=Vd*n/2/1000
g.append(prob('5.1','Motor monocilíndrico de cuatro tiempos',
 f'Un motor de cuatro tiempos y un cilindro tiene un diámetro de {D} mm, una carrera de {L} mm y una relación de compresión de {r}:1. Gira a {es(n,0)} rpm.',
 [('Cilindrada en cm³.',.75),('Volumen de la cámara de combustión.',.75),('Carreras de expansión por segundo y volumen de mezcla desplazado por minuto, en litros.',1)],
 f'a) Vd = π·D²·L/4 = π·{es(D/10,1)}²·{es(L/10,1)}/4 = {es(Vd,1)} cm³<br>b) r = (Vc + Vd)/Vc ⇒ Vc = Vd/(r − 1) = {es(Vd,1)}/{r-1} = {es(Vc,1)} cm³<br>c) 4 tiempos: f = n/120 = {es(n,0)}/120 = {es(f,0)} carreras de expansión por segundo<br>   Volumen desplazado por minuto = Vd·(n/2) = {es(Vd,1)}·{es(n/2,0)} = {es(Vd*n/2,0)} cm³ = {es(Vasp,0)} L/min (valor teórico máximo)',
 'En un motor de 4 tiempos solo hay una expansión cada dos vueltas del cigüeñal (por eso n/120 y n/2).',
 f'Vd = {es(Vd,1)} cm³; Vc = {es(Vc,1)} cm³; f = {es(f,0)} s⁻¹; {es(Vasp,0)} L/min'))
z,D,L,r,Pu,n=4,76,82,10.5,85,5500
Vd=pi*D**2/4*L/1000;Vt=z*Vd;Vc=Vd/(r-1);w=2*pi*n/60;M=Pu*1000/w
g.append(prob('5.2','Motor de cuatro cilindros: cilindrada, cámara y par',
 f'Un motor de {z} cilindros tiene D = {D} mm, L = {L} mm y relación de compresión {es(r,1)}:1. Desarrolla {Pu} kW a {es(n,0)} rpm.',
 [('Cilindrada unitaria y cilindrada total.',.75),('Volumen de la cámara de combustión de cada cilindro.',.75),('Velocidad angular y par motor.',1)],
 f'a) Vd = π·{es(D/10,1)}²·{es(L/10,1)}/4 = {es(Vd,1)} cm³ ;  Vt = {z}·Vd = {es(Vt,1)} cm³<br>b) Vc = Vd/(r − 1) = {es(Vd,1)}/{es(r-1,1)} = {es(Vc,1)} cm³<br>c) ω = 2π·n/60 = 2π·{es(n,0)}/60 = {es(w,1)} rad/s ;  M = P/ω = {es(Pu*1000,0)}/{es(w,1)} = {es(M,1)} N·m',
 'Convierte mm a cm antes de calcular volúmenes en cm³, y las rpm a rad/s antes de dividir la potencia.',
 f'Vd = {es(Vd,1)} cm³; Vt = {es(Vt,0)} cm³; Vc = {es(Vc,1)} cm³; M = {es(M,1)} N·m'))
M1,n1,P2,n2,t=280,1800,70,3800,15
w1=2*pi*n1/60;P1=M1*w1/1000;w2=2*pi*n2/60;M2=P2*1000/w2;cv=P2*1000/735.5;E=P2*t/60
g.append(prob('5.3','Curvas de par y potencia de un motor diésel',
 f'Un motor diésel de tres cilindros da su par máximo de {M1} N·m a {es(n1,0)} rpm y su potencia máxima de {P2} kW a {es(n2,0)} rpm.',
 [('Potencia en kW que desarrolla con el par máximo.',.75),('Par que da con la potencia máxima.',.75),('Potencia máxima en CV (1 CV = 735,5 W) y energía útil en {} minutos a esa potencia, en kWh y MJ.'.format(t),1)],
 f'a) ω₁ = 2π·{es(n1,0)}/60 = {es(w1,1)} rad/s ;  P = M·ω = {M1}·{es(w1,1)} = {es(P1*1000,0)} W = {es(P1,1)} kW<br>b) ω₂ = 2π·{es(n2,0)}/60 = {es(w2,1)} rad/s ;  M = P/ω = {es(P2*1000,0)}/{es(w2,1)} = {es(M2,1)} N·m<br>c) P = {es(P2*1000,0)}/735,5 = {es(cv,1)} CV ;  E = P·t = {P2} kW · {es(t/60,2)} h = {es(E,1)} kWh = {es(E*3.6,0)} MJ',
 'El par máximo y la potencia máxima ocurren a regímenes distintos: no mezcles los datos de uno con el otro.',
 f'P = {es(P1,1)} kW; M = {es(M2,1)} N·m; {es(cv,1)} CV; E = {es(E,1)} kWh'))
B.append(('cuatro','Simulación 5 · Motor de cuatro tiempos','Cilindrada, relación de compresión, par, potencia y régimen.',g))
# ---------------- 6 · CALCULADORA TÉCNICA ----------------
g=[]
Pu,Lh,rho,PCI=90,28,.75,44
mh=Lh*rho;Pc=mh*PCI*1000/3600;eta=Pu/Pc;b=mh*1000/Pu
g.append(prob('6.1','Consumo, rendimiento y consumo específico',
 f'Un motor de gasolina desarrolla {Pu} kW efectivos y consume {Lh} L/h de gasolina (ρ = {es(rho,2)} kg/L, PCI = {PCI} MJ/kg).',
 [('Caudal másico de combustible, en kg/h.',.75),('Potencia suministrada por el combustible, en kW.',.75),('Rendimiento del motor y consumo específico en g/kWh.',1)],
 f'a) m = V·ρ = {Lh}·{es(rho,2)} = {es(mh,1)} kg/h<br>b) Pc = m·PCI/t = {es(mh,1)}·{PCI}·10³ kJ/3600 s = {es(Pc,1)} kW<br>c) η = Pu/Pc = {Pu}/{es(Pc,1)} = {es(eta,3)} = {es(eta*100,1)} %<br>   b = m/Pu = {es(mh*1000,0)} g / {Pu} kWh = {es(b,1)} g/kWh',
 'Mantén las unidades: kg/h con MJ/kg dan MJ/h; divide entre 3,6 para pasar a kW.',
 f'm = {es(mh,1)} kg/h; Pc = {es(Pc,0)} kW; η = {es(eta*100,1)} %; b = {es(b,0)} g/kWh'))
Pind,l1,l2,n=80,.12,.06,3000
Pl=Pind*(l1+l2);Pe=Pind-Pl;em=Pe/Pind;w=2*pi*n/60;M=Pe*1000/w
g.append(prob('6.2','Pérdidas porcentuales y rendimiento mecánico',
 f'Un motor desarrolla una potencia indicada de {Pind} kW. Las pérdidas por rozamiento y por el accionamiento de accesorios son, respectivamente, el {es(l1*100,0)} % y el {es(l2*100,0)} % de la potencia indicada. Gira a {es(n,0)} rpm.',
 [('Potencia total perdida.',.5),('Potencia efectiva y rendimiento mecánico.',1),('Par motor efectivo.',1)],
 f'a) Pperd = ({es(l1,2)} + {es(l2,2)})·{Pind} = {es(l1+l2,2)}·{Pind} = {es(Pl,1)} kW<br>b) Pef = Pind − Pperd = {Pind} − {es(Pl,1)} = {es(Pe,1)} kW ;  ηm = Pef/Pind = {es(Pe,1)}/{Pind} = {es(em,2)} = {es(em*100,0)} %<br>c) ω = 2π·{es(n,0)}/60 = {es(w,1)} rad/s ;  M = Pef/ω = {es(Pe*1000,0)}/{es(w,1)} = {es(M,1)} N·m',
 'Las pérdidas se suman <b>sobre la misma potencia de referencia</b> (la indicada), no una sobre otra.',
 f'Pperd = {es(Pl,1)} kW; Pef = {es(Pe,1)} kW; ηm = {es(em*100,0)} %; M = {es(M,1)} N·m'))
Pm,tt,eta,PCI,rho,km=18,2,.3,42,.84,180
Eu=Pm*tt;Es=Eu*3.6/eta;mc=Es/PCI;Vl=mc/rho;l100=Vl/km*100
g.append(prob('6.3','Energía útil y gasto de combustible en un trayecto',
 f'Un motor diésel entrega una potencia media de {Pm} kW durante {tt} horas, con un rendimiento global del {es(eta*100,0)} %. El gasóleo tiene PCI = {PCI} MJ/kg y ρ = {es(rho,2)} kg/L. En ese tiempo el vehículo recorre {km} km.',
 [('Energía útil en kWh y en MJ.',.75),('Energía suministrada por el combustible y masa consumida.',1),('Volumen de gasóleo y consumo en L/100 km.',.75)],
 f'a) E = P·t = {Pm}·{tt} = {es(Eu,0)} kWh = {es(Eu*3.6,1)} MJ<br>b) Esum = Eútil/η = {es(Eu*3.6,1)}/{es(eta,1)} = {es(Es,0)} MJ ;  m = Esum/PCI = {es(Es,0)}/{PCI} = {es(mc,2)} kg<br>c) V = m/ρ = {es(mc,2)}/{es(rho,2)} = {es(Vl,1)} L ;  consumo = {es(Vl,1)} L/{km} km · 100 = {es(l100,1)} L/100 km',
 '1 kWh = 3,6 MJ. El rendimiento relaciona energía útil y energía del combustible, no al revés.',
 f'E = {es(Eu,0)} kWh; m = {es(mc,1)} kg; V = {es(Vl,1)} L; {es(l100,1)} L/100 km'))
B.append(('calculos','Calculadora técnica','Potencia, par, energía, consumo, pérdidas y rendimiento.',g))
# ---------------- SALIDA JS (formato de la plataforma: LAB.banco) ----------------
import os
groups=json.dumps([{'k':k,'n':n,'d':d,'p':[{'id':x['id'],'t':x['t'],'html':x['html'],'res':x['res']} for x in g]} for k,n,d,g in B],ensure_ascii=False)
out='/* ===== Banco de problemas tipo EvAU · datos (generados y verificados con Python: tools/gen_banco_maquinas.py) ===== */\nLAB.banco={\n'+' intro:\'<p>Cada laboratorio tiene <b>tres problemas completos</b> con el formato del examen: enunciado con datos, apartados con su puntuación (2,5 puntos en total) y solución razonada. Los enunciados son originales, inspirados en el estilo de los modelos de la UCLM; comprueba tu resultado con el desplegable.</p><p class="muted">Usamos T(K) = t(°C) + 273 y R = 8,314 J/(mol·K). Intenta resolver el problema en tu cuaderno antes de abrir la solución.</p>\','+'\n groups:'+groups+'\n};\n'
dst=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src','tei2','maquinas-termicas','banco.js')
open(dst,'w',encoding='utf-8').write(out)
print(len(out),sum(len(g) for *_,g in B),'problemas ->',os.path.normpath(dst))
