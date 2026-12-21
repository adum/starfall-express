import {v,place,axisY,axisZ,PI,TAU,atan2,sin,cos,sqrt,clamp,rng} from '../math.js';
import {Shape} from '../shape.js';
import {steel,gun,ink,brass,oxide,cream,gold,chrome,yard,wheel,pipe,rodShape,flange} from './kit.js';
import {relief} from './terrain.js';

const pivot=8.61,tail=4.426,crank=1.365,link=6.264,reach=6.512;
const colors=[[0xbd3420,0xf46222,0x39303a],[0x144659,0x2e817e,0x272335],[0x733128,0xeb9434,0x443134]];

// Solve the four-bar linkage from the rotating crank pin, choosing the
// upper intersection of the pitman and walking-beam circles. The head
// is an arc about the beam pivot, so the bridle never moves sideways.
export function pumpPose(phase){
 const x=-4.624+crank*cos(phase),y=2.335+crank*sin(phase);
 const dy=y-pivot,d=sqrt(x*x+dy*dy);
 const angle=atan2(dy,x)+Math.acos(clamp((link*link-tail*tail-d*d)/(2*tail*d),-1,1));
 return {x,y,angle,tx:-tail*cos(angle),ty:pivot-tail*sin(angle),rod:4.819+reach*angle};
}

function footing(id,close){
 const [iron,c,leg]=colors[id],b=new Shape();
 b.block(v(-1.061,.092),9.731,.333,3.673,0x86604e,.117);
 for(const k of [-1,1]){
   const z=k*1.18;
   b.block(v(-1.095,.431,z),9.593,.392,.418,leg,.368);
   for(const i of [-1,1]){
     const p=v(i*2.634,.46,z),q=v(0,pivot,k*.581);
     b.bar(p,q,.324,.456,leg,.356);
     if(close){
       b.bar(place(p,0,0,k*.181),place(q,0,0,.161*k),.097,.493,gun,.471);
       b.block(p,1.031,.363,.77,iron,.431);
       b.rod(place(p,.274,0,0),place(p,.274,.329,0),.137,chrome,6,.568);
     }
   }
   for(const y of [2.95,5.68]){
     const a=1-y/pivot,w=a*2.713;
     const p=v(0,y,k*(.58+.63*a));
     b.block(p,2*w,.191,.19,leg,.21);
     if(close)b.bar(place(p,-w,0,0),v(w*.513,y+2.342,p.z-k*.159),.122,.168,iron,.381);
   }
   b.block(v(0,pivot-.242,.732*k),1.541,.557,.41,c,.407);
 }
 b.block(v(-4.558,1.402),2.412,1.847,2.251,leg,.52);
 b.cyl(v(-4.569,1.652),1.218,1.511,iron,8,.499,1.331,false);
 b.rod(v(-4.624,2.335,-1.279),v(-4.624,2.335,1.279),1.041,leg,12,.616);
 b.block(v(-6.32,.58),2.049,.397,2.114,leg);
 b.rod(v(-6.54,1.269,-.96),v(-6.54,1.269,.96),.646,c,10,.39);
 b.cyl(v(reach,.583),.414,1.533,iron,9,.61);
 b.cyl(v(reach,1.635),.243,.935,leg,9,.57);
 if(close){
   for(const y of [.187,.574,1.157,1.961])flange(b,v(reach,y),axisY,y<1.43?.39:.23,gun,7);
   b.block(v(reach,.065),1.638,.271,1.62,0x917262);
   pipe(b,[v(reach,.918),v(reach-2.14,.918),v(reach-2.14,.391),v(2.314,.391),v(2.314,-.382)],.174,iron);
   b.rod(v(reach-1,.894),v(reach-1,1.452),.096,steel);
   b.hoop(v(reach-1,1.466),axisY,.325,.065,oxide,11,4,.425);
   for(const k of [-1,1]){
     b.block(v(-4.6,1.58,1.379*k),2.18,.219,.188,gun);
     for(let j=0;j<5;j++)b.block(v(-6.932+j*.205,1.249,.127*k),.077,1.263,1.312,leg,.633);
     for(let j=0;j<3;j++){
       const d=v(0,2.273+j*1.824,0);
       b.bar(place(d,0,0,-1.046),place(d,0,0,1.046),.227,.15,gun,.4);
     }
   }
   b.block(v(-.139,.546),3.837,.183,2.155,steel,.41);
   for(let k of [-1,1])b.rod(v(.39,.44,k*.455),v(.39,6.931,k*.455),.061,gold,6,.383);
   for(let y=.585;y<6.9;y+=.466)b.rod(v(.39,y,-.455),v(.39,y,.455),.045,brass,5,.47);
 }
 return b;
}

function beam(id,close){
 const [iron,c,leg]=colors[id],b=new Shape();
 b.block(v(.384,0),10.411,.692,.871,iron,.358);
 for(const k of [-1,1]){
   b.block(v(.403,.37*k),10.391,.13,1.116,c,.411);
   b.block(v(-.66,0,.446*k),6.117,.119,.052,cream,.311);
   for(const x of [-tail,0])b.rod(v(x,0,.476*k),v(x,0,.924*k),.527,leg,10,.55);
 }
 // The curved horsehead is built in radial strips, including both
 // cheeks, the rolled outer lip and the pinstripe round the nose.
 const n=close?18:8;
 const point=(i,z,r)=>v(r*cos(-.487+1.022*i/n),r*sin(-.487+1.022*i/n),z);
 const rear=i=>reach-1.818+1.068*(2*i/n-1)**2-.16*(i/n);
 for(let j=0;j<n;j++){
   const q=j+1;
   for(const k of [-1,1]){
     const z=k*.642;
     b.quad(point(j,z,rear(j)),point(j,z,reach),point(q,z,reach),point(q,z,rear(q)),c,.351);
     if(close){
       const l=z+k*.018;
       b.quad(point(j,l,reach-.349),point(j,l,reach-.236),point(q,l,reach-.236),point(q,l,reach-.349),cream,.481);
       if(j%3===1)b.orb(point(j,k*.673,rear(j)+.217),.087,.087,.081,brass,6,4,.616);
     }
   }
   for(let k of [0,1]){
     const r=k?rear(j):reach,t=k?rear(q):reach;
     b.quad(point(j,.642,r),point(j,-.642,r),point(q,-.642,t),point(q,.642,t),k?iron:leg,.51);
   }
 }
 for(let j of [0,n])b.quad(point(j,.642,rear(j)),point(j,-.642,rear(j)),point(j,-.642,reach),point(j,.642,reach),iron,.374);
 if(close)for(let k of [-1,1]){
   const pt=(x,y,z)=>v(x,y,k*z);
   for(let i=-4;i<=4;i++){
     b.block(pt(i,.019,.473),.079,.657,.073,c,.342);
     b.rod(pt(i,.219,.493),pt(i,.219,.534),.064,chrome,6,.72);
   }
   for(const x of [-tail,0]){
     b.rod(pt(x,0,.893),pt(x,0,1.083),.291,chrome,10,.701);
     b.rod(pt(x,0,1.072),pt(x,0,1.172),.179,brass,6,.631);
   }
   // White drop painted on the back half of the arm.
   b.block(pt(3.259,0,.462),1.68,.273,.022,cream,.15);
   for(let i=0;i<3;i++)b.block(pt(2.87+.386*i,0,.481),.127,.211,.022,iron,.234);
 }
 return b;
}

function balance(id,close){
 const [iron,c,leg]=colors[id],b=new Shape();
 for(let k of [-1,1]){
   const z=k*1.53;
   b.block(v(-.041,0,z),3.533,.584,.384,leg,.554);
   const p=(a,r,d=0)=>v(-r*cos(a),r*sin(a),z+d*k);
   const n=close?14:6;
   for(let i=0;i<n;i++){
     const a=-.764+1.528*i/n,q=a+1.528/n;
     for(const d of [-.271,.271])b.quad(p(a,1.042,d),p(a,1.996,d),p(q,1.996,d),p(q,1.042,d),iron,.327);
     for(const r of [1.042,1.996])b.quad(p(a,r,-.271),p(a,r,.271),p(q,r,.271),p(q,r,-.271),c,.411);
   }
   for(const a of [-.764,.764])b.quad(p(a,1.042,-.271),p(a,1.996,-.271),p(a,1.996,.271),p(a,1.042,.271),c,.43);
   b.rod(v(0,0,1.26*k),v(0,0,1.886*k),.433,c,10,.451);
   b.rod(v(crank,0,z),v(crank,0,1.977*k),.207,chrome,8,.58);
   if(close){
     b.rod(v(0,0,1.864*k),v(0,0,1.97*k),.207,brass,8,.529);
     for(let i=0;i<4;i++){
       const a=-.54+.36*i;
       b.rod(p(a,1.54,.234),p(a,1.54,.321),.093,cream,6,.583);
     }
   }
 }
 return b;
}

function driveWheel(){
 const b=new Shape();
 for(let k of [-1,1]){
   wheel(b,v(0,0,k*1.154),axisZ,.596,steel,5,.101);
   b.rod(v(0,0,k),v(0,0,1.31*k),.141,chrome,7,.614);
 }
 return b;
}

export const leases=[
 // Distance, lateral offset, scale, colour, angle relative to the rail.
 [-23,-19.3,1.37,0,.159],[12,29,1.54,1,PI+.233],[22,-16.8,1.338,0,-.217],
 [56,25,1.516,2,PI+.25],[71,-17.6,1.543,1,.151],
 [98,27.1,1.371,0,PI-.35],[114,-23,1.13,0,-.696],
 [226,-17.1,1.346,2,-.218],[258,24,1.356,1,PI+.415],
 [292,-26.1,1.306,0,.24],[306,17.71,1.351,2,PI+.064],
 [384,18.9,1.478,0,PI+.273],[405,-19.81,1.514,1,-.232],
 [432,16.42,1.19,2,PI+.077],[458,-20,1.352,0,.313]
];

export function* rodPumps(land){
 const {cast}=land,r=rng(land.seed+1076);
 const wire=cast.piece(rodShape(.066,ink,5),leases.length*2);
 const rods=cast.piece(rodShape(.113,chrome,7,.851),128);
 const pitman=cast.piece(rodShape(.16,gun),254);
 const yoke=cast.piece(rodShape(.182,oxide),128);
 const neck=cast.piece(rodShape(.091,steel,5),115);
 const fly=cast.piece(driveWheel(),leases.length);
 const pin=cast.piece(()=>{
   const b=new Shape();
   for(let k of [-1,1])b.rod(v(0,0,k*.741),v(0,0,k*2.052),.147,chrome,8,.688);
   return b;
 },leases.length);
 const sets=[];
 for(let j=0;j<4;j++){
   const id=j===3?2:j,near=j<3,capacity=near?leases.length:109;
   const arm=cast.piece(beam(id,near),capacity);
   const weight=cast.piece(balance(id,near),capacity);
   const mount=footing(id,near).geometry();
   mount.userData.ranges={eye:[0,389],shadow:[0,98]};
   sets.push({arm,weight,mount});
   yield;
 }
 const herd=[];
 function plant(s,x,scale,id,yaw,phase,period){
   const close=id<3,kit=sets[id];
   const site=yard(land,s,x,0,yaw);
   if(!close){
     const p=land.route.at(s);
     site.p.set(p.x+x,0,p.z);
     site.p.y=relief(land,site.p.x,site.p.z)-.216*scale;
   }
   const {p}=site;
   land.props.put(kit.mount,p,scale,site.yaw);
   const base=cast.pose(p,site.yaw,scale).clone();
   herd.push({s,p,kit,base,close,phase,period});
 }
 for(const [i,[s,x,k,id,yaw]] of leases.entries()){
   plant(s,x,k,id,yaw,i*2.47,3.87+.495*sin(i*7));
 }
 for(let k of [-1,1]){
   for(let u=0;u<3;u++)for(let j=0;j<16;j++){
     const s=-85+j*46+u*13+r(-8.3,10.7);
     const x=k*(58+u*38+r(-7,12));
     if(s>127&&s<324&&u===0)continue;
     plant(s,x,r(.883,1.534),3,r(-.93,.81)+(k>0?PI:0),r(0,TAU),r(3.11,5.867));
   }
   yield;
 }
 cast.callbacks.push(({age:t,s})=>{
   for(const {s:d,p,kit,base,close,phase,period} of herd){
     if(d-s< -63||d-s>375||p.distanceToSquared(land.view.u.eye.value)>379*379)continue;
     const phi=t*TAU/period+phase;
     const {angle,x,y,tx,ty,rod}=pumpPose(phi);
     cast.stamp(kit.arm,base,v(0,pivot),0,1,0,angle);
     cast.stamp(kit.weight,base,v(-4.624,2.335),0,1,0,phi);
     if(close){
       cast.stamp(fly,base,v(-6.54,1.269),0,1,0,-3*phi);
       cast.stamp(pin,base,v(tx,ty));
     }
     for(const k of [-1,1]){
       cast.span(pitman,base,v(x,y,k*1.826),v(tx,ty,k*1.826));
       if(close)cast.span(wire,base,v(reach,pivot,k*.433),v(reach,rod,k*.433));
     }
     if(!close)cast.span(neck,base,v(reach,pivot),v(reach,rod));
     cast.span(yoke,base,v(reach,rod,-.521),v(reach,rod,.521));
     cast.span(rods,base,v(reach,1.941),v(reach,rod));
   }
 });
}
