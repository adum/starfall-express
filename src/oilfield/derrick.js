import {v,axisX,axisZ,turn,place,lerp,rng,PI,TAU,sin,cos,smooth,abs} from '../math.js';
import {Shape} from '../shape.js';
import {yard,ink,steel,gun,cream,oxide,chrome,gold,brass,rust,wood,plank,fence,cord,wheel,stencil,rodShape} from './kit.js';
import {relief} from './terrain.js';

export const discovery=355.1;
export const principal=[
 // The old timber towers are lower, broader and much more heavily braced.
 [38,28.61,.89,0,-.25],[78.11,-35.4,1.01,1,.44],
 [142.2,15.87,1.019,1,-.305],[165.7,-14.31,.95,0,.258],
 [212.1,15.8,1.089,2,-.29],[285.3,17.93,.856,0,-.116],
 [discovery,-21.43,.822,1,.37],[367.411,30.39,1.07,2,-.614],[416.381,-36.6,.973,0,.39]
];
export const decks=[1.92,2.19,2.35];
const mastHeight=[27.4,33.86,38.48];
const foot=[5.37,5.06,4.684];
const widths=[.493,.343,.372];
const mastPaint=[0x603324,0x282432,0x633039];
const top=(style,f)=>style===0?f>.81?plank:0x794027:style===1?f>.743?oxide:steel:f>.68?0xcfc3a5:0x883528;
const radius=(style,f)=>foot[style]+(1.073-foot[style])*f;

function ladder(b,p,d,width,c,n){
 for(const k of [-1,1])b.bar(place(p,width*k,0,0),place(d,width*k,0,0),.107,.077,c,.41);
 for(let i=1;i<=n;i++){
   const a=lerp(p,d,i/(n+1));
   b.rod(place(a,-width,0,0),place(a,width,0,0),.052,chrome,5,.452,.052,true,false);
 }
}
function deck(b,id){
 const h=decks[id],d=foot[id]+1.54;
 for(const k of [-1,1]){
   for(let i=-1;i<=1;i+=1)for(const z of [k*4.78,k*1.583]){
     const p=v(5.53*i,0,z);
     b.cyl(p,.596,.706,0x835748,7,.244,.515,false);
     b.bar(p,place(p,0,h,0),.621,.553,steel,.336);
   }
   b.block(v(0,h-.533,k*(d-.54)),2*d,1.038,.312,mastPaint[id],.332);
   b.block(v(k*(d-.314),h-.514),.312,.962,2*d-1,plank);
   for(let i=0;i<12;i++){
     const x=(i+.5)*d/6-d;
     const cap=Math.abs(x)<1.27?1.29:0;
     b.block(v(x,h-.159,.5*(d+cap)*k),d/6-.027,.318,d-cap,id===0?(i%2?plank:wood):i%3?gun:steel,.28);
   }
   b.block(v(0,h-.335,k*d),d*2,.545,.176,gold,.292);
   if(k>0)stencil(b,v,-d*.562,h-.601,d+.092,.849*d,.537,7);
   fence(b,v(k*(d-.028),h,-d),v(k*(d-.028),h,d-2.11));
   fence(b,v(k*(d-.16),h,d),v(k*2.41,h,d),gold,1.29,2);
 }
 // Walk up onto the open front of the floor.
 for(let i=0;i<6;i++){
   const z=d+(.5+i)*.5;
   b.block(v(0,h*(1-i/6)-.188,z),3.81,.391,.542,wood,.118);
 }
 for(const k of [-1,1]){
   const a=v(1.911*k,h-.071,d),c=v(k*1.911,0,d+3.05);
   b.bar(a,c,.131,.224,steel,.46);
   fence(b,a,c,gold,1.32,2);
 }
}

function sheaves(b,high){
 for(let j=-1;j<=1;j++){
   const p=v(j*.633,high+.824);
   b.rod(place(p,-.247,0,0),place(p,.247,0,0),.756,gun,12,.533);
   for(let k of [-1,1])b.hoop(place(p,.199*k,0,0),axisX,.751,.077,rust,14,4,.43);
 }
 b.rod(v(-1.746,high+.824),v(1.746,high+.824),.169,brass,10,.652);
 for(const k of [-1,1]){
   b.block(v(k*1.409,high+.45),.281,.86,.931,oxide,.417);
   b.block(v(0,high+1.903,k*.833),2.946,.106,.121,ink,.393);
   for(let j of [-1,1])b.block(v(1.417*j,high+.953,k*.826),.157,1.897,.134,steel,.391);
 }
 b.block(v(0,high+2.066),3.388,.161,2.079,oxide,.44);
}

function framework(id,close){
 const b=new Shape(),high=mastHeight[id],y=decks[id],w=widths[id];
 const n=id===0?8:10;
 const corners=(r,h,k,j)=>v(k*r,h,j*r);
 const corner=(t,k,j)=>corners(radius(id,t),y+(high-y)*t,k,j);
 for(let k of [-1,1])for(let j of [-1,1]){
   b.bar(corner(0,k,j),corner(1,k,j),w,w,mastPaint[id],.371);
   if(close){
     const p=corner(0,k,j);
     b.block(p,w*1.91,.685,w*1.91,gun,.443);
     for(const s of [-1,1])b.rod(place(p,.29*s,0,.29*s),place(p,.29*s,.477,.29*s),.091,brass,6,.473);
   }
 }
 for(let d=0;d<=n;d++){
   const lo=d/n,hi=(d+1)/n;
   for(const side of [0,1,2,3]){
     const at=(t,k)=>turn(corner(t,k,1),PI*side*.5);
     const a=at(lo,-1),q=at(lo,1);
     const tone=top(id,lo),thick=w*.527;
     b.bar(a,q,w*.812,w*.753,tone,.329);
     if(d===n)continue;
     if(!d&&close&&(side===0||side===2))continue;
     const A=at(hi,-1),D=at(hi,1);
     if(id===2&&d>2){
       const mid=lerp(A,D,.5);
       b.bar(a,mid,thick,thick,tone,.362);
       b.bar(q,mid,thick,thick,tone,.362);
     }else{
       b.bar(a,D,thick,thick,tone,.36);
       b.bar(q,A,thick,thick,tone,.36);
       if(close&&d<6){
         const p=lerp(a,D,.5);
         b.block(p,.523,.539,.323,mastPaint[id],.231,side*PI*.5);
         b.orb(p,.231,.207,.243,brass,7,4,.48);
       }
     }
   }
 }
 b.block(v(0,high-.163),4.55,.423,3.747,mastPaint[id],.47);
 const stage=y+(high-y)*.7,mid=radius(id,.7);
 b.block(v(0,stage,mid+.366),mid*2+1.77,.332,1.794,id?gun:wood,.426);
 if(close){
   deck(b,id);
   sheaves(b,high);
   for(const k of [-1,1]){
     const p=corner(.7,k,1);
     b.bar(place(p,0,-1.977,0),place(p,.677*k,0,1.25),.159,.216,plank);
     fence(b,v(k*2.117,high,-1.716),v(k*2.117,high,1.712),gold,1.174,2);
   }
   fence(b,v(-2.16,high,1.74),v(2.16,high,1.74),gold,1.22,3);
   fence(b,v(-mid-.819,stage,mid+1.221),v(mid+.819,stage,mid+1.221),gold,1.18,4);
   ladder(b,place(corner(0,-1,-1),.883,0,-.587),place(corner(1,-1,-1),.883,0,-.587),.36,brass,Math.floor((high-y)*1.841));
   for(const k of [-1,1]){
     const anchor=corner(.652,k,-1);
     const tie=v(k*9.096,-.127,-11.681);
     cord(b,anchor,tie,.228,.057,steel,7);
     b.rod(tie,place(tie,0,1.253,0),.272,gun,7,.424);
   }
   b.rod(v(-1.98,high-.18),v(-1.98,high+4.16),.091,gun,6,.59);
   b.rod(v(1.38,high+.852),v(1.38,high+2.817),.125,gun,6,.591);
   b.orb(v(1.38,high+2.98),.217,.317,.217,0xff3714,8,6,-.98);
 }else{
   b.block(v(0,y*.435),11.918,y,11.817,mastPaint[id],.221);
   for(const k of [-1,1])b.bar(v(k*.426,high),v(k*.426,y),.092,.096,ink,.29);
   b.block(v(0,high*.661),1.513,2.051,1.519,oxide,.32);
   b.block(v(0,high*.329),.245,high*.658,.231,chrome,.61);
   b.block(v(0,high+.389),1.819,.882,1.866,id===0?plank:rust,.33);
 }
 return b;
}

function block(){
 const b=new Shape();
 for(const k of [-1,1]){
   b.block(v(0,.124,k*.57),2.136,1.801,.193,oxide,.452);
   b.block(v(0,-.145,k*.68),1.668,.6,.069,gold,.32);
   if(k>0)stencil(b,v,0,-.421,.727,1.62,.548,4);
   b.rod(v(0,.3,k*.68),v(0,.3,k*.788),.235,chrome,7,.583);
   for(const x of [-.862,.862])b.rod(v(x,.79,k*.64),v(x,.79,k*.746),.074,brass,6,.52);
 }
 b.cyl(v(0,-.962),.713,.519,steel,9,.571,.818);
 b.cyl(v(0,-1.411),.324,.557,chrome,10,.59);
 b.hoop(v(0,-2.116),axisZ,.566,.176,gold,14,6,.532,-PI*.357,PI*1.431);
 return b;
}

function drawWorks(){
 const b=new Shape();
 b.rod(v(-1.342,0),v(1.342,0),.697,ink,13,.516);
 for(let n=-8;n<=8;n++)b.hoop(v(n*.132,0),axisX,.698,.061,n%2?gun:steel,14,4,.45);
 for(const k of [-1,1]){
   b.rod(v(1.138*k,0),v(1.277*k,0),1.031,oxide,13,.36);
   wheel(b,v(1.376*k,0),axisX,.83,cream,5,.092);
   b.rod(v(1.322*k,0),v(1.58*k,0),.312,steel,10,.571);
 }
 return b;
}

function sleeve(n){
 const b=new Shape();
 const r=.461-n*.047;
 b.rod(v(),v(0,0,1),r,n%2?cream:oxide,12,.106,r-.047,true,false);
 return b;
}

export function hoist(t,id,style){
 const p=(.5-.5*cos(t*TAU/7.861+id*1.546));
 const h=7.364+(mastHeight[style]-10.364)*(.861*smooth(.061,.949,p));
 return {h,wind:h/.734};
}

export function* derricks(land){
 const {cast}=land,r=rng(land.seed+359);
 for(let id=0;id<3;id++){
   const g=framework(id,false).geometry();
   for(let j=0;j<11;j++){
     const s=j*60-93+id*23+r(-12.9,10.3);
     const x=r.sign()*r(73,119);
     const a=land.route.at(s);
     a.x+=x;a.y=relief(land,a.x,a.z)-.434;
     land.props.put(g,a,r(.774,1.468),r(0,PI));
   }
   yield;
 }
 // Keep these rigs fixed so there is a working skyline between bends.
 for(const [s,x,k,id,yaw] of [
   [-7,39,.849,2,-.347],[4,-37,1.181,1,.133],[102,-42,1.08,2,-.24],
   [121,42.74,1.053,1,.427],[153,-36,.93,0,.05],[199,46.25,1.155,2,.281],
   [225.81,-51.867,1.113,0,.382],[284.81,54.26,.987,1,-.43],[320,39,.958,1,.157],
   [303,-38,.742,2,.347],[443,-33,1.081,1,.573],[517,25.4,1.196,1,-.17]
 ]){
   const {p}=yard(land,s,x);
   p.y=relief(land,p.x,p.z)-.389;
   land.put('tower'+id,()=>framework(id,false),p,k,yaw);
 }
 yield;
 const count=principal.length;
 const drums=cast.piece(drawWorks(),count),cable=cast.piece(rodShape(.063,ink,4),count*7);
 const hook=cast.piece(block(),count),tube=cast.piece(rodShape(.296,gun,8,.76),count);
 const sock=Array.from({length:7},(_,j)=>cast.piece(sleeve(j),count));
 for(const [i,[s,x,k,id,dir]] of principal.entries()){
   const {p,yaw}=yard(land,s,x,0,dir);
   const high=mastHeight[id],y=decks[id],crown=high+.81;
   const pos=(u,h,z=0)=>turn(v(u*k,h*k,z*k),yaw).add(p);
   land.put('lease'+id,()=>framework(id,true),p,k,yaw);
   const base=cast.pose(p,yaw,k).clone();
   const b=new Shape();
   const steam=v(2.63,y+1.174,-2.314);
   b.block(place(steam,0,-1.049,0),3.847,.283,2.317,steel,.24);
   for(let side of [-1,1])b.bar(place(steam,side*1.524,-1.151,0),place(steam,side*1.524,.052,0),.422,.489,gun,.39);
   // Stowed joints stand back in the fingers of the monkey board.
   for(let j=0;j<8;j++){
     const a=v(-2.821+.391*j,y,3.947);
     b.rod(a,v(-2.011+.318*j,high*.739-.43,2.012),.164,j%2?steel:rust,7,.549);
   }
   b.rod(place(steam,0,.772,0),v(0,crown,-.714),.071,ink,5,.434);
   const m=b.mesh(land.view.surface,land.ground);
   m.position.copy(p);m.scale.setScalar(k);m.rotation.y=yaw;
   cast.callbacks.push(({s:track,age:t})=>{
     if(s-track< -48||s-track>303)return;
     const {h,wind}=hoist(t,i,id);
     cast.stamp(drums,base,steam,0,1,wind);
     if(s!==discovery){
       cast.stamp(hook,base,v(0,h,0));
       for(let j of [-1,0,1])for(let sign of [-1,1]){
         cast.span(cable,base,v(.633*j,crown,.711*sign),v(.633*j,h+.721,.446*sign));
       }
       cast.span(tube,base,v(0,-.18,0),v(0,h-2.517,0));
     }
     let point=v(-1.98,high+3.77,0);
     for(let j=0;j<sock.length;j++){
       const next=place(point,.859,-.113+.213*sin(5.7*t-j*.8+i)+.079*sin(t*9.34-j*.392),-.226+.237*sin(i+3.31*t-.648*j));
       cast.span(sock[j],base,point,next);
       point=next;
     }
   });
   const beacon=pos(1.38,high+2.98);
   land.emitters.push(({s:track,age},light)=>{
     if(s-track>211||s-track< -33)return;
     const flash=.5+.5*sin(5.29*age+i);
     light.add(beacon,3.26,3.26,0xff3412,.579+.64*flash,.311);
   });
   yield;
 }
}
