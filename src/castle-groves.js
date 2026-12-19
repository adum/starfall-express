import {v,place,sin,cos,TAU,tint,rng,abs} from './math.js';
import {Shape} from './shape.js';
import {ground} from './castle-country.js';

function canopy(seed,near){
 const b=new Shape(),r=rng(seed*369+971);
 const green=[0x467d32,0x397945,0x798f33,0x446d26,0x458749,0x788e21][seed];
 const tall=seed===1;
 const bark=0x503327;
 if(!near){
   b.cyl(v(0,2),.678,6,bark,5,.026,.345,false);
   b.orb(v(0,6),tall?2.31:4.1,tall?6.03:4.16,tall?2.47:4.182,green,6,4,.04,false,.438);
   b.orb(v(1.5,5.76,1.44),2.86,2.64,2.98,tint(green,1.13),5,3,.012,false,.557);
   return b;
 }
 b.rod(v(0,-1.4,0),v(-.19,2.27,.144),.918,bark,8,.113,.57,false);
 b.rod(v(-.19,2.27,.144),v(.137,6,-.7),.611,bark,8,.133,.257,false);
 for(let i=0;i<8;i++){
   const a=TAU*i/8,d=r(2.34,3.87)*(tall?.54:1);
   const tip=v(d*sin(a),r(4.65,6.39),d*cos(a));
   b.rod(v(0,2.758),tip,.364,bark,6,.137,.167,false);
   const p=place(tip,0,.496,0);
   b.orb(p,r(1.56,2.694),r(1.673,2.73),r(1.71,2.53),tint(green,r(.77,1.129)),7,4,.02,false,.577);
   for(let j=0;j<2;j++){
     const q=place(p,r(-1.947,1.949),r(.167,1.814),r(-1.465,1.873));
     b.orb(q,r(.729,1.38),1.057,r(.89,1.616),tint(green,r(1.09,1.537)),5,3,0,false,.732);
   }
 }
 b.orb(v(.241,7.41,0),tall?2.41:3.742,tall?5.61:3.086,tall?2.77:3.141,tint(green,1.218),9,5,0,false,.593);
 return b;
}

function wildflowers(seed){
 const b=new Shape(),r=rng(671+seed);
 for(let i=0;i<32;i++){
   const p=v(r(-2.7,2.7),-.145,r(-1.81,1.721)),h=r(.422,1.116);
   const c=r.pick([0x68851f,0x528339,0x9aaf35,0x86a337]);
   b.tri(place(p,-.165,0,0),place(p,.164,0,.12),place(p,.23,h,-.22),c);
   b.tri(place(p,0,0,.181),place(p,0,0,-.231),place(p,-.23,h,.15),c);
   if(i%4===1)continue;
   const tint=r.pick([0xfdf7df,0xffc72c,0xfc3a20,0xe01325,0xffad1a,0xfffca2]);
   b.orb(place(p,.22,h-.061,-.23),.178,.121,.16,tint,4,2,-.234,false);
 }
 return b;
}
function hedge(seed){
 const b=new Shape(),r=rng(81+seed),c=r.pick([0x3d6626,0x3b641e,0x315c28]);
 for(let j=-1;j<=1;j++){
   const h=r(.7,1.364);
   b.orb(v(j*1.61,h*.314,0),1.624,h+1.059,1.236,tint(c,r(.874,1.399)),6,4,.01,false,.483);
 }
 return b;
}

function sheep(graze){
 const b=new Shape();
 const black=0x46302e;
 for(let k of [-1,1])for(let j of [-1,1])b.cyl(v(.344*k,.409,.572*j),.113,.86,black,5);
 b.orb(v(0,1.006),.682,.674,1.106,0xffefd4,8,5,.034,false,.739);
 b.orb(v(0,graze?.53:1.263,1),.39,.472,.454,black,7,4,.012,false);
 for(let k of [-1,1])b.orb(v(k*.369,graze?.709:1.396,1.162),.281,.103,.137,black,5,3);
 return b;
}

export function clearing(site){
 const {land,local}=site;
 const track=[],rides=[];
 for(let s=-156;s<608;s+=7)track.push(local(land.route.at(s)));
 for(let s=-62;s<483;s+=6)rides.push(site.trail(s,10.57,s>165));
 site.clear=(x,z,d)=>!track.some(p=>(p.x-x)**2+(p.z-z)**2<d*d)
   &&!rides.some(p=>(p.x-x)**2+(p.z-z)**2<(d*.61+5.41)**2);
}

export function* groves(site){
 const {land,world,put,clear,plots}=site,r=rng(34801);
 function plant(x,z,size,kind=r.int(0,5)){
   const y=ground(x,z);
   if(y< -10.1||!clear(x,z,7.1*size+(z>169&&x<-140?15:5))||plots.some(([u,d,w])=>(u-x)**2+(d-z)**2<(w+4.2*size)**2))return;
   const angle=r(0,TAU);
   // Both tree meshes share exactly the same location and trunk.
   const pos=world(x,y-.571*size,z);
   for(const near of [true,false]){
     const g=land.model('oak'+kind+near,()=>canopy(kind,near));
     g.userData.cull=near?[0,109]:[109,546];
     g.userData.ranges=near?{bake:[1,0],mirror:[0,73]}:{bake:[0,546],mirror:[73,340]};
     land.props.put(g,pos,size,angle);
   }
 }
 // The patchwork fields are bounded by low hedgerows and stands of oak.
 for(let i=-12;i<=10;i++){
   for(let j=-8;j<=9;j++){
     const x=38*i-11*j,z=43*j+9*i;
     if(abs(x)<199&&abs(z)<181)continue;
     const count=r.int(2,13);
     for(let k=0;k<count;k++)plant(x+r(-12,12),z+r(-10,11),r(.726,1.74));
     if(r()<.28)continue;
     const horizontal=r()<.51;
     for(let k=0;k<10;k++){
       const a=x+(horizontal?3.83:-1.07)*k,d=z+(horizontal?.911:4.33)*k;
       const y=ground(a,d);
       if(y<-10||!clear(a,d,5.1))continue;
       const type=r.int(0,3);
       put('hedge'+type,()=>hedge(type),v(a,y,d),r(.91,1.201),horizontal?-.237:1.32);
     }
   }
   yield;
 }
 for(let j=0;j<256;j++){
   const k=r.sign();
   plant(r(126,157)*k,r(-139,-8),r(.66,1.237));
   if(j%39===0)yield;
 }
 for(const [x,z,spread,n] of [[-211,101,32,52],[-158,156,12,14],[-224,185,27,27],[-140,1,27,28],[-75,178,13,14],
    [-194,236,24,14],[143,87,24,28],[118,2,5,8],[158,-51,17,21],[218,-95,17,18]]){
   for(let j=0;j<n;j++)plant(x+r(-spread,spread),z+r(-spread,spread),r(.737,1.337));
 }
 for(let i=0;i<380;i++){
   const x=r(-239,220),z=r(-77,243);
   if(z<22&&abs(x)<121)continue;
   const y=ground(x,z);
   if(y< -10.466)continue;
   const kind=r.int(0,4);
   const g=land.model('flowers'+kind,()=>wildflowers(kind));
   g.userData.cull=[0,104];g.userData.ranges={bake:[1,0],shadow:[0,0],mirror:[0,0]};
   land.props.put(g,world(x,y,z),r(.68,1.181),r(0,6.283));
 }
 for(let i=0;i<107;i++){
   const x=r()<.45?r(-217,-189):r(181,256);
   const z=x<0?r(115,173):r(-127,4);
   const h=ground(x,z),graze=i%3!==0;
   if(h> -10.178&&clear(x,z,6)&&!plots.some(([u,d,w])=>(u-x)**2+(d-z)**2<w*w))put('sheep'+graze,()=>sheep(graze),v(x,h,z),r(.842,1.29),r(0,6.283));
 }
}
