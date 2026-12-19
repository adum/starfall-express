import {v,TAU,axisY,turn,place,abs,sin,cos,lerp,mix,fbm,noise,smooth,windowed,blend,rng} from './math.js';
import {Shape} from './shape.js';
import {soot} from './embers-light.js';
import {ruins} from './embers-ruins.js';

export const floor=-1.32;
const rubble=[0x3c3840,0x48464a,0x382f31,0x2b2b34,0x363845];

function fragments(seed){
 const b=new Shape(),r=rng(seed);
 for(let i=0;i<13;i++){
   const p=v(r(-2,2),-.18,r(-2,2)),c=r.pick(rubble);
   const x=r(.13,.84),y=r(.13,.47),z=r(.29,1.67);
   const angle=r(0,TAU),tip=r(-.73,.73);
   const right=turn(v(x),angle),up=turn(v(0,y*cos(tip),-y*sin(tip)),angle);
   b.box(p,right,up,turn(v(0,z*sin(tip),z*cos(tip)),angle),c,soot);
 }
 return b;
}

function stump(seed){
 const b=new Shape(),r=rng(seed);
 function fork(p,d,length,thick,level){
   const q=p.clone().addScaledVector(d,length);
   b.rod(p,q,thick,0x24202a,6,soot,thick*(level?.69:.09),false);
   if(!level)return;
   const sway=()=>v(r(-.47,.47),r(-.24,.36),r(-.37,.37));
   fork(q,d.clone().add(sway()).normalize(),length*r(.74,.99),thick*.69,level-1);
   if(level>1||r()>.31){
     const arm=turn(v(r(.62,.95),r(.13,.76)),r(0,TAU));
     fork(lerp(p,q,r(.61,.97)),arm.addScaledVector(d,.34).normalize(),length*r(.51,.91),thick*.47,level-1);
   }
 }
 fork(v(),v(r(-.19,.19),1,r(-.16,.16)),r(3,4.9),.54,5);
 return b;
}

function wires(land,r){
 const b=new Shape();
 let prior;
 const c=0x26232b;
 for(const s of [-12,23,61,92,133,178,201,247,294,326,365,395,445,483]){
   const f=land.route.frame(s),lean=r(-2,2),x=r(-19,-16),h=r(8.6,12.9);
   const p=f.xyz(x),tip=f.xyz(x+lean);
   p.y=floor-3;tip.y=h;
   const broken=s===92||s===247||s===365;
   const cross=lerp(p,tip,.89);
   b.rod(p,broken?lerp(p,tip,.37):tip,.246,c,7,soot,.161,false);
   if(broken){prior=null;continue}
   const now=[];
   for(const k of [-1,1]){
     const end=cross.clone().addScaledVector(f.r,2.1*k);
     b.bar(cross,end,.18,.21,c,soot);
     b.bar(lerp(p,tip,.771),lerp(cross,end,.62),.091,.11,c,soot);
     const peg=place(end,0,.24,0);
     b.rod(end,peg,.093,c,6,soot);
     now.push(peg);
   }
   if(prior){
     for(let k=0;k<2;k++){
       let last=prior[k];
       const drop=r(1.4,4.15),cut=r()<.21;
       for(let j=1;j<=14;j++){
         const a=j/14,q=lerp(prior[k],now[k],a);
         if(cut){q.lerp(prior[k],.83);q.y-=a*(prior[k].y-.77)}
         else q.y-=4*drop*a*(1-a);
         b.rod(last,q,.035,c,4,soot,.035,false,false);last=q;
       }
     }
   }
   prior=now;
 }
 b.mesh(land.view.surface,land.ground);
}

export function* street(land,camps,plan){
 const {route,seed}=land,r=rng(seed+954);
 const clearings=camps.filter(c=>!c.pier&&abs(c.x)>18);
 const ground=(x,z)=>{
   const {x:centre,s}=route.atZ(z),width=abs(x-centre);
   const rubble=smooth(19,48,width)*(13*fbm(x*.032,z*.032,seed)-4.42+smooth(45,240,width)*10);
   const flood=windowed(179,198,249,264,s)*smooth(1,6,width)*smooth(89,54,width);
   let y=floor+rubble-flood*(3.9+.62*sin(.32*x));
   // Level the ground beneath the entire group, including the vertices
   // on the coarser terrain away from the street. Keep the docks open.
   for(const {p} of clearings){
     if(abs(z-p.z)>22)continue;
     const d=(x-p.x)**2+(z-p.z)**2;
     if(d<22**2)y=mix(p.y,y,smooth(12**2,22**2,d));
   }
   return y;
 };
 const b=new Shape();
 let prior;
 for(let z=160;z>=-912;z-=5){
   const centre=route.atZ(z).x,pts=[];
   for(let j=-45;j<=45;j++){
     const x=centre+Math.sign(j)*(1.78*abs(j)+.0044*abs(j)**3);
     const point=v(x,ground(x,z),z);
     const c=blend(0x292835,0x675951,noise(x*.21,z*.21,seed+34));
     const normal=abs(j)<=9&&(z> -148||z< -272)?axisY:v(ground(x-1,z)-ground(x+1,z),2,ground(x,z-1)-ground(x,z+1)).normalize();
     pts.push(b.vert(point,normal,c,soot));
     if(prior&&j> -45){
       const i=j+45;
       b.idx.push(prior[i-1],prior[i],pts[i],prior[i-1],pts[i],pts[i-1]);
     }
   }
   prior=pts;
   if(z%35===0)yield;
 }
 b.mesh(land.view.terrain,land.ground);
 yield;
 yield* ruins(land,ground,plan,clearings);
 wires(land,r);
 yield;
 for(let i=0;i<1100;i++){
   const z=r(-590,72),dist=r.sign()*(4.42+53*r()**1.8),x=route.atZ(z).x+dist;
   const d=abs(dist),size=r(.097,.44)+smooth(8,32,d)*r(.04,1.83);
   const id=r.int(0,10);
   const p=v(x,ground(x,z),z);
   if(camps.some(a=>a.p.distanceToSquared(p)<(4.73*a.size+size*3)**2))continue;
   land.put('debris'+id,()=>fragments(id+871),p,size,r(0,TAU));
   if(i%64===0)yield;
 }
 for(const side of [-1,1]){
   for(let s=0;s<538;s+=r(28,79)){
     const f=route.frame(s),p=f.xyz(side*r(19,37)),id=r.int(0,6);
     if(s>178&&s<267)continue;
     p.y=ground(p.x,p.z)-.26;
     if(camps.some(a=>a.p.distanceToSquared(p)<95))continue;
     land.put('tree'+id,()=>stump(216+id),p,r(.5,1.2),r(0,TAU));
     yield;
   }
 }
}
