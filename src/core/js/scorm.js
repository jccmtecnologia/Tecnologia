/* ---- Paquete SCORM 1.2 para aulas virtuales Moodle (p. ej. EducamosCLM) ----
   Solo va en los paquetes SCORM. Si encuentra la API del aula virtual: marca la actividad como completada al abrirla
   y, cuando hay nota (prueba general de un laboratorio o simulacro PAU guardado), envía la mejor como calificación (0–100). */
(function(){
 function find(w){let n=0;try{while(w&&!w.API&&w.parent&&w.parent!==w&&n<10){w=w.parent;n++}return w&&w.API||null}catch(_){return null}}
 const api=find(window)||(window.opener?find(window.opener):null);if(!api)return;
 const call=(f,...a)=>{try{return api[f](...a)}catch(_){return ''}};
 call('LMSInitialize','');
 const st=call('LMSGetValue','cmi.core.lesson_status');
 if(!st||st==='not attempted'||st==='incomplete'||st==='browsed'){call('LMSSetValue','cmi.core.lesson_status','completed');call('LMSCommit','')}
 window.PLAT_LMS={score(p){p=Math.max(0,Math.min(100,Math.round(p)));const cur=parseFloat(call('LMSGetValue','cmi.core.score.raw'));
  if(isFinite(cur)&&cur>=p)return;call('LMSSetValue','cmi.core.score.min','0');call('LMSSetValue','cmi.core.score.max','100');call('LMSSetValue','cmi.core.score.raw',String(p));call('LMSCommit','')}};
 let fin=false;const end=()=>{if(fin)return;fin=true;call('LMSCommit','');call('LMSFinish','')};
 addEventListener('pagehide',end);addEventListener('beforeunload',end);
})();
