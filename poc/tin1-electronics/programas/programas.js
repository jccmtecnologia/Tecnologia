(function(root){"use strict";
/** Programas de ejemplo para la placa virtual. Son datos: el motor no los conoce. Los nombres son públicos (?programa=<nombre>).
 * Cada uno tiene un montaje del banco con el mismo nombre (montajes/montajes.js): ?montaje=<nombre> abre los dos. */
const PROGRAMS=[
{id:"arduino-parpadeo",label:"Parpadeo: el LED de la placa",hint:"Cambia los tiempos de delay() y observa el LED L, que está en el pin 13.",source:`// El LED de la placa se enciende y se apaga
const int LED = 13;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);
  delay(1000);
  digitalWrite(LED, LOW);
  delay(500);
}
`},
{id:"arduino-semaforo",label:"Semáforo con tres luces",hint:"Rojo en el pin 10, ámbar en el 9 y verde en el 8. Prueba a añadir un ámbar intermitente.",source:`// Semáforo: verde, ámbar y rojo
const int VERDE = 8;
const int AMBAR = 9;
const int ROJO = 10;

void setup() {
  pinMode(VERDE, OUTPUT);
  pinMode(AMBAR, OUTPUT);
  pinMode(ROJO, OUTPUT);
}

void encender(int luz, int segundos) {
  digitalWrite(luz, HIGH);
  delay(segundos * 1000L);
  digitalWrite(luz, LOW);
}

void loop() {
  encender(VERDE, 4);
  encender(AMBAR, 1);
  encender(ROJO, 4);
}
`},
{id:"arduino-pulsador",label:"Pulsador con INPUT_PULLUP",hint:"Con INPUT_PULLUP, el pin lee HIGH suelto y LOW pulsado.",source:`// El LED se enciende mientras se pulsa
const int PULSADOR = 2;
const int LED = 13;

void setup() {
  pinMode(PULSADOR, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  bool pulsado = digitalRead(PULSADOR) == LOW;
  digitalWrite(LED, pulsado);
}
`},
{id:"arduino-potenciometro",label:"Brillo con un potenciómetro",hint:"Mueve la tensión de A0 y compara la lectura, de 0 a 1023, con el valor de PWM, de 0 a 255.",source:`// El brillo del LED del pin 9 sigue al potenciómetro de A0
const int LED = 9;

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int lectura = analogRead(A0);
  int brillo = map(lectura, 0, 1023, 0, 255);
  analogWrite(LED, brillo);

  Serial.print("Lectura: ");
  Serial.print(lectura);
  Serial.print("  Brillo: ");
  Serial.println(brillo);
  delay(200);
}
`},
{id:"arduino-millis",label:"Dos tareas a la vez con millis()",hint:"El LED parpadea y el pulsador se cuenta sin perder pulsaciones, porque no hay ningún delay().",source:`// Parpadear y contar pulsaciones sin usar delay()
const int PULSADOR = 2;
const int LED = 13;
const unsigned long INTERVALO = 500;

unsigned long anterior = 0;
bool encendido = false;
int estadoAnterior = HIGH;
int pulsaciones = 0;

void setup() {
  pinMode(PULSADOR, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  unsigned long ahora = millis();
  if (ahora - anterior >= INTERVALO) {
    anterior = ahora;
    encendido = !encendido;
    digitalWrite(LED, encendido);
  }

  int estado = digitalRead(PULSADOR);
  if (estado == LOW && estadoAnterior == HIGH) {
    pulsaciones++;
    Serial.print("Pulsaciones: ");
    Serial.println(pulsaciones);
  }
  estadoAnterior = estado;
}
`},
{id:"arduino-ordenes",label:"Órdenes por el puerto serie",hint:"Inicia el programa, escribe A120; o B0; en el monitor serie y pulsa Enviar. Es lo que recibe un robot desde una aplicación móvil.",source:`// Una letra, un número y un punto y coma: A120; o B0;
const int MOTOR_A = 5;
const int MOTOR_B = 6;

void setup() {
  pinMode(MOTOR_A, OUTPUT);
  pinMode(MOTOR_B, OUTPUT);
  Serial.begin(9600);
  Serial.println("Esperando órdenes");
}

void loop() {
  if (Serial.available() > 0) {
    String orden = Serial.readStringUntil(';');
    orden.trim();
    char motor = orden.charAt(0);
    int velocidad = constrain(orden.substring(1).toInt(), 0, 255);

    if (motor == 'A') {
      analogWrite(MOTOR_A, velocidad);
    } else if (motor == 'B') {
      analogWrite(MOTOR_B, velocidad);
    } else {
      Serial.println("Orden desconocida");
      return;
    }
    Serial.print("Motor ");
    Serial.print(motor);
    Serial.print(": ");
    Serial.println(velocidad);
  }
}
`},
{id:"arduino-luz-nocturna",label:"Luz nocturna con LDR",hint:"Baja la luz de la LDR en el banco. Hay dos umbrales distintos para que el LED no parpadee en el límite.",source:`// El LED se enciende al oscurecer
const int LDR = A0;
const int LED = 9;
const int NOCHE = 400;   // por debajo, se enciende
const int DIA = 500;     // por encima, se apaga

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int luz = analogRead(LDR);
  if (luz < NOCHE) {
    digitalWrite(LED, HIGH);
  } else if (luz > DIA) {
    digitalWrite(LED, LOW);
  }
  Serial.println(luz);
  delay(200);
}
`},
{id:"arduino-servo",label:"Servo con un potenciómetro",hint:"map() convierte la lectura, de 0 a 1023, en un ángulo de 0 a 180 grados.",source:`// El servo del pin 9 sigue al potenciómetro de A0
#include <Servo.h>

Servo brazo;

void setup() {
  brazo.attach(9);
  Serial.begin(9600);
}

void loop() {
  int lectura = analogRead(A0);
  int angulo = map(lectura, 0, 1023, 0, 180);
  brazo.write(angulo);
  Serial.println(angulo);
  delay(50);
}
`},
];
const api={list:()=>PROGRAMS.map(({id,label})=>({id,label})),get:id=>{const p=PROGRAMS.find(x=>x.id===id);return p?{...p}:null;}};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.ArduinoPrograms=api;
})(typeof globalThis!=="undefined"?globalThis:this);
