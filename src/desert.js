import {T,v,axisY,axisX,axisZ,sin,cos,TAU,PI,sqrt,abs,max,min,mix,clamp,smooth,lerp,place,turn,blend,tint,rng,hash,noise,fbm,cross,dir,floor,ceil} from './math.js';
import {Shape} from './shape.js';
import {boulder,grasses,shrub} from './foliage.js';
import {Soil,scatter} from './ground.js';
import {paint} from './stock.js';

const gold=0xffb938,rust=0xb95027,blue=0x187987;
const stone=[0x994233,0xb54a26,0xc66134,0xea7c3e],sage=[0x729037,0x3b8d6f,0x8b8537,0x487d49];
function mesa(i,hoodoo=false){
 const b=new Shape(),r=rng(61+344*i);
 const n=hoodoo?9:13,ang=r(.1,.56),xlean=r(-.18,.23),zlean=r(-.18,.18);
 // Changes in hardness make shelves, recesses and overhanging caprock.
 let shape=hoodoo?
  [[-.29,.95,0x894132],[.09,1.03,0xa33d28],[.21,.71,0xb84b22],[.32,.618,0xe57233],[.34,.636,0xf3974e],[.39,.518,0xc95426],[.71,.4,0xb94a29],[.716,.47,0x792f24],[.773,.53,0xde6230],[.78,.728,0x8d3227],[.844,.922,0xce582d],[.926,.892,0xe47435],[1,.646,0xfeaa54]]:
  [[-.27,1.16,0x964337],[.12,1.07,0x993e2c],[.18,.923,0xc94b29],[.269,.876,0xe77b38],[.283,.85,0xffb44c],[.32,.773,0xbb4523],[.383,.69,0x9e3e2d],[.463,.643,0xd65b2c],[.613,.638,0xb44731],[.658,.659,0xf08443],[.677,.642,0xe36733],[.733,.589,0xa73a2d],[.746,.602,0xff9147],[.842,.543,0xc84a25],[.863,.587,0x773129],[.958,.619,0xeb6732],[1,.565,0xffa84e]];
 const border=Array.from({length:n},(_,j)=>{let a=TAU*(j+r(-.134,.132))/n;return [cos(a),sin(a),r(.819,1.159),r(-.022,.016)]});
 let prev;
 for(let [height,w,color] of shape){
   let ring=border.map(([x,z,d,dy],j)=>{
     let t=w*(d+r(-.028,.028)),roll=height*ang*.32;
     let y=height+dy+.013*x*sin(i)+.028*z*cos(i);
     return v((x*cos(roll)+z*sin(roll))*t+xlean*height,y,(-x*sin(roll)+z*cos(roll))*t+zlean*height);
   });
   if(prev)for(let j=0;j<n;j++){
     let k=(j+1)%n;
     b.quad(prev[j],prev[k],ring[k],ring[j],tint(color,r(.876,1.075)),0,null,tint(color,r(.95,1.112)));
   }
   prev=ring;
 }
 b.cap(prev,0xf7a14b);
 return b;
}
export function cactus(i){
 const b=new Shape(),r=rng(74*i+81),H=r(3.19,6.744),c=[0x56aa77,0x24877b,0x429363,0x7f9f3a][i%4];
 let R=H*.071;
 b.cyl(v(0,H*.5-.1),R*1.016,H+.21,c,10,0,R*.931,false);
 b.orb(v(0,H),R*.935,R,R*.95,c,10,5,0,false);
 for(let j=0;j<8;j++){
   let t=TAU*j/8,pt=v(.96*R*cos(t),H*.5,.96*R*sin(t));
   b.cyl(pt,R*.047,H*.93,tint(c,.629),4);
 }
 for(let k of [-1,1]){
   let y=r(.273,.687)*H,h=r(.19,.36)*H;
   let a=v(k*r(.216,.302)*H,y),w=R*r(.568,.86);
   b.rod(v(0,y-.264),a,w,tint(c,.896),8,0,w,false);
   b.orb(a,w,w,w,c,8,5,0,false);
   b.rod(a,place(a,0,h,0),w,c,9,0,w*.946,false);
   b.orb(place(a,0,h,0),w*.923,w,w*.924,c,8,5,0,false);
   for(let j=0;j<4;j++)b.orb(place(a,r(-.109,.109),h+w,r(-.107,.128)),.116,.23,.105,0xfb3a27,5,3,-.39,false);
 }
 return b;
}
function sandgate(land,soil,s,rise=25){
 const seed=land.seed+floor(s),r=rng(seed),f=land.route.frame(s),b=new Shape();
 let n=29,prev;
 for(let i=0;i<=n;i++){
   let a=PI*i/n,ring=[];
   const span=23.8;
   const off=r(-.45,.45),y0=r(-.392,.351);
   let depth=4.19+3.4*abs(cos(a))+r(-.387,.747);
   for(let [t,z] of [[0,-.9],[.12,-1],[.68,-1.04],[.86,-.96],[1,-.89],[1,.865],[.77,1.1],[.56,1.037],[.21,1],[0,.86]]){
     const x=(span+13*t)*cos(a)+off,y=(rise+6.4*t)*sin(a)-2.27+y0+sin(a*6)*1.762;
     ring.push(f.xyz(x,y,z*depth));
   }
   if(prev){
     let c=[0x823125,0xc95525,0xe17435,0xed8643,0xffaf56,0xe57232,0xf08536,0xc14e27,0xa23c2a,0x643034];
     for(let j=0;j<ring.length;j++){
       let k=(j+1)%ring.length;
       b.quad(prev[j],prev[k],ring[k],ring[j],tint(c[j],r(.904,1.04)));
     }
   }
   prev=ring;
 }
 b.mesh(land.view.terrain,land.ground);
 for(let k of [-1,1]){
   let p=f.xyz(k*31.4),q=soil.spot(p.x,p.z);
   q.y-=6;
   land.put('mesa'+(k+2),()=>mesa(k+2),q,v(14.99,18.1,13.26),r(0,TAU));
 }
}
function observatory(){
 const b=new Shape(),sand=0xf79b48,cyan=0x218a92,night=0x45374d;
 for(let [y,r,h,R,c] of [[-.39,5.57,3.25,5.3,rust],[1.28,5.41,.48,5.11,sand],[3.94,4.95,5.01,4.6,0xffbd72],[6.39,4.87,.46,4.91,rust],[6.84,4.93,.435,4.72,gold],[7.87,4.54,1.691,4.41,night]]){
   b.cyl(v(0,y),r,h,c,18,.19,R,false);
 }
 for(let j=0;j<18;j++){
   let a=TAU*j/18;
   b.cyl(v(4.5*cos(a),7.83,4.5*sin(a)),.101,1.834,gold,6,.56);
   if(j%2===1){
     let pos=(k,y)=>v(cos(a)*k,y,sin(a)*k);
     b.rod(pos(4.53,4.236),pos(4.977,4.236),.719,night,10,.34);
     b.rod(pos(4.97,4.236),pos(5.005,4.236),.554,cyan,12,.55);
   }
 }
 let last;
 for(let i=0;i<=9;i++){
   let a=PI*.5*i/9,ring=[];
   for(let k=0;k<24;k++){
     let t=TAU*k/24,r=4.58*cos(a);
     ring.push(v(r*cos(t),8.73+sin(a)*4.284,r*sin(t)));
   }
   if(last){
     b.band(last,ring,cyan,.36);
     for(let j=0;j<24;j+=3)b.rod(last[j],ring[j],.084,gold,5,.73);
   }
   last=ring;
 }
 b.hoop(v(0,8.77),axisY,4.58,.248,gold,26,6,.67);
 b.cyl(v(0,13.27),.697,1.32,rust,10,.58,.514);
 b.orb(v(0,14.093),.719,.719,.719,gold,12,7,.81);
 b.cyl(v(0,14.81),.161,1.702,gold,7,.56,.086);
 return b;
}
function orrery(){
 let b=new Shape();
 b.hoop(v(),axisZ,4.55,.116,gold,40,7,.59);
 b.hoop(v(),v(.696,1,.23),5.8,.109,gold,40,6,.61);
 b.hoop(v(),v(.31,-.58,1),3.09,.09,0x31dcd2,38,6,-.54);
 b.orb(v(),1.59,1.59,1.59,0xffcc4e,19,11,-.91);
 b.orb(v(4.55,0),.58,.58,.58,0x28a198,9,7,.61);
 b.orb(v(-4.55,0),.477,.477,.477,0xf9732f,9,7,.47);
 return b;
}
export function* desert(land){
 const {seed,route,rand:r}=land;
 const soil=new Soil(land,(x,z,d,s,k)=>{
   const wobble=sin((z+x*.37)*.13+cos(x*.087)*2.126);
   return -8.91+(fbm(x*.026,z*.026,k)-.5)*18.4+wobble*(.93+1.36*noise(x*.03,z*.03,81))+smooth(30,173,d)*7.19-9.85*smooth(48,15,abs(s-180))*smooth(28,9,d);
 },(x,y,z,k)=>{
   let n=fbm(x*.054,z*.054,k+71);
   return blend(0xd56735,0xffbe58,clamp(.21+n*.82+y*.021));
 });
 yield* soil.build(3.144,321);
 const avoid=[];
 for(let s of [45,245,398]){
   const f=route.frame(s),p=f.xyz(s===245?1:-1,0);
   let offset=s===245?39:-32;
   let spot=f.xyz(offset),a=soil.spot(spot.x,spot.z),size=s===45?1.11:r(.866,1.367);
   let high=a.y+15.04;
   let q=v(a.x,high-.36,a.z);
   land.put('mesa2',()=>mesa(2),place(a,0,-2,0),v(15.06,17.23,15.1),.25);
   land.put('observatory',observatory,q,size);
   const orb=land.actor('solar',orrery,place(q,0,20.913*size,0),size);
   land.updaters.push(({t})=>{orb.rotation.y=t*.563+s;orb.rotation.z=t*.213+.364;orb.rotation.x=.37});
   avoid.push({p:a,r:18});yield;
 }
 for(let s of [143,346]){sandgate(land,soil,s,s===143?27.3:24.6);yield}
 for(let j=0;j<154;j++){
   let s=r(-65,676),f=route.frame(s),spot=f.xyz(r.sign()*r(28,264)),clear=land.range(spot.x,spot.z);
   if(clear<29)continue;
   let a=soil.spot(spot.x,spot.z);
   let w=min((clear-12)/1.45,r(13,52)),h=r(.68,1.78)*w;
   if(avoid.some(q=>(q.p.x-a.x)**2+(q.p.z-a.z)**2<(w*.8+q.r)**2))continue;
   if(clear<60)h*=.81;
   let k=r.int(0,6);
   let size=v(w,h,r(.6,1.123)*w);
   land.put('mesa'+k,()=>mesa(k),place(a,0,-4.2,0),size,r(0,TAU));
   if(r()<.46){
     let point=place(a,w*.401,-3.15,w*.156);
     let i=r.int(0,6);
     land.put('mesa'+i,()=>mesa(i),point,v(w*.64,h*1.33,w*.718),r(0,TAU));
   }
   if(j%7===0)yield;
 }
 for(let j=0;j<96;j++){
   let s=r(-60,536),f=route.frame(s),spot=f.xyz(r.sign()*r(21,130));
   if(land.range(spot.x,spot.z)<21)continue;
   let p=soil.spot(spot.x,spot.z),scale=r(3.2,7.96),height=scale*r(2.15,4.62),k=r.int(0,4);
   if(avoid.some(q=>q.p.distanceTo(p)<q.r+7))continue;
   land.put('spire'+k,()=>mesa(k,true),place(p,0,-2,0),v(scale,height,scale*r(.634,1.1)),r(0,TAU));
   if(j%17===0)yield;
 }
 scatter(land,soil,-24,520,2.341,8.31,78,(p,s,side,d)=>{
   if(side>0&&d<14)return;
   let k=r.int(0,3),sz=r(.62,1.55);
   land.put('cactus'+k,()=>cactus(k),place(p,0,-.42,0),sz,r(0,TAU),r(-.17,.17));
   let j=r.int(0,3);
   land.put('sage'+j,()=>shrub(j,sage),place(p,r(-1.31,.81),-.07,r(-1.61,1.29)),sz*r(.588,1.041),r(0,TAU));
 });
 yield;
 scatter(land,soil,-44,532,1.16,2.88,71,(p,s,side,d)=>{
   let k=r.int(0,3),sz=r(.51,1.9);
   if(d<7.32)sz*=.516;
   land.put('sandstone'+k,()=>boulder(k,stone[k]),place(p,0,-.266,0),v(sz*1.59,sz*1.02,sz),r(0,TAU));
   let j=r.int(0,3);
   land.put('grass'+j,()=>grasses(j,[0xc68d21,0x996319,0xd08029,0xffb532],[0xffc33c,0xff6931]),p,sz*1.21,r(0,TAU));
 });
 yield;
}
