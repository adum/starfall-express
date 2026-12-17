import {v,TAU,sin,cos,blend,tint,rng,place,smooth,windowed,min,abs,clamp} from './math.js';
import {Shape} from './shape.js';
import {station} from './maw-line.js';

// Slabs split along the same seam all the way from their icy crown down
// to the cloud bank. Vary the pitch and offset of each shelf of rock.
function peak(b,r,p,width,depth,height,ice){
 const n=r.int(10,18)*2,twist=r(-.31,.31),shear=r(-.44,.44);
 let last;
 const ridges=[];
 for(let i=0;i<n;i++){
   const a=(i+r(-.26,.26))*TAU/n,k=r(.7,1)*(i%2?.74:1.16);
   ridges.push([k*cos(a),k*sin(a),r(.71,1.24),r(-.043,.044)]);
 }
 const lean=r(-.34,.43);
 for(const y of [0,.28,.55,.714,.807,.886,.958,1]){
   const pts=[];
   for(const [x,z,,j] of ridges){
     const q=y<1?y+j*r(.67,1.19):1;
     const k=(1-y)**.86*r(.79,1.18);
     pts.push(place(p,width*(k*x+shear*q+twist*q*q),height*q,depth*(k*z+lean*q)));
   }
   if(last){
     for(let i=0;i<n;i++){
       const j=(i+1)%n,m=r(.83,1.19)*ridges[i][2];
       const c=blend(0x0c1226,0x374671,.78*y*y);
       const snow=ice&&y>.805&&r()<(.077+.503*smooth(.785,1,y))&&m>1;
       const rock=tint(c,m);
       const hoar=tint(0x8db3d9,min(m,.877)*r(.57,1));
       b.tri(last[i],last[j],pts[i],snow&&y>.81?hoar:rock,.048);
       if(y<1)b.tri(pts[i],pts[j],last[j],snow?tint(hoar,.82):tint(rock,r(.67,1.14)),.083);
     }
   }
   last=pts;
 }
}
export function* crags(land){
 const r=rng(39015),{route}=land,middle=route.at(station);
 // Several broken ranges leave a notch for the moon.
 for(let n=0;n<3;n++){
   const count=[51,39,31][n],radius=[729,496,339][n];
   let b=new Shape();
   for(let j=0;j<count;j++){
     const a=TAU*(j+r(-.4,.4))/count,d=radius*r(.916,1.122);
     const span=.16*d*r(.72,1.5);
     const base=place(middle,d*sin(a),-142,-cos(a)*(d+164));
     const gap=1-.55*smooth(.323,.056,abs(sin(a+.43)));
     const h=[.324,.266,.193][n]*d*gap*r(.33,1.42);
     peak(b,r,base,span,.78*span,142+h,true);
     for(let i=0;i<3;i++){
       const off=place(base,r(-.66,.66)*span,0,r(-.75,.63)*span);
       peak(b,r,off,r(.31,.76)*span,r(.23,.59)*span,133+h*r(.29,.94),true);
     }
     if(j%6===5||j===count-1){
       b.mesh(land.view.terrain,land.ground);b=new Shape();
       yield;
     }
   }
 }
 for(const k of [-1,1]){
   for(let s=-174;s<688;s+=42){
     const b=new Shape();
     for(let j=0;j<3;j++){
       const d=s+j*14,gap=windowed(99,165,345,411,d);
       const p=route.at(d),dist=r(69,121)+gap*(k<0?141:67);
       // Keep the mountain roots below the fog even where the
       // railway leaves the valley on the steep climb to orbit.
       p.y=0;
       const w=r(17,54);
       const base=place(p,dist*k,-117,0);
       const height=113+r(-32,62)*(1-.52*gap);
       peak(b,r,base,w,w*r(.77,1.45),height,true);
       for(let i=0;i<3;i++){
         const off=place(base,r(-.32,.32)*w,0,r(-.56,.61)*w);
         peak(b,r,off,w*r(.21,.63),w*r(.26,.86),height*r(.694,1.078),false);
       }
       if(!gap){
         const verge=place(p,r(29,46)*k,-118,0);
         peak(b,r,verge,r(8,18),r(8,17),r(78,131),false);
       }
     }
     b.mesh(land.view.terrain,land.ground);
     yield;
   }
 }
 const floor=new Shape();
 floor.quad(v(-940,-116,555),v(940,-116,555),v(940,-116,-1117),v(-940,-116,-1117),0x0a1024);
 floor.mesh(land.view.terrain,land.ground);
}

export function fogBank(land){
 const r=rng(9498),mist=[];
 const spindrift=[],gate=land.route.at(station);
 for(let j=0;j<26;j++){
   const a=TAU*j/26,d=r(18,34);
   spindrift.push({x:cos(a)*d,z:sin(a)*d,y:r(-11,3),w:r(10,32),n:r()});
 }
 for(let i=0;i<56;i++){
   const p=place(gate,-r(178,249),r(-12,33),r(-403,212));
   mist.push({p,w:r(76,204),h:r(5,17),a:r(.09,.26),f:r(),d:r(1,4.5),far:true});
 }
 for(let i=0;i<174;i++){
   const k=r.sign(),s=r(-67,532),q=r(21,144),h=r(-66,-26);
   const p=land.route.frame(s).xyz(k*q,h);
   mist.push({p,w:r(66,156),h:r(12,49),a:r(.12,.37),f:r(),d:r(.49,1.9)});
 }
 const pWorld=v(),pEye=v();
 return ({age,high},lights,steam)=>{
   const camera=land.view.camera,f=camera.projectionMatrix.elements;
   // A pressure wave spreads through the low cloud bank on the way
   // up and then again when the creature retreats into the ravine.
   const rise=age<12,dt=age-(rise?6.13:16.78);
   if(dt>0&&dt<3.41){
     for(const {x,y,z,w,n} of spindrift){
       const k=clamp((dt-.47*n)*.386),size=w*(.531+1.018*k),m=.576+1.34*k;
       const p=place(gate,(rise?-84:-111)+x*m,-32+y+15.3*k,z*m+(rise?11:26));
       steam.add(p,1.46*size,size,0x728ab8,.44*sin(k*Math.PI),n);
     }
   }
   for(const {p,w,h,a,f:seed,d,far} of mist){
     const distance=camera.position.distanceTo(p);
     const alpha=(far?smooth(374,237,distance):smooth(232,118,distance))*(1-high);
     if(alpha<.02)continue;
     // These cards always face the eye. Test their full projected extents
     // before taking a slot in the shared pool of steam and sparks.
     pWorld.set(p.x+d*(age-10),p.y+2*sin(.43*age+d),p.z);
     pEye.copy(pWorld).applyMatrix4(camera.matrixWorldInverse);
     if(pEye.z>=0||abs(pEye.x)>w*.5-pEye.z/f[0]||abs(pEye.y)>h*.5-pEye.z/f[5])continue;
     steam.add(pWorld,w,h,far?0x7791cd:0x456794,a*alpha,seed);
   }
 };
}
