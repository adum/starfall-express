import {T,v,sin,TAU,smooth,hash,windowed} from './math.js';
import {Shape} from './shape.js';


function dove(){
 const b=new Shape();
 b.orb(v(),.194,.221,.467,0xf4f5ff,7,4,-.31,false);
 b.orb(v(0,.155,.323),.175,.163,.194,0xffffff,6,4,-.32);
 b.rod(v(0,.147,.459),v(0,.134,.657),.068,0xffb125,5,-.357,.006);
 b.tri(v(-.144,0,-.136),v(-.253,.052,-.849),v(.313,.052,-.817),0xd4e1ee,-.29);
 return b;
}
function wing(k){
 const b=new Shape();
 const p=(x,y,z)=>v(k*x,y,z);
 b.quad(p(.04,0,.29),p(.64,.156,.217),p(.882,.103,-.257),p(.106,.021,-.324),0xffffff,-.39);
 for(let i=0;i<4;i++){
   const z=.217-.116*i;
   b.tri(p(.626,.136,.23),p(1.32-.053*i,.059,z-.293),p(.663,.134,z-.132),i===0?0xffffff:0xd6e2fd,-.343);
 }
 return b;
}

// A wave sounds the castle horns and sends a flock from the road ahead
// across the railway. The roost is chosen at the instant of the greeting.
export function doves({land,cast,local,plan,town}){
 const targets=[];
 for(const [x,y,z,radius] of [[0,9,0,18],[0,52,-63,47],[-44,17,-14,29],[44,17,-14,29],[-95,11,-10,26],[95,11,-10,26]]){
   const node=new T.Object3D();
   node.position.set(x,y,z);town.add(node);
   targets.push({node,radius});
 }
 const {batch,stamp}=cast,body=batch(dove(),52),wings=[batch(wing(-1),52),batch(wing(1),52)];
 function flock(start,time,sign,count){
   if(time<0||time>6.141)return;
   for(let i=0;i<count;i++){
     const n=hash(i,plan.seed,3),h=hash(i,plan.seed,4),a=time-n*.594;
     if(a<0)continue;
     const phase=i+a*(14.82+2.152*h);
     const x=start.x+(n-.5)*17+sign*(a*(6+4.86*n)+.8*a*a+4*h);
     const z=start.z+(h-.5)*10+a*(13+8*h);
     const y=start.y+2*h+Math.sqrt(a)*(11.329+8*n)+a*a*1.286+sin(a*2.18+i)*1.619;
     const size=(.783+.355*h)*windowed(0,.166,4.783,5.332,a);
     if(size<.001||!cast.visible(x,y,z,2))continue;
     const yaw=sign*(.416+.313*n),pitch=-.697+.35*smooth(0,1.7,a),bank=.29*sin(2.46*a+n*TAU);
     stamp(body,x,y,z,yaw,pitch,bank,size);
     for(let k of [-1,1]){
       const flap=.293+.86*sin(phase);
       stamp(wings[k<0?0:1],x,y,z,yaw,pitch,bank+flap*k,size);
     }
   }
 }
 return ({age:t,wave})=>{
   if(t<23.7)land.view.keeperTarget=targets;
   if(wave>5.719)flock(v(-17,26,1),t-plan.birds,1,13);
   if(wave>=0&&wave<6.231){
     const at=t-wave;
     const s=at*18;
     const origin=local(land.route.frame(s+51).xyz(-26,5));
     flock(at>13&&at<23?v(at>18?29:-21,21,4):origin,wave,at>18?-1:1,29);
   }
   return windowed(.081,.351,1.118,1.941,wave);
 };
}
