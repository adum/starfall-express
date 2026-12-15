import {T,v,axisY,axisX,axisZ,sin,cos,TAU,PI,sqrt,abs,max,min,mix,clamp,lerp,place,blend,tint,rng,hash} from './math.js';
import {Shape} from './shape.js';
import {paint} from './stock.js';
const {navy,red,honey,ivory,gold,bronze,silk,dark}=paint;
const signs=[-1,1];

export function house(i,alpine=false,simple=false){
 const b=new Shape(),r=rng(i*853+9);
 const w=r(3.334,5.61),l=r(3.98,5.89),h=r(2.818,4.598),g=r(1.08,alpine?3.37:2.06);
 const col=alpine?r.pick([0xa55130,0x773e34,0x653037,0xc17038]):r.pick([0xffdeac,0xffbd78,0xffeeb7,0xffecdb,0xf5ac72,0xffdbc4,0xf49972]);
 const roof=alpine?0xedf8ff:r.pick([0xd84527,0xd43620,0xe46826,0xb53725]);
 const sash=alpine?0x643839:r.pick([0x196574,0x23737e,0x2a7752,0x933738,0x294864]);
 b.block(v(0,h*.5-.36),w,h+.81,l,col);
 b.block(v(0,.161),w+.14,.531,l+.13,tint(col,.7));
 b.block(v(0,h-.101),w+.278,.261,l+.287,alpine?0x4d3335:bronze);
 for(let k of signs){
   let z=k*l*.5;
   b.tri(v(-w*.5,h,z),v(0,h+g,z),v(w*.5,h,z),col);
   b.rod(v(0,h+g-.36,z),v(0,h+g-.36,z+k*.079),.213,sash,7);
   let A=v(0,h+g,-l*.5-.34),B=v(k*(w*.5+.426),h-.168,-l*.5-.34);
   let C=place(B,0,0,l+.68),D=place(A,0,0,l+.68);
   b.quad(A,B,C,D,roof);
   b.quad(place(A,0,-.17,0),place(B,0,-.17,0),place(C,0,-.17,0),place(D,0,-.17,0),tint(roof,.661));
   for(let [a,d] of [[A,B],[B,C],[C,D]])b.bar(a,d,.217,.219,tint(roof,.86));
   if(!simple) for(let j=1;j<5;j++){
     let a=lerp(A,B,j*.18),d=lerp(D,C,j*.18);
     b.bar(a,d,.059,.082,tint(roof,.919));
   }
   for(let j of signs){
     let x=j*w*.298;
     b.block(v(x,h*.666,z+k*.025),.756,1.016,.088,sash);
     b.block(v(x,h*.666,z+k*.094),.437,.785,.067,alpine?0xffb834:navy,alpine?-.91:.3);
     if(!simple)b.block(v(x,h*.666-.571,z+k*.101),.827,.11,.26,ivory);
     let x1=k*w*.5;
     b.block(v(x1+k*.021,h*.59,j*l*.26),.095,1.06,.96,sash);
     b.block(v(x1+k*.091,h*.59,j*l*.26),.088,.84,.52,alpine?0xffc566:navy,alpine?-.88:.4);
   }
   b.block(v(0,.924,z+k*.032),.97,1.976,.149,sash);
   if(!simple)b.block(v(0,1.175,z+k*.121),.695,1.19,.107,alpine?0xffbc33:bronze,alpine?-.8:.39);
 }
 b.rod(v(0,h+g,-l*.5-.397),v(0,h+g,l*.5+.397),.156,tint(roof,.88),7);
 if(!simple){
   b.block(v(-.24*w,h+g*.76,.25*l),.514,g*1.16,.661,col);
   b.block(v(-.24*w,h+g*1.29,.25*l),.637,.29,.775,tint(roof,.8));
 }
 return b;
}
export function lighthouse(){
 const b=new Shape(),milk=0xffefd2,scarlet=0xe43822,metal=0x244059;
 const slices=[[0,1.08,3.65,3.65,0xad6950],[1.08,1.53,3.73,3.65,milk],[1.53,2.36,3.395,3.2,scarlet],[2.36,6.5,3.19,2.88,milk],[6.5,10.2,2.88,2.59,scarlet],[10.2,14.2,2.59,2.26,milk],[14.2,17.3,2.26,2.06,scarlet],[17.3,17.9,2.17,2.707,metal],[17.9,18.18,2.74,2.74,milk],[18.18,18.58,2.06,2.04,scarlet],[18.58,20.98,1.69,1.69,0xffbc49],[20.98,21.22,1.94,1.92,metal],[21.22,21.39,2.29,2.264,milk],[21.39,22.95,2.26,.329,scarlet]];
 for(let [a,d,r,w,c] of slices)b.cyl(v(0,(a+d)*.5),r,d-a,c,24,c===0xffbc49?-.83:.17,w);
 b.cyl(v(0,-.68),3.669,1.38,0x986348,18);
 for(let i=0;i<14;i++){
   const t=TAU*i/14;
   let point=(rad,y)=>v(rad*cos(t),y,rad*sin(t));
   b.rod(point(2.57,18.145),point(2.57,19.135),.049,metal,6);
   b.rod(point(1.71,18.49),point(1.71,21.05),.069,metal,6);
 }
 for(let y of [18.636,19.157])b.hoop(v(0,y),axisY,2.55,.065,metal,28,6,.5);
 b.hoop(v(0,20.913),axisY,1.738,.088,gold,24,6,.59);
 b.cyl(v(0,23.696),.078,2.111,gold,7,.6,.049);
 b.orb(v(0,23.019),.35,.323,.35,gold,10,7,.76);
 b.orb(v(0,24.779),.14,.143,.14,gold,8,6,.74);
 b.tri(v(0,24.625),v(-2.292,24.059,-.641),v(0,23.471),scarlet,-.13);
 for(let i=0;i<4;i++){
   let t=TAU*i/4;
   for(let j=0;j<4;j++){
     let T=t+(j%2)*.34,y=4.706+j*3.62,rad=3.345-(y-1.1)*.079;
     const at=k=>v((rad+k)*cos(T),y,(rad+k)*sin(T));
     b.rod(at(-.156),at(.065),.462,metal,12,.32);
     b.rod(at(.052),at(.134),.36,0x194261,12,.57);
     b.rod(at(.133),at(.167),.219,0xffb554,10,-.49);
   }
 }
 b.block(v(0,2.464,3.09),1.485,3.18,.328,metal);
 b.block(v(0,2.414,3.303),1.09,2.73,.084,0x9b3124);
 return b;
}
export function balloon(style){
 const b=new Shape();
 const [A,B,C]=[[0xe4392d,0xffe9ae,0xf79733],[0x127e9b,0xffe1a2,0xd65132],[0xeb8020,0xfdebaf,0xcd3d28],[0xd85c85,0xffe2b2,0x487c96]][style%4];
 const tiers=[[.05,.66],[.5,.88],[1.63,1.42],[3.18,2.76],[4.94,3.88],[6.31,4.214],[7.62,4.19],[8.78,3.83],[9.838,3.079],[10.539,2.07],[10.895,.92],[11,.147]];
 const strips=16,n=4;
 for(let j=0;j<strips;j++){
   let prev;
   for(let k=0;k<tiers.length;k++){
     let [y,r]=tiers[k];
     let ring=[];
     for(let i=0;i<=n;i++){
       const t=TAU*(j+i/n)/strips,rad=r*(.976+.038*sin(PI*i/n));
       ring.push(v(cos(t)*rad,y,sin(t)*rad));
     }
     let col=j%2===0?A:B;
     if(k===1||k>9)col=C;
     if(k===2)col=j%2===0?B:C;
     if(prev)b.band(prev,ring,col,0,false);
     prev=ring;
   }
 }
 b.cyl(v(0,.1),.749,.237,bronze,15);
 b.cyl(v(0,11.028),.647,.171,gold,14,.66);
 b.cyl(v(0,-2.29),.721,1.033,bronze,10,.21,.877);
 for(let y of [-1.82,-2.486])b.cyl(v(0,y),.888,.091,gold,10,.38);
 for(let s of signs)for(let d of signs)b.rod(v(s*.53,-1.86,d*.535),v(s*.918,1.857,d*.918),.026,0x61392f,5);
 b.orb(v(0,-.25),.23,.71,.23,honey,7,5,-.97);
 return b;
}
export function sloop(i){
 let b=new Shape(),col=[red,0x1c7890,0xe68b25][i%3];
 b.orb(v(0,.076),.941,.669,2.689,navy,11,5,.38,false);
 b.orb(v(0,.389),.936,.427,2.411,ivory,11,5,.24,false);
 b.cyl(v(0,3.09),.064,5.878,bronze,6,.29,.04);
 b.tri(v(0,5.89),v(.506,1.17,2.013),v(0,1.17),ivory);
 b.tri(v(0,5.67),v(-.079,1.12,.03),v(.412,1.026,-2.36),col);
 b.tri(v(0,6.18),v(.177,5.81,.73),v(0,5.67),col);
 return b;
}
