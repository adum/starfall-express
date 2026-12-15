import {T,v,axisY,axisZ,lerp,tint,blend,place,turn,rng,hash,min,max,floor,round,abs,sqrt,sin,cos,atan2,PI,TAU,smooth,mix} from './math.js';
import {settle} from './weathervanes.js';
import {waterfall} from './cascades.js';
import {ringingTower,towerHeight,radial} from './ringers.js';
import {Shape} from './shape.js';
import {model,section,marine,iron,red,crimson,black,coal,brass,bronze,honey,foil,glow,paint,sky,steel,edge} from './wright.js';

const turquoise=0x34f2ec,jade=0x197a66,fern=0x59b752,grass=0xa3d039,lichen=0x659229;
const granite=[0x30344b,0x1b2037,0x163342,0x234661,0x2a353f],verdure=[jade,fern,lichen,0x85c554,0x72a545];



// Rings of storm-dark basalt interlock with the hanging rock beneath an
// island. On the sheltered side the turf grows right over the column tops.
function island(key,far){
 const b=new Shape(),r=rng(42975+key*417),sides=far?11:20;
 const h=r(9,18);
 const band=(n,p,rad,y,sz=1,w=0)=>Array.from({length:n},(_,j)=>{
   const a=-j*TAU/n+w;return v(p.x+sin(a)*rad,y,p.z+cos(a)*rad);
 });
 const cap=band(sides,v(),9.27,.026),under=band(sides,v(),9.52,-1),middle=band(sides,v(),8,-5.442),deep=band(sides,v(),2.692,-h);
 b.cap(cap,fern,.053,false,axisY);
 b.band(under,cap,0x204234,.064,true,null,null,0x599f3c);
 b.band(middle,under,0x111e34,.112,true,null,null,0x38465b);
 b.band(deep,middle,0x172039,.141,true,null,null,0x17334b);
 b.cap(deep,iron,.227,true);
 const count=far?12:30;
 for(let j=0;j<count;j++){
   let a=j*TAU/count,p=radial(0,0,a,r(8.14,9.45)),size=r(1.139,1.986)*(far?1.501:1);
   let y=r(-.419,.25),bottom=-r(4.948,11.19),off=radial(0,0,a,r(-2.66,-.14)).add(p);
   let d=r(.23,.68);
   const roof=band(6,p,size*.974,y,1,a),moss=band(6,p,size*1.063,y-d,1,a);
   const base=band(6,off,size*r(.569,.971),bottom,1,a);
   let tip=band(6,off,size*.236,bottom-r(.831,3.167),1,a);
   const color=r.pick(granite),green=r.pick(verdure);
   b.cap(roof,green,.03,false,axisY);
   b.band(moss,roof,tint(green,.421),.02,true,null,null,green);
   b.band(base,moss,tint(color,.392),.314,true,null,null,tint(color,1.371));
   b.band(tip,base,tint(color,.632),.235,true,null,null,color);
   b.cap(tip,iron,.231,true);
   if(far)continue;
   const x=r(1,2.445),w=r(.481,.943);
   let q=radial(p.x,p.z,a+PI,x);
   if(j%3!==0)b.orb(q,size*.981,w,size*.88,green,6,3,.056,false,.561);
   // An occasional rock vein is charged all the way down its length.
   if(j%4===2){
     let A=radial(moss[0].x,moss[0].z,a,.05,y-d),B=radial(base[0].x,base[0].z,a,.042,bottom);
     b.rod(lerp(A,B,.15),lerp(A,B,.937),.119,0x3af0e3,4,-.42,.015,false,false);
     b.rod(lerp(A,B,.47),place(lerp(A,B,.64),.691,.14,.181),.09,sky,4,-.571,.008);
   }
   if(j%2===1){
     let pad=radial(p.x,p.z,a,size*.856,y-d+.066);
     let n=r.int(1,4);
     for(let k=0;k<n;k++){
       let top=place(pad,r(-.442,.442),.08,r(-.51,.51)),len=r(.68,4.39);
       let mid=radial(top.x,top.z,a,.466,top.y-len*.251),end=place(mid,.374,-len,.585);
       b.rod(top,mid,.199,0x356332,4,.092,.164,false,false);
       b.rod(mid,end,.163,0x397a4a,4,.106,.018,false,false);
       if(k===0)b.rod(place(end,0,-.36,0),end,.026,turquoise,4,-.599,.125);
     }
   }
 }
 // The suspended cores are old lightning collectors under each village.
 section(b,0,-h-.748,0,.976,2.461,bronze,12,.794,2.915);
 section(b,0,-h-.89,0,.248,2.563,foil,12,.735);
 section(b,0,-h-1.66,0,.791,2.096,0x26959e,12,.548,2.532);
 section(b,0,-h-2.31,0,.781,1.838,iron,12,.486,2.49);
 section(b,0,-h-5.88,0,3.591,.017,0x5ce7fc,6,-.774,1.474);
 for(let j=0;j<8;j++){
   let a=j*PI/4;
   b.rod(radial(0,0,a,6.1,-h*.492),radial(0,0,a,2.357,-h-.62),.187,brass,5,.638,.309);
 }
 return b;
}

// Wind-shaped trees. Each crown splits into several swept-back tiers of
// needles with their own branch tips, rather than tapering to a right cone.
function spruce(k){
 let b=new Shape(),r=rng(7984+k),m=r(.64,1.39),h=r(4.2,7.36);
 const leaf=r.pick([0x1b8c79,0x178462,0x378649,0x7da729,0x2eb07e]);
 const stem=f=>v(.136*h*f*f*m,h*f,.033*h*f);
 b.rod(v(0,-.45),stem(.6),.251,0x401d14,6,.167,.128,false);
 b.rod(stem(.6),stem(1),.128,0x54281c,6,.162,.031,false);
 for(let i=0;i<5;i++){
   let f=.19+i*.148,w=(.25-.036*i)*h,t=stem(f),peak=stem(f+.36-i*.023);
   const low=[],mid=[];
   for(let j=0;j<9;j++){
     let a=-j*TAU/9+i*1.181,p=r(.741,1.22)*w;
     let q=radial(t.x,t.z,a,p,t.y+r(-.547,.19));
     q.x+=w*.162;
     low.push(q);
     mid.push(place(lerp(q,peak,.44),-.24,r(-.08,.14),0));
   }
   let c=tint(leaf,.677+i*.123);
   b.band(low,mid,tint(c,.51),.044,true,null,null,c);
   b.cap(low,tint(c,.423),.029,true);
   for(let j=0;j<9;j++)b.tri(mid[j],mid[(j+1)%9],peak,tint(c,r(.822,1.332)),.026);
 }
 return b;
}
function shale(k){
 const b=new Shape(),r=rng(922+k*41);
 for(let j=0;j<6;j++){
   let p=v(r(-.917,.821),r(-.17,.29),r(-1,.766));
   b.orb(p,r(.284,.875),r(.397,1.589),r(.539,.897),j<2?r.pick(granite):r.pick(verdure),6,3,.21,false,.381);
 }
 return b;
}
export function foundation(land,site){
 const {p,radius,far,yaw,type,k}=site,scale=radius*.1;
 const r=rng(944+k*1473+land.seed);
 const key=k%(far?4:6);
 model(land,'island'+key+!!far,()=>island(key,far),p,scale,yaw,far?349:293,far?0:94);
 const treeCount=r.int(far?3:5,far?9:13);
 for(let j=0;j<treeCount;j++){
   let a=yaw+PI+r(-1.86,1.82),d=r(5.251,8.848)*scale;
   let q=radial(p.x,p.z,a,d,p.y-.021);
   let h=(far?.84:1)*scale*r(.615,1.412),style=r.int(0,4);
   if(type==='town'&&d<7.45*scale)continue;
   model(land,'bentPine'+style,()=>spruce(style),q,h,r(-.81,.554),far?255:216,59);
 }
 if(!far)for(let j=0;j<18;j++){
   let a=yaw+r(0,TAU),d=r(5.973,9.5)*scale;
   if(site.wet&&cos(a-yaw)>.852)continue;
   let q=radial(p.x,p.z,a,d,p.y+.097),h=scale*r(.254,1.35),j0=j%3;
   model(land,'rainMoss'+j0,()=>shale(j0),q,h,a,126,36);
 }
}

const scaleTable={2:1.192,3:1.61,4:1.154,5:1.145,11:1.286,12:1.441,13:1.138,16:1.144,18:1.393,19:1.021,20:1.233};

export function* isles(land){
 const sites=land.isles=[],slot=spec=>{spec.k=sites.length;sites.push(spec);return spec};
 for(let node of land.strikes){
   if(!node.bell)continue;
   const scale=scaleTable[node.i],p=place(node.p,0,-towerHeight*scale,0);
   const yaw=(node.x<0?.57:-.805)+.143*sin(node.s);
   slot({p,yaw,scale,node,type:'bell',radius:10.292*scale,wet:true});
 }
 const populate=(s,x,y,radius,type='rock',wet=false,yaw=(x<0?.512:-.489),far=false)=>{
   const q=land.route.at(s),p=v(q.x+x,y,q.z);
   return slot({p,radius,yaw,type,wet,far,s});
 };
 // Across the first saddle the skyline is busy. The wind shadow on the
 // far side opens up a view of the funnel all the way down to its foot.
 for(let args of [
   [-28,-28,-6,12,'town'],[-27,49,2,16,'mill'],
   [20,-34,-3.6,15.113,'mill',true,.368],[22,33,-5,11.71,'town',true,-.62],
   [59,26,-15,9,'rock'],[77,-71,.92,21.581,'town',true,.151,true],
   [102,100,17,20,'mill',false,-.696,true],
   [135,-43,-5.3,14.678,'mill',true,.779],[138,34,.81,13.717,'town',true,-.981],
   [176,72,8,18,'mill',false,-.588,true],
   [211,33,-1.411,16.432,'mill',true,-.876],[232,67,17.912,11.963,'town',true,-.38,true],
   [251,28,-13.645,12.814,'town',true,-.43],
   [276,51,1.942,11,'rock',true],[284,-78,2.879,18.673,'town',true,.58,true],
   [322,45,-13,7.75,'rock'],[329,-58,1.643,13.791,'mill',true,.739],
   [352,32,-4.53,13.75,'town',true,-.717],
   [378,-38,-1.193,14.41,'town',true,.617],[392,35,-8.726,15.243,'mill',true,-.634],
   [414,-80,11.487,20.12,'town',true,.279,true],
   [455,81,6.41,18,'mill',true,-.164,true],
   [480,-36,3.11,13.862,'mill',true,.721],[512,62,3.19,19.356,'town',true,-.512,true],
   [533,-53,3.384,21.29,'town',true,.851,true]
 ])populate(...args);
 for(let site of sites){
   foundation(land,site);
   if(site.type==='bell')ringingTower(land,site);
   settle(land,site);
   if(site.wet)waterfall(land,site,site.yaw);
   yield;
 }
}
