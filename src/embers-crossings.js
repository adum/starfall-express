import {v,PI,TAU,sin,cos,place,rng} from './math.js';
import {Shape} from './shape.js';
import {landmark,cable,iron,coal,rust,concrete} from './embers-frame.js';
import {soot} from './embers-light.js';

export function dial(b,c,r,angle){
 const point=(a,k,z=0)=>place(c,r*k*sin(a),r*k*cos(a),z);
 b.rod(place(c,0,0,-.36),c,r,0x989391,32,soot);
 b.hoop(c,v(0,0,1),r,.12*r,iron,32,6,soot);
 for(let i=0;i<12;i++){
   const a=TAU*i/12;
   b.bar(point(a,.74,.08),point(a,.96,.08),.071*r,.08*r,coal,soot);
 }
 b.bar(point(angle,-.16,.23),point(angle,.83,.23),.083*r,.079*r,coal,soot);
 b.bar(point(-1.08,-.12,.24),point(-1.08,.56,.24),.127*r,.089*r,coal,soot);
}

// Train shed with successive iron ribs, the last strips of glass and
// the station clock still suspended from a pair of tie rods.
function station(land,r){
 const {b,mount}=landmark(land,128,0);
 const at=(z,j)=>v(-21*cos(j*PI/18),9.5+10.7*sin(j*PI/18),z);
 for(let i=0;i<8;i++){
   const z=31.5-9*i;
   for(const k of [-1,1]){
     const base=v(k*21,-2,z);
     b.bar(base,v(k*21,9.6,z),.81,.86,iron,soot);
     b.block(place(base,0,2.73,0),1.64,3.7,1.77,concrete,soot);
     if(i<7){
       b.bar(v(k*21,9.21,z),v(k*21,9.21,z-9),.48,.47,iron,soot);
       b.bar(v(k*21,5.77,z),v(k*21,9.21,z-3),.22,.22,iron,soot);
     }
   }
   for(let j=0;j<18;j++){
     if(i===4&&j>4&&j<12||i===1&&j>12&&j<15)continue;
     const a=at(z,j),q=at(z,j+1);
     b.bar(a,q,.42,.5,iron,soot);
     if(i===0||i===7){
       b.bar(place(a,0,1.85,0),place(q,0,1.85,0),.29,.29,rust,soot);
       b.bar(a,place(q,0,1.85,0),.19,.19,coal,soot);
     }
     if(i<7){
       if(j%2===0)b.bar(a,at(z-9,j),.13,.16,iron,soot);
       if(r()<.23)b.tri(a,q,place(q,0,-r(.11,1.32),-r(2.3,8.9)),concrete,soot);
     }
   }
   if(i===0||i===5||i===7){
     b.bar(v(-20,13.35,z),v(20,13.35,z),.43,.45,rust,soot);
     for(let j=3;j<16;j+=2)b.rod(at(z,j),at(z,j).setY(13.35),.084,iron,5,soot);
   }
 }
 for(const k of [-1,1])b.rod(v(1.22*k,13.4,31.5),v(1.22*k,11.25,31.5),.116,rust,6,soot);
 dial(b,v(0,10.99,31.81),2.04,r(1.5,5.7));
 cable(b,v(-20,11,-22),v(19.7,14,-22),3.4);
 mount(b);
}

function wreck(bus){
 const b=new Shape(),n=bus?8:3,w=n*.702;
 b.block(v(0,1.25),w*2,1.34,3.01,rust,soot);
 b.block(v(0,3.46),w*2,.21,3.06,iron,soot);
 for(const k of [-1,1]){
   for(let j=0;j<=n;j++){
     const x=(j/n-.5)*(w*2-.23);
     b.block(v(x,2.58,1.42*k),.183,1.67,.14,iron,soot);
   }
   for(const x of [-w*.66,w*.66]){
     b.rod(v(x,.741,1.19*k),v(x,.741,1.64*k),.741,coal,12,soot);
   }
 }
 if(!bus)b.block(v(0,1.24),6.64,1.11,3.09,rust,soot);
 return b;
}

function road(land,r){
 const {b,mount}=landmark(land,127,0,-.21);
 for(const k of [-1,1]){
   for(const x of [23,43,66]){
     b.block(v(k*x,4.2),2.61,15.1,4.58,concrete,soot);
     b.bar(v(k*x,5.1),v(k*x,11,5.74),2,1.4,concrete,soot);
     b.bar(v(k*x,5.1),v(k*x,11,-5.74),2,1.4,concrete,soot);
   }
   b.block(v(0,10.47,k*4.24),157,1.17,.88,iron,soot);
   b.block(v(0,11.56,k*4.89),157,.859,.58,concrete,soot);
   for(let x=-75;x<75;x+=3){
     const p=v(x,11.87,k*4.92);
     if(x>10&&x<28)continue;
     b.bar(p,place(p,0,1,0),.1,.1,iron,soot);
     b.bar(place(p,0,1,0),place(p,3,1,0),.16,.16,iron,soot);
   }
   for(const x of [17,52]){
     const q=v(k*x,11.7,4.71);
     b.bar(q,place(q,k*1.61,8,0),.249,.261,iron,soot);
     b.bar(place(q,k*1.61,8,0),place(q,k*2.33,9.02,-2.44),.2,.24,iron,soot);
     b.block(place(q,k*2.33,8.91,-2.57),.613,.47,1.47,coal,soot);
   }
 }
 b.block(v(0,11.27),157,.83,10.02,concrete,soot);
 for(const [x,z,bus] of [[-23,2,0],[-9,1,1],[4,-2,0],[14,3,0],[34,1,1]]){
   b.add(wreck(bus),v(x,11.67,z),1,r(-.18,.36));
 }
 cable(b,v(13.6,10.37,4.47),v(30.6,10.37,4.47),6,.094);
 b.bar(v(20,9.8,4),v(14,5.15,6.23),.32,.47,rust,soot);
 mount(b);
 const bus=landmark(land,99,-24,.73,-.17);
 bus.mount(wreck(true),v(0,.49));
}

function truss(land,r){
 const {b,mount}=landmark(land,128,0,.125);
 for(const k of [-1,1]){
   const z=3.4*k;
   for(let x=-65;x<65;x+=5){
     const a=v(x,10.42,z),q=place(a,5,0,0);
     b.bar(a,q,.62,.66,rust,soot);
     if(x===15||x===20)continue;
     const h=6.66+.066*x;
     const peak=place(a,2.5,h,0);
     b.bar(a,peak,.43,.47,iron,soot);
     b.bar(q,peak,.43,.47,iron,soot);
     b.bar(peak,place(peak,5,.33,0),.57,.64,rust,soot);
     if(x%10===0)b.bar(a,place(a,0,0,-2*z),.46,.5,iron,soot);
   }
   for(const x of [-43,-22,22,43]){
     b.block(v(x,3,z),1.6,15,1.77,concrete,soot);
     b.bar(v(x,5,z),v(x+4,10,z),.57,.57,iron,soot);
   }
 }
 b.block(v(0,10.23),132,.391,6.62,coal,soot);
 cable(b,v(10,16,3),v(23,18,3),8.9);
 for(let i=0;i<9;i++){
   const x=r(11,20);
   b.bar(v(x,10,3),v(x-1.3,r(4,9),3.6),.116,.131,iron,soot);
 }
 mount(b);
}

export function crossing(land,plan){
 ({station,road,truss})[plan.districts[1]](land,rng(plan.seed+316));
}
