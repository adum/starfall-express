import {T,v,place,sin,cos,PI,TAU,mod,clamp,smooth,windowed} from '../math.js';
import {Shape} from '../shape.js';
import {relief,Pixels} from './pixels.js';
import {carapace,crown,pupil,wink,finger,knuckle,reelFrames} from './regalia.js';
import {sun,cyan,cream,white,red,ink,melon,pink,rose,gold} from './art.js';
import {strikes,jackpot,reels} from './round.js';
import {sortie} from './sortie.js';
import {burst} from './prizes.js';

export function kingAt(t){
 const distance=1-smooth(18.672,19.761,t);
 const split=smooth(jackpot+.051,jackpot+.594,t);
 const beat=windowed(0,.038,.076,.233,mod(t-strikes[0],.3))*Number(t>=strikes[0]&&t<jackpot+.3);
 const x=-6.55+6.758*sin(t*2.821)+distance*5.7;
 const y=24.53+1.584*cos(t*4.491)+147*distance+.427*beat;
 const z=-453.4-66*distance-1.986*beat-3.58*sin(t*3.68);
 const size=(.667-.318*distance)*(1-split);
 const yaw=.094+.078*sin(3.737*t);
 const roll=.063*sin(t*5.961)+.023*beat;
 const center=v(x,y,z);
 const matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(.127,yaw,roll,'YXZ'));
 matrix.scale(v(size,size,size)).setPosition(center);
 return {size,matrix,center,beat,split};
}
const reelPosition=i=>v((i-1)*14,-8,1.251);

export function armAt(t,side){
 const a=t*4.519+side*1.447;
 const ready=smooth(18.738,19.633,t);
 const pull=1-ready+smooth(jackpot-.176,jackpot+.316,t)*.83;
 const catchUp=sin(a*1.492);
 const shoulder=v(side*24,-3,-8.1);
 const elbow=v(side*(39.48+3.28*cos(a)-8.32*pull),-9.42+4.13*sin(a),-9.42-3.64*cos(a));
 const wrist=v(side*(53.92+3.45*catchUp-14.53*pull),1.4+7.39*sin(a)-4.63*pull,6.81+4.674*cos(a));
 const tilt=side*(.191+.263*sin(a+.89));
 const grip=smooth(-.71,.926,cos(a*1.76));
 return {shoulder,elbow,wrist,tilt,grip};
}

// Nine shots stop the reels from right to left. The tenth one hits
// the jewel. Store contact points on the actual articulated model.
export function lockOn(hit,index){
 const {matrix}=kingAt(hit);
 let p;
 if(index===9)p=v(0,26.82,3.96);
 else if(index%3===2)p=reelPosition(2-Math.floor(index/3));
 else if(index===1||index===7)p=v(index===1?20:-20,7.23,1.22);
 else p=armAt(hit,index===3||index===6?-1:1).wrist.add(v(0,0,3.63));
 return {hit,p:p.applyMatrix4(matrix),pair:true};
}

function sleeve(){
 const b=new Shape();
 b.block(v(0,0,.5),6.57,6.57,1,ink,-1);
 for(let i=0;i<4;i++){
   const z=.131+.25*i;
   b.block(v(0,0,z),8.11,8.11,.199,0x4424a8,-.923);
   b.block(v(0,0,z-.056),8.467,8.467,.057,i%2?0x9554ff:cyan,-.963);
 }
 return b;
}

function digit(cast,hinge,meshes,grip,side){
 const open=side*(.031-.456*grip);
 const base=cast.pose(v(side*2.3),0,1,0,open,hinge).clone();
 cast.stamp(meshes[side>0?1:0],base,v(4.736*side,10.291,-.86),0,1.083);
}
function limbs(cast){
 const limb=cast.piece(sleeve(),4,false);
 const joint=cast.piece(relief(knuckle,4),6,false);
 const talons=[finger,new Pixels(finger.w,finger.h).add(finger,0,0,true)]
   .map(claw=>cast.piece(relief(claw,5.165),2,false));
 const foot=new Shape();
 foot.block(v(0,-3),4,6.85,5,rose,-1);
 foot.block(v(0,-1.34),4.65,1.344,5.82,sun,-1);
 foot.block(v(-.886,-7.028),4.86,2.75,5.85,red,-1);
 foot.block(v(-2.066,-9.321),3.25,3.12,4.17,melon,-1);
 foot.block(v(-2.03,-11.572),2.187,2.16,3.162,cream,-1);
 const spur=cast.piece(foot,6,false);
 return (t,matrix)=>{
   for(let s of [-1,1]){
     const {elbow,wrist,shoulder,tilt,grip}=armAt(t,s);
     cast.span(limb,matrix,shoulder,elbow);
     cast.span(limb,matrix,elbow,wrist);
     const hinge=cast.pose(wrist,0,1,0,tilt,matrix).clone();
     digit(cast,hinge,talons,grip,-1);
     digit(cast,hinge,talons,grip,1);
     cast.stamp(joint,matrix,place(shoulder,0,0,6.11),0,.853);
     cast.stamp(joint,matrix,place(elbow,0,0,5.19),0,.842);
     cast.stamp(joint,hinge,v(0,0,2.88),0,1.113);
     for(let i=0;i<3;i++){
       const leg=v(s*(18.564+4.683*i),-15.22+i*3.742,-6.43);
       const swing=.417*sin(i*1.773+t*9.17);
       cast.stamp(spur,matrix,leg,s>0?PI:0,1.283,0,-.372-.315*i+s*swing);
     }
   }
 };
}

// Small cards cropped to the reel window keep the rolling digits
// behind the brass mask, including in a paused frame.
function spinReels(sprites,frame,t){
 const {matrix,size}=frame;
 const x=v().setFromMatrixColumn(matrix,0).normalize();
 const y=v().setFromMatrixColumn(matrix,1).normalize();
 for(let j=0;j<3;j++){
   const d=t-reels[j];
   const scroll=Math.min(0,d);
   const cell=mod(Math.floor((scroll*6.74-scroll*scroll*1.11)*reelFrames),reelFrames*4);
   const k=size*(1+.143*windowed(0,.047,.102,.259,d));
   const p=reelPosition(j).applyMatrix4(matrix);
   sprites.put('reel'+cell,p,k,0,1,white,x,y);
   if(d>=0&&d<.547)burst(sprites,p,d,.547,6.15,[cream,sun,gold],11);
 }
}

export function* king(land,shots){
 const {cast,sprites}=land;
 const shell=cast.piece(relief(carapace(),11),1,false);
 const tiara=cast.piece(relief(crown,4),1,false);
 const eye=cast.piece(relief(pupil,2.1),1,false);
 const joy=cast.piece(relief(wink,2.1),1,false);
 yield;
 const arms=limbs(cast);
 const hits=strikes.map(lockOn);
 shots.push(...hits);
 cast.callbacks.push(({age:t,wave})=>{
   if(t<18.656||t>=jackpot+.593)return;
   const frame=kingAt(t);
   const {size,matrix,center,beat,split}=frame;
   const crownY=27.89+beat*1.564+24.61*split;
   cast.put(shell,matrix);
   cast.stamp(tiara,matrix,v(0,crownY,2.782),0,1,0,.052*sin(t*5.48));
   arms(t,matrix);
   spinReels(sprites,frame,t);
   const smile=t>jackpot-.194||wave<.591;
   const x=clamp((sortie(land.route,t).seat.x-center.x)*.196,-4.23,4.23);
   const dart=smile?0:x;
   cast.stamp(smile?joy:eye,matrix,v(dart,8.225,2.478),0,v(1.1,1-.193*beat,1));
   for(let j=0;j<9;j++){
     const a=TAU*j/9;
     const p=v(18.45*sin(a),crownY+9.18*cos(a),3.776).applyMatrix4(matrix);
     const k=(.435+.427*cos(11.21*t+j*3.492))*size;
     sprites.put('spark',p,k,0,1,cream);
   }
   for(const {hit,p} of hits){
     const d=t-hit;
     if(d>=0&&d<.459)burst(sprites,p,d,.459,5.117,[pink,white,cyan,sun],13);
   }
 });
}
