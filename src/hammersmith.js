import {v,axisX,axisY,axisZ,sin,cos,PI,TAU,place,mod,mix,smooth,min,max,abs,windowed,dir} from './math.js';
import {Shape} from './shape.js';
import {coal,black,iron,steel,edge,marine,paint,bronze,honey,brass,foil,red,hot,chalk,sky,axle,bolts,pipe,mount,part,signs,wheel,flange,crown,section} from './wright.js';
import {heat,blast,fizz} from './crucible-fx.js';
import {redWheel,stroke} from './stamping.js';
import {smithBeat} from './shifts.js';

// The master smith is a stationary beam engine. A flywheel turns his
// main shaft, the mallet works in time with the other tools in the mill.
const claret=0x9f2124,jacket=0x0e5061,enamel=0x1b8995,blue=0x6affff;
const ebony=0x27182a,mink=0x43253c,copper=0xc96b37,cheek=0xff7144;

function casing(){
 const b=new Shape();
 for(let [y,h,r,t,c] of [
   [-3.991,.371,2.88,3.294,bronze],[-3.62,.25,3.566,3.773,honey],[-3.395,.531,3.57,4.023,copper],
   [-2.884,4.99,4.047,4.368,honey],[2.081,1.047,4.368,3.776,brass],[3.109,.569,3.78,2.833,copper]
 ])section(b,0,y,0,h,r,c,40,.467,t);
 b.hoop(v(0,2.763),axisY,4.051,.218,bronze,36,7);
 b.hoop(v(0,-3.526),axisY,3.546,.132,brass,28,6);
 for(let k of signs){
   // Ears have knurled tuning knobs and deep red oil seals.
   let A=v(k*4.083,-.038,.031),end=(t)=>place(A,k*t,0,0);
   for(let [x,r,w,c] of [[-.35,1.759,.734,coal],[.349,1.536,.477,copper],[.795,1.484,.268,brass],[1.041,1.227,.563,jacket],[1.578,.76,.409,red],[1.953,.403,.231,brass]]){
     b.rod(end(x),end(x+w),r,c,18,.571);
   }
   b.hoop(end(1.598),axisX,1.033,.09,brass,24,6);
   let p=v(k*1.988,.376,3.756);
   flange(b,place(p,0,0,-1.328),2.169,1.813,bronze,32);
   flange(b,place(p,0,0,.468),2.116,.579,black,32);
   flange(b,place(p,0,0,1),1.956,.329,brass,32);
   flange(b,place(p,0,0,1.32),1.721,.104,coal,32);
   b.hoop(place(p,0,0,1.401),axisZ,1.594,.089,enamel,28,6,.726);
   bolts(b,place(p,0,0,1.296),1.829,13,.085,foil,.5);
   b.orb(place(p,0,0,1.423),1.498,1.497,.357,0x172842,20,10,.297);
   b.hoop(place(p,0,0,1.441),axisZ,1.44,.067,sky,16,5,-.778,1.449,2.818);
   // Apple cheeks and three hot rivets in each one.
   p.set(3.279*k,-1.823,2.674);
   b.orb(p,1.164,.91,.849,copper,16,8,.52);
   b.orb(place(p,.21*k,.222,.694),.676,.42,.255,cheek,12,6,-.439);
   for(let i=-1;i<=1;i++)b.orb(place(p,k*(.262+.279*i),.256+.092*cos(i*3),.919-.052*i*i),.08,.081,.058,foil,5,4,-.441);
   b.bar(v(0,-2.422,4.03),v(k*1.863,-1.682,3.808),.69,.471,ebony,.264,axisZ);
 }
 // A grin breaking out below the whiskers.
 b.orb(v(0,-2.44,3.761),1.646,1.08,.639,ebony,20,9,.123);
 b.orb(v(0,-2.934,4.128),.851,.402,.304,0xff7660,12,7,-.452);
 for(let j=-3;j<=3;j++)b.block(v(j*.344,-2.504+.044*j*j,4.393-.024*j*j),.337,.464,.191,chalk,-.367);
 b.orb(v(0,-.764,5.078),.91,.706,.894,copper,18,10,.422);
 b.orb(v(0,-.722,5.572),.702,.531,.477,cheek,18,10,.466);
 b.orb(v(-.22,-.489,5.977),.196,.106,.085,foil,9,5,-.288);
 b.bar(v(-.496,.271,5.01),v(.496,.271,5.01),.277,.452,brass,.65);
 return b;
}
function curl(k){
 const b=new Shape();
 const path=[
    [0,0,0,.386],[.66,.086,.112,.731],[1.331,-.04,.185,.914],[2.117,-.412,.075,.834],
    [2.831,-.625,-.176,.642],[3.566,-.633,-.36,.45],[4.097,-.412,-.579,.323],
    [4.507,.07,-.83,.259],[4.467,.558,-1.059,.219],[4.149,.788,-1.163,.156],[3.859,.641,-1.067,.099],[3.866,.37,-1.045,.037]
 ];
 for(let l=0;l<3;l++){
   const pt=([x,y,z,r])=>v(k*x,y+[0,.34,-.31][l]*r,z+[0,.936,.945][l]*r);
   for(let j=1;j<path.length;j++){
     let a=path[j-1],c=path[j],w=[1,.069,.051][l],color=[ebony,honey,mink][l];
     let r=a[3]*w,r2=c[3]*w;
     b.rod(pt(a),pt(c),r,color,l?5:11,l?.62:.232,r2,true,false);
     if(!l)b.orb(pt(c),r2,r2,r2,color,10,6,.271);
   }
 }
 return b;
}
function eyeLight(){
 const b=new Shape();
 b.orb(v(),.711,1.063,.297,0x27cef3,18,10,-.919);
 b.orb(v(0,.079,.122),.484,.746,.266,blue,15,10,-.964);
 b.orb(v(-.298,.357,.353),.239,.317,.111,0xfdf6cd,12,7,-.989);
 b.orb(v(.323,-.498,.241),.139,.172,.088,0xcbffff,8,5,-.976);
 return b;
}
function hat(){
 const b=new Shape();
 for(let [y,h,r,s,c] of [[-.36,.347,4.4,5.35,coal],[-.032,.263,5.47,5.548,brass],[.22,.381,5.514,4.821,black],
 [.575,3.689,3.455,4.064,jacket],[.634,.969,3.516,3.679,claret],[1.603,.161,3.784,3.822,brass],
 [4.259,.329,4.181,4.22,bronze],[4.575,.218,4.352,4.336,honey],[4.791,.393,3.893,3.088,iron],
 [5.166,.211,3.026,2.983,coal],[5.334,.302,1.786,1.693,honey],[5.62,.404,1.662,1.748,black]]){
   section(b,0,y,0,h,r,c,32,.548,s);
 }
 for(let j=0;j<14;j++){
   const a=TAU*j/14,p=(r,y)=>v(sin(a)*r,y,cos(a)*r);
   b.bar(p(3.632,1.638),p(4.082,4.298),.139,.139,iron,.56);
   b.orb(p(3.624,1.064),.123,.123,.123,brass,7,5,.56);
   b.orb(p(4.073,4.056),.11,.11,.11,honey,7,5,.66);
 }
 let p=v(0,2.153,3.888);
 flange(b,place(p,0,0,-.614),1.561,.618,ebony,22);
 flange(b,p,1.46,.299,brass,22);
 flange(b,place(p,0,0,.282),1.279,.115,jacket,22);
 crown(b,place(p,0,-.106,.416),1.116);
 for(let k of signs){
   const y=3.038+k*.5;
   b.cyl(v(k*3.867,y,1.207),.346,2.624,bronze,10,.651);
   for(let j=-1;j<2;j++)b.cyl(v(k*3.867,y+1.162*j,1.207),.482,.266,brass,10,.531);
 }
 return b;
}
function coat(){
 const b=new Shape();
 for(let [y,h,r,s,c] of [[-7.34,2.371,8.994,8.327,iron],[-4.969,.775,8.511,7.983,honey],[-4.195,2.451,7.066,5.788,jacket],
 [-1.758,.478,6.046,6.091,brass],[-1.28,1.154,5.731,5.52,black],[-.131,7.952,5.469,6.577,paint],
 [7.818,1.233,6.571,5.476,jacket],[9.031,.381,5.341,4.879,brass],[9.407,.982,3.416,3.127,iron]]){
   section(b,0,y,0,h,r,c,28,.51,s);
 }
 // Broad leather apron scalloped around the chest with brass fasteners.
 for(let k of signs){
   b.bar(v(k*1.679,6.812,6.438),v(k*3.984,9.457,3.916),.968,.434,mink,.166);
   b.bar(v(k*3.711,9.239,4.024),v(k*4.355,8.071,-4.291),1.256,.438,bronze,.295);
   b.orb(v(k*6.339,7.258,0),2.901,2.874,2.874,jacket,18,9,.561);
   b.hoop(v(k*6.829,7.34,0),axisX,2.727,.236,honey,22,6,.587);
   b.orb(v(k*6.538,7.511,2.224),1.722,1.815,.941,bronze,14,9,.562);
   axle(b,v(k*6.587,7.603,2.812),1.228,brass,.976);
   // Twin brass exhausts jut out from the back of his coat.
   const x=5.397*k;
   pipe(b,[v(x,4.201,-2.173),v(x,6.49,-5.04),v(x,16.873,-5.04)],.718,bronze,brass,12);
   for(let j=0;j<4;j++)section(b,x,12.284+j*1.236,-5.04,.415,.977,brass,11);
   section(b,x,16.744,-5.04,1.277,.766,iron,12,.617,1.311);
   section(b,x,17.903,-5.04,.421,1.426,honey,12);
 }
 b.block(v(0,2.453,5.381),7.727,7.765,1.469,mink,.236);
 b.block(v(0,5.219,5.879),5.078,4.387,1.169,0x69333a,.201);
 for(let k of signs){
   flange(b,v(k*1.889,6.872,6.43),.365,.211,brass,12);
   b.block(v(k*2.389,5.278,6.478),.196,4.23,.126,bronze,.51);
 }
 b.block(v(0,4.878,6.524),3.779,1.691,.126,jacket,.481);
 crown(b,v(0,4.858,6.643),1.055);
 return b;
}

function blockAndHorn(){
 const b=new Shape();
 for(let [y,w,h,d,c] of [[-6.941,12.197,.883,9.98,iron],[-5.914,10.978,1.365,9.391,bronze],[-.291,9.57,1.228,8.989,coal],
    [.427,10.072,.522,9.321,honey],[1.766,7.753,2.281,6.378,iron],[2.384,10.141,.421,7.887,bronze],
    [3.094,11.315,1.097,8.544,steel],[3.663,11.922,.366,8.488,edge]]){
   b.block(v(0,y,0),w,h,d,c,.522);
 }
 b.block(v(0,-3.256,0),8.819,5.277,7.548,jacket,.411);
 for(let j=-3;j<=3;j++){
   b.block(v(j*1.149,-3.122,3.814),.788,3.217,.115,coal,.244);
   b.block(v(j*1.149,-3.108,3.847),.567,2.809,.131,hot,-.687);
   flange(b,v(j*1.468,3.062,4.275),.163,.086,honey,8);
 }
 for(let k of signs){
   b.bar(v(k*3.672,1.083,2.471),v(k*5.172,2.861,2.471),.668,1.252,iron,.484,axisZ);
   b.bar(v(k*3.672,1.083,-2.471),v(k*5.172,2.861,-2.471),.668,1.252,iron,.484,axisZ);
 }
 b.rod(v(-4.83,3.319,0),v(-10.419,3.659,0),1.267,iron,14,.598,.271);
 return b;
}
function mallet(){
 const b=new Shape();
 const x=4.566;
 b.rod(v(-2.972,0),v(6.859,0),.624,bronze,16,.488);
 b.rod(v(-2.52,0),v(-.219,0),.732,ebony,12,.192);
 for(let j=-2;j<=2;j++)b.rod(v(-1.782+j*.316,0),v(-1.676+j*.316,0),.809,honey,12,.611);
 b.block(v(x,.318,0),4.216,3.244,4.719,jacket,.56);
 for(let [y,r,h,c,r2] of [[-2.031,2.458,.481,edge,2.396],[-1.551,2.558,.378,honey],[-1.177,2.442,.627,iron],[1.58,2.377,.529,bronze],[2.038,2.559,.343,brass],[2.381,1.878,.645,iron,1.514]]){
   section(b,x,y,0,h,r,c,16,.67,r2);
 }
 for(let z of signs){
   let p=v(x,.197,z*2.329);
   let dir=place(p,0,0,z*.177);
   b.rod(p,dir,1.279,brass,18,.592);
   b.rod(dir,place(p,0,0,z*.374),1.1,black,18,.36);
   crown(b,place(p,0,-.08,z*.404),.977);
 }
 // Brass knuckles grasping the haft.
 b.orb(v(0,.023),1.693,1.548,1.61,jacket,15,9,.47);
 for(let i=-1;i<=1;i++){
   b.block(v(i*.953,-.227,1.224),.867,1.441,.951,honey,.52);
   b.orb(v(i*.953,.516,1.155),.451,.839,.721,brass,12,6,.517);
 }
 b.orb(v(1.286,.471,.463),.621,.921,.748,bronze,12,7,.52);
 return b;
}
// Local Y is the length of the forearm. The piston slides through
// its cuff rather than stretching the cuff along with the piston.
function sleeve(upper){
 const b=new Shape();
 for(let [y,h,r,c,r2=r] of [
   [-.249,.889,1.737,honey],[.611,2.182,1.592,upper?marine:claret,1.473],
   [2.74,.323,1.61,bronze],[3.024,.352,1.514,brass]
 ])section(b,0,y,0,h,r,c,14,.565,r2);
 for(let i=0;i<6;i++){
   let a=i*TAU/6;
   b.cyl(v(1.528*cos(a),1.689,1.528*sin(a)),.157,2.581,upper?enamel:honey,6,.622);
 }
 return b;
}
function bone(parent,mat,upper=false){
 const node=mount(parent),cuff=part(node,sleeve(upper),mat);
 const b=new Shape();
 section(b,0,0,0,1,.864,steel,14,.618);
 const extending=part(node,b,mat);
 const hub=new Shape();
 hub.orb(v(),1.528,1.544,1.54,iron,16,7,.58);
 hub.hoop(v(),axisZ,1.498,.194,brass,16,6,.559);
 axle(hub,v(0,0,1.163),.892,brass,.784);
 const far=part(node,hub,mat);
 return (p,q)=>{
   let length=p.distanceTo(q);
   node.position.copy(p);node.quaternion.setFromUnitVectors(axisY,dir(p,q));
   extending.scale.y=length;far.position.y=length;
   cuff.scale.y=min(1,length/3.385);
 };
}
function glove(){
 const b=new Shape();
 b.orb(v(0,1.147,0),2.147,2.203,1.114,jacket,17,9,.466);
 b.orb(v(0,1.606,.409),1.926,1.538,.873,brass,18,9,.43);
 b.hoop(v(0,1.54,1.216),axisZ,.919,.106,bronze,16,6,.521);
 for(let j=-1.5;j<2;j++){
   const x=j*.962,y=2.597-.177*abs(j),top=5.362-.589*abs(j);
   let A=v(x,y),B=v(x*1.145,(y+top)*.5,.072),C=v(x*1.288,top,.292);
   b.rod(A,B,.452,honey,10,.581);
   b.rod(B,C,.451,brass,10,.484,.422);
   b.orb(B,.482,.484,.495,bronze,10,6,.508);
   b.orb(C,.426,.433,.424,brass,10,6,.491);
 }
 b.rod(v(-1.346,.902),v(-2.672,2.317,.171),.691,honey,12,.526,.532);
 b.orb(v(-2.633,2.322,.18),.552,.651,.562,brass,10,6,.522);
 section(b,0,-.822,0,1.14,1.401,bronze,14,.618,1.491);
 section(b,0,-.614,0,.436,1.517,brass,14,.557);
 return b;
}

export function* ironMaster(land){
 const {view}=land,mat=view.surface;
 const root=mount(land.ground,v(-16.961,0,-234.426),.706,1.096);
 const prop=(b,p=v())=>part(root,b,mat,p);
 prop(coat());
 const shaft=prop(wheel(4.651,bronze,honey,29,7),v(6.383,1.286,2.585));
 shaft.rotation.order='YXZ';shaft.rotation.y=1.019;
 const anvil=v(-5.474,0,10.194);
 prop(blockAndHorn(),anvil);
 const ring=prop(redWheel(3.447),place(anvil,0,4.232,0));
 ring.rotation.x=-PI/2;
 const hammer=prop(mallet());
 yield;
 const arm=bone(root,mat,true),fore=bone(root,mat);
 const left=bone(root,mat,true),right=bone(root,mat);
 const hand=prop(glove());
 yield;
 const head=mount(root,v(0,13.169,.268));
 const attach=(b,p=v())=>part(head,b,mat,p);
 attach(casing());
 const eyes=signs.map(k=>attach(eyeLight(),v(k*1.988,.376,5.423)));
 const whiskers=signs.map(k=>attach(curl(k),v(k*.144,-1.581,5.041)));
 const topper=attach(hat(),v(0,3.121,0));
 const spring=new Shape();
 for(let i=0;i<6;i++)section(spring,0,i/6,0,.17,2.823-i*.124,i%2?steel:honey,18,.594);
 const raise=attach(spring,v(0,3.269,0));
 const targets=[{node:head,radius:6.11},{node:topper,radius:4.84,y:1.77},{node:hand,radius:3.304,y:1.577}];
 yield;
 root.updateWorldMatrix(true,false);
 const at=(x,y,z)=>v(x,y,z).applyMatrix4(root.matrixWorld);
 const center=at(anvil.x,4.791,anvil.z);
 const die=signs.map(k=>at(anvil.x+k*1.934,4.687,anvil.z+1.69));
 const check=signs.map(k=>at(k*5.397,18.324,-5.04));
 const nozzle=v(),gaze=[v(),v()];
 const signal=at(16.762,15.382,-.964);
 let age=0,reply=0,smile=0,clock=0;
 const before=v(-6.378,7.428,.681),rear=v(6.776,7.238,.721);
 const elbow=v(),wrist=v(),proud=v();
 land.updaters.push(({s,age:t,wave})=>{
   root.visible=s>61&&s<276;
   if(!root.visible)return;
   const q=stroke(t,smithBeat);
   age=q.age;
   const lift=q.lift,bang=1-smooth(0,.344,age);
   const sit=smooth(9.71,12.266,t)*(1-smooth(14.865,16.111,t));
   reply=windowed(.064,.403,1.609,2.275,wave);
   const salute=windowed(11.442,12.437,14.826,15.591,t);
   smile=max(reply,salute);
   clock=wave;
   const x=anvil.x-4.566;
   const y=6.795+4.204*lift+.113*bang*sin(age*31);
   wrist.set(x-1.794*lift,y,anvil.z-.513*lift);
   elbow.set(-11.846,4.051+4.476*lift,5.747);
   arm(before,elbow);fore(elbow,wrist);
   hammer.position.copy(wrist);
   hammer.rotation.z=.581*lift;
   ring.rotation.z=.36*(Math.floor((t-smithBeat)/1.8)+q.feed);
   shaft.rotation.z=-(t-smithBeat)*TAU/1.8;
   // The free hand opens in greeting. His eyes follow the passing car.
   const swing=sin(6.824*t+.651)*.211+reply*.191*sin(9.47*wave);
   proud.set(10.226+1.139*smile,5.953+4.818*smile,3.486+1.432*sin(2.712*t));
   hand.position.set(7.674+3.274*smile+2.52*smile*swing,5.326+10.365*smile+.346*sin(2.399*t),8.174-3.244*smile);
   left(rear,proud);right(proud,hand.position);
   hand.rotation.set(.264-.116*smile,-.357,1.367*(1-smile)-swing*1.212*smile,'YXZ');
   const nod=.388*reply*sin(wave*6.291)+.143*bang;
   head.rotation.set(.259-.089*smile+nod,-.191+.742*smooth(11.363,15.61,t),.043*sin(t*3.6)+.053*smile,'YXZ');
   head.position.y=13.657+.347*lift+.177*sin(t*2.986)-.262*bang;
   const wink=windowed(.383,.499,.772,.904,wave);
   const blink=windowed(.018,.112,.158,.266,mod(t+2.266,3.807));
   const tip=windowed(.112,.486,.686,1.318,wave);
   topper.position.y=3.123+tip*1.774+.162*bang;
   topper.rotation.z=-.374*tip+.022*sin(t*4.97);
   raise.scale.y=1.27+tip*1.734;
   for(let j=0;j<2;j++){
     const k=signs[j];
     eyes[j].scale.y=1-.927*max(blink,j?wink:0);
     eyes[j].position.x=k*1.988+.271*(smooth(11.876,14.89,t)-.348);
     eyes[j].position.y=-.116+.357*sit;
     whiskers[j].rotation.z=k*(.048*sin(t*8.57)+.217*smile+.102*bang);
   }
   root.updateWorldMatrix(true,true);
   nozzle.set(0,5.927,0).applyMatrix4(topper.matrixWorld);
   for(let j=0;j<2;j++){
     const p=gaze[j].set(0,0,.476).applyMatrix4(eyes[j].matrixWorld);
     land.highlights.push([p,3.5,4.713,0x27dcff,eyes[j].scale.y*.434,0]);
   }
   if(t>9.398&&t<15.32)view.keeperTarget=targets;
   heat(land,center,1.392+.213*lift+bang*4.82,12.514);
   for(let p of die)blast(land,p,age,1.214,301);
   if(bang>.01)land.highlights.push([die[1],18.031,4.163,0xffce66,bang*1.525,1]);
   if(reply>.034)fizz(land,nozzle,.783*reply,94);
 });

 const design=[[-5.83,3.4],[-2.669,1.432],[0,4.861],[2.669,1.432],[5.83,3.4],[4.077,-1.136],[-4.077,-1.136],[-5.83,3.4],[-4.077,-1.136],[-3.818,-1.927],[3.818,-1.927],[4.077,-1.136]];
 land.smithSparks=(g,t,fade)=>{
   if(!root.visible||clock<.26||clock>2.363)return;
   const a=clock-.26;
   let life=smooth(1.231,2.096,a),bright=fade*smooth(0,.36,a)*(1-life);
   for(let j=0;j<264;j++){
     const i=j%11,f=Math.floor(j/11)/24;
     const A=design[i],B=design[i+1];
     const x=mix(A[0],B[0],f),y=mix(A[1],B[1],f);
     const start=smooth(.078,.718,a-j*.0006);
     const scale=start+life*.618;
     const h=1.637+4.862*start+.941*life;
     const X=x*scale+sin(j*7.211)*(life+.046);
     g.add(mix(nozzle.x,signal.x,start)+.687*X,mix(nozzle.y,signal.y,start)+y*scale+h+life*2.237*cos(j*6.488)-life*9.792,mix(nozzle.z,signal.z,start)-.727*X,
       .266*(B[0]-A[0])*(.326+life),.163*(B[1]-A[1])-.431*life,-.263*(B[0]-A[0])*(.326+life),
       .174+.066*sin(t*23.63+j),(1.336+.398*cos(j+26.4*t))*bright*start,life,j%7===0);
   }
 };
 land.vapors.push(({age:t},light,steam,vis)=>{
   if(!root.visible||t<7.36||t>16.173)return;
   for(let j=0;j<11;j++){
     const a=mod(.743*t+.618*j,1);
     let p=place(nozzle,a*(1.283*sin(j*4.772)-2.157),a*10.362,-2.377*a*cos(j*2.034));
     let w=3.043+6.38*a;
     steam.add(p,w,w*.893,0xcceafa,vis*(1-.79*reply)*sin(a*PI)*.474,j*.173,.159*j);
   }
   for(let i=0;i<2;i++){
     const p=check[i];
     for(let j=0;j<8;j++){
       let a=age-j*.042;
       if(a<0||a>1.273)continue;
       const w=1.672+a*6.445;
       const q=place(p,signs[i]*a*3.927,a*8.238,1.814*a*sin(j*4.104));
       steam.add(q,w,w*1.453,0x90d3ea,vis*(1-a*.786)*.589,.119*j,.276*j);
     }
   }
 });
}
