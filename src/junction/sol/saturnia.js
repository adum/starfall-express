import {v,TAU,PI,axisZ,sin,cos,smooth,lerp,blend} from '../../math.js';
import {Shape} from '../../shape.js';
import {arc,steps,skin,tube,leaf,both} from '../form.js';
import {child} from '../tailor.js';
import {pearl,aqua,gold,honey,lemon,marine,ink,cobalt,lilac,rose} from '../kit.js';

function wing(upper){
 const b=new Shape();
 // A swept leading edge and a scalloped trailing edge meet at the same
 // tip. Scales, veins and eye spots have the same curved coordinates.
 const end=upper?v(5.043,4.533,.029):v(4.355,-.184,-.213);
 const top=upper?arc(v(),v(.331,3.381,.167),v(4.887,5.291,-.22),end):
   arc(v(),v(1.373,.553,-.119),v(3.818,.427,.103),end);
 const low=upper?arc(v(),v(1.662,-.519,.387),v(5.683,-.163,.081),end):
   arc(v(),v(2.278,-3.213,.193),v(3.982,-3.237,.323),end);
 const surface=(u,h,z=0)=>{
   const w=sin(PI*u);
   const p=lerp(low(u),top(u),h);
   p.y-=.207*w*(1-h)**4*sin(15.8*u)**2;
   p.z+=z+.331*w*(.213+sin(PI*h));
   return p;
 };
 const dark=upper?0x2a247b:0x35216f,mid=upper?0x1b62c8:0x7035c1;
 const light=upper?0x51ebdf:0xff8fd6;
 skin(b,37,16,(u,h)=>surface(u,h),(u,h)=>{
   const core=sin(PI*h);
   const cool=blend(dark,mid,.863*sin(PI*u)**.54*core);
   const edge=.82*smooth(.191,.053,1-h)+.64*smooth(.312,.091,u);
   return blend(cool,light,Math.min(edge,.93));
 },.398);
 for(const top of [0,1]){
   tube(b,steps(31,t=>surface(t,top)),t=>.053+.052*sin(PI*t),
     top?gold:marine,.622,7);
 }
 for(let j=0;j<4;j++){
   const at=t=>surface(.068+t*(.833-j*.152),(.895-j*.23)*(1-.818*t),.023);
   tube(b,steps(15,at),t=>.021+.026*sin(PI*t),upper?0x183a95:0x412384,.43,5);
 }
 // A luminous eye with an orbit. The backs are visible as Sol turns.
 const spot=(s,t,z)=>{
   const u=(upper?.668:.737)+.167*s;
   return surface(u,.585+.284*t,z);
 };
 const uv=(a,r,z)=>spot(r*cos(a),r*sin(a),z);
 const circle=(r,width,c,z,f)=>{
   let outer=uv(0,r,z),inner=uv(0,r-width,z);
   for(let i=1;i<=26;i++){
     const a=i*TAU/26;
     const p=uv(a,r,z),q=uv(a,r-width,z);
     if(r===width)b.tri(inner,outer,p,c,f);
     else b.quad(inner,outer,p,q,c,f);
     outer=p;inner=q;
   }
 };
 circle(1.162,.784,marine,.047,.36);
 circle(1.073,.096,light,.068,-.736);
 circle(.932,.309,upper?0x179790:0xd04284,.093,.36);
 circle(.724,.724,ink,.152,.43);
 circle(.438,.438,upper?aqua:lemon,.189,-.884);
 tube(b,steps(26,t=>{
   const a=t*TAU;
   return spot(.846*cos(a),.493*cos(a)+.215*sin(a),.194+.09*sin(a));
 }),.028,honey,-.894,6);
 const p=spot(-.136,.18,.229);
 b.orb(p,.091,.099,.052,pearl,8,5,-.979);
 for(let i=0;i<8;i++){
   const p=surface(.21+i*.088,.105,.05);
   const r=.08+.044*(i%2);
   b.orb(p,r,r*(upper?1.67:.786),.051,i%3===1?lemon:light,8,4,-.676);
 }
 return b;
}

function tail(){
 const b=new Shape();
 const tip=v(-1.163,-2.016,.373);
 const fin=leaf(b,v(),tip,v(.27,-.117,.317),v(.423,-.071,.248),cobalt,lilac,.383,14);
 tube(b,steps(14,fin),t=>.065-.031*t,marine,.386,6);
 b.orb(tip,.148,.194,.152,rose,10,5,.426);
 b.hoop(tip,axisZ,.206,.035,honey,12,5,-.826);
 return b;
}

export function* flutter({batch}){
 const opt={far:184,shadow:73,mirror:44};
 const upper=batch(wing(true),2,opt);yield;
 const lower=batch(wing(false),2,opt),tails=batch(tail(),2,opt);
 return ({m,t,bow,hop,hello,cheer})=>{
   const beat=t*8.291+1.412*hop;
   for(const j of both){
     const fold=.538+.31*sin(beat)+.136*bow-.123*cheer;
     const steer=.467+.371*sin(beat-.783)-.119*hello;
     const size=v(j,1,1);
     upper(child(m,v(j*.766,.492,-1.015),fold*j,.071*sin(beat),j*.103*cos(beat),size));
     const wing=child(m,v(.691*j,-.015,-1.193),steer*j,-.067,-j*.114*sin(beat-1.182),size);
     lower(wing);
     tails(child(wing,v(3.688,-1.113,.263),-.233*sin(beat),-.6-.287*cos(beat),.118*sin(beat-2.43)));
   }
 };
}
