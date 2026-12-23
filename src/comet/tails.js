import {v,TAU,sin,cos,smooth,blend} from '../math.js';
import {Trails} from '../wakes.js';
import {fissures,release,tumble} from './path.js';
import {surface} from './crust.js';

// Two scales of turbulence advect at slightly different rates. A pulse
// pinches and expands the narrow ion strands inside the surrounding gas.
export const veilF=`
 uniform sampler2D grain;
 uniform float passTime;
 varying vec4 light,q;
 void main(){
   // A negative speed encodes a single outburst. Delay the pressure
   // front along the cone and let the base die away before the tip.
   float u=q.y,t=u-passTime*abs(q.z);
   float age=passTime-q.w-.71*u;
   float front=q.z<0.?smoothstep(0.,.137,age)*(1.-smoothstep(.217,.73,age)):1.;
   vec2 st=vec2(q.x*.33+q.w,t*.6);
   vec4 drift=texture2D(grain,st*vec2(.53,.46));
   vec4 whorl=texture2D(grain,st+drift.ra*.115+vec2(0.,u*.13));
   vec4 jet=texture2D(grain,vec2(q.x*1.27+whorl.g*.106+q.w,t*.166));
   vec4 fine=texture2D(grain,st*vec2(3.26,2.7)+whorl.ar*.138);
   float k=q.x+.37*(drift.a-.5)+.176*(whorl.r-.5);
   float band=exp(-5.5*k*k)*(1.-smoothstep(.63,1.,abs(q.x)));
   float body=.63*whorl.a+.35*drift.r+.23*fine.g+.28*jet.r;
   float filament=pow(max(0.,jet.g),3.)*(.69+.31*fine.r);
   float alpha=front*band*smoothstep(0.,.048,u)*(body*body+.127+filament*.63);
   vec3 c=mix(light.rgb,vec3(.82,1.,1.),.23*filament);
   gl_FragColor=vec4(c,light.a*alpha);
 }
`;

// Solar wind pulls the plasma into a straight blue streamer. Heavier
// grains fan out on a much more curved path through the descending rail.
export function tail(d,dust){
 return dust?v(d*.97+.00039*d*d,-.031*d-.00178*d*d,-9-.63*d)
            :v(d*.964,5+.581*d+.00016*d*d,-7-.32*d);
}
export function* tails(pass,head,rock){
 const rand=pass.rand,gas=new Trails(),threads=new Trails();
 pass.lamp(head,v(-8,0,-6),224,0x28ffe7,1.82,0,0);
 pass.lamp(head,v(9,0,-8),163,0x00d7ff,1.09,0,0);
 for(const dust of [false,true]){
   const reach=dust?386:464;
   const tone=u=>dust?blend(0xffecbc,0xff715c,smooth(.04,.77,u)):blend(0x17fffb,0x3255fd,smooth(.03,.82,u));
   const width=u=>dust?28+106*u:22+28*u;
   gas.add(u=>tail(reach*u,dust),50,u=>width(u)*1.85,tone,
     u=>(dust?.338:.48)*(1-u)**1.44,dust?.21:.42,dust?.66:.17);
   gas.add(u=>tail(reach*u,dust),50,u=>width(u)*.64,tone,
     u=>(dust?.355:.62)*(1-u)**1.82,dust?.23:.56,dust?.86:.37);
   for(let i=0;i<40;i++){
     const a=rand(0,TAU),w=rand(.18,1.02),pitch=rand(.58,1.14),l=reach*pitch;
     const twist=rand(.5,4.31),wave=rand(1.8,6.26),r=rand(.17,1.5);
     const path=u=>{
       const p=tail(u*l,dust),b=a+u*twist*.51;
       const span=w*width(u*pitch),ripple=sin(wave*u*5.15+a);
       p.z+=cos(b)*span*.88;
       p.y+=(sin(b)+.087*ripple)*span*(dust?1:.68);
       p.x+=cos(a)*12;
       return p;
     };
     const tint=rand.pick(dust?[0xff9156,0xffd683,0xffedc5,0xff6546]:[0x157aff,0xa5faff,0x1adef5,0x4b6cff]);
     if(i<8)gas.add(path,48,u=>r*width(u)*.423,tint,u=>.27*(1-u)**1.55,rand(.15,.37),a);
     threads.add(path,50,u=>r*(1.23+3.47*u),tint,u=>.21*smooth(0,.061,u)*(1-u)**1.48,rand(.3,1.41),a);
   }
   yield;
 }
 gas.mesh(pass,head,pass.comet.veil);
 threads.mesh(pass,head);

 // Long-lived blowholes rotate with the nucleus. The loose material
 // leaving them carries the orientation at the instant of emission.
 const jets=new Trails();
 const vents=[[-.86,.63],[-.31,1.29],[-.52,-1.26],[.064,.78],[.73,-.82],[.9,.33]];
 for(const [x,a] of vents){
   const start=surface(x,a),len=rand(31,76);
   const dir=v(x*.76,sin(a),cos(a)*.24).normalize();
   const path=u=>start.clone().addScaledVector(dir,len*u).add(v(len*.41*u*u,4*u,-len*.37*u*u));
   jets.add(path,54,u=>1.2+u*18,0x48e7ff,u=>.51*(1-u)**1.67,.66,a);
   jets.add(path,54,u=>3.8+u*29,0x28afef,u=>.25*(1-u)**1.4,.54,x);
   pass.lamp(rock,start,24,0x49eeff,.79,.24,.17);
 }
 jets.mesh(pass,rock,pass.comet.veil);
 yield;
 for(const vent of fissures){
   const when=release(vent),split=pass.group(head),spray=new Trails();
   const source=surface(vent.x,vent.angle),q=tumble(when);
   const outward=v(...vent.jet).normalize();
   split.position.copy(source).applyQuaternion(q);
   for(let i=0;i<11;i++){
     const ray=outward.clone().add(v(rand(-.32,.32),rand(-.25,.25),rand(-.25,.25)));
     const width=i?rand(2,9):23;
     const reach=rand(42,87);
     spray.add(u=>ray.clone().multiplyScalar(reach*u).add(v(15*u*u,0,-17*u*u)),48,
       u=>width*(.21+1.49*u),i%3?0x69deff:0xc5fffe,u=>(i?.286:1.18)*(1-u)**1.17,-rand(.74,1.3),when);
   }
   spray.mesh(pass,split,pass.comet.veil);
   const blaze=pass.lamp(split,v(),48,0x47ffff,0,.217,.104);
   pass.animate(t=>{
     const age=t-when;
     split.visible=age>0&&age<1.44;
     blaze.alpha=1.56*smooth(-.09,.056,age)*smooth(.873,.081,age);
   });
 }
}
