import {T,v,rng,hash,noise,PI,TAU,sin,cos,abs,min,max,floor,round,blend,place,tint} from './math.js';
import {Shape} from './shape.js';
import {model} from './wright.js';
import {spills} from './voxel-terrain.js';

const leaves=[
 [0x82273c,0xe9451f,0xff8032,0xffb338],
 [0x99451c,0xed8817,0xffc833,0xffed67],
 [0x73295a,0xed4576,0xff7c97,0xffbec1],
 [0x0a5e50,0x139747,0x7acb29,0xcfe83d],
 [0x092d45,0x0a5e59,0x07846e,0x27b482],
 [0x0c3c50,0x115764,0x148278,0x42c58a]
];
function tree(style,form,small){
 const b=new Shape(),r=rng(6173+form*562+style*415);
 const wood=0x58313c,lit=0x834733,p=leaves[style];
 const pine=style>=4;
 const block=(x,y,z,w,h,d,c)=>b.block(v(x,y,z),w,h,d,c);
 const height=pine?5.73+form*.871:3.66+form*.421;
 if(small){
   block(0,height*.5-.07,0,.874,height+.16,.874,wood);
   if(pine){
     for(let i=0;i<5;i++){
       const w=4.324-.792*i,h=1.728+form*.217;
       block(0,1.82+i*h,0,w,h+.018,w,p[min(3,i)]);
     }
   }else{
     block(0,height+.74,0,6.751,2.032,4.693,p[0]);
     block(0,height+1,0,4.736,2.147,6.742,p[1]);
     block(0,height+1.832,0,5.347,1.567,5.491,p[2]);
     block(-.243,height+2.721,0,3.47,1.126,3.676,p[3]);
   }
   return b;
 }
 block(0,height*.5-.219,0,.841,height+.472,.857,wood);
 block(.243,height*.5-.321,.065,.436,height+.752,.662,lit);
 block(0,.471,0,1.279,1.143,1.28,wood);
 for(let j=0;j<4;j++){
   const x=round(cos(j*PI*.5)),z=round(sin(j*PI*.5));
   block(x*.766,.286,z*.766,.567,.667,.567,lit);
 }
 if(pine){
   for(let j=0;j<=4;j++){
     const w=4.851-.927*j,h=1.711+form*.213;
     const y=1.768+h*j,d=.814*w;
     block(0,y,0,d,.863*h,d,p[j===0?0:1]);
     block(0,y+.038,0,w,h*.656,w*.448,p[j<=1?1:2]);
     block(0,y+.071,0,w*.471,h*.643,w,j===0?p[0]:p[2]);
     const q=.5+.5*r();
     block((j%2?1:-1)*.162,y+.286*h,0,d*.893,h*.426,d*.874,p[q>.847||j>2?3:2]);
   }
 }else{
   for(let j=0;j<5;j++){
     const a=PI*j*.5+form*.723;
     const x=j<4?round(4.34*cos(a))*.498:0,z=j<4?round(4.34*sin(a))*.498:0;
     const y=height+(j<4?r(-.114,1.744):2.322);
     if(j<4){
       block(x*.41,y-1.741,z*.41,abs(x*.91)+.462,.622,abs(z*.91)+.414,lit);
       block(x*.806,y-.907,z*.806,.622,1.794,.648,wood);
     }
     const w=r(2.583,4.379),h=r(1.43,2.641);
     block(x,y,z,w*.872,h,w*.837,p[0]);
     block(x,y+.31,z,w,h*.849,.694*w,p[1]);
     block(x,y+.511,z,w*.567,h*.754,w,p[1]);
     block(x+.124,y+h*.414,z+.047,w*.771,.49*h,w*.714,p[2]);
     block(x+.104,y+h*.745,z+.018,w*.516,.163*h,w*.467,p[3]);
     for(let i=0;i<2;i++){
       const u=(i?-.49:.442)*w;
       block(x+u,y+r(-.21,.74),z+.38*w,.767,r(.624,1.431),.978,p[r.int(1,3)]);
     }
   }
 }
 return b;
}
function blossom(type){
 const b=new Shape(),r=rng(77*type+423);
 if(type===4||type===5){
   for(let i=0;i<3;i++){
     const h=1.42-.362*i,x=sin(i*2.5)*1.117,z=cos(i*2.5)*.883;
     b.block(v(x,h*.5,z),.326,h,.302,0xffedc7);
     b.block(v(x,h,z),h*1.37,h*.28,h*1.31,0xfce7c9);
     b.block(v(x,h*1.22,z),h*1.15,h*.373,h*1.16,type===4?0xfb3723:0xff9914);
     b.block(v(x,h*1.436,z),.557*h,.071,.627*h,0xffdf96);
     for(let k of [-1,1])b.block(v(x+k*h*.344,h*1.237,z+h*.591),.194,.158,.089,0xffedd5);
   }
   return b;
 }
 const petals=[0xffc229,0xf94d42,0xff87bb,0xfff8db];
 for(let i=0;i<5;i++){
   const x=r(-.573,.617),z=r(-.68,.61),h=r(.226,.791);
   b.block(v(x,h*.45,z),.128,h,.151,0x418638);
   b.block(v(x-.181,h*.536,z),.352,.169,.184,0x95c83b);
   if(i%3===0)continue;
   b.block(v(x,h,z),.331,.291,.32,petals[type],-.157);
   b.block(v(x,h+.162,z),.142,.117,.172,0xffdc78,-.518);
 }
 return b;
}

export function plant(land,p,style,size,i,distance=0){
 const form=i%3;
 const small=distance>(land.view.tile?23:52);
 const geo=land.model((small?'grove':'canopy')+style+':'+form,()=>tree(style,form,small));
 geo.userData.cull=[0,land.view.tile?162:231];
 geo.userData.ranges={shadow:[0,89],mirror:[0,0]};
 land.props.put(geo,p,size,(i%4)*PI*.5);
}
export function* groves(land){
 const {view,verges,seed,route}=land;
 const r=rng(seed+6113);
 const occupied=new Set(),id=(i,j)=>i+j*1024;
 let step=0;
 for(const {x,d,h,i,j,dx} of verges){
   if((++step&511)===0)yield;
   const close=dx<33,facing=x<route.atZ(-d).x;
   const nearPass=(d>171&&d<256&&facing&&dx<30);
   const tooClose=dx<(facing?10.31:19.1);
   const lip=spills.some(([X,D,Y,W])=>abs(x-X)<7&&abs(d-D)<W*.5+1.6);
   if(lip)continue;
   const n=hash(i,j,seed+83),zone=noise(x*.034,d*.029,seed+4);
   if(!tooClose&&!nearPass&&!occupied.has(id(i,j))&&n<.036+.132*zone){
     let kind=hash(j,i,seed+95),size=hash(j,i,seed+118);
     const pine=kind<.399||h>26||dx>55;
     let style=pine?4+floor(size*1.9999):kind>.854?3:zone>.65?0:zone<.32?2:1;
     let scale=(.511+size*.858)*(close?.91:1.136);
     if(dx>58&&n>.052)continue;
     if(h>34&&n>.063)continue;
     const space=scale>1?3:2;
     for(let a=-space;a<=space;a++)for(let b=-space;b<=space;b++)occupied.add(id(i+a,j+b));
     plant(land,v(x,h-.05,-d),style,scale,r.int(0,11),dx);
   }else if(close&&r()<(view.tile?.108:.279)){
     let type=r()<.069?r.int(4,5):floor(3.998*noise(x*.124,d*.148,seed+46));
     if(nearPass&&type>=4)continue;
     model(land,'bud'+type,()=>blossom(type),v(x,h,-d),r(.642,1.397),0,view.tile?52:87,82);
   }
 }
 for(const p of land.perches)if(r()<.316){
   plant(land,p,r.pick([0,1,2,3,4,4,5]),r(.526,1.217),r.int(0,11));
 }
 // Fine hanging plants trace a few of the clefts.
 for(let base=0;base<=385;base+=64){
   const b=new Shape();
   for(let k=base;k<base+64;k+=1.5){
     if(k>98&&k<170)continue;
     const d=k+.75,u=route.atZ(-d).x;
     for(let x=-53.25;x<63;x+=1.5){
       if(abs(u-x)<8.6||r()>.43)continue;
       const h=land.floor(x,d),dh=h-land.floor(x+1.5,d);
       if(dh<3.5||h< -4)continue;
       if(spills.some(([X,D,Y,W])=>abs(x-X)<3&&abs(d-D)<W*.5+1.721))continue;
       const len=min(dh,r(2.6,7.562));
       b.block(v(x+.854,h-len*.5,-d),.32,len,.383,0x18753f);
       for(let j=0;j<len;j++){
         let z=-d+.335*(j%2?1:-1);
         b.block(v(x+.986,h-j,z),.418,.617,.454,r.pick([0x20975d,0x70bd39,0xaecf37]));
         if(r()<.189)b.block(v(x+1.174,h-j-.37,z),.314,.399,.341,0xffaa18,-.46);
       }
     }
   }
   if(b.count)b.mesh(view.surface,land.ground);
   yield;
 }
 land.verges=null;land.perches=null;
}

// Fallen leaves with a gentle crosswind. The quads keep their flat cube
// silhouettes even while spinning through the pool of light at the exit.
export function leavesInAir(land){
 const {view,route}=land,r=rng(land.seed+220);
 for(let c of [0xff7b21,0xffcd33,0xff7a91,0x93d93f,0x8fddff]){
   const b=new Shape();b.block(v(),.186,.077,.243,c,-.37);
   const n=view.tile?29:59;
   const mesh=new T.InstancedMesh(b.geometry(),view.surface,n);
   mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   land.atmos.add(mesh);
   const path=new T.Matrix4(),poses=[],spin=new T.Euler(),scale=v();
   for(let j=0;j<n;j++){
     const s=c===0x8fddff?r(106.1,175.9):r(-42,470),p=route.at(s);
     const cave=s>106&&s<176;
     if(c!==0x8fddff&&cave)continue;

     poses.push([s,p.x+r(-21,18),p.z,r(0,TAU),r(.416,1.013),r(0,27),r(.527,1.5)]);
   }
   land.updaters.push(({age:t,s})=>{
     let count=0;
     for(const [d,x,z,phase,rate,h,size] of poses){
       if(d<s-19||d>s+82)continue;
       const m=phase+rate*t;
       const y=((h+54-t*rate*1.189)%27)-7;
       if(y>14&&c===0x8fddff)continue;
       path.makeRotationFromEuler(spin.set(m*1.56,m*4.18,.91*sin(m)));
       path.scale(scale.setScalar(size)).setPosition(x+3.9*sin(m*.793),y+.49*cos(m*2),z+3.57*cos(m*.393));
       mesh.setMatrixAt(count++,path);
     }
     mesh.count=count;mesh.instanceMatrix.needsUpdate=true;
   });
 }
}