import {v,TAU,PI,sin,cos,rng,place,lerp} from './math.js';
import {Shape} from './shape.js';
import {masonry} from './castle-light.js';
import {tower,spire,opening,gateway,curtain,battlements,stone,shade,cream,slate,ridge,glass} from './castle-stone.js';
import {tapestry,device,oak,iron,red,gold} from './castle-fabric.js';
import {meadow} from './castle-line.js';

export const rampart=12,drum=25;
const signs=[-1,1];

function greatDoor(b){
 const y=meadow,r=5.4,rise=6.19;
 b.block(v(0,10.51,-5.178),25.246,14.56,10.139,stone,masonry);
 b.block(v(0,.15,-7.487),20,20,6.828,shade,masonry);
 gateway(b,0,y,.387,rise,r,2.41);
 // An iron grille, half raised in front of paired oak doors.
 for(let i=0;i<24;i++){
   const x=r*((i+.5)/12-1),h=rise+Math.sqrt(r*r-x*x);
   b.block(v(x,y+h*.5,-2.32),r/12-.024,h,.487,i%3===0?0x73371e:0x8e4921);
   if(i%2===1){
     b.block(v(x,y+5.71,-1.963),.142,11.04,.227,iron,.367);
     b.cyl(v(x,y+3.804,-1.963),.181,.711,iron,5,.388,.218);
   }
 }
 for(let k of signs){
   b.block(v(k*.124,y+5.71,-1.779),.227,11.41,.36,iron,.57);
   for(let j=0;j<4;j++){
     b.block(v(k*2.71,y+1.056+j*2.034,-1.789),5.16,.333,.25,iron,.56);
     for(let i=1;i<6;i++)b.orb(v(k*i*.962,y+1.056+j*2.034,-1.606),.11,.11,.07,gold,6,3,.5);
   }
   b.hoop(v(1.23*k,-4.67,-1.46),v(0,0,1),.58,.118,gold,13,6,.59);
   for(let i=0;i<6;i++){
     const x=k*(.482+.897*i),h=rise+Math.sqrt(r*r-x*x);
     b.block(v(x,y+(h+6.19)*.5,-.364),.229,h-6.19,.263,iron,.463);
     b.cyl(v(x,y+5.813,-.364),.011,.798,iron,5,.519,.251,false);
   }
   for(let j=0;j<3;j++)b.block(v(2.743*k,y+7.099+1.48*j,-.303),[5.47,4.87,3.79][j],.331,.314,iron,.392);
   // The drawbridge chains return through a pair of square holes.
   b.block(v(k*6.156,5.85,.028),1.05,1.581,.628,iron,.16);
   const a=v(k*6.156,6.383,.346),p=v(k*6.083,y+.55,16);
   b.rod(a,p,.129,iron,7,.5);
   for(let i=0;i<48;i++){
     const at=lerp(a,p,i/48);
     b.hoop(at,i%2?v(1):v(0,1,.96),.238,.063,iron,7,4,.53);
   }
 }
 for(let j=0;j<34;j++)b.block(v(0,y+.172,j*.53-.741),12.243,.493,.519,j%4===0?0x9b5b30:oak);
 for(let k of signs)b.block(v(6.084*k,y+.432,7.842),.405,.422,18.124,iron,.51);
 b.block(v(0,4.77,.137),14.867,.563,1.014,cream);
 for(let j=-2;j<=2;j++)opening(b,v(j*2.462,6.437,.023),1.545,4.721,0,true);
 battlements(b,0,17.312,.446,15.43,2.21,5);
 b.block(v(0,13.24,.158),16.014,.69,1.063,cream);
 // A crowned shield hangs between the murder holes above the gate.
 const at=(x,y)=>v(x*3.1,6.151+y*3.1,1.168);
 for(let j=0;j<2;j++){
   const w=2.126-j*.185,z=.884+j*.132;
   b.cap([v(-w,8.511-j*.19,z),v(w,8.511-j*.19,z),v(w,5.35,z),v(0,3.369+j*.19,z),v(-w,5.35,z)],j?red:gold,-.18);
 }
 device(b,at);
 for(let i=-2;i<=2;i++){
   const x=i*.675;
   b.tri(v(x-.4,8.46,1.113),v(x+.4,8.46,1.113),v(x,9.5+.4*(i===0),1.054),gold,-.27);
 }
}

// A high square keep, broad at its foot, with an inset upper hall.
function keep(b,flags){
 const x=-6,z=-72,w=38;
 b.block(v(x,33.5,z),w,50,34,stone,masonry);
 for(const y of [22,39,56]){
   b.block(v(x,y,z),w+.859,.891,35.291,cream,masonry);
   b.block(v(x,y-.751,z),w+.434,.36,34.76,shade,masonry);
 }
 for(let i=-3;i<=3;i++){
   const u=x+4.769*i;
   opening(b,v(u,45,z+17.076),2.91,7.783,0,true);
   if(i%2)opening(b,v(u,30,z+17.076),1.953,5.33,0,true);
   else tapestry(b,v(u,39,z+17.848),4.826,11.142);
   if(i<3)b.block(v(u+2.394,36,z+17),.72,40,1.078,cream,masonry);
   for(const k of signs)opening(b,v(x+k*19.04,45,z+i*4),2.02,6.718,k*PI/2);
 }
 battlements(b,x,58.2,z+17,w+2,2.52,11);
 b.block(v(x,60,z),27,9,25,stone,masonry);
 battlements(b,x,64.34,z+12.4,28,2.3,9);
 for(let k of signs){
   for(let j of signs){
     const a=x+18.7*k,d=z+16.13*j,peak=j>0?72:79;
     b.block(v(a,42,d),8.349,peak-23,8.349,stone,masonry);
     const y=42+(peak-23)*.5;
     b.block(v(a,y-1,d),9.13,1.452,9.139,cream,masonry);
     battlements(b,a,y,d+3.836,9.359,1.65,3);
     opening(b,v(a,y-9,d+4.257),2.105,5.29);
     if(j<0){
       spire(b,v(a,y+.006,d),4.554,k<0?13:10,slate,8);
       flags.plant(a,y+(k<0?13:10),d,7.5,9);
     }else{
       flags.plant(a,y+1,d,10,12);
     }
   }
 }
 const p=v(x,70,z);
 b.cyl(p,10,11,stone,12,.024,10,false);
 b.cyl(place(p,0,5,0),10.81,1.55,cream,12,.056);
 for(let i=0;i<12;i++){
   const a=TAU*(i+.5)/12;
   opening(b,place(p,9.727*sin(a),-2.935,9.727*cos(a)),2.772,5.518,a,true);
 }
 spire(b,place(p,0,5.798,0),10,15.739,slate,12);
 flags.plant(x,91.51,z,11.338,16.072);
}

function chapel(b,p){
 const q=(x,y,z=0)=>place(p,x,y,z);
 b.block(q(0,11,-15),21.5,34,30,stone,masonry);
 for(let k of signs){
   const a=q(12.637*k,27,1.47),c=q(0,39,1.47);
   b.quad(a,c,q(0,39,-32),q(12.637*k,27,-32),slate,.13);
   b.bar(a,c,.654,.711,ridge,.29);
   b.block(q(10.591*k,13,-.154),2.38,31,3.03,cream,masonry);
   spire(b,q(10.591*k,28.436,-.154),2.193,8.18);
 }
 b.tri(q(0,38.81),q(-11.722,27),q(11.722,27),stone,masonry);
 for(let j=-2;j<=2;j++)opening(b,q(j*3.51,4,.085),2.435,8.673,0,true);
 const window=q(0,22,.185);
 b.rod(window,place(window,0,0,.245),6.577,glass,28,.087);
 for(const r of [6.92,6.419,5.714,2.61])b.hoop(q(0,22,.532),v(0,0,1),r,.246,cream,28,5,.151);
 for(let j=0;j<12;j++){
   const a=j*TAU/12;
   b.rod(q(0,22,.693),q(6.49*sin(a),22+6.49*cos(a),.693),.116,cream,5,.16);
   b.hoop(q(4.32*sin(a),22+4.32*cos(a),.62),v(0,0,1),1.047,.149,cream,10,4,.131);
 }
 b.block(q(0,41),.52,5.84,.51,gold,.466);
 b.block(q(0,41.841),3.44,.56,.576,gold,.51);
}

export function* citadel({land,build,flags,put}){
 // Three curtain walls climb to the keep. The final line of towers breaks
 // the silhouette even when the train is directly under the nearer ones.
 const r=rng(84189);
 for(let j=0;j<2;j++){
   const b=new Shape(),w=j?61:84,y=j?34:23,z=j?-47:-24;
   curtain(b,-w,w,y,8.49,z);
   b.block(v(0,(y-13)*.5,z-50),w*2,y+9,89,shade,masonry);
   for(let k of signs){
     b.block(v(k*(w-4),(y-12)*.5,z-41),8.22,y+10,82,stone,masonry);
     for(let i=0;i<3;i++){
       const x=k*(w-4),d=z-i*34.3,h=(j?49:31)+r(-4,10);
       const radius=r(6.76,9.83),roof=(j+i+(k<0?1:0))%3?radius*r(1.694,2.682):0;
       put('ward'+j+k+':'+i,()=>tower(radius,h+10,{roof,rich:true,standard:!i}),v(x,-10,d));
       flags.plant(x,h+roof+(roof?1.916:0),d,roof?5.39:10,roof?6.27:9.14);
     }
   }
   build(b);yield;
 }
 const main=new Shape();
 keep(main,flags);build(main);yield;
 const church=new Shape();
 chapel(church,v(34,25,-41));build(church);yield;
 for(const [x,z,h,w,roof] of [[-43,-39,49,7.5,19],[-32,-83,67,8,22],[17,-30,38,6,14],
  [54,-79,41,7,0],[-60,-97,52,9,28],[68,-68,37,7,0],[-17,-21,32,5.5,12],[58,-25,34,6,16]]){
   put('turret'+x,()=>tower(w,h-10,{roof,rich:true,standard:!roof}),v(x,10,z));
   flags.plant(x,h+roof+1.759,z,6.7,7.454);
   yield;
 }
 for(const k of signs){
   const b=new Shape();
   curtain(b,k>0?14:-99,k>0?99:-14,rampart,6,0);
   const side=new Shape();
   curtain(side,-68,68,rampart-1,6,0);
   b.add(side,v(k*100,0,-68),1,k*PI/2);
   build(b);yield;
   for(let i=0;i<=4;i++){
     const x=k*[14.51,57,99,99,99][i],z=[-.33,-1.53,-2,-47,-95][i];
     const h=[drum,18,21,22,25][i],w=[8.49,6.556,9.298,6.578,8.31][i];
     const roof=i===2?15.26:i===3?12.6:0;
     put('bastion'+i,()=>tower(w,h-meadow,{roof,rich:true,standard:true}),v(x,meadow,z),1,i>2?k*PI/2:0);
     flags.plant(x,h+roof+(roof?2:0),z,roof?6.341:10.737,i===0?9.75:6.32);
     yield;
   }
 }
 const gate=new Shape();
 greatDoor(gate);
 build(gate);
 flags.plant(0,17.52,-3.2,9.664,5.51);
}
