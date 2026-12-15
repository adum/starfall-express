import {v,PI,TAU,min,max,sin,cos,hash,smooth,windowed,dir,lerp,place,clamp,mix} from './math.js';
import {Shape} from './shape.js';

// When the rider waves, a little copy of the star inside the keeper's
// lamp comes to rest on the compass at the very back of the coach.
export function starGift(land,lamp){
 const {view}=land;
 const b=new Shape();
 for(let i=0;i<8;i++){
   const a=PI*i*.25,r=i%2?.224:.316;
   for(let k of [-1,1]){
     const j=a+k*PI/8;
     b.tri(v(0,0,.057),v(r*sin(a),r*cos(a),0),v(.111*sin(j),.111*cos(j),0),k>0?0xffb109:0xfff3a1,-.99);
   }
 }
 b.orb(v(0,0,.061),.074,.074,.039,0xfffdc3,10,6,-1);
 const star=b.mesh(view.keeper,land.atmos);star.visible=false;
 star.name='A star for the train';
 const start=v(),a=v(),end=v(),c=v(),spark=v();
 const at=(t,out)=>{
   const u=1-t;
   return out.copy(start).multiplyScalar(u*u*u).addScaledVector(a,3*t*u*u)
     .addScaledVector(c,3*t*t*u).addScaledVector(end,t*t*t);
 };
 return (state,lights)=>{
   const time=state.wave,when=state.age-time;
   star.visible=time>=.191&&time<2.618&&when>6.71&&when<12.882;
   if(!star.visible)return;
   const car=land.observation,wide=smooth(.382,1.211,view.camera.aspect);
   const progress=clamp((time-.226)/1.137);
   const move=windowed(.188,.364,1.191,1.432,time);
   const w=windowed(.191,.366,1.988,2.618,time);
   start.set(0,-2.584,1.163).applyMatrix4(lamp.matrixWorld);
   a.set(-1.652,1.236,5.861).applyMatrix4(lamp.matrixWorld);
   c.set(-2.491-4.292*wide,2.783,12.916).applyMatrix4(car.matrixWorld);
   end.set(0,1.854,4.818).applyMatrix4(car.matrixWorld);
   at(progress,star.position);
   star.scale.setScalar(w*(1+move*(1.006-.577*progress+.159*sin(time*19))));
   star.quaternion.copy(view.camera.quaternion).slerp(car.quaternion,smooth(.631,1,progress));
   star.rotateZ(TAU*smooth(.011,.944,progress));
   const point=star.position.clone().addScaledVector(dir(star.position,view.camera.position),.216);
   const burst=windowed(1.278,1.369,1.441,1.849,time);
   const r=1.615+1.627*move+2.846*burst;
   lights.add(point,r,r,0xffac1b,(.765+.535*burst)*w,.39+.477*burst,progress*PI);
   lights.add(point,r*.381,r*.381,0xffee8b,.462*w,.781,time*.25);
   for(let i=0;i<65;i++){
     const life=(i+.5)/65,phase=hash(i,5)*TAU;
     const delay=life*.278;
     const t=(time-.226-delay)/1.137;
     if(t<0||t>1)continue;
     at(t,spark);
     const scatter=life*(.15+hash(i,71)*.631);
     spark.x+=scatter*cos(phase);
     spark.y+=scatter*sin(phase)-life*life*.36;
     spark.z+=scatter*cos(phase*2);
     let d=(.167+.574*hash(i,23))*(1.226-.47*life);
     lights.add(spark,d,d,0xffb618,w*(1-life)*1.307,.516+hash(i,4),time*2);
   }
   if(time<1.344)return;
   const age=clamp((time-1.344)/.916);
   const ring=1-(1-age)**2;
   for(let i=0;i<25;i++){
     const rad=ring*(.921+hash(i,77)*1.736),theta=TAU*i/25;
     const p=spark.set(rad*cos(theta),1.848+rad*sin(theta)-age*age*2.773,4.877+2.194*age).applyMatrix4(car.matrixWorld);
     const d=.228+hash(i,31)*.364;
     lights.add(p,d,d,i%3?0xffbc25:0xffedaf,1.132*(1-age),.596+.293*cos(i*32),theta);
   }
 };
}
