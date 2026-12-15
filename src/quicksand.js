import {T,v,axisY,dir,cross,rng,noise,fbm,TAU,max,min,floor,sqrt,sin,cos,abs,clamp,smooth,windowed} from './math.js';
import {Shape} from './shape.js';
import {level,localTime,swell,front,meridian} from './dune-line.js';

// The bed is continuous from the shallow banks to the eroded edge of
// the basin, even where the mirror fills in between the sand bars.
export function* basin(land){
 const {route,seed,fx}=land;
 const bank=(x,z,a)=>{
   const clear=abs(x-a.x)+max(0,a.s-474,-51-a.s)*.83;
   const near=smooth(8,61,clear),outer=smooth(78,294,clear);
   const layer=fbm(x*.0261+.533*sin(z*.039),z*.0183,seed+6);
   const gust=sin(.165*x+.158*z+layer*5.14);
   const shelf=sin(.164*x-.071*z+gust*.552);
   const hollow=windowed(92,115,160,190,a.s)+windowed(190,217,264,279,a.s)+windowed(305,331,353,384,a.s);
   let h=-.291+(layer-.459)*6.739+.446*gust+.669*shelf-.713*hollow;
   h+=near*(.248+2.17*gust+1.084*shelf+8.316*layer);
   const dist=fbm(x*.0071,z*.0068,seed+27);
   const peaks=1-abs(noise(x*.017,z*.017,seed+40)*2-1);
   h+=outer*(7+(dist-.362)*106+26*peaks**4+14*(layer-.56));
   return min(a.y-1.532+smooth(2.9,17.3,clear)*17+near*161,level+h);
 };
 land.floor=(x,z)=>bank(x,z,route.atZ(z));
 const tile=land.view.tile;
 let side=[0],f=tile?1.514:1.147;
 for(let x=f;x<605;x+=f+smooth(20,107,x)*3.991+smooth(94,333,x)*6.53)side.push(x);
 const grid=[...side.slice(1).reverse().map(x=>-x),...side];
 let strip=new Shape(),index=0;
 for(let s=-150;s<1040;){
   const z=-s,a=route.atZ(z);
   for(let k=0;k<grid.length;k++){
     const x=grid[k]+9.2,y=bank(x,z,a);
     const l=clamp(.453+(y+3)*.024+.992*(noise(x*.065,z*.061,seed+45)-.5));
     const m=noise(x*.024,z*.027,seed+79);
     const p=noise(x*.039,z*.048,seed+11);
     const n=strip.vert(v(x,y,z),axisY,(l*255<<16)|(m*255<<8)|(p*255|0));
     if(index&&k){
       const w=n-grid.length;
       if(max(y,strip.pos[(n-1)*3+1],strip.pos[w*3+1],strip.pos[w*3-2])>=level-.142){
         if((index+k)%2)strip.idx.push(w-1,w,n,n,n-1,w-1);
         else strip.idx.push(w-1,w,n-1,w,n,n-1);
       }
     }
   }
   const step=f+smooth(448,546,s)*3.961+smooth(539,800,s)*6.47;
   if(index>=48||s+step>=1040){
     const mesh=strip.mesh(fx.sand,land.ground);
     mesh.geometry.computeVertexNormals();
     strip=new Shape();index=0;
     if(s+step>=1040)break;
     yield;
   }else{
     ++index;s+=step;
     if(index%16===0)yield;
   }
 }
}

function needle(){
 const b=new Shape();
 let below;
 // A wide meniscus is drawn up into flutes. The high edges fracture
 // obliquely, so the six ridges don't all end at the same height.
 for(const [radius,y,lift,drift] of [[1.294,-.836,0,0],[1.23,.013,0,0],[.832,.087,.037,.004],[.591,.353,.061,.043],[.4,.581,.209,.119],[.009,1,0,.34]]){
   const ring=[];
   for(let j=0;j<6;j++){
     const a=-TAU*j/6;
     ring.push(v(drift+cos(a)*radius*(j%2?.816:1.05),y+lift*(.519+.481*cos(a-.76)),sin(a)*radius*.858));
   }
   if(below)for(let j=0;j<6;j++){
     const k=(j+1)%6;
     const a=below[j],c=ring[k],d=ring[j],e=below[k];
     const n=cross(dir(a,e),dir(a,d)).normalize(),start=b.count,blue=[100,231,29,174,67,144][j];
     for(let p of [a,e,c,d])b.vert(p,n,(p===e||p===c?0xff0000:0)+blue);
     b.idx.push(start,start+1,start+2,start,start+2,start+3);
   }
   below=ring;
 }
 return b;
}

export function* domains(land){
 const {view,route,seed,fx,ground}=land,rand=rng(seed+2662);
 const peaks=[],tile=view.tile;
 const add=(x,z,h,w,angle,incline,major)=>{
   const r=route.atZ(z),gap=x-r.x;
   const danger=abs(gap)-w*1.11-h*(abs(incline)+.033);
   if(danger<(gap<0?4.164:11.931))return;
   if(land.groves.some(tree=>(tree.p.x-x)**2+(tree.p.z-z)**2<(4.716*tree.size+w*1.1)**2))return;
   const foot=land.floor(x,z);
   const base=max(level-.085,foot)-min(.86,w*.142);
   const birth=meridian(x,z)+rand(-.143,.143);
   peaks.push({x,z,h,w,base,angle,incline,major,birth,wet:foot<level+.23,
     mat:new T.Matrix4(),sphere:new T.Sphere()});
 };
 const patch=(x,z,h,w,count,step=1.836)=>{
   let az=rand(0,TAU),k=rand(-.146,.146);
   add(x,z,h,w,az,k,true);
   for(let i=1;i<count;i++){
     const r=w*(step+.276*(i%2)+1.591*floor((i-1)/6)),a=az+i*1.052;
     const h2=rand(.276,.766)*(i>6?.685:1);
     add(x+r*cos(a),z+r*sin(a),h*h2,w*sqrt(h2)*rand(.667,.977),-a,rand(-.323,.017),false);
   }
 };
 for(let dir of [-1,1]){
   for(let i=-5;i<39;i++){
     const s=14.421*i+rand(-3,3),r=route.at(s);
     const size=rand(1.291,3.796);
     const x=r.x+dir*(dir<0?rand(8.772,18.995):rand(17.213,27.15));
     patch(x,r.z,size*rand(4.62,7.92),size,tile?5:8);
     for(let j=0;j<(tile?7:13);j++){
       const w=rand(.223,.984);
       add(r.x+dir*rand(4.26,16.1),r.z+rand(-8,8),w*rand(1.82,4.93),w,rand(0,TAU),rand(-.121,.122),false);
     }
     if(i%15===0)yield;
   }
   for(let j=0;j<5;j++){
     for(let i=0;i<27;i++){
       const x=9.7+dir*(rand(34,55)+j**1.352*25.79);
       const z=-i*(25+j**1.33*1.749)+rand(-5,7)+74;
       const w=rand(2.5,6.4)*(1+.275*j);
       if(rand()>.227)patch(x,z,w*rand(3.481,7.341),w,tile?4:rand.int(5,12));
     }
     yield;
   }
 }
 const spires=new T.InstancedMesh(needle().geometry(),fx.spire,peaks.length);
 spires.frustumCulled=false;
 spires.instanceMatrix.setUsage(T.DynamicDrawUsage);
 spires.userData.mobile=true;
 ground.add(spires);
 const active=[],pose=new T.Object3D();
 spires.select=(frustum,eye,far,pass)=>{
   let n=0;
   for(const q of active){
     if(q.sphere.center.distanceToSquared(eye)>(far+q.sphere.radius)**2||!frustum.intersectsSphere(q.sphere))continue;
     spires.setMatrixAt(n++,q.mat);
   }
   spires.count=n;spires.visible=n>0;
   if(n){
     spires.instanceMatrix.clearUpdateRanges();
     spires.instanceMatrix.addUpdateRange(0,n*16);
     spires.instanceMatrix.needsUpdate=true;
   }
 };
 land.peaks=peaks;
 land.updaters.push(({age:t,s})=>{
   active.length=0;
   for(const q of peaks){
     const {x,z,h,w,base,angle,incline,birth}=q;
     const gap=s+z;
     if(gap>117||gap< -519)continue;
     const u=localTime(t,birth);
     if(u<.762||u>5.981)continue;
     const k=swell(u);
     const precursor=front(u),tide=.541*precursor+.696*windowed(4.471,5.341,5.486,5.974,u);
     const H=h*(k*(1+.042*windowed(1.533,1.82,1.988,2.454,u))+.073*tide),W=w*(.88+.12*k+.472*tide);
     if(H<.017)continue;
     pose.position.set(x,base-.111*(1-k),z);
     pose.scale.set(W,H,W);
     pose.rotation.set(0,angle,incline*k,'YXZ');
     pose.updateMatrix();
     q.mat.copy(pose.matrix);
     q.sphere.center.set(x,base+H*.483,z);
     q.sphere.radius=.68*H+1.471*W;
     active.push(q);
   }
 });
}
