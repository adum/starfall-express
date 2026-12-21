import {v,place,sin,cos,PI,TAU} from '../math.js';
import {Shape} from '../shape.js';
import {Figure} from './figure.js';
import {eyes,blink,spindle,plume} from './ornament.js';
import {star,bezier,cable,coral,ice,teal,cream,ivory,gold,brass} from './kit.js';

const flame=0xff5329,crimson=0xb41148,orange=0xff8b23;

function body(){
 const b=new Shape();
 spindle(b,[[-2.97,.311,.197,.221],[-2.431,.123,.646,.431],[-1.988,0,1.114,.626],
   [-1.466,0,1.458,.903],[-.774,.023,1.69,1.055],[.209,.071,1.821,1.24],
   [1.127,.067,1.717,1.237],[1.976,.074,1.418,1.135],[2.679,.041,.671,.721]],
   (i,j,t)=>sin(t)<-.643?cream:sin(t)>.7?flame:i<3?coral:ivory,24);
 // Inlaid overlapping scales alternate with white patches of the koi.
 for(const side of [-1,1]){
   for(let i=0;i<6;i++){
     const x=i*.606-1.854;
     const r=[.733,.981,1.146,1.241,1.274,1.26][i],h=[1.18,1.43,1.62,1.751,1.756,1.653][i];
     for(let k=-2;k<=2;k++){
       const t=(k+.5*(i%2))*.488-.087;
       if(t<-.67)continue;
       const col=(i<3&&k<1||i===4&&k>0)?ivory:(i+k)%2?flame:orange;
       const pt=(j,edge=0)=>{
         const a=j*PI/8,beta=t-.266*cos(a);
         return v(x+.329-.654*sin(a),h*sin(beta),side*((r+.091)*cos(beta)+edge));
       };
       for(let j=0;j<8;j++){
         b.tri(v(x+.347,h*sin(t),side*(r+.124)*cos(t)),pt(j),pt(j+1),col,.201);
         b.rod(pt(j,.012),pt(j+1,.012),.032,col===ivory?gold:crimson,5,.229);
       }
     }
   }
 }
 for(let j=0;j<7;j++){
   const x=-2.614+j*.569;
   const h=1.121-.111*j;
   plume(b,[v(x+.656,.666+.151*j),v(x+.233,2.247),v(x-.54,2.126+h*.66)],.319,.115,j%2?flame:orange,gold);
 }
 return b;
}
function head(){
 const b=new Shape();
 b.orb(v(2.391,.046),1.754,1.431,1.339,ivory,27,17,.148,true,.845);
 b.orb(v(2.932,.709),1.022,.754,1.157,flame,18,12,.228);
 b.orb(v(3.899,-.378),.443,.327,.622,orange,16,9,.251);
 b.orb(v(3.93,-.209),.417,.171,.539,crimson,14,8,.151);
 for(const k of [-1,1]){
   b.orb(v(2.679,-.573,1.094*k),.477,.18,.179,0xff9872,14,7,.08);
   const p=v(2.297,.859,1.111*k);
   plume(b,[p,place(p,.47,.594,0),place(p,.941,.222,0)],.177,.105,crimson,gold);
   b.orb(v(3.884,.171,.529*k),.11,.079,.111,crimson,9,6);
   const path=[v(3.941,-.396,.42*k),v(4.781,.067,1.446*k),v(4.613,-2.216,2.387*k),v(2.674,-2.467,2.019*k)];
   const points=Array.from({length:19},(_,i)=>bezier(path,i/18));
   cable(b,points,.051,gold,.478,6);
   b.orb(points.at(-1),.118,.134,.118,ice,9,5,-.72);
 }
 // A floating five-pronged gold coronet.
 b.cyl(v(2.606,1.464),.486,.191,brass,12,.527,.647);
 for(let i=0;i<5;i++){
   const a=i*TAU/5;
   const p=v(2.604+.613*cos(a),1.535,.613*sin(a)),q=place(p,.264*cos(a),.458+.144*(i%2),.264*sin(a));
   b.rod(p,q,.181,gold,6,.595,.043);
   b.orb(q,.09,.109,.094,ice,8,6,-.655);
 }
 star(b,v(2.64,1.578,.728),.271,cream,4,-.364);
 return b;
}

function tail(){
 const b=new Shape();
 for(let i=0;i<11;i++){
   const k=i-5,d=k/5;
   const pt=v(-5.667+1.228*d*d,.407+3.279*d+.417*cos(PI*d*2));
   const path=[v(-2.221,.128),v(-3.499,.291+2.657*d),v(-4.324,.465+1.215*d),pt];
   plume(b,path,.495,.123,i%3===0?orange:i%3===1?ivory:coral,i%3===0?crimson:gold);
 }
 return b;
}
export function koi(){
 const fig=new Figure(0xff9828);
 const root=fig.part(body());
 const nose=fig.part(head(),v(1.464,.243),root);
 const eye=eyes(fig,nose,v(2.989,.132,1.18),.547,teal,1.08);
 const fin=fig.part(tail(),v(-2.249,.133),root);
 const fins=[-1,1].map(k=>{
   const b=new Shape(),p=v(1.187,-.161,.886*k);
   for(let i=0;i<5;i++){
     const tip=place(p,-2.917+.33*i,-.947-.39*i,k*(1.023+.224*i));
     plume(b,[p,place(p,-1.174,-1.491,k*2.934),tip],.358,.128,i%2?orange:flame,ivory);
   }
   return fig.part(b,p,root);
 });
 fig.trail(fin,v(-4.439,4.103),gold);
 fig.trail(fin,v(-5.61,.817),coral,.86);
 fig.trail(fin,v(-4.439,-2.457),ice,.616);
 fig.animate=({age,stride,hello})=>{
   const t=stride*1.84;
   fig.move(root,.178*sin(t),.115*cos(t),.072*sin(.67*t));
   fig.move(nose,-.421+.131*cos(t)-.373*hello,-.152*hello,.184*hello);
   fig.move(eye,0,0,0,0,0,0,blink(age,2.157));
   fig.move(fin,.96*sin(t+1.191),.179*cos(t),.167*sin(t*.746));
   for(let i=0;i<2;i++)fig.move(fins[i],.217*cos(t+i),(.342+.264*hello)*sin(t+.41*i)*(i?1:-1),.156*cos(t));
 };
 return fig;
}
