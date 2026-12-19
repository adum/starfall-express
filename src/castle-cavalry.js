import {T,v,sin,cos,PI,max,min,atan2,smooth} from './math.js';
import {Shape} from './shape.js';
import {blue,red,azure,gold,iron,wine,device} from './castle-fabric.js';
import {ground} from './castle-country.js';
import {approach,bridge,station} from './castle-line.js';

const bays=[0x884626,0xf1ecdb,0x423443];
const sides=[-1,1];
function charger(color,royal){
 const b=new Shape(),cap=royal?wine:blue;
 b.orb(v(0,1.815),.731,.79,1.918,color,11,6,.137,false,.693);
 b.orb(v(0,1.886,-1.151),.795,.789,.88,color,9,6,.139,false);
 b.rod(v(0,1.729,1.048),v(0,3.314,1.93),.722,color,10,.141,.395);
 b.rod(v(0,2.12,.844),v(0,3.616,1.619),.274,iron,7,.098,.197);
 b.rod(v(0,1.784,-1.723),v(0,1.061,-2.957),.175,iron,7,.119,.352);
 b.rod(v(0,1.061,-2.957),v(0,.735,-3.446),.352,iron,7,.083,.031);
 for(const k of sides){
   const p=(z,y,d=0)=>v(k*(.774+d),y,z);
   // Cloth over the flanks, with a contrasting edge and the rider's arms.
   b.quad(p(-1.808,2.266),p(.941,2.401),p(1.383,1.075,.127),p(-1.924,.844,.128),cap,-.127);
   b.quad(p(-1.926,.84,.129),p(1.382,1.075,.128),p(1.401,.974,.134),p(-1.945,.73,.14),gold,.38);
   device(b,(x,y)=>p(-1.112+.892*x,1.574+.852*y,.158),royal);
   b.bar(v(.318*k,2.111,1.006),v(.659*k,1.688,1.244),.124,.175,iron);
   b.bar(v(.537*k,1.623,1.692),v(.713*k,2.188,.784),.193,.131,gold,.397);
   b.bar(v(.348*k,3.13,2.411),v(.62*k,2.935,.44),.046,.052,0x351d19);
 }
 b.orb(v(0,2.416),.79,.269,.833,0x693013,9,5,.231);
 return b;
}

function horseHead(color,royal){
 const b=new Shape();
 b.orb(v(),.486,.659,.562,color,9,6,.168,false);
 b.rod(v(0,.034,.148),v(0,-.519,.996),.464,color,9,.176,.369);
 b.orb(v(0,-.517,1.041),.389,.319,.336,0x352836,8,5,.094);
 b.rod(v(0,-.234,.684),v(0,-.39,.898),.409,royal?red:azure,9,.241,.397);
 b.rod(v(0,.084,.607),v(0,.525,.263),.267,0xc5d3e1,6,.632,.394);
 for(let k of sides){
   b.rod(v(k*.219,.423,-.134),v(k*.383,1.066,-.242),.157,color,6,.088,.018);
   b.orb(v(k*.414,.129,.289),.087,.096,.097,iron,6,4);
   b.bar(v(k*.394,.387,.347),v(k*.378,-.421,.851),.071,.061,iron);
   b.orb(v(k*.412,-.313,.792),.091,.109,.109,gold,7,4,.61);
 }
 return b;
}

// Keep the roadside and the turning circles clear when the village and
// its hedgerows are planted. Both patrols join the road on a tangent.
export function bridleway({land,local}){
 return (distance,u,royal)=>{
   const s=distance+approach;
   if(royal&&s<station+30){
     const d=station+30-s,r=50-u,a=min(PI/2,d/40);
     return v(30-r*sin(a),0,bridge+50-r*cos(a)+max(0,d-20*PI));
   }
   if(s>=approach+65)return local(land.route.frame(s).xyz(u,0));
   const p=local(land.route.frame(65+approach).xyz(u,0)),d=65-distance,r=24+1.16*(u-11),a=min(d,r);
   p.x+=a*(.78*a/r-.501)+max(d-r,0);
   p.z+=a*(.91-.445*a/r)+.012*max(d-r,0);
   return p;
 };
}

export function cavalry({plan,cast,fx,trail},{man}){
 const {batch,set}=cast;
 const bodies=bays.map((color,i)=>[batch(charger(color,false),36,true),batch(charger(color,true),36,true)]);
 const heads=bays.map(color=>[batch(horseHead(color,false),36,true),batch(horseHead(color,true),36,true)]);
 const shoe=new Shape(),shin=new Shape(),thigh=new Shape();
 shoe.block(v(),.309,.308,.453,iron,.397);
 shin.block(v(),.176,.229,1,0x563938);
 thigh.block(v(),.298,.381,1,0x6c3929);
 const hooves=batch(shoe,164,true),feet=batch(shin,164,true),legs=batch(thigh,164,true);
 const mat=new T.Matrix4(),limb=new T.Matrix4(),root=new T.Matrix4();
 function add(mesh,...args){
   set(limb,...args);mesh.setMatrixAt(mesh.count++,mat.multiplyMatrices(root,limb));
 }
 function bone(mesh,x,y,z,h,d,w){
   const dy=h-y,dz=d-z;
   add(mesh,x,(y+h)*.5,(z+d)*.5,0,-atan2(dy,dz),0,w,w,Math.hypot(dy,dz));
 }
 function mount(s,u,phase,i,k,cheer){
   const a=trail(s+1.1,u,k),c=trail(s-1.1,u,k);
   const p=trail(s,u,k),yaw=atan2(a.x-c.x,a.z-c.z);
   const h=ground(p.x,p.z),size=i===0?1.338:1.146;
   if(h<-10.917||!cast.visible(p.x,h+2,p.z,9))return;
   const color=(i+1)%bays.length;
   const rise=.124+.146*cos(phase),tilt=.094*sin(phase);
   const y=h+size*rise;
   set(root,p.x,y,p.z,yaw,0,0,size);
   add(bodies[color][k],0,0,0,0,tilt*.491);
   add(heads[color][k],0,3.247-tilt,1.986,0,tilt+.063);
   // Each hoof sweeps back on the ground, then folds forward on recovery.
   // The front knees and rear hocks bend in opposite directions.
   for(let front of sides)for(let side of sides){
     const phi=phase+(front>0?0:2.416)+side*.537;
     const x=.417*side,hip=front*1.115;
     const toe=hip+1.091*cos(phi),lift=.793*max(0,-sin(phi));
     const knuckle=(hip+toe)*.5+front*(.162+.643*lift);
     const y0=.166+lift-rise,mid=.989+lift*.39;
     bone(legs,x,1.774,hip,mid,knuckle,1.099);
     bone(feet,x,mid,knuckle,y0,toe,1.082);
     add(hooves,x,y0,toe+.063,0,-.397*lift);
   }
   man(k,p.x,y+size*1.429,p.z,yaw,size,phase,'ride',.451,cheer);
   if(i%2===0){
     const q=trail(s-4,u,k);
     q.y=h+.481;fx.smoke(q,2.41,0xe4bc82,.38,.081*i);
   }
 }
 // When a patrol cuts across a column of foot soldiers, open a gap
 // before the lead rider. Close it gradually behind the last rider.
 const column=[];
 function part(x,z){
   let nearest=169,dx=0,dz=0;
   for(let i=0;i<column.length;i++){
     const p=column[i],u=x-p.x,w=z-p.z;
     const d=u*u+w*w;
     if(d>=nearest)continue;
     nearest=d;
     const side=u*p.nx+w*p.nz;
     const shift=(side<0?-1:1)*max(0,7.6-Math.abs(side)*.594)*smooth(169,48,d);
     dx=shift*p.nx;dz=shift*p.nz;
   }
   return [x+dx,z+dz];
 }
 return (t,cheer)=>{
   column.length=0;
   for(let k=0;k<2;k++){
     if(!k&&t>=15.1||k&&t<6.5)continue;
     const dt=t-(k?22.8:7.9)+plan.cavalry*.56;
     const front=(k?367:82)+dt*(k?13.96:13.387);
     for(let j=-1;j<8;j++){
       const s=front-7*j;
       if((!k&&s>167)||(k&&s<152))continue;
       const p=trail(s,10.57,k),n=trail(s,11.57,k).sub(p).normalize();
       column.push({x:p.x,z:p.z,nx:n.x,nz:n.z});
     }
     for(let j=0;j<5;j++)for(let i=0;i<3;i++){
       const s=front-j*9.241-i*3.569+sin(.9*t+i*2.434+j);
       if((!k&&s>164)||(k&&s<154))continue;
       const d=(7.511+3.071*i+.561*cos(t+i+j));
       mount(s,d,t*10.48+i*2.618+j*4.719,3*j+i,k,cheer);
     }
   }
   return part;
 };
}
