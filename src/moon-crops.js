import {v,cos,sin,PI,TAU,place,turn,lerp,rng,tint} from './math.js';
import {Shape} from './shape.js';
import {tuft} from './foliage.js';
import {gardens} from './moon-plan.js';
import {floor,span} from './moon-dome.js';
import {site} from './moon-hab.js';
import {sides,radial,casing,white,steel,graphite,teal,orange,amber,
 yellow,cyan,ice} from './moon-kit.js';

const green=[0xa2ea37,0x6ece21,0x48c735,0x31b942,0x79d820],
  petal=[0xffbd02,0xffe735,0xff9827];

// The canopy is lit from inside the greenhouse. Preserve some of that
// colour even on the side of a leaf facing away from the low Sun.
function foliage(b,p,w,h,d,c,r,n=7){
 const first=b.ink.length;
 tuft(b,p,w,h,d,c,r,n,.224,.117);
 for(let i=first+3;i<b.ink.length;i+=4)b.ink[i]=81;
}
function leaf(b,p,yaw,w,h,length,c){
 const at=(x,y,z)=>turn(v(w*x,h*y,length*z),yaw).add(p);
 const a=at(0,.016,0),m=at(0,.793,.526),tip=at(0,.536,1);
 for(const s of sides){
   const q=at(s,.511,.432),r=at(s*.657,.57,.838);
   b.tri(a,m,q,tint(c,.643),-.315);
   b.quad(m,q,r,tip,c,-.517);
 }
}

function citrus(id){
 const b=new Shape(),rand=rng(31967+id*1967);
 const bark=0x804628;
 b.rod(v(),v(.128,5.36),.621,bark,8,.171,.274,false);
 for(let j=0;j<8;j++){
   const a=(j+.341*rand())*TAU/8;
   const stem=radial(rand(1.168,2.638),rand(4.072,6.24),a);
   b.rod(v(.042,rand(1.463,2.869)),stem,.237,bark,6,.218,.146,false);
   foliage(b,stem,1.977,1.727,1.884,rand.pick(green),rand,7);
   for(let k=0;k<3;k++){
     const angle=a+rand(-1.342,1.342);
     const p=radial(1.722,rand(-.743,.473),angle).add(stem);
     const fruit=rand.pick([0xff9c02,0xffbd00,0xff6913,0xff4822]);
     b.orb(p,.359,.377,.345,fruit,6,3,-.624,false,.572);
     leaf(b,place(p,0,.218,0),angle-.43,.204,.347,.651,0xa3ef24);
   }
 }
 foliage(b,v(0,6.682),2.349,1.773,2.289,0xabeb23,rand);
 return b;
}

function banana(id){
 const b=new Shape(),random=rng(4779+id*14);
 const crown=v(.655,8.1,.13);
 b.rod(v(),crown,.54,0x95a534,8,-.171,.289,false);
 for(let i=0;i<14;i++){
   const a=i*2.4,len=random(3.438,5.467),rise=1.78+i*.289;
   const color=random.pick(green);
   const at=(u,k)=>{
     const p=radial(len*u,2.34*rise*u-6.721*u*u,crown.x*.1+a);
     p.add(crown);
     return p.add(turn(v(k*1.273*sin(PI*u),-.435*Math.abs(k),0),a));
   };
   for(const s of sides)for(let j=0;j<6;j++){
     const u=j/6,t=(j+1)/6;
     b.quad(at(u,0),at(u,s),at(t,s),at(t,0),s>0?color:tint(color,.764),-.423);
   }
 }
 for(let j=0;j<7;j++){
   const a=TAU*j/7;
   b.rod(radial(1.344,6.165,a),radial(.716,7.619,a),.22,yellow,5,-.622,.333);
 }
 return b;
}

function sunflower(id){
 const b=new Shape(),random=rng(421+id*14);
 const tip=v(.566,9.41,.471),stem=v(0,5.072);
 b.rod(v(),stem,.215,0x508426,7,-.326,.168);
 b.rod(stem,tip,.172,0x7faa12,7,-.384,.117);
 for(let j=0;j<6;j++){
   const p=lerp(v(),tip,.179+j*.127);
   leaf(b,p,j*2.223,.816,1.935,random(2.543,3.566),random.pick(green));
 }
 const normal=v(.054,.319,1).normalize();
 const at=(a,r,z)=>place(tip,sin(a)*r,cos(a)*r,-.31*cos(a)*r+z);
 for(let j=0;j<19;j++){
   const a=TAU*j/19,k=random(2.402,2.996);
   const c=random.pick(petal);
   const p=at(a,k,-.117),mid=at(a,k*.621,.266),inside=at(a,.836,0);
   for(let s of sides){
     const q=at(a+s*.217,1.804,.087);
     b.tri(inside,mid,q,orange,-.546);
     b.tri(mid,p,q,c,-.763);
   }
 }
 b.rod(tip,tip.clone().addScaledVector(normal,.384),1.247,0xa74402,13,-.511,1.081);
 b.rod(tip.clone().addScaledVector(normal,.383),tip.clone().addScaledVector(normal,.646),.949,0x53240a,12,-.352,.707);
 for(let j=0;j<7;j++)b.orb(at(TAU*j/7,.786,.551),.124,.142,.128,amber,4,2,-.544,false);
 return b;
}

// Hydroponic trays are stacked around an illuminated feed pipe.
function growTower(wide){
 const b=new Shape(),rand=rng(2917);
 b.cyl(v(0,6.63),.813,13.23,teal,12,.481,.498);
 for(let j=0;j<5;j++){
   const height=1.197+j*2.521,r=3.221-.176*j;
   b.cyl(v(0,height),r*.78,.819,white,12,.485,r);
   b.cyl(v(0,height+.418),r,.193,graphite,12,.513);
   b.cyl(v(0,height-.392),r*.816,.17,ice,12,-.659);
   if(wide){
     b.cyl(v(0,height+1.075),r,1.113,green[j],8,-.41,r-.425,false);
     continue;
   }
   for(let k=0;k<8;k++){
     const a=k*TAU/8+.52*j;
     const p=radial(r-.556,height+.373,a);
     for(let i=0;i<5;i++)leaf(b,p,a+i*1.138,.669,rand(1.159,2.671),1.215,rand.pick(green));
     if(k%2)b.orb(place(p,0,1.175,0),.466,.617,.473,0xff4030,5,3,-.572,false);
   }
 }
 b.cyl(v(0,13.716),1.56,.245,cyan,12,-.81);
 return b;
}

function trough(type,wide){
 if(wide){
   const b=new Shape();
   b.block(v(0,.831),8.357,1.619,3.84,white,.41);
   for(let k=-1;k<=1;k++){
     b.orb(v(k*2.491,2.27),1.846,1.276,1.72,green[k+2],5,3,-.43,false,.664);
     if(!type)b.block(v(k*2.516,2.73,1.072),.892,.78,.747,0xff4316,-.516);
   }
   return b;
 }
 const b=new Shape(),r=rng(879+type*153);
 casing(b,v(0,.777),8.349,1.395,3.818,.451,white);
 casing(b,v(0,1.393),8.459,.518,3.847,.487,steel);
 casing(b,v(0,1.703),8.08,.163,3.417,.423,0x6f421f);
 b.block(v(0,.991,1.91),6.126,.371,.079,type?teal:orange,.447);
 for(let i=0;i<4;i++)for(let j of sides){
   const p=v((i-1.5)*1.866,1.723,j*.782);
   for(let k=0;k<8;k++)leaf(b,p,k*2.483,.53,r(1.14,2.896),r(.692,1.269),r.pick(green));
   if(type===0){
     b.orb(place(p,0,1.28,0),.591,.662,.593,r.pick([0xff5427,0xff3421,0xff6c0d]),6,3,-.547,false,.672);
     leaf(b,place(p,0,1.776,0),i,.345,.398,.727,0x95c516);
   }
 }
 return b;
}
function planter(wide){
 const b=new Shape();
 b.cyl(v(0,.524),3.612,1.042,steel,14,.491,4.07);
 b.cyl(v(0,1.039),4.11,.266,amber,14,-.472);
 b.cyl(v(0,1.239),3.692,.279,0x654038,14,.481);
 if(wide){
   b.cyl(v(0,1.61),3.349,.573,green[1],10,-.422,3.714);
   return b;
 }
 for(let j=0;j<21;j++){
   const a=j*TAU/21;
   const p=radial(2.69,1.38,a);
   for(let k=0;k<3;k++)leaf(b,p,a+k*2.137,.377,.666+.223*cos(j),1.082,green[(j+k)%5]);
 }
 return b;
}

export function* crops({land}){
 for(let i=0;i<gardens.length;i++){
   const {x,d,r}=gardens[i],size=r/span;
   const ground=site(x,d,floor*size);
   const point=(r,y,a)=>radial(r,y,a).multiplyScalar(size).add(ground);
   const put=(key,model,p,scale,yaw=0)=>land.put(key,model,p,scale*size,yaw);
   // Beyond the station the little leaves in each bed are subpixel.
   // Trade them for the same mass of foliage until the coach draws near.
   const bed=(key,model,p,scale,yaw=0)=>{
     for(const wide of [false,true]){
       const g=land.model(key+(wide?' far':''),()=>model(wide));
       g.userData.cull=wide?[146,415]:[0,146];
       land.props.put(g,p,scale*size,yaw);
     }
   };
   const orchard=i%2===0;
   const yaw=orchard?.894:-.554;
   const rand=rng(88291+i*17);
   bed('planter',planter,ground,1.691);
   const center=point(0,2.178,0);
   if(orchard)put('citrus1',()=>citrus(1),center,1.949,.497);
   else bed('hydroponic',growTower,center,1.31);
   for(let j=0;j<7;j++){
     const angle=yaw+(j+.476)*TAU/7;
     const p=point(11.132,1.297,angle);
     bed('planter',planter,point(11.132,0,angle),1);
     if(orchard){
       const id=j%3;
       if(j%2)put('citrus'+id,()=>citrus(id),p,rand(1.073,1.453),angle);
       else put('banana'+id,()=>banana(id),p,rand(.804,1.026),angle);
     }else if(j%3===1)bed('hydroponic',growTower,p,.812);
     else put('sunflower'+j%3,()=>sunflower(j%3),p,rand(.863,1.297),yaw+rand(-.411,.394));
   }
   yield;
   for(let j=0;j<13;j++){
     const angle=yaw+TAU*j/13;
     if(j===0||j===7)continue;
     const p=point(20.257,.04,angle);
     const type=(j+i)%2;
     bed('trough'+type,wide=>trough(type,wide),p,1,angle);
     if(j%3===1){
       put('sunflower0',()=>sunflower(0),point(18.093,.02,angle),.736,angle);
     }
   }
   yield;
 }
}
