import {T,v,sin,cos,lerp,smooth} from '../math.js';
import {Shape} from '../shape.js';
import {timeline} from '../track.js';
import {escort} from './motion.js';
import {ivory} from './kit.js';

export const trailsProgram=[`
 attribute vec3 flow;
 attribute vec4 tint;
 varying vec4 dye;
 varying vec2 st;
 void main(){
   vec4 q=viewMatrix*vec4(position,1.);
   vec3 d=mat3(viewMatrix)*flow;
   vec2 tangent=d.xy-d.z*q.xy/min(-.01,q.z);
   vec2 perp=vec2(-tangent.y,tangent.x)/(length(tangent)+.0001);
   q.xy+=perp*uv.x*tint.a;
   dye=vec4(tint.rgb,1.);
   st=uv;
   gl_Position=projectionMatrix*q;
 }
`,`
 varying vec4 dye;
 varying vec2 st;

 void main(){
   float r=abs(st.x);
   float lit=exp(-23.*r)*.73+exp(-7.*r*r)*.361;
   float bead=exp(-77.*abs(fract(st.y*3.327-dynamo.x*1.477)-.5));
   vec3 color=dye.rgb+vec3(.51,.412,.261)*(bead+.531*exp(-44.*r));
   gl_FragColor=vec4(color,lit*(1.-smoothstep(.057,1.,st.y))*(.832+dynamo.w*.37));
 }
`,{blending:T.AdditiveBlending,transparent:true,depthWrite:false,forceSinglePass:true}];

// Re-sample the joints in route time. Motion trails therefore also work
// on a jump, at any replay speed and on the first frame after a pause.
export function trails(land,draws){
 const steps=Shape.tile?10:18;
 const pieces=draws.reduce((n,r)=>n+r.figure.streams.length,0);
 const n=2*(steps+1)*pieces,g=new T.BufferGeometry(),indices=[];
 const field=(name,w)=>{
   const attr=new T.BufferAttribute(new Float32Array(n*w),w);
   attr.setUsage(T.DynamicDrawUsage);g.setAttribute(name,attr);
   return attr;
 };
 const pos=field('position',3),flow=field('flow',3),dye=field('tint',4),uv=field('uv',2);
 for(let k=0;k<pieces;k++){
   for(let j=0;j<steps;j++){
     const a=(k*(steps+1)+j)*2;
     indices.push(a,a+1,a+2,a+2,a+1,a+3);
   }
 }
 g.setIndex(indices);
 const mesh=new T.Mesh(g,land.view.magitechFX.trails);
 mesh.frustumCulled=false;
 mesh.renderOrder=4;mesh.layers.set(1);land.ground.add(mesh);
 mesh.userData.mobile=true;
 const tangent=v();
 let count=0;
 const drawTrail=({color,size,path},strength)=>{
   for(let j=0;j<=steps;j++){
     const t=j/steps,p=path[j];
     tangent.subVectors(path[Math.min(j+1,steps)],path[Math.max(j-1,0)]);
     const width=.484*size*strength*(1-.889*t);
     for(const side of [-1,1]){
       pos.setXYZ(count,p.x,p.y,p.z);
       flow.setXYZ(count,tangent.x,tangent.y,tangent.z);
       dye.setXYZW(count,(color>>16)/255,(color>>8&255)/255,(color&255)/255,width);
       uv.setXY(count++,side,t);
     }
   }
 };
 return {
   begin(){count=0},
   trace(rec){
     const {figure,plate,pose}=rec;
     rec.shine=smooth(1.521,2.017,pose.t)*(1-pose.scaleOut);
     if(rec.shine<.017)return;
     const span=Math.min(.775,pose.t-1.439);
     for(let j=steps;j>=0;j--){
       const delay=j*span/steps,age=pose.age-delay;
       const s=age<=24?18*age:timeline(land.route.index*36+age).s;
       const past=j?escort(land.route,plate,{age,s,wave:pose.wave-delay}):pose;
       figure.update(past);
       for(const {path,point,joint} of figure.streams){
         const p=path[j]??=v();
         p.copy(point).applyMatrix4(figure.joints[joint]).applyMatrix4(past.basis);
         p.y+=.456*delay*sin(2*age+j*.523+joint);
       }
     }
     for(const stream of figure.streams)drawTrail(stream,rec.shine*(1+pose.hello*.46));
   },
   end(){
     mesh.visible=count>0;
     if(!count)return;
     for(const attr of Object.values(g.attributes)){
       attr.clearUpdateRanges();attr.addUpdateRange(0,count*attr.itemSize);attr.needsUpdate=true;
     }
     g.setDrawRange(0,count*3*steps/(steps+1));
   },
   lights(rec,lights){
     if(rec.shine<.017)return;
     for(const {path,color,size,joint} of rec.figure.streams){
       const q=size*1.636;
       lights.add(path[0],q,q,color,.556*rec.shine,.78);
       for(let i=0;i<9;i++){
         const seed=joint*24+i*4.684;
         const f=(i/9+rec.pose.age*1.16+(joint%5)*.068)%1;
         const j=Math.floor(f*steps);
         const p=lerp(path[j],path[j+1],f*steps-j);
         p.y+=.791*sin(seed)*f;
         p.x+=.672*cos(1.41*seed)*f;
         const r=q*(.683+.322*sin(seed*.567));
         lights.add(p,r,r,i%4?color:ivory,(1-f)*rec.shine*.629,i%3?.1:.983,.221);
       }
     }
   }
 };
}
