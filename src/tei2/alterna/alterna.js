/* ===== Modelo de corriente alterna: números complejos, impedancias, circuitos y potencias =====
   Convenios: valores eficaces; la tensión del generador es la referencia (ángulo 0°) salvo en serie, donde se dibuja I a 0°;
   φ = ángulo de Z = desfase de la tensión respecto a la corriente (φ > 0: inductivo, la corriente se retrasa). */
const CA=(function(){
const D2R=Math.PI/180,R2D=180/Math.PI,S3=Math.sqrt(3);
/* ---------- números complejos ---------- */
const C=(re,im=0)=>({re,im});
const add=(a,b)=>C(a.re+b.re,a.im+b.im),sub=(a,b)=>C(a.re-b.re,a.im-b.im);
const mul=(a,b)=>C(a.re*b.re-a.im*b.im,a.re*b.im+a.im*b.re);
const div=(a,b)=>{const d=b.re*b.re+b.im*b.im;return C((a.re*b.re+a.im*b.im)/d,(a.im*b.re-a.re*b.im)/d)};
const sc=(a,k)=>C(a.re*k,a.im*k),conj=a=>C(a.re,-a.im);
const abs=a=>Math.hypot(a.re,a.im),arg=a=>Math.abs(a.re)<1e-12&&Math.abs(a.im)<1e-12?0:Math.atan2(a.im,a.re)*R2D;
const pol=(m,deg)=>C(m*Math.cos(deg*D2R),m*Math.sin(deg*D2R)),inv=a=>div(C(1),a);
const sum=zs=>zs.reduce(add,C(0));
/* paralelo de impedancias: si las admitancias se anulan (resonancia ideal L ∥ C) la impedancia es enorme, no infinita */
function par(zs){let Y=sum(zs.map(inv));if(abs(Y)<1e-12)Y=C(1e-12);return inv(Y)}
/* ---------- receptores ---------- */
const XL=(L,f)=>2*Math.PI*f*L,XC=(Cf,f)=>1/(2*Math.PI*f*Cf);
/* rama con R, L y C en serie (Ω, H, F; 0 o vacío = no hay ese elemento) */
function zRama(b,f){let z=C(b.R||0);if(b.L)z=add(z,C(0,XL(b.L,f)));if(b.C)z=add(z,C(0,-XC(b.C,f)));return z}
const tipoRama=b=>(b.R?'R':'')+(b.L?'L':'')+(b.C?'C':'');
/* ---------- onda senoidal ---------- */
function onda(o){/* o: {Vmax (V), f (Hz), phi (°)} */
 const T=1/o.f,w=2*Math.PI*o.f;
 return {T,w,Vmax:o.Vmax,Vpp:2*o.Vmax,Vef:o.Vmax/Math.SQRT2,Vmed:2*o.Vmax/Math.PI,ff:Math.PI/(2*Math.SQRT2),fp:Math.SQRT2,
  v:t=>o.Vmax*Math.sin(w*t+o.phi*D2R)}}
/* ---------- circuito serie R-L-C con un generador ---------- */
function serie(o){/* o: {V ef, f, R (Ω), L (H, 0 = no hay), C (F, 0 = no hay)} */
 const w=2*Math.PI*o.f,xl=o.L?w*o.L:0,xc=o.C?1/(w*o.C):0,X=xl-xc,Z=C(o.R,X),Zm=abs(Z),phi=arg(Z),I=o.V/Zm;
 return {w,xl,xc,X,Z,Zm,phi,I,VR:I*o.R,VL:I*xl,VC:I*xc,P:I*I*o.R,Q:I*I*X,S:o.V*I,cos:o.R/Zm,
  f0:o.L&&o.C?1/(2*Math.PI*Math.sqrt(o.L*o.C)):null,car:Math.abs(X)<1e-9*Math.max(1,o.R)?'resistivo':X>0?'inductivo':'capacitivo'}}
/* ---------- red con un tramo serie y ramas en paralelo (paralelo puro si no hay tramo serie) ---------- */
function red(o){/* o: {V ef, f, ser: rama|null, ramas: [rama]} */
 const Zr=o.ramas.map(b=>zRama(b,o.f)),Zp=par(Zr),Zs=o.ser?zRama(o.ser,o.f):C(0),Zt=add(Zs,Zp);
 const V=C(o.V),I=div(V,Zt),Vs=mul(I,Zs),Vp=mul(I,Zp),Ir=Zr.map(z=>div(Vp,z)),Sc=mul(V,conj(I));
 const Pr=Ir.map((i,k)=>abs(i)**2*Zr[k].re),Qr=Ir.map((i,k)=>abs(i)**2*Zr[k].im);
 return {Zr,Zp,Zs,Zt,I,Vs,Vp,Ir,Pr,Qr,P:Sc.re,Q:Sc.im,S:abs(Sc),phi:arg(Zt),cos:Math.cos(arg(Zt)*D2R)}}
/* ---------- potencias: varios receptores (Boucherot) y mejora del factor de potencia ---------- */
function boucherot(cargas,V){/* cargas: [{P (W), cos, tipo: 'ind'|'cap'|'res'}] */
 let P=0,Q=0;
 const det=cargas.map(c=>{const cs=c.tipo==='res'?1:c.cos,phi=Math.acos(Math.min(1,cs))*(c.tipo==='cap'?-1:1),q=c.P*Math.tan(phi);P+=c.P;Q+=q;
  return {P:c.P,Q:q,S:Math.hypot(c.P,q),phi:phi*R2D,cos:cs,I:Math.hypot(c.P,q)/V}});
 const S=Math.hypot(P,Q);return {det,P,Q,S,cos:S?P/S:1,phi:Math.atan2(Q,P)*R2D,I:S/V}}
function correccion(o){/* o: {P (W), cos1, cos2, V, f} · cargas inductivas */
 const p1=Math.acos(o.cos1),p2=Math.acos(o.cos2),Q1=o.P*Math.tan(p1),Q2=o.P*Math.tan(p2),Qc=Q1-Q2,w=2*Math.PI*o.f;
 const S1=o.P/o.cos1,S2=o.P/o.cos2,I1=S1/o.V,I2=S2/o.V;
 return {phi1:p1*R2D,phi2:p2*R2D,Q1,Q2,Qc,w,C:Qc/(w*o.V*o.V),S1,S2,I1,I2,red:1-I2/I1,perd:1-(I2/I1)**2}}
/* ---------- trifásica equilibrada (ampliación) ---------- */
function trif(o){/* o: {VL (V), conn: 'Y'|'D', R, X por fase} */
 const Z=C(o.R,o.X),Zm=abs(Z),Vf=o.conn==='Y'?o.VL/S3:o.VL,If=Vf/Zm,IL=o.conn==='Y'?If:If*S3,cos=o.R/Zm;
 return {Z,Zm,phi:arg(Z),Vf,If,IL,cos,P:3*If*If*o.R,Q:3*If*If*o.X,S:3*Vf*If,P2:S3*o.VL*IL*cos}}
/* ---------- formato ---------- */
const nf=(x,d=2)=>{if(!isFinite(x))return '—';const v=Math.abs(x)<Math.pow(10,-d)/2?0:x;return fmtA(v,d).replace('-','−')};
function fb(z,d=2,u=''){/* forma binómica: a + jb */
 const t=Math.max(abs(z)*1e-9,1e-12),re=Math.abs(z.re)<t?0:z.re,im=Math.abs(z.im)<t?0:z.im,us=u?' '+u:'';
 if(!im)return nf(re,d)+us;if(!re)return (im<0?'−':'')+'j'+nf(Math.abs(im),d)+us;
 return nf(re,d)+(im<0?' − ':' + ')+'j'+nf(Math.abs(im),d)+us}
const fp=(z,d=2,u='')=>nf(abs(z),d)+'∠'+nf(arg(z),d)+'°'+(u?' '+u:'');
/* lee «3+4j», «3 − j4», «-j5», «5∠53,13», «5<53.13», «5 ∠ -30°» */
function parse(s){s=String(s||'').replace(/\s+/g,'').replace(/[−–]/g,'-').replace(/°/g,'').replace(/·/g,'');if(!s)return null;
 const n=t=>{t=t.replace(',','.');return t===''||t==='+'?1:t==='-'?-1:+t};
 let m=s.match(/^([+-]?[\d.,]+)(?:∠|<)([+-]?[\d.,]+)$/);if(m){const r=n(m[1]),a=n(m[2]);return isFinite(r)&&isFinite(a)?pol(r,a):null}
 m=s.match(/^([+-]?[\d.,]+)?(?:([+-])(?:j([\d.,]*)|([\d.,]*)j))?$/);if(m&&(m[1]||m[2])){const re=m[1]?n(m[1]):0,im=m[2]?n((m[2])+(m[3]!==undefined?m[3]:m[4]||'')):0;return isFinite(re)&&isFinite(im)?C(re,im):null}
 m=s.match(/^([+-]?)(?:j([\d.,]*)|([\d.,]*)j)$/);if(m){const im=n(m[1]+(m[2]!==undefined?m[2]:m[3]||''));return isFinite(im)?C(0,im):null}
 return null}
return {D2R,R2D,S3,C,add,sub,mul,div,sc,conj,abs,arg,pol,inv,sum,par,XL,XC,zRama,tipoRama,onda,serie,red,boucherot,correccion,trif,nf,fb,fp,parse};
})();
