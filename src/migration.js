import {v,axisX,axisY,axisZ,TAU,PI,dir,cross,rng,min,max,sin,cos,abs,sqrt,pow,place,tint,smooth,blend,mix,lerp,orient} from './math.js';
import {Shape} from './shape.js';
import {curve,trim,white,sky,navy,iron} from './astronomy.js';

// A wing is a series of swept airfoil sections. Its spots, leading edge,
// gills and the tapering tips share the same travelling wave in the shader.
function* manta(young){
 const b=new Shape(),rand=rng(4382);
 const deep=young?0x103582:0x322182,iris=young?0x008ec5:0x8641db,hue=young?0x15efff:0xff7ef0;
 const neon=young?0xffef9e:0x67ffef;
 const body=(s,q,k,upper,lift=0)=>{
   const lead=-.184+.321*pow(s,1.581),chord=.414*pow(1-s,1.333)*(.906+.094*cos(s*TAU));
   const z=lead+chord*q;
   const thick=(.057/(1+49*s*s)+.008)*(1-s*.886)*pow(max(0,sin(q*PI)),.546);
   const dip=(1-s)*(.012*cos(q*PI*1.75)+.006*sin(PI*s*3.57));
   return v(k*.5*s,dip+upper*(thick+lift),z);
 };
 for(const k of [-1,1]){
   for(let upper of [-1,1]){
     const point=(s,q,l=0)=>body(s,q,k,upper,l);
     const resolution=young?15:26,rows=young?10:17;
     const color=(s,t)=>{
       let wing=blend(deep,iris,.15+.523*pow(sin(PI*s),2)+.186*s);
       let c=upper>0?wing:blend(wing,0xa0ddff,.697*(1-smooth(.06,.53,s)));
       if(t<.074)c=blend(c,neon,.63);
       if(t>.89)c=blend(c,hue,.644);
       return c;
     };
     for(let i=0;i<=resolution;i++)for(let j=0;j<=rows;j++){
       if(!j&&i%8===0)yield;
       const s=.999*i/resolution,q=j/rows;
       const u=dir(point(max(0,s-.004),q),point(min(1,s+.004),q)),w=dir(point(s,max(0,q-.007)),point(s,min(1,q+.007)));
       let normal=cross(w,u).normalize().multiplyScalar(k*upper);
       const n=b.vert(point(s,q),normal,color(s,q),upper>0?.533:-.198);
       if(i&&j){
         let a=n-rows-2;
         b.idx.push(a,a+1,n,a,n,n-1);
       }
     }
     yield;
     const line=(s,q,offset=.001026)=>point(s,q,offset);
     for(let row=0;row<3;row++){
       const mark=(t)=>line(.112+.778*t,.231+.261*row+.075*sin(8.92*t+row*1.163));
       const col=row===1?neon:hue;
       curve(b,mark,resolution,t=>.00048+.00062*sin(PI*t),col,-.791,4);
       for(let j=0;j<9;j++){
         let pt=mark((j+.09*row)/9),r=rand(.0024,.0062)*(1-.057*j);
         b.orb(pt,r*1.22,r*.672,r,j%3===1?white:neon,6,3,-.947,false);
       }
     }
     for(let j=0;j<(young?10:36);j++){
       let s=rand(.067,.849),q=rand(.106,.891),r=rand(.0009,.0028);
       b.orb(line(s,q,.0005),r,r*.789,r,rand.pick([white,neon,trim]),5,3,-.878,false);
     }
     yield;
     if(upper<0)for(let j=0;j<5;j++){
       const slit=q=>line(.017+q*.114,.331+.046*j-.072*sin(q*2.21),.00066);
       curve(b,slit,7,t=>.0017*sin(PI*t)+.00041,0x373588,.193,5);
     }
   }
   yield;
   // Luminous edging and curved cephalic fins on either side of the mouth.
   curve(b,s=>body(s,.011,k,1),32,s=>.0036-.00231*s,neon,-.93,6);
   curve(b,s=>body(s,.975,k,1),32,s=>.0022-.00119*s,hue,-.628,6);
   const horn=t=>v(k*(.061+.027*sin(t*3.29)),.006-.013*sin(PI*t)+.047*t*t,-.117-.128*t);
   curve(b,horn,14,t=>.0243*(1-t)+.0035,deep,.614,10);
   curve(b,t=>place(horn(t),k*(.025-.022*t),0,0),14,.0026,neon,-.923,6);
   const p=body(.136,.15,k,1,.0038);
   b.orb(p,.013,.014,.017,iron,10,7,.678);
   b.orb(place(p,.003*k,.006,-.009),.0125,.012,.013,trim,10,6,-.812);
   b.orb(place(p,.005*k,.01,-.015),.0076,.008,.008,iron,8,5,.82);
   b.orb(place(p,.0061*k,.016,-.019),.0033,.0033,.0033,white,6,4,-1);
 }
 curve(b,t=>v((t-.5)*.118,-.009+.006*sin(PI*t),-.183+.015*cos(PI*t*2)),17,.0054,navy,.32,7);
 b.tri(v(0,.022,.089),v(0,.078,.181),v(0,.009,.215),iris,-.2);
 for(let side of [0,1,-1]){
   yield;
   const tail=t=>v(side*(.012+.042*t+.014*sin(t*7)),.014*cos(t*7+side),.155+t*(side?.552:.883));
   const n=young?20:32;
   curve(b,tail,n,t=>(side?.005:.0123)*(1-t)+.0014,side?hue:deep,side?-.739:.58,6);
   if(!side)curve(b,t=>place(tail(t),0,.0127-.011*t,0),n,.00176,neon,-.883,5);
   for(let j=0;j<6;j++)b.orb(tail(.162+j*.159),.0043,.0043,.007,neon,6,4,-1,false);
 }
 yield;
 return b;
}

function* shoals(pass){
 const rand=pass.rand;
 for(let side of [-1,1]){
   const s=new Shape(),fish=new Shape();
   fish.orb(v(),.32,.41,1,0xffd978,8,5,-.684,false);
   fish.tri(v(0,.61,1.521),v(0,-.54,1.521),v(0,.04,.689),0xfa764c,-.826);
   fish.tri(v(-.361,.046,.451),v(.361,.046,.451),v(0,.048,-.676),white,-.727);
   const anchor=pass.group();
   for(let j=0;j<62;j++){
     let t=rand(),angle=rand(0,TAU),p=v(side*(50+12*sin(6*t)+rand(-8,8)),24*sin(7*t+.86*side)+rand(-8,8),116-281*t);
     const length=rand(.349,1.25);
     s.add(fish,p,length,PI+side*.337*cos(t*5));
     if(j%3===0)pass.lamp(anchor,p,5.336*length,0xffc756,.387,.225,.257);
   }
   pass.mesh(s,anchor);
   yield;
   pass.animate(t=>{anchor.position.set(4.52*sin(.916*t+side),3.118*cos(1.411*t),t*34.787);});
 }
}
export function* migration(pass){
 const parent=pass.geometry(yield* manta(false),2,2.937,1.67);
 yield;
 const calf=pass.geometry(yield* manta(true),2,3.573,4.633);
 const rand=pass.rand,drift=pass.alt?rand(-14,13):0;
 const animals=[
   [parent,108,-47,23,-144,61,8,-22,-1.194,.582],
   [calf,50,22,-6,-171,42,6,-18,-1.08,2],
   [calf,58,61,33,-107,41,2,-17,-.645,3.54],
   [calf,58,-116,1,-184,55,5,-28,-.924,5],
   [parent,82,16,85,41,27,8,-13,-.46,1.5],
   [calf,49,61,69,49,27,6,-18,-.294,4.9],
   [calf,56,-167,-40,-148,48,13,-29,-.868,5.39]
 ];
 for(let [model,size,x,y,z,dx,dy,dz,bank,phase] of animals){
   const ray=pass.mesh(model,pass.root,v(),size);
   pass.animate(t=>{
     let a=1.251*t+phase;
     const pos=v(x+dx*t+drift,y+dy*t+3.761*sin(a),z+dz*t);
     const f=v(dx,dy+4.705*cos(a),dz).normalize();
     orient(ray,pos,f,bank+.214*sin(.868*t+phase));
   });
 }
 yield;
 yield* shoals(pass);
}
