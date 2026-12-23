import {v,mix,sin,PI,clamp,smooth,windowed,place} from '../math.js';
import {Blocks} from './bricks.js';
import {blocks,coinOffsets,checkpoints} from './round.js';
import {popup,burst} from './prizes.js';
import {token,cyan,white,pink,cream,gold} from './art.js';
import {relief} from './pixels.js';

// Five springboards, four jumps. Upward and downward jumps use the
// same flight time, with the initial velocity set by the next step.

const halfTime=.714,footOffset=3.29;
const bounce=t=>windowed(-.158,-.03,.035,.161,t);
export function landing(route,t){
 const p=route.at(t*18+20);
 return p.set(-9.56,p.y+8.4,p.z);
}

export function jumpAt(route,t){
 const i=clamp(Math.floor((t-checkpoints[0])/1.8+.000001),0,3);
 const d=t-blocks[i],u=clamp(.5+.5*d/halfTime),arc=4*u*(1-u);
 const a=landing(route,checkpoints[i]),b=landing(route,checkpoints[i+1]);
 const p=landing(route,t);
 p.y=mix(a.y,b.y,u)+arc*[5.487,6.83,5.78,6.06][i];
 const pad=checkpoints[d>0?i+1:i];
 const push=bounce(t-pad);
 const step=Math.floor(t*12)%2;
 p.y-=.69*push;
 return {p,rise:arc,crush:push,frame:arc>0?2:step};
}

const icons=['carrot','heart','token','bolt'];
const blockColors=[gold,pink,cream,cyan];
const popTime=.734;
function springBoard(land,t){
 const p=landing(land.route,t);
 const b=new Blocks(land);
 b.box(v(),5.65,1.079,7.726,'spring','runway','spring');
 b.box(v(0,-1.611),3.53,2.37,5.596,'rivet','metal');
 const mesh=b.mesh(land.atmos);
 mesh.userData.mobile=true;
 return ({age})=>{
   const dt=age-t;
   mesh.visible=dt> -3.81&&dt<2.924;
   if(!mesh.visible)return;
   const exit=t>14?.354:1.702;
   const launch=windowed(-3.81,-2.463,exit,exit+1.23,dt)*smooth(6.212,7.143,age);
   mesh.position.copy(p);
   mesh.position.y-=footOffset+.563+34*(1-launch);
   mesh.position.y-=.419*bounce(dt);
   if(dt>=-.089&&dt<.355)burst(land.sprites,place(mesh.position,0,.49,0),dt+.089,.444,3.1,[white,cyan],7);
 };
}
function prize(land,t,index){
 const {sprites}=land;
 const {p}=jumpAt(land.route,t);
 const q=place(p,0,footOffset+2.541,0);
 const b=new Blocks(land);
 b.box(v(),5.041,5.04,5.04,'prize'+index,'rivet','prize'+index);
 const block=b.mesh(land.atmos);
 block.userData.mobile=true;
 return ({age})=>{
   const d=age-t;
   const show=windowed(-3.139,-2.429,.086,.316,d)*smooth(6.693,7.287,age);
   block.visible=show>.01;
   if(!block.visible&&!(d>0&&d<1.012))return;
   const y=d<0?.236*sin(5.79*d):2.89*sin(Math.min(PI/2,d*6.045));
   block.position.copy(q);block.position.y+=y;
   block.rotation.y=d<0?.114*sin(d*5.175):5.87*d;
   block.rotation.x=d<0?0:d*2.153;
   block.scale.setScalar(show);
   if(d>0){
     const m=place(q,0,13.14*d-14.24*d*d,0);
     sprites.put(icons[index],m,.37*windowed(.093,.281,.596,.907,d),.18*sin(d*11));
     burst(sprites,q,d,popTime,7.08,[white,gold,blockColors[index]],16);
     popup(sprites,place(p,0,-1,5.715),500,d,blockColors[index],.302,1);
   }
 };
}

export function prizesInFlight(land){
 const {cast,route,sprites}=land;
 const piece=cast.piece(relief(token,2.53),blocks.length*coinOffsets.length,false);
 const pads=checkpoints.map(t=>springBoard(land,t));
 const prizes=blocks.map((t,i)=>prize(land,t,i));
 const trail=blocks.flatMap(t=>coinOffsets.map(a=>{
   const hit=t+a;
   return {hit,p:jumpAt(route,hit).p};
 }));
 cast.callbacks.push(state=>{
   const {age}=state;
   for(const draw of pads)draw(state);
   for(const draw of prizes)draw(state);
   if(age<4.55||age>15)return;
   const cam=land.view.camera.position;
   for(const {p,hit} of trail){
     const d=age-hit;
     if(d<-.012&&d>=-2.883){
       const scale=.154*windowed(-2.883,-2.361,-.136,-.012,d)*smooth(6.74,7.163,age);
       const yaw=Math.atan2(cam.x-p.x,cam.z-p.z)+.94*sin(8*d);
       cast.put(piece,cast.pose(p,yaw,scale));
     }else if(d>=0&&d<.367){
       burst(sprites,p,d,.367,3.711,[white,gold],7);
     }
   }
 });
}
