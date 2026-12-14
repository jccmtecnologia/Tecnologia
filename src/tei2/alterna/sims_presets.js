/* Montajes didácticos precargados de corriente alterna. Los controles siguen editables. */
(function(){
const $=id=>document.getElementById(id);
function setInput(id,value){const el=$(id);el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}))}
function setCheck(id,value){const el=$(id);el.checked=value;el.dispatchEvent(new Event('change',{bubbles:true}))}
const serie={
 r:{seV:120,seF:50,seR:60,seHasL:false,seL:150,seHasC:false,seC:150},
 rl:{seV:120,seF:50,seR:60,seHasL:true,seL:150,seHasC:false,seC:150},
 rc:{seV:120,seF:50,seR:60,seHasL:false,seL:150,seHasC:true,seC:100},
 'rlc-ind':{seV:120,seF:50,seR:40,seHasL:true,seL:250,seHasC:true,seC:100},
 'rlc-cap':{seV:120,seF:50,seR:40,seHasL:true,seL:47,seHasC:true,seC:47},
 'rlc-res':{seV:120,seF:50,seR:40,seHasL:true,seL:100,seHasC:true,seC:100}
};
$('sePreset').addEventListener('change',e=>{const v=serie[e.target.value];if(!v)return;Object.entries(v).forEach(([k,x])=>k==='seHasL'||k==='seHasC'?setCheck(k,x):setInput(k,x))});
const parallel={
 'par-rlc':{mode:'par',n:3,met:'cx',paV:120,paF:50,paT1:'R',paR1:60,paT2:'RL',paR2:80,paL2:150,paT3:'RC',paR3:100,paC3:100,paST:'R'},
 'par-rlc2':{mode:'par',n:2,met:'cx',paV:120,paF:50,paT1:'RL',paR1:60,paL1:150,paT2:'C',paC2:100,paST:'R'},
 'mix-rlc':{mode:'mix',n:2,met:'cx',paV:120,paF:50,paST:'R',paSR:20,paT1:'RL',paR1:80,paL1:150,paT2:'C',paC2:100},
 'mix-rc':{mode:'mix',n:2,met:'cx',paV:120,paF:50,paST:'RC',paSR:15,paSC:220,paT1:'R',paR1:100,paT2:'RL',paR2:60,paL2:100},
 'mix-3':{mode:'mix',n:3,met:'cx',paV:120,paF:50,paST:'L',paSL:100,paT1:'R',paR1:120,paT2:'RL',paR2:80,paL2:120,paT3:'RC',paR3:100,paC3:82}
};
$('paPreset').addEventListener('change',e=>{const v=parallel[e.target.value];if(v)window.__par.set(v)});
})();