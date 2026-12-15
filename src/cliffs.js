import {v,axisY,lerp,sin,cos,sqrt,PI,TAU,abs,max,min,mix,blend,tint,smooth,clamp,floor,rng,noise,fbm,place,windowed} from './math.js';
import {Shape} from './shape.js';
import {boreAt,tide,station,offshore} from './headlands.js';
import {shoal} from './swell.js';
import {column,reserve,coal,basalt,slate,grey,stone,turf,fern,moss,peat,umber} from './basalt.js';

function coast(s){return windowed(-75,-16,427,515,s)}
function shoulder(s){return .485+.53*sin(.122*s)+.334*sin(.278*s+.735)}
function vergeProfile(s,port,p){
 const right=(x,y)=>[mix(x,max(x,13.394),port),mix(y,-.633,port)];
 return [[3.696+.217*p,-.539],right(4.298+.238*p,-.323+p*.272),right(5.695+.354*p,.024+.393*p),
   right(8.492+.664*p,.841+.522*p),right(9.873+.543*p,1.173+.411*p),
   right(12.757+.857*p,2.586+.517*p),[15.873+.624*(.74*sin(s*.472+.821)+.26*cos(s*1.328+.821)),mix(3.363+1.14*p,-.361,port)]];
}
export function turfAt(route,s,x){
 const row=vergeProfile(s,boreAt(s,15,15,-3),shoulder(s));
 let y=row[0][1];
 for(let j=1;j<row.length;j++){
   if(row[j][0]>=x){
     const [a,h]=row[j-1],[b,k]=row[j];
     y=mix(h,k,clamp((x-a)/max(.001,b-a)));break;
   }
 }
 const f=route.frame(s),p=f.p.clone().addScaledVector(f.r,x);
 const factor=coast(s);
 p.y=factor*f.p.y-22.8*(1-factor)+y;
 return p;
}
function relief(land,s){
 const h=coast(s);
 return (45.38+14.92*sin(.0461*s)+12.24*sin(.0731*s+.793)+12.778*(noise(.021*s,7.21,land.seed)-.5))*h;
}
// A continuous section from the sunken toe of the cliff across the rail
// bench to the inland moor. The land's far edge returns below sea level.
function* platform(land,r){
 const {route,seed}=land,mat=land.view.terrain;
 for(let chunk=0;chunk<6;chunk++){
   let b=new Shape(),prev;
   for(let j=0;j<=95;j++){
     const s=-114+(95*chunk+j)*1.196;
     const f=route.frame(s),h=relief(land,s),t=coast(s),p=shoulder(s);
     
     const port=boreAt(s,15,15,-3);
     const top=coast(s)*(f.p.y-1.2)+(1-t)*(-24);
     const ptx=(x,y,z=0)=>{
       const u=clamp(x,-16,17);
       return v(f.p.x+f.r.x*u+x-u,top+1.2+y,f.p.z+u*f.r.z+z);
     };
     const varying=(range,seedN)=>range*(.74*sin(s*.472+seedN)+.26*cos(s*1.328+seedN));
     const rim=mix(3.9,9.775,port)+varying(.44,.785);
     
     const val=sin(.078*s)+.524*cos(.127*s);
     const crest=21.37+2.66*val;
     const edge=h*.296;
     const ground=[
       ptx(-rim-9.21,-27.61),ptx(-rim-5.41+varying(2.61,.31),-12.84+varying(.716,.13)),
       ptx(-rim-1.813+varying(1.347,-.4),-6.822+varying(1.346,.67)),
       ptx(-rim-.035,-2.631+varying(.619,.21)),ptx(-rim+.193,-.842),
       ptx(-2.978,-.779),ptx(3.124,-.607),...vergeProfile(s,port,p).map(([x,y])=>ptx(x,y)),
       ptx(16.238+1.379*p,edge*.626),ptx(17.711+1.738*p,edge+.86*p),
       ptx(16.638+1.383*val,edge*1.574),ptx(19.915+1.639*val,edge*1.693+.944*p),
       ptx(crest+1.351*p,.737*h+.42*val),ptx(crest+3.183*p,.873*h+.931*p),
       ptx(crest+1.561+.792*p,h-.486),ptx(crest+.88+.743*p,h+.035),
       ptx(crest+1.382+.427*p,h+.584),ptx(crest+6.628,h+1.043),
       ptx(37.15,h+1.067+2.174*val),ptx(47.1,h-2.33-.617*val),
       ptx(57.2,h-13.73+1.522*val),ptx(76.3,h*.55),ptx(96.23,h*.441+13.031*val),
       ptx(139.3,h*.71+18.2*val),ptx(193.2,h*.844),ptx(254,h*.281),ptx(279,-21.21)
     ];
     const colors=[coal,basalt,slate,stone,slate,coal,stone,peat,moss,turf,turf,fern,peat,
        basalt,slate,grey,stone,slate,basalt,slate,umber,peat,turf,fern,moss,turf,peat,basalt,turf,fern,slate,basalt,coal];
     if(prev)for(let k=1;k<ground.length;k++){
       const q=tint(colors[k-1],r(.758,1.073));
       const z=tint(colors[k],r(.759,1.034));
       b.tri(prev[k-1],prev[k],ground[k-1],q,.264);
       b.tri(prev[k],ground[k],ground[k-1],blend(q,z,.397),.219);
     }
     prev=ground;
     if(j%32===27)yield;
   }
   b.mesh(mat,land.ground);yield;
 }
}
function* coastRock(land,r){
 const {route,view}=land;
 for(let n=0;n<7;n++){
   const start=-75+n*87,end=start+87;
   const b=new Shape();
   // Vertical tors stand in ragged clusters along the inland wall.
   for(let s=start;s<end;s+=r(4.51,8.217)){
     const h=relief(land,s),top=r(.694,1.378)*h;
     const p=route.frame(s).xyz(r(19.978,24.36),-5.73);
     if(h<4.2)continue;
     column(b,p,r(6.817,11.618),r(6.72,11.04),top,r,{lean:r(-3.18,5.55),aft:r(-5,5),lawn:true});
     for(let j=0;j<r.int(3,6);j++){
       const q=route.frame(s+r(-5.341,5.328)).xyz(r(14.375,17.82),-4.74);
       const span=r(1.174,3.836);
       column(b,q,span*r(1.027,1.627),span,top*r(.421,.986),r,{lawn:r()>.44,lean:r(-3,2.26),aft:r(-2.888,3.796)});
     }
   }
   reserve(b,route,1,14.285);
   yield;
   // Calved boulders standing at the splash line.
   const first=b.pos.length;
   for(let s=start;s<end;s+=r(2.384,5.131)){
     if(s>479||s< -48)continue;
     const w=r(2.714,5.998);
     const d=5.37+2.43*sin(s*.12)+r(0,4.37)+boreAt(s,6,6)*11.42;
     const p=shoal(land,s,d,-7.164);
     column(b,p,w*.89,w,r(6.15,13.648),r,{lean:r(-2.571,1.469),spike:r(.463,.681)});
     if(r()>.41)column(b,place(p,-r(2.47,7.63),0,1.492),w*.644,w*.71,r(6.28,10.22),r,{spike:.64});
   }
   for(const {p,s,type,width,power} of land.sites){
     if(s<start||s>=end||type!==0)continue;
     column(b,place(p,1.54,-4.31,0),3.533,width*.667,5.473+1.263*power,r,{spike:.588});
   }
   reserve(b,route,-1,4.193,first);
   if(b.count)b.mesh(view.terrain,land.ground);yield;
 }
}
export function* cliffs(land){
 const r=rng(land.seed+4528);
 yield* platform(land,r);yield;
 yield* coastRock(land,r);
}
