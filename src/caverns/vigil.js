import {T,v,axisY,axisZ,place,lerp,turn,PI,TAU,abs,max,sin,cos,smooth,mod,windowed} from '../math.js';
import {Shape} from '../shape.js';
import {site,lathe,brass,wick,azure,amethyst} from './kit.js';
import {fruit} from './caps.js';
import {sanctuary} from './altar.js';
import {footbridge} from './timber.js';
import {firstLight,drums,votives} from './cues.js';

const plum=0x5b245e,onyx=0x322043,verdigris=0x208486,bronze=0x87412c;

// The chanting platforms grow out of the lake like shelf fungi. Thin
// veins of beaten brass fan out from the stone under the singer's feet.
function dais(b,p,r,y,style){
 const q=place(p,0,y,0);
 const stone=style==='drum'?0x493756:style==='gift'?0x214956:0x462d54;
 const flame=style==='gift'?azure:style==='drum'?wick:amethyst;
 lathe(b,q,[[-y-3,r*.856,onyx,.295],[-2.157,r*.557,verdigris,.338],
   [-1.644,r*.597,bronze,.497],[-1.24,r*.709,plum,.311],[-1.015,r*.934,stone,.331],
   [-.698,r*1.011,brass,.519],[-.437,r*1.024,stone,.442],[-.273,r,plum,.41],
   [-.218,r,flame,-.661],[-.096,.947*r,stone,.27],[0,.918*r,stone,.363],[.001,.01,stone,.311]],32,.016);
 b.hoop(place(q,0,.017,0),axisY,r*.872,.057,brass,32,5,.587);
 b.hoop(place(q,0,.016,0),axisY,r*.536,.039,bronze,24,4,.439);
 for(let j=0;j<16;j++){
   const a=TAU*j/16;
   const t=(x,y,z=0)=>turn(v(r*x,y,z),a).add(q);
   b.rod(t(.561,-2.536),t(.94,-.744),.104,bronze,5,.591,.067);
   b.orb(t(1.013,-.545),.14,.183,.151,j%2?brass:flame,7,4,j%2?.65:-.729);
   const h=t(.831,.034);
   for(let k of [-1,1]){
     b.tri(t(.362,.028),t(.689,.039,k*.308),h,k>0?0x97604f:0xd49c4e,.478);
     b.tri(t(.724,.033,k*.212),t(.794,.037,k*.381),t(.856,.026,k*.23),flame,-.653);
   }
 }
}

function offerings(){
 const b=new Shape();
 lathe(b,v(),[[-.459,.34,brass,.538],[-.416,.432,wick,-.67],[-.298,.181,bronze,.35],
   [-.211,.419,verdigris,.691],[.053,.803,brass,.464],[.166,.853,wick,-.731],[.219,.793,bronze,.44],[.013,.082,onyx,.36]],16);
 for(let k of [-1,1])b.hoop(v(k*.813,-.151),axisZ,.169,.049,brass,11,5,.618);
 return b;
}
function censer(){
 const b=new Shape();
 b.hoop(v(),axisZ,.196,.038,brass,12,5,.763);
 for(let j=0;j<3;j++)b.rod(v(),turn(v(.406,-1.416),j*TAU/3),.024,wick,6,.335);
 lathe(b,v(0,-1.612),[[-.407,.121,brass,.376],[-.279,.334,verdigris,.658],[.166,.467,plum],[.249,.48,brass,.515]],11);
 b.orb(v(0,-1.408),.424,.117,.416,0xff8245,9,5,-.966);
 b.orb(v(0,-2.066),.118,.213,.114,wick,8,5,-.931);
 return b;
}
function staff(){
 const b=new Shape();
 b.cyl(v(0,.051),.071,5.37,brass,7,.594);
 for(let j=0;j<3;j++){
   const a=j*TAU/3;
   const p=v(.51*cos(a),2.977+.479*sin(a));
   b.hoop(p,axisZ,.374,.063,brass,14,5,.55);
   b.orb(p,.119,.224,.12,wick,9,6,-.93);
 }
 b.hoop(v(0,2.949),axisZ,1.031,.051,amethyst,24,5,-.739);
 for(const k of [-1,1]){
   b.rod(v(.777*k,2.33),v(.777*k,1.624),.031,brass,5,.372);
   b.orb(v(.777*k,1.587),.125,.25,.128,wick,8,5,-.79);
 }
 return b;
}
function drum(){
 const b=new Shape();
 lathe(b,v(),[[.139,.554,bronze],[.231,.786,brass,.511],[.414,.81,plum,.22],[.907,.643,plum,.32],
   [1.356,.793,bronze,.572],[1.497,.815,brass,.517],[1.512,.01,0xeba660,.44]],17);
 for(let i=0;i<12;i++){
   const coord=(q,h)=>turn(v(.797,h),q*TAU/12);
   b.rod(coord(i,1.442),coord(i+.482,.319),.037,brass,5);
   b.rod(coord(i+.482,.316),coord(i+1,1.447),.035,brass,5);
 }
 b.cyl(v(0,1.51),.63,.037,0xf4bc84,17,.368);
 b.hoop(v(0,1.536),axisY,.366,.023,plum,19,4);
 return b;
}
function beat(t,n){
 let reach=0;
 for(let i=n;i<drums.length;i+=2){
   const d=abs(t-drums[i]);
   reach=max(reach,1-smooth(0,.269,d));
 }
 return reach;
}
function officiant(land,props,s,x,type,k){
 const {cast}=land;
 const angle=-Math.sign(x)*.337;
 const y=(type==='gift'?1.311:type==='drum'?.372:1.017)+.259*sin(s*4.129);
 const {p,at,yaw}=site(land,s,x,0,angle);
 const b=new Shape();dais(b,p,type==='gift'?4.176:4.643,y,type);
 b.mesh(land.view.surface,land.ground);
 const phase=s*.731;
 const front=x<0?1:-1;
 const smoke=new T.Vector3();
 const gem=site(land,sanctuary,0,0).at(0,15.116,10.42);
 const point=v(),release=v(),trail=v();
 const fly=firstLight(s,x);
 const hand=u=>v(.076*sin(phase+u*2.318),1.289+1.053*windowed(fly-1.028,fly,fly+.641,fly+1.826,u),1.43);
 const fire=hand(fly);
 fire.y+=.126;
 release.copy(fire.multiplyScalar(k)).applyAxisAngle(axisY,yaw).add(p);
 release.y+=y;
 function flight(dest,u){
   dest.lerpVectors(release,gem,u);
   dest.y+=sin(PI*u)*4.117;
   dest.x-=front*3.374*sin(TAU*u)*sin(PI*u);
   return dest;
 }
 if(type==='drum'){
   land.shade(at(0,y,1.354*k),yaw,1.307*k,1.307*k);
   const c=drum().mesh(land.view.surface,land.ground);
   c.position.copy(at(0,y,1.354*k));c.rotation.y=yaw;c.scale.setScalar(k);
 }
 const style=type==='drum'||type==='gift'?3:2;
 land.inhabitant(s,x,y,style,angle,k,a=>{
   const {base,t}=a;
   const chant=.5+.5*sin(t*TAU/1.2+phase);
   a.sing=.294+chant*.66;
   a.nod+=.156*chant;
   a.look*=.32;
   if(type==='drum'){
     for(const side of [-1,1]){
       const hit=beat(t,side===front?0:1);
       const h=side>0?a.right:a.left;
       h.set(.866*side,2.359-.386*hit,.981);
       const tip=v(side*.293,2.979-1.346*hit,1.394);
       cast.span(props.stick,base,h,tip);
       cast.stamp(props.beater,base,tip);
       a.lean+=.09*hit;
     }
   }else if(type==='censer'){
     const u=sin((t-15.3)*PI/1.2+phase);
     const lift=.271*chant+.32*a.greet;
     a.right.set(1.547,2.811+lift,1.33);
     a.left.set(-1.577,2.632+.27*chant,.367);
     a.extraL.set(-.198,1.934,.986);a.extraR.set(.198,1.934,.986);
     a.tilt+=.124*u;
     const m=cast.pose(a.right,0,1,0,.813*u,base);
     cast.put(props.censer,m);
     smoke.set(0,-1.311,0).applyMatrix4(m);
     cast.stamp(props.staff,base,a.left,0,1,0,.061*cos(t*2.614));
   }else{
     const q=hand(t);
     a.lower=.348*(1-smooth(fly-.82,fly,t));
     a.left.copy(place(q,-.704,-.133,0));a.right.copy(place(q,.704,-.133,0));
     a.lean+=.186*(1-smooth(fly-.82,fly,t));a.nod-=.193*smooth(fly,fly+.6,t);
     cast.stamp(props.dish,base,q);
     const u=smooth(fly,fly+1.521,t);
     if(u===1)return;
     point.copy(place(q,0,.126,0)).applyMatrix4(base);
     if(u>0)flight(point,u);
     cast.stamp(props.pear,null,point,t*3,k*(1.02+.17*sin(PI*u))*(1-.621*u));
   }
 });
 if(type==='censer')land.sparks.push(({s:pos,age:t},lamp,mist)=>{
   const near=windowed(-24,-10,46,92,s-pos);
   if(!near)return;
   lamp.add(smoke,3.26,2.73,0xff9c43,.689*near);
   for(let j=0;j<7;j++){
     const u=mod(t*.85+j/7,1);
     const q=place(smoke,u*(.3+sin(t*3.415-u*3))*.883,u*2.627,u*.726);
     mist.add(q,.734+u*1.44,.723+u*1.677,0xf7a4c9,.576*near*(1-u),j*.08,-u);
   }
 });
 if(type==='gift')land.sparks.push(({age:t,s:pos},lamp)=>{
   if(t<fly||t>fly+2.137||abs(s-pos)>100)return;
   if(t<fly+1.521)lamp.add(point,6.757,7.641,0x74ffae,.961,.114,t);
   for(let j=0;j<32;j++){
     const time=t-.0197*j;
     const u=smooth(fly,fly+1.521,time);
     if(u<=0||u>=1)continue;
     flight(trail,u);
     const q=j/32,a=j*.841+t*6.014;
     trail.x+=q*1.634*cos(a);
     trail.y+=.424+q*1.634*sin(a);
     const d=1.716-q*1.351;
     lamp.add(trail,d,d,j%4?0x87ffe6:wick,.933*(1-q*q),.131,a);
   }
 });
 return at(0,y,0);
}

export function* devotion(land){
 const cast=land.cast;
 const props={
   stick:cast.piece(()=>{const b=new Shape();b.rod(v(),axisZ,.061,brass,7,.518);return b},8),
   beater:cast.piece(()=>{const b=new Shape();b.orb(v(),.143,.142,.143,wick,8,5,-.761);return b},8),
   dish:cast.piece(offerings(),6),pear:cast.piece(()=>fruit(new Shape(),v(),1,0,true),6),
   censer:cast.piece(censer(),8),staff:cast.piece(staff(),8)
 };
 const bank=new Map();
 for(const [s,x,job,k] of [
   [302,-9.521,'censer',1.29],[310,9.718,'drum',1.413],
   [320,-9.674,'drum',1.343],[329,9.284,'censer',1.156],
   ...votives.map(([s,x,k])=>[s,x,'gift',k]),
   [375,-10.531,'censer',1.313],[376,10.507,'censer',1.265],
   [406,-9.773,'drum',1.361],[411,9.782,'drum',1.206],
   [426,-9.71,'censer',1.382],[433,9.183,'censer',1.262]
 ]){
   const side=Math.sign(x),last=bank.get(side);
   const p=officiant(land,props,s,x,job,k);
   if(last&&p.distanceTo(last)<26){
     const span=p.distanceTo(last);
     const a=lerp(last,p,4/span),d=lerp(p,last,4/span);
     a.y-=.144;d.y-=.144;
     footbridge(land,a,d,.646,1.633);
   }
   bank.set(side,p);
   yield;
 }
}
