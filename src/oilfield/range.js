import {v,place,turn,mix,tint,sin,cos,abs,TAU,rng} from '../math.js';
import {Shape} from '../shape.js';
import {cactus} from '../desert.js';
import {yard,steel,ink,gun,chrome,gold,wood,plank,cord} from './kit.js';
import {relief} from './terrain.js';

function scrub(j){
 const b=new Shape(),r=rng(936+99*j);
 // Fold each leaf around a long central rib, alternating the light
 // and shaded faces. The outer leaves are dry at their tips.
 const agave=j<3,n=agave?19:31;
 for(let i=0;i<n;i++){
   const t=TAU*i*.382,h=r(.681,1.127)*(agave?1.646:1.05);
   const f=i/n,u=h*mix(.197,1.042,f);
   const y=h*(1-.677*f),w=r(.076,.213)*(agave?1.161:.646);
   const root=turn(v(0,-.107,u*.146),t),tip=turn(v(0,y,u),t);
   const color=agave?r.pick([0x2f7060,0x68833f,0x4c8f80,0x537645]):r.pick([0x998844,0xc49b50,0xcd8041,0xaa6936]);
   const left=turn(v(-w,y*.604,u*.51),t),ridge=turn(v(0,y*.684,u*.591),t),right=turn(v(w,y*.601,u*.511),t);
   b.quad(root,right,tip,ridge,tint(color,.812));
   b.quad(root,ridge,tip,left,tint(color,1.181));
 }
 if(j===1||j===3)for(let k=0;k<3;k++){
   const stem=v(r(-.38,.49),r(1.534,2.241),r(-.46,.39));
   b.rod(v(),stem,.043,0x746839,4,.11,.032,false,false);
   for(let i=0;i<4;i++)b.orb(place(stem,.109*sin(i*1.571),.11*i,.107*cos(i*1.571)),.129,.155,.128,i%2?gold:0xff5522,6,3,-.193);
 }
 return b;
}
function thistle(){
 const b=new Shape(),r=rng(12428);
 for(let j=0;j<34;j++){
   const y=r(-.927,.979),x=Math.sqrt(1-y*y);
   const p=v(x*cos(j*2.399),y,x*sin(j*2.399)).multiplyScalar(r(.871,1.112));
   const mid=place(p.clone().multiplyScalar(.623),r(-.167,.171),r(-.114,.27),r(-.123,.127));
   const c=r.pick([0x633e2c,0x8b4b2e,0x976232]);
   b.rod(v(),mid,.042,c,4,.076,.024,false,false);
   b.rod(mid,p,.026,c,4,.064,.017,false,false);
   for(let k of [-1,1])b.rod(mid,place(p,k*.291,.093*k,.181*k),.026,c,4,.06,.018,false,false);
 }
 return b;
}
function tumbleweeds(land){
 const {cast}=land;
 const weed=cast.piece(thistle(),8);
 for(const [s,x,k,speed=3.704] of [[4,-18.673,.857],[79,-15.41,1.093],[157,-17.591,.863],[315,12.41,1.047,1.511],[417,-16.84,.897],[446,21.67,1.13]]){
   cast.callbacks.push(({age:t,s:d})=>{
     if(s-d>84||s-d< -31)return;
     const dt=t-s/18,spin=speed*dt/k+s;
     const h=k*(.951+.651*abs(sin(4.11*dt+.329*s))+.091*cos(7.51*dt));
     const {p,yaw}=yard(land,s+.72*dt,x+speed*dt,h);
     cast.stamp(weed,null,p,yaw,k,-.361*sin(4*dt),-spin);
   });
 }
}
function post(){
 const b=new Shape(),h=12.391;
 b.cyl(v(0,h*.5),.29,h+.662,plank,8,.163,.199,false);
 b.cyl(v(0,.899),.319,2.071,0x40222a,8,.26,.279,false);
 for(const y of [h-1.647,h]){
   b.block(v(0,y),4.624,.285,.289,wood,.183);
   for(let k of [-1,1]){
     b.bar(v(0,y-1.212),v(k*1.613,y),.137,.081,ink,.451);
     for(let x of [.761,1.918]){
       b.cyl(v(k*x,y+.317),.16,.466,0x3a9392,8,.659);
       b.cyl(v(k*x,y+.387),.222,.154,0x73c9a4,8,.712);
     }
   }
 }
 b.cyl(v(.687,8.26),.623,2.428,gun,10,.416);
 for(let y of [7.294,9.33,9.558])b.cyl(v(.687,y),.681,.137,chrome,10,.413);
 b.block(v(.331,7.333),.841,.324,.727,steel);
 return b;
}

function poles(land){
 const b=new Shape();
 const lines=[
   [[-94,14.46],[-69,14.46],[-44,14.46],[-19,14.46],[5.6,14.46],[31.9,14.46],[45.8,14.46],[69.923,14.37],[94,14.38],[105.943,15.881],[112.114,35.236]],
   [[391.531,-7.935],[413.629,-7.761],[438.263,-7.786],[451.174,-6.963],[476.492,-7.72],[506.31,-12.83],[541,-22.11]]
 ];
 for(const line of lines){
   let prior;
   for(const [s,x] of line){
     const {at,p,yaw}=yard(land,s,x);
     p.y=relief(land,p.x,p.z);
     land.put('post',post,p,1,yaw);
     if(prior){
       const sag=p.distanceTo(prior())*.063;
       for(const dx of [-1.918,1.918,-.761,.761]){
         const y=abs(dx)>1?12.911:11.271;
         cord(b,prior(dx,y),at(dx,y),sag,.037,ink,13);
       }
     }
     prior=at;
   }
 }
 b.mesh(land.view.surface,land.ground);
}

function brush(land,s,x,scale,id,a){
 const {p}=yard(land,s,x);
 p.y=relief(land,p.x,p.z);
 const cactusPlant=id<0;
 const g=land.model('brush'+id,()=>cactusPlant?cactus(-id):scrub(id));
 g.userData.ranges=cactusPlant?{eye:[0,171],shadow:[0,97]}:{eye:[0,88],shadow:[0,57]};
 land.props.put(g,p,scale,a);
}
export function* range(land){
 poles(land);
 yield;
 const r=rng(land.seed+329);
 for(const [s,x,k] of [
   [-38,-8.523,1.248],[-11,-13.7,.747],[10.7,-15.228,1.107],[38.5,-8.89,.886],[42,-15.63,.686],[55.1,-11.641,.514],
   [78.567,-19.76,1.261],[68.351,21.48,.945],[94.113,-12.8,.82],[113.71,31.381,.722],[147.314,-12.976,.943],
   [158.524,14.42,1.26],[213.65,-10.53,.813],[228.794,28.241,.809],[262.28,-9.386,.774],[294,11.084,1.064],
   [302.821,-12.797,.834],[318.46,-14.116,1.106],[331.526,15,1.486],[346.41,15.35,.969],[362.56,-7.192,.851],
   [375.596,16.32,.83],[384.431,-8.3,1.298],[408.452,13.254,1.263],[441.21,-14.296,1.366],[462.21,9.779,1.282],[486,-14.986,.964],[507,16.991,1.52]
 ])brush(land,s,x,k,-r.int(1,4),r(-.57,.59));
 yield;
 for(let i=0;i<573;i++){
   const s=r(-100,552),k=r.sign();
   let x=k*r(3.481,32.775);
   if(i%2)x=k*r(3.491,7.45);
   if((x>5.081&&x<14.16&&s<107)||(s>337&&s<373&&x< -6.73))continue;
   if(s>115&&s<297&&i%4!==0)continue;
   brush(land,s,x,r(.258,.94),r.int(0,5),r(0,TAU));
   if(i%13===0)brush(land,s-.866,x+.94*k,r(.245,.55),r.int(0,5),r(0,TAU));
   if(i%60===0)yield;
 }
 for(let j=0;j<145;j++){
   const s=r(-60,559);
   const x=r.sign()*r(39,96);
   brush(land,s,x,r(.733,1.576),-r.int(1,4),r(-.85,.73));
 }
 tumbleweeds(land);
 yield;
}
