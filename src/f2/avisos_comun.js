/* Avisos para el profesorado · marcas de «revisado» (compartido por la página de avisos y el índice /Docencia/F2/).
   Única clave que escribe: educapp.f2.avisos.<asignatura>, en este navegador: {id: {h: huella del texto, f: fecha}}.
   La marca deja de valer si cambia el texto del aviso (huella) y, en los avisos «Revisar cada curso», al empezar otro curso (1 de septiembre). */
var F2_AVISOS=(function(){
'use strict';
const clave=sid=>'educapp.f2.avisos.'+sid;
let memoria={},persiste=true;
function lee(sid){try{const v=JSON.parse(localStorage.getItem(clave(sid))||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch(_){return memoria[sid]||{}}}
const hoy=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const curso=f=>{const [a,m]=String(f).split('-').map(Number);return m>=9?a:a-1};
function revisado(a,m,f){const r=m[a.id];return !!r&&r.h===a.h&&(a.tipo!=='caduca'||curso(r.f)===curso(f||hoy()))}
function marca(sid,a,si){const m=lee(sid);if(si)m[a.id]={h:a.h,f:hoy()};else delete m[a.id];memoria[sid]=m;try{localStorage.setItem(clave(sid),JSON.stringify(m));persiste=true}catch(_){persiste=false}return persiste}
const pendientes=(l,sid)=>{const m=lee(sid);return l.filter(a=>!revisado(a,m))};
return {lee,marca,revisado,pendientes,curso,hoy}})();
