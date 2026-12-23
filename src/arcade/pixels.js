import {v,tint} from '../math.js';
import {Shape} from '../shape.js';

// Top-left origin for the drawings. A negative pixel is transparent.
// Both the etched cabinet panels and the moving sprites use this grid.
export class Pixels{
 constructor(w,h){
   this.w=w;this.h=h;
   this.data=new Int32Array(w*h).fill(-1);
 }
 get(x,y){
   return x>=0&&y>=0&&x<this.w&&y<this.h?this.data[y*this.w+x]:-1;
 }
 set(x,y,color){
   if(x>=0&&x<this.w&&y>=0&&y<this.h)this.data[y*this.w+x]=color;
 }
 fill(x,y,w,h,color){
   for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)this.set(i,j,color);
   return this;
 }
 add(tile,x,y,flip=false){
   for(let j=0;j<tile.h;j++)for(let i=0;i<tile.w;i++){
     const c=tile.get(i,j);
     if(c>=0)this.set(x+(flip?tile.w-1-i:i),y+j,c);
   }
   return this;
 }
 outline(color,diagonal=false){
   const p=new Pixels(this.w+2,this.h+2);
   for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){
     if(this.get(x,y)<0)continue;
     if(diagonal)p.fill(x,y,3,3,color);
     else p.fill(x,y+1,3,1,color).fill(x+1,y,1,3,color);
   }
   return p.add(this,1,1);
 }
 map(fn){
   const p=new Pixels(this.w,this.h);
   for(let j=0;j<this.h;j++)for(let i=0;i<this.w;i++){
     const c=this.get(i,j);
     if(c>=0)p.set(i,j,fn(c,i,j));
   }
   return p;
 }
}

export function icon(rows,colors){
 const lines=typeof rows==='string'?rows.trim().split(/\s+/):rows;
 const p=new Pixels(Math.max(...lines.map(row=>row.length)),lines.length);
 for(const [y,row] of lines.entries())for(const [x,key] of [...row].entries()){
   if(key==='.'||key===' ')continue;
   const c=colors[key];
   if(c===undefined)throw Error('Missing pixel ink '+key);
   p.set(x,y,c);
 }
 return p;
}

// Merge horizontal runs on the face. Extrude only the silhouette,
// including the cutouts between letters and in the middle of a coin.
export function relief(tile,depth=0,light=-1){
 const b=new Shape(),{w,h}=tile;
 const pt=(x,y,z=0)=>v(x-w*.5,h*.5-y,z);
 for(let y=0;y<h;y++){
   for(let x=0;x<w;){
     const c=tile.get(x,y);
     if(c<0){x++;continue}
     let i=x+1;
     while(tile.get(i,y)===c)i++;
     b.quad(pt(x,y+1),pt(i,y+1),pt(i,y),pt(x,y),c,light);
     if(depth){
       b.quad(pt(i,y+1,-depth),pt(x,y+1,-depth),pt(x,y,-depth),pt(i,y,-depth),c,light);
       const side=(x1,y1,x2,y2,k)=>b.quad(pt(x1,y1),pt(x2,y2),pt(x2,y2,-depth),pt(x1,y1,-depth),tint(c,k),light);
       if(tile.get(x-1,y)<0)side(x,y+1,x,y,.53);
       if(tile.get(i,y)<0)side(i,y,i,y+1,.72);
       for(const a of [-1,1]){
         for(let j=x;j<i;){
           if(tile.get(j,y+a)>=0){j++;continue}
           let end=j+1;
           while(end<i&&tile.get(end,y+a)<0)end++;
           if(a<0)side(j,y,end,y,.9);
           else side(end,y+1,j,y+1,.49);
           j=end;
         }
       }
     }
     x=i;
   }
 }
 return b;
}
