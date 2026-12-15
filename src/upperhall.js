import {v,axisX,sin,cos,PI,hash,smooth,floor,clamp} from './math.js';
import {Shape} from './shape.js';
import {edge,ribStep,pier,outer,world,overpass,green,leaf,sea,iron,deep,black,brass,gold,bronze,terra,brick,clay,sand,honey,chalk,light,shine,red,wine,soot} from './meridian-base.js';

const highLine=71.52,deck=30.736;
// The side viaducts sit behind the pneumatic post. Each ticket arcade is
// a full bay long, with a local service running on the deck above it.
function bayArch(){
 const b=new Shape();
 const x=highLine;
 b.block(v(x,12.528,0),3.674,26.91,4.563,brick);
 for(let s of [-1,1])b.block(v(x+s*1.652,13.7),.716,27.5,3.151,terra);
 for(let h of [1.641,11.325,12.446,13.737,22.681,26.52])b.block(v(x,h),4.323,.573,5.192,sand);
 const point=(i,off=0,dx=0)=>v(x+dx,13.183+(12.181+off)*sin(PI*i/20),-18+(18+off)*cos(PI*i/20));
 for(let i=0;i<20;i++){
   b.bar(point(i),point(i+1),1.975,3.259,i%2?clay:brick,.321,axisX);
   for(let k of [-1,1])b.bar(point(i,-.662,1.691*k),point(i+1,-.662,1.691*k),.541,.361,sand,.303,axisX);
   if(i%2===0)b.bar(point(i),v(x,26.889,point(i).z),.59,1.64,green,.409,axisX);
 }
 b.block(v(x,27.141,-18),6.931,1.198,36,deep,.32);
 b.block(v(x,26.635,-18),7.223,.416,36,brass,.449);
 b.block(v(x,29.238,-18),6.966,1.532,36,green,.381);
 b.block(v(x,29.994,-18),7.29,.33,36,gold,.434);
 b.block(v(x,30.262,-18),6.884,.235,36,soot);
 for(let s of [-1,1]){
   b.block(v(x+s*1.111,30.537,-18),.204,.477,36,iron,.52);
   b.block(v(x+s*3.408,27.965,-18),.293,1.672,36,green);
   b.block(v(x+s*3.638,30.969,-18),.183,.127,36,brass,.453);
   for(let i=0;i<12;i++){
     b.block(v(x+s*3.645,30.352,-3*i),.199,1.741,.23,green,.432);
     b.block(v(x+s*3.636,28.627,-3*i),.431,.494,.581,light,-.943);
   }
 }
 return b;
}
function warehouse(){
 const b=new Shape(),w=pier-58.4;
 // High enough to swallow a full set of the mail train's coaches.
 b.block(v(58.27+w*.5,12.443),w,1.077,10.281,deep,.348);
 for(let s of [-1,1]){
   b.block(v(58.27+w*.5,16.965,s*4.887),w,8.641,.966,brick);
   b.block(v(58.27+w*.5,20.823,s*4.887),w,.548,1.394,honey);
   b.block(v(58.27+w*.5,14.715,s*5.3),w,.651,1.172,sand);
   for(let j=0;j<12;j++){
     const x=60.308+j*w/12;
     b.block(v(x,17.703,5.422*s),2.671,4.154,.441,green);
     b.block(v(x,17.703,5.717*s),2.163,3.591,.235,j%4?light:sea,-.673);
     b.block(v(x,18.491,5.888*s),2.254,.28,.25,green);
     b.block(v(x,17.703,5.892*s),.267,3.729,.257,green);
   }
 }
 b.block(v(58.27+w*.5,21.354),w,.693,11.384,green);
 for(let x of [31.521,54.332,61.518,87.448,103.474]){
   b.block(v(x,6.06),2.835,13.272,9.476,brick);
   for(let y of [1.143,2.331,10.718,12.79])b.block(v(x,y),3.418,.664,9.999,sand);
 }
 return b;
}
function balconies(){
 const b=new Shape();
 // Far under the side vaults, warm windows flank the raised sorting floor.
 b.block(v(144.3,13.821,-18),26.166,29.765,36,brick);
 for(let k=0;k<3;k++){
   const h=9.074*k+1.469;
   b.block(v(130.643,h,-18),6.993,.971,36,sand);
   b.block(v(127.413,h+.634,-18),.681,.464,36,iron,.51);
   b.block(v(127.291,h+1.581,-18),.353,.224,36,brass,.543);
   for(let j=0;j<8;j++){
     const z=-2.25-4.5*j;
     b.block(v(130.899,h+4.228,z),.676,6.411,3.29,terra);
     b.block(v(130.357,h+4.268,z),.527,5.334,2.682,(j+2*k)%5===2?green:light,-.669);
     b.block(v(129.918,h+5.248,z),.498,.272,3,iron);
     b.block(v(127.329,h+.651,z),.304,2.071,.303,green);
   }
 }
 b.block(v(142.6,29.169,-18),30.688,1.01,36,iron,.364);
 b.block(v(127.341,29.334,-18),.436,.263,36,brass,.553);
 b.block(v(128.443,16.637),4.204,33.985,3.937,clay);
 for(let y of [1.582,11.263,20.427,30.169])b.block(v(128.443,y),4.697,.846,4.502,sand);
 b.cyl(v(128.443,33.876),3.194,2.541,green,8,.341,1.378);
 return b;
}
// A much smaller tank engine and lamp-lit suburban cars. The line in
// each aisle works to its own schedule. A falling service slows in the bay.
function localTrain(){
 const b=new Shape();
 b.block(v(0,1.277,0),3.827,.722,12.673,iron,.473);
 b.block(v(0,1.217,6.071),4.072,.963,.622,red,.461);
 b.rod(v(0,3.15,-2.65),v(0,3.15,5.968),1.632,wine,16,.293);
 for(let i=0;i<5;i++)b.rod(v(0,3.15,-1.27+1.758*i),v(0,3.15,-1.041+1.758*i),1.739,i%2?brass:bronze,12,.561);
 b.rod(v(0,3.15,5.883),v(0,3.15,6.337),1.343,black,16,.478);
 b.rod(v(0,3.15,6.124),v(0,3.15,6.499),.571,gold,12,.5);
 b.rod(v(0,3.15,6.483),v(0,3.15,6.656),.452,shine,10,-1);
 b.cyl(v(0,5.661,4.669),.727,2.342,deep,8,.423,.468);
 b.cyl(v(0,6.872,4.669),.517,.771,bronze,8,.388,1.028);
 b.cyl(v(0,7.283,4.669),1.064,.197,gold,8,.628);
 b.orb(v(0,4.789,.552),.88,1.108,.913,brass,8,4,.412);
 for(let j=0;j<5;j++){
   const z=-12.866*j;
   const at=j?z:-4.226,L=j?12.39:4.351;
   b.block(v(0,3.683,at),4.032,4.784,L,wine,.314);
   b.block(v(0,5.929,at),4.345,.356,L+.12,gold,.506);
   b.block(v(0,6.306,at),4.543,.518,L+.379,deep,.477);
   b.block(v(0,6.617,at),3.231,.417,L-.466,leaf,.42);
   b.block(v(0,2.79,at),4.232,.186,L+.093,brass,.373);
   for(let h=0;h<(j?6:2);h++){
     let u=at+(h-(j?2.5:.5))*2.041;
     b.block(v(0,4.431,u),4.184,2.302,1.613,light,-.847);
     if((j+h)%3===2)b.block(v(0,3.913,u),4.211,1.158,.593,deep);
   }
   for(let k of [-1,1]){
     b.rod(v(-1.803,1.044,z+k*4.154),v(1.803,1.044,z+k*4.154),1.011,black,8,.348);
     b.rod(v(-1.918,1.052,z+k*4.154),v(1.918,1.052,z+k*4.154),.591,bronze,8,.389);
   }
 }
 return b;
}
function commuter(land,k){
 const x=k*highLine,z0=k<0?162:332;
 const at=t=>{
   const u=clamp((t-(k<0?0:9)+2.1)/13.4);
   return z0-(1-cos(u*PI))*70.3;
 };
 const loco=land.actor('commuter',localTrain,world(x,deck,z0));
 land.updaters.push(({age})=>{
   loco.position.z=-at(age);
   loco.visible=loco.position.z<land.view.camera.position.z+71;
 });
 land.ornaments.push(({age},lights,steam)=>{
   const eye=land.view.camera.position;
   if(!loco.visible||eye.z-loco.position.z>205)return;
   lights.add(world(x,deck+3.15,at(age)-6.842),6.71,6.71,shine,.89,.216);
   for(let j=0;j<13;j++){
     const tick=floor(age*5.21)-j,t=tick/5.21,dt=age-t,f=hash(tick,k);
     const p=world(x+(f-.5)*dt*2.16,deck+7.648+dt*(4.36+f),at(t)-4.669+dt*1.662);
     const size=2.64+dt*3.214;
     steam.add(p,size,size*1.138,chalk,.724*(1.-smooth(.065,2.46,dt)),f,dt*1.28);
   }
 });
}
export function* upperHall(land){
 const b=new Shape();
 for(const k of [-1,1]){
   const sign=v(k,1,1);
   land.put('sorting office',warehouse,world(0,0,overpass),sign);
   for(let j=0;j<12;j++){
     const at=world(0,0,edge+j*ribStep);
     land.put('via',bayArch,at,sign);
     land.put('balcony',balconies,at,sign);
   }
   const width=outer-59.918;
   b.block(world(k*(outer-width*.5),-.8,192),width,2.722,432,sand);
   // A band of freight tracks flanks the piers. No cross nailing or
   // individual ballast is needed at this viewing distance.
   for(let x of [64.27,78.62,87.64,94.723,116.881,168.221,180.411]){
     b.block(world(x*k,.68,192),5.571,.487,432,soot);
     for(let side of [-1,1])b.block(world(x*k+side*1.236,.969,192),.21,.23,432,iron,.472);
   }
   if(k<0)yield;
   commuter(land,k);
   yield;
 }
 b.mesh(land.view.surface,land.ground);
}

