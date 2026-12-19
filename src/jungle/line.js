import {v,axisY,smooth,windowed,PI,max,tint} from '../math.js';

// Follow the old processional path across the moat, around the fig and
// through the foot of the sanctuary. Both stone gates have straight runs.
export const jungleTurn=s=>.362*windowed(117,181,182,253,s)
 -.30*windowed(189,266,271,362,s)+.077*smooth(310,366,s);

export function jungleView(camera,target,route,{s,age:t},aspect,narrow,portrait){
 const mixin=windowed(-3,-1.88,23.74,26.58,t);
 if(!mixin)return;
 const arrival=smooth(3.1,-2.53,t);
 const lagoon=windowed(13.1,16,17.5,19.4,t);
 const flank=3.92-2.11*narrow-.82*portrait;
 const back=18.4+3.37*narrow+7.5*arrival;
 const eye=route.frame(s-back,7).xyz(flank);
 eye.y=route.at(s).y+7.83+1.1*narrow+8.32*arrival+1.84*lagoon;
 const aim=route.at(s+23);
 aim.y=eye.y-2.27-1.1*narrow-6.32*arrival-1.9*lagoon;
 camera.position.lerp(eye,mixin);camera.up.lerp(axisY,mixin).normalize();
 target.lerp(aim,mixin);
 return {mixin,fov:max(60.4+3.41*narrow,Math.atan(.504/aspect)*360/PI)};
}

export function causeway(b,route,s,strip,r){
 // The stone abutment starts where the track levels out at the moat.
 if(s< -24)return;
 // Large sandstone slabs over a darker, water-stained foundation.
 for(let j=0;j<24;j+=2){
   const a=route.frame(s+j),end=route.frame(s+j+2);
   strip(b,a,end,0,-1.97,5.68,2.67,0x515549,0);
   strip(b,a,end,0,-.534,5.99,.26,0x9d906d,.04);
   for(const k of [-1,1]){
     const p=route.frame(s+j+1);
     const chip=r()<.12;
     b.box(p.xyz(k*2.44,-.316),p.r.clone().multiplyScalar(.629),
       v(0,chip?.14:.216),p.f.clone().multiplyScalar(.987),tint(0xb2a680,r(.81,1.07)),.035);
     if(!chip&&j%6===0){
       const x=2.78*k;
       for(const [h,w,y] of [[.21,.67,-.02],[.53,.438,.33],[.12,.576,.647],[.16,.403,.787]])
         b.box(p.xyz(x,y),p.r.clone().multiplyScalar(w*.5),v(0,h*.5),p.f.clone().multiplyScalar(w*.5),0x968561,.02);
     }
     if(j%6===0&&s+j<425){
       const q=route.frame(s+j+7);
       b.rod(p.xyz(2.78*k,.492),q.xyz(2.78*k,.492),.124,0x817652,7,.063);
     }
   }
 }
}
