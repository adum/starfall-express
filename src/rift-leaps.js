import {TAU,mix,sin,smooth,windowed,rng} from './math.js';
import {rumbleShift} from './rumble-line.js';
import {floorAt} from './rift-terrain.js';

// Both banks jump on the same beat. Opposite horizontal velocities at
// contact give way to a second, higher arc, scattering the whole file.
// Time, point of contact ahead of the train, height and number of pairs.
export const leaps=[
 [-.6,39,15,7],[1.2,56,16,9],
 [3.6,41,15,13],[4.8,26,13,7],[5.7,45,17,11],
 [17.7,53,16,10],[18.6,26,13,6],[19.5,51,19,14],
 [21.6,38,15,9],[22.8,47,18,15],[23.4,59,24,22]
];

export function leapsOverhead(land,cast,effects){
 const {route}=land,eye=land.view.camera.position;
 const pairs=[],r=rng(land.seed+552);
 for(const [at,ahead,peak,count] of leaps){
   for(let i=0;i<count;i++){
     const s=18*at+rumbleShift(at)+ahead+i*r(2.2,4.4);
     const f=route.frame(s);
     const aim=i?r(-6.17,6.23):0,size=i?r(.98,1.49):2.31;
     const center=f.xyz(aim,peak+(i?r(-1.27,7.78):0));
     pairs.push({f,center,at:at+.048*i,size,first:at>5?1:0,span:r(23,42),
       vault:r(.979,1.309),up:r(6.52,17.71),drift:r(-13,13),roll:r.sign(),lead:!i});
   }
 }
 return ({age})=>{
   for(const pair of pairs){
     const {f,at,center,size,first,vault,span,up,drift,roll,lead}=pair;
     const d=age-at;
     if(d< -vault||d>1.42)continue;
     const out=d>0,u=out?d/1.42:-d/vault;
     const contact=windowed(-.144,-.025,.059,.174,d),jump=1-u*u;
     const base=Math.atan2(-f.f.x,-f.f.z);
     if(out&&d<.38)effects.bonk(center.x,center.y,center.z,d,size*1.26,roll);
     for(let k=-1;k<=1;k+=2){
       const team=k<0?first:1-first;
       const s=1.37*size+k*.054;
       const travel=k*(s+span*u*(out?1.15:1)),sweep=out?u*(k*drift-7):u*drift;
       const x=center.x+f.r.x*travel+f.f.x*sweep,z=center.z+f.r.z*travel+f.f.z*sweep;
       const y=mix(floorAt(x-route.atZ(z).x,z)+size,center.y,jump)+(out?4*u*(1-u)*up:0);
       const d2=(x-eye.x)**2+(y-eye.y)**2+(z-eye.z)**2;
       if(!cast.inFrame(x,y,z,2.3*size))continue;
       const spin=out?smooth(0,.94,u):0,release=out?smooth(0,.21,u):0;
       const yaw=base-k*(.779-.423*release);
       const pitch=out?-.43*jump+.13:-.362*u;
       const turn=k*(.264*jump+.132*contact+TAU*roll*spin);
       const squash=1-.212*contact+.092*sin(d*9);
       cast.fighter(team,d2,x,y,z,size,yaw,pitch,turn,squash,d*16+k,jump*release,contact,-k);
       if(lead&&out&&d<.86)effects.dizzy(x,y,z,age,size,jump,team);
     }
   }
 };
}
