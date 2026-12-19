import {v,TAU,axisY,sin,cos} from '../../math.js';
import {Shape} from '../../shape.js';
import {lathe,arc,steps,tube,pose,both} from '../form.js';
import {badge} from '../type.js';
import {child} from '../tailor.js';
import {gold,lemon,honey,marine,cobalt,ink,pearl,aqua,turquoise,dusk} from '../kit.js';

export const sunset=0xff8226,amber=0xffb821,nectar=0xffe286,fur=0xffefb0,velvet=0x2b2664;

export function frock(){
 const b=new Shape();
 // Flared coat over a small striped abdomen. The furry collar lies over
 // the shoulders so the seams stay hidden even when Sol looks down.
 lathe(b,v(),[
   [-2.624,.018],[-2.459,.496,sunset],[-2.216,.788,amber],
   [-2.079,.933,velvet],[-1.858,1.052,amber],[-1.604,1.104,velvet],
   [-1.846,1.53,marine],[-1.814,1.633,gold],[-1.591,1.596,cobalt],
   [-1.543,1.549,honey],[-1.177,1.501,marine],[-.477,1.491,cobalt],
   [.38,1.624,cobalt],[.771,1.691,marine],[1.16,1.383,marine],[1.397,.03,ink]
 ],28);
 for(const j of both){
   const lapel=arc(v(1.372*j,.846,.721),v(.917*j,.143,1.272),
     v(.678*j,.041,1.424),v(.216*j,-.666,1.484));
   tube(b,steps(10,lapel),.078,gold,.635,7);
   b.rod(v(.247*j,.214,1.535),v(.812*j,.209,1.438),.11,turquoise,7,.53,.347);
   for(let i=0;i<3;i++){
     const p=v(.487*j,-.623-i*.312,1.414);
     b.orb(p,.09,.098,.096,honey,8,4,.681);
   }
 }
 b.orb(v(0,.209,1.577),.368,.346,.189,marine,13,7,.573);
 badge(b,v(0,.216,1.772),.319,lemon,aqua);
 for(let i=0;i<17;i++){
   const a=TAU*i/17,r=1.641-.083*cos(3*a);
   b.orb(v(r*sin(a),1.091-.118*cos(3*a),r*cos(a)),
     .499,.467+.154*sin(i*4.24),.431,i%3?fur:nectar,10,6,.318,true,.862);
 }
 return b;
}

// The ground mark and a rotating set of lights locate the dispatcher
// even though the six hands, wings and little feet never touch the deck.
export function dais(station,center){
 const b=new Shape(),signal=new Shape();
 lathe(b,v(),[
   [0,.01],[.011,2.772,ink],[.148,3.017,marine],[.226,3.016,turquoise,-.859],
   [.32,2.861,cobalt],[.411,2.797,gold],[.424,2.557,pearl],
   [.297,2.311,dusk],[.287,.012,marine]
 ],32);
 for(let i=0;i<2;i++)b.hoop(v(0,.296),axisY,1.369+i*.769,.038,aqua,31,5,-.799);
 for(let j=0;j<6;j++){
   for(let i=0;i<3;i++){
     const a=TAU*j/6+.111*i;
     const p=v(1.799*sin(a),.346,1.799*cos(a)),r=.14-i*.027;
     signal.orb(p,r,.072,r,i?honey:lemon,8,4,-.862);
   }
 }
 const foot=pose(v(center.x,1.059,center.z));
 const mark=station.batch(b,1,{far:124,shadow:42,mirror:33});
 const circle=station.batch(signal,1,{far:73,shadow:0,mirror:0});
 return ({t,hello})=>{
   mark(foot);
   circle(child(foot,v(),t*1.923+hello*.552));
 };
}
