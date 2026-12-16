import {T,v,place,lerp,dir,cross,axisY,axisZ,TAU,PI,cos,sin,clamp,mix,max,smooth,windowed,blend} from './math.js';
import {Shape} from './shape.js';

const orange=0xff612b,berry=0xe83346,cream=0xffb064;
const ink=0x221635,blue=0x113053,gold=0xffb32e;

function cap(){
 const b=new Shape();
 b.orb(v(0,.21,1.32),2.12,.26,1.65,blue,32,8,.52);
 b.orb(v(0,.16,1.38),2.03,.19,1.66,0x0b1935,32,8,.26);
 b.cyl(v(0,.51,0),2.31,.94,blue,32,.29,2.41);
 b.hoop(v(0,.33),axisY,2.34,.092,gold,32);
 b.cyl(v(0,.68),2.37,.24,0x1593a0,32,.31,2.42);
 b.cyl(v(0,1.11),2.42,.84,0x176886,32,.26,2.96);
 b.orb(v(0,1.56),2.96,.58,2.96,0x1a7694,32,10,.21);
 b.hoop(v(0,1.48),axisY,2.914,.094,gold,36);
 b.orb(v(0,2.13),.26,.136,.26,gold,12,6,.59);
 b.rod(v(0,1.07,2.29),v(0,1.07,2.89),.731,blue,24,.28);
 b.hoop(v(0,1.07,2.89),axisZ,.681,.092,gold,24);
 const star=i=>{
   const a=i*PI/5,r=i%2?.257:.563;
   return v(sin(a)*r,1.07+cos(a)*r,2.932);
 };
 for(let j=0;j<10;j++)b.tri(star(j),star(j+1),v(0,1.07,3.1),j%2?cream:gold,-.51);
 for(let k of [-1,1])b.orb(v(1.96*k,.68,1.32),.193,.193,.193,gold,10,7,.65);
 return b;
}

function mantle(){
 const b=new Shape();
 b.orb(v(),4.64,4.58,4.24,orange,40,28,-.33,true,.93);
 b.orb(v(0,-2.47,.26),3.87,2.171,3.429,orange,32,18,-.23);
 for(const k of [-1,1]){
   b.orb(v(k*2.87,-1.17,3.17),.704,.307,.319,0xff4d54,16,8,-.25);
   for(const [x,y,z,r] of [[3.28,.82,2.92,.252],[3.65,.43,2.59,.152],[3.33,1.43,2.59,.13],[2.57,2.6,2.58,.19],[2.15,2.82,2.7,.111]]){
     b.orb(v(k*x,y,z),r,r,.14,0xffbd68,10,6,-.26);
   }
   let prev;
   for(let i=0;i<=9;i++){
     const t=i/9,p=v(k*(1.31+t*.97),1.54+.24*sin(t*PI),3.72-.534*t);
     if(prev)b.rod(prev,p,.109,0x822438,6,.05,.109,true,false);
     prev=p;
   }
 }
 // Smile follows the contour of the mantle, with a pink tongue just
 // inside the dark rim.
 let last;
 for(let i=0;i<=24;i++){
   const x=i/12-1,y=x*x;
   const p=v(x*.93,-1.34+.18*y,4.11-.019*y);
   const q=v(x*.93,-2.14+.98*y,3.89+.18*y);
   const lip=lerp(p,q,.65+.34*y);lip.z+=.038;
   if(last){
     b.quad(last.p,p,lip,last.lip,ink);
     b.quad(last.lip,lip,q,last.q,0xff7181,-.18);
   }
   last={p,q,lip};
 }
 return b;
}
function eye(){
 const b=new Shape();
 b.orb(v(),.968,1.132,.56,0x6a2732,24,16,.31);
 b.orb(v(0,.027,.054),.911,1.062,.566,0xfff7da,24,16,-.35);
 b.orb(v(0,-.01,.237),.773,.928,.558,0x392043,24,16,.21);
 b.orb(v(0,.124,.366),.704,.771,.485,0x0d1029,24,15,.12);
 b.orb(v(-.245,.467,.791),.228,.248,.099,0xffffff,12,8,-1);
 b.orb(v(.279,-.29,.777),.104,.116,.073,0xc3f9ff,10,6,-1);
 return b;
}

// Sample a smooth path through each arm's control points. Each cross
// section and its suckers rotate as one, integrating the bent segments
// from the shoulder to preserve the length of a curling arm.
function path(points,i){
 const j=Math.floor(i),t=i-j;
 const a=points[max(0,j-1)],b=points[j],c=points[j+1]||b,d=points[j+2]||c;
 return b.clone().lerp(c,t*t*(3-2*t))
   .addScaledVector(c.clone().sub(a),.5*t*(1-t)*(1-t))
   .addScaledVector(d.clone().sub(b),-.5*t*t*(1-t));
}
function arm(root,material,knots,side,index){
 const b=new Shape(),chain=[],points=knots.map(([x,y,z])=>v(side*x,y,z));
 const count=6*(points.length-1),n=14;
 let last;
 for(let i=0;i<=count;i++){
   const t=i/count,p=path(points,i/6),start=b.count;
   const tangent=dir(path(points,max(0,i-1)/6),path(points,Math.min(count,i+1)/6));
   const along=cross(tangent,axisZ).normalize(),out=cross(along,tangent);
   const w=(1.25-.99*t*t)*(1.-.83*smooth(.91,1,t));
   const row=[];
   for(let j=0;j<n;j++){
     const a=TAU*j/n;
     const normal=out.clone().multiplyScalar(cos(a)).addScaledVector(along,sin(a));
     const color=cos(a)>.57?blend(0xff7c49,cream,t):blend(berry,orange,.57+.37*t);
     row.push(b.vert(p.clone().addScaledVector(normal,w),normal,color,-.26));
   }
   if(last)for(let j=0;j<n;j++){
     const k=(j+1)%n;
     b.idx.push(last[j],last[k],row[k],last[j],row[k],row[j]);
   }
   if(i>4&&i<count-2&&i%3===0){
     for(let k of [-1,1]){
       const q=p.clone().addScaledVector(out,.936*w).addScaledVector(along,k*.343*w);
       b.hoop(q,out,.184*w,.075*w,0xffddac,9,5,.27);
       b.rod(q,q.clone().addScaledVector(out,.046*w),.132*w,0xc55462,8,.16);
     }
   }
   chain.push({p,start,end:b.count,t});last=row;
 }
 const m=b.mesh(material,root);
 m.frustumCulled=false;
 const {position,normal}=m.geometry.attributes;
 position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
 return (t,raise,swing)=>{
   let x=chain[0].p.x,y=chain[0].p.y,prev=chain[0].p;
   for(const link of chain){
     const {p,start,end,t:u}=link;
     const reach=smooth(.08,.76,u);
     const flex=.158*reach*sin(2.34*t+index*1.9-u*4.63);
   const a=side*(flex+reach*(raise*.19+swing*(.29+.43*u))+.48*raise*smooth(.1,.44,u)*(1-smooth(.4,.8,u)));
     const c=cos(a),s=sin(a);
     x+=c*(p.x-prev.x)-s*(p.y-prev.y);
     y+=s*(p.x-prev.x)+c*(p.y-prev.y);
     for(let j=start;j<end;j++){
       const k=3*j,dx=b.pos[k]-p.x,dy=b.pos[k+1]-p.y;
       position.setXYZ(j,x+c*dx-s*dy,y+s*dx+c*dy,b.pos[k+2]);
       normal.setXYZ(j,c*b.norm[k]-s*b.norm[k+1],s*b.norm[k]+c*b.norm[k+1],b.norm[k+2]);
     }
     prev=p;
   }
   position.needsUpdate=normal.needsUpdate=true;
 };
}

export function oona(land){
 const {route,view}=land,mat=view.surface;
 const root=new T.Group();
 root.userData.mobile=true;
 land.ground.add(root);
 const home=route.frame(229).xyz(-14.2,8.76);
 const head=mantle().mesh(mat,root);
 const hat=cap().mesh(mat,head);
 hat.position.set(.61,3.61,-.21);
 hat.rotation.set(.084,.11,-.177);
 const eyes=[],arms=[];
 for(let k of [-1,1]){
   const e=eye().mesh(mat,head);
   e.layers.set(1);
   e.position.set(1.76*k,-.13,3.86);e.rotation.y=.31*k;
   eyes.push(e);
   arms.push(
     arm(root,mat,[[2,-2,0],[4.1,-3.9,.24],[6.5,-3.7,.5],[8.47,-1.71,.44],[8.54,.68,.63],[7.31,1.75,1],[6.53,1.08,1],[6.96,.52,.92]],k,arms.length),
     arm(root,mat,[[1,-2,-1],[3.7,-4.67,-1.7],[5.53,-6.38,-2.17],[7.42,-6.16,-2.45],[8.81,-4.54,-2.63],[8.24,-3.92,-2.88]],k,arms.length+1),
     arm(root,mat,[[.54,-2,-.7],[1.38,-4.53,-2.23],[2.45,-6.9,-2.89],[3.41,-8.38,-3.36],[4.26,-8.46,-3.03],[4.73,-7.89,-2.88]],k,arms.length+2),
     arm(root,mat,[[.9,-2,1.39],[1.47,-3.98,2.29],[2.15,-6.35,2.99],[3.57,-7.26,3.18],[5.01,-6.78,3.19],[5.26,-5.69,3.03],[4.68,-5.24,3],[4.16,-5.68,3.16]],k,arms.length+3)
   );
 }
 const targets=[{node:head,radius:5.21},{node:root,y:-4.71,radius:5.22}];
 land.updaters.push(({age:t,wave})=>{
   root.visible=t>5.53&&t<16.63;
   if(!root.visible)return;
   if(t>8.44&&t<14.72)view.keeperTarget=targets;
   const hello=windowed(9.43,11.62,13.75,14.74,t);
   const reply=windowed(.071,.52,1.97,2.71,wave)*windowed(8.1,9.31,14.63,15.3,t);
   const bob=sin(t*2.39);
   root.position.copy(home);
   root.position.y+=.47*bob+.83*reply;
   const look=view.camera.position;
   root.rotation.y=clamp(Math.atan2(look.x-home.x,look.z-home.z),.16,1.54);
   const blink=max(windowed(10.87,10.942,11.01,11.105,t),windowed(13.91,14,14.08,14.17,t));
   for(const e of eyes)e.scale.y=1-.94*blink;
   head.rotation.set(.064+.132*reply*sin(wave*8.23),.072*hello,.09*sin(2.17*t)-.14*reply);
   head.scale.y=1+.027*bob;
   for(let i=0;i<arms.length;i++){
     const lift=i===0?max(hello*.63,reply):i===4?reply:0;
     arms[i](t,lift,lift*sin(7.3*t+.67*i));
   }
 });
 land.reply=({wave},lights,steam)=>{
   if(!root.visible||wave<.24||wave>2.61)return;
   const pop=windowed(.24,.67,1.99,2.61,wave);
   const heart=root.localToWorld(v(6+.42*sin(4*wave),4.04+wave*1.76,1.44));
   const w=(3.84+.24*sin(wave*13))*pop;
   steam.add(heart,w,w,0xff296b,pop,9,.09*sin(6*wave));
   lights.add(heart,8.41,8.41,0xff406b,.42*pop);
   for(let j=0;j<7;j++){
     const a=TAU*j/7+wave*.84,d=2.55+wave*.71;
     lights.add(place(heart,d*cos(a),d*sin(a),.64),1.17,1.17,0xffda53,pop,.87);
   }
 };
}
