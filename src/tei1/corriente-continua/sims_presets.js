/* Montajes didácticos precargados de corriente continua. */
(function(){
const $=id=>document.getElementById(id);
function set(id,value){const el=$(id);el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));if(el.tagName==='SELECT')el.dispatchEvent(new Event('change',{bubbles:true}))}
const oh={'ohm-12-100':[12,100],'ohm-9-220':[9,220],'ohm-5-470':[5,470],'ohm-24-120':[24,120]};
$('ohPreset').addEventListener('change',e=>{const v=oh[e.target.value];if(!v)return;set('ohV',v[0]);set('ohR',v[1])});
const as={'as-serie':{asTopo:'serie',asV:12,asR1:100,asR2:220,asR3:330},'as-paralelo':{asTopo:'paralelo',asV:12,asR1:100,asR2:220,asR3:330},'as-mixta1':{asTopo:'mixta1',asV:12,asR1:120,asR2:240,asR3:80},'as-mixta2':{asTopo:'mixta2',asV:12,asR1:150,asR2:300,asR3:100}};
$('asPreset').addEventListener('change',e=>{const v=as[e.target.value];if(!v)return;Object.entries(v).forEach(([k,x])=>set(k,x))});
})();