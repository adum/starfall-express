import {T,v,cos,sin,smooth,windowed} from '../math.js';
import {tip,greeting} from './body.js';
import {crossing} from './line.js';

// Cold streamers of cloud coil in pairs behind a low sweep. Give the
// narrow cores a soft edge at distance so they never break into dashes.
export const wake={
 vs:`
   attribute vec3 flow;
   varying vec3 ice;
   void main(){
     ice=flow;
     gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
   }
 `,
 fs:`
   varying vec3 ice;
   void main(){
     float k=ice.y,x=ice.x;
     float t=whale.x-1.73*k;
     vec4 mist=texture2D(grain,vec2(k*.61-whale.x*.347,x*.042));
     float twist=(.82*sin(t*7.47+.59)+.18*sin(t*15.18))*(1.-exp(-4.*k))+.46*(mist.r-.5);
     vec2 a=abs(x+vec2(.325,-.319)*twist);
     float f=fwidth(x)*.61+.016;
     float line=.354*(1.-smoothstep(.09-f,.11+f,a.x));
     line+=.219*(1.-smoothstep(.074-f,.112+f,a.y));
     float halo=exp(-4.*a.x*a.x)+.48*exp(-7.*a.y*a.y);
     float fog=.524*halo*smoothstep(.213,.674,mist.a+.27*(mist.r-.5));
     float alpha=ice.z*(line+fog)*(1.-smoothstep(.16,1.,k))*(1.-smoothstep(.72,1.,abs(x)));
     vec3 color=mix(vec3(1.,.989,.926),vec3(.601,.947,1.),whale.z);
     gl_FragColor=vec4(color,alpha);
   }
 `,
 options:{defines:{ON_LAND:'38.0'},transparent:true,depthWrite:false,forceSinglePass:true}
};

export function slipstream(land){
 const count=land.view.tile?18:36;
 const path=Array.from({length:count+1},()=>v());
 const g=new T.BufferGeometry(),indices=[];
 const field=name=>{
   const a=new T.Float32BufferAttribute(new Float32Array((count+1)*12),3);
   a.setUsage(T.DynamicDrawUsage);g.setAttribute(name,a);
   return a;
 };
 const point=field('position'),flow=field('flow');
 for(let offset of [0,(count+1)*2]){
   for(let j=0;j<count;j++){
     const i=offset+2*j;
     indices.push(i,i+1,i+2,i+2,i+1,i+3);
   }
 }
 g.setIndex(indices);
 const mesh=new T.Mesh(g,land.view.whaleFX.wake);
 mesh.renderOrder=10;mesh.frustumCulled=false;land.atmos.add(mesh);
 const across=v(),forward=v(),eye=v();
 land.updaters.push(({age:t,wave=100})=>{
   const power=windowed(-.1,3.28,19.63,22.28,t);
   mesh.visible=power>0;
   if(!mesh.visible)return;
   let index=0;
   for(const side of [-1,1]){
     // Recreate the previous 1.73 s from the score, so a direct jump
     // or a replay has exactly the same wake as a continuous flight.
     for(let j=0;j<=count;j++){
       const age=1.73*j/count,time=t-age;
       const {lift,pitch,center}=crossing(time),p=tip(path[j],time,side,greeting(wave-age));
       const y=p.y;
       p.y=lift+cos(pitch)*y-sin(pitch)*p.z-age*1.45;
       p.z=sin(pitch)*y+cos(pitch)*p.z-center+age*7.8;
     }
     for(let j=0;j<=count;j++){
       const k=j/count,p=path[j];
       const opacity=power*(.281+.719*smooth(-12,-56,p.y));
       eye.subVectors(land.view.camera.position,p);
       forward.subVectors(path[j===count?j:j+1],path[j===0?j:j-1]);
       across.crossVectors(forward,eye).setLength(.748+6.739*k);
       for(let edge of [-1,1]){
         point.setXYZ(index,p.x+edge*across.x,p.y+edge*across.y,p.z+edge*across.z);
         flow.setXYZ(index++,edge,k,opacity);
       }
     }
   }
   point.needsUpdate=flow.needsUpdate=true;
 });
}
