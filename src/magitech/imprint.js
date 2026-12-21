import {T,max,min,ceil,floor,abs,rng} from '../math.js';
import {Shape} from '../shape.js';

// The same orthographic plate is used for the painted wall, the flexible
// print and the first flush of colour on the living sculpture. Bake it
// once from the rest pose. No camera-facing billboard is needed in flight.
export const sheetWidth=12.8,sheetHeight=9.6;
export function* imprint(geometry,fringe){
 const width=Shape.tile?320:640,height=width*3/4,scale=width/sheetWidth;
 const count=width*height,ink=new Uint8Array(count*4);
 const {position,normal,ink:dye}=geometry.attributes;
 const faces=geometry.index.array,pts=position.array,colors=dye.array,n=normal.array;
 const z=new Float32Array(count).fill(-100);
 // Fill frontmost triangles in local picture coordinates, including tiny
 // inlays and articulated parts which can cover each other in profile.
 for(let j=0;j<faces.length;j+=3){
   if(j%4800===0)yield;
   const a=faces[j]*3,b=faces[j+1]*3,c=faces[j+2]*3;
   const x0=pts[a]*scale+width/2-.5,y0=pts[a+1]*scale+height/2-.5;
   const x1=pts[b]*scale+width/2-.5,y1=pts[b+1]*scale+height/2-.5;
   const x2=pts[c]*scale+width/2-.5,y2=pts[c+1]*scale+height/2-.5;
   const dx=x1-x0,dy=y1-y0,ex=x2-x0,ey=y2-y0;
   const area=dx*ey-dy*ex;
   if(abs(area)<.0001)continue;
   const lo=max(0,ceil(min(x0,x1,x2))),hi=min(width-1,floor(max(x0,x1,x2)));
   const start=max(0,ceil(min(y0,y1,y2))),end=min(height-1,floor(max(y0,y1,y2)));
   const dz=pts[b+2]-pts[a+2],ez=pts[c+2]-pts[a+2],src=faces[j]*4;
   for(let y=start;y<=end;y++){
     for(let x=lo;x<=hi;x++){
       const u=((x-x0)*ey-(y-y0)*ex)/area,v=(dx*(y-y0)-dy*(x-x0))/area;
       if(u<-.00001||v<-.00001||u+v>1.00001)continue;
       const depth=pts[a+2]+dz*u+ez*v,k=width*y+x;
       if(depth<=z[k])continue;
       z[k]=depth;
       const ny=(1-u-v)*n[a+1]+u*n[b+1]+v*n[c+1];
       const shade=ny<-.388?.785:ny>.559?1.09:1;
       for(let l=0;l<3;l++)ink[k*4+l]=min(255,colors[src+l]*shade);
       ink[k*4+3]=255;
     }
   }
 }
 yield;
 // Two widths of ink. A deep keyline distinguishes overlapping parts
 // and a thin, continuous gold edge traces the cut line of the transfer.
 const dist=new Uint8Array(count);
 for(let i=0;i<count;i++)dist[i]=z[i]<-90?63:0;
 for(let i=width+1;i<count-width-1;i++){
   if(dist[i])dist[i]=min(dist[i-1]+2,dist[i-width]+2,dist[i-width-1]+3,dist[i-width+1]+3,63);
 }
 yield;
 for(let i=count-width-2;i>=width+1;i--){
   if(dist[i])dist[i]=min(dist[i],dist[i+1]+2,dist[i+width]+2,dist[i+width+1]+3,dist[i+width-1]+3);
 }
 yield;
 const step=Shape.tile?1:2;
 const random=rng(719334);
 let samples=0;
 for(let i=step*width;i<count-step*width;i++){
   if(i%(48*width)===0)yield;
   const j=i*4,r=dist[i]/step;
   if(r>4.91)continue;
   if(r>2.28){
     // Reservoir sample the gold outline, regardless of how many
     // disconnected loops, teeth and individual whiskers there are.
     if(fringe){
       const n=Shape.tile?76:146;
       const k=samples<n?samples:random.int(0,samples);
       if(k<n)fringe[k]={x:(i%width+.5-width*.5)/scale,y:(floor(i/width)+.5-height*.5)/scale};
       samples++;
     }
     ink[j]=255;ink[j+1]=217;ink[j+2]=122;ink[j+3]=115;continue;
   }
   const near=min(z[i-step],z[i+step],z[i-step*width],z[i+step*width]);
   if(r>0||near<z[i]-.386){
     ink[j]=27;ink[j+1]=15;ink[j+2]=45;ink[j+3]=r>0?176:239;
   }
 }
 const tex=new T.DataTexture(ink,width,height);
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 tex.generateMipmaps=true;tex.needsUpdate=true;
 geometry.addEventListener('dispose',()=>tex.dispose());
 return tex;
}
