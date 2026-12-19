import {v,axisY,axisZ,turn,place,lerp,rng,PI,TAU,abs,sin,cos,atan2,smooth,tint} from '../math.js';
import {Shape} from '../shape.js';
import {site,oak,cedar,iron,brass,wick,hawser} from './kit.js';
import {fruit} from './caps.js';
import {festoon,lantern} from './timber.js';

// Axles run along local Z. The left wheels have wooden spokes, the
// right ones use bent iron plates and little salvaged brass rivets.
const gauge=1.027;
export const tyre=.657,hub=1.378;
export function wheel(i){
 const b=new Shape(),count=i?6:8;
 for(let j=0;j<count;j++){
   const a=j*TAU/count;
   const p=(k,r,z=0)=>v(r*cos(a)-k*sin(a),r*sin(a)+k*cos(a),z);
   b.bar(p(0,.062),p(0,.549),i?.148:.112,.107,j===2?0x8c3840:i?brass:cedar,.463,axisZ);
   if(i)b.tri(p(-.249,.211),p(.249,.211),p(.084,.511),0x8e462c,.456);
   b.rod(p(0,.488,-.09),p(0,.488,.096),.045,brass,6,.699);
 }
 b.hoop(v(),axisZ,.504,.097,i?0xa84933:0xb88147,19,6,.435);
 b.hoop(v(),axisZ,.604,.057,0x798294,21,6,.684);
 b.rod(v(0,0,-.164),v(0,0,.164),.197,iron,10,.427);
 b.rod(v(0,0,-.202),v(0,0,.202),.11,brass,7,.771);
 return b;
}
function chassis(){
 const b=new Shape();
 for(let k of [-1,1]){
   b.block(v(0,.947,k*.701),4.523,.24,.249,0x784538,.37);
   b.rod(v(hub*k,tyre,-1.198),v(hub*k,tyre,1.198),.121,iron,9,.614);
   for(let side of [-1,1]){
     b.block(v(k*hub,.776,side*.689),.472,.362,.368,0xa35337,.373);
     b.block(v(k*1.938,.934,side*.746),.222,.316,.326,brass,.582);
   }
   b.hoop(v(k*2.322,.824),axisY,.209,.043,iron,11,5,.643);
 }
 for(let j=0;j<6;j++){
   b.block(v(-1.756+j*.706,1.095,0),.683,.164,1.984+(j%3)*.089,j%2?cedar:oak,.311);
 }
 return b;
}

function bucket(style){
 const b=new Shape(),r=rng(style+247);
 const boards=[0xb85831,0x43827c,0x8d4940,0xd68c47,0x966839];
 for(let k of [-1,1]){
   const row=(d,y,i)=>v(d,y,k*(1.016+.131*i));
   // Salvaged planks bow out, one end has a broken corner.
   for(let j=0;j<3;j++){
     const h=.149+.367*j;
     const left=row(-2.103-r(.002,.207),h+r(-.065,.052),j);
     const right=row(2.063+r(.043,.186),h+r(-.079,.06),j);
     const c=r.pick(boards);
     b.bar(left,right,.129,.347,c,.247);
     for(let i=0;i<4;i++){
       const u=r(-1.864,1.36);
       const y=h+r(-.129,.129);
       b.bar(row(u,y,j+.543),row(u+r(.256,.72),y+r(-.051,.062),j+.539),.016,.016,tint(c,.716));
     }
     b.bar(v(-2.052-.069*j,h,-1.116-.12*j),v(-2.051-.074*j,h,1.113+.127*j),.148,.361,r.pick(boards),.23);
     b.bar(v(2.051+.076*j,h,-1.119-.119*j),v(2.054+.073*j,h,1.11+.149*j),.144,.377,r.pick(boards),.21);
   }
   for(const side of [-1,1]){
     const a=row(side*1.768,-.086,.667),d=row(side*1.971,1.227,3.178);
     b.bar(a,d,.218,.163,iron,.714,axisZ);
     for(const t of [.191,.484,.826])b.orb(place(lerp(a,d,t),0,0,.091*k),.08,.08,.061,brass,6,4,.621);
   }
   b.bar(row(.794,-.044,.874),row(1.156,1.183,3.067),.258,.142,0xd7a764,.323,axisZ);
   b.block(row(-.754,.553,2.502),.932,.512,.087,0x3f5365,.518);
   for(const u of [-1,1])for(const h of [.384,.687])b.orb(row(-.751+.357*u,h,2.969),.053,.054,.051,brass,5,4,.6);
   for(let j=0;j<3;j++)b.rod(row(.224+.063*j,.016,.928),row(.253+.081*j,1.108,2.949),.032,hawser,6,.172);
 }
 lantern(b,v(-2.307,.748,.763),.638);
 b.bar(v(2.116,-.171,-.79),v(2.611,1.543,-.837),.086,.087,iron);
 b.rod(v(2.62,1.557,-.839),v(2.658,1.728,-.846),.145,0xff462c,8,-.72);
 return b;
}
function load(){
 const b=new Shape(),r=rng(557);
 for(let j=0;j<3;j++)for(let i=0;i<5-j;i++){
   const p=v(i*.884-1.745+j*.413,.41+j*.41,j===0?.57:j===1?-.49:.176);
   fruit(b,p,r(.618,.936),r.int(0,2));
 }
 return b;
}

export function cartKit(land){
 const cast=land.cast;
 const deck=cast.piece(chassis(),23),boards=[0,1,2].map(i=>cast.piece(bucket(i),12));
 const wheels=[0,1].map(i=>cast.piece(wheel(i),60));
 const pears=cast.piece(load(),13);
 const car=(matrix,t,style=0,options={})=>{
   const {cargo=false,lift=0,working=false,skip=false,wobble=0}=options;
   cast.put(deck,matrix);
   if(!working)cast.stamp(boards[style],matrix,v(0,1.168+lift,0),0,1,0,wobble);
   if(cargo)cast.stamp(pears,matrix,v(0,1.208+lift,0),0,1,0,wobble);
   for(let j of [-1,1])for(let k of [-1,1]){
     if(skip&&j===1&&k===1)continue;
     const m=j*k>0?1:0;
     cast.stamp(wheels[m],matrix,v(j*hub,tyre,k*gauge),.042*j*sin(t*2),1,.033*k*cos(t*3),t+j*.41);
   }
 };
 return {car,wheels,deck,boards};
}

function trestle(land,s,h,yaw){
 const b=new Shape(),{at}=site(land,s,0,h,yaw);
 const y=x=>-.437*cos(x*.185);
 for(let j=-23;j<23;j++){
   const a=at(j,y(j)-.247),q=at(j+1,y(j+1)-.247);
   b.bar(a,q,3.442,.249,j%2?oak:cedar);
   for(const k of [-1,1]){
     b.bar(at(j,y(j)-.046,gauge*k),at(j+1,y(j+1)-.046,gauge*k),.179,.163,0xa48872,.641);
     b.bar(at(j,y(j)-.555,1.13*k),at(j+1,y(j+1)-.555,1.13*k),.336,.418,oak,.22);
   }
 }
 for(const k of [-1,1]){
   const x=k*8.267;
   for(const z of [-1.31,1.31]){
     b.rod(at(x*1.169,-h-3,z),at(x,.369,z),.338,oak,9,.226,.24);
     b.bar(at(x,-3.81,z),at(x*.453,-.74,z),.26,.212,cedar,.22);
     b.rod(at(x,-1,z),at(x,-.377,z),.366,iron,10,.471);
   }
   lantern(b,at(x,-1.349,1.673),1.05);
 }
 festoon(b,at(-8.23,-.629,1.34),at(8.23,-.629,1.34),.314,7,wick,.623);
 b.mesh(land.view.surface,land.ground);
 return y;
}

// A loaded cart crosses first, then a less trustworthy one with a
// crooked box and a wobble in the axle comes hurrying after it.
export function crossing(land,kit,s,h,t0,k){
 const yaw=.113*k;
 const ramp=trestle(land,s,h,yaw);
 const {at,yaw:phi}=site(land,s,0,h,yaw);
 const {cast}=land;
 cast.callbacks.push(({age})=>{
   for(let j=0;j<3;j++){
     const x=k*((age-t0)*12.81-j*6.51);
     if(abs(x)>23)continue;
     const z=.081*sin(x*1.66);
     const angle=.0808*sin(x*.185);
     const m=cast.pose(at(x,ramp(x)+.016,z),phi,1,.018*sin(x*3),angle).clone();
     kit.car(m,-x/tyre,j,{cargo:j!==1,wobble:.057*cos(x*1.79+j)});
   }
 });
}

// At the last furnace the supply run leaves an adit on the left, hugs
// the lake, then turns under the travelling crane. Local X is the axle
// direction of travel, so each wagon follows its own tangent and grade.
export function courierLine(route,s){
 const arch=smooth(233,202,s),far=smooth(246,270,s);
 const {p,r}=route.frame(s);
 p.addScaledVector(r,-6.747-19.813*arch-16.113*far);
 p.y=1.826+.0363*(s-230);
 return p;
}
// Both ends of the little line disappear into timber-lined adits. Use
// the actual local cross-section of the rails through the bend so the
// wheels run straight onto the trestle and the driver's cap fits inside.
function adit(b,basis,s,dir){
 const face=basis(s).point;
 const profile=[[-2.69,-.528],[-2.69,4.39],[-1.81,5.934],[0,6.764],[1.81,5.934],[2.69,4.39],[2.69,-.528]];
 let last;
 for(let j=0;j<=12;j++){
   const at=basis(s+dir*j).point;
   const ring=profile.map(([x,y])=>at(x,y));
   if(j%3===0){
     for(let i=1;i<ring.length;i++){
       const post=i===1||i===6;
       if(post)b.rod(ring[i-1],ring[i],.296,j?oak:cedar,8,.343);
       else b.bar(ring[i-1],ring[i],.586,.542,j?oak:cedar,.377);
     }
     for(const k of [-1,1]){
       b.rod(at(k*2.69,-7.12),at(k*2.69,-.12),.396,oak,8,.329);
       for(const h of [-.071,3.677])b.rod(at(k*2.69,h),at(k*2.69,h+.308),.339,iron,8,.591);
       lantern(b,at(k*2.283,3.272),j?.684:1.124,j?0xe36c2a:wick);
     }
   }
   if(last){
     for(let i=1;i<ring.length;i++){
       b.quad(last[i-1],last[i],ring[i],ring[i-1],j%2?0x39252d:0x291d29,.169);
     }
     for(let k of [-1,1])b.bar(last[k>0?5:1],ring[k>0?5:1],.229,.227,iron,.46);
   }
   if(j===12)b.cap(ring,0x060618,-.91);
   last=ring;
 }
 b.bar(face(-2.741,6.322),face(2.741,6.322),.489,.45,cedar,.371);
 const front=basis(s-dir*.27).point;
 for(let k of [-1,1]){
   b.bar(front(k*2.701,4.21),front(k*1.392,6.33),.379,.273,brass,.521);
   for(let i=0;i<3;i++){
     const p=front(k*(1.723+i*.295),6.314);
     b.orb(p,.083,.094,.086,iron,7,4,.67);
   }
 }
 const center=basis(s-dir*.499).point;
 b.rod(center(0,6.281),center(0,7.132),.253,0xffd391,9,-.523,.143);
 b.orb(center(0,7.29),.876,.491,.856,0xe66335,14,7,-.68);
}
export function courier(land,kit){
 const {cast,route}=land;
 const rail=s=>courierLine(route,s);
 const basis=s=>{
   const p=rail(s),u=rail(s-.5).sub(rail(s+.5)).normalize();
   const yaw=atan2(-u.z,u.x);
   const point=(x,h=0)=>turn(v(0,h,x),yaw).add(p);
   return {p,yaw,point,slope:Math.asin(u.y)};
 };
 const b=new Shape();
 adit(b,basis,254,1);
 adit(b,basis,211,-1);
 for(let s=200;s<271;s++){
   const a=basis(s).point,d=basis(s+1).point;
   b.bar(a(1.684,-.246),a(-1.684,-.246),.38,.237,s%3?oak:cedar);
   for(const k of [-1,1]){
     b.bar(a(gauge*k,-.075),d(gauge*k,-.075),.157,.153,0xc4a579,.78);
     b.bar(a(gauge*k,-.519),d(gauge*k,-.519),.35,.413,iron,.39);
     if(s%6===0){
       const q=a(k*1.351,-.29),p=place(q,0,-q.y-3.21,0);
       b.rod(p,q,.232,oak,7,.343);
       b.bar(place(q,0,-1.41,0),basis(s+3).point(gauge*k,-.569),.162,.167,cedar);
     }
   }
 }
 b.mesh(land.view.surface,land.ground);
 let driver;
 cast.callbacks.push(({age})=>{
   driver.s=265-(age-10.18)*15.6;
   for(let j=0;j<3;j++){
     const s=driver.s+j*5.236;
     if(s<199||s>271)continue;
     const {p,yaw,slope}=basis(s);
     const z=slope+.012*sin(age*23);
     const base=cast.pose(p,yaw,1,0,z).clone();
     kit.car(base,s/tyre,j,{cargo:j>0,wobble:.034*sin(s*2)});
     if(!j){
       driver.p.set(.096,1.163,0).applyMatrix4(base);
       driver.yaw=yaw+PI/2;
     }
   }
 });
 driver=land.inhabitant(250,-7,0,0,0,.809,a=>{
   a.show=driver.s>=199&&driver.s<=271;
   a.tilt+=.117*sin(a.t*13);a.look=.324;
   a.left.set(-.82,1.74,1.31);
   a.right.set(1.425,2.517+.341*sin(a.t*9),.476);
 },false);
}
