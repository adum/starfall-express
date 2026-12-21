import {v,axisZ,place,dir,lerp,cross,PI,TAU,sin,cos,blend} from '../math.js';
import {Shape} from '../shape.js';
import {Figure} from './figure.js';
import {plume,eyes,blink,spindle,ring,gem} from './ornament.js';
import {star,bezier,cable,gold,cream,ivory,pink,coral,teal,jade} from './kit.js';

const saffron=0xff7418,ruby=0xc9133d,vermilion=0xff3827,velvet=0x2d1535,snow=0xfff4d9;

function coat(){
 const b=new Shape();
 spindle(b,[[-2.409,-.629,.347,.346],[-2.011,-.418,.832,.683],
    [-1.438,-.258,1.011,.857],[-.859,-.267,.917,.813],[-.196,-.267,.823,.739],
    [.432,-.184,.979,.814],[1.136,.073,1.158,.925],[1.883,.004,.716,.714]],
    (i,j,t)=>sin(t)<-.518?ivory:i>3?saffron:vermilion,20);
 for(let i=0;i<7;i++){
   const a=i*TAU/7;
   const p=v(1.389,.281,.003),q=v(.897,-.248+1.337*sin(a),1.194*cos(a));
   const tip=v(.473+.496*sin(a),-.577+1.19*sin(a),1.05*cos(a));
   plume(b,[p,q,tip],.579,.457,i%2?snow:ivory,0);
 }
 b.hoop(v(1.564,.284),v(.918,.535),1.014,.157,teal,24,7,.397);
 b.hoop(v(1.598,.333),v(.918,.535),1.125,.065,gold,24,6,.525);
 const p=v(1.368,-.23,1.026);
 b.hoop(p,axisZ,.192,.037,gold,12);
 gem(b,place(p,.06,-.371,.062),.346,jade);
 return b;
}

function mask(){
 const b=new Shape();
 b.orb(v(2.207,.668),1.403,1.354,1.264,saffron,24,14,.177,true,.851);
 b.orb(v(2.576,.134),1.193,.718,1.147,ivory,18,10,.136);
 b.rod(v(2.894,.386),v(4.105,.063),.724,snow,17,.123,.239);
 b.rod(v(3.131,.789),v(4.024,.253),.442,saffron,15,.1,.157);
 b.orb(v(4.109,.188),.234,.192,.28,velvet,13,9,.327);
 b.orb(v(4.204,.249,.19),.078,.048,.053,ivory,8,5,.029);
 for(const k of [-1,1]){
   for(let i=0;i<5;i++){
     const p=v(2.339,.571-i*.131,1.031*k);
     const q=place(p,-1.473+.223*i,.426-i*.344,.162*k);
     plume(b,[p,place(p,-.681,-.161,.412*k),q],.323,.185,i===0?ruby:ivory,0);
   }
   const p=v(2.959,1.236,.982*k);
   plume(b,[p,place(p,-.337,.265,.169*k),place(p,-1.058,.024,.029*k)],.174,.091,ruby,0);
   plume(b,[place(p,-.107,.082,.04*k),place(p,-.501,.296,.183*k),place(p,-.827,.124,.077*k)],.076,.065,ivory,0);
   const strip=v(2.606,.232,1.153*k);
   for(let i=0;i<2;i++){
     const m=place(strip,-.117*i,-i*.177,.014*k);
     plume(b,[m,place(m,-.536,.048,.317*k),place(m,-.741-i*.163,.258-i*.069,.246*k)],.087,.046,vermilion,0);
   }
   cable(b,[v(4.128,.033,.142*k),v(3.924,-.031,.366*k),v(3.631,-.087,.544*k),v(3.442,.013,.891*k)],.034,velvet,.071,6);
 }
 const brow=v(3.397,1.162,.222);
 star(b,brow,.274,cream,4,-.377,.214,1.263);
 return b;
}
function ear(k){
 const b=new Shape();
 const foot=v(1.731,1.309,.672*k),tip=k===1?v(.536,3.607,1.368):v(2.316,3.487,-1.068);
 const at=(u,w)=>lerp(foot,tip,u).add(v(w,0,0));
 b.rod(foot,at(.654,.049),.751,saffron,14,.169,.328);
 b.rod(at(.608,.049),tip,.357,velvet,14,.218,.05);
 const a=at(.043,-.527),d=at(.024,.589),f=at(.818,0);
 a.z+=.566;d.z+=.571;f.z+=.201;
 b.tri(a,d,f,velvet,.144);
 b.tri(lerp(a,f,.116),lerp(d,f,.146),place(lerp(f,a,.211),.057,0,.124),pink,.144);
 for(let i=-1;i<=1;i++){
   const p=place(foot,.239*i,-.074,.596);
   plume(b,[p,place(p,-.136,.47,.154),lerp(place(f,.417*i,0,.134),p,.611)],.16,.099,ivory,0);
 }
 return b;
}

// Three plumes fan out in different planes, with their white tips
// articulated all the way to the last curl.
const brushes=[
 [[-1.51,-.474,-.361],[-3.73,.124,-.58],[-1.323,2.98,-1.61],[-4.891,2.701,-.824],[-3.316,4.129,-.495]],
 [[-1.637,-.466],[-4.032,-.059],[-2.806,1.55,.063],[-5.695,.126,.122],[-5.882,2.275,.437]],
 [[-1.609,-.473,.28],[-3.77,-.48,.726],[-3.764,-2.144,1.337],[-5.671,-.091,1.123],[-5.826,-1.811,1.311]]
];
function brush(fig,root,i){
 const pts=brushes[i].map(a=>v(...a)),at=t=>bezier(pts,t);
 const steps=Shape.tile?21:33,n=Shape.tile?10:15;
 const fire=[vermilion,0xff8b13,0xef2934][i];
 return fig.spine([at(0),at(.293),at(.551),at(.822)],root,(b,attach)=>{
   let old;
   for(let j=0;j<=steps;j++){
     const t=j/steps;
     const axis=dir(at(t-.013),at(t+.013));
     const u=cross(axisZ,axis).normalize(),q=cross(axis,u).normalize();
     const w=.039+.296*(1-t)+.584*(sin(t*PI)**.773);
     const row=[],ns=[];
     for(let k=0;k<n;k++){
       const a=k*TAU/n;
       const g=t+.037*cos(a*5)*sin(PI*t);
       const N=u.clone().multiplyScalar(cos(a)).addScaledVector(q,sin(a));
       ns.push(N);
       row.push(at(g).addScaledVector(N,w));
     }
     const c=t>=.723?ivory:t>=.677?gold:blend(ruby,fire,Math.min(1,t*1.887));
     old=ring(b,old,row,ns,c,.171);
     if(j===steps)b.orb(at(1),.066,.063,.063,ivory,7,5,.1);
     attach(t*4.021-.164);
   }
 });
}

export function fox(){
 const fig=new Figure(0xff572c);
 const chest=fig.part(coat());
 const face=fig.part(mask(),v(1.582,.376),chest);
 const eye=eyes(fig,face,v(2.817,.788,1.073),.414,teal,1.061);
 const ears=[-1,1].map(k=>fig.part(ear(k),v(1.731,1.309,.672*k),face));
 const tails=brushes.map((_,i)=>brush(fig,chest,i));
 const legs=[];
 for(const back of [false,true])for(const k of [-1,1]){
   const z=k*.518;
   const hip=back?v(-1.553,-.477,z):v(1.162,-.644,z),thew=new Shape(),leg=new Shape(),paw=new Shape();
   const knee=back?place(hip,-.133+.42*k,-1.041-.29*k,0):place(hip,.133+.42*k,-1.09+.17*k,0);
   const ankle=back?place(knee,-1.203,-.671-.153*k,0):place(knee,.947+.546*k,-.536-.108*k,0);
   const toe=place(ankle,back?.147:.476,back?-.519:-.114,0);
   thew.orb(hip,back?.721:.418,.588,.427,k<0?ruby:saffron,13,8,.147);
   thew.rod(hip,knee,back?.626:.424,k<0?ruby:vermilion,12,.138,.344);
   leg.orb(knee,.354,.353,.361,velvet,12,7,.11);
   leg.rod(knee,ankle,.346,velvet,10,.088,.211);
   const n=dir(knee,ankle);
   leg.hoop(lerp(knee,ankle,.397),n,.308,.054,gold,11,5,.562);
   leg.hoop(lerp(knee,ankle,.597),n,.269,.067,jade,11,5,-.357);
   paw.orb(ankle,.211,.209,.207,velvet,11,6,.153);
   paw.rod(ankle,toe,.206,velvet,12,.133,.244);
   paw.orb(toe,.317,.267,.287,velvet,12,7,.173);
   for(let i=-1;i<=1;i++)paw.orb(place(toe,.163,-.098,.149*i),.193,.157,.144,ivory,9,6,.067);
   const thigh=fig.part(thew,hip,chest),shin=fig.part(leg,knee,thigh),foot=fig.part(paw,ankle,shin);
   legs.push({thigh,shin,foot,k,back});
 }
 for(let i=0;i<3;i++)fig.trail(tails[i][3],v(...brushes[i].at(-1)),[saffron,gold,coral][i]);
 fig.animate=({stride,age,hello})=>{
   const t=stride*3.327;
   fig.move(chest,.089*sin(t*.513),.122*cos(t*.317),.127*sin(t-.577),0,.362*cos(t));
   fig.move(face,-.337-.624*hello,.126*sin(t*.456),.07*sin(t+.844)+.193*hello);
   fig.move(eye,0,0,0,0,0,0,blink(age,.058));
   for(let i=0;i<ears.length;i++)fig.move(ears[i],.21*sin(t*.517+i),0,.181*cos(t-i)+.211*hello);
   for(let i=0;i<3;i++){
     const w=t*.497+i*1.862;
     for(let j=0;j<4;j++){
       const u=w-.842*j;
       fig.move(tails[i][j],.314*sin(u)+.133*(i-1),.101*cos(u),.189*cos(u+.541)+.064*hello);
     }
   }
   for(const {thigh,shin,foot,back,k} of legs){
     const a=t+(back?.189:0)+k*.537;
     fig.move(thigh,0,0,(back?-.19:-.15)+.707*sin(a));
     fig.move(shin,0,0,(back?.306:-.231)+.362*sin(a+1.224));
     fig.move(foot,0,0,.356*sin(a+2.137)+.327*hello);
   }
 };
 return fig;
}
