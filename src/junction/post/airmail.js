import {T,v,axisZ,PI,TAU,sin,cos,smooth,windowed,hash,lerp} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,pose,tile} from '../form.js';
import {lemon,pearl,honey,gold,rose,berry,ice} from '../kit.js';
import {scarlet,vanilla,burgundy} from './dispatch.js';
import {delivery,release as postmark} from '../hello.js';
import {carriage} from '../trips.js';
import {eye,smile} from '../face.js';

function cover(){
 const b=new Shape();
 tile(b,v(0,0,-.021),2.102,1.406,.196,.136,gold,.627);
 tile(b,v(0,0,.022),1.998,1.297,.083,.112,pearl,-.623);
 for(const j of both)b.bar(v(.932*j,-.577,.06),v(.013,.12,.06),.074,.027,burgundy,.453,axisZ);
 return b;
}
function flap(){
 const b=new Shape();
 b.tri(v(-.982,0,0),v(0,-.874,0),v(.983,0,0),vanilla,-.744);
 for(const j of both)b.bar(v(.947*j,-.036,.013),v(-.016*j,-.834,.013),.098,.046,burgundy,.433,axisZ);
 b.rod(v(0,-.814,-.017),v(0,-.814,.102),.192,scarlet,12,.536);
 return b;
}
function wing(){
 const b=new Shape();
 for(let i=0;i<3;i++){
   const y=.336-.336*i;
   const z=1.243-.303*i;
   b.bar(v(0,y),v(z,y+.377),.218,.169,honey,-.896,axisZ);
   b.orb(v(z,y+.374),.134,.113,.091,lemon,8,5,-.916);
 }
 return b;
}
export function heart(){
 const b=new Shape();
 const at=(a,r,z)=>v(r*sin(a)**3,r*(.8*cos(a)-.316*cos(2*a)-.125*cos(3*a)-.064*cos(4*a)),z);
 for(let i=0;i<36;i++){
   const a=i*TAU/36,z=(i+1)*TAU/36;
   b.quad(at(a,1,0),at(z,1,0),at(z,.92,.119),at(a,.92,.119),berry,-.669);
   b.tri(v(0,0,.212),at(a,.92,.119),at(z,.92,.119),rose,-.877);
 }
 for(const j of both)eye(b,v(j*.364,.108,.205),.119,.164,.113,burgundy,j*.132,0,9);
 smile(b,v(0,-.238,.246),.466,.146,.026,.044);
 return b;
}
export function star(){
 const b=new Shape();
 for(let i=0;i<4;i++){
   const a=i*PI*.5;
   const p=(x,r)=>v(cos(x)*r,sin(x)*r);
   b.quad(v(),p(a-.785,.22),p(a,1),p(a+.785,.22),i%2?ice:lemon,-.988);
 }
 return b;
}

// A greeting plucks the letter out of the hand on the exact frame
// of release. A later seek can reconstruct that frame from the same
// timetable. While the envelope is open it follows the rear coach.
export function airmail({batch,land,camera},runs,gesture){
 const opt={far:183,shadow:0,mirror:0};
 const paper=batch(cover(),2,opt),lid=batch(flap(),2,opt),fin=batch(wing(),4,opt);
 const pop=batch(heart(),1,opt),foil=batch(star(),17,opt);
 return (i,held,s,t,cue)=>{
   const run=runs[i];
   const sent=delivery(cue,i);
   const release=postmark(cue,i);
   const age=sent?t-release:0;
   if(age>2.111)return;
   let m=held;
   if(age>0){
     const initial=carriage(run,release,0);
     const from=gesture(initial.m,i,release,release-cue).letter;
     const goal=land.route.frame(s-5.341);
     const narrow=1-smooth(.487,1.374,camera.aspect);
     const offset=3.791-narrow*1.877+i*(.96-.477*narrow);
     const destination=goal.xyz(offset,6.681+i*.477+.168*cos(11.81*age)+narrow*.737);
     const u=smooth(0,.943,age);
     const p=lerp(v().setFromMatrixPosition(from),destination,u);
     p.y+=(i?4.226:8.936)*sin(PI*u);
     p.x-=1.722*sin(PI*u);
     // Late dispatches leave the mail car abreast of the camera. Match
     // the Express's forward speed before swinging into the next lane.
     if(i)p.z-=31.17*age*(1-u)*smooth(3.803,4.263,cue);
     const angle=new T.Quaternion().setFromRotationMatrix(from);
     const yaw=i?.096:-.493;
     const target=pose(v(),yaw,-.147,.107*cos(age*8.7));
     angle.slerp(new T.Quaternion().setFromRotationMatrix(target),smooth(.001,.738,age));
     m=new T.Matrix4().makeRotationFromQuaternion(angle).setPosition(p);
     const delight=windowed(1.073,1.291,1.847,2.107,age);
     if(delight>.001){
       const lift=1.811+.573*smooth(1.412,2.119,age);
       const size=delight*(1.232+.093*cos(21.181*age));
       pop(m.clone().multiply(pose(v(0,lift*delight,.666),0,.047,.187*sin(9.73*age),size)));
     }
     for(let j=0;j<17;j++){
       const phase=age-.98-.243*hash(j,1);
       const alpha=windowed(.001,.153,.471,.854,phase);
       if(alpha<.009)continue;
       const a=j*2.4,reach=(1.833+.984*hash(j,3))*smooth(0,.974,phase);
       const p=v(cos(a)*reach,1.182+sin(a)*reach+phase,.667);
       foil(m.clone().multiply(pose(p,0,0,.44*sin(j+age*10),alpha*(.117+.134*hash(j,4)))));
     }
   }
   const size=(.307+.987*smooth(.014,.721,age))*(1-smooth(1.622,1.999,age));
   if(size<.002)return;
   m.scale(v(size,size,size));
   paper(m);
   const open=smooth(.826,1.116,age);
   lid(m.clone().multiply(pose(v(0,.647,.107),0,-2.921*open)));
   const beat=sin(21.68*age)*.608*windowed(0,.23,1.617,1.976,age);
   for(const j of both)fin(m.clone().multiply(pose(v(.984*j,.098),0,0,j*beat,v(j,1,1))));
 };
}
