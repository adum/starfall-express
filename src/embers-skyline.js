import {T,v,axisZ,PI,TAU,cos,sin,place,rng,tint} from './math.js';
import {Shape} from './shape.js';
import {soot} from './embers-light.js';
import {landmark,cable,rust,iron,concrete,coal} from './embers-frame.js';

function car(){
 const b=new Shape();
 b.block(v(0,-2.44),2.93,.86,2.76,rust,soot);
 b.block(v(0,-1.02),3.18,.18,2.95,iron,soot);
 for(const k of [-1,1]){
   for(const j of [-1,1]){
     b.bar(v(k*1.31,-2.11,j*1.28),v(k*1.31,-1,j*1.28),.104,.122,iron,soot);
     b.bar(v(0,0,j*1.28),v(k*1.2,-1,j*1.28),.113,.138,iron,soot);
   }
   b.bar(v(-1.5,-1.82,k*1.3),v(1.5,-1.82,k*1.3),.13,.06,iron,soot);
 }
 return b;
}

// The stays have pulled loose from one sector of the wheel. The rim
// rocks in the wind. Each surviving car hangs from its own pivot.
function fair(land,s,side,r){
 const {b,mount}=landmark(land,s,side*37,-side*.39);
 for(const k of [-1,1]){
   for(const j of [-1,1]){
     const base=v(k*10,0,j*5),hub=v(0,22,j*3.31);
     b.bar(base,hub,1.02,1.12,rust,soot);
     b.block(base,3.66,2.8,3.16,concrete,soot);
   }
   b.bar(v(k*10,0,5),v(k*10,0,-5),.88,.96,iron,soot);
   b.bar(v(-9,3,k*5),v(9,3,k*5),.46,.46,iron,soot);
 }
 b.rod(v(0,22,-4),v(0,22,4),1.87,iron,14,soot);
 mount(b);
 const rim=new Shape(),spots=[];
 const step=TAU/18;
 const point=(a,d,z)=>v(d*cos(a),d*sin(a),z);
 for(let i=0;i<18;i++){
   const a=i*step;
   for(const k of [-1,1]){
     const z=1.67*k;
     for(const d of [16.74,18.4]){
       if(d>18&&i===6)continue;
       rim.bar(point(a,d,z),point(a+step,d,z),.38,.4,iron,soot);
     }
     if(i===6)continue;
     rim.bar(point(a,16.74,z),point(a,18.4,z),.29,.34,iron,soot);
     rim.bar(point(a,16.74,z),point(a+step,18.4,z),.177,.189,rust,soot);
     rim.rod(point(a,1.2,z),point(a,16.77,z),.124,iron,5,soot);
     rim.rod(point(a,1.2,z),point(a+step,16.74,z),.071,rust,4,soot);
   }
   if(i===6)continue;
   rim.rod(point(a,18.32,-1.8),point(a,18.32,1.8),.132,iron,6,soot);
   if(i!==5&&i!==7&&r()>.178)spots.push([a,r(-.12,.12)]);
 }
 const wheel=mount(rim,v(0,22));
 wheel.userData.mobile=true;
 const basket=land.model('gondola',car);
 const cars=spots.map(([a,lean])=>{
   const cab=new T.Mesh(basket,land.view.surface);
   wheel.add(cab);cab.position.copy(point(a,18.32,0));
   return {cab,lean,a};
 });
 land.updaters.push(({age:t})=>{
   wheel.rotation.z=.081*sin(t*.47)-.052;
   for(const {cab,lean,a} of cars)cab.rotation.z=-wheel.rotation.z+lean+.089*sin(1.82*t+a);
 });
}

// The ruined nave has a pierced rose window and a broken central aisle.
function abbey(land,s,side,r){
 const {b,mount}=landmark(land,s,side*36,-side*.44);
 function pointed(x,y,z,w,h,thick){
   for(const k of [-1,1]){
     let p=v(x+w*k,y,z);
     for(let i=1;i<=9;i++){
       const a=i/9,q=v(x+k*w*(1-a*a),y+h*a,z);
       b.bar(p,q,thick,thick,concrete,soot);p=q;
     }
   }
 }
 for(const x of [-10,10]){
   const h=x<0?33:24;
   for(const z of [-4,3]){
     for(const k of [-1,1]){
       const t=h+r(-1,1);
       b.block(v(x+k*2.48,t/2,z),1.86,t,1.93,concrete,soot);
       b.cyl(v(x+k*2.48,t+2.1,z),.977,4.62,iron,5,soot,.04,false);
     }
     for(const y of [4,10,17,h-6,h-1])b.block(v(x,y,z),6.78,.989,1.97,concrete,soot);
     pointed(x,h-4,z,2.28,3,.87);
   }
   for(const k of [-1,1])b.block(v(x+k*2.47,h/2,-.5),1.62,h,7,concrete,soot);
   if(x<0){
     b.block(v(x,h,-.5),7.4,1.08,8,concrete,soot);
     b.cyl(v(x,h+7,-.5),4.34,14,iron,8,soot,.08,false);
     b.cyl(v(x,h+14.6,-.5),.105,3.4,rust,5,soot);
   }
 }
 for(const x of [-5,5]){
   b.block(v(x,10,3),1.3,20,1.12,concrete,soot);
   b.bar(v(x,19,3),v(0,24.27,3),1.3,1.45,concrete,soot);
 }
 pointed(0,5,3,5,6.63,1.44);
 b.block(v(0,12.8,3),12,1.46,1.21,concrete,soot);
 const centre=v(0,17.74,3);
 for(const d of [1.137,3.98])b.hoop(centre,axisZ,d,d<2?.227:.521,concrete,18,5,soot);
 for(let j=0;j<12;j++){
   const a=TAU*j/12;
   if(j===7||j===8)continue;
   b.bar(place(centre,cos(a),sin(a),0),place(centre,cos(a)*4,sin(a)*4,0),.243,.24,concrete,soot);
 }
 for(const x of [-10,10])for(let j=0;j<4;j++){
   const z=-5-5*j;
   b.block(v(x,5,z),1.26,10,1.31,concrete,soot);
   b.bar(v(x,8,z),v(x,10,z-4),.63,1.05,concrete,soot);
   if(j!==1)b.bar(v(x,10,z),v(x*.3,14,z),.51,.53,iron,soot);
 }
 mount(b);
}

function works(land,s,side,r){
 for(const [ahead,x,size] of [[4,49,.806],[36,73,.91]]){
   const {b,mount}=landmark(land,s+ahead,side*x,0,r(-.066,.066),-4.5);
   const ring=(n,h,d)=>v(d*sin(TAU*n/32),h,d*cos(TAU*n/32)).multiplyScalar(size);
   const profile=[[3,17.2],[11,14],[19,11.82],[27,10.61],[35,10.06],[43,10.77],[49,11.66]];
   for(let i=0;i<32;i++){
     const broken=i>2&&i<8;
     const c=tint(concrete,r(.79,1.02));
     b.bar(ring(i,0,18),ring(i+1,3,17.2),.64,.68,iron,soot);
     for(let j=1;j<profile.length;j++){
       if(broken&&j>=4+(i%3))continue;
       const [y,d]=profile[j-1],[h,w]=profile[j];
       b.quad(ring(i,y,d),ring(i+1,y,d),ring(i+1,h,w),ring(i,h,w),c,soot);
       if(j===6||j===2)b.bar(ring(i,h,w),ring(i+1,h,w),.421,.566,iron,soot);
     }
   }
   mount(b);
 }
 const {b,mount}=landmark(land,s-13,side*28);
 for(let i=0;i<3;i++){
   const x=4*i;
   b.cyl(v(x,6),1.7,14,rust,10,soot,1.7,false);
   for(const y of [3,9,13])b.cyl(v(x,y),1.88,.41,iron,12,soot);
   b.rod(v(x,11,-.86),v(x,11,-19),.76,iron,8,soot);
   if(i)cable(b,v(x-4,13),v(x,11.31),1.14);
 }
 mount(b);
}

export function skyline(land,plan,end){
 const r=rng(plan.seed+(end?871:317));
 const kind=plan.districts[end?4:0];
 const side=end?-plan.side:plan.side;
 const s=(end?433:59)+r(-5,5);
 ({fair,abbey,works})[kind](land,s,side,r);
}
