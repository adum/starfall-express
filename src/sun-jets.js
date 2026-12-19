import {v,sin,cos,rng,TAU,place} from './math.js';
import {solarFloor,solarCurve} from './sun-cycle.js';
import {Spray} from './sun-clouds.js';

// Draw the spicules from their roots. Faster particles get a tail along
// their instantaneous velocity, shortening naturally at the top of an arc.
export const jetV=`
 ${solarCurve}
 uniform vec4 solar,ripple;
 uniform float high;
 uniform vec2 resolution;
 attribute vec3 site,flight,cycle;
 attribute vec4 ink;
 varying vec2 st;
 varying vec2 fire;
 void main(){
   float kind=cycle.z,t=solar.x;
   float a=(t-cycle.x)/cycle.y;
   float width=ink.x;
   float power=ink.y;
   float trail=0.;
   vec3 p=site,velocity=flight;
   st=position.xy;
   float f=.5+.5*st.y;
   if(kind<.5){
     float gust=.64+.21*sin(6.283*a)+.14*sin(3.16*a+ink.w);
     p+=flight*(.28+gust)*f;
     p.x+=1.2*sin(1.23*t+ink.w)*f;
     width*=1.14-f*.97;
     power*=.74+.36*gust;
   }else{
     if(kind>2.5){
       a=(solar.w-cycle.x)/cycle.y;
       p.xz+=ripple.xy;
       p.y+=solarFloor(p.xz);
       power*=solar.z;
     }else if(kind<1.5){
       a=fract(a);
     }
     power*=smoothstep(.02,.16,a)*(1.-smoothstep(.69,1.,a));
     a=clamp(a,0.,1.);
     float rise=4.*a*(1.-a);
     p+=flight*vec3(a,rise,a);
     velocity.y*=4.-8.*a;
     velocity/=cycle.y;
     trail=ink.z;
   }
   vec4 h=viewMatrix*vec4(p,1.);
   float d=length(h.xyz);
   power*=smoothstep(1.28,7.,-h.z)*(1.-smoothstep(247.,502.,d))*(1.-smoothstep(.32,.986,high));
   vec3 ray=mat3(viewMatrix)*velocity;
   vec2 path=ray.xy+ray.z*h.xy/max(.2,-h.z);
   vec2 dir=normalize(path+vec2(.0001));
   vec2 perp=vec2(dir.y,-dir.x);
   float size=max(width,1.54*-h.z/resolution.y);
   h.xy+=perp*size*st.x;
   if(kind>.5)h.xy+=dir*st.y*(1.43*size+length(path)*trail);
   fire=vec2(power*min(1.,1.47*width/size),kind);
   gl_Position=kind>.5&&power<.001?vec4(2.,2.,2.,1.):projectionMatrix*h;
 }
`;
export const jetF=`
 varying vec2 st,fire;
 void main(){
   float x=abs(st.x),y=st.y;
   float core=exp(-5.1*x*x);
   float tip=1.-smoothstep(.0,1.,abs(y));
   float power=(.34*(1.-x)+.66*core)*tip;
   vec3 col;
   if(fire.y<.5){
     power=core*(1.-smoothstep(-.54,1.,y));
     col=mix(vec3(1.,.069,.012),vec3(1.,.63,.116),core*tip);
   }else col=vec3(1.,.368,.042)+vec3(.352,.61,.363)*tip;
   gl_FragColor=vec4(col,power*fire.x);
 }
`;

export function* solarWind(land,events){
 const r=rng(land.seed+31961),jets=new Spray();
 const point=(x,z)=>v(x,solarFloor(x,z)-3.71,z);
 // Wind-streaked tufts all the way to the limb, growing in the same
 // direction within each patch of the chromosphere.
 for(let i=0;i<229;i++){
   const x=r.sign()*r(32,272),z=r(-717,50),slope=r(-.57,.57),height=r(7,24);
   for(let j=0;j<23;j++){
     const h=height*r(.41,1.28);
     jets.add(point(x+r(-13,13),z+r(-14,14)),v(h*(slope+r(-.17,.17)),h,r(-5,5)),
       r(.22,.91),r(.312,.78),0,r(0,TAU),r(-3,3),r(1.1,3.18),0);
   }
   if(i%80===0)yield;
 }
 // Slow showers of coronal rain. As the cars sweep past a prominence
 // the nearer drops streak across the windows and fall below the rails.
 for(let j=0;j<2990;j++){
   const s=j<1630?r(-46,514):r.pick([111,333])+r(-15,15);
   const f=land.route.frame(s),side=r.sign(),x=side*(j<1630?r(7,58):r(28,44));
   const p=f.xyz(x),h=j<1630?r(13,44):r(21,61);
   jets.add(point(p.x,p.z),v(-x*r(.07,1.43),h,r(-29,30)),
     r(.038,.141),r(.61,1.71),r(.002,.013),0,r(-5,0),r(2.47,6.22),1);
   if(j%640===0)yield;
 }
 for(const {p,start,duration,height} of events){
   for(let j=0;j<830;j++){
     const h=height*r(.14,1.154),wind=r(-.69,1.19)*h*Math.sign(p.x);
     jets.add(place(p,r(-12,12),-3,r(-9,9)),v(wind,h,r(-h,h)*.82),
       r(.06,.246),r(1.1,2.42),r(.002,.016),0,start+duration*r(.015,.438),r(1.67,4.83),2);
   }
   yield;
 }
 // A wave launches a pair of short, outward-curling fountains.
 for(let i=0;i<569;i++){
   const a=r(0,TAU),side=r.sign(),h=r(12,39);
   jets.add(v(side*r(8,13),-2,r(-7,7)),v(side*(11+cos(a)*19),h,sin(a)*22),
     r(.06,.152),r(1.33,2.47),r(.004,.017),0,r(.06,.48),r(1.08,2.11),3);
 }
 jets.mesh(land,land.view.sunFX.jet,5);
}
