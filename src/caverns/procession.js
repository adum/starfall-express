import {T,v,turn,place,PI,TAU,sin,cos,abs,max,windowed} from '../math.js';
import {Shape} from '../shape.js';
import {site,lathe,brass,wick,amethyst} from './kit.js';
import {bell} from './caps.js';
import {festoon} from './timber.js';
import {invocation,awakening} from './cues.js';

const colors=[0x312b82,0x9b284d,0x25757a],silk=[0x827bff,0xeb8048,0x63eabb];
const indigo=0x28203a,jade=0x214456,gold=0xcb8735,plum=0x572351,bronze=0x984829;
function pilgrim(i){
 const b=new Shape();
 lathe(b,v(),[[0,.744,indigo],[.163,.702,gold,.263],[.763,.477,colors[i]],[1.396,.441,colors[i]],[1.554,.627,silk[i]]],9,.039);
 b.orb(v(0,1.719),.517,.507,.519,0x271630,10,6,.241);
 for(const s of [-1,1]){
   b.orb(v(.191*s,1.776,.489),.06,.097,.047,wick,5,4,-.936);
   b.rod(v(0,.407,.643),v(.39*s,1.323,.368),.042,gold,5,.514);
 }
 bell(b,v(0,2.354),1.075,i===1?.917:.716,colors[i],silk[i],i,0,.059);
 b.orb(v(.044,3.062),.13,.196,.134,silk[i],6,4,-.697);
 return b;
}
function hands(){
 const b=new Shape();
 for(let k of [-1,1]){
   b.rod(v(k*.341,-.004,0),v(k*.541,-.418,.374),.127,0x9466aa,6,.463,.164);
   b.rod(v(k*.541,-.418,.374),v(k*.271,-.259,.737),.104,0xe5c09e,6,.227,.078);
 }
 b.cyl(v(0,-.192,.793),.18,.24,brass,9,.418,.373);
 b.orb(v(0,.044,.791),.189,.329,.197,0xffcc65,8,5,-.94);
 b.orb(v(-.023,.282,.768),.075,.178,.08,0xff7a23,6,4,-.862);
 return b;
}

function sanctuarySteps(land,side){
 const b=new Shape(),{at,p,yaw}=site(land,351,side*28.274);
 lathe(b,v(),[
   [-3,15.711,jade],[-1.03,15.544,indigo],[-.614,15.69,brass,.434],[-.472,15.371,plum,.417],
   [.066,15.435,indigo],[.124,15.392,wick,-.734],[.341,15.212,jade,.348],[.342,11.251,jade,.364],
   [.773,11.067,bronze,.37],[1.179,10.579,indigo],[1.438,10.213,gold,.577],[1.945,10.217,jade],
   [2.524,9.977,jade],[2.628,9.991,amethyst,-.631],[2.913,9.828,indigo],[2.914,5.43,indigo],
   [3.761,5.107,gold,.477],[4.147,4.736,jade],[7.09,4.3,plum],[7.415,4.718,brass,.62],
   [7.831,4.729,jade,.264],[7.846,.082,jade,.297]
 ],44);
 for(let j=0;j<36;j++){
   const a=j*TAU/36;
   b.orb(turn(v(15.528,-.281),a),.189,.317,.206,j%2?wick:amethyst,6,5,-.792);
   b.rod(turn(v(5,3.919),a),turn(v(4.297,6.964),a+.346),.164,gold,6,.541);
 }
 // Ceremonial pipes with hollow rims. Each one is a different length.
 for(let j=-5;j<=5;j++){
   const h=3.161+13.613*(.5+.5*cos(j*PI*.194));
   const pt=v(j*.684,7.714,abs(j)*.328-.814);
   b.cyl(place(pt,0,h/2,0),.321,h,j%2?gold:bronze,11,.63,.369);
   for(const y of [.429,h-.67,h]){
     b.cyl(place(pt,0,y,0),.397,.182,y===h?wick:brass,9,y===h?-.753:.613);
   }
   b.cyl(place(pt,0,h+.117,0),.331,.076,indigo,9);
 }
 const stage=b.mesh(land.view.surface,land.ground);
 stage.position.copy(p);stage.rotation.y=yaw;
 return {at,p,yaw};
}

// A folded silk hanging. The three seeds on the robes are embroidered
// here at the scale of the cavern. The pleats run through the goldwork.
function banner(land,s,side,x,h,scale,c){
 const {at}=site(land,s,x*side,h,-side*.436);
 const b=new Shape();
 const cloth=(x,y,z=0)=>at(scale*(x+.092*sin(y)),scale*(-y+.58*abs(x)*y*.117),
   scale*(.194*cos(4.732*x+y*.13)+.257*sin(y*.842)+z));
 for(let i=0;i<16;i++)for(let j=0;j<18;j++){
   const x=(i-8)/4,y=j*.5;
   const ink=(i===0||i===15||j===1||j===16)?gold:j===0?bronze:c;
   b.quad(cloth(x,y),cloth(x+.25,y),cloth(x+.25,y+.5),cloth(x,y+.5),ink,.157);
 }
 const stitch=(x,y)=>cloth(x,y,.081);
 for(const k of [-1,1]){
   for(let i=0;i<20;i++){
     const v=i=>stitch(k*1.463*sin(i*PI/20),1.39+i*.314);
     b.rod(v(i),v(i+1),.052*scale,brass,5,.449);
   }
   const p=at(k*1.756*scale,0,0);
   b.rod(p,place(p,0,61,0),.057,bronze,6,.411);
   b.orb(at(k*2.432*scale,0,0),.181*scale,.271*scale,.185*scale,wick,7,4,-.684);
 }
 b.rod(at(-2.47*scale,0,0),at(2.47*scale,0,0),.138*scale,brass,8,.567);
 for(const k of [-1,0,1]){
   const x=k*.633,y=k?4.793:3.582;
   const a=stitch(x,y-1),d=stitch(x,y+.546);
   for(const j of [-1,1]){
     const q=stitch(x+j*.357,y);
     b.tri(a,q,d,j<0?wick:gold,j<0?-.657:.476);
   }
   const p=cloth(k*1.296,8.949),q=place(p,0,-scale*(k?.576:1.27),0);
   b.rod(p,q,.041*scale,brass,6,.364);
   b.orb(q,.128*scale,.237*scale,.132*scale,k?brass:wick,8,4,-.691);
 }
 b.mesh(land.view.surface,land.ground);
}

// In each concentric procession the outer line travels with the
// water and the inner line against it. Their bow passes around the ring
// as a canon. The lantern is held level by a second joint through the bow.
export function salute(t,phase,hears){
 const cue=invocation+phase*.961;
 const rise=windowed(cue-.552,cue+.209,cue+.624,cue+1.227,t);
 const answer=windowed(awakening+phase*.747,awakening+.698+phase*.73,20.652,21.321,t);
 return max(rise,answer,hears);
}

export function* procession(land){
 const cast=land.cast;
 const forms=colors.map((_,i)=>cast.piece(pilgrim(i),[82,58,38][i],false));
 const candles=cast.piece(hands(),176,false);
 const root=new T.Matrix4();
 function pilgrimPose(p,yaw,k,id,bow,lift,stride){
   const hip=p.clone();hip.y+=.087*abs(stride);
   root.copy(cast.pose(hip,yaw,v(k,k*(1-.23*bow),k),.268*bow,.073*stride));
   cast.put(forms[id],root);
   cast.stamp(candles,root,v(0,1.341+.604*lift,.071),0,1,-lift*1.163);
 }
 for(const side of [-1,1]){
   const stage=sanctuarySteps(land,side);
   banner(land,339,side,18.567,25.379,1.62,0x6a173e);
   banner(land,373,side,19.662,24.918,1.72,0x293067);
   banner(land,401,side,15.1,20.339,1.265,0x6a173e);
   for(const [n,r,h,id,dir] of [[32,13.646,.348,0,-1],[20,8.337,2.916,1,1],[10,4,7.86,2,-1]]){
     cast.callbacks.push(({s,age:t,wave})=>{
       if(s<198||s>396)return;
       for(let i=0;i<n;i++){
         const f=i/n,a=f*TAU+side*dir*t*1.689/r;
         const p=stage.at(r*cos(a),h,r*sin(a));
         const reply=windowed(.077,.54,1.13,2.297,wave-.348*f);
         const rise=salute(t,side===1?f:1-f,reply);
         const bow=.5-.5*cos(t*PI/1.2+i*.681+id);
         const yaw=stage.yaw-a+(side*dir<0?PI:0)-side*.393;
         const stride=sin(t*7.89+i*.687);
         pilgrimPose(p,yaw,.913+.044*cos(i*33),id,bow*(1-rise),rise,stride);
       }
     });
   }
   yield;
 }
 // On the far bank a final chorus faces the shrine from either side
 // of the rail. They kneel in sequence when the train crosses the sill.
 for(const k of [-1,1]){
   const b=new Shape(),{at,yaw}=site(land,414,k*16.934);
   for(let tier=0;tier<2;tier++){
     const y=1.21+tier*2.24;
     b.block(at(k*tier*3.471,(y-3)/2),4.014,y+3,37,indigo,.351,yaw);
     b.block(at(k*(tier*3.471-1.978),y-.46),.198,.27,37.12,gold,.417,yaw);
     for(const z of [-17.4,17.4])b.cyl(at(k*tier*3.471,y+3.21,z),.296,7.222,brass,8,.538);
     if(tier)festoon(b,at(k*3.471,y+6.729,17.4),at(k*3.471,y+6.729,-17.4),2.866,16,amethyst,1.054);
   }
   b.mesh(land.view.surface,land.ground);
   cast.callbacks.push(({s,age:t,wave})=>{
     if(s<246||s>457)return;
     for(let tier=0;tier<2;tier++)for(let i=0;i<13;i++){
       const z=15.687-i*2.593;
       const p=at(k*tier*3.471,1.217+tier*2.24,z);
       const phase=t-21.176-.103*i-.276*tier;
       const bow=windowed(.018,.718,.996,1.738,phase);
       const rise=max(windowed(1,1.713,3.544,4.551,phase),windowed(.04,.36,1.34,2.1,wave));
       pilgrimPose(p,yaw-k*.84,1.106,(i+tier)%3,bow,rise,0);
     }
   });
   yield;
 }
}
