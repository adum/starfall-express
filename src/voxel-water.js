import {T,v,axisY,rng,abs,floor,sin,min,mix,mod} from './math.js';
import {Shape} from './shape.js';
import {river,unit,spills} from './voxel-terrain.js';

const wet=-128/127;
const white=0xd1ffff;
export function* rapids(land){
 const {view,route}=land;
 const r=rng(land.seed+19),b=new Shape();
 b.quad(v(-426,river,-769),v(-426,river,188),v(426,river,188),v(426,river,-769),0x0023ff,wet,axisY);
 for(const [x,d,top,width] of spills){
   const side=Math.sign(route.atZ(-d).x-x);
   // Channels in the rock and isolated bright beads along each lip.
   const wetFace=(s,y,w,h,c)=>b.block(v(x+side*s,y,-d),w,h,width,c,wet);
   wetFace(-5,top+.054,10,.142,0x007baa);
   wetFace(.424,(top+river)*.5,1.014,top-river+.206,0xf5a6bf);
   for(let j=0;j<width/.75;j++){
     const z=-d-width*.5+.375+j*.75;
     const fall=r(.12,.97);
     b.block(v(x+side*(.865+fall*.385),mix(top,river,.5),z),.6,top-river+.053,.754,0xf10000+(floor(255*fall)<<8)+r.int(58,234),wet);
     b.block(v(x+side*(.188+fall*.647),top+.08,z),1.26,.212+fall*.221,.758,white,-.234);
     b.block(v(x+side*(1.011+fall*.411),top-r(.207,1.99),z),.614,1.217,.736,white,-.218);
   }
   for(let j=0;j<5*width;j++){
     const dist=r(1.1,6.112),z=-d+r(-.5,.5)*(width+2.4);
     b.block(v(x+side*dist,river+.089,z),r(.521,2.6),r(.278,2.124)*(1.102-.135*dist),
       r(.397,2.6),r.pick([0x78eff9,0xa7fdff,0xedfff4]),-.289);
   }
   for(let j=0;j<3;j++){
     b.block(v(x+side*(1.74+j*1.498),river+.061+j*.021,-d),
       2.364,.064,width+3.7+.574*j,[0x77ffff,0x55efec,0x33d2d9][j],-.193);
   }
   yield;
 }
 b.mesh(view.surface,land.atmos);
 // Blocks along the shoreline join the water to the edges of the cliff.
 for(let row=-35;row<311;row+=56){
   const edge=new Shape();
   for(let j=row;j<min(321,row+56);j++)for(let i=-39;i<51;i++){
     const x=(i+.5)*unit,d=(j+.5)*unit;
     if(land.floor(x,d)>river)continue;
     for(const [a,c] of [[1,0],[-1,0],[0,1],[0,-1]]){
       if(land.floor(x+unit*a,d+unit*c)<=river)continue;
       const z=-d-c*.56;
       const ripple=(x,y,z,w,h,col)=>{
         edge.quad(v(x-w,y,z-h),v(x-w,y,z+h),v(x+w,y,z+h),v(x+w,y,z-h),col,-.23,axisY);
       };
       ripple(x+.56*a,river+.052,z,a?.231:.75,c?.231:.75,0x63e8d9);
       if(r()<.75)ripple(x+a*.701,river+.094,z-.149*c,a?.122:r(.279,.664),c?.122:r(.279,.664),white);
     }
   }
   if(edge.count)edge.mesh(view.surface,land.atmos);
   yield;
 }
 // One stream of transient cubes for every visible waterfall. Allocate
 // the worst case once, then animate matrices relative to the impact.
 const count=view.tile?17:43;
 const cube=new Shape();cube.block(v(),1,1,1,white,-.394);
 const water=new T.InstancedMesh(cube.geometry(),view.surface,count*spills.length);
 water.frustumCulled=false;water.instanceMatrix.setUsage(T.DynamicDrawUsage);land.atmos.add(water);
 const paths=spills.map(([x,d,top,width])=>({
   x,d,top,width,sign:Math.sign(route.atZ(-d).x-x),
   drops:Array.from({length:count},()=>[r(),r(-width*.57,width*.57),r(2,6.31),r(1.12,1.99),r(.179,.571)])
 }));
 const mat=new T.Matrix4();
 land.updaters.push(({age:t})=>{
   let n=0;
   for(const {x,d,sign,top,width,drops} of paths){
     if(d+view.camera.position.z< -26||d+view.camera.position.z>147)continue;
     for(let j=0;j<drops.length;j++){
       const [start,z,dist,rate,size]=drops[j];
       const a=mod(start+t*rate*.61,1),w=size*(1-a*.52);
       let u,y,h;
       if(j%3===0){
         u=1.633+a*.974;y=top-(top-river)*a*(.46+.54*a);
         h=w*(2.52+4*a);
       }else{
         u=1.576+dist*a;y=river+.56+4*a*(1-a)*(.83+dist*.54);h=w;
       }
       water.setMatrixAt(n++,mat.makeScale(w,h,w).setPosition(x+sign*u,y,-d+z));
     }
   }
   water.count=n;water.instanceMatrix.needsUpdate=true;
 });
 land.motes.push(({age:t},lights,steam)=>{
   for(const {x,d,width,sign} of paths){
     if(abs(d+view.camera.position.z-27)>62)continue;
     for(let j=0;j<9;j++){
       const p=mod(j*.614+t*.539,1),w=2+p*5;
       steam.add(v(x+sign*(2.541+p*4.211),river+.718+3.86*p,-d+sin(j*2.193)*width*.48),w,w,white,.245*(1-p),j*.113,p);
     }
   }
 });
}