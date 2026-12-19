import {v,PI,sin,cos,place,rng,clamp} from './math.js';
import {Shape} from './shape.js';
import {landmark,cable,iron,coal,concrete,rust} from './embers-frame.js';
import {soot,flame} from './embers-light.js';
import {boatman} from './embers-cloaks.js';
import {dial} from './embers-crossings.js';

function ferry(land){
 const {b,mount}=landmark(land,235,-39,.76,-.181,-2.8);
 const hull=(w,y)=>[[0,28],[4,21],[7,11],[7,-18],[5,-24],[-5,-24],[-7,-18],[-7,11],[-4,21]]
   .map(([x,z])=>v(x*w,y+Math.max(0,z-14)*.091,z*w));
 const base=hull(.78,-6),deck=hull(1,5.17),rail=hull(1,6.13);
 b.band(base,deck,rust,soot);b.cap(deck,iron,soot);b.band(deck,rail,iron,soot);
 for(let j=0;j<9;j++){
   const a=rail[j],q=rail[(j+1)%9];
   b.bar(a,q,.2,.18,concrete,soot);
 }
 for(let i=0;i<3;i++){
   const w=11.73-i*1.57,h=6.16+i*2.68,l=29-5.1*i;
   b.block(v(0,h,-2),w,.69,l,concrete,soot);
   for(const k of [-1,1]){
     for(let j=0;j<=10;j++)b.block(v(w*.48*k,h+1.32,-2-l*.48+l*.096*j),.26,2.79,.34,iron,soot);
     for(let j=0;j<6;j++)b.block(v((j-2.5)*w*.17,h+1.32,-2+l*.47*k),.33,2.79,.26,rust,soot);
   }
 }
 b.block(v(0,14.32,-2),9.2,.61,20.36,iron,soot);
 for(const z of [-7.4,-1.2]){
   b.cyl(v(0,17.92,z),1.91,7.5,rust,12,soot,1.52,false);
   b.cyl(v(0,21.32,z),1.63,1.11,iron,12,soot);
 }
 const top=v(-2,23.3,10);
 b.rod(v(0,6,13),top,.27,coal,8,soot,.108);
 b.bar(v(-5.71,19,11),v(2.83,19,11),.136,.16,rust,soot);
 cable(b,top,v(0,7.45,27),1.51);
 cable(b,top,v(0,17.8,-7.3),2.84);
 b.hoop(v(0,7.04,25.32),v(0,0,1),.81,.2,concrete,12,6,soot);
 mount(b);
}

function belfry(land,r){
 const {b,mount}=landmark(land,238,-39,.54,-.264,-5.77);
 b.block(v(0,7),10.81,25,10.81,concrete,soot);
 for(let j=0;j<4;j++){
   const wall=new Shape();
   for(const x of [-4,4]){
     wall.block(v(x,11,5.41),1.43,23,1.33,iron,soot);
     wall.block(v(x,29,5.41),1.68,9,1.45,concrete,soot);
     wall.cyl(v(x,34.55,5.41),1.37,5.3,iron,5,soot,.06,false);
   }
   for(const x of [-2,0,2])wall.block(v(x,9,5.47),1.13,11,.34,coal,soot);
   wall.block(v(0,21,5.47),9.93,8.26,.63,concrete,soot);
   dial(wall,v(0,21,6.03),3.53,r(.146,3.11));
   b.add(wall,v(),1,j*PI*.5);
 }
 for(const y of [5,16.47,25.26,31.48])b.block(v(0,y),13,1.27,13,iron,soot);
 b.cyl(v(0,29),2.19,2.92,rust,9,soot,1.26,false);
 b.cyl(v(0,36.45),7.33,9.22,iron,8,soot,1.88,false);
 b.rod(v(0,41),v(2.72,45.37),.48,iron,6,soot,.09);
 mount(b);
}

function crane(land,s,x,scale){
 const {b,parent,mount}=landmark(land,s,x,x>0?-.09:.21,x>0?-.064:.036,-3);
 parent.scale.setScalar(scale);
 const k=x>0?-1:1;
 for(const side of [-1,1]){
   for(const f of [-1,1]){
     b.bar(v(side*7,-3,f*5),v(side*1.84,17,f*2),1.46,1.33,rust,soot);
     b.bar(v(side*5,6,5*f),v(-side*3,13,2*f),.38,.35,iron,soot);
   }
 }
 b.block(v(0,16.5),11.1,1.17,8.42,iron,soot);
 b.block(v(-3*k,19),6,4.84,8.02,rust,soot);
 const boom=t=>v(t*k,19+t*.34,0),tip=boom(22);
 for(const y of [0,2]){
   const p=place(boom(-12),0,y,0);
   b.bar(p,place(tip,0,y,0),.44,.39,rust,soot);
 }
 for(let i=-11;i<22;i+=2)b.bar(place(boom(i),0,i%4===1?0:2,0),place(boom(i+2),0,i%4===1?2:0,0),.183,.18,iron,soot);
 for(const z of [-2,2]){
   const apex=v(-k*3,29,z);
   b.bar(v(0,17,z),apex,.53,.56,iron,soot);
   b.rod(apex,place(tip,0,1.8,0),.081,coal,5,soot);
   b.rod(apex,boom(-11),.1,coal,5,soot);
 }
 b.block(v(-11*k,15.3),3.7,3.71,5.77,iron,soot);
 mount(b);
 const hook=new Shape();
 hook.rod(v(),v(0,-16),.062,coal,5,soot);
 hook.hoop(v(0,-17),v(0,0,1),1.06,.23,iron,12,5,soot,PI*.48,PI*2.07);
 const swing=mount(hook,tip);swing.userData.mobile=true;
 land.updaters.push(({age:t})=>{swing.rotation.z=.113*sin(1.08*t+x)});
}

// A shallow punt with a hooded poleman, drifting between the two
// occupied piers. The lamp swings independently of the rocking hull.
function punt(land,plan){
 const {b,parent,mount}=landmark(land,233,17.5,-1.02,0,-1.89);
 const points=(w,h)=>[[0,5.8],[1.25,3.67],[1.62,.5],[1.32,-4.6],
   [-1.32,-4.6],[-1.62,.5],[-1.25,3.67]].map(([x,z])=>v(w*x,h+.046*z*z,z));
 const deck=points(1,.48);
 b.band(points(.73,-1.53),deck,iron,soot);
 b.band(deck,points(1.012,.62),rust,soot);b.cap(deck,coal,soot);
 for(let z of [-3.6,-1.35,1.78,3.37])b.block(v(0,.61+.047*z*z,z),2.56,.18,.44,rust,soot);
 boatman(b,v(0,.54,-1.63));
 b.bar(v(0,.48,3.13),v(0,4.51,3.23),.11,.12,iron,soot);
 b.bar(v(0,4.28,3.16),v(0,4.32,4.83),.11,.13,rust,soot);
 mount(b);
 const lamp=new Shape();
 lamp.cyl(v(0,-1.21),.279,.631,0xffb138,8,flame);
 for(const y of [-.86,-1.57])lamp.cyl(v(0,y),.359,.132,rust,8,soot);
 lamp.rod(v(),v(0,-.87),.039,iron,4,soot);
 for(const side of [-1,1])lamp.bar(v(side*.279,-.83),v(side*.279,-1.61),.045,.073,iron,soot);
 const light=mount(lamp,v(0,4.29,4.59));
 const pole=new Shape();
 pole.rod(v(0,-5.89),v(0,2.97),.092,rust,7,soot);
 const oar=mount(pole,v(.48,2.99,-.69));
 parent.userData.mobile=true;
 const origin=parent.position.clone(),angle=parent.rotation.y;
 const direction=land.route.frame(233).r;
 land.lantern=v();
 land.updaters.push(({age:t})=>{
   const stroke=t*2.13+plan.seed%9;
   parent.position.copy(origin).addScaledVector(direction,-clamp(1.17*(t-11)-.15*sin(stroke),-4,5));
   parent.position.y+=.094*sin(2.8*t);
   parent.rotation.set(.022*cos(2.46*t),angle+.062*sin(t),.044*sin(3.1*t),'YXZ');
   oar.rotation.set(.46*sin(stroke),0,.457+.12*cos(stroke));
   light.rotation.set(.14*sin(2.7*t),0,.083*cos(3.1*t));
   light.localToWorld(land.lantern.set(0,-1.21,0));
 });
}

export function shore(land,plan){
 const kind=plan.districts[2],r=rng(plan.seed+731);
 if(plan.boat)punt(land,plan);
 if(kind==='clock')belfry(land,r);
 if(kind==='ferry')ferry(land);
 if(kind==='harbour'){
   crane(land,228,-41,1.14);crane(land,254,-65,1.52);
 }
 if(kind!=='clock')crane(land,245,49,.86);
 const {b,mount}=landmark(land,230,0);
 for(const k of [-1,1]){
   const at=z=>v(k*28,r(.3,2.61),z);
   let last;
   for(let z=-23;z<=27;z+=6){
     const a=at(z);
     b.rod(place(a,r(-.53,.53),-6,0),a,.298,iron,7,soot,.218,false);
     if(last&&r()<.71)cable(b,last,a,r(.6,1.72));
     last=a;
   }
 }
 mount(b);
}
