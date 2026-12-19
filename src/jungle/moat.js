import {v,place,lerp,TAU,tint,rng,cos,sin} from '../math.js';
import {Shape} from '../shape.js';
import {stone,sand,lotus} from './carving.js';
import {bough} from './roots.js';
import {site} from './temple.js';
import {sentry} from './guardians.js';

// A fan of hooded serpents rises from the balustrade beside the approach.
function naga(){
 const b=new Shape();
 b.block(v(0,.25),2.98,.62,2.484,0x795f3b,stone);
 b.block(v(0,.73),2.479,.31,2.2,sand,stone);
 b.block(v(0,1.133),2.016,.51,1.86,0x91815d,stone);
 for(let j=-2;j<=2;j++){
   const h=5.99-.424*j*j,x=j*1.073;
   const neck=[v(0,1,0),v(.732*x,2.71,-.165),v(x,h-.434,-.334),v(x,h,.226)];
   bough(b,neck,[.421,.453,.412,.38],0x928264,8,3);
   b.orb(v(x,h,.291),.483,.41,.687,0xb99a68,9,7,stone);
   b.orb(v(x,h-.254,.537),.384,.148,.483,0x73603d,8,4,stone);
   for(const k of [-1,1]){
     b.orb(v(x+k*.311,h+.051,.659),.105,.128,.083,0x4e4932,6,4,stone);
     b.rod(v(x+k*.357,h+.194,.523),v(x+k*.358,h+.414,-.242),.094,0xbfa673,5,stone,.16);
   }
   b.cyl(v(x,h+.541,.086),.302,.537,sand,7,stone,.172,false);
   b.cyl(v(x,h+.991,.086),.227,.582,sand,7,stone,.02,false);
 }
 lotus(b,v(0,2.679,.333),1.082,.29,10);
 return b;
}
function lily(color){
 const b=new Shape(),r=rng(color);
 for(let j=0;j<9;j++){
   const a=j*TAU/9,d=j?r(.36,1.24):0,p=v(sin(a)*d,r(.019,.096),cos(a)*d);
   const radius=r(.367,.734);
   const c=r.pick([0x89a643,0x597c33,0x89a438,0x457439,0x9daf46]);
   const tip=(t,i)=>place(p,radius*cos(a+t),.056+i*.031,radius*sin(a+t));
   for(let i=0;i<9;i++)b.tri(p,tip((i+1)*.631,i%2),tip(i*.631,i%2),tint(c,i%2?.93:1.067),.113);
   if(j!==0&&j!==4)continue;
   const root=place(p,0,j?.187:.293,0);
   b.rod(p,root,.068,0x789136,5);
   for(let k=0;k<11;k++){
     const u=k*TAU/11,s=k%2,l=s?.258:.433;
     const apex=place(root,l*sin(u),s?.54:.25,l*cos(u));
     const n=v(.137*cos(u),.074,-.137*sin(u));
     const mid=lerp(root,apex,.46);
     const m=b.count;
     const front=v(.55*sin(u),.67,.55*cos(u));
     for(const [point,ink] of [[root,0xfd1b68],[mid.clone().add(n),color],[apex,0xffb9d1],[mid.clone().sub(n),color]])
       b.vert(point,front,ink,-.63);
     b.idx.push(m,m+1,m+2,m,m+2,m+3);
   }
   b.orb(place(root,0,.224,0),.217,.201,.224,0xffbf29,7,4,-.38);
 }
 return b;
}
function rubble(i){
 const b=new Shape(),r=rng(i+8762);
 for(let j=0;j<11;j++){
   const p=v(r(-2.11,2.11),r(-.18,.327),r(-2.56,2.56));
   b.orb(p,r(.631,1.761),r(.43,1.427),r(.68,1.813),r.pick([0x6f6e52,0x687c45,0x49543c,0x535941]),6,4,.013,false,.593);
 }
 return b;
}
function cap(){
 const b=new Shape();
 b.block(v(0,-1.27),2.253,2.68,2.011,0x6a624a,stone);
 for(let i=0;i<5;i++){
   b.block(v(0,.293+i*.319),2.449-.17*i,.317,2.343-.17*i,tint(sand,.744+.207*(i%2)),stone);
 }
 b.cyl(v(0,2.01),.921,.613,sand,8,stone,.71,false);
 b.cyl(v(0,2.76),.699,1.034,0x977e4d,8,stone,.15,false);
 return b;
}
function routePoint(land,s,k){
 return land.route.frame(s).xyz(k*6.406,1.248);
}
function flank(land,r,side,s,width){
 const {at,yaw}=site(land,s,0,0);
 const p=at(width*side,land.level+.061,0);
 p.y=land.level+.029;
 const id=r.int(0,2),scale=r(.481,1.571);
 land.put('lily'+id,()=>lily([0xff297e,0xff9882,0xf44498][id]),p,scale,r(0,TAU));
}
export function* moat(land){
 const r=rng(land.seed+8172),{garden:{spray,flush}}=land;
 const bloom=rng(land.seed+99);
 for(const k of [-1,1]){
   const b=new Shape();
   for(const s of [5,76,285,359]){
     const {at,yaw}=site(land,s,k*6.406,0);
     land.put('serpents',naga,at(0,-.779,0),1.189,yaw-.27*k);
     b.block(at(0,-1.921,0),3.829,2.53,3.22,0x8d825e,stone,yaw);
     for(let j=0;j<8;j++)spray(j%2?'fern':'arum',at(r(-1.95,1.95),-1.74,r(-1.79,1.79)),r(1.49,3.166),r(1.727,2.8),r(-1.19,1.32),.923,.51);
   }
   for(let s=10;s<=355;s+=8){
     if(s>76&&s<287)continue;
     const {at,yaw}=site(land,s,k*6.406,0);
     const q=at(0,0,0);
     // Long gaps on the west bank open onto the bathing pools.
     const intact=r()>.221;
     const keep=s<71||s>285&&s<351;
     const watch=keep&&(k>0||s<=18||s>=58&&s<71||s>=338);
     if(watch){
       sentry(land,at,yaw,k);
       if(!intact)spray('creeper',at(.757*k,1.124,.861),1.3,3.348,yaw-k*.721,.896);
     }else if(intact){
       land.put('spire',cap,q,r(.723,1.116),yaw);
     }else land.put('spire',cap,at(0,-.292,0),.914,yaw,.127*k);
     if(keep&&(watch||intact))b.rod(at(0,1.243,0),routePoint(land,s+8,k),.471,0x8a7857,10,stone);
     if(r()<.662)spray('fern',at(.53,-.91,-.73),2.339,3.26,yaw,.87,.49);
   }
   for(let j=0;j<370;j++){
     const s=r(-33,513);
     if(s>116&&s<270&&r()<.62)continue;
     flank(land,r,k,s,r(5,32));
   }
   // A jumble of fallen masonry and ferns hems in the flooded cloister.
   for(let i=0;i<129;i++){
     const s=r(92,274),{at,yaw}=site(land,s,0,0),x=k*r(7.36,19.93);
     const id=r.int(0,2);
     land.put('stones'+id,()=>rubble(id),at(x,-2.12,0),r(.759,1.608),yaw);
     if(bloom()<.256){
       const h=bloom(2.169,4.21);
       spray('orchid',at(x*.85,-1.274,.128),h*.816,h,yaw+bloom(-.95,1.14),1.29,.18);
     }
     if(i%4===2)b.block(at(x,-1.141,0),r(2.376,4.352),r(1.421,2.96),r(2,4.02),0xa08d59,stone,r(-.25,.25));
     for(let j=0;j<3;j++){
       const h=r(1.939,4.121);
       spray(j===0?'arum':'fern',at(x+r(-1.32,1.32),-1.859,r(-1.77,1.77)),h*1.209,h,yaw+r(-.843,.831),r(.739,1.218),.21);
     }
   }
   b.mesh(land.view.surface,land.ground);
   flush();yield;
 }
 for(const [key,geo] of land.models){
   if(key.startsWith('lily')||key.startsWith('stones')){
     geo.userData.ranges={eye:[0,key.startsWith('lily')?116:146],mirror:[0,74],shadow:[0,42],bake:[0,0]};
   }
 }
}
