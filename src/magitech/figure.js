import {T,v,clamp,smooth} from '../math.js';
import {Shape} from '../shape.js';

export const maximumJoints=36;
const motionStart=1.108;

// All parts are authored in the same picture coordinates at rest.
// A joint rotates one part around a hinge, with optional parent motion.
export class Figure{
 constructor(accent){
   this.accent=accent;
   this.shape=new Shape();
   this.indices=[];
   this.pivots=[];this.streams=[];
   this.joints=Array.from({length:maximumJoints},()=>new T.Matrix4());
   this.object=new T.Object3D();
 }
 trail(joint,point,color,size=1){
   this.streams.push({joint,point,color,size,path:[]});
 }
 part(shape,center=v(),parent=-1){
   const index=this.pivots.length;
   if(index>=maximumJoints)throw Error('Too many mural joints');
   this.pivots.push({center,parent});
   this.shape.add(shape,v());
   for(let i=0;i<shape.count;i++)this.indices.push(index);
   return index;
 }
 // Fractional joint numbers blend adjacent poses along a soft spine.
 // A rigid fitting can be attached at any point by reusing its weight.
 spine(centers,parent,draw){
   const first=this.pivots.length;
   if(first+centers.length>maximumJoints)throw Error('Too many mural joints');
   const ids=[];
   for(const center of centers){
     ids.push(this.pivots.length);
     this.pivots.push({center,parent});
     parent=ids.at(-1);
   }
   const b=new Shape();
   let k=0;
   draw(b,weight=>{
     const index=first+clamp(weight,0,centers.length-1);
     while(k<b.count){this.indices.push(index);k++}
   });
   if(k!==b.count)throw Error('Incomplete mural skin');
   this.shape.add(b,v());
   return ids;
 }
 finish(){
   const g=this.shape.geometry();
   g.setAttribute('joint',new T.Float32BufferAttribute(this.indices,1));
   this.indices=this.shape=null;
   return g;
 }
 move(i,yaw=0,pitch=0,roll=0,x=0,y=0,z=0,scaleY=1){
   const {center,parent}=this.pivots[i],m=this.joints[i],o=this.object;
   const w=this.weight;
   o.rotation.set(pitch*w,yaw*w,roll*w,'YXZ');
   o.scale.set(1,1+(scaleY-1)*w,1);
   o.position.copy(center);
   o.position.x+=x*w;o.position.y+=y*w;o.position.z+=z*w;
   o.updateMatrix();
   m.makeTranslation(-center.x,-center.y,-center.z).premultiply(o.matrix);
   if(parent>=0)m.premultiply(this.joints[parent]);
 }
 update(state){
   // Spinning joints start from rest when the paint lifts. Accumulating
   // turns since the tunnel entrance would make them snap up to speed.
   this.elapsed=Math.max(0,state.t-motionStart);
   this.weight=smooth(motionStart,1.862,state.t);
   this.animate(state);
 }
}
