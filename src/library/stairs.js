import {v,place,axisX,PI,TAU,sin,cos,clamp,windowed,abs,mod,smooth} from '../math.js';
import {Shape} from '../shape.js';
import {aisle,story,star,tube,cedar,wood,brass,gold,mahogany,ink,peacock,ruby,vellum,paper,target} from './kit.js';
import {radius} from './halls.js';
import {closed} from './bindery.js';

const pitch=.471,span=1.316,step=.837,firstRung=.851,wheelRadius=.473;

// Opposite paws advance together. Hold on a rung for one beat, then
// clear the next rung and land on the second, keeping the body moving.
export function foothold(stride,side,hand){
 const beat=mod(stride+(side===hand?1:0),2);
 const t=smooth(1,2,beat);
 const rung=stride-beat+(hand>0?3:0)+2*t;
 return {y:firstRung+rung*step+(hand>0?.145:.219),lift:sin(PI*t)};
}
export const ladders=[
 // station of the rail, side of the aisle, storeys, rider
 [14,-1,1,0],[31,1,2,1],[54,-1,3,1],
 [82,-1,2,1],[151,1,2,0],[179,1,3,0],[237,-1,2,1],
 [274,-1,2,1],[334,1,2,0],[365,1,3,1],[389,-1,2,1],[423,1,1,0]
];
export function ladderMotion(pos,age,wave){
 return 1.36*sin(age*.799+pos*.13)+.654*windowed(.006,.745,1.09,2.43,wave);
}

function ladder(level){
 const b=new Shape(),h=level*story-.519;
 const at=(x,y,z=0)=>v(x,y,z-pitch*y);
 for(const k of [-1,1]){
   const x=span*k;
   b.bar(at(x,.4),at(x,h+1.267),.372,.383,wood,.237);
   b.bar(at(x,.5,.219),at(x,h+1.286,.219),.128,.092,gold,.491);
   for(const y of [.675,1.198,3.648,h-.461,h+.139,h+.821,h+1.061]){
     b.bar(at(x,y),at(x,y+.209),.463,.526,brass,.414);
   }
   const grip=[at(x,1.148),at(x,1.767,.935),at(x,4.714,.935),at(x,5.074)];
   tube(b,grip,.107,gold);
   b.orb(at(x,h+1.328),.33,.446,.334,gold,8,5,.611);
   b.rod(at(x,h),at(x,h,-.825),.148,brass,7,.513);
   const p=at(x,h,-.866);
   b.rod(place(p,-.218,0,0),place(p,.218,0,0),.39,mahogany,10,.32);
 }
 for(let y=firstRung;y<h+1.184;y+=step){
   b.block(at(0,y),2*span,.173,.423,0xf0a348,.198);
   b.block(at(0,y-.044,.217),2*span,.071,.053,cedar,.219);
 }
 b.rod(at(-1.824,wheelRadius),at(1.824,wheelRadius),.107,brass,8,.553);
 return b;
}

function wheel(){
 const b=new Shape();
 b.hoop(v(),axisX,wheelRadius-.088,.091,mahogany,15,5,.35);
 b.hoop(v(),axisX,wheelRadius-.148,.062,gold,15,4,.55);
 b.rod(v(-.153),v(.153),.173,brass,8,.574);
 for(let j=0;j<5;j++)b.rod(v(),v(0,.397*sin(j*TAU/5),.397*cos(j*TAU/5)),.052,wood,5);
 return b;
}

function mouseHead(){
 const b=new Shape(),fur=0xc88568;
 for(const k of [-1,1]){
   b.orb(v(.619*k,.586),.421,.414,.193,fur,11,7,.049);
   b.orb(v(.623*k,.586,.124),.314,.308,.103,0xffab92,9,6);
 }
 b.orb(v(),.778,.689,.711,fur,15,8,.061,true,.68);
 b.orb(v(0,-.245,.599),.457,.317,.349,vellum,11,7,.016);
 b.orb(v(0,-.136,.896),.139,.115,.125,ink,9,6,.53);
 for(const k of [-1,1]){
   b.orb(v(.357*k,.045,.618),.1,.153,.089,ink,9,6,.35);
   b.orb(v(.344*k,.117,.71),.046,.045,.036,paper,7,4,-.468);
   b.orb(v(.511*k,-.182,.535),.132,.07,.051,0xf69a89,7,5,.168);
   for(let j=0;j<3;j++)b.rod(v(.261*k,-.204,.852),v(.991*k,-.253+.163*j,.73),.017,vellum,4);
 }
 b.cyl(v(-.08,.675),.39,.34,0x2a4e71,11,.157,.497);
 b.cyl(v(-.08,.656),.401,.105,gold,11,.512);
 star(b,v(-.08,.795,.501),.101,gold);
 return b;
}

function runner(){
 const b=new Shape();
 b.orb(v(0,.037,.075),.627,.759,.517,peacock,12,7,.131);
 b.cyl(v(0,.588,.118),.574,.214,ruby,11,.135);
 b.block(v(0,-.274,.601),1.033,.889,.607,cedar,.19);
 b.block(v(0,.065,.921),1.114,.381,.178,wood,.166);
 b.block(v(0,-.106,1.054),.194,.274,.11,gold,.42);
 closed(b,v(.034,.273,.736),1.149,.271,.677,ruby,-.136);
 const tail=[];
 for(let i=0;i<=17;i++){
   const t=i/17;
   tail.push(v(1.193*sin(4.012*t),-.36-1.422*t+.339*sin(t*5.8),.401+1.526*t));
 }
 tube(b,tail,.066,0xf4a58a,.17,5);
 return b;
}
function courier(land){
 const cast=land.cast,count=ladders.length;
 const face=cast.piece(mouseHead,count),torso=cast.piece(runner,count);
 const paw=cast.piece(()=>{
   const b=new Shape();
   b.orb(v(0,0,.43),.156,.165,.542,0x98574e,7,5);
   b.orb(v(0,0,.955),.199,.184,.196,vellum,7,5);
   return b;
 },4*count);
 return (root,j,side,age,s,wave,hit)=>{
   const greeting=windowed(.01,.368,1.21,2.128,wave);
   const stride=clamp(5.35+(age-j/18)*1.81+.537*(j%6),1.2,16.7),phase=PI*stride;
   const y=firstRung+(stride+1.171)*step+.062*cos(2*phase);
   const pt=(x,h,z)=>v(x,h,z-h*pitch),center=pt(.086*sin(phase),y,1.126);
   cast.stamp(torso,root,center,.386*side,1,-.306,-.109*sin(phase));
   const nod=pt(center.x-.247*side,y+1.157,1.368);
   cast.stamp(face,root,nod,-.208*side+.374*sin(age*1.447+j),1,.087+.123*cos(phase),.133*sin(phase)-.241*greeting);
   if(abs(j-s)<47)hit(nod.clone().applyMatrix4(root));
   for(const k of [-1,1]){
     for(const hand of [-1,1]){
       const a=pt(.419*k,y+.365*hand,1.039);
       const grip=foothold(stride,k,hand);
       const d=pt(k*(hand>0?.893:.543),grip.y,.127+.421*grip.lift);
       if(hand===1&&k===1&&greeting>0){
         d.lerp(pt(1.14+.48*sin(15*wave),y+1.26,1.767),greeting);
       }
       cast.span(paw,root,a,d,hand>0?1:1.19);
     }
   }
 };
}

export function* stairs(land){
 const cast=land.cast,roll=cast.piece(wheel,2*ladders.length),climb=courier(land);
 const tall=[];
 for(let k=1;k<=3;k++){tall.push(cast.piece(()=>ladder(k),ladders.length));yield}
 for(const [s,k,level,rider] of ladders){
   const h=level*story-.519;
   const rail=aisle(land,s,k*(radius(s)-2.318));
   const lean=Math.asin(clamp((radius(s)-8.7)/(h*pitch),.419,.866));
   const angle=-k*lean;
   const hit=rider&&target(land,1.853);
   cast.callbacks.push(({s:pos,age,wave})=>{
     if(pos<s-123||pos>s+26)return;
     const offset=ladderMotion(s,age,wave);
     const base=rail.at(sin(angle)*pitch*h,0,cos(angle)*pitch*h+offset);
     const root=cast.pose(base,rail.yaw+angle).clone();
     cast.put(tall[level-1],root);
     for(const side of [-1,1])cast.stamp(roll,root,v(side*1.638,wheelRadius,-wheelRadius*pitch),0,1,offset/wheelRadius);
     if(rider&&pos>s-88)climb(root,s,k,age,pos,wave,hit);
   });
   yield;
 }
}
