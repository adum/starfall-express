import {v,axisY,axisZ,sin,cos,TAU,place,turn,tint,rng,hash,smooth,floor} from './math.js';
import {Shape} from './shape.js';
import {onBank} from './snowfield.js';
import {gust,camps} from './drifts.js';

const scarlet=0xae2821,red=0xe43a24,navy=0x172b41,wood=0x52302b,brass=0xd49d59;
const vanilla=0xffdd95,glass=0xffb631,ice=0x97cdec,snow=0xe8f8ff;

function refuge(variant){
 const b=new Shape(),r=rng(737626+variant*39027);
 const paint=[0x267291,red,0x096967,0xbc3523][variant];
 b.block(v(0,-.87),7.33,10.024,6.963,tint(paint,.69),.206);
 for(let i=0;i<24;i++){
   const x=(i-11.5)*.302;
   b.block(v(x,1.747,3.506),.273,5.117,.094,tint(paint,r(.712,.938)),.193);
   b.block(v(-3.688,1.747,x*.951),.101,5.117,.269,tint(paint,r(.664,.875)),.193);
 }
 for(let k of [-1,1]){
   const z=k*3.514;
   b.tri(v(-3.66,4.106,z),v(3.66,4.106,z),v(0,7.622,z),paint,.166);
   b.block(v(0,4.076,z),7.382,.22,.298,brass,.337);
   for(let s of [-1,1]){
     b.block(v(3.566*s,1.64,z),.21,5.042,.254,vanilla,.263);
     b.bar(v(0,7.556,z),v(3.706*s,4.132,z),.282,.194,vanilla,.404);
   }
   b.bar(v(0,4.212,z),v(0,7.461,z),.148,.106,vanilla,.337);
 }
 const window=(p,x,z,w,h)=>{
   const bar=(a,y,d,W,H,D,c,fn=.231)=>{
     const pt=place(p,a*z+d*x,y,d*z-a*x);
     b.block(pt,x?D:W,H,x?W:D,c,fn);
   };
   bar(0,0,0,w+.29,h+.23,.15,wood);
   bar(0,0,.084,w,h,.068,glass,-.837);
   for(let k of [-1,1]){
     bar(w*.512*k,0,.114,.098,h+.161,.112,vanilla);
     bar(0,h*.5*k,.114,w+.186,.083,.112,vanilla);
   }
   bar(0,0,.124,.074,h,.083,wood);
   bar(0,.097,.125,w,.074,.088,wood);
   bar(0,-h*.521,.159,w+.357,.144,.21,snow);
   bar(0,.544*h,.186,w+.527,.267,.373,snow);
 };
 for(let k of [-1,1])window(v(k*2.236,2.536,3.589),0,1,1.314,1.557);
 for(let z of [-1.958,0,1.958])window(v(-3.746,2.554,z),-1,0,1.141,1.448);
 b.block(v(0,1.387,3.592),1.738,3.586,.16,vanilla,.28);
 b.block(v(0,1.39,3.727),1.459,3.317,.151,navy,.243);
 b.block(v(0,2.223,3.822),.984,.924,.032,glass,-.8);
 b.block(v(0,2.223,3.867),.055,.947,.088,wood);
 b.block(v(0,2.223,3.867),.97,.057,.09,wood);
 b.orb(v(.463,1.49,3.858),.14,.125,.139,brass,7,4,.481);
 b.rod(v(0,5.458,3.488),v(0,5.458,3.67),.73,wood,18,.2);
 b.rod(v(0,5.458,3.65),v(0,5.458,3.71),.58,glass,18,-.89);
 b.hoop(v(0,5.458,3.732),axisZ,.651,.088,vanilla,16,5,.32);
 b.block(v(0,5.458,3.769),1.206,.083,.085,wood);
 b.block(v(0,5.458,3.769),.082,1.206,.085,wood);
 const top=(k,x,z,y=0)=>v(k*x,7.693-.925*x+y,z);
 for(let k of [-1,1]){
   const planks=[];
   for(let j=0;j<15;j++){
     let z=-4.236+.606*j,h=r(.72,1.04);
     planks.push([top(k,0,z,-.27),top(k,4.592,z,-.268),top(k,4.66,z,.137),
       top(k,4.847,z,h*.69),top(k,4.722,z,.856+h*.285),top(k,4.13,z,1.14+h*.151),
       top(k,2.134,z,1.12+h*.296),top(k,.047,z,h+.422),top(k,-.061,z,h+.381)]);
     if(j){
       const color=[wood,red,ice,0xd1e8fa,snow,snow,snow,snow];
       for(let l=0;l<color.length;l++)b.quad(planks[j-1][l],planks[j][l],planks[j][l+1],planks[j-1][l+1],color[l],.111);
     }
     const d=planks[j][2];
     b.rod(d,place(d,0,-r(.284,1.292),.057),r(.054,.149),ice,6,.629,.004);
   }
   for(let z of [-4.249,4.253]){
     b.bar(top(k,.001,z),top(k,4.735,z),.262,.551,wood,.22);
     b.bar(top(k,.001,z+.127,.14),top(k,4.735,z+.127,.14),.241,.186,scarlet,.32);
     b.bar(top(k,.018,z,.694),top(k,4.831,z,.732),.368,.886,snow,.134);
     for(let j=0;j<9;j++)b.orb(top(k,j*.573,z,.653),.427,r(.481,.64),.389,snow,7,4,.183);
   }
 }
 b.block(v(1.896,7.129,-1.396),1.031,4.718,1.247,wood,.216);
 b.block(v(1.896,9.347,-1.396),1.284,.303,1.483,scarlet,.272);
 b.block(v(1.896,9.622,-1.396),1.362,.329,1.566,snow,.152);
 b.block(v(1.896,9.802,-1.396),.657,.061,.989,navy,.241);
 if(variant===0||variant===2){
   // Louvred shutters and a station clock, visible from the down line.
   for(let k of [-1,1])for(let j of [-1,1]){
     let x=k*2.236+j*.93;
     b.block(v(x,2.537,3.666),.321,1.68,.134,scarlet);
     for(let i=-3;i<=3;i++)b.block(v(x,2.534+i*.202,3.759),.302,.156,.097,red);
   }
   const face=v(0,5.458,3.848);
   b.rod(face,place(face,0,0,.053),.715,0xffebbc,24,-.771);
   b.hoop(place(face,0,0,.061),axisZ,.716,.094,wood,24,6,.417);
   for(let j=0;j<12;j++){
     const on=d=>place(face,d*cos(j*TAU/12),d*sin(j*TAU/12),.088);
     b.bar(on(.497),on(.616),.056,.048,navy);
   }
   b.bar(place(face,0,0,.112),place(face,-.362,.225,.112),.079,.081,navy);
   b.bar(place(face,0,0,.12),place(face,.409,.373,.12),.063,.068,navy);
 }
 if(variant===2){
   // Signal lookout mounted behind the gable.
   const base=v(-1.881,7.051,-.876);
   b.block(base,3.252,5.831,3.141,paint);
   b.block(place(base,0,2.633,0),3.722,.286,3.648,wood);
   b.block(place(base,0,3.664,0),3.076,1.843,3.016,glass,-.849);
   for(let k of [-1,1])for(let x of [-1.481,0,1.481]){
     b.block(place(base,x,3.662,k*1.564),.129,2.18,.161,wood);
     b.block(place(base,k*1.571,3.662,x),.161,2.18,.14,wood);
   }
   b.block(place(base,0,4.572,0),3.988,.229,3.949,red,.25);
   b.cyl(place(base,0,5.348,0),2.766,1.594,0xe9f5ff,8,.14,.673);
   b.cyl(place(base,0,6.273,0),.329,.753,red,9,.317);
   b.orb(place(base,0,6.786,0),.316,.362,.316,0xff6b09,10,5,-.921);
 }
 if(variant===3){
   for(let j=-6;j<=6;j++){
     const u=j*.529;
     const w=1-Math.abs(j*.1666);
     const d=v(u,3.653-.487*w*w,3.967);
     b.rod(place(d,0,.052,0),place(d,0,.221,0),.037,navy,5);
     b.orb(d,.132,.167,.14,[0xff491c,0xffcd32,0x66f1fc][(j+6)%3],7,4,-.951);
     if(j<6)b.bar(place(d,0,.193,0),v(u+.529,3.845-.487*(1-Math.abs((j+1)*.1666))**2,3.967),.032,.032,wood);
   }
 }
 return b;
}

function kitten(){
 const b=new Shape(),white=0xe9fbff;
 b.orb(v(0,.461,0),.727,.751,.702,snow,12,7,.124);
 b.orb(v(0,1.249,0),.632,.577,.579,white,13,7,.146);
 for(let k of [-1,1]){
   b.cyl(v(k*.375,1.772),.266,.551,white,7,.166,.048);
   b.orb(v(k*.248,1.291,.533),.091,.109,.057,navy,7,4,.672);
   for(let j of [-1,1])b.rod(v(k*.311,1.117,.497),v(k*.773,1.114+.125*j,.422),.018,wood,5,.261);
 }
 b.orb(v(0,1.146,.577),.08,.057,.041,red,8,5,.501);
 b.hoop(v(0,.848),axisY,.587,.114,scarlet,13,6,.218);
 b.orb(v(0,.827,.681),.094,.124,.082,0xffb311,9,5,.324);
 return b;
}
function keeper(){
 const b=new Shape();
 const wool=0xe43717;
 b.orb(v(0,.46,0),.822,.89,.81,snow,14,8,.124);
 b.orb(v(0,1.349,0),.682,.719,.666,snow,13,8,.127);
 b.orb(v(0,2.153,0),.578,.55,.57,0xf5fcff,14,9,.119);
 b.hoop(v(0,1.781),axisY,.533,.139,wool,16,6,.232);
 b.bar(v(-.324,1.837,.48),v(-.551,1.086,.62),.24,.109,wool,.2);
 for(let k of [-1,1]){
   b.orb(v(k*.22,2.206,.503),.071,.097,.069,navy,8,5,.401);
   b.rod(v(k*.57,1.558,0),v(k*1.082,1.81+.27*k,.08),.055,wood,6,.22);
   b.orb(v(k*1.117,1.881+.278*k,.094),.158,.211,.168,red,9,5,.136);
   b.orb(v(k*.991,1.887+.263*k,.164),.111,.118,.097,scarlet,6,4,.165);
 }
 b.rod(v(0,2.125,.486),v(.13,2.114,.983),.107,0xff7720,9,.39,.018);
 for(let j=-2;j<=2;j++)b.orb(v(.105*j,1.977+.016*j*j,.527-.012*j*j),.032,.037,.026,navy,5,3,.31);
 b.orb(v(0,2.543,0),.572,.497,.53,red,13,6,.18);
 b.hoop(v(0,2.424),axisY,.526,.116,0xffedbd,14,6,.162);
 b.orb(v(-.085,3.047,0),.192,.192,.192,snow,9,5,.121);
 for(let i=0;i<3;i++)b.orb(v(.1,1.557-.263*i,.638),.077,.077,.076,navy,7,4,.462);
 return b;
}
export function* refuges(land){
 const chimneys=[];
 for(let [variant,[s,x,sz,yaw]] of camps.entries()){
   const f=land.route.frame(s);
   const w=-Math.atan2(f.f.x,-f.f.z)+yaw;
   const p=onBank(land,s,x,-.982);
   const q=(x,y,z)=>turn(v(x,y,z),w).multiplyScalar(sz).add(p);
   land.put('polarhut'+variant,()=>refuge(variant),p,sz,w);
   if(variant===2){
     land.fires.push([q(-1.881,13.829,-.664),0xff3f06,4.243]);
     land.fires.push([q(-1.881,10.699,.744),0xff9309,6.796]);
   }
   for(let j of [-1,1])land.fires.push([q(j*2.236,2.543,3.795),0xff8119,3.89*sz]);
   land.fires.push([q(0,5.459,3.82),0xff7c06,3.814*sz]);
   chimneys.push(q(1.896,9.804,-1.396));
   if(variant===1||variant===3)land.put('keeper',keeper,onBank(land,s-5.77,-6.545,-.232),1.04,w);
   if(variant>=2)land.put('snowcat',kitten,onBank(land,s-3.486,-6.263,-.133),1.24,w);
   yield;
 }
 land.hutSmoke=({age},steam)=>{
   const eye=land.view.camera.position;
   for(let p of chimneys){
     const d=eye.distanceToSquared(p);
     if(d>9216)continue;
     const g=gust(age);
     for(let j=0;j<10;j++){
       const id=floor(age*5.2)-j,a=age-id/5.2,u=hash(id,118);
       const q=place(p,-a*(5.793+g*4.236),a*(2.562+u*.417),a*(2.237+u*.77));
       const r=.986+1.973*a;
       steam.add(q,1.441*r,r,0xd5e5fa,(1-smooth(.147,1.921,a))*(1-smooth(3025,9216,d))*.524,u,-.206);
     }
   }
 };
}
