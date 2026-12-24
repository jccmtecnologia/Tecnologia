"use strict";
(function(root){
  function samples({amplitudeRms,frequency,timeSeconds,phaseRad=0,count=96,dc=false}={}){
    if(!Number.isFinite(amplitudeRms)||amplitudeRms<0)throw new RangeError("La amplitud RMS debe ser finita y no negativa.");
    if(!Number.isFinite(frequency)||frequency<=0)throw new RangeError("La frecuencia debe ser positiva y finita.");
    if(!Number.isFinite(timeSeconds)||timeSeconds<=0)throw new RangeError("La ventana temporal debe ser positiva y finita.");
    if(!Number.isFinite(phaseRad)||!Number.isInteger(count)||count<2)throw new RangeError("Fase o número de muestras no válido.");
    const peak=amplitudeRms*Math.SQRT2;
    return Array.from({length:count},(_,i)=>{
      const t=timeSeconds*i/(count-1);
      return dc?amplitudeRms:peak*Math.sin(2*Math.PI*frequency*t+phaseRad);
    });
  }
  function path(values,{x=650,y=87,width=196,height=22,scale}={}){
    if(!Array.isArray(values)||values.length<2)throw new TypeError("Se necesitan al menos dos muestras.");
    const max=Math.max(1e-12,...values.map(v=>Math.abs(v)));
    const factor=Number.isFinite(scale)&&scale>0?scale:height/max;
    return values.map((v,i)=>`${i?"L":"M"}${(x+width*i/(values.length-1)).toFixed(2)} ${(y-v*factor).toFixed(2)}`).join(" ");
  }
  /** Menor valor de la serie 1-2-5 que no baja del mínimo: las posiciones de un mando real. */
  function scale125(minimum){
    if(!Number.isFinite(minimum)||minimum<=0)return 1;
    const decade=Math.pow(10,Math.floor(Math.log10(minimum)));
    return Number(([1,2,5,10].find(k=>k*decade>=minimum*(1-1e-9))*decade).toPrecision(1));
  }
  /**
   * Escalas por división. La tensión ocupa entre 1,44 y 3,6 divisiones y la corriente entre 0,56 y 1,4:
   * así las dos trazas no se tapan aunque estén en fase. La ventana muestra de 2 a 5 periodos en 10 divisiones.
   */
  function settings({voltagePeak,currentPeak,frequency}){
    return{voltsPerDiv:scale125(voltagePeak/3.6),ampsPerDiv:scale125(currentPeak/1.4),secondsPerDiv:scale125(.2/frequency)};
  }
  const api={samples,path,scale125,settings};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  root.ElectronicsOscilloscope=api;
})(typeof globalThis!=="undefined"?globalThis:this);
