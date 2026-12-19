import {T,rng,clamp,sqrt,floor} from './math.js';

// Scatter soft eddies on a torus. The gradient of the stream function,
// rotated a quarter turn, is a continuous, divergence-free velocity field.
// Store velocity in RG, the stream function in B, and smaller eddies in A.
export function* plasmaFlow(){
 const w=512,rand=rng(234912),field=new Float32Array(w*w*4);
 for(const [n,gain,detail] of [[7,.9,0],[14,.283,0],[29,.078,.71],[59,0,.41],[118,0,.23]]){
   const radius=w/n,perRow=n*3;
   for(let row=0;row<n;row++){
     for(let j=0;j<perRow;j++){
       const x=rand(0,w),y=rand(0,w),r=radius*rand(.84,1.52);
       const magnitude=rand(-1,1),inv=1/(r*r);
       for(let b=floor(y-r);b<=y+r;b++){
         const dz=b-y,offset=(b&(w-1))*w;
         for(let a=floor(x-r);a<=x+r;a++){
           const dx=a-x,q=1.-(dx*dx+dz*dz)*inv;
           if(q<=0)continue;
           const k=4*(offset+(a&(w-1))),weight=magnitude*q*q*q;
           const curl=weight*gain*inv*8;
           field[k]+=dz*curl;field[k+1]-=dx*curl;
           field[k+2]+=q*weight*gain;field[k+3]+=q*weight*detail;
         }
       }
     }
     if(row%Math.ceil(n/5)===0)yield;
   }
 }
 const pixels=new Uint8Array(field.length);
 for(let i=0;i<field.length;i+=4){
   const x=field[i]*16,y=field[i+1]*16,scale=1/sqrt(1+4*(x*x+y*y));
   pixels[i]=255*(.5+x*scale);pixels[i+1]=255*(.5+y*scale);
   pixels[i+2]=255*clamp(.5+.236*field[i+2]);
   pixels[i+3]=255*clamp(.5+.254*field[i+3]);
 }
 const tex=new T.DataTexture(pixels,w,w);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex;
}

// Keep most of the displacement detail underneath the train. Sparse
// outer rings continue well past the line of sight over the horizon.
export function* stellarSurface(){
 const samples=(range,step,edge)=>{
   const side=[];
   for(let x=step;x<edge;x+=step+.062*Math.max(0,x-range))side.push(x);
   return [...side.slice().reverse().map(x=>-x),0,...side];
 };
 const xs=samples(69,1.09,890),zs=samples(289,1.36,1070);
 const pos=[],idx=[],n=xs.length;
 for(let j=0;j<zs.length;j++){
   for(let i=0;i<n;i++){
     pos.push(xs[i]+11,0,zs[j]-211);
     const k=j*n+i;
     if(i&&j)idx.push(k-n-1,k-1,k,k-n-1,k,k-n);
   }
   if(j%56===55)yield;
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setIndex(idx);
 return g;
}
