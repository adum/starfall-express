import {v,sin,cos,TAU,PI,sqrt,max,min,mix,clamp,tint,rng,noise,round} from './math.js';
import {flock} from './flock.js';
import {Shape} from './shape.js';
import {house,balloon} from './settlement.js';
import {cypress,crownTree,boulder} from './foliage.js';
import {regatta,skyRegatta} from './regatta.js';
import {sunfalls} from './millrace.js';
import {parade} from './parade.js';
import {market,fete,confetti} from './fete.js';
import {festivalGate} from './campanile.js';
import {marina,town} from './clifftown.js';
const olive=[0x8aa834,0x4c962f,0x628627,0x78a527];
const rock=[0x9c674d,0xb1876c,0x94654f,0xc48c61];
function isle(land,x,z,R,top,type,order){
 const {level,view,seed}=land,rand=rng(seed+order*899);
 let b=new Shape(),n=clamp(round(R*1.45),14,38);
 let A=rand(0,TAU),D=rand(.80,1.16),base=rand(0,TAU),peak=rand(.09,.28);
 const H=max(top-level,1);
 // Shared boundary samples give the talus, cliff strata and grass identical edges.
 function point(t,r){
   let a=t*TAU,ct=cos(a),st=sin(a);
   let m=R*(1+.098*sin(3*a+base)+.096*sin(5*a-2*A)+.136*sin(a*2+A)+.037*cos(11*a))*r;
   return v(x+m*(ct*cos(A)-st*D*sin(A)),0,z+m*(st*D*cos(A)+ct*sin(A)));
 }
 function meadow(t,r){
   let p=point(t,r);
   p.y=top-H*(r*r*peak+(1-sin(3*t*TAU+A))*.09*r*r)+min(1.5,R*.071)*(noise(p.x*.17,p.z*.17,seed)-.55);
   return p;
 }
 const colors=[0x88b836,0x9bbd37,0x6eaa34,0xbdc742,0x94b837,0x6daf39];
 let prev;
 const rings=[[-.139,1.16],[.025,1.095],[.194,1.001],[.391,.937],[.616,.927],[.86,.846],[1,.804],[1,.722],[1,.563],[1,.374],[1,.20],[1,.058]];
 let rnd=Array.from({length:n},()=>rand(-.08,.085));
 for(let k=0;k<rings.length;k++){
   let [t,q]=rings[k],pts=[];
   for(let j=0;j<n;j++){
     let m=k>=6?q:q+rnd[j]*.47+rand(-.042,.041);
     let p=meadow(j/n,m);
     if(k<6)p.y=mix(level,meadow(j/n,.804).y,t+rand(-.061,.08)*(t>.1?1:.16));
     if(k===0)p.y=min(p.y,level-2.79);
     pts.push(p);
   }
   if(prev){
     for(let j=0;j<n;j++){
       const J=(j+1)%n;
       let c=rand.pick([0xc38353,0xbe7b4c,0xc68351,0xe39556,0xb57455]);
       if(k<3)c=k===1?0x5fa899:0xeabe83;
       if(k===4)c=0xae6343;
       if(k===5)c=tint(c,1.04);
       if(k===6)c=0x905b33;
       if(k===7)c=0x668828;
       if(k>=8)c=rand.pick(colors);
       c=tint(c,rand(.92,1.05));
       b.tri(prev[j],prev[J],pts[J],tint(c,rand(.93,1.052)));
       b.tri(prev[j],pts[J],pts[j],c);
       if(k===1){
         let a=j/n,d=J/n,w=rand(.018,.084);
         let outer=point(a,1.11),rim=point(a,1.11+w),rim2=point(d,1.125+w*.74),outer2=point(d,1.11);
         outer.y=outer2.y=rim.y=rim2.y=level+.109;
         b.quad(outer,rim,rim2,outer2,rand()<.2?0xb8f8e1:0x65dace,-.64);
       }
     }
   }
   prev=pts;
 }
 b.cap(prev,0x87b52e);
 b.mesh(view.terrain,land.ground);
 let objects=[];
 function open(p,r){return objects.every(q=>q.p.distanceTo(p)>r+q.r)}
 function block(p,r){objects.push({p,r})}
 const village=type==='village';
 if(village){
   for(let j=0;j<max(16,R*1.53);j++){
     let t=rand(),r=rand(.11,.645),p=meadow(t,r),size=rand(.643,1.139)*min(1,R/13);
     if(!open(p,size*3.36)||land.clear(p.x,p.z)<7)continue;
     p.y-=.197;
     let k=rand.int(0,5);
     land.put('villa'+k,()=>house(k,false,true),p,size,A+rand(-.373,.373)+rand.int(0,3)*PI*.5);
     block(p,3.01*size);
   }
 }
 let trees=(type==='rock'?.11:type==='wood'?2.35:1.31)*R;
 for(let j=0;j<trees;j++){
   let t=rand(),a=Math.sqrt(rand())*.757,p=meadow(t,a),w=rand(.528,1.263)*min(1,R/9);
   if(land.clear(p.x,p.z)<6)continue;
   let k=rand.int(0,3);
   p.y-=.236;
   if(rand()<(village?.66:.29)){
     if(!open(p,.59*w))continue;
     land.put('cyp'+k,()=>cypress(k),p,w,rand(0,TAU));
     block(p,.59*w);
   }else{
     if(!open(p,1.82*w))continue;
     land.put('umbrella'+k,()=>crownTree(k,olive,0x773e22,true),p,w,rand(0,TAU));
     block(p,1.56*w);
   }
 }
 for(let j=0;j<R*.35812;j++){
   const a=rand(),p=point(a,rand(.89,1.25)),k=rand.int(0,3);
   let scale=rand(.437,1.56)*min(1,R/9);
   p.y=level+rand(-.423,.405);
   land.put('rock'+k,()=>boulder(k,rock[k]),p,v(scale*rand(1.15,2.33),scale*rand(.62,2.71),scale*rand(.9,1.638)),rand(0,TAU));
 }
}
function flyBalloon(land,p,scale,k,phase){
 let m=land.actor('balloon'+k,()=>balloon(k),p,scale,.1);
 land.updaters.push(({t})=>{
   m.position.y=p.y+sin(t*.376+phase)*.93; m.position.x=p.x+cos(t*.15+phase)*2.23;
   m.rotation.z=.056*sin(t*.483+phase);
 });
}
export function* coast(land){
 const {rand,route}=land,used=[];
 flock(land);
 yield* marina(land);
 yield* town(land);
 yield* festivalGate(land);
 yield* market(land);
 yield* fete(land);
 confetti(land);
 yield* parade(land);
 yield* sunfalls(land);
 for(let j=0;j<50;j++){
   let p=route.frame(rand(11,592)).xyz(rand.sign()*rand(111,219)),r=rand(16,48);
   if(p.z>-155||p.distanceTo(v(-66,0,-400))<r+54||used.some(o=>p.distanceTo(o.p)<r+o.r)||land.range(p.x,p.z)<r*1.42+81)continue;
   used.push({p,r});
   isle(land,p.x,p.z,r,rand(-5,23),rand.pick(['wood','wood','village','rock']),j+24);yield;
 }
 for(let [x,y,z,size,k,phase] of [[-68,12,-32,.924,1,2.3],[-35,15,-65,.734,0,2.2],[17,23,-163,1.218,2,5.49]])flyBalloon(land,v(x,y,z),size,k,phase);
 yield* regatta(land);
 yield* skyRegatta(land);
}
