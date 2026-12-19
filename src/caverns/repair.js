import {v,axisZ,place,turn,lerp,rng,PI,TAU,sin,cos,mod,smooth,windowed} from '../math.js';
import {Shape} from '../shape.js';
import {site,oak,cedar,iron,brass,hawser} from './kit.js';
import {pier,lantern} from './timber.js';
import {hub,tyre,wheel} from './carts.js';
import {blows,hammerBeat,lowered} from './cues.js';

const sinceStrike=(age,s)=>mod(age-blows[s<200?0:3]+1e-6,hammerBeat);

function mallet(){
 const b=new Shape();
 b.rod(v(.293,0,0),v(-1.081,0,0),.074,oak,8,.161);
 b.rod(v(-.927,-.266),v(-.927,.316),.192,iron,8,.666);
 for(let k of [-1,1])b.cyl(v(-.927,.277*k),.218,.073,0xcaa779,10,.48);
 b.cyl(v(-.927,0),.209,.126,brass,9,.648);
 return b;
}
function strikes(land,s,p){
 const r=rng(s+71);
 const sparks=Array.from({length:33},()=>({v:v(r(-5.421,6.19),r(1.116,5.713),r(-3.04,4.391)),delay:r(.003,.05),size:r(.15,.51)}));
 land.sparks.push(({age,s:position},light,mist)=>{
   const t=sinceStrike(age,s);
   if(s<position-20||s>position+79)return;
   const flash=1-smooth(.016,.172,t);
   light.add(p,4.89,4.89,0xffaf41,flash,.737);
   for(const item of sparks){
     const dt=t-item.delay;
     if(dt<0)continue;
     const q=p.clone().addScaledVector(item.v,dt);
     q.y-=9.433*dt*dt;
     const k=item.size;
     light.add(q,k*.72,k*2.24,dt<.147?0xffdf75:0xff6a25,(1-smooth(.144,.45,dt))*1.27,.217,Math.atan2(-item.v.x,item.v.y-18.86*dt));
   }
   mist.add(place(p,0,.414+t,0),1.544,1.55,0xffb575,(1-t)*.293,.457);
 });
}

function hammering(land,kit,hammer,s,x,k){
 const {cast}=land;
 const angle=x<0?.275:-.256;
 const y=.684;
 const {at,yaw}=site(land,s,x,y,angle);
 const t=at(.441*k,1.963*k,1.039*k);
 strikes(land,s,t);
 land.shade(at(0,0,2.043*k),yaw,3.205*k,1.684*k);
 const box=cast.pose(at(0,0,2.043*k),yaw,.836*k).clone();
 land.inhabitant(s,x,y,1,angle,k,a=>{
   const u=sinceStrike(a.t,s)/hammerBeat;
   const swing=windowed(.068,.64,.67,1,u);
   const split=smooth(.7,.973,u);
   a.look=.167;a.nod=.144-.21*swing;
   a.lean=.154-.19*swing;
   a.lower=.144*(1-swing);a.tilt+=.119*(swing-.5);
   a.right.set(1.361+.131*swing,2.279+.174*swing,1.03);
   a.left.set(-.453,1.945,1.016);
   a.extraL.set(-1.188,1.721,1.18);
   cast.stamp(hammer,a.base,a.right,0,1,0,-1.83*swing+.137*sin(PI*split));
   kit.car(box,0,s<200?0:2);
 });
}

function fitWheel(land,kit,s,x,k){
 const side=Math.sign(x),y=.498,angle=-side*.21;
 const {at,yaw}=site(land,s,x,y,angle),{cast}=land;
 // The jack blocks are the two solid blocks underneath the axle.
 const scale=1.036,origin=v(-2.661,.511,-.009);
 land.shade(at(origin.x*k,0,origin.z*k),yaw,2.993*k,1.778*k);
 const box=cast.pose(at(origin.x*k,origin.y*k,origin.z*k),yaw,scale*k).clone();
 const b=new Shape();
 for(let j of [-1,1]){
   const pt=at((origin.x+j*hub*scale)*k,.256*k,0);
   b.block(pt,.473*k,.512*k,1.528*k,oak,.251,yaw);
   b.block(place(pt,0,.114*k,0),.536*k,.153*k,1.592*k,iron,.548,yaw);
 }
 b.mesh(land.view.surface,land.ground);
 land.inhabitant(s,x,y,1,angle,k,a=>{
   const u=a.t-s/18;
   const push=smooth(-1.342,-.364,u);
   const test=smooth(-.351,-.028,u);
   a.lean=.063+.115*push;a.tilt+=.212*push;
   a.nod=-.086+.074*push;
   a.lower=.368*push;
   a.look=-.377*push;
   kit.car(box,0,1,{working:true,skip:true});
   const center=lerp(v(.45,2.183,1.157),place(origin,scale*hub,scale*tyre,1.027*scale),push);
   center.z+=.548*sin(push*PI);
   const turn=-.316+.547*push-test*4.776;
   a.left.copy(place(center,-.444,.382+.288*test,.161));
   a.right.copy(place(center,.596,.075-.178*test,.159));
   a.extraL.copy(place(center,-.318,-.321,.112));
   cast.stamp(kit.wheels[1],a.base,center,.453*(1-push),scale,.06*cos(turn),turn);
 });
}
function hoist(land,kit,s,x){
 const {at,yaw}=site(land,s,x,.48);
 const {cast}=land;
 const beam=new Shape(),height=11.24,k=1.401;
 land.shade(at(),yaw,3.499*k,2.081*k);
 const base=cast.pose(at(),yaw,k).clone();
 for(const side of [-1,1]){
   const q=4.16*side;
   for(const z of [-1.64,1.683]){
     beam.bar(at(q,-2.811,z),at(q,height,.021),.432,.538,oak);
     beam.bar(at(q,height-2.719,.144),at(q*.50,height,.15),.287,.327,cedar);
     for(let i=0;i<3;i++)beam.block(at(q,height-1.924+.169*i,0),.702,.091,1.09,hawser,.217,yaw);
   }
   beam.rod(at(q,height+.163,-.713),at(q,height+.163,.714),.598,iron,12,.61);
   lantern(beam,at(q,height-.273,.981),1.13);
   beam.block(at(0,height,.38*side),10.518,.562,.328,cedar,.402,yaw);
 }
 const ropeGeo=new Shape();ropeGeo.rod(v(),axisZ,.047,hawser,6,.371);
 const cord=cast.piece(ropeGeo,8);
 const hook=cast.piece(()=>{
   const b=new Shape();
   b.hoop(v(),axisZ,.433,.077,brass,14,5,.51);
   b.rod(v(0,.277),v(0,.714),.181,iron,8,.44);
   return b;
 });
 beam.mesh(land.view.surface,land.ground);
 cast.callbacks.push(({age,s:pos})=>{
   if(s<pos-38||s>pos+142)return;
   const lift=(1-smooth(lowered-1.434,lowered,age))*2.97+.195*windowed(10.499,10.547,10.55,10.652,age);
   const wobble=lift*.026*sin(age*3.16);
   kit.car(base,0,2,{lift,wobble});
   const apex=at(0,k*(4.192+lift),0);
   cast.stamp(hook,null,apex,yaw);
   cast.span(cord,null,place(apex,0,.56,0),at(0,height,0));
   for(let j of [-1,1])for(let z of [-1,1]){
     const p=at(j*1.866*k,(2.243+lift+wobble*j*1.866)*k,z*1.286*k);
     cast.span(cord,null,p,place(apex,0,-.399,0));
   }
 });
 // A winch tender throws their weight against the descending load.
 const bar=cast.piece(()=>{const b=new Shape();b.cyl(v(0,.76),.076,1.51,iron,8,.581);b.orb(v(0,1.51),.191,.191,.191,brass,9,5,.61);return b});
 land.inhabitant(s+1.273,x-6.531,.48,3,.683,1.278,a=>{
   const r=.577-.953*smooth(lowered-1.531,lowered-.219,a.t)+.041*sin(9.314*a.t);
   const base=v(.936,.548,1.1);
   cast.stamp(bar,a.base,base,0,1,0,r);
   a.right.copy(place(base,-1.51*sin(r),1.51*cos(r),0));
   a.tilt=.3*r;a.nod+=.173;
   a.extraR.copy(place(base,-.716*sin(r),.716*cos(r),0));
 });
}

// A two-handled crosscut saw. Both porters take their hand positions
// from the ends of the same blade, in the local frame of each body.
function sawyers(land){
 const s=154,x=9.67,y=.653,d=2.753,k=1.174;
 const {at,yaw}=site(land,s,x,y);
 const {cast}=land;
 pier(land,s,x+.784,y,13.197,14.811);
 const c=new Shape();
 for(const j of [-1,1]){
   const z=j*1.643;
   for(const side of [-1,1])c.bar(at(1.295*side,0,z),at(.431*side,1.174,z),.273,.314,oak);
   c.bar(at(-1.386,1.126,z),at(1.386,1.126,z),.417,.312,cedar);
 }
 c.rod(at(0,1.968,-4.91),at(0,1.968,3.49),.729,0x713a30,14,.203,.778);
 for(let j=0;j<5;j++){
   const a=at(0,1.968,3.487+.006*j);
   c.rod(a,place(a,0,0,.036),.669-j*.137,j%2?cedar:0xf4bc6e,14,.272);
 }
 for(let j=0;j<8;j++){
   const q=at(4.611-j*.104,.169+.334*j,-3.868);
   c.block(q,2.66,.318,4.39,j%2?oak:cedar,.264,yaw+.13*sin(j));
 }
 c.mesh(land.view.surface,land.ground);
 land.shade(at(),yaw,1.928,5.262);
 const b=new Shape();
 b.block(v(0,.161),3.832,.432,.069,0xa4aec2,.746);
 b.block(v(0,.352),3.858,.091,.091,iron,.551);
 for(let j=-11;j<11;j++){
   b.tri(v(j*.169,-.04),v((j+.5)*.169,-.197),v((j+1)*.169,-.04),0xebbd71,.493);
 }
 for(const side of [-1,1]){
   b.cyl(v(1.861*side,.176),.082,1.331,oak,7,.29);
   for(const h of [-.41,.794])b.cyl(v(1.861*side,h),.128,.123,brass,7,.63);
 }
 const saw=cast.piece(b);
 const slide=t=>.559*sin(t*TAU/1.2);
 const height=t=>2.843-.617*smooth(6.557,8.731,t);
 for(const side of [-1,1]){
   const angle=-side*.792-.236;
   land.inhabitant(s,x+d*side,y,side===1?1:0,angle,k,a=>{
     const offset=slide(a.t),h=height(a.t);
     if(side===1)cast.stamp(saw,null,at(offset,h,.911),yaw);
     const grip=j=>turn(v((1.861-d)*side+offset,h+j,.911),-angle).multiplyScalar(1/k);
     a.left.copy(grip(side>0?.618:.248));
     a.right.copy(grip(side>0?.248:.618));
     a.extraL.copy(grip(-.194));
     a.lean=.164-.36*side*offset;a.nod+=.172;a.look=-side*.124;
     a.lower=.164-.187*offset*side;
   });
 }
 const shavings=cast.piece(()=>{
   const b=new Shape();b.block(v(),.164,.054,.073,0xe99e47,.417);return b;
 },32,false);
 cast.callbacks.push(({s:pos,age:t})=>{
   if(pos<s-81||pos>s+19)return;
   for(let j=0;j<32;j++){
     const u=mod(t*1.818+j/32,1),dir=cos((t-u*.55)*TAU/1.2);
     const h=height(t)+1.26*u-3.98*u*u;
     if(h>.046)cast.stamp(shavings,null,at(dir*(.448+u*2.773),h,.925+.713*u*sin(j*7)),u*14+j,1,u*8);
   }
 });
}

export function* repairs(land,kit){
 sawyers(land);
 yield;
 const r=rng(land.seed+596),cast=land.cast;
 const hammer=cast.piece(mallet(),2);
 for(const [s,x,k,task] of [
   [156.6,-9.461,1.324,hammering],[175.3,11.447,1.418,fitWheel],
   [196.3,-10.432,1.45,hoist],[217.8,9.677,1.432,hammering],
   [240,10.521,1.266,fitWheel]
 ]){
   const j=Math.sign(x);
   const y=task===hammering?.684:task===hoist?.48:.498;
   // Leave enough deck under the outboard jack even on the bend.
   const width=task===hoist?16.438:task===fitWheel?16.127:13.91;
   pier(land,s,x+(task===fitWheel?.64:1.83)*j,y,width,16.27);
   if(task===hammering)task(land,kit,hammer,s,x,k);
   else task(land,kit,s,x,k);
   const b=new Shape(),{at,yaw}=site(land,s,x,y);
   for(let i=0;i<9;i++){
     const y=i*.22,x=j*(2.376+.88*sin(i));
     b.block(at(x,y+.11,-5.7),r(4,7),.215,.849,r.pick([oak,cedar,0x5e3424]),.212,yaw+r(-.116,.088));
   }
   // Spare wheels and an axle rack on each slip.
   const q=at(5.514*j,0,4.15);
   b.rod(q,place(q,0,3.497,0),.214,iron,8,.512);
   b.rod(at(5.514*j,3.423,4.15),at(5.514*j,3.423,5.847),.186,brass,8,.514);
   for(let i=0;i<4;i++){
     const n=i%2;
     land.put('spare'+n,()=>wheel(n),at(5.514*j,1.416+i*.236,4.36+i*.596),1.87,yaw+.377,i*.629);
   }
   b.mesh(land.view.surface,land.ground);
   yield;
 }
}
