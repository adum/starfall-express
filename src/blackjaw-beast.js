import {T,v,sin,cos,abs,clamp,smooth,mod,windowed,place,hash} from './math.js';
import {Shape} from './shape.js';
import {eye,lowerJaw,upperJaw,throat,sweep,horn,scute} from './blackjaw-skull.js';
import {axisHeight,station,reach,strike,retry,recoil} from './maw-line.js';

function neck(){
 const b=new Shape();
 const spine=[[-5,0,0,12],[-14,-.5,0,16],[-24,-4,0,17.83],[-33,-11,0,19.19],[-39,-21,0,19.56],
   [-43,-33,-2,21],[-47,-46,-5,24],[-51,-63,-13,28],[-62,-76,-18,32],[-83,-92,-20,36],[-92,-139,-30,39]];
 sweep(b,spine.map(([x,y,z,r])=>[x,y,z,r,0x1e2e46,.17]),20,.962);
 for(let i=1;i<8;i++){
   const [x,y,z,r]=spine[i];
   const a=.1+.197*i,dx=-sin(a),dy=cos(a);
   const q=place(v(x,y,z),dx*(r-2),dy*(r-2),0);
   horn(b,q,place(q,-9,9,0),place(q,-20-i,21-i*1.94,0),6,.731);
   // The side plates turn into wide blue-grey belly scales on the
   // inside of the bend, with a sliver of heat in each flexing seam.
   const belly=v(x-dx*r,y-dy*r,z);
   const down=v(-cos(a),-sin(a),0),front=v(-dx,-dy,0);
   const length=5.6+.66*i;
   scute(b,belly,down.clone().multiplyScalar(length),v(0,0,r*.588),front.clone().multiplyScalar(2.28),0x536587);
   for(let k of [-1,1]){
     const edge=v(x-dx*r*.681,y-dy*r*.681,z+r*.683*k);
     const span=down.clone().multiplyScalar(length*1.31);
     const width=front.clone().multiplyScalar(-.429*r);width.z=.341*r*k;
     const peak=front.clone().multiplyScalar(2.67);peak.z=2.416*k;
     scute(b,edge,span,width,peak,i%2?0x30476b:0x3c5370);
     const l=edge.clone().addScaledVector(peak,.55);
     const tip=l.clone().addScaledVector(down,-2.2).addScaledVector(width,.721);
     sweep(b,[[l.x,l.y,l.z,.06,0x7a301e,-.48],
       [(l.x+tip.x)*.5,(l.y+tip.y)*.5,(l.z+tip.z)*.5,.319,0xf75e1e,-.71],
       [tip.x,tip.y,tip.z,.02,0xff9314,-.61]],5,.78);
     const p=v(x,y,z+.88*r*k);
     horn(b,place(p,dx*.57*r,dy*.57*r,0),place(p,-9,11,k*4),place(p,-18-i,11-i*1.457,9*k),4.72,.913,i%2===0);
     for(let j=-1;j<=1;j++){
       const u=v(-cos(a)*9,-sin(a)*9,k*2.6);
       const w=v(dx*6.1,dy*6.1,-2.4*k*j);
       let center=place(p,j*dx*8.52,j*dy*8.52,k*(1.72-2.17*j*j));
       scute(b,center,u,w,v(-1.33,1.36,k*2.7),j?0x344461:0x426187);
     }
   }
 }
 return b;
}

// Positive rotations open both jaws. Hold the short fangs at the radius
// of the moving shield on both impacts, even when scrubbing through a bite.
export function ambush(t,wave=90){
 const step=(a,b)=>smooth(a,b,t),on=(a,b,c,d)=>windowed(a,b,c,d,t);
 const rise=step(4.82,8.24),prowl=step(6.73,10.64),dive=step(11.13,12.84);
 const balk=on(13.86,14.35,14.39,retry),release=step(15.58,16.17);
 const flee=step(15.48,17.88),sink=step(16.64,18.64);
 const haunch=on(9.69,11.19,11.27,12.38);
 const near=on(5.74,7.41,10.24,12.54);
 const lunge=on(9.68,11.88,12.71,strike);
 const snarl=on(15.33,15.76,16.54,17.41);
 const rear=on(15.93,16.47,16.62,17.64);
 const grind=on(13.19,13.31,13.74,14.06)+on(14.69,14.8,15.26,15.48);
 const bounce=abs(recoil(t,strike)+.67*recoil(t,retry));
 const greet=windowed(0,.18,.37,1.04,wave);
 const flush=on(5.65,7.15,16.79,17.97);
 const x=-reach-90+25*rise+27*prowl-6*haunch+38*dive-.834*balk-.36*bounce
   -.098*grind*sin(43*t)-9*release-95*flee;
 const y=axisHeight-139*(1-rise)+near*(5+3.23*sin(2.094*t))+haunch*10.5+.799*balk
   +13.2*rear-140*sink;
 const z=11.75*near+12*(1-rise)+5.7*haunch-5.84*step(13.15,15.51)+grind*.54*sin(t*16.32)+33.2*flee;
 // Tip the head as it sizes up the train and shake the jaw free only
 // after the lower fangs have cleared the underside of the track.
 const toss=on(16.01,16.29,16.93,17.55);
 const yaw=-.357*near-.092*haunch+.77*flee+.194*toss*sin(12.81*(t-16));
 const roll=.071*near*cos(2.22*t)+.163*toss*cos(12.81*(t-16));
 const rest=-.061*(1-step(9.46,10.76)+sink);
 const pitch=.044*sin(t*2.46)*near+.137*haunch+.166*rear-.411*sink;
 const open=rest+.048*near+.393*lunge+.196*balk+.031*bounce+.003*grind*(1+sin(41*t))+.379*snarl;
 const blink=on(8.95,9.052,9.132,9.277)+.51*on(13.19,13.261,13.291,13.424)+.36*on(14.69,14.76,14.811,14.963);
 const widen=clamp((1-.49*grind-.96*blink-.68*greet+.27*snarl)*step(5.94,6.45),.029,1.37);
 return {x,y,z,yaw,roll,top:open*.786+pitch,bottom:-open*1.195+pitch,widen,flush,greet,grind,
   flame:clamp(1.76*open+.093*near+.3*grind+.39*greet),retreat:flee,awake:t>4.32&&t<18.96};
}

export function* beast(land){
 const root=new T.Group(),{surface}=land.view;
 root.userData.mobile=true;
 land.ground.add(root);
 const origin=land.route.at(station);
 const body=neck().mesh(surface,root);
 yield;
 throat().mesh(surface,root);
 const upper=upperJaw().mesh(surface,root);
 yield;
 const lower=lowerJaw().mesh(surface,root);
 const eyes=[],spots=[];
 for(const k of [-1,1]){
   const iris=eye(k).mesh(surface,upper);
   iris.position.set(6.1,14.189,k*14.72);
   iris.rotation.set(0,k*.217,-.231,'YXZ');
   eyes.push(iris);
   spots.push({node:iris,radius:10});
 }
 spots.push({node:root,radius:18});
 for(const jaw of [upper,lower]){
   const snout=new T.Object3D();
   snout.position.set(25,jaw===upper?12:-9,0);
   jaw.add(snout);spots.push({node:snout,radius:15});
 }
 let pose;
 const update=({age:t,wave})=>{
   const a=pose=ambush(t,wave);
   root.visible=a.awake;
   if(!a.awake)return a;
   root.position.copy(place(origin,a.x,a.y,a.z));
   root.rotation.set(a.roll,a.yaw,0,'YXZ');
   body.rotation.z=.079*sin(1.78*t)+.137*a.retreat;
   body.rotation.y=-.057*sin(2.81*t)-.211*a.retreat;
   upper.rotation.z=a.top;
   lower.rotation.z=a.bottom;
   for(const iris of eyes){
     iris.scale.y=a.widen;
     iris.rotation.z=-.186-.157*a.grind+.14*a.greet;
   }
   if(a.flush>.24)land.view.keeperTarget=spots;
   return a;
 };
 const effects=({age:t},lights,steam)=>{
   if(!root.visible||!pose)return;
   const {widen,flush,flame,greet,grind}=pose;
   const huff=windowed(7.73,8.06,8.24,8.8,t)+windowed(9.31,9.51,9.71,10.24,t)+.83*grind+
     windowed(15.69,15.98,16.58,17.17,t)+greet;
   for(const eye of eyes){
     const k=Math.sign(eye.position.z);
     const p=eye.localToWorld(v(0,.23,k*2.16));
     lights.add(p,23,11,0xff5505,flush*widen*.36);
     lights.add(p,32,2.78,0xff8214,flush*widen*(.16+.61*greet));
     if(huff>.008){
       const nose=upper.localToWorld(v(38.97,14.58,k*9.94));
       lights.add(nose,6.97,5.25,0xff6e13,huff*.833);
       for(let j=0;j<13;j++){
         const age=mod(t+j*.059,.767),n=hash(j,k);
         const d=age*18;
         const point=place(nose,d*(.81+.419*n),d*(.218+age*.483)+n-.5,k*d*(.426+.496*n));
         const w=1.5+age*(9.517+5.227*n);
         steam.add(point,w,w*.863,age<.139?0xffb260:0xb4c2df,huff*.348*smooth(.75,.094,age),n);
       }
     }
   }
   if(flame>.09){
     const p=root.localToWorld(v(10,0,0));
     lights.add(p,24,21,0xff560b,flame*.46*flush);
     for(let j=0;j<47;j++){
       const n=hash(j,6),age=mod(t*1.193+hash(j,3),1);
       const ash=root.localToWorld(v(6+age*(16+9*n),3.61*sin(j*9.64)+age*age*13,10*(n-.5)+age*4*cos(j)));
       const w=.28+.74*n;
       lights.add(ash,w,w*(.75+1.41*age),0xffb434,flame*sin(Math.PI*age)*flush,.24);
     }
   }
 };
 return {root,upper,lower,update,effects};
}
