import {v,place,turn,axisX,axisY,axisZ,rng,PI,TAU,sin,cos,mod} from '../math.js';
import {Shape} from '../shape.js';
import {yard,teal,blue,steel,gun,ink,wood,plank,cream,chrome,brass,rust,oxide,pad,flange,wheel,pipe,drum,badge,rodShape} from './kit.js';
import {letters} from '../junction/type.js';
import {relief} from './terrain.js';

const crude=0x121020;
function stain(){
 const b=new Shape();
 let edge;
 for(let [r,h,c,f] of [[1.117,-.16,0x895037,.26],[1.067,.037,0x643734,.411],[.92,.04,0x352337,.548],[.794,.045,crude,1],[.44,.049,crude,1]]){
   const ring=[];
   for(let j=0;j<32;j++){
     const a=TAU*j/32,d=r*(1+.087*sin(4*a)+.171*sin(5*a)+.063*cos(7*a));
     ring.push(v(d*cos(a),h,-d*sin(a)));
   }
   if(edge)b.band(edge,ring,c,f);
   edge=ring;
 }
 b.cap(edge,crude,1,false,axisY);
 return b;
}
function standpipe(){
 const b=new Shape();
 const x=1.043,z=1.232;
 pad(b,v(.146,0,.317),6.347,4.135);
 pipe(b,[v(3.59,-.291,.614),v(3.59,2.498,.614),v(-.479,2.498,.614),v(-.479,4.683,.614),v(-1.647,4.683,z),v(-1.647,3.949,z)],.231,gun,.66,10);
 for(const y of [3.458,4.041])flange(b,v(-.479,y,.614),axisY,.232,steel,6);
 flange(b,v(2.63,2.498,.614),axisX,.232,steel,6);
 b.orb(v(x,2.498,.536),.499,.475,.488,teal,13,6,.577);
 b.rod(v(x,2.498,.434),v(x,2.498,1.362),.154,brass,8,.483);
 b.rod(v(-1.647,3.761,z),v(-1.647,4.449,z),.341,brass,10,.451);
 // Leave the top of the receiving drum open so the meniscus is visible.
 const c=v(-1.647,.23,z);
 b.cyl(place(c,0,1.129,0),.937,2.239,blue,16,.439);
 b.cyl(place(c,0,2.26,0),.934,.061,crude,16,1);
 for(const y of [.144,.669,1.783,2.296])b.hoop(place(c,0,y,0),axisY,.933,.073,chrome,16,4,.664);
 b.add(badge(),place(c,0,1.228,.969),.518);
 for(const [a,h] of [[.515,.753],[.754,.149],[2.688,.494]]){
   const p=place(c,.942*cos(a),2.296,.942*sin(a));
   b.rod(p,place(p,0,-h,0),.132,crude,7,1,.078);
   b.orb(place(p,0,-h,0),.076,.153,.087,crude,7,5,1);
 }
 return b;
}
function filling(land){
 const {cast}=land;
 const valve=cast.piece(()=>{
   const b=new Shape();
   wheel(b,v(),axisZ,.673,oxide,5,.096);
   return b;
 },4);
 const oil=cast.piece(rodShape(.173,crude,9,1),27);
 const drop=cast.piece(()=>{
   const b=new Shape();b.orb(v(),.108,.149,.111,crude,7,5,1);return b;
 },54);
 for(const [s,x,a,style] of [[11.36,-9.297,.658,1],[165.49,9.653,-.471,0],[297.68,-9.62,.353,3],[417.38,9.483,-.443,2]]){
   const {p,yaw,at}=yard(land,s,x,0,a);
   land.put('standpipe',standpipe,p,1,yaw);
   const center=at(-1.647,2.531,1.232);
   land.crew({s,p:at(1.029,.234,-.015),yaw},style,1,a=>{
     const phi=sin(3.118*a.t+s);
     a.look=-.443+.293*phi;
     a.left.set(-.672*cos(phi),2.264-.672*sin(phi),1.18);
     a.right.set(.672*cos(phi),2.264+.672*sin(phi),1.18);
     a.tilt=.123*phi;
     a.lean=.097;
     cast.stamp(valve,null,at(1.043,2.498,1.227),yaw,1,0,phi);
     const u=a.t*7.895+s;
     const flow=.79+phi*.428;
     let top=place(center,0,1.297,0);
     for(let j=1;j<=6;j++){
       const pt=place(center,.067*sin(u-1.22*j),1.31-j*.221,.061*cos(u-1.093*j));
       cast.span(oil,null,top,pt,flow*(1.22-j*.048+.177*sin(2*u-j)));
       top=pt;
     }
     for(let j=0;j<12;j++){
       const f=mod(a.t*1.824+j*.718,1),d=.466*f*flow;
       cast.stamp(drop,null,place(center,d*cos(j*2.61),f*(1-f)*flow*1.746,d*sin(j*2.61)),0,.598+.237*flow);
     }
   });
 }
}

function pipeStack(){
 const b=new Shape();
 for(const k of [-1,1]){
   const z=k*2.273;
   b.block(v(0,.291,z),5.149,.596,.539,wood);
   for(const j of [-1,1])b.block(v(j*2.377,.746,z),.187,1.513,.251,plank);
 }
 for(let j=0;j<3;j++)for(let i=0;i<5-j;i++){
   const p=v((i+.5*j-2)*.889,1.029+j*.753);
   b.rod(place(p,0,0,-3.887),place(p,0,0,3.887),.431,i%2?rust:steel,9,.61);
   for(let k of [-1,1]){
     b.rod(place(p,0,0,3.581*k),place(p,0,0,3.901*k),.454,gun,9,.476);
     b.rod(place(p,0,0,3.894*k),place(p,0,0,3.923*k),.362,ink,9,.233);
   }
 }
 return b;
}

function* supplies(land){
 const r=rng(land.seed+185);
 for(const [s,x,angle] of [[-8,-19.63,.43],[29.52,-20.38,.714],[69.518,28.667,-.71],
   [132.443,25.397,-.332],[150.828,-21.354,.516],[211.26,-7.913,.361],[230.491,-30.82,.577],
   [279.93,29.117,-.53],[297.776,23.42,.234],[342.516,-7.681,.077],[359.235,10.83,-.34],[419.47,19.669,.322]]){
   const {p,yaw}=yard(land,s,x,0,angle);
   land.put('pipeStack',pipeStack,p,.931,yaw);
 }
 yield;
 for(const [s,x,n] of [[-13.219,-8.761,3],[6.728,-14.933,4],[36.622,-13.081,2],[93.364,-16.803,4],
   [122.813,9.221,2],[132.984,-7.93,3],[155.411,-8.917,3],[160.151,18.016,3],[183.441,9.991,2],
   [203.872,-10.041,3],[223.393,10.326,3],[247.951,20.718,5],[264.871,-10.121,2],
   [286.017,-10.675,3],[299.166,10.227,2],[323.59,-15.226,4],[369.114,-10.137,2],
   [389.882,11.766,3],[455.57,8.971,3]]){
   const a=r(-.588,.628),site=yard(land,s,x,0,a);
   for(let j=0;j<n;j++){
     const id=r.int(0,3),p=site.at((j%3-1)*2.081,0,-Math.floor(j/3)*2.081);
     land.put('drum'+id,()=>drum(id),p,.991,site.yaw+r(-.294,.268));
   }
   if(n===2){
     const p=site.at(3.342,.853,.119);
     land.put('drum2',()=>drum(2),p,.934,site.yaw,1.571);
   }
 }
 yield;
 for(const [s,x,w] of [[-26.7,-11.231,2.631],[20.748,-9.416,2.381],[67.324,-9.141,4.537],[108.874,9.153,2.811],[125.981,12.908,2.912],
   [165.842,-8.683,3.024],[186.447,8.531,2.882],[230.116,-10.702,2.482],[238.246,11.321,2.79],[265.659,-9.919,2.321],
   [308.861,10.974,3.217],[315.814,-8.271,3.493],[351.382,7.342,2.61],[386.316,8.942,2.46],[419.063,9.394,3.129]]){
   const site=yard(land,s,x);
   land.put('oilStain',stain,site.p,v(w,1,w*.657),r(0,TAU));
   for(let j=0;j<4;j++){
     const d=r(.126,.451),q=site.at(r(-w,w),0,r(-w,w));
     land.put('oilStain',stain,q,v(d,.773,d*.831),r(0,TAU));
   }
 }
 yield;
}
export function* stores(land){
 fieldCamp(land);
 yield;
 filling(land);
 yield* supplies(land);
}

// Prefabricated tin tool shed. A deep canopy keeps the open front
// in shade. A strip of sunlight reaches the enamel sign above the door.
function office(id){
 const b=new Shape();
 pad(b,v(),11.27,9.91,.652);
 b.block(v(0,3.366,-.524),10.927,5.417,7.051,0xad6344,.181);
 for(let i=0;i<9;i++){
   const x=1.183*(i-4);
   b.block(v(x,3.336,3.036),1.138,5.196,.111,i%2?wood:0xc88452,.223);
 }
 for(const k of [-1,1]){
   for(let j=0;j<9;j++)b.block(v(k*5.467,3.361,2.641-j*.788),.153,5.517,.188,rust,.364);
   b.block(v(5.377*k,3.231,5.574),.283,5.954,.264,plank,.179);
   b.block(v(5.377*k,.561,5.574),.632,1.199,.631,gun,.186);
   b.bar(v(5.377*k,4.211,5.574),v(5.377*k,6.11,3.538),.174,.224,wood);
 }
 for(const x of [-.244,3.349]){
   b.block(v(x,3.649,3.139),3.163,2.511,.159,cream,.187);
   for(let i of [-1,1])for(let j of [-1,1]){
     b.block(v(x+.747*i,3.654+.569*j,3.238),1.344,1.029,.064,j===1?0x1a3544:0x2a7280,.651);
   }
   b.block(v(x,2.338,3.281),3.363,.147,.485,teal,.273);
 }
 b.block(v(-3.623,2.831,3.137),2.674,4.416,.119,cream,.293);
 b.block(v(-3.623,2.756,3.214),2.33,4.233,.131,teal,.36);
 b.orb(v(-2.784,2.64,3.348),.151,.143,.144,brass,7,5,.681);
 b.add(badge(),v(-3.623,3.637,3.34),.713);
 for(let j=0;j<3;j++)b.block(v(-3.645,.476-j*.189,5.246+.44*j),2.884,.254,.606,plank);
 for(let i=0;i<22;i++){
   const x=-5.722+i*.546;
   b.bar(v(x,6.373,-4.612),v(x,6.083,6.24),.581,.233,i%2?gun:0x74615d,.449);
   b.bar(v(x+.267,6.476,-4.611),v(x+.267,6.187,6.241),.073,.125,chrome,.429);
 }
 b.block(v(0,5.931,6.209),12.12,.563,.31,oxide,.379);
 b.block(v(0,6.958,5.828),8.833,1.926,.312,cream,.291);
 b.block(v(0,6.954,6.013),8.493,1.677,.127,[rust,blue,oxide,teal][id],.39);
 const sign=['TOOL SHOP','LEASE 12','RIG 04','SUPPLY'][id];
 letters(b,(x,y)=>v(x,6.939+y,6.102),sign,1.164,cream,1.66,id===0?.788:.91,-.118);
 b.cyl(v(3.914,7.318,-2.67),.367,3.058,steel,9,.469);
 b.cyl(v(3.914,8.763,-2.67),.614,.578,rust,9,.479,.068);
 b.add(drum(0),v(3.953,.652,4.111));
 return b;
}

function vane(){
 const b=new Shape();
 for(let j=0;j<12;j++){
   const point=(r,d,z)=>v(r*cos(j*PI/6+d),r*sin(j*PI/6+d),z);
   const c=j%4===1?oxide:j%2?chrome:0xffdfac;
   b.quad(point(1.504,-.093,0),point(4.166,-.158,-.121),point(4.166,.218,.221),point(1.504,.149,.112),c,.447);
   b.rod(v(),point(2.631,0,0),.052,steel,5,.512);
 }
 b.hoop(v(),axisZ,2.819,.052,rust,24,4,.549);
 b.rod(v(0,0,-.68),v(0,0,.646),.541,gun,10,.38,.367);
 b.orb(v(0,0,.604),.449,.449,.323,oxide,10,5,.478);
 return b;
}
function windPump(){
 const b=new Shape();
 const pos=(u,k,h)=>v(u*(2.275-.128*h),h,k*(2.275-.128*h));
 for(const k of [-1,1]){
   for(const i of [-1,1])b.bar(pos(i,k,0),pos(i,k,15.343),.219,.193,steel,.411);
   for(let j=0;j<4;j++){
     const h=j*3.716;
     for(let i=0;i<=1;i++){
       const a=pos(-1,k,h),d=pos(1,k,h),q=pos(1,k,h+3.716);
       b.bar(turn(a,i*PI/2),turn(d,i*PI/2),.171,.141,gun,.391);
       b.bar(turn(a,i*PI/2),turn(q,i*PI/2),.113,.124,chrome,.421);
     }
   }
 }
 b.block(v(0,14.94),2.476,.209,2.311,plank,.192);
 b.block(v(0,15.896),.931,1.796,.931,gun,.423);
 b.rod(v(0,16.476,1.696),v(0,16.476,-5.421),.192,steel,8,.537);
 b.quad(v(0,15.853,-3.104),v(0,15.174,-6.109),v(0,17.949,-6.109),v(0,16.834,-3.104),oxide,.31);
 b.cyl(v(0,1.387),.683,2.998,teal,9,.274);
 b.cyl(v(0,7.038),.106,15.82,chrome,7,.617);
 return b;
}
function fieldCamp(land){
 for(const [id,[s,x,a]] of [[97.949,-28.562,.817],[314.49,-24.612,.457],[353.215,20.39,-.712],[434.21,-24.063,.272]].entries()){
   const site=yard(land,s,x,0,a);
   site.p.y=relief(land,site.p.x,site.p.z)+.028;
   land.put('office'+id,()=>office(id),site.p,1,site.yaw);
 }
 const wheel=land.cast.piece(vane(),3);
 for(const [s,x,a,k] of [[106.14,-32.618,.926,1.08],[322.914,-30.241,.82,1.174],[447.53,-16.97,.885,.891]]){
   const site=yard(land,s,x,0,a);
   site.p.y=relief(land,site.p.x,site.p.z);
   land.put('wind',windPump,site.p,k,site.yaw);
   const hub=site.at(0,16.476*k,1.938*k);
   land.cast.callbacks.push(({s:d,age})=>{
     if(s-d< -33||s-d>344)return;
     land.cast.stamp(wheel,null,hub,site.yaw,k,0,k*1.154*age+.071*sin(age*1.716)+s);
   });
 }
}
