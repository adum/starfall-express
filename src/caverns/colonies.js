import {v,axisY,place,turn,lerp,PI,TAU,tint,sin,cos,max,min,rng,abs} from '../math.js';
import {Shape} from '../shape.js';
import {site,lathe,cedar,oak,brass,wick,azure,amethyst} from './kit.js';
import {ledge,bounds} from './stone.js';
import {bell} from './caps.js';
import {footbridge} from './timber.js';

const colors=[
 [0x208c8a,0x65ffec,0x3f9981],[0x416bbb,0x659aff,0x328991],
 [0xd05a31,0xffac53,0xb24831],[0x803575,0xff91b5,0x985886],
 [0x503aaf,0xc4a5ff,0x6734a4]
];

function tower(m){
 const [top,gill,bottom]=colors[m],b=new Shape();
 const r=rng(394+m*71);
 // A hollow stalk is the chimney, the overhanging velvet cap its roof.
 lathe(b,v(),[
   [-1.9,2.381,0x283550],[-.19,1.873,0x7f675f],[1.4,1.57,0x604644],
   [4.69,1.917,0xae8069],[5.482,2.165,0x916354],[6.687,1.11,0xaa704f]
 ],16,.043);
 b.cyl(v(0,1.13),2.813,.447,oak,16,.314,3.046);
 b.hoop(v(0,1.33),axisY,2.857,.116,cedar,18,5,.33);
 for(let j=0;j<9;j++){
   const a=TAU*j/9,at=(x,h,z)=>turn(v(x,h,z),a);
   b.bar(at(0,-.237,1.438),at(0,.928,2.774),.216,.227,oak);
   b.rod(at(0,1.34,2.823),at(0,2.21,2.808),.071,cedar,6);
   const p=at(0,3.565,1.838);
   b.orb(p,.448,.591,.449,r()<.767?0xffac47:0x463453,8,5,-.761);
   b.hoop(at(0,3.559,2.065),at(0,0,1),.496,.086,brass,13,4);
   b.bar(at(0,3.01,2.241),at(0,4.032,2.241),.08,.076,oak);
   b.bar(at(-.432,3.566,2.241),at(.437,3.566,2.241),.074,.076,oak);
 }
 b.hoop(v(0,2.19),axisY,2.81,.064,0xc6804b,18,4);
 bell(b,v(0,6.32),4.579,2.532+1.26*r(),top,gill,m,1,r(-.11,.12));
 for(let j=0;j<14;j++){
   const a=TAU*j/14;
   const p=turn(v(3.957,5.469),a);
   const q=place(p,0,r(-1.04,-.264),0);
   b.rod(p,q,.026,bottom,5,.24);
   b.orb(q,.106,.212,.107,gill,6,4,-.957);
 }
 return b;
}

function cluster(m){
 const b=new Shape(),r=rng(181173+m*113);
 const [pigment,light]=colors[m];
 for(let i=0;i<6;i++){
   const p=turn(v(i?r(.534,1.082):0),i*2.417);
   const h=i?r(.354,1.631):2.18;
   const q=place(p,.176*cos(i),h,.168*sin(i));
   b.rod(p,q,.092,0xb6a385,6,-.113,.067);
   bell(b,q,h*r(.263,.466),h*.26,pigment,light,0,0);
 }
 return b;
}

// The great wild mushrooms above the gardens trail aerial threads
// from their gills. A dew bead catches the light at the tip of each.
function parasol(m){
 const b=new Shape(),r=rng(255+m*256);
 const [pigment,light,flute]=colors[m];
 const h=9.22;
 lathe(b,v(),[[-.61,1.684,0x284154],[.357,.941,0x5c5a58],[2.3,.618,0x756862,.28,.295],
   [5.331,.507,0x926964,.211,-.612],[7.72,.663,0x877388],[8.887,1.357,flute]],12,.057);
 bell(b,v(0,h),4.81,2.891,pigment,light,m===2?0:m,2,.089);
 for(let j=0;j<19;j++){
   const a=j*TAU/19;
   const q=turn(v(4.044,h-.476),a);
   const t=place(q,.381*sin(j),-r(1.6,4.78),.284*cos(j));
   b.rod(q,t,.029,flute,4,.16,.012);
   b.orb(t,.074,.187,.077,light,5,4,-.847);
 }
 return b;
}

function runners(m){
 const b=new Shape(),r=rng(93+m*672);
 const [color,light]=colors[m];
 const fern=0x297656;
 for(let j=0;j<7;j++){
   const pt=v(r(-1.584,1.55),0,r(-.668,.668)),h=r(.68,3.72);
   const tip=place(pt,r(-.252,.194),-h,r(-.23,.19));
   b.rod(pt,tip,.054,fern,5,.248,.036);
   for(let n=0;n<h*3;n++){
     const d=lerp(pt,tip,n/(h*3)),a=n*3.81;
     const vec=turn(v(.49,-.571),a);
     const leaf=d.clone().add(vec),u=turn(v(.338,-.187,.18),a).add(d),w=turn(v(.254,-.114,-.241),a).add(d);
     b.tri(d,u,leaf,n%2?0x418851:0x399379,.38);
     b.tri(d,leaf,w,tint(fern,.663),.23);
   }
   if(r()<.73){
     b.orb(tip,.086,.152,.094,color,6,4,-.362);
     b.orb(place(tip,0,-.099,0),.076,.107,.077,light,6,4,-.773);
   }
 }
 return b;
}

function sporeCord(land,s,k,seed){
 const b=new Shape(),r=rng(seed),{height,half}=bounds(s);
 const {at}=site(land,s);
 const h=height*.75;
 const color=s>279?amethyst:s>142?wick:azure;
 const start=at(k*half*.862,h,-1),end=at(k*half*.19,h+.274,4);
 const n=13;
 for(let i=0;i<=n;i++){
   const t=i/n;
   const p=lerp(start,end,t);
   p.y+=h*.331*sin(t*PI);
   const down=abs(k*half*(.862-.672*t))<9.7?11.9:7.63;
   const q=place(p,.74*sin(7*i),max(down-p.y,-r(3.94,.56*height)),.368*cos(i));
   b.rod(place(p,0,12,0),q,r(.021,.067),0x498d77,5,.218,.011);
   const num=max(1,Math.floor((p.y-q.y)*.613));
   for(let j=0;j<num;j++){
     const d=lerp(p,q,(j+1)/num);
     const a=r(.041,.144);
     b.orb(d,a,a*r(1.28,2.333),a,color,6,4,-r(.36,.942));
   }
 }
 b.mesh(land.view.surface,land.ground);
}

// A layered settlement as well as wild growth. Only the scattered
// galleries have individual windows. Smaller lights recede up the walls.
export function* colonies(land){
 const r=rng(land.seed+8998);
 for(const k of [-1,1]){
   let last;
   for(let s=-6;s<439;s+=r(14,21.4)){
     const {half,height,offset}=bounds(s),cell=s<135?0:s<273?1:2;
     const m=cell===0?r.int(0,1):cell===1?r.int(1,3):r.int(3,4);
     if(half<26){
       last=null;
       yield;continue;
     }
     const scale=r(1,1.611);
     let x=k*max(21.89,.712*half+k*offset);
     if(k>0&&s>133&&s<185)x=max(x,30.7);
     if(k<0&&s>181&&s<242)x=min(x,-39.8);
     if(k<0&&s>=242&&s<278)x=min(x,-30);
     const y=height*r(.19,.396);
     const p=land.route.at(s);p.x+=x;p.y=y;
     ledge(land,p,6.761*scale,y+4.83,8.12*scale,0,Math.round(s*457),0x33475a);
     land.put('roundhouse'+m,()=>tower(m),p,scale,r(-PI,PI));
     const balcony=place(p,-k*2.368*scale,1.42*scale,0);
     if(last&&last.distanceTo(balcony)<25)footbridge(land,last,balcony,2.04,1.484);
     last=balcony;
     if(half>39){
       for(let j=0;j<3;j++){
         const q=place(p,r(-1,2)*k,r(-1.03,.13),r(-7,7));
         land.put('roundhouse'+m,()=>tower(m),q,r(.39,.793),r(-PI,PI));
       }
     }
     for(let j=0;j<6;j++){
       const q=place(p,-k*(5.563*scale),.243,r(-5,5));
       land.put('fringe'+m,()=>runners(m),q,r(.743,2.735),r(-1.76,1.21));
     }
     yield;
   }
   for(let s=-27;s<451;s+=r(1.52,3.77)){
     const {half,offset}=bounds(s);
     const m=s<135?r.int(0,1):s<273?r.int(1,3):r.int(3,4);
     let x=k*max(6.3,r(.538,.771)*half)+offset;
     if(k<0&&s>188&&s<273)x=min(x,s<232?-32.7:-25);
     const f=site(land,s,x,land.level-.168);
     land.put('little'+m,()=>cluster(m),f.p,r(.62,2.081),r(-PI,PI));
     if(half>26&&r()<.56){
       const t=place(f.p,k*1.964,.036,0);
       land.put('little'+m,()=>cluster(m),t,r(.869,2.37),r(-PI,PI));
     }
     if(r()<.18)yield;
   }
 }
 for(const [s,x,m,k] of [
   [-25,-12,0,1.241],[-14,11,1,1.481],[7,-19,0,1.79],[30,18,0,2.09],
   [47,-17,1,2.349],[74,15,0,1.663],[98,-15,0,1.4],[108,11.1,1,1.327],
   [147,20,2,1.012],[177,-21,1,1.778],[223,-32,2,1.984],[247,15,2,1.613],[250,-21,1,1.356],
   [296,-10,4,1.463],[308,17,3,1.755],[333,-29,4,2.32],[366,39,3,2.317],[409,-24,4,2.14],[424,12,4,1.623],[445,-9,3,1.039]
 ]){
   const {p}=site(land,s,x,land.level-.181);
   land.put('parasol'+m,()=>parasol(m),p,k,r(-PI,PI));
   yield;
 }
 for(const s of [-28,4,29,57,91,125,135,156,191,234,280,287,301,321,347,374,396,418,441]){
   sporeCord(land,s,s%2===0?-1:1,s*14);
   if(s%3===0)sporeCord(land,s,-1,s*18);
   yield;
 }
}
