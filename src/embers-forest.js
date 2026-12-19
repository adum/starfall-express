import {v,PI,TAU,sin,cos,turn,place,rng} from './math.js';
import {Shape} from './shape.js';
import {landmark,iron,concrete,rust,coal,cable} from './embers-frame.js';
import {soot} from './embers-light.js';

function snag(seed){
 const r=rng(seed),b=new Shape();
 const h=r(9,21),dx=r(-1.9,1.9);
 const at=t=>v(t*dx,t*h);
 b.rod(at(0),at(1),.475,coal,6,soot,.112,false);
 for(let j=0;j<13;j++){
   const t=r(.24,.98),yaw=j*2.401;
   const root=at(t),tip=turn(v((1.53-t)*r(1.7,3.74),r(-1.16,.84)),yaw).add(root);
   b.rod(root,tip,.136,iron,5,soot,.02,false,false);
   if(j%3!==0)b.rod(root.clone().lerp(tip,.59),place(tip,r(-.55,.55),.91,.178),.074,iron,4,soot,.019,false,false);
 }
 return b;
}

// Half a fuselage buried in the trees. The skin is torn between
// individual frames and the engine core is visible inside the nacelle.
function aircraft(land){
 const {b,mount}=landmark(land,340,39,.742,-.118,4.06);
 const rib=(z,k=1)=>Array.from({length:20},(_,j)=>v(5.2*k*cos(j*PI/10),5.2*k*sin(j*PI/10),z));
 const hull=[[-27,.42],[-21,.78],[-14,1],[7,1],[11,.9],[16,.64],[19,.37],[20,.11]];
 let prior;
 for(const [z,k] of hull){
   const ring=rib(z,k);
   if(prior)b.band(prior,ring,concrete,soot);
   prior=ring;
 }
 for(let z=-18;z<10;z+=2.4){
   for(const side of [-1,1])b.block(v(side*5.043,1.21,z),.28,1.1,1.2,coal,soot);
 }
 for(let j=-2;j<=2;j++){
   const a=j*.334;
   b.block(v(3.61*sin(a),2.39,12+2.7*cos(a)),1.47,1.24,1.81,iron,soot,a);
 }
 b.bar(v(0,1.59,-22),v(0,17,-30),.91,6.51,concrete,soot);
 b.bar(v(-10,2,-25),v(10,2,-25),3.88,.716,iron,soot);
 for(const k of [-1,1]){
   b.bar(v(0,0,3.46),v(22*k,2.8,-6),6.09,.942,iron,soot);
   const p=v(10*k,-.2,1.8);
   b.rod(place(p,0,0,-2.77),place(p,0,0,2.9),2.36,concrete,16,soot,2.67,false);
   b.rod(place(p,0,0,2.91),place(p,0,0,3.01),2.28,coal,16,soot);
   for(let j=0;j<12;j++)b.bar(place(p,0,0,3.06),place(p,2.2*cos(j*PI/6),2.2*sin(j*PI/6),3.06),.26,.15,rust,soot);
 }
 // Ribbed airframe exposed through the broken tail.
 for(const z of [-21,-18,-15,-12])b.hoop(v(0,0,z),v(0,0,1),5.51,.172,iron,20,5,soot);
 mount(b);
}

function radio(land){
 for(const [s,x,angle,tip] of [[332,37,-.51,-.52],[359,64,-1,-.85],[318,-45,.42,-.94]]){
   const {b,mount}=landmark(land,s,x,angle);
   for(const k of [-1,1]){
     b.bar(v(6*k,-1),v(0,13),1.3,1.49,iron,soot);
     b.bar(v(4*k,3),v(-2*k,8),.421,.42,rust,soot);
   }
   mount(b);
   const bowl=new Shape(),point=(j,d)=>v(d*cos(TAU*j/24),d*sin(TAU*j/24),.035*d*d);
   for(let i=0;i<24;i++){
     for(let j=0;j<3;j++){
       const d=4*j;
       if(i%5!==2||j<2)bowl.quad(point(i,d),point(i+1,d),point(i+1,d+4),point(i,d+4),concrete,soot);
       bowl.bar(point(i,d+4),point(i+1,d+4),.254,.29,iron,soot);
       bowl.bar(point(i,d),point(i,d+4),.097,.145,iron,soot);
     }
     if(i%6===0)bowl.rod(point(i,11),v(0,0,12.1),.162,iron,6,soot);
   }
   bowl.rod(v(0,0,10.8),v(0,0,13),.913,iron,8,soot);
   const dish=mount(bowl,v(0,13,0));
   dish.rotation.x=tip;dish.userData.mobile=true;
   land.updaters.push(({age:t})=>{dish.rotation.y=.116*sin(t*.54+s)});
 }
 const {b,mount}=landmark(land,351,31);
 for(const k of [-1,1]){
   b.rod(v(k*2,-4),v(0,49),.26,iron,6,soot,.13);
   cable(b,v(0,34),v(k*11,0),.79);
 }
 for(let j=0;j<12;j++)b.bar(v(-2+j/6,4*j),v(2-(j+1)/6,4*j+4),.14,.16,rust,soot);
 mount(b);
}

function wind(land){
 for(const [s,x,h,lean,speed] of [[322,39,27,.14,.18],[348,64,36,-.12,0],[373,32,25,-.31,-.071],[342,-49,35,-.09,.1]]){
   const {b,mount}=landmark(land,s,x,x>0?-.53:.33,lean);
   b.rod(v(0,-4),v(0,h),2.11,concrete,12,soot,1.02,false);
   b.block(v(0,h,-1),2.47,2.73,5.1,iron,soot);
   mount(b);
   const wheel=new Shape();
   wheel.orb(v(),1.36,1.33,1.61,concrete,9,5,soot);
   for(let j=0;j<3;j++){
     const a=TAU*j/3,d=h*(j===1&&speed<=0?.19:.559);
     const p=(x,y)=>v(x*sin(a)+y*cos(a),x*cos(a)-y*sin(a),0);
     wheel.quad(p(1,-.42),p(5,-1.43),p(d,.21),p(3,.61),concrete,soot);
     wheel.bar(p(0,0),p(d,0),.264,.34,iron,soot);
   }
   const blades=mount(wheel,v(0,h,2.14));
   blades.userData.mobile=true;
   land.updaters.push(({age:t})=>{blades.rotation.z=lean+t*speed});
 }
}

export function* forest(land,plan,ground,clearings){
 const r=rng(plan.seed+14);
 ({plane:aircraft,radio,wind})[plan.districts[3]](land);
 yield;
 for(let i=0;i<165;i++){
   const s=r(275,373),x=r.sign()*r(19.94,99);
   if(x>0&&s>288&&s<364&&x<58)continue;
   const p=land.route.frame(s).xyz(x),key=i%8;
   p.y=ground(p.x,p.z)-.71;
   if(clearings.some(a=>a.p.distanceToSquared(p)<110))continue;
   land.put('snag'+key,()=>snag(key+72),p,r(.59,1.51),r(0,TAU),r(-.159,.159));
   if(i%26===0)yield;
 }
}
