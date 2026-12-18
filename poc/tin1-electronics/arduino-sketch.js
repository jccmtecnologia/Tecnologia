(function(root){"use strict";
/* Copia de arduino/potentiometer_json_v1.ino para poder verla y descargarla desde la página.
   tests/test_arduino_serial.js comprueba que las dos son idénticas. */
const name="potentiometer_json_v1.ino";
const source=String.raw`/*
 * EducApp · Arduino potenciómetro · protocolo serie JSON v1
 * Cableado: extremos del potenciómetro a 5V y GND; cursor a A0.
 * Alimentación por USB. No conectar cargas ni actuadores a pines de E/S.
 */
const int ANALOG_PIN = A0;
const unsigned long SAMPLE_INTERVAL_MS = 100;
unsigned long lastSample = 0;
void setup() {
  Serial.begin(115200);
}
void loop() {
  const unsigned long now = millis();
  if (now - lastSample < SAMPLE_INTERVAL_MS) return;
  lastSample = now;
  const int raw = analogRead(ANALOG_PIN);
  const int maxValue = 1023; // Arduino UNO/Nano clásico de 10 bits.
  const float normalized = (float)raw / (float)maxValue;
  Serial.print("{\"version\":1,\"type\":\"analog\",\"board\":\"uno\",\"channel\":0,\"raw\":");
  Serial.print(raw);
  Serial.print(",\"max\":");
  Serial.print(maxValue);
  Serial.print(",\"value\":");
  Serial.print(normalized, 6);
  Serial.println("}");
}
`;
const api={name,source};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.ArduinoSketch=api;
})(typeof globalThis!=="undefined"?globalThis:this);
