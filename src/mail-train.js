import {T,v,axisX,axisY,axisZ,dir,cross,lerp,place,turn,sin,cos,sqrt,TAU,PI,min,max,abs,floor,ceil,clamp,mix,smooth,windowed,rng,hash,tint,blend,mod} from './math.js';
import {Shape} from './shape.js';
import {bay,edge,end,aisle,span,clockZ,overpass,world,loc,archAt,black,deep,iron,green,leaf,sea,gold,gilt,bronze,brass,copper,rust,red,wine,terra,brick,clay,sand,honey,cream,chalk,soot,stone,slate,navy,blue,sky,cyan,light,shine,lemon,fire} from './meridian-base.js';
import {siding} from './concourse.js';

const liveries=[[0x075744,0x0e332e,0xe5af68],[0x862629,0x551826,0xe8aa53],[0x164779,0x162943,0xdfc384],[0x713d27,0x422a24,0xd29048]];
const dome=0x18232b,chimney=0x14212b,tyre=0x43505d;
function smallAxles(b,spacing,width=1.224,y=.59){
 for(let z of spacing){
   b.rod(v(-width,y,z),v(width,y,z),.589,black,10,.26);
   for(let k of [-1,1]){
     b.rod(v(k*width,y,z),v(k*(width+.139),y,z),.487,tyre,10,.31);
     b.rod(v(k*(width+.127),y,z),v(k*(width+.267),y,z),.225,bronze,8,.406);
   }
 }
}
function coupler(b,z,k){
 b.block(v(0,1.226,z),3.917,.479,.317,red,.346);
 for(let x of [-1.341,1.341]){
   b.rod(v(x,1.184,z),v(x,1.184,z+.403*k),.181,black,6,.416);
   b.rod(v(x,1.184,z+.343*k),v(x,1.184,z+.511*k),.342,tyre,8,.359);
 }
}
function bonnet(b,y,z,w,h,l,c){
 const ring=z=>{
   let p=[];for(let j=0;j<=10;j++)p.push(v(w*cos(j*PI/10),y+h*sin(j*PI/10),z));
   return p;
 };
 let A=ring(z-l/2),B=ring(z+l/2);
 b.band(A,B,c,.331);b.cap(A,c,.263,true);b.cap(B,c,.263);
}
function loco(which){
 const [main,trim,band]=liveries[which];
 const b=new Shape();
 b.block(v(0,1.486),2.845,.553,13.109,chimney,.348);
 smallAxles(b,[-5.871,-4.389,5.414]);
 b.block(v(0,2.239,-.25),4.071,.218,13.523,dome,.237);
 coupler(b,-6.63,-1);coupler(b,6.618,1);
 // A row of round-bottomed splasher plates over the main drivers.
 for(let k of [-1,1]){
   for(let j=-1;j<=1;j++){
     const z=j*2.524+.186;
     b.rod(v(k*1.555,1.16,z),v(k*1.77,1.16,z),1.3,main,14,.395);
     b.hoop(v(1.777*k,1.16,z),axisX,1.253,.047,gold,16,4,.481);
   }
   b.block(v(2.017*k,2.231,-.26),.183,.203,13.516,brass,.492);
   b.block(v(1.808*k,1.482,-4.789),.766,.897,1.986,dome,.437);
   b.rod(v(1.891*k,1.498,-5.893),v(1.891*k,1.498,-3.714),.574,main,10,.481);
   for(let z of [-5.934,-5.523,-3.955,-3.725])b.rod(v(1.89*k,1.498,z),v(1.89*k,1.498,z+.123),.604,brass,10,.488);
   for(let j=0;j<7;j++)b.rod(v(k*j*.288,.237,-7.474+j*.125),v(k*j*.267,1.058,-6.762),.069,red,4,.49);
   b.bar(v(0,.231,-7.495),v(k*1.961,.231,-6.663),.208,.174,red,.391);
   b.orb(v(1.497*k,2.75,-6.829),.257,.256,.215,lemon,8,4,-1);
   b.cyl(v(1.493*k,2.444,-6.777),.252,.247,black,8,.435);
 }
 // Boiler cladding, bands, handrails, sandbox and bell.
 const barrel=(z,l,r,c,f=.51)=>b.rod(v(0,3.714,z-l*.5),v(0,3.714,z+l*.5),r,c,24,f);
 barrel(-.641,8.657,1.559,main);
 barrel(-5.853,2.216,1.582,dome);
 for(let j=-6.87;j<3.524;j+=1.29)barrel(j,.133,1.623,j<-4.788?bronze:gold);
 barrel(-6.98,.221,1.526,trim);barrel(-7.103,.152,1.32,dome);
 b.hoop(v(0,3.714,-7.191),axisZ,1.251,.084,brass,28,6,.48);
 for(let j=0;j<12;j++){
   const a=TAU*j/12,x=1.435*sin(a),y=3.714+1.435*cos(a);
   b.rod(v(x,y,-7.053),v(x,y,-7.183),.069,gold,6,.426);
 }
 barrel(-7.226,.247,.678,brass);
 barrel(-7.364,.101,.53,shine,-1);
 for(let k of [-1,1]){
   for(let j=-6;j<4;j+=2)b.rod(v(1.461*k,3.975,j),v(k*1.864,3.975,j),.048,gold,5,.411);
   b.rod(v(k*1.822,3.975,-6.337),v(k*1.822,3.975,3.897),.068,gilt,6,.541);
   b.rod(v(k*1.363,2.628,-4.359),v(k*1.363,2.628,4.066),.104,bronze,6,.472);
   b.rod(v(k*1.676,2.941,-3.443),v(k*1.676,2.941,3.026),.214,copper,10,.412);
   b.rod(v(k*1.676,2.941,-3.443),v(k*1.723,2.096,-4.448),.211,copper,8,.52);
 }
 for(let [y,h,r,t,c] of [[5.256,.442,.956,.632,brass],[5.833,.932,.532,.456,chimney],[6.368,.181,.644,.659,gold],[6.832,.746,.606,.974,dome],[7.256,.147,1.046,1.04,brass],[7.375,.125,.899,.913,chimney]])b.cyl(v(0,y,-5.382),r,h,c,16,.472,t);
 for(let z of [-2.041,1.253]){
   b.cyl(v(0,5.356,z),.932,.432,brass,12,.589,.708);
   b.cyl(v(0,5.717,z),.657,.637,z>0?main:gold,12,.46);
   b.orb(v(0,5.98,z),.663,.432,.663,z>0?main:brass,12,5,.472);
   b.cyl(v(0,5.996,z),.71,.111,gilt,12,.514);
 }
 b.cyl(v(0,5.821,-3.666),.281,.882,bronze,10,.483);
 b.cyl(v(0,6.429,-3.666),.51,.536,gold,12,.54,.184);
 b.orb(v(0,6.691,-3.666),.245,.191,.245,gilt,10,4,.5);
 // Cab, opening side screens, crew, whistle pipes and a bright roof vent.
 b.block(v(0,3.138,4.862),4.012,2.327,3.877,main,.411);
 b.block(v(0,4.171,4.862),4.122,.154,3.995,gold,.544);
 for(let k of [-1,1]){
   b.block(v(k*1.997,5.283,4.875),.093,2.098,3.526,0x432c27,.348);
   for(let z of [3.881,5.723])b.block(v(k*2.019,5.186,z),.082,1.603,1.363,0xc48748,-.397);
   for(let z of [3.031,4.813,6.62])b.block(v(k*1.949,5.193,z),.257,2.34,.182,trim,.496);
   for(let z of [3.073,6.553]){
     b.block(v(0,5.193,z),3.913,2.063,.141,trim,.388);
     b.rod(v(1.145*k,5.219,z-.182),v(1.145*k,5.219,z+.147),.573,brass,12,.438);
     b.rod(v(1.145*k,5.219,z-.201),v(1.145*k,5.219,z+.169),.473,0xdf9d4a,12,-.368);
   }
   b.block(v(2.028*k,3.197,4.866),.122,.766,1.381,brass,.427);
   b.block(v(2.097*k,3.197,4.866),.049,.586,1.142,trim,.417);
   b.rod(v(1.499*k,5.571,2.45),v(1.499*k,6.679,2.45),.095,gilt,6,.593);
   b.cyl(v(1.499*k,6.574,2.45),.199,.52,brass,8,.482);
   b.orb(v(2.074*k,4.592,3.981),.325,.449,.35,navy,8,5,.168);
   b.orb(v(2.113*k,5.062,3.975),.255,.298,.239,0xbe8150,8,5,.141);
   b.cyl(v(2.118*k,5.341,3.962),.291,.212,navy,8,.2);
 }
 b.block(v(0,6.211,4.774),4.397,.17,4.568,gold,.398);
 bonnet(b,6.28,4.774,2.278,.657,4.687,dome);
 b.block(v(0,6.949,4.664),1.641,.385,2.621,trim,.485);
 b.block(v(0,7.145,4.664),1.813,.155,2.763,brass,.484);
 return b;
}

function drivers(c){
 const b=new Shape();
 for(const k of [-1,1]){
   b.rod(v(k*1.716,0),v(k*1.909,0),1.152,tyre,20,.489);
   b.rod(v(k*1.9,0),v(k*1.941,0),1.054,black,20,.186);
   b.hoop(v(1.998*k,0),axisX,.986,.079,c,20,5,.455);
   for(let j=0;j<6;j++){
     const a=j*TAU/12;
     b.bar(v(k*1.995,.995*cos(a),.995*sin(a)),v(k*1.995,-.995*cos(a),-.995*sin(a)),.144,.117,c,.458,axisX);
   }
   b.rod(v(k*1.928,0),v(k*2.133,0),.32,gold,10,.52);
   b.rod(v(k*1.992,.711,0),v(k*2.291,.711,0),.189,brass,8,.582);
 }
 return b;
}
function coupling(){
 const b=new Shape();
 for(const s of [-1,1]){
   b.block(v(s*2.16,0),.161,.143,5.159,honey,.507);
   for(let z of [-2.524,0,2.524])b.rod(v(s*2.097,0,z),v(s*2.357,0,z),.217,tyre,8,.432);
 }
 return b;
}
function tender(which){
 const b=new Shape(),[main,trim]=liveries[which];
 b.block(v(0,1.418),3.822,.547,6.526,black,.316);
 b.block(v(0,2.876),3.956,2.409,6.311,main,.462);
 b.block(v(0,4.122),4.093,.166,6.437,gold,.513);
 b.block(v(0,4.22),3.893,.112,6.192,black);
 for(let i=0;i<42;i++)b.orb(v(3.27*hash(i,19)-1.629,4.194+.31*hash(i,6),5.586*hash(i,8)-2.857),.533,.3,.497,i%2?black:dome,5,3,.192,false);
 for(let k of [-1,1]){
   b.block(v(k*1.994,2.862),.106,1.808,5.974,brass,.487);
   b.block(v(k*2.06,2.862),.072,1.592,5.761,trim,.486);
   b.rod(v(k*2.088,2.901),v(k*2.181,2.901),.636,gold,12,.464);
   b.rod(v(k*2.17,2.901),v(k*2.217,2.901),.449,red,10,.38);
 }
 smallAxles(b,[-2.219,-.753,.804,2.233],1.548);
 return b;
}


function coach(which,lit,plain=false){
 const [main,trim,band]=liveries[which],b=new Shape();
 b.block(v(0,1.337),3.897,.534,12.541,black,.332);
 b.block(v(0,2.281),4.041,1.504,12.273,main,.39);
 b.block(v(0,4.192),3.947,2.889,12.2,trim,.411);
 b.block(v(0,5.662),4.217,.168,12.453,brass,.534);
 b.block(v(0,2.884),4.214,.147,12.319,band,.416);
 bonnet(b,5.726,0,2.209,.688,12.566,which===0?0x887569:dome);
 b.block(v(0,6.453),1.502,.334,10.567,trim,.356);
 b.block(v(0,6.655),1.736,.124,10.858,which===0?0xbaa685:tyre,.393);
 for(let k of [-1,1]){
   b.block(v(0,3.066,k*6.277),2.231,3.664,.629,black,.186);
   b.block(v(0,3.614,k*6.618),1.555,2.461,.118,trim,.391);
   b.block(v(0,4.331,k*6.687),1.069,1.317,.034,lit?0xe8a664:stone,lit?-.511:.434);
   b.block(v(k*1.56,.92,0),.23,.387,11.921,slate,.451);
   b.block(v(k*1.991,4.124),.106,2.473,11.898,band,.223);
   for(let i=0;i<8;i++){
     let z=(i-3.5)*1.471;
     b.block(v(k*2.042,4.142,z),.089,2.117,1.298,trim,.316);
     const n=hash(i,which,lit?11:6);
     const hot=n<(lit?.82:.285);
     b.block(v(k*2.101,4.057,z),.051,1.637,1.145,hot?tint(0xffb455,.818+.176*n):0x3c5156,hot?-.632:.416);
     if(plain)continue;
     b.block(v(k*2.147,4.479,z),.038,.086,1.203,trim,.333);
     b.block(v(k*2.039,2.19,z),.077,.856,1.293,trim,.354);
     b.block(v(k*2.089,2.19,z),.039,.716,1.113,main,.367);
     if(i===0||i===7)b.block(v(k*2.088,3.547,z+.642),.133,3.694,.116,main,.435);
     if(hot&&n>.209){
       const skin=0x70352b;
       b.orb(v(k*2.13,3.441,z+.052),.058,.253,.328,0x33262a,6,3,.106);
       b.orb(v(k*2.141,3.823,z),.051,.242,.214,skin,6,4,.1);
       if(i%2)b.cyl(v(k*2.088,4.01,z),.235,.174,0x33262a,6,.1);
     }
   }
   if(!plain)for(let j=0;j<7;j++)b.block(v(k*.776,6.385,(j-3)*1.398),.078,.23,1.093,lit?light:stone,lit?-.344:.393);
 }
 if(plain){
   for(let z of [-4.671,4.671])b.rod(v(-1.703,.62,z),v(1.703,.62,z),.613,slate,8,.38);
 }else smallAxles(b,[-5.101,-3.535,3.535,5.101],1.533);
 return b;
}
export const bridgeTop=13.941;
const railAxis=angle=>turn(v(0,0,1),angle);
function train(land,which,track,run,angle,count,y=0){
 const stock=new T.Group();stock.rotation.y=angle;
 stock.userData.mobile=true;
 land.ground.add(stock);
 const add=(name,fn,p)=>{
   const m=new T.Mesh(land.model(name,fn),land.view.surface);
   m.position.copy(p);stock.add(m);return m;
 };
 add('mail engine'+which,()=>loco(which),v());
 add('tender'+which,()=>tender(which),v(0,0,10.381));
 for(let k=0;k<count;k++){
   const lit=k%4!==3;
   add('coach'+which+lit,()=>coach(which,lit),v(0,0,21.211+k*13.531));
 }
 const wheels=[];
 const c=which===0?red:which===1?gold:brass;
 for(let j=-1;j<=1;j++)wheels.push(add('drivers'+c,()=>drivers(c),v(0,1.159,j*2.524+.186)));
 const tie=add('side rod',coupling,v(0,1.159,.186));
 const con=add('push rod',()=>{
   const b=new Shape();for(let k of [-1,1]){
     b.block(v(k*2.223,0,-2.189),.228,.21,4.378,tyre,.597);
     b.block(v(k*2.279,0,-2.189),.086,.097,4.294,brass,.587);
     b.rod(v(k*2.126,0,-4.377),v(k*2.347,0,-4.377),.191,copper,8,.457);
   }
   return b;
 },v());
 const cross=y===bridgeTop;
 const at=t=>cross?v(run(t),y,-overpass):v(track,y,-run(t));
 const axis=railAxis(angle);
 const offset=(t,x,h,z)=>at(t).addScaledVector(axis,z).add(turn(v(x,h,0),angle));
 land.updaters.push(({age})=>{
   const p=at(age);
   stock.position.copy(p);
   stock.visible=cross?age>8.511&&age<16.747:
    p.z-count*13.531-20<land.view.camera.position.z+44&&p.z>land.view.camera.position.z-257;
   if(!stock.visible)return;
   const phase=run(age)/1.152*(angle===PI?1:-1);
   for(const wheel of wheels)wheel.rotation.x=phase;
   tie.position.set(0,1.159+.711*cos(phase),.186+.711*sin(phase));
   con.position.copy(tie.position);
   con.rotation.x=Math.asin((1.486-tie.position.y)/4.378);
 });
 land.ornaments.push(({age},lights,steam)=>{
   if(!stock.visible)return;
   const eye=land.view.camera.position,p=offset(age,0,7.257,-5.382);
   if(cross&&(p.x< -31.69||p.x>37.21)||p.distanceToSquared(eye)>18471||p.z>eye.z+3)return;
   if(angle!==0)lights.add(offset(age,0,3.714,-7.656),4.271,4.271,shine,.791,.193);
   let id=floor(age*7.773);
   for(let i=0;i<(cross?14:11);i++){
     const t=(id-i)/7.773,dt=age-t,fray=hash(id-i,6);
     const q=offset(t,(fray-.5)*dt*1.884,7.625+dt*(cross?3.912:4.653)+.388*fray,-5.382+dt*2.25);
     if(cross&&(q.x<-32.4||q.x>31.5))continue;
     const k=.686+dt*2.549+fray*1.067;
     const a=(cross?.927:.77)*(1.-smooth(.132,cross?1.858:1.404,dt));
     steam.add(q,k,k*1.318,cross?cream:0xffe6c8,a,fray,dt*.888);
   }
   for(let j=0;j<4;j++){
     const t=(floor(age*5.637)-j)/5.637,dt=age-t;
     let point=offset(t,j%2===0?2.344:-2.344,1.042+dt*1.618,-4.21+dt*2.45);
     steam.add(point,1.764+2*dt,1.867+1.35*dt,chalk,.621*(1.-smooth(.03,.614,dt)),hash(j,3),j*.524);
   }
 });
}

export function* otherTrains(land){
 // These services meet on their own timetables. The westbound train passes
 // on platform 4, the sleeper moves off, and the sky mail crosses overhead.
 train(land,0,-siding,t=>153.153-14.691*t,PI,6);
 yield;
 train(land,2,siding,t=>{
   const d=clamp(t-5,0,5);
   return 133.416+1.27*t+1.245*d*d+12.45*max(0,t-10);
 },0,6);
 yield;
 train(land,1,0,t=>(t-13.449)*16.633,-PI/2,4,bridgeTop);
 yield;
 for(let [x,d,n,c] of [[-25.49,41,12,1],[25.49,139,16,3],[-41.94,12,26,2],[41.94,62,21,0],[-siding,291,8,1]]){
   for(let j=0;j<n;j++){
     let lit=j%3!==2;
     land.put('parked'+c+lit,()=>coach(c,lit,true),world(x,0,d+13.528*j));
   }
   yield;
 }
}

