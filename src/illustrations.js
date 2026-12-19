import {T} from './math.js';

// Pack drawings on shelves, with a gutter for the first few mip levels.
// Yield between drawings so an incoming world can be built during the ride.
export function* sheet(drawings,width,scale=1){
 const frames={},gap=5;
 let x=0,y=0,h=0;
 for(const [key,w,height] of drawings.slice().sort((a,b)=>b[2]-a[2])){
   const dx=Math.ceil(w*scale),dy=Math.ceil(height*scale);
   if(x+dx+2*gap>width){x=0;y+=h;h=0}
   frames[key]={x:x+gap,y:y+gap,dx,dy,w,h:height};
   x+=dx+gap*2;h=Math.max(h,dy+gap*2);
 }
 const canvas=document.createElement('canvas');
 canvas.width=width;canvas.height=y+h;
 const ctx=canvas.getContext('2d');
 for(const [key,,,draw] of drawings){
   const f=frames[key],{x,y,dx,dy,w,h}=f;
   ctx.save();
   ctx.beginPath();ctx.rect(x,y,dx,dy);ctx.clip();
   ctx.translate(x,y);ctx.scale(dx/w,dy/h);
   ctx.lineJoin=ctx.lineCap='round';
   const progress=draw(ctx,w,h);
   if(progress?.next)yield* progress;
   ctx.restore();
   f.u=(x+.5)/width;f.v=1-(y+.5)/canvas.height;
   f.du=(dx-1)/width;f.dv=(1-dy)/canvas.height;
   yield;
 }
 const texture=new T.CanvasTexture(canvas);
 texture.premultiplyAlpha=true;
 return {texture,frames};
}

// All cards, including bent leaves and lengths of billowing fabric, are
// ordinary world-space triangles. Cutouts write depth like any other mesh.
export class Prints{
 constructor(atlas,material,parent,capacity=0){
   this.frames=atlas.frames;
   this.count=0;
   this.data=capacity?new Float32Array(capacity*32):[];
   this.capacity=capacity;
   this.material=material;this.parent=parent;
   if(capacity)this.attach(capacity);
 }
 attach(size){
   const geometry=new T.BufferGeometry();
   const indices=new (size<16384?Uint16Array:Uint32Array)(size*6);
   for(let k=0,i=0;k<size;k++,i+=4)indices.set([i,i+1,i+2,i,i+2,i+3],k*6);
   geometry.setIndex(new T.BufferAttribute(indices,1));
   const buffer=this.buffer=new T.InterleavedBuffer(this.capacity?this.data:new Float32Array(this.data),8);
   if(this.capacity)buffer.setUsage(T.DynamicDrawUsage);
   for(const [key,n,offset] of [['position',3,0],['uv',2,3],['dye',3,5]])
     geometry.setAttribute(key,new T.InterleavedBufferAttribute(buffer,n,offset));
   const mesh=this.mesh=new T.Mesh(geometry,this.material);
   if(this.capacity)mesh.frustumCulled=false;
   else geometry.computeBoundingSphere();
   this.parent.add(mesh);
 }
 quad(key,a,b,c,d,tint=1,left=0,top=0,right=1,bottom=1){
   const {u,v,du,dv}=this.frames[key],arr=this.data;
   let i=this.count++*32;
   arr[i++]=a.x;arr[i++]=a.y;arr[i++]=a.z;arr[i++]=u+du*left;arr[i++]=v+dv*top;
   arr[i++]=tint;arr[i++]=0;arr[i++]=0;
   arr[i++]=b.x;arr[i++]=b.y;arr[i++]=b.z;arr[i++]=u+du*right;arr[i++]=v+dv*top;
   arr[i++]=tint;arr[i++]=1;arr[i++]=0;
   arr[i++]=c.x;arr[i++]=c.y;arr[i++]=c.z;arr[i++]=u+du*right;arr[i++]=v+dv*bottom;
   arr[i++]=tint;arr[i++]=1;arr[i++]=1;
   arr[i++]=d.x;arr[i++]=d.y;arr[i++]=d.z;arr[i++]=u+du*left;arr[i++]=v+dv*bottom;
   arr[i++]=tint;arr[i++]=0;arr[i++]=1;
 }
 finish(){
   if(!this.capacity){
     if(this.count)this.attach(this.count);
     return;
   }
   if(this.count>this.capacity)throw new RangeError('Print batch overflow');
   this.mesh.geometry.setDrawRange(0,this.count*6);
   this.buffer.clearUpdateRanges();this.buffer.addUpdateRange(0,this.count*32);
   this.buffer.needsUpdate=true;
 }
}

export function printMaterial(atlas,u,vertexShader,fragmentShader){
 const material=new T.ShaderMaterial({uniforms:{...u,art:{value:atlas.texture}},vertexShader,
   fragmentShader,side:T.DoubleSide});
 material.userData.owned=true;
 material.addEventListener('dispose',()=>atlas.texture.dispose());
 return material;
}
