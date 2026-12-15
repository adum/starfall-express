import {v,axisY,axisX,axisZ,clamp,PI,TAU,mix,blend,tint,cross,lerp,dir,place,abs,max,min,sin,cos,rng,sqrt} from './math.js';
import {Shape} from './shape.js';
import {Trails} from './wakes.js';
import {curve} from './astronomy.js';

// A luminous fractured interior, glimpsed between interlocking basalt faces.
function* shard(seed,scale){
 const b=new Shape(),rand=rng(seed),rows=scale?9:5,steps=scale?12:7;
 const colour=rand.pick([0x4f3146,0x241935,0x3b2946,0x5a3037]),hot=rand.pick([0xff4c0a,0xef2c16,0xff6c18]);
 const width=rand(.77,1.216),depth=rand(.81,1.59),poles=[v(0,-1,0),v(0,1,0)];
 let prev;
 for(let i=0;i<=rows;i++){
   if(scale&&i%3===0)yield;
   let curr=[],alt=PI*(i/rows-.5);
   for(let k=0;k<steps;k++){
     let a=TAU*(k+(i%2)*.47+rand(-.19,.19))/steps,dist=rand(.824,1.151);
     curr.push(i===0?poles[0]:i===rows?poles[1]:v(cos(a)*width*cos(alt),sin(alt),sin(a)*depth*cos(alt)).multiplyScalar(dist));
   }
   if(i)for(let j=0;j<steps;j++){
     let k=(j+1)%steps,m=i%2?[curr[j],prev[k]]:[prev[j],curr[k]];
     const plate=(a,c,d)=>{
       const surface=tint(colour,rand(.56,1.282));
       b.tri(a,c,d,surface,.364);
       if(!scale)return;
       const points=[a,c,d];
       // Trace faults through neighbouring faces instead of drawing every
       // triangle edge. The zero contours meet on the shared edges.
       for(let h=0;h<2;h++){
         const q=points.map(p=>h?
           p.y+.367*sin(4.98*p.z-1.41*p.x+seed*.16)+.217*sin(9*p.x)-.315:
           p.x+.39*sin(5.18*p.y+3.43*p.z)+.25*sin(8.45*p.z+seed*.05)+.158);
         let path=[];
         for(let k=0;k<3;k++){
           let n=(k+1)%3;
           if(q[k]*q[n]<0)path.push(lerp(points[k],points[n],q[k]/(q[k]-q[n])));
         }
         if(path.length!==2)continue;
         const [l,r]=path,mid=lerp(l,r,rand(.28,.72));
         const t=lerp(mid,points[rand.int(0,2)],rand(.083,.228));
         const w=rand(.007,.026);
         const seam=(u,v0,n,o)=>{
           const arm=dir(u,v0),normal=cross(dir(a,c),dir(a,d)).normalize();
           const side=cross(arm,normal).normalize();
           const end=(p,z)=>p.clone().multiplyScalar(1.004).addScaledVector(side,z);
           b.quad(end(u,-n*2.06),end(u,n*2.06),end(v0,o*2.06),end(v0,-o*2.06),0xa63125,-.34);
           b.rod(u.clone().multiplyScalar(1.011),v0.clone().multiplyScalar(1.011),n,blend(hot,0xffcb33,rand(.163,.812)),4,-1,o,false,false);
         };
         seam(l,t,.012,w);seam(t,r,w,.012);
         if(rand()>.637)seam(t,lerp(mid,points[2],.67),w*.593,.001);
       }
     };
     if(i!==1)plate(prev[j],prev[k],m[i%2?0:1]);
     if(i!==rows)plate(curr[k],curr[j],m[i%2?1:0]);
   }
   prev=curr;
 }
 return b;
}
// Sweeping arcs of captured fragments. Small bodies share a single mesh and
// streaks in the local plane. Largest chunks tumble on their own axes.
function* belt(pass,models,z,radius,tilt,rate){
 const rand=pass.rand,ring=pass.frame(z);
 ring.rotateX(tilt);
 const field=pass.group(ring);
 const rock=new Shape(),dust=new Trails();
 pass.animate(t=>{field.rotation.z=t*rate});
 const pos=(a,d,h)=>v(d*cos(a),d*sin(a),h);
 for(let j=0;j<11;j++){
   const r=rand(radius*.76,radius*1.54),h=rand(-18,18),a=TAU*j/11+rand(-.21,.21);
   const size=rand(3.37,9.51)*(j%3===0?1.39:.87);
   const body=pass.mesh(models[j%5],field,pos(a,r,h),size);
   const speed=rand(.158,.6),c=rand(0,TAU);
   pass.animate(t=>{body.rotation.set(.37*t+j,c+t*speed,2*j-speed*.53*t)});
   if(j%3===0){
     pass.lamp(body,v(.1,.801,.33),size*1.681,0xff7b2c,.345,.117,.221);
     const l=rand(.43,1.14);
     dust.add(q=>pos(a-q*l,r+q*2,h-q*3),20,u=>2.36+u*2.61,0xff632a,u=>.446*(1-u)**1.9,1.799,j*.3);
   }
 }
 yield;
 const pebble=yield* shard(9214,false);
 for(let i=0;i<107;i++){
   if(i%36===35)yield;
   const r=rand(radius*.7,radius*2.23),a=rand(0,TAU),h=rand(-21,21);
   let d=.278+rand()**3*2.119;
   rock.add(pebble,pos(a,r,h),d,a*51);
   if(i%3===0&&d<1.53){
     const length=rand(.026,.374),w=rand(.034,.189);
     dust.add(q=>pos(a-q*length,r+q*2,h),5,w,rand.pick([0xff7842,0xffb75f,0xff4433]),u=>1.092*(1-u),1.371,1.089*i);
   }
 }
 for(let k=0;k<7;k++){
   const a=rand(0,TAU),l=rand(.31,2.467),r=rand(.713,1.38)*radius,h=rand(-13,15);
   dust.add(u=>pos(a-u*l,r-u*2.54,h),37,rand(.097,.941),0xff8f48,u=>sin(PI*u)*.473,1,k*.96);
 }
 pass.mesh(rock,field);dust.mesh(pass,field);
}
export function* embers(pass){
 const rand=pass.rand,models=[];
 for(let i=0;i<5;i++){models.push(pass.geometry(yield* shard(96145+i*829,true)));yield}
 yield* belt(pass,models,724,54,.632,.369);
 yield* belt(pass,models,881,64,-.64,.28);
 yield* belt(pass,models,1007,57,.59,.347);
 yield;
 for(let [s,x,y,r] of [[674,49,20,13],[772,-51,-24,15],[824,43,17,11],[907,-46,-22,13],[969,37,-8,10],[1030,-53,18,18]]){
   const anchor=pass.frame(s,x,y);
   const m=pass.mesh(rand.pick(models),anchor,v(),r);
   const a=rand(0,PI),k=rand(-.25,.35);
   pass.animate(t=>{
     m.position.x=t*k*6;m.position.y=t*2.35;
     m.rotation.set(a+t*.29,a*.47+t*.17,k+t*.38);
   });
 }
}
