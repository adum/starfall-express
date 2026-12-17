import {T,TAU,PI,sin,cos,smooth,mix} from './math.js';
import {material} from './render.js';
import {Trails} from './wakes.js';
import {entry,exit} from './starline.js';

// Distances on the continuous flight path, measured before the change of
// coordinate origin at the top of the arc. The engine enters first, then
// the passenger car, then the camera, which is offset from the centreline.
const length=exit-entry;
const vertex=`
 varying vec2 st;
 void main(){
   st=uv;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
`;
const fragment=`
 uniform sampler2D grain;
 uniform float passTime,space,cosmicSeed;
 varying vec2 st;
 const float tau=6.28318530718;
 const float span=${length}.;
 // Coordinates wrap continuously around the rail. Shear several layers
 // of ionised dust at different rates to bring out the spiral arms.
 vec2 polar(float a){return vec2(cos(a),sin(a));}
 float line(float x,float k){return exp(-k*abs(x));}
 void main(){
   float t=passTime;
   float z=st.y;
   float edge=min(z,span-z);
   float approach=max(0.,-edge);
   float lip=smoothstep(0.,.62,space)*(1.-smoothstep(24.,80.,approach));
   if(lip<.001)discard;
   float a=st.x*tau;
   float wind=a+.023*z+.33*t+.19*cosmicSeed;
   float shear=wind+1.25*log(1.+.034*approach)+.26*sin(.047*z+.88*t);
   vec2 side=polar(shear);
   vec2 base=side*.173+vec2(.00149*z-.017*t,.0036*z+.027*t);
   vec4 cloud=texture2D(grain,base);
   vec4 wisp=texture2D(grain,base*2.51+cloud.ar*.133+vec2(0.,t*.031));
   vec4 dust=texture2D(grain,base*6.74+cloud.ar*.183+wisp.ra*.093);
   float gas=cloud.r*.423+wisp.a*.314+dust.r*.202+dust.g*.061;
   float detail=(gas-.5)*2.77;
   float braid=shear*3.+1.41*detail+.27*sin(7.*wind-.61*t);
   float flow=.5+.5*cos(braid);
   float temp=.5+.5*cos(2.*wind-1.97+.72*detail+.64*sin(.043*z-.73*t));
   float hot=smoothstep(.24,.92,temp);
   vec3 blue=vec3(.036,.278,1.);
   vec3 violet=vec3(.518,.097,1.);
   vec3 cyan=vec3(.049,.964,1.);
   vec3 pink=vec3(1.,.138,.53);
   vec3 light=mix(cyan,pink,hot);
   vec3 color=mix(vec3(.009,.014,.106),vec3(.084,.015,.27),temp);
   color+=mix(blue,violet,hot)*(.143+.61*flow)*(.61+.92*detail);
   color+=light*(.27+.35*flow)*smoothstep(.47,.78,gas);
   // Radiant threads flow round the bend while the broader ridges
   // stay anchored to the two mouths of the tunnel.
   float lace=sin(braid+.56*sin(3.*a+.115*z)+.37*detail);
   float twist=sin(shear*7.+.52*detail-1.02*t);
   float ribbon=(.42*line(lace,7.)+.66*line(lace,54.))*smoothstep(.31,.63,wisp.r);
   ribbon+=.33*line(twist,22.)*smoothstep(.38,.66,dust.r);
   float filaments=.5+.5*sin(101.*shear+14.*detail-2.*t);
   color+=light*(ribbon+filaments*filaments*.206*flow);
   color+=vec3(.76,.91,1.)*.324*line(lace,35.)*smoothstep(.343,.69,gas);
   float wave=cos(.163*z+1.81*t+1.46*sin(2.*a+.021*z+.41*t));
   color+=mix(violet,cyan,.74)*.16*line(1.-wave,22.)*(.37+.63*flow);
   float mist=.5+.5*cos(9.*shear+.85*t);
   // A dark throat just inside each rim gives the ring a silhouette
   // against both its own interior and the stars outside.
   float outside=smoothstep(-1.,21.,approach);
   color*=1.-.57*exp(-.083*max(0.,edge))-.266*outside;
   float last=smoothstep(span-89.,span-6.,z);
   vec3 flare=mix(mix(cyan,vec3(.68,.48,1.),temp),vec3(1.,.612,.176),last);
   color=mix(color,color.rbg*vec3(1.,.549,1.),.46*last);
   float rim=edge+.41*sin(4.*a+t*2.4)+.22*detail;
   color+=flare*(line(rim,.131)*(.53+.21*mist+.33*detail)+line(rim,.61)*.792);
   color+=vec3(1.,.973,.897)*(1.13*line(rim,2.17)+.73*line(rim+1.6,.99));
   color+=flare*line(rim+5.3+.68*sin(6.*a+t),1.32)*(.56+.45*cos(3.*a-.54*t));
   color+=flare*line(rim-4.8,1.55)*(.66+.43*mist);
   // Emit stars from cells on the tube. The wrap uses a whole number
   // of cells so there is no seam at the back of the swirl.
   vec2 grid=vec2(st.x*148.+.11*z+1.2*t,z*.471);
   vec4 seed=texture2D(grain,(mod(floor(grid),vec2(148.,256.))+.5)/256.);
   vec2 point=(fract(grid)-.5)+.32*vec2(seed.a-.5,seed.g-.5);
   float star=exp(-168.*dot(point,point))*smoothstep(.83,.998,seed.b);
   color+=mix(light,vec3(1.),.79)*star*1.5;
   float fall=1.-smoothstep(8.,81.,approach);
   gl_FragColor=vec4(max(color,vec3(.002)),lip*fall);
 }
`;
export function throatMaterial(view){
 return material(view.u,vertex,fragment,{transparent:true,depthWrite:true,forceSinglePass:true});
}

// The first and last sections flare out into space. Use the frame of
// each rail sample for the inner sections, so the tunnel follows both
// the climb and the downhill bend on every crossing.
export function* throat(pass){
 const positions=[],uv=[],idx=[];
 const n=112,rows=[];
 for(let i=80;i>0;i-=2)rows.push(-i);
 for(let i=0;i<length;i+=2)rows.push(i);
 for(let i=0;i<=80;i+=2)rows.push(length+i);
 for(const [j,z] of rows.entries()){
   const inside=Math.min(z,length-z);
   const flare=Math.max(0,-inside);
   const side=z<0?-1:1;
   const s=entry+z-side*flare+side*8*(1-Math.exp(-flare/10));
   const f=pass.route.frame(pass.shift+s);
   const w=smooth(0,44,inside);
   const radius=mix(34,24.1+2.71*sin(z*.056),w)+flare;
   for(let i=0;i<=n;i++){
     const a=TAU*i/n,dist=radius+w*(1.64*cos(3*a+.059*z)+1.8*sin(2*a+.034*z));
     const p=f.xyz(dist*cos(a),3.04+dist*sin(a)).sub(pass.center);
     const h=positions.length/3;
     positions.push(p.x,p.y,p.z);uv.push(i/n,z);
     if(j&&i)idx.push(h-n-2,h-1,h,h-n-2,h,h-n-1);
   }
   if(j%28===0)yield;
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(idx);
 const mesh=new T.Mesh(g,pass.throatMat);
 mesh.renderOrder=7;
 pass.root.add(mesh);
 yield;
 // Blue and gold plasma peel away from opposite ends. The inner
 // streamers are closer to the train than the gas and overtake it in
 // perspective as the camera rounds each bend.
 const trails=new Trails(),r=pass.rand;
 for(let i=0;i<84;i++){
   const run=r(20,92),start=r(0,length-run),phi=r(0,TAU),reach=r(14.1,19.6);
   const size=r(.076,.414),ink=r.pick([0x78fdff,0xa6d7ff,0xf996ff,0x9054ff]);
   trails.add(u=>{
     const z=start+u*run,a=phi-.031*z+.18*sin(PI*u);
     const d=reach+.65*sin(z*.11+phi);
     return pass.at(entry+z,d*cos(a),3.04+d*sin(a));
   },34,size,ink,u=>sin(PI*u)**2*.646,-1.84,phi);
 }
 for(const s of [entry,exit]){
   for(let j=0;j<14;j++){
     const offset=j*TAU/14;
     const ink=s===entry?(j%2?0x51dfff:0xd181ff):0xffcd79;
     trails.add(u=>{
       const a=offset+2.12*u,d=34.41+51*u*u;
       return pass.at(s+(s===entry?-1:1)*(2.3+13*u),d*cos(a),3.04+d*sin(a));
     },48,u=>.41+.68*u,ink,u=>sin(PI*(.1+.9*u))**2*.72,-.7,offset);
   }
 }
 trails.mesh(pass);
 // Pinpoints just inside the rim keep the two mouths legible at a
 // distance. They share the depth test with the carriages and track.
 for(const s of [entry,exit]){
   for(let i=0;i<36;i++){
     const a=i*TAU/36,r=i%3?33.8:33.2;
     const point=pass.at(s-1.14,r*cos(a),3.04+r*sin(a));
     pass.lamp(pass.root,point,i%3?3.69:11.5,s===entry?0x74eeff:0xffbd55,.79,.66);
   }
 }
}
