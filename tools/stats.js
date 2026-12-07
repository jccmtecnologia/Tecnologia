// Lee los datos de un laboratorio en un entorno aislado y devuelve cifras para el portal.
const vm=require('vm'),fs=require('fs'),path=require('path');
const dir=process.argv[2];
const ctx={LAB:{},PLAT:{svg:{C:{},defs:'',T:()=>'',AR:()=>'',axes:()=>'',poly:()=>''}},window:{},document:{}};vm.createContext(ctx);
const load=f=>{const p=path.join(dir,f);if(fs.existsSync(p))vm.runInContext(fs.readFileSync(p,'utf8'),ctx,{filename:f})};
// Motores propios del laboratorio declarados en lab.json → libs (se cargan antes de figs.js). Un lab.json ilegible es un error del laboratorio.
const meta=JSON.parse(fs.readFileSync(path.join(dir,'lab.json'),'utf8'));
const BASE=['simbolos.js','control.js','util.js','bloques.js','est.js','logic.js','gates.js','seq.js','kit.js','emer.js','proy.js','sost.js'];
const libs=(Array.isArray(meta.libs)?meta.libs:[]).filter(f=>!BASE.includes(f));
[...BASE,...libs,'figs.js','theory.js','quiz_bank.js','quiz.js','banco.js','help.js'].forEach(load);
const id=x=>x, h={eq:id,tip:id,warn:id,ev:id,tbl:()=>'',fig:()=>'',det:()=>''};
const out={};
if(ctx.LAB.theory){const t=ctx.LAB.theory(h);out.sections=t.SEC.length;out.saberes=t.SABERES.length}
if(ctx.LAB.quizBank){out.questions=Object.values(ctx.LAB.quizBank).reduce((a,b)=>a+b.length,0);out.banks=Object.fromEntries(Object.entries(ctx.LAB.quizBank).map(([k,v])=>[k,v.length]))}
if(ctx.LAB.quiz){const q=ctx.LAB.quiz({fmt:String,pick:a=>a[0]});out.challenges=Object.values(q.CH).reduce((a,b)=>a+b.length,0);out.labs=q.LABS.map(l=>l.k)}
if(ctx.LAB.banco)out.problems=ctx.LAB.banco.groups.reduce((a,g)=>a+g.p.length,0);
if(ctx.LAB.help)out.helpPanels=Object.keys(ctx.LAB.help.H).length;
console.log(JSON.stringify(out));
