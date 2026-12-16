import {v,PI,TAU,cos,sin,windowed} from './math.js';
import {Shape} from './shape.js';
import {floorAt} from './rift-terrain.js';

// Two layers of cut-paper rays with a scalloped white centre. These
// stay in world space so the characters can pass in front of them.
function flash(){
 const b=new Shape();
 for(const [r,z,c] of [[1,0,0xff7c0f],[.85,.021,0xffdf36],[.54,.038,0xfffce2]]){
   const point=i=>{
     const a=PI*i/11,d=r*(i%2?.38:.94+.166*cos(2.87*i));
     return v(d*cos(a),d*sin(a),z);
   };
   for(let i=0;i<22;i++)b.tri(v(0,0,z),point(i),point(i+1),c,-.83);
 }
 return b;
}
function star(){
 const b=new Shape();
 const at=i=>{
   const a=TAU*i/10+PI*.5,r=i%2?.481:1;
   return v(r*cos(a),r*sin(a),0);
 };
 for(let i=0;i<10;i++){
   b.tri(at(i),at(i+1),v(0,0,.355),i%2?0xffb618:0xfff564,-.61);
   b.tri(at(i+1),at(i),v(0,0,-.355),0xffcd33,-.5);
 }
 return b;
}
function ring(c){
 const b=new Shape();
 const p=(i,r)=>v(cos(TAU*i/48)*r,0,sin(TAU*i/48)*r);
 for(let i=0;i<48;i++)b.quad(p(i,1),p(i,.952),p(i+1,.952),p(i+1,1),c,-.84);
 return b;
}

export function impacts(land,cast){
 const spark=cast.batch(flash(),512),stars=cast.batch(star(),2048);
 const rings=[0xfffc9f,0x99faff].map(c=>cast.batch(ring(c),256));
 const {stamp}=cast,eye=land.view.camera.position;
 const glows=[],clouds=[];
 function bonk(x,y,z,t,size,sign){
   const yaw=Math.atan2(eye.x-x,eye.z-z),d=t/.38;
   const big=size>2.8;
   const w=windowed(0,.037,.094,.264,t);
   const r=size*(big?.961:1.179);
   const cx=x+sin(yaw)*size*.78,cz=z+cos(yaw)*size*.78;
   if(w>.01){
     stamp(spark,cx,y+.31*size,cz,yaw,0,(t*2.21+.28)*sign,w*r);
     if(big||(x-eye.x)**2+(z-eye.z)**2<38**2)
       glows.push({p:v(cx,y+.3*size,cz),r:size*5.2,a:w});
   }
   if(d>0&&d<1){
     const h=1.68*size*(1-(1-d)**3);
     stamp(rings[sign>0?0:1],x,y,z,yaw,1.32,0,h,h*(1-d*.71),h);
     for(let i=0;i<(big?11:4);i++){
       const a=sign*(2.399*i+.03+d*.15),l=r*(.527+1.16*d),q=l*cos(a);
       const b=size*(i%3?.173:.31)*windowed(0,.164,.59,.995,d);
       if(b>.003)stamp(stars,cx+q*cos(yaw),y+.46*size+sin(a)*l+size*d,cz-q*sin(yaw),yaw,0,a+t*10,b);
     }
   }
 }
 function dizzy(x,y,z,t,size,lift,team){
   for(let k=0;k<2;k++){
     const a=t*9+PI*k,u=cos(a)*size*1.29;
     stamp(stars,x+u,y+size*(1.31+.218*sin(a)),z+sin(a)*size,team?-.47:.64,0,a,size*.271*(lift-.31));
   }
 }
 function ripple(p,t){
   if(t<.006||t>1.36)return;
   const r=t/.012,fade=windowed(0,.07,.81,1.36,t);
   // A circle of stars skips up the side slopes at the same speed as
   // the tumbling front. Keep the rail crossing clear.
   for(let i=0;i<90;i++){
     const a=i*TAU/90,x=p.x+r*cos(a),z=p.z+r*sin(a);
     const d=x-land.route.atZ(z).x;
     if(d*d<17)continue;
     const y=floorAt(d,z)+.82+1.62*sin(8*t+i*.37)**2;
     const size=fade*(.2+.48*t);
     stamp(stars,x,y,z,Math.atan2(eye.x-x,eye.z-z),0,a+10*t,size);
     glows.push({p:v(x,y,z),r:4.2*size,a:fade*.69});
   }
 }
 function dust(x,y,z,t,size,team){
   if(clouds.length>=60)return;
   const s=t/.38;
   for(let k of [-1,1]){
     const p=v(x+size*k*(.39+.93*s),y+size*(.16+.58*s),z+.291*k*s);
     clouds.push({p,r:size*(.69+1.53*s),a:(1-s)*.88,k,team});
   }
 }
 function particles(state,lights,steam){
   if(state.high>.94)return;
   for(const {p,r,a} of glows)lights.add(p,r,r,0xffd250,a,.36);
   for(const {p,r,a,k,team} of clouds)steam.add(p,r,r*.864,team?0x9eeafe:0xffd5a1,a,.215*k+.5,.2*k);
 }
 return {bonk,dizzy,ripple,dust,particles,begin(){glows.length=clouds.length=0}};
}
