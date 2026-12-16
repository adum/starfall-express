import {v,TAU,sin,cos,mod,max,min,windowed,hash} from './math.js';
import {Shape} from './shape.js';
import {clef,note} from './notation.js';
import {score} from './piano-score.js';

const hues=[0xffb531,0x46e8ff,0xff7eab,0xffe096];
const melody=score.filter(n=>n.hand);

// The melody is written around two flying staves. Each note springs
// off its line as it is played and leaves a brief light on the staff.
export function* staves(land){
 const lines=[];
 for(const [s,start,end] of [[77,0,4.8],[263,9.6,16.8]]){
   const f=land.route.frame(s),b=new Shape();
   const yaw=Math.atan2(-f.f.x,-f.f.z);
   const path=(x,h=0)=>f.xyz(x,22.7+7.84*cos(.067*x+.52)+.039*x+h,7.41*sin(x*.072));
   for(let j=0;j<5;j++){
     let last=path(-69,(j-2)*1.33);
     for(let x=-67;x<=69;x+=2){
       const p=path(x,(j-2)*1.33);
       b.rod(last,p,.061,0xffbd4e,5,-.538,.061,true,false);
       last=p;
     }
   }
   b.mesh(land.view.surface,land.atmos);
   land.put('scored clef',()=>clef(0xffca52,-.87),path(-52),2.63,yaw);
   const notes=melody.filter(n=>n.at>=start&&n.at<end);
   const markers=notes.map(({pitch,at},i)=>{
     const x=(i+.5)*100/notes.length-46;
     const p=path(x,(mod(Math.round((pitch-62)*7/12),9)-4)*.665);
     const color=hues[i%4],pair=i%4===2;
     const head=land.actor('pitched'+(i%4),()=>note(color,pair,-.77),p,1.81,yaw);
     head.layers.set(1);
     return {p,head,color,at};
   });
   lines.push({s,markers});
   yield;
 }
 land.updaters.push(({s:tail,age})=>{
   for(const {s,markers} of lines)for(const marker of markers){
     const {p,head,at}=marker;
     head.visible=tail>s-213&&tail<s+38;
     if(!head.visible)continue;
     const t=age-at,w=marker.bounce=windowed(-.049,.149,.192,.667,t);
     head.position.y=p.y+2.86*w;
     head.rotation.z=.09+.141*sin(age*3.3+at)+.318*w;
     head.scale.setScalar(1.737+.814*w);
   }
 });
 return lights=>{
   for(const {markers} of lines)for(const {p,head,color,bounce} of markers){
     if(!head.visible||!bounce)continue;
     lights.add(p,6.28,7.31,color,.912*bounce,.71);
   }
 };
}

// Bursts of footlights resolve the last chord in the sky. Sample each
// spark's flight directly, so seeking back to the cadence is repeatable.
const bouquets=[
 [21.6,-37,21,-485,0xff9839],[22.5,-9,33,-509,0x65eaff],
 [22.8,-61,24,-509,0xff4f9a],[23.4,-32,22,-496,0xffdd61],
 [24.0,23,33,-504,0xff8566]
];
export function encoreLights({age},lights){
 for(let n=0;n<bouquets.length;n++){
   const [at,x,y,z,c]=bouquets[n],t=age-at;
   if(t<-.62||t>=2.079)continue;
   if(t<0){
     for(let j=0;j<9;j++){
       const d=t-.017*j;
       lights.add(v(x+2.1*d,y+53*d,z),2.17,3.63,c,1-j*.11,.526);
     }
     continue;
   }
   lights.add(v(x,y,z),17.71,17.71,c,max(0,1-3*t),.364);
   for(let i=0;i<33;i++){
     const a=TAU*i/33+.31*n,speed=12+15*hash(i,n,36),dz=hash(i,n,4)-.5;
     const fade=windowed(0,.099,.523,1.543+.526*hash(i,n,9),t);
     for(let j=0;j<3;j++){
       const q=max(0,t-j*.052),r=speed*(1-Math.exp(-1.509*q));
       const p=v(x+r*sin(a),y+r*cos(a)-5.68*q*q,z+dz*r);
       const w=(j?1.62:3.18)*min(1,1.45*fade);
       lights.add(p,w,w,j?c:i%3?c:0xfff8cf,fade*(1.08-j*.31),j?.131:.54);
     }
   }
 }
}
