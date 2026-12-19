import {v,sin,cos,floor,mix,clamp} from '../../math.js';
import {pose,both} from '../form.js';
import {greet} from './vela.js';
import {beam,horns,hook,lamp,wick} from './antlers.js';
import {honey,aqua,rose} from '../kit.js';

const hz=64,count=hz*22;
const pivot=j=>v(j*hook.x,hook.y,hook.z);
let history;

// Damped pendulums under Vela's brow. Integrate the sideways acceleration
// of the two hooks once at fixed steps. A seek, a fast frame or a new
// visit then gives the same swing without a simulation warm-up.
function pendulums(){
 const racks=both.map(side=>({side,x:0,y:0,u:0,w:0,p:v(),q:v()}));
 const angles=new Float32Array(4*(count+1));
 for(let i=-2;i<=count;i++){
   const {head}=greet((i-1)/hz);
   for(let j=0;j<2;j++){
     const beam=racks[j],p=pivot(beam.side).applyMatrix4(head);
     if(i>=0){
       const dx=(p.x-2*beam.q.x+beam.p.x)*hz;
       const dz=(p.z-2*beam.q.z+beam.p.z)*hz;
       beam.u-=.223*dx+(26*beam.x+3.771*beam.u)/hz;
       beam.w-=.223*dz+(26*beam.y+3.771*beam.w)/hz;
       beam.x+=beam.u/hz;beam.y+=beam.w/hz;
       angles[4*i+2*j]=.439*Math.tanh(2.26*beam.x);
       angles[4*i+2*j+1]=.339*Math.tanh(2.94*beam.y);
     }
     beam.p.copy(beam.q);beam.q.copy(p);
   }
 }
 return angles;
}

export function lanterns(station){
 const {batch}=station;
 history??=pendulums();
 const crown=batch(beam(),2,{far:233,shadow:82,mirror:49});
 const globe=batch(lamp(),2,{far:177,shadow:66,mirror:42});
 const tips=both.map(()=>[v(),v(),v(),v()]);
 station.effects.push(({age:t},lights)=>{
   if(t<7.447||t>17.816)return;
   for(const points of tips){
     for(let i=0;i<3;i++){
       const p=points[i],glow=.368+.136*sin(6.119*t+i*2.31);
       lights.add(p,2.69,2.66,i===1?honey:aqua,glow,.496);
     }
     lights.add(points[3],3.241,3.323,rose,.498,.29);
     lights.add(points[3],2.07,2.27,honey,.493,.41);
   }
 });
 return ({head,t,hello})=>{
   const h=clamp(1+hz*t,0,count-.001),k=floor(h);
   for(let i=0;i<2;i++){
     const j=both[i];
     const root=head.clone().scale(v(j,1,1));
     crown(root);
     const light=tips[i];
     for(let n=0;n<3;n++)light[n].copy(horns[n]).applyMatrix4(root);
     const read=d=>mix(history[4*k+2*i+d],history[4*k+2*i+d+4],h-k);
     const pitch=-read(1)+.177*hello*sin(8.11*t);
     const tilt=read(0)+.159*hello*cos(6.91*t+.437*j);
     const m=pose(hook.clone().applyMatrix4(root),0,pitch,tilt);
     globe(m);
     light[3].set(0,wick,0).applyMatrix4(m);
   }
 };
}
