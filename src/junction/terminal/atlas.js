import {v,axisY,axisZ,PI,TAU,cos,sin,cross,place,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {point,both,steps,tube,pose} from '../form.js';
import {services} from '../map.js';
import {atlasBeat} from '../refrain.js';
import {marine,turquoise,ice,aqua,gold,honey} from '../kit.js';

export const atlasV=`
 varying vec3 P,N;
 void main(){
   P=(modelMatrix*vec4(position,1.)).xyz;
   N=normal;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;
export const atlasF=`
 varying vec3 P,N;
 void main(){
   vec3 n=normalize(N),e=normalize(cameraPosition-P);
   float edge=1.-sat(dot(e,n));
   vec3 q=n;
   q.xy=mat2(.971,-.239,.239,.971)*n.xy;
   // Wrap the map around a spinning globe. The longitude coordinate
   // spans exactly two periods of the noise tile across the seam.
   vec2 p=vec2(atan(q.x,q.z)/3.141593-.08*junction.x,asin(sat(q.y*.5+.5)*2.-1.)*.31831);
   vec4 warp=texture2D(grain,p);
   vec4 fine=texture2D(grain,p*3.+.16*warp.ra);
   float land=warp.a*.91+fine.r*.313+fine.g*.13;
   float coast=smoothstep(.658,.717,land);
   float line=1.-smoothstep(0.,.032,abs(land-.688));
   vec2 cell=p*vec2(13.,12.);
   vec2 gap=abs(fract(cell+.5)-.5);
   vec2 aa=max(fwidth(cell),vec2(.0001));
   vec2 grid=1.-smoothstep(.015-aa*.52,.029+aa*.52,gap);
   float g=max(grid.x,grid.y)*(1.-smoothstep(.056,.28,max(aa.x,aa.y)));
   float day=sat(dot(n,vec3(-.624,.584,.52))*.51+.54);
   vec3 dark=mix(vec3(.487,.037,.117),vec3(1.,.546,.037),day);
   vec3 bright=mix(vec3(.99,.389,.044),vec3(1.,.938,.441),day);
   vec3 col=mix(dark,bright,coast)+vec3(.41,.287,.034)*line;
   col+=g*vec3(.239,.317,.218);
   float scan=smoothstep(.83,1.,cos(25.*q.y-2.44*junction.x));
   col+=scan*vec3(.068,.075,.083);
   col+=pow(edge,2.96)*vec3(.978,.87,.531);
   gl_FragColor=vec4(fogged(col,P),1.);
 }
`;

const hub=point(0,39.782,154.31);
const plane=v(.252,1,.177).normalize(),x=cross(plane,axisZ).normalize(),z=cross(x,plane);
const orbit=(r,angle)=>hub.clone().addScaledVector(x,r*cos(angle)).addScaledVector(z,r*sin(angle));

function mount(){
 const b=new Shape();
 b.cyl(point(0,25.253,154.1),6.417,1.998,marine,48,.695,7.312);
 b.hoop(point(0,25.03,154.1),axisY,7.48,.544,gold,48,7,.52);
 b.hoop(point(0,26.047,154.1),axisY,7.56,.232,ice,48,6,-.972);
 for(const [r,w,c] of [[14.3,.134,honey],[23.58,.389,turquoise],[24.53,.108,ice],[29,.103,gold]]){
   tube(b,steps(100,t=>orbit(r,TAU*t)),w,c,-.91,6);
 }
 for(let i=0;i<48;i++){
   const a=TAU*i/48;
   b.bar(orbit(24.793,a),orbit(i%4?25.674:27.366,a),i%4?.2:.408,.184,ice,-.89,plane);
 }
 return b;
}

function satellite(){
 const b=new Shape();
 Object.values(services).forEach(({color,body},i)=>{
   const at=(r,offset=0)=>v(r*cos(i*PI/3+offset),0,r*sin(i*PI/3+offset));
   const size=[2.664,1.742,2.441,2.198,1.61,2.358][i];
   const p=at(23.58);
   b.orb(p,size,size,size,body,20,12,.63);
   b.hoop(p,axisY,size,.132,color,24,6,-.957);
   if(i===0||i===3)b.hoop(p,v(.481,.635,.1),size*1.49,.19,color,26,6,-.96);
   for(let j=0;j<4;j++){
     const q=at(23.58,.171+.082*j),s=.611-.132*j;
     b.orb(q,s,s,s,color,8,5,-.96);
   }
 });
 return b;
}

// Each line has its own satellite; all turn in the same inclined plane as
// the minute marks in the nameplate. The atlas itself turns independently.
export function* atlas({land,view,batch,motion,effects,target}){
 const b=new Shape();
 b.orb(v(),12.934,12.934,12.934,gold,56,32);
 b.mesh(view.junctionFX.atlas,land.atmos).position.copy(hub);
 mount().mesh(view.surface,land.atmos);
 const spin=batch(satellite(),1,{shadow:0,mirror:0});
 const m=pose(hub).makeBasis(x,plane,z).setPosition(hub);
 const satellites=Object.values(services);
 motion.push(({age:t})=>{
   spin(m.clone().multiply(pose(v(),.482*t)));
   if(t<6)target(m,13.23,0,'atlas','atlas');
 });
 effects.push(({age:t,wave,hail},lights)=>{
   if(t>7.3)return;
   lights.add(place(hub,0,1.27,9.94),58,57,honey,.312,.009);
   for(const side of both){
     const p=orbit(23.58,-.482*t+side*PI*.5+PI*.49);
     lights.add(p,10.14,10.14,aqua,.671,.118);
   }
   // The six service colours chime in order. A comet crosses the
   // dial to each moving satellite, then breaks into a halo.
   if(hail?.ticket!=='atlas'||wave>1.371)return;
   for(let i=0;i<satellites.length;i++){
     const u=wave-i*atlasBeat;
     if(u<=0||u>=.736)continue;
     const {color}=satellites[i],a=i*PI/3-.482*t;
     const p=orbit(23.58,a);
     for(let k=0;k<7;k++){
       const f=(u-k*.014)/.205;
       if(f<=0||f>=1)continue;
       const head=orbit(13.64+9.94*f,a-.25*(1-f)**2);
       const size=4.67-.42*k;
       lights.add(head,size,size,k?color:ice,.89,.29);
     }
     const on=windowed(.106,.196,.247,.72,u);
     if(!on)continue;
     lights.add(p,19,19,color,.836*on,.294*on);
     const r=2.328+(u-.106)*8.46;
     for(let j=0;j<16;j++){
       const b=TAU*j/16+u*2.144;
       lights.add(place(p,r*cos(b),r*sin(b),.278),1.99,1.99,j%2?color:ice,on*.961,on*.423);
     }
   }
 });
 yield;
}
