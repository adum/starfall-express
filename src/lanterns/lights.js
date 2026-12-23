import {T,abs,sin,smooth,windowed} from '../math.js';

export const sparks={
 vs:`
   attribute vec4 rgba;
   attribute vec2 bulb;
   varying vec2 uvLamp;
   varying vec4 light;
   varying float rays;
   void main(){
     vec4 p=viewMatrix*vec4(position,1.);
     uvLamp=uv;
     p.xy+=uv*bulb.x;
     p.z+=min(.18,bulb.x*.223);
     light=rgba;
     rays=bulb.y;
     gl_Position=projectionMatrix*p;
   }
 `,
 fs:`
   varying vec2 uvLamp;
   varying vec4 light;
   varying float rays;
   void main(){
     vec2 f=abs(uvLamp);
     float r=dot(f,f);
     float a=(exp(-5.7*r)*.46+exp(-23.*r)*.54)*max(0.,1.-r);
     if(rays>0.){
       float crosslight=exp(-min(f.x,f.y)*27.)*pow(max(0.,1.-r),3.);
       a+=rays*(crosslight+exp(-58.*r));
     }
     gl_FragColor=vec4(light.rgb,a*light.a*(1.-high)*(1.-stratus));
   }
 `,
 options:{transparent:true,depthWrite:false,blending:T.AdditiveBlending,forceSinglePass:true}
};

// Shared billboard buffer, filled with the glints, motes of light and
// wakes of the passing carpets. Faces have a real depth in the world.
export function fireflies(land){
 const g=new T.BufferGeometry(),size=land.view.tile?2304:4608;
 const array=(n,c)=>g.setAttribute(n,new T.BufferAttribute(new Float32Array(size*4*c),c).setUsage(T.DynamicDrawUsage)).attributes[n];
 const pos=array('position',3),dye=array('rgba',4),bulb=array('bulb',2);
 const uv=new Float32Array(size*8),idx=new Uint16Array(size*6);
 for(let j=0;j<size;j++){
   const k=j*4;
   uv.set([-1,-1,1,-1,1,1,-1,1],j*8);
   idx.set([k,k+1,k+2,k,k+2,k+3],6*j);
 }
 g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(new T.BufferAttribute(idx,1));
 const m=new T.Mesh(g,land.view.lanternFX.sparks);
 m.frustumCulled=false;m.renderOrder=7;
 land.atmos.add(m);
 let count=0;
 function add(p,r,color,a,points=0){
   if(count>=size||a<.002||r<=0)return;
   const R=(color>>16)/255,G=(color>>8&255)/255,B=(color&255)/255;
   for(let i=0;i<4;i++){
     const k=count*4+i;
     pos.setXYZ(k,p.x,p.y,p.z);bulb.setXY(k,r,points);
     dye.setXYZW(k,R,G,B,a);
   }
   count++;
 }
 function finish(){
   for(const attr of [pos,dye,bulb]){
     attr.clearUpdateRanges();
     if(count)attr.addUpdateRange(0,count*4*attr.itemSize);
     attr.needsUpdate=!!count;
   }
   g.setDrawRange(0,6*count);
   count=0;
 }
 return {add,finish};
}

// Ease each light to zero before recycling its shader slot. A street
// interval spans at most two stalls on each bank and one string light.
// The remaining slot follows the pilot. The gate replaces one stall pair.
export function illuminate(land,lights,glints){
 const slots=land.view.u.fanous.value;
 return ({age,s})=>{
   let n=0;
   for(const {p,s:at,power=1,color=0xff8b21,r=3.4} of lights){
     const d=at-s;
     if(d< -29||d>184)continue;
     const pulse=.96+.064*sin(5*age+p.x)+.06*sin(7*age+p.z);
     const glow=windowed(-29,-14,74,184,d);
     glints.add(p,r,color,.338*glow*pulse);
     if(n<slots.length&&power&&abs(d-4)<12){
       const w=power*pulse*(1-smooth(5.5,12,abs(d-4)));
       slots[n++].set(p.x,p.y,p.z,w);
     }
   }
   while(n<slots.length)slots[n++].w=0;
 };
}
