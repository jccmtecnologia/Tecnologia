(function(root){"use strict";
/** Programas de ejemplo en MicroPython para la Raspberry Pi Pico virtual. Son datos: el motor no los conoce. Los nombres son públicos
 * (?programa=<nombre>) y cada uno tiene un montaje del banco con el mismo nombre (montajes/montajes.js). */
const PROGRAMS=[
{id:"pico-led",label:"Parpadeo de un LED",hint:"El LED está en GP13. Cambia los tiempos de sleep() o prueba con \"LED\" en vez de 13: es el LED de la propia placa.",source:`# Un LED que se enciende y se apaga
from machine import Pin
from time import sleep

led = Pin(13, Pin.OUT)

while True:
    led.on()
    sleep(1)
    led.off()
    sleep(0.5)
`},
{id:"pico-semaforo",label:"Semáforo con botón",hint:"Verde en GP13, ámbar en GP14, rojo en GP15 y botón en GP2. Pulsa el botón del banco para pedir paso.",source:`# Semáforo: está en verde hasta que alguien pulsa el botón
from machine import Pin
from time import sleep

verde = Pin(13, Pin.OUT)
ambar = Pin(14, Pin.OUT)
rojo = Pin(15, Pin.OUT)
boton = Pin(2, Pin.IN, Pin.PULL_UP)

def encender(luz):
    for otra in (verde, ambar, rojo):
        otra.off()
    luz.on()

while True:
    encender(verde)
    while boton.value() == 1:   # con PULL_UP, 0 es pulsado
        sleep(0.05)
    print("Peatón esperando")
    sleep(1)
    encender(ambar)
    sleep(2)
    encender(rojo)
    sleep(4)
`},
{id:"pico-pulsador",label:"Pulsador que cuenta",hint:"El botón une GP2 con 3,3 V y PULL_DOWN lo mantiene a 0 al soltarlo. Cada pulsación cambia el LED y se cuenta en el monitor.",source:`# Cada pulsación cambia el LED y se cuenta
from machine import Pin
from time import sleep_ms

boton = Pin(2, Pin.IN, Pin.PULL_DOWN)
led = Pin(13, Pin.OUT)
veces = 0
antes = 0

while True:
    ahora = boton.value()
    if ahora == 1 and antes == 0:
        led.toggle()
        veces += 1
        print("Pulsaciones:", veces)
    antes = ahora
    sleep_ms(20)
`},
{id:"pico-termostato",label:"Termostato con el LED de la placa",hint:"El potenciómetro, en GP26, hace de sensor de 10 a 30 grados. El LED de la placa hace de calefactor.",source:`# Termostato: el potenciómetro hace de sensor de temperatura
from machine import ADC, Pin
from time import sleep

sensor = ADC(Pin(26))
calefactor = Pin("LED", Pin.OUT)

def temperatura():
    return 10 + sensor.read_u16() * 20 / 65535

while True:
    grados = temperatura()
    if grados < 19:
        calefactor.on()
    elif grados > 21:
        calefactor.off()
    print(round(grados, 1), "grados")
    sleep(1)
`},
{id:"pico-brillo",label:"Brillo de un LED con PWM",hint:"El LED se enciende y se apaga 1000 veces por segundo: cuanto más tiempo está encendido en cada vuelta, más brilla. duty_u16 va de 0 a 65535, igual que read_u16.",source:`# El potenciómetro regula el brillo del LED
from machine import ADC, PWM, Pin
from time import sleep_ms

mando = ADC(Pin(26))
led = PWM(Pin(13), freq=1000, duty_u16=0)

while True:
    led.duty_u16(mando.read_u16())
    sleep_ms(20)
`},
{id:"pico-servo",label:"Servo con un potenciómetro",hint:"Un servo entiende 50 pulsos por segundo: su duración dice el ángulo. Se alimenta de VBUS, los 5 V del USB, y su señal sale de GP15.",source:`# El servo sigue al potenciómetro
from machine import ADC, PWM, Pin
from time import sleep_ms

mando = ADC(Pin(26))
servo = PWM(Pin(15), freq=50)

def mover(grados):
    # de 0,5 ms (0 grados) a 2,4 ms (180 grados)
    pulso = 500_000 + 1_900_000 * grados // 180
    servo.duty_ns(pulso)

while True:
    grados = mando.read_u16() * 180 // 65535
    mover(grados)
    sleep_ms(20)
`}
];
const api={list:()=>PROGRAMS.map(p=>({...p})),get:id=>{const p=PROGRAMS.find(x=>x.id===id);return p?{...p}:null;}};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.PicoPrograms=api;
})(typeof globalThis!=="undefined"?globalThis:this);
