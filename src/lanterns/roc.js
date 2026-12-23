import {v,TAU,PI,axisY,axisZ,cross,dir,cos,sin,lerp,turn,smooth,windowed,tint,hash} from '../math.js';
import {Shape,Company} from '../shape.js';
import {gold,lapis,honey,mint,teal,ink,rose,cream,bronze,jewel,diamondBelt} from './tile.js';

const origin=v(-58,2.38,-429),angle=.537,brass=0xffb128;
const spout=v(12.13,6.238,0);

function magicLamp(){
 const b=new Shape();
 // The handle is hollow. Successive sections of the beak turn upwards
 // from the rounded oil reservoir to the burning wick.
 b.cyl(v(0,.168),3.91,.582,brass,32,.865,2.742);
 b.cyl(v(0,1.02),2.261,1.18,gold,24,.846,1.437);
 b.orb(v(0,3.149),5.224,2.177,3.885,brass,36,16,.943,true,.714);
 b.hoop(v(-5.644,4.62),axisZ,2.43,.403,brass,28,8,.933,.326*PI,2.069*PI);
 b.orb(v(-4.467,6.815),.573,.56,.518,gold,12,6,.836);
 const points=[
   [3.39,2.556,1.771],[5.856,3.064,1.282],[8.197,4.233,.776],
   [10.323,5.529,.504],[11.533,5.826,.462],[spout.x,spout.y,.734]
 ];
 for(let j=1;j<points.length;j++){
   const [x,y,d]=points[j-1],[u,h,w]=points[j];
   b.rod(v(x,y),v(u,h),d,brass,18,.94,w);
   if(j<points.length-1)b.orb(v(u,h),w,w,w,gold,16,8,.902);
 }
 b.cyl(v(0,5.21),3.558,.476,bronze,32,.713,3.12);
 b.orb(v(0,5.373),3.06,1.311,2.873,gold,28,9,.95);
 b.cyl(v(0,5.451),3.347,.225,gold,28,.81);
 b.orb(v(0,6.844),.513,.647,.529,teal,12,7,.681);
 b.cyl(v(0,7.35),.262,.806,gold,10,.58,.026);
 for(let j=0;j<24;j++){
   const a=j*TAU/24,x=sin(a),z=cos(a);
   const at=(u,y,k)=>v((5.203+k)*x+u*z,3.013+y,(3.941+k)*z-u*x);
   jewel(b,at,j%2?.47:.766,j%2?mint:lapis,j%2?gold:teal,.627,4);
 }
 b.orb(spout,.563,.524,.576,cream,9,6,-.764);
 return b;
}
function pedestal(){
 const b=new Shape();
 b.cyl(v(0,-5.75),12,7.32,lapis,16,.613,8.31);
 b.cyl(v(0,-2.566),8.237,3.311,teal,32,.327);
 b.cyl(v(0,-1.091),8.96,.644,cream,32,.363);
 diamondBelt(b,-.739,9.166,1.046,32,teal);
 b.cyl(v(0,-.161),9.56,.29,gold,32,.61);
 return b;
}

// Ridge, inner vane and a brighter outside edge. Each remex is shaped
// separately so that the wrist can fold the fan during the upstroke.
function feather(b,p,q,r,hue,tip,bow=.42){
 const side=cross(dir(p,q),axisY).normalize();
 let prev;
 const n=Shape.tile?5:9;
 for(let j=0;j<=n;j++){
   const u=j/n,w=.025+r*Math.pow(sin(PI*u),.63)*(.774+.5*u);
   const center=lerp(p,q,u);
   center.y+=bow*sin(u*PI);
   const row=[-1,-.864,-.048,.048,.927,1].map(k=>{
     const v0=center.clone().addScaledVector(side,k*w);
     v0.y-=.231*w*Math.abs(k);
     return v0;
   });
   if(prev){
     const color=u>.71?tip:u>.369?hue:tint(hue,.81);
     for(let i=0;i<5;i++){
       const bright=i%2===0;
       b.quad(prev[i],prev[i+1],row[i+1],row[i],bright?gold:i===1?color:tint(color,.873),bright?-.634:-.317);
     }
   }
   prev=row;
 }
}
const flame=0xfd5018,wine=0xba184b,sea=0x0ecdc9;
function elbow(s){
 const b=new Shape();
 b.rod(v(),v(s*5.511,0,.516),1.021,gold,9,.474,.648);
 for(let i=0;i<8;i++){
   const x=i*.686*s;
   feather(b,v(x,.123,.596),v(x*1.283,-.783,-5.1+.142*i),.962,i%2?wine:flame,gold);
   feather(b,v(x,.547,.664),v(x*1.116,.24,-2.95+.086*i),.807,gold,flame);
   feather(b,v(x,-.469,.632),v(x*1.227,-.864,-3.547+.097*i),.793,flame,honey,-.29);
 }
 return b;
}

function hand(s){
 const b=new Shape();
 for(let j=0;j<10;j++){
   const u=j/9;
   const x=9.216*cos(1.31*u),y=1.173*cos(PI*u)-.076;
   const tip=v(s*x,y,1.41-u*8.199);
   feather(b,v(s*.267*u,-.51*u,.467-u),tip,1.177-.227*u,j%2?flame:honey,j%2?gold:cream,.436);
   feather(b,v(0,.32-u*.36,.362),tip.clone().multiplyScalar(.649),.758,j%2?teal:lapis,sea,.754);
   feather(b,v(0,-.36-u*.36,.362),tip.clone().multiplyScalar(.526),.613,rose,flame,-.218);
 }
 return b;
}

function tail(){
 const b=new Shape();
 for(let i=-5;i<=5;i++){
   const tip=v(i*1.014,-2.492,-11.6+i*i*.249);
   feather(b,v(.18*i,-.446,-.946),tip,.762,i%2?teal:lapis,i%2?gold:sea,1.127);
   feather(b,v(.217*i,.63,-.719),tip.clone().multiplyScalar(.67),.728,flame,honey,1.34);
 }
 return b;
}
function breast(){
 const b=new Shape();
 b.orb(v(),1.639,1.63,3.294,wine,20,10,-.23);
 b.orb(v(0,-.319,1.442),1.336,1.546,1.759,flame,18,10,-.41);
 b.orb(v(0,.94,2.06),1.016,1.927,1.136,honey,18,11,-.338);
 for(let i=-4;i<=4;i++){
   feather(b,v(.222*i,.367,2.273),v(.387*i,-.77,-2.054+i*i*.012),.433,gold,honey,.742);
 }
 b.hoop(v(0,1.292,2.291),v(0,1,-.376),1.093,.161,teal,20,6,.62);
 jewel(b,(x,y,k)=>v(x,.667+y,3.477+k),.657,sea,gold,-.6);
 return b;
}
function head(){
 const b=new Shape();
 b.orb(v(),1.087,1.101,1.295,cream,20,12,-.232);
 b.rod(v(0,-.062,.992),v(0,-.248,2.105),.56,gold,11,.643,.31);
 b.rod(v(0,-.212,2.047),v(0,-.926,1.984),.319,honey,9,.46,.043);
 b.rod(v(0,-.149,1.272),v(0,-.554,1.868),.31,bronze,9,.41,.153);
 for(const s of [-1,1]){
   b.orb(v(s*.691,.092,.958),.32,.31,.183,teal,10,6,-.368);
   b.orb(v(s*.731,.115,1.032),.21,.217,.147,ink,10,6,.24);
   b.orb(v(s*.762,.164,1.166),.072,.069,.048,cream,7,5,-.95);
   b.rod(v(s*.416,.348,1.162),v(s*1.231,.624,.081),.074,flame,7,-.154,.16);
 }
 for(let j=-2;j<=2;j++){
   feather(b,v(.194*j,.637,.392),v(.624*j,2.12-j*j*.259,-1.936),.365,flame,cream,.567);
 }
 return b;
}

// The first beat is a hover facing the train. Then the bird banks and
// flies up beside the orbital track. All motion uses local time so the
// vapour and the feather strokes have the same phase after a seek.
export function soar(t){
 const start=origin.clone().add(turn(spout,angle));
 const rise=smooth(19.112,21.689,t),turning=smooth(21.756,24.533,t);
 const climb=Math.max(0,t-22.98);
 const q=lerp(start,v(-59.58,22.48,-440.58),rise);
 q.x+=turning*13.48+1.381*climb*climb;
 q.y+=rise*(1.257*sin(t*3.16)-5.44*turning)+8.36*Math.max(0,climb-1.57)**2;
 q.z-=turning*18.46+9.975*climb*climb;
 const phase=(t-21.16)*4.519;
 return {p:q,yaw:.58+turning*2.03,up:-.731+turning*.743-.581*smooth(24.61,26.29,t),
   bank:-.343*sin(PI*turning),k:1.086*smooth(19.327,21.379,t),phase};
}

export function roc(land,glints){
 const flock=new Company(land);
 land.put('oil lamp',magicLamp,origin,1,angle);
 land.put('turquoise dais',pedestal,origin);
 const glow=origin.clone().add(turn(spout,angle));
 const torso=flock.piece(breast),beak=flock.piece(head),train=flock.piece(tail);
 const arms=[-1,1].map(s=>[s,flock.piece(elbow(s)),flock.piece(hand(s))]);
 flock.callbacks.push(({age:t})=>{
   if(t<12.4||t>26.97)return;
   const flame=windowed(18.388,19.906,21.635,23.926,t);
   glints.add(glow,5.06+3.985*flame,0xff982e,.862,1.332);
   const {p,yaw,up,bank,k,phase}=soar(t);
   const swish=sin(phase);
   if(k>.0001){
     const frame=flock.pose(p,yaw,k,up+.064*swish,bank).clone();
     flock.put(torso,frame);
     const look=-1.15*windowed(21.447,23.186,23.754,24.968,t);
     flock.stamp(beak,frame,v(0,2.776,2.633),look,1.24,1.013-.919*smooth(22.056,24.748,t)+.117*swish);
     flock.stamp(train,frame,v(),0,1,-.14+.167*swish,.184*cos(phase*.511));
     for(const [s,arm,wing] of arms){
       const base=flock.pose(v(s*1.079,.58,1.121),0,1,.117,s*(.332+.518*swish),frame).clone();
       flock.put(arm,base);
       const fan=flock.pose(v(s*5.511,0,.516),-s*(.099+.083*swish),1,.128,s*(-.281+.446*sin(phase-.973)),base);
       flock.put(wing,fan);
       for(let j=0;j<6;j++){
         const tip=v(s*9.216*cos(1.31*j/9),1.173*cos(PI*j/9),1.41-j*.911).applyMatrix4(fan);
         glints.add(tip,1.33*k,0xffb92a,.474,1.2);
       }
     }
     glints.add(p,9.123*k,0xff7314,.256);
   }
   if(flame>0){
     const tip=lerp(p,v(-57,23,-440),1-smooth(19.423,20.249,t));
     for(let i=0;i<132;i++){
       const f=i/132,u=f*smooth(18.771,20.488,t);
       const q=lerp(glow,tip,u),a=TAU*1.287*f-3.116*t;
       const width=sin(f*PI),r=1.86*width+.47*f;
       q.x+=sin(a)*r;q.z+=cos(a)*r;
       const h=hash(i,191);
       glints.add(q,1.74+2.331*width,0x27eaca,(.053+.081*h)*flame);
       q.x+=width*(h-.5)*4.388;
       q.y+=.611*sin(t*7+h*TAU);
       glints.add(q,.252+h*.696,0xffcd5c,flame*(.496+.353*sin(t*5+i)),.833);
     }
   }
 });
 land.updaters.push(state=>flock.update(state));
}
