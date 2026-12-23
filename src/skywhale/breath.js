import {T,rng,min,smooth} from '../math.js';

// The music calls these on the same three downbeats. A greeting adds a
// second, independent breath, so a tap can never cut a plume in half.
export const breaths=[-2,25,54];
export function lastBreath(t){
 let since=100;
 for(const beat of breaths)if(t>=.3*beat)since=t-.3*beat;
 return since;
}

export const breath={
 uniforms:{breathTime:{value:new T.Vector4()}},
 vs:`
   uniform vec4 breathTime;
   attribute vec4 seed;
   attribute vec2 spray;
   varying vec2 uvDrop;
   varying vec4 ink;
   varying float kind;
   void main(){
     float s=spray.x;
     float clock=s<0.?breathTime.x:breathTime.y;
     float height=s<0.?breathTime.z:1.;
     float part=s<0.?0.:breathTime.w;
     if(clock>3.79){
       gl_Position=vec4(2.,2.,2.,1.);
       return;
     }
     float delay=seed.x;
     float t=max(0.,clock-delay);
     float side=sign(seed.y);
     float k=abs(seed.y);
     float run=1.03+seed.z*.36;
     float u=t/run;
     float w=smoothstep(0.,1.37,u);
     float opening=smoothstep(0.,.28,delay)*(1.-smoothstep(.77,1.17,delay));
     float power=(.74+.34*opening)*height;
     // Warm breath decelerates as the fine droplets spread into the
     // slipstream. Large beads follow a parabola back down to the sea.
     float a=6.283185*seed.w+1.97*k;
     float radius=(.31+11.76*w)*k;
     vec3 local=vec3(side*(.73+8.13*w)+cos(a)*radius,
       power*(29.+seed.z*11.)*(1.-exp(-1.91*u))-.76*t*t,
       (2.69+3.4*k)*t+sin(a)*radius);
     float opacity=smoothstep(0.,.051,clock-delay)*(1.-smoothstep(.46,1.74,u));
     opacity*=mix(.38,1.,smoothstep(.63,.967,height))*(1.-smoothstep(1.54,2.87,clock));
     float size=(1.54+1.04*seed.z)+w*(5.97+3.86*seed.w);
     float flavor=spray.y;
     kind=0.;
     vec3 color=mix(vec3(.137,.634,.958),vec3(.95,1.,1.),seed.w*.731+.048);
     color=mix(color,vec3(.97,1.,1.),smoothstep(.22,1.47,u)*.71);
     color=mix(color,vec3(.591,.73,1.),whale.z*.36);
     if(flavor>.516&&flavor<=1.){
       float y=(42.+seed.z*13.4)*power;
       float area=.42+.58*k;
       local=vec3(side*.69+t*(6.3*side+area*11.*cos(a)),
          (y-20.5*t)*t,t*(area*11.*sin(a)+3.44));
       opacity=smoothstep(0.,.106,clock-delay)*(1.-smoothstep(1.68,2.56,t));
       opacity*=smoothstep(-.39,7.62,local.y);
       size=.201+.626*seed.w;
       kind=1.;
       if(flavor>.83){
         kind=2.;
         size=(.73+2.158*seed.z)*(.65+.35*cos(11.*t+seed.y*13.));
         color=mix(vec3(1.,.823,.287),vec3(.91,1.,1.),smoothstep(.23,.59,k));
       }
     }else if(flavor>1.&&flavor<=1.5){
       // A diffraction bow on the suspended mist.
       local=vec3(-.67,(6.+6.7*w)*height,6.8*clock-4.91);
       size=(32.+22.*smoothstep(.397,1.94,clock))*height;
       opacity=smoothstep(.534,1.19,clock)*(1.-smoothstep(1.65,2.467,clock))*step(.93,height);
       kind=3.;
     }else if(flavor>1.5){
       float g=seed.x/1.74;
       float l=23.*height*g*(.74+seed.z*.39);
       float f=g*g*7.66;
       local=vec3(side*(.64+1.4*f)+cos(a)*k*(.54+f),
         l+sin(t*8.17+11.*g)*.39,g*g*3.+sin(a)*k*(.73+f));
       color=mix(vec3(.13,.599,.843),vec3(.96,1.,1.),seed.z);
       size=(1.63+g*3.72)*height;
       opacity=smoothstep(g*.686,g*.686+.107,clock)*(1.-smoothstep(1.18+g*.74,1.536+g*.74,clock));
       opacity*=1.-smoothstep(.37,.93,g);
       kind=4.;
     }
     // On the way off, part the jets around the coaches and put the
     // rainbow over both rails. The near curtain becomes a fine spray.
     if(part>0.&&kind!=3.){
       float h=clamp(local.y,0.,23.);
       local.x=mix(local.x,side*(.49+.526*h+.65*abs(local.x)),part);
       if(side>0.&&(kind<.5||kind>3.5))opacity*=1.-.856*part;
     }
     opacity*=1.-smoothstep(23.47,24.71,whale.x);
     vec4 p=modelMatrix*vec4(local,1.);
     vec4 center=viewMatrix*p;
     center.xy+=position.xy*size*(kind>3.5?vec2(1.,2.46):vec2(1.));
     uvDrop=position.xy*2.;
     ink=vec4(color,opacity);
     gl_Position=projectionMatrix*center;
   }
 `,
 fs:`
   varying vec2 uvDrop;
   varying vec4 ink;
   varying float kind;
   void main(){
     vec2 u=uvDrop;
     float r=length(u);
     float a=ink.a;
     vec3 color=ink.rgb;
     if(kind<.5){
       float mist=texture2D(grain,u*.162).x;
       a*=(1.-smoothstep(.21,.95,r+.265*(mist-.5)))*.366;
       color+=.182*(mist-.44);
     }else if(kind<1.5){
       a*=1.-smoothstep(.23,.95,r);
     }else if(kind<2.5){
       float streak=1.-smoothstep(.0,.041,abs(u.x*u.y));
       a*=max(streak*(1.-smoothstep(.03,1.,r)),exp(-r*5.97));
     }else if(kind<3.5){
       float grainy=texture2D(grain,u*.17).r;
       float q=(.819-r)*4.34;
       a*=smoothstep(-.131,.578,u.y+.13*u.x)*smoothstep(-.1,.188,q)*(1.-smoothstep(.75,1.07,q))*(.252+.447*grainy);
       color=.69+.307*cos(vec3(.0,4.23,2.09)+q*5.64);
     }else{
       a*=(1.-smoothstep(.045,.966,r))*.51;
     }
     if(a<.006)discard;
     gl_FragColor=vec4(color,a);
   }
 `,
 options:{defines:{ON_LAND:'38.0'},transparent:true,depthWrite:false,forceSinglePass:true}
};

export function spout(parent,view){
 const geo=new T.InstancedBufferGeometry();
 const seed=[],spray=[],rand=rng(3857);
 const count=view.tile?433:863;
 for(const stream of [-1,1]){
   for(let i=0;i<count;i++){
     seed.push(rand(0,1.311),rand(-1,1),rand(),rand());
     spray.push(stream,i/(count-1));
   }
   for(let i=0;i<197;i++){
     seed.push(rand(0,1.74),rand(-1,1),rand(),rand());
     spray.push(stream,2);
   }
   seed.push(0,1,1,1);spray.push(stream,1.5);
 }
 geo.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));
 geo.setIndex([0,1,2,0,2,3]);
 geo.instanceCount=spray.length/2;
 geo.setAttribute('seed',new T.InstancedBufferAttribute(new Float32Array(seed),4));
 geo.setAttribute('spray',new T.InstancedBufferAttribute(new Float32Array(spray),2));
 const mat=view.whaleFX.breath;
 const plume=new T.Mesh(geo,mat);
 plume.position.set(0,-7.38,-53.8);
 // The particles must test against the train, but stay out of the light map.
 plume.renderOrder=12;plume.frustumCulled=false;
 parent.add(plume);
 return (age,wave)=>{
   const timer=lastBreath(age);
   const reply=wave>=0?min(wave,100):100;
   plume.visible=age> -3.49&&age<24.71&&min(timer,reply)<3.79;
   mat.uniforms.breathTime.value.set(timer,reply,age<4?.637:age>14?.812:1,smooth(18.64,20.29,age));
 };
}
