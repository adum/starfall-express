import {T,v,place,turn,dir,lerp,axisX,axisZ,axisY,sin,cos,PI,TAU,mix,min,max,windowed,smooth,mod,hash,rng} from './math.js';
import {Shape} from './shape.js';
import {brass,gold,copper,green,patina,glass,red,wine,coal,iron,cream,rust,oak,water,W,sides,polar,group,moving,bevel,disc,tube,gaslight} from './wick-iron.js';
import {board} from './foundry-seals.js';
import {rat} from './navigators.js';
const blue=0x194568,ivory=0xffedc2,coalBlack=0x111b28;
function hull(){
 const b=new Shape();
 const outline=[[0,-6.221],[1.292,-5.45],[1.852,-4.663],[2.183,-3.06],[2.289,-.446],[2.239,2.917],[2.054,4.184],[1.619,4.864],[.886,5.16],[0,5.231]];
 const ring=(y,k)=>[...outline,...outline.slice(1,-1).reverse().map(([x,z])=>[-x,z])].map(([x,z])=>v(k*x,y,k*z));
 let last=ring(-1.12,.61);
 for(let [y,k,c] of [[.271,.906,red],[.437,.925,cream],[1.027,.996,blue],[1.252,1.035,brass],[1.61,1.046,red],[1.76,1.061,ivory]]){
   const row=ring(y,k);
   b.band(last,row,c,.489);last=row;
 }
 b.cap(last,oak,.313);
 for(let s of sides){
   for(let i=0;i<6;i++){
     let z=-3.849+i*1.384,x=s*(i===0?1.951:i===5?2.186:2.287);
     let p=v(x,1.772,z);
     if(i===1||i===4)b.hoop(place(p,.061*s,-.419,0),axisX,.362,.116,coalBlack,16,7,.33);
   }
   for(let j=1;j<9;j++){
     const [x,z]=outline[j],p=v(x*s,1.774,z);
     b.cyl(place(p,0,.419,0),.041,.869,green,6,.659);
     b.orb(place(p,0,.867,0),.072,.081,.072,gold,8,5,.67);
     const [x2,z2]=outline[j+1];
     b.rod(place(p,0,.866,0),v(x2*s,2.64,z2),.051,brass,6,.622);
   }
   const P=v(1.44*s,1.911,4.718);
   b.hoop(P,axisZ,.437,.103,ivory,16,6,.351);
   for(let i=0;i<4;i++)b.hoop(P,axisZ,.437,.109,red,5,6,.342,i*PI/2+.11,i*PI/2+.732);
   for(let j=0;j<8;j++){
     b.orb(v(2.214*s,.851,3.18-j*.827),.088,.094,.091,gold,8,5,.652);
   }
 }
 // Steam launch cabin with enamel louvres, axle boxes and twin funnels.
 b.block(v(0,2.429,-1.917),3.631,1.52,5.077,0x94492a,.408);
 b.block(v(0,3.678,-1.931),3.642,1.193,5.078,0xffbb4f,-.869);
 for(let s of sides){
   for(let j=0;j<=5;j++)b.block(v(1.841*s,3.608,-4.429+j*1.005),.139,1.399,.122,green,.506);
   b.block(v(1.851*s,3.064,-1.949),.22,.269,5.451,brass,.529);
   b.block(v(.722*s,3.608,.654),.22,1.329,.189,blue,.539);
   const p=v(1.004*s,4.394,-2.451);
   b.rod(p,place(p,0,3.566,.779),.443,red,15,.492,.587);
   for(let [y,h,r,c] of [[.219,.293,.669,green],[1.033,.302,.536,brass],[2.361,.402,.586,ivory],[3.147,.706,.639,coalBlack],[3.54,.155,.709,brass]]){
     b.rod(place(p,0,y-h*.5,(y-h*.5)*.219),place(p,0,y+h*.5,(y+h*.5)*.219),r,c,14,.572);
   }
 }
 b.block(v(0,4.328,-1.94),4.246,.317,5.871,green,.463);
 b.block(v(0,4.498,-1.94),4.302,.114,5.892,gold,.656);
 b.add(gaslight(),v(0,5.392,-4.053),.687);
 b.cyl(v(0,6.384,-3.771),.048,3.671,brass,7,.713);
 b.orb(v(0,8.294,-3.771),.123,.144,.123,glass,7,5,-.65);
 b.add(gaslight(),v(-1.867,3.532,3.541),.633);
 b.cyl(v(-.69,2.496,4.441),.116,1.51,green,9,.51);
 b.cyl(v(-.69,1.999,4.441),.233,.513,brass,10,.641,.115);
 b.rod(v(-.765,3.113,4.17),v(-.624,3.113,4.763),.174,copper,9,.718);
 for(let s of sides){
   b.rod(v(1.61*s,.791,.046),v(3.081*s,.791,.046),.192,iron,10,.531);
   b.hoop(v(2.412*s,.792,.046),axisX,1.829,.114,brass,16,6,.725,.529,PI-.529);
 }
 return b;
}
function paddle(){
 const b=new Shape();
 for(let i=0;i<12;i++){
   let t=TAU*i/12,y=sin(t),z=cos(t);
   let r=v(0,y,z),a=v(0,z,-y),p=r.clone().multiplyScalar(1.514);
   b.box(p,v(.479),r.clone().multiplyScalar(.19),a.clone().multiplyScalar(.076),i%2?0xb93120:red,.417);
   for(let s of sides)b.rod(v(s*.354,0,0),place(p,s*.354,0,0),.066,red,6,.521);
 }
 for(let s of sides){
   b.hoop(v(.426*s),axisX,1.357,.101,red,24,6,.529);
   b.hoop(v(.446*s),axisX,1.481,.062,gold,24,5,.691);
   b.rod(v(0),v(s*.52),.421,blue,14,.424);
   b.rod(v(.499*s),v(s*.58),.246,brass,10,.775);
 }
 return b;
}
function rudder(){
 const b=new Shape();
 b.hoop(v(),axisZ,.693,.091,oak,21,6,.525);
 for(let i=0;i<8;i++){
   const a=TAU*i/8;
   b.rod(v(),polar(.867,a),.048,copper,7,.549);
   b.orb(polar(.867,a),.091,.091,.091,brass,8,5,.657);
 }
 disc(b,.229,0,.351,brass,.678,12);
 return b;
}
export function* postBoat(land){
 const ship=group(land.ground);
 const hullMesh=moving(land,'the cheddar',hull,ship);
 board(land,5,v(0,1.193,5.461),2.946,.536,0,ship);
 const wheel=moving(land,'rudder',rudder,ship);
 wheel.position.set(-.662,3.113,4.631);wheel.rotation.y=.277;
 const paddles=sides.map(s=>{
   const o=moving(land,'scoops',paddle,ship);
   o.position.set(s*2.691,.782,.046);return o;
 });
 yield;
 const leader=rat(land,ship,0,v(-.496,1.812,3.126),1.467,.326,.46,1);
 const mate=rat(land,ship,1,v(1.333,1.829,1.681),1.027,.724,1.121,1);
 const hand=rat(land,ship,2,v(.381,4.585,-.274),.937,.229,2.376,-1);
 const fan=new Shape();fan.tri(v(),v(0,-1.111),v(.287,-.409,1.936),red,.334);
 const flag=moving(land,'mail pennant',()=>fan,ship);
 flag.position.set(0,8.168,-3.771);
 const spots=[{node:leader.face,radius:1.228},{node:mate.face,radius:.936},{node:hand.face,radius:.963}];
 yield;
 land.updaters.push(({age:t,wave})=>{
   ship.visible=t> -5.&&t<7.52;
   if(!ship.visible)return;
   let s=t*12.238+20.47;
   ship.position.set(-4.868-.45*cos(t*1.226)-2.181*(1.-smooth(-.35,2.22,t)),water+.095*sin(4.024*t),-s);
   ship.rotation.set(.018*sin(t*3.747),.029*cos(2.269*t),.031*sin(t*2.761),'YXZ');
   for(let q of paddles)q.rotation.x=3.177*t;
   wheel.rotation.z=.371*sin(2.784*t);
   flag.rotation.y=.361*sin(9*t);
   const greet=windowed(.021,.189,1.144,1.984,wave);
   leader.act(t,max(greet,windowed(1.255,1.717,3.688,4.442,t)),.19);
   mate.act(t,greet,.21);hand.act(t,greet,.416);
   if(t>-.816&&t<4.658)land.view.keeperTarget=spots;
   land.view.u.barge.value.x=ship.position.x;land.view.u.barge.value.y=ship.position.z;
 });
 land.fx(({age:t},lights,steam,cam)=>{
   if(!ship.visible||ship.position.z>cam.z+6.)return;
   const at=(x,y,z)=>v(x,y,z).applyQuaternion(ship.quaternion).add(ship.position);
   for(let s of sides){
     for(let j=0;j<13;j++){
       const a=mod(1.227*t+j/13,1.),w=.791+a*1.385;
       let p=at(s*1.003+.22*sin(t*7.3-a*11.11),8.063+3.223*a,-1.617+a*4.361);
       steam.add(p,w,w,0xcdd0c2,(1.-a)*.51,j*.723);
     }
     lights.add(at(s*1.937,3.699,-1.781),3.339,2.891,0xffb639,.291,.051);
   }
   lights.add(at(-1.867,3.668,3.541),3.367,3.367,0xffb63d,.724,.286);
   lights.add(at(0,5.448,-4.053),2.437,2.499,0xffc659,.593,.348);
 });
}
