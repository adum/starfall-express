import {v,TAU,sin,cos,place,abs,tint,floor,mod} from './math.js';
import {Shape} from './shape.js';
import {part,mount} from './wright.js';
import {sites} from './voxel-terrain.js';

const post=0x542834,dark=0x301e31,teal=0x167780,beam=0xb45625,frame=0xe28a36,
 chalk=0xffdf9f,lamp=0xffb323,flame=0xffed7b,grass=0x56a937;
const signs=[-1,1];

function house(roof,i){
 const b=new Shape();
 function block(x,y,z,w,h,d,c,fn=.076){b.block(v(x,y,z),w,h,d,c,fn)}
 block(0,.058,0,7.52,.64,6.824,post);
 block(0,2.518,0,6.569,4.433,5.952,chalk);
 for(let k of signs){
   block(3.268*k,2.691,0,.296,4.974,6.223,post);
   for(let dir of signs)block(k*3.229,2.57,dir*2.918,.469,4.955,.457,beam);
   block(k*1.86,2.77,3.037,1.641,1.843,.327,dark);
   block(k*1.86,2.81,3.187,1.236,1.473,.166,lamp,-.716);
   block(k*1.86,2.827,3.318,.116,1.599,.149,post);
   block(k*1.86,2.833,3.32,1.43,.129,.158,post);
   block(k*1.86,1.771,3.332,1.931,.337,.519,beam);
   for(let j of signs){
     block(k*3.43,2.886,j*1.22,.299,2.264,1.804,post);
     block(k*3.608,2.873,j*1.22,.122,1.819,1.477,lamp,-.618);
     block(k*3.72,2.874,j*1.22,.143,.173,1.659,post);
     block(k*3.719,2.874,j*1.22,.125,1.899,.143,post);
     block(k*1.842+j*.456,1.938,3.503,.625,.392,.528,grass);
     block(k*1.842+j*.374,2.231,3.648,.346,.328,.251,flame,-.652);
   }
 }
 block(0,1.804,3.157,1.499,3.091,.426,post);
 block(0,1.769,3.392,1.097,2.826,.108,teal);
 block(.364,1.458,3.514,.185,.18,.159,lamp,-.42);
 block(0,4.634,0,7.679,.519,6.834,dark);
 for(let j=0;j<5;j++){
   const width=8.613-j*1.609,y=5.047+j*.716;
   block(0,y,0,width,.811,7.346,tint(roof,.43));
   block(0,y+.26,0,width+.148,.48,7.629,tint(roof,1+.053*j));
   if(j>0&&j<4)block(0,y+.081,3.877,width-1.829,.773,.194,chalk);
 }
 block(0,6.167,4.049,1.728,1.663,.202,post);
 block(0,6.183,4.177,1.269,1.193,.16,flame,-.668);
 block(0,6.16,4.272,.147,1.25,.163,beam);
 block(0,8.497,0,1.518,.366,8.17,frame);
 const s=i%2?1:-1;
 block(2.331*s,7.335,-1.469,.778,2.954,.817,post);
 block(2.331*s,8.776,-1.469,1.052,.649,1.014,beam);
 return b;
}

function wheel(){
 const b=new Shape();
 // Interlocking timbers follow a square lattice even on the paddles.
 const put=(x,y,z,w,h,d,c)=>b.block(v(x,y,z),w,h,d,c,.186);
 for(let k of signs){
   const z=k*1.66;
   for(let i=-7;i<=7;i++){
     const y=Math.round(Math.sqrt(53-i*i));
     for(let j of signs){
       put(i,j*y,z,1.052,1.113,.606,post);
       put(i,j*y,z+.281,1.032,1.036,.351,frame);
       if(i%2===0)put(i,j*y,z+.527,.375,.369,.212,0xffc458);
       if(abs(i)<=4){
         put(j*y,i,z,1.027,1.028,.613,post);
         put(j*y,i,z+.274,1.022,1.02,.383,frame);
       }
     }
   }
   put(0,0,z,1.008,14.83,.573,beam);
   put(0,0,z,14.83,1.012,.568,beam);
   for(let i=-5;i<=5;i++)for(let j of signs){
     put(i,j*i,z,1.243,1.246,.585,beam);
     put(i,j*i,z+.343,.527,.532,.181,frame);
   }
 }
 for(let j=0;j<16;j++){
   const t=j*TAU/16;
   const x=Math.round(7.577*sin(t)),y=Math.round(7.577*cos(t));
   put(x,y,0,1.192,1.17,4.427,beam);
   put(x,y,0,.832,1.618,3.424,teal);
 }
 put(0,0,0,3.139,3.083,4.725,dark);
 put(0,0,2.35,2.482,2.452,.785,frame);
 put(0,0,2.751,1.616,1.671,.589,teal);
 put(0,0,3.11,.816,.836,.368,lamp);
 return b;
}
export function village(land){
 const {view}=land,mat=view.surface,cabins=[];
 const hamlet=mount(land.ground);hamlet.userData.mobile=false;
 for(let i=0;i<sites.length;i++){
   const [x,d,y,size,roof,yaw]=sites[i];
   const m=part(hamlet,house(roof,i),mat,v(x,y,-d),size,yaw);
   m.updateMatrix();
   cabins.push(v(2.331*(i%2?1:-1),8.986,-1.469).applyMatrix4(m.matrix));
 }
 const tower=new Shape();
 tower.block(v(6.75,-3.647,1),3.12,18.79,2.491,post);
 tower.block(v(6.75,-1.14,1),4.19,1.113,3.012,beam);
 tower.block(v(6.75,-4.19,1),4.26,1.493,3.231,teal);
 tower.block(v(6.75,-.315,1),.997,13.417,3.484,frame);
 tower.block(v(6.75,2.316,3.08),1.17,1.168,13.967,beam);
 part(hamlet,tower,mat,v(0,1.189,-353.441));
 const mill=part(mount(land.ground),wheel(),mat,v(6.75,3.527,-347.397));
 const rail=new Shape();
 for(let i=0;i<29;i++){
   const y=1.5+floor(i*.243)*1.5;
   const p=v(-.424-.413*i,y,-313.196-.842*i);
   rail.block(p,1.926,.41,1.628,beam);
   if(i%3===1)rail.block(place(p,0,-5.721,0),.712,11.317,.788,post);
   if(i%3===1){
     rail.block(place(p,1,.737,0),.278,1.923,.291,post);
     rail.block(place(p,1,1.839,0),.429,.489,.476,lamp,-.849);
   }
 }
 rail.mesh(mat,hamlet);
 land.updaters.push(({age})=>{mill.rotation.z=.476*age});
 land.motes.push(({age:t},lights,steam)=>{
   if(t<13.2||t>21.823)return;
   for(let i=0;i<cabins.length;i++){
     const p=cabins[i];
     if(p.z>view.camera.position.z+8)continue;
     for(let j=0;j<5;j++){
       const a=mod(t*.433+i*.749-j*.2,1),w=.512+2.71*a;
       steam.add(place(p,-2.731*a*a+a*sin(i*2.6+t),5.494*a,.52*a*cos(t)),w,w*1.15,0xfff1db,.54*(1-a),j*.14,.262*i);
     }
   }
 });
}