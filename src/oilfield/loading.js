import {v,place,turn,axisZ,PI,sin,min,smooth} from '../math.js';
import {Shape} from '../shape.js';
import {yard,steel,gun,ink,gold,rust,oxide,plank,wood,chrome,pad,drum,badge,fence,stencil,rodShape} from './kit.js';

const height=1.287;
function dock(){
 const b=new Shape();
 for(let k of [-1,1]){
   for(let j=-2;j<=2;j++){
     const p=v(j*2.487,.556,k*2.818);
     b.block(p,.548,1.234,.472,wood);
     b.cyl(place(p,0,-.454,0),.484,.462,0x765244,7,.246);
     if(j<2)b.bar(place(p,0,-.374,0),place(p,2.457,.467,0),.186,.262,plank);
   }
   b.block(v(0,.868,k*3.047),11.487,.534,.297,plank,.126);
   b.block(v(k*5.469,.868),.349,.537,6.13,wood,.132);
 }
 for(let i=0;i<16;i++)b.block(v(5.337-i*.711,1.191),.693,.192,6.497,i%2?wood:plank,.174);
 fence(b,v(-5.436,height,-3.105),v(5.446,height,-3.105),steel,1.233);
 b.block(v(.2,.866,3.239),5.742,.481,.194,gold,.273);
 stencil(b,v,.212,.627,3.342,5.701,.469,8);
 for(let x of [-3.118,-1.105,3.896]){
   b.add(drum(x>0?3:1),v(x,height,-1.679),1,x*.18);
 }
 for(let z of [.382,1.546])b.block(v(0,1.454,z),6.241,.369,.167,steel,.392);
 for(let i=-6;i<=6;i++){
   b.rod(v(i*.487,1.639,.193),v(i*.487,1.639,1.869),.194,chrome,8,.607);
 }
 return b;
}
function roller(){
 const b=drum(2);
 b.add(badge(),v(0,.925,-.935),.531,PI);
 return b;
}
function loaders(land){
 const {cast}=land;
 const cargo=cast.piece(roller(),2);
 for(const [s,x,a] of [[61.141,-11.625,.351],[234.99,12.74,-.409]]){
   const site=yard(land,s,x,0,a);
   land.put('dock',dock,site.p,1,site.yaw);
   const motion=t=>1.692*sin(2.428*t+s);
   const base=cast.pose(site.p,site.yaw).clone();
   cast.callbacks.push(({age:t,s:d})=>{
     if(s-d< -31||s-d>123)return;
     const x=motion(t),p=v(x,2.754,-.134);
     const axis=cast.pose(p,0,1,0,-x/.935,base).clone();
     cast.stamp(cargo,axis,v(),0,1,PI/2);
   });
   for(let k of [-1,1]){
     const p=site.at(k*3.175,height,.875);
     const angle=-k*1.217;
     land.crew({s,p,yaw:site.yaw+angle},k>0?2:1,1,a=>{
       const x=motion(a.t),dist=3.175-x*k;
       const reach=smooth(3.49,1.469,dist);
       const to=(j,w)=>turn(v(-k*w,2.012-.19*reach,k*j*.484),-angle);
       a.left.copy(to(1,min(dist-.673,1.108+.367*reach)));
       a.right.copy(to(-1,min(dist-.673,1.108+.367*reach)));
       a.look=-k*.349;a.nod=.241+.319*reach;
       a.lean=.159+.192*reach;
       a.lower=.219*reach;
     },k);
   }
 }
}

function derrickCrane(){
 const b=new Shape();
 pad(b,v(-2.672),3.515,4.968,.34);
 b.block(v(-2.668,1.624),2.486,2.472,3.179,steel,.389);
 b.block(v(-2.666,2.041,1.629),2.691,.747,.23,gold,.392);
 stencil(b,v,-2.674,1.684,1.755,2.646,.729);
 for(const k of [-1,1]){
   const z=k*.861;
   b.bar(v(-2.516,2.476,z),v(-2.516,9.713,z),.28,.314,gold,.432);
   b.bar(v(-3.696,.381,k*1.437),v(-2.516,8.711,z),.387,.455,gun,.428);
   for(const j of [-1,1])b.bar(v(-2.409,2.771+.736*j,z),v(4.063,9.816+.53*j,z),.253,.335,gold,.514);
   for(let j=0;j<6;j++){
     const pt=i=>v(-2.409+i*1.079,2.771+i*1.174+(i%2?.572:-.592),z);
     b.bar(pt(j),pt(j+1),.143,.18,gun,.415);
   }
   b.rod(v(-2.506,9.671,z),v(4.068,10.325,z),.074,ink,6,.44);
   b.hoop(v(4.06,9.824,z),axisZ,.541,.108,rust,12,5,.391);
   b.rod(v(-2.504,9.724,z),v(-3.556,2.577,z),.054,steel,6,.566);
 }
 b.block(v(-2.514,9.566),.694,.328,2.323,oxide,.385);
 b.rod(v(4.045,9.816,-1.091),v(4.045,9.816,1.091),.259,steel,8,.614);
 for(let j=0;j<5;j++)b.block(v(-2.659,.677+j*.18,1.616),1.58,.093,.147,ink,.231);
 return b;
}

function sling(){
 const b=new Shape();
 b.add(drum(0),v());
 b.block(v(0,-.132),2.462,.212,2.33,wood,.264);
 for(let k of [-1,1]){
   for(let j of [-1,1])b.rod(v(k*1.106,-.137,j*.994),v(.261*k,3.291,.188*j),.043,steel,5,.426);
   b.block(v(0,-.294,k*.835),2.597,.188,.242,plank);
 }
 b.hoop(v(0,3.378),axisZ,.301,.077,gun,11,5,.427);
 b.block(v(0,3.763),.657,.631,.593,gold,.38);
 stencil(b,v,0,3.563,.306,.639,.435,2);
 return b;
}
function winch(land){
 const {cast}=land;
 const pallet=cast.piece(sling(),3),cable=cast.piece(rodShape(.052,ink,6),6);
 for(const [s,x,a,id] of [[118.991,-13.286,.124,3],[254.434,-10.886,-.322,1],[377.936,-11.832,.264,0]]){
   const site=yard(land,s,x,0,a);
   land.put('crane',derrickCrane,site.p,1,site.yaw);
   const base=cast.pose(site.p,site.yaw).clone();
   const lift=t=>.5+.486*sin(2.49*t+.492*s);
   cast.callbacks.push(({age:t,s:d})=>{
     if(s-d< -38||s-d>131)return;
     const h=.478+4.85*lift(t),angle=.082*sin(3.307*t-.237*s);
     const p=v(4.065+sin(angle)*(9.821-h),h,.316*sin(t*2.581+s));
     const m=cast.pose(p,.534*sin(t*1.728),1,.015,-angle,base).clone();
     cast.put(pallet,m);
     for(let k of [-1,1]){
       const a=site.at(4.105,9.828,k*.86);
       const q=v(0,3.98,k*.207).applyMatrix4(m);
       cast.span(cable,null,a,q);
     }
   });
   land.crew({s,p:site.at(.222,0,.424),yaw:site.yaw+.423},id,1.081,a=>{
     const guide=lift(a.t);
     a.left.set(-1.289,2.233,.513);
     a.right.set(1.413,1.952+guide*1.619,.589);
     a.tilt=.096*sin(a.t*2.49);
     a.nod=.114-.811*guide;
     a.look=.782;
   },-1);
 }
}

export function* loading(land){
 loaders(land);
 yield;
 winch(land);
 yield;
}
