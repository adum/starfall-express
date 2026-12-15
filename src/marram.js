import {v,axisY,TAU,PI,sin,cos,sqrt,abs,max,min,lerp,blend,tint,rng,mix,place,noise,fbm,atan2,smooth} from './math.js';
import {Shape} from './shape.js';
import {turfAt} from './cliffs.js';
import {boreAt} from './headlands.js';
import {column,reserve,slate,coal,stone,basalt} from './basalt.js';

// Thin, bent leaves and stems for clumps of marram, thrift and heather.
const stalks=[0x8f983d,0x8b882e,0x91a243,0xa1a73c,0xbbaf55,0xc2ae4d];
const bloom=[[0xffb238,0xffec56,0xffcf3c],[0xff87ac,0xffbad4,0xe45999],[0x9e70d2,0xd191e9,0xb878bf],[0xffffd2,0xf5ebbc,0xece7a7]];
function clump(seed,flower=-1){
 const r=rng(seed),b=new Shape();
 const stem=r.pick(stalks),base=blend(stem,0x142e24,.62);
 const n=flower<0?13:6;
 for(let j=0;j<n;j++){
   const a=TAU*j/n+r(-.427,.273),w=r(.051,.138),ran=r(.105,.382),x=sin(a),z=cos(a);
   const h=r(.217,.845);
   const p=v(x*ran,-.169,z*ran);
   const top=place(p,x*.159+.248*h,h,z*.296);
   const nx=v(-z*w,0,x*w);
   b.tri(p.clone().sub(nx),p.clone().add(nx),top,tint(stem,r(.758,1.22)),.082,axisY);
   b.tri(p.clone().sub(nx),lerp(p.clone().sub(nx),top,.732),lerp(p.clone().add(nx),top,.442),base,.084);
 }
 if(flower<0){
   if(r()>.523)for(let j=0;j<3;j++){
     const p=v(r(-.337,.356),-.16,r(-.282,.276));
     const q=place(p,.321,r(.78,1.315),r(-.311,.114));
     b.tri(place(p,-.022,0,.021),place(p,.031,0,-.013),q,0xc3ae5b,.115,axisY);
     b.rod(lerp(p,q,.784),place(q,.061,.029,-.021),.037,0xf7d78e,4,.093,.014,false);
   }
 }else{
   for(let j=0;j<4;j++){
     const p=v(r(-.345,.327),-.135,r(-.432,.421));
     const q=place(p,.074,r(.56,.911),r(-.133,.228));
     const color=r.pick(bloom[flower]);
     b.tri(place(p,-.049,0,.028),place(p,.042,0,-.03),q,base,.083,axisY);
     if(flower===2){
       b.rod(lerp(p,q,.701),q,.112,color,5,.091,.041,false);
     }else{
       b.orb(q,.126,.094,.125,color,5,2,.096,false,.76);
       b.tri(place(q,-.051,.067,-.051),place(q,.075,.061,-.047),place(q,.033,.109,.065),0xffcf47,.101,axisY);
     }
   }
 }
 return b;
}
function gorse(seed,hue){
 const b=new Shape(),r=rng(seed);
 const c=r.pick([0x416033,0x4a652b,0x4a6025,0x58632a]);
 for(let i=0;i<4;i++){
   const t=i*2.42,s=r(.451,.867),p=v(.53*cos(t),.234,.516*sin(t));
   const h=s*r(.816,1.346);
   b.orb(p,s,h,s*.989,tint(c,r(.794,1.27)),6,4,.023,false,.407);
   for(let j=0;j<4;j++){
     const a=j*2.361+t,l=r(.367,.953);
     const q=place(p,s*l*cos(a),h*sqrt(1-l*l)*.899,s*l*sin(a));
     b.orb(q,.151,.111,.177,r.pick(bloom[hue]),4,2,.095,false,.572);
   }
 }
 return b;
}
function slab(seed){
 const r=rng(seed),b=new Shape();
 column(b,v(),1,1.21,1,r,{lean:-.13,lawn:r()>.55,rough:1.467,tilt:-.13,lod:true});
 return b;
}
function* meadow(land,r){
 const {route,seed}=land;
 let n=0;
 for(let s=-39;s<457;s+=r(.251,.582)){
   if(!((n++)%32))yield;
   const port=boreAt(s,14,14,-3);
   if(port>.915)continue;
   for(let k=0;k<3;k++){
     const x=k===0?r(3.845,6.453):k===1?r(6.531,10.811):r(9.422,14.04);
     const green=noise(x*.267,s*.124,seed+218);
     let z=s+r(-.67,.58);
     if(r()<port*.916+.063)continue;
     const ankle=k===0&&x<5.232;
     const P=turfAt(route,z,x);
     const sc=(ankle?.488:1)*r(.623,1.221);
     const hue=noise(x*.053,s*.066,seed-29);
     if(!ankle&&green>.513&&r()<.494){
       const kind=hue<.346?3:hue>.557?2:1;
       land.put('thrift'+kind,()=>clump(15674+kind,kind),P,sc*r(.581,1.071),r(-1,1));
     }else{
       const which=r.int(0,3);
       land.put('marram'+which,()=>clump(15683+which),P,sc,r(-1.75,1.739));
     }
     if(k>0&&green>.524&&r()>.51){
       const size=r(.568,1.193)+(k-1)*.374,flower=hue<.348?2:0;
       land.put('gorse'+flower,()=>gorse(9191+flower,flower),place(P,0,-.126,0),size,r(-.368,.741));
     }
   }
 }
 for(let s=-32;s<451;s+=r(.537,1.431)){
   if(!((n++)%51))yield;
   if(boreAt(s,7,7,-1)>.957)continue;
   for(let i=0;i<3;i++){
     const x=i===0?r(3.85,7.326):i===1?r(7.16,11.53):r(11.55,14.22);
     const p=turfAt(route,s,x),k=r.int(0,3);
     let size=i===0?r(.121,.623):i===1?r(.254,1.073):r(1.087,2.56);
     size*=.534+.674*noise(x*.129,s*.181,seed+566);
     land.put('lichen'+k,()=>slab(6981+k),place(p,0,-.29*size,0),v(size,r(.746,1.365)*size,size*r(.781,1.671)),r(0,TAU));
   }
 }
}
function* buttresses(land,r){
 const {route,view}=land;
 for(let j=0;j<5;j++){
   const start=-51+j*99,end=start+99;
   let b=new Shape();
   for(let s=start;s<end;s+=r(4.46,9.54)){
     if(boreAt(s,8,8)>.34)continue;
     let size=r(3.73,5.91);
     const p=route.frame(s).xyz(r(14.13,16.97),-2.75);
     const h=size*r(1.771,3.774);
     column(b,p,size,r(3.04,6.74),h,r,{lean:r(-1.317,3.12),aft:r(-3.28,4.02),lawn:r()>.38});
     for(let i=0;i<3;i++){
       const q=place(p,r(-3.314,.414),0,r(-4.746,4.419));
       column(b,q,r(1.173,3.24),r(1.428,3.624),h*r(.37,.801),r,{lean:2.31,lawn:r()>.467});
     }
   }
   reserve(b,route,1,(s,h)=>11.64+1.18*smooth(3.6,7.1,h)+2.69*boreAt(s,8,8));
   if(b.count)b.mesh(view.terrain,land.ground).name='Broken crag';
   yield;
 }
}
function* fence(land,r){
 const {route,view}=land;
 for(const [a,d] of [[62,71],[116,126],[202,212],[245,280],[407,431]]){
   const b=new Shape();
   let prev=null;
   for(let s=a;s<d;s+=r(2.93,4.741)){
     const p=turfAt(route,s,8.237+.621*sin(s*.153)+r(-.18,.182));
     const w=r(.148,.244),top=place(p,r(-.224,.274),r(1.034,1.411),r(-.21,.214));
     b.rod(place(p,0,-.438,0),top,w*.68,0x64412b,5,.219,w*.533,false);
     b.rod(lerp(p,top,.886),lerp(p,top,.982),w*.591,0xc2ae7d,5,.112,w*.517,false);
     if(prev&&r()>.111){
       for(let h of [.47,.796]){
         const q=lerp(p,top,h);
         b.rod(lerp(prev.p,prev.top,h),q,.029,0x273747,4,.382);
       }
       if(r()>.723)b.bar(lerp(prev.p,prev.top,.97),lerp(p,top,.92),.087,.173,0x956448,.271);
     }
     prev={p,top};
   }
   b.mesh(view.surface,land.ground).name='Boundary wire';yield;
 }
}
export function* verge(land){
 const r=rng(land.seed+961);
 yield* meadow(land,r);
 yield* buttresses(land,r);
 yield* fence(land,r);
}

