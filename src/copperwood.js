import {v,axisY,axisZ,turn,place,sin,cos,TAU,PI,mix,lerp,clamp,dir,cross,hash,rng,min,max,floor,smooth,fract} from './math.js';
import {Shape} from './shape.js';
import {atmosphere} from './weather.js';
import {material} from './render.js';
import {level,meridian,induction,localTime} from './dune-line.js';

const ore=0x252443,blued=0x474864,heart=0xe27335,copper=0xff9843,lit=0xffce72,oil=0x963817,blue=0x38bcbe,patina=0x197786;
const mauve=0xa765ff,ice=0x83f8ff,petal=0xe165ff;
function bend(a,b,c,d,t){
 let u=1-t;
 return v().addScaledVector(a,u*u*u).addScaledVector(b,3*t*u*u).addScaledVector(c,3*t*t*u).addScaledVector(d,t*t*t);
}
function cable(b,pts,r,end,c,f=.56,n=6){
 let down,normal;
 let side=cross(dir(pts[0],pts[1]),axisZ).normalize();
 if(Shape.tile)n=min(n,4);
 for(let i=0;i<pts.length;i++){
   const k=i/(pts.length-1),radius=mix(r,end,k),tangent=dir(pts[max(0,i-1)],pts[min(i+1,pts.length-1)]);
   const V=cross(tangent,side).normalize(),U=cross(V,tangent).normalize();
   const next=[],N=[];side=U;
   for(let j=0;j<n;j++){
     const a=TAU*j/n,m=v().addScaledVector(U,cos(a)).addScaledVector(V,sin(a));
     next.push(pts[i].clone().addScaledVector(m,radius));
     N.push(m);
   }
   if(i)b.band(down,next,c,f,true,normal,N);
   down=next;normal=N;
 }
}
function spiral(p,r,a,h=0){return place(p,cos(a)*r,h,sin(a)*r)}
// Curved iron struts carry a second, counter-wound pair of copper
// filaments. A tree's actual paths are kept for the traveling charges.
function skeleton(seed,simple){
 const b=new Shape(),turns=[],tips=[],r=rng(seed);
 const coil=(j,z)=>v(1.16*sin(5.34*j+1)-.81+.61*j,11.61*j,.74*sin(5.61*j)+z);
 const N=simple?9:17;
 const conductors=simple?3:5;
 const thick=u=>1.219+1.641*(1-smooth(0,.413,u))+.31*cos(u*11)-.519*u;
 const core=(t,i,d)=>spiral(coil(t,0),thick(t)*d,3.619*t+.364*sin(8*t)+i*TAU/conductors);
 const points=(l,fn)=>Array.from({length:l+1},(_,i)=>fn(i/l));
 for(let j=0;j<conductors;j++){
   const path=points(N,t=>core(t,j,1));
   const R=path[0];
   const root=spiral(R,r(2.12,4.94),j*TAU/conductors+.416);
   const middle=spiral(lerp(R,root,.562),.445,j*TAU/conductors-PI/2,1.085);
   const toe=spiral(root,1.149,j*TAU/conductors+.22,-.94);
   const ankle=place(R,0,1.218,0);
   const leg=[place(toe,0,-5.813,0),toe,place(root,0,.023,0),middle,ankle,path[2]];
   cable(b,leg,.181,.432,j%2?oil:heart);
   if(!simple){
     const wire=leg.map((p,i)=>spiral(p,.241+i*.03,j*TAU/conductors+1.17,.119));
     cable(b,wire,.055,.107,lit,.742,5);
     cable(b,[place(toe,0,-3,0),place(root,0,.312,0),place(R,0,-.26,0),ankle],.116,.172,blued);
   }
   cable(b,[place(R,0,-2.782,0),...path],.364,.137,j%2?heart:ore,.786,6);
   turns.push(path);
   for(let i=0;i<N;i++){
     if(!simple&&i%2===1) b.rod(path[i],core((i+2)/N,j-1,1),.091,blued,5,.748,.073,true,false);
     if(i%3===0)b.rod(path[i],core(i/N,j+1,1),.071,copper,5,.64,.07,true,false);
   }
 }
 if(!simple)for(let j=0;j<2;j++){
   const strand=points(43,t=>spiral(coil(t,0),thick(t)+.164,PI*j-17.41*t));
   cable(b,strand,.142,.076,j?copper:heart,.733,6);
   turns.push(strand);
 }
 // Teal bracts form where the exposed copper has oxidised.
 const leaf=(p,a,s,k)=>{
   const v0=place(spiral(p,1.168*s,a),0,s*k,0);
   const mid=lerp(p,v0,.491),M=place(mid,0,.133*s,0);
   const l=spiral(mid,.274*s,a-PI/2),q=spiral(mid,.274*s,a+PI/2);
   b.tri(p,M,l,blue,.587);b.tri(l,M,v0,patina,.773);
   b.tri(p,q,M,patina,.712);b.tri(q,v0,M,ice,.791);
   if(!simple)b.rod(p,M,.034*s,lit,4,.561,.021*s,true,false);
 };
 function head(p,a,scale){
   const R=scale*(simple?.8:1);
   b.cyl(place(p,0,-R*.074,0),.148*R,.648*R,copper,7,.694,.383*R);
   if(!simple)b.cyl(place(p,0,.119*R,0),.431*R,.171*R,ore,8,.693,.489*R);
   for(let l=0;l<(simple?3:6);l++){
     const ang=a+TAU*l/(simple?3:6);
     const q=spiral(p,.659*R,ang,.32*R);
     const tip=spiral(p,(l%2?.844:1.137)*R,ang,.906*R);
     b.rod(p,q,.091*R,heart,5,.688,.062*R,true,false);
     b.rod(q,tip,.071*R,lit,5,.712,.029*R,true,false);
   }
   tips.push({p,scale,angle:a});
 }
 // A forked crown grows radially towards the field.
 const phases=simple?6:9;
 for(let j=0;j<phases;j++){
   const a=j*2.4+r(-.21,.21);
   const top=j/(phases-1);
   let t=.367+.62*top;
   const base=core(t,floor((a-3.619*t)*conductors/TAU+.5),.93);
   const R=7.991-4.263*top+r(-1.15,1.447);
   const span=r(4.813,6.063)+top*.643;
   const A=base,B=spiral(A,R*.198,a,span*.682);
   const C=spiral(A,R,a+.186,span*.157);
   const D=spiral(A,R,a,span);
   const arm=k=>bend(A,B,C,D,k);
   const pts=points(simple?5:8,arm);
   const Y=v(-sin(a),0,cos(a));
   const parted=(p,k,hand)=>p.clone().addScaledVector(Y,hand*(.071+.502*sin(k*PI)));
   const upper=pts.map((p,i)=>parted(p,i/(pts.length-1),1));
   const lower=pts.map((p,i)=>parted(p,i/(pts.length-1),-1));
   cable(b,upper,.277,.11,heart,.754);
   turns.push(upper);
   if(!simple){
     cable(b,lower,.341,.088,ore,.75);
     const twist=points(16,k=>arm(k).addScaledVector(Y,.477*sin(k*12.33)).addScaledVector(axisY,.344*cos(k*12.33)));
     cable(b,twist,.106,.051,copper,.64,5);
     for(let i=0;i<pts.length-1;i++){
       const z=i%2?upper:lower;
       b.rod(z[i],(i%2?lower:upper)[i+1],.094,copper,5,.61,.042,true,false);
     }
     const q=upper[5],tip=spiral(q,2.714,a-.97,r(1.886,3.612));
     const smaller=points(4,k=>bend(q,spiral(q,1.273,a-.717,.64),place(tip,0,-1.07,0),tip,k));
     cable(b,smaller,.162,.082,heart,.56,6);
     head(tip,a+.732,r(.528,.826));
     for(let h of [-1,1])leaf(smaller[2],a+h*.984,r(.839,1.169),.62);
     // Pendulous filaments. Little amber nodes hang like catkins.
     if(j%3!==2)for(let k=0;k<3;k++){
       const p=lower[k+3];
       const L=r(1.49,4.215);
       const G=place(p,.18,-L,.141);
       b.rod(p,G,.029,copper,4,.353,.019,true,false);
       for(let m=1;m<=4;m++){
         const bead=lerp(p,G,m/4);
         b.rod(bead,place(bead,0,-.261,0),.075,m%2?heart:lit,5,m%2?.56:-.51,.024,true,false);
       }
     }
   }
   for(let k=1;k<(simple?3:6);k++){
     let p=pts[pts.length-1-k],size=r(1.023,1.786);
     leaf(p,a+(k%2?1.332:-1.244),size,.57);
     if(!simple)leaf(p,a+(k%2?-1.349:1.431),size*.723,-.306);
   }
   head(D,a,r(.945,1.281));
 }
 return {b,turns,tips};
}

const stirVert=`
 attribute vec4 ink;
 uniform vec4 flux,ping;
 uniform vec3 eye,echoCenter;
 varying vec3 P;
 varying vec3 charge;
 void main(){
   float u=mod(flux.x-dot(position.xz,vec2(.023,.0097))+.116*sin(dot(position.xz,vec2(.032,.043))),9.732);
   float current=.118+.636*smoothstep(.44,1.512,u)*(1.-smoothstep(1.963,4.667,u))
     +.881*smoothstep(3.997,5.58,u)*(1.-smoothstep(7.692,9.725,u));
   float beat=sin(9.65*u+position.x*.183+position.z*.036);
   float signal=ping.z*(1.-smoothstep(10.,78.,distance(position,eye)));
   float impulse=ping.w*(1.-smoothstep(.43,7.,abs(length(position-echoCenter)-ping.x)));
   float f=min(1.,current+.055*beat+signal+.612*impulse);
   P=mix(normal,position,f);
   charge=mix(vec3(.38,.111,.241),ink.rgb,f*.794+.206);
   charge*=.565+.79*f+.207*impulse+.184*beat*f;
   charge+=vec3(.115,.226,.148)*(signal+impulse);
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;
const stirFrag=`
 ${atmosphere}
 varying vec3 P,charge;
 void main(){
   gl_FragColor=vec4(fogged(charge,P),1.);
 }
`;
export const blossom=u=>material(u,stirVert,stirFrag);
function corolla(b,tip,short){
 const {p,size:s,angle}=tip;
 const n=short?5:8;
 // Open and closed configurations share topology. At rest each corolla
 // folds into a lance. During induction it flares out into an eight-point star.
 for(let j=0;j<n;j++){
   let a=angle+j*TAU/n,R=j%2?.761:1.041;
   let first=b.count;
   const pet=(w,y,l,c)=>{
     const center=spiral(p,s*w*R,a,s*.918*y);
     const closed=spiral(p,s*w*.226,a,s*(.617*y+.653*w)*R);
     b.vert(spiral(center,s*l,a+PI/2),spiral(closed,s*l*.344,a+PI/2),c);
   };
   pet(.109,.209,0,0x341775);
   pet(.639,.966,.315,0x8425d6);
   pet(.759,.856,-.318,0x6842d6);
   pet(.616,.714,0,0xf381ff);
   pet(1.543,j%2?1.938:1.402,0,j%2?0xb37fff:0xffb1fa);
   let i=first;
   b.idx.push(i,i+1,i+3,i,i+3,i+2,i+1,i+4,i+3,i+3,i+4,i+2);
 }
 let o=b.count;
 b.vert(place(p,0,s*.439,0),place(p,0,.362*s,0),0x8038fe);
 b.vert(place(p,0,s*2.23,0),place(p,0,1.316*s,0),0xfed5ff);
 for(let j=0;j<n;j++){
   b.vert(spiral(p,.335*s,j*TAU/n,1.382*s),spiral(p,.119*s,j*TAU/n,.943*s),0xac88ff);
   const k=o+2+j,l=o+2+(j+1)%n;
   b.idx.push(o,k,l,k,o+1,l);
 }
}

function charge(land){
 const {groves,ribbon,view}=land,tile=view.tile,eye=view.camera.position;
 land.ambient.push(({age:t,wave},lights,steam)=>{
   const waveGain=view.u.ping.value.z;
   for(const tree of groves){
     const dist=tree.p.distanceTo(eye);
     if(dist>144)continue;
     const u=localTime(t,tree.birth);
     const gain=clamp(induction(u)+waveGain*smooth(78,10,dist));
     const glow=gain*(1-smooth(61,144,dist));
     const {size,seed,tips,veins}=tree;
     const close=dist<(tile?41:68),M=floor(t*19.3);
     for(let j=0;j<tips.length;j++){
       const tip=tips[j],k=glow*(.811+.169*sin(5.99*t+j*14.192));
       const s=tip.size,focus=place(tip.p,0,1.436*s,0);
       if(!close&&j%2===0)continue;
       lights.add(focus,7.673*s,6.696*s,0x9c33ff,k*.835,.394);
       if(glow<.19||!close)continue;
       lights.add(focus,2.511*s,2.418*s,0xf295ff,k*.843,.159);
       if(j%2===1||hash(j,M,seed)>.726)continue;
       for(let i=0;i<(tile?1:3);i++){
         let r=hash(M+seed+j,i),w=hash(M,i+j,seed);
         let end=spiral(tip.p,(1.517+r)*s,i*2.499+13.235*w,(1.83+r*1.43)*s);
         ribbon.bolt(focus,end,j+i*643+seed+M,.119*s,i?mauve:petal,glow*1.281,.549*s,6);
         lights.add(end,.644*s,.644*s,petal,k*.617,.1);
       }
       if(j&&hash(j,M>>1,seed)<.183&&tips[j-1].p.distanceToSquared(tip.p)<36*size*size){
         ribbon.bolt(place(tips[j-1].p,0,1.122*s,0),focus,M*54+j,.122*s,mauve,glow,.461*s);
       }
     }
     if(!close)continue;
     for(let i=0;i<veins.length;i++){
       const run=veins[i],rise=fract(t*(.671+hash(i,2,seed)*.435)+i*.193);
       const N=run.length-1;
       for(let j=0;j<N;j++){
         let d=rise*N-j;
         if(d<0||d>2.75)continue;
         const p=run[j],q=run[j+1];
         const A=lerp(p,q,clamp(d-1.75)),B=lerp(p,q,clamp(d));
         ribbon.line(A,B,size*(N>9?.368:.232),j%3===1?ice:mauve,glow*1.264);
         if(d<1&&i%2)lights.add(B,size*2.61,size*2.61,ice,glow*.773,.387);
       }
     }
   }
 });
}
export function* copperwood(land){
 const {seed,route,view}=land;
 const types=[],groves=land.groves=[];
 for(let i=0;i<3;i++){
   const simple=i===2;
   const motif=skeleton(seed+342*i,simple);
   let geo=land.model('canopy'+i,()=>motif.b);
   const end=simple?304:view.tile?176:214;
   geo.userData.cull=[0,end];
   geo.userData.ranges={bake:[0,simple?0:996],mirror:[0,simple?119:150],shadow:[0,simple?70:94]};
   types.push({...motif,geo});yield;
 }
 const rand=rng(seed+319);
 let flowers=new Shape();
 // Islands of copper where the alloy comes to the surface.
 const tree=(s,x,size,i,a,tag='')=>{
   let q=route.at(s);
   const p=v(q.x+x,0,q.z);
   p.y=max(level,land.floor(p.x,p.z))-.239;
   const {geo,tips,turns}=types[i];
   land.props.put(geo,p,size,a);
   const world=q=>turn(q,a).multiplyScalar(size).add(p);
   const list=tips.map(tip=>({p:world(tip.p),size:size*tip.scale,angle:tip.angle-a}));
   const veins=i===2?[]:turns.map(points=>points.map(world));
   const grove={tag,p,size,tips:list,veins,seed:rand.int(0,14028),birth:meridian(p.x,p.z)};
   for(const tip of list)corolla(flowers,tip,i===2);
   groves.push(grove);
 };
 const flush=()=>{
   const mesh=flowers.mesh(land.fx.bloom,land.atmos);
   flowers=new Shape();
 };
 for(let [s,x,scale,tag] of [
   [16,-26,.618],[54,24,.873],[88,-22,.684],[106,23.7,.766],
   [121,-17.6,.891,'orchard'],[141,-13.92,1.089,'spire'],[160,24,.852],
   [172,-24,.676],[191,-14.5,.547],
   [213,21.4,.621],[231,-19.5,.904,'nest'],[255,-25,1.188,'feast'],
   [272,-13.6,.863,'signal'],[284,23,.989],[305,-27,.819],
   [329,22,.66],[369,-19.1,.981],[399,-18,.593],[431,28,.876],[452,-28,1.098]
 ]){
   tree(s,x,scale,rand.int(0,1),rand(-PI,PI),tag);
   if(flowers.count>5300){flush();yield}
 }
 if(flowers.count)flush();
 for(let side of [-1,1])for(let i=-2;i<=16;i++){
   const t=i*30;
   if(i%4===1)continue;
   const d=rand(47,128);
   for(let j=0;j<(view.tile?2:4);j++)
     tree(t+rand(-19,19),side*(d+rand(-11,31)),rand(.326,1.148),2,rand(-PI,PI));
   if(flowers.count>5800){flush();yield}
 }
 if(flowers.count)flush();
 charge(land);
}
