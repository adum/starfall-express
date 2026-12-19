import {v,place,lerp,TAU,cos,sin,atan2,sqrt,fract,hash,windowed} from './math.js';
import {Shape} from './shape.js';
import {site} from './moon-hab.js';
import {sides,white,frost,steel,graphite,ink,yellow,orange,cyan,ice,casing} from './moon-kit.js';
import {frame} from './moon-crane.js';

const reach=5.804,shoulder=2.782,offset=10.966;
function turret(){
 const b=new Shape();
 casing(b,v(0,.252),4.055,1.193,4.135,.637,graphite);
 b.cyl(v(0,.943),1.785,.448,yellow,12,.49,1.59);
 b.cyl(v(0,1.534),1.49,.859,steel,12,.57,1.156);
 b.cyl(v(0,1.856),1.27,.192,cyan,12,-.695);
 for(const s of sides)casing(b,v(0,2.248,s*.68),1.93,1.333,.446,.184,yellow);
 return b;
}
function link(elbow){
 const b=new Shape(),r=elbow?.771:.941;
 b.rod(v(0,0,-.896),v(0,0,.896),r,ink,12,.472);
 b.rod(v(0,0,.886),v(0,0,1.022),r*.791,orange,12,.49);
 b.rod(v(0,0,.999),v(0,0,1.102),r*.492,frost,10,.69);
 b.rod(v(0,0,1.014),v(0,0,1.166),r*.261,graphite,8,.59);
 const high=elbow?reach-1.847:reach-.22;
 casing(b,v(0,high*.54),r*1.501,high,1.152,.311,yellow);
 b.block(v(0,high*.58,.58),r*.565,high*.579,.214,orange,.587);
 for(const s of sides){
   b.cyl(v(.82*r*s,high*.493),.257,high-.69,steel,7,.512);
   b.cyl(v(.824*r*s,1.516),.293,1.861,white,7,.523);
 }
 if(elbow){
   b.cyl(v(0,high+.288),.541,1.136,graphite,10,.512,.344);
   b.cyl(v(0,reach-.647),.279,1.201,frost,9,.62,.132);
   b.cyl(v(0,reach-.17),.239,.245,ice,8,-.89);
 }
 return b;
}
function seam(p,j,t){
 const k=t*1.947+1.26*j;
 return place(p,-j*(5.791+3.213*cos(k)),5.661+.146*sin(5*k),0);
}
function arc(j,t){
 const cycle=fract(t*.726+j*.222);
 return windowed(.127,.226,.72,.836,cycle)*(.451+.549*hash(Math.floor(t*43),j,2164));
}

// The elbow lies on the perpendicular bisector of the shoulder-tip
// segment. Both rigid links stay the same length through the whole weld.
export function welders({land,batch,pose,updates,particles}){
 const upper=batch(link(false),2),fore=batch(link(true),2);
 const chips=new Shape();
 chips.block(v(),.077,.269,.073,0xffb536,-.87);
 const spark=batch(chips,70,false);
 for(const j of sides){
   const base=site(frame.x+j*offset,frame.d-6.374);
   const root=place(base,0,shoulder,0);
   land.put('welder',turret,base);
   updates.push(({age:t,s})=>{
     if(s>195)return;
     const tip=seam(root,j,t),dx=tip.x-root.x,dy=tip.y-root.y;
     const q=sqrt(reach**2/(dx*dx+dy*dy)-.25);
     const joint=place(lerp(root,tip,.5),j*q*dy,-j*q*dx,0);
     upper(pose(root,0,0,atan2(root.x-joint.x,joint.y-root.y)));
     fore(pose(joint,0,0,atan2(joint.x-tip.x,tip.y-joint.y)));
     if(s<14||s>176)return;
     for(let k=0;k<31;k++){
       const u=fract(t*1.764+hash(k,j,9)),age=.567*u;
       const heat=arc(j,t-age);
       if(heat<.063)continue;
       const a=TAU*hash(k,j,21),speed=4.36+hash(k,j,19)*3.85;
       const vx=cos(a)*speed,vy=sin(a)*speed*.69;
       const p=seam(root,j,t-age);
       p.x+=age*vx;p.y+=age*(vy-6.23*age);p.z+=age*(1.865+hash(k,j,8)*4.345);
       spark(pose(p,0,0,atan2(-vx,vy-12.46*age),(.679+heat)*(1-u*u)));
     }
   });
   particles.push(({age:t,s},lights)=>{
     if(s>175)return;
     const p=seam(root,j,t),intensity=arc(j,t);
     lights.add(p,9.94,9.94,0x58cdff,intensity,.643);
     lights.add(p,4.77,4.77,0xfffdea,intensity,.658);
   });
 }
}
