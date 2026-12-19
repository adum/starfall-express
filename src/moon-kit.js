import {T,v,axisY,axisZ,cos,sin,min,mix,PI,TAU,place,turn} from './math.js';

// The same enamel, seals and safety markings run from the first scout
// buggy up to the largest pressurised buildings.
export const chalk=0xfff4e1,white=0xe3eaf0,frost=0x9eaec5,slate=0x596683,
 steel=0x374661,graphite=0x212c45,ink=0x0e172b,glass=0x123566,teal=0x02b1b8,
 orange=0xff651b,vermillion=0xda3327,yellow=0xffab0c,amber=0xffcd59,
 cyan=0x5afffe,ice=0xbcf9ff,lime=0xc5ff62;
export const sides=[-1,1];
export const radial=(r,y,a)=>v(sin(a)*r,y,cos(a)*r);

// A stripe on a cylinder, optionally tapered. Enough subdivisions to
// carry a smooth highlight along the lacquer without hidden end caps.
export function belt(b,r,y,h,color,finish=.31,r2=r,n=32,a0=0,a1=TAU){
 const a=[],d=[],normals=[];
 for(let i=0;i<=n;i++){
   const angle=mix(a0,a1,i/n);
   a.push(radial(r,y,angle));d.push(radial(r2,y+h,angle));
   normals.push(radial(h,r-r2,angle).normalize());
 }
 b.band(a,d,color,finish,false,normals,normals);
}
export function ring(b,y,r,w,color,finish=.21,n=48,a0=0,a1=TAU){
 let inner,outer;
 for(let i=0;i<=n;i++){
   const angle=mix(a0,a1,i/n),a=radial(r-w*.5,y,angle),c=radial(r+w*.5,y,angle);
   if(i)b.quad(inner,outer,c,a,color,finish,axisY);
   inner=a;outer=c;
 }
}

// Clip the four vertical corners of a rectangular chassis, then bevel
// the top and bottom edges. Useful for a pressure seal or a cargo box.
export function casing(b,p,w,h,d,r,c,finish=.4){
 const bevel=min(r*.38,h*.28);
 const path=(a,y)=>{
   const x=w*.5-a,z=d*.5-a,s=r-a;
   return [[x-s,z],[x,z-s],[x,-z+s],[x-s,-z],[-x+s,-z],[-x,-z+s],[-x,z-s],[-x+s,z]].map(([i,j])=>place(p,i,y,j));
 };
 const top=path(bevel,h*.5),foot=path(bevel,-h*.5);
 const low=path(0,-h*.5+bevel),high=path(0,h*.5-bevel);
 b.cap(foot,c,finish,true);b.band(foot,low,c,finish);
 b.band(low,high,c,finish);b.band(high,top,c,finish);b.cap(top,c,finish);
}

export function port(b,p,normal,r,face=glass,trim=white,n=16){
 const at=k=>p.clone().addScaledVector(normal,k*r);
 b.rod(at(-.11),at(.075),r,graphite,n,.61);
 b.rod(at(.061),at(.16),r*.94,trim,n,.66,r*.91);
 b.rod(at(.147),at(.184),r*.782,face,n,face===glass?.94:-.62);
}

// A crescent and a four-point star on the colony's vehicles and doors.
export function badge(b,p,r,yaw=0,col=chalk){
 const local=(x,y,z=0)=>turn(v(x*r,y*r,z*r),yaw).add(p);
 let a,d;
 for(let i=0;i<=18;i++){
   const t=(.349+i/18*1.302)*PI;
   const outer=local(cos(t),sin(t)),inner=local(.467+.639*cos(PI*(.5+i/18)),sin(t));
   if(i)b.quad(a,outer,inner,d,col,-.32);
   a=outer;d=inner;
 }
 for(let k=0;k<4;k++){
   const at=(q,m)=>local(.462+q*cos(m*PI*.5),.069+q*sin(m*PI*.5),.014);
   b.quad(at(0,0),at(.157,k-.5),at(.487,k),at(.157,k+.5),col,-.5);
 }
}

const glyphs={
 '0':[[1,0,5,0,6,1,6,8,5,9,1,9,0,8,0,1,1,0]],
 '1':[[0,7,3,9,3,0],[.4,0,5.7,0]],
 '2':[[0,7,1,9,5,9,6,8,6,6,0,1,0,0,6,0]],
 '3':[[0,9,5,9,6,8,6,6,5,4.5,2,4.5],[5,4.5,6,3,6,1,5,0,0,0]],
 S:[[6,9,1,9,0,8,0,5.6,1,4.5,5,4.5,6,3.6,6,1,5,0,0,0]],
 E:[[6,9,0,9,0,0,6,0],[0,4.5,5,4.5]],L:[[0,9,0,0,6,0]],
 N:[[0,0,0,9,6,0,6,9]],A:[[0,0,2.5,9,3.5,9,6,0],[1,3,5,3]],
 B:[[0,0,0,9,5,9,6,8,6,5.5,5,4.5,0,4.5],[5,4.5,6,3.5,6,1,5,0,0,0]]
};
export function stencil(b,word,at,h,color=white,finish=-.44){
 const s=h/9;
 for(let k=0;k<word.length;k++){
   for(const line of glyphs[word[k]]){
     const p=i=>at(((k-(word.length-1)*.5)*9.6+line[i]-3)*s,(line[i+1]-4.5)*s);
     for(let i=2;i<line.length;i+=2){
       const a=p(i-2),d=p(i);
       const delta=d.clone().sub(a).setLength(.45*s);
       b.bar(a.sub(delta),d.add(delta),s*1.36,s*1.36,color,finish,axisZ);
     }
   }
 }
}

// A single shared matrix for articulating families of identical parts.
// Only the active poses are sent to the GPU, and moving assemblies are
// kept out of the static shadow map. Every animation is a function of age.
export function workshop(land){
 const meshes=[],updates=[],particles=[];
 const rotation=new T.Euler(0,0,0,'YXZ'),matrix=new T.Matrix4(),size=v();
 const pose=(p,yaw=0,pitch=0,roll=0,scale=1)=>matrix
   .makeRotationFromEuler(rotation.set(pitch,yaw,roll))
   .scale(typeof scale==='number'?size.setScalar(scale):scale).setPosition(p);
 function batch(b,count,shadow=true){
   const geometry=b.geometry(),mesh=new T.InstancedMesh(geometry,land.view.surface,count);
   mesh.userData.mobile=true;
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   (shadow?land.ground:land.atmos).add(mesh);
   // A team can be widely scattered. Preserve the full set of poses
   // while the shadow map and the eye choose different visible parts.
   let used=0;
   const separate=shadow&&count>4;
   const poses=separate?Array.from({length:count},()=>new T.Matrix4()):null;
   const bounds=separate?poses.map(()=>new T.Sphere()):null;
   function submit(n){
     mesh.visible=n>0;
     mesh.count=n;
     if(!n)return;
     const attr=mesh.instanceMatrix;
     attr.clearUpdateRanges();
     attr.addUpdateRange(0,n*16);
     attr.needsUpdate=true;
   }
   if(separate){
     mesh.frustumCulled=false;
     mesh.select=frustum=>{
       let n=0;
       for(let i=0;i<used;i++)if(frustum.intersectsSphere(bounds[i]))mesh.setMatrixAt(n++,poses[i]);
       submit(n);
     };
   }
   meshes.push({
     clear(){used=0},
     finish(){
       if(separate){
         mesh.count=used;
         mesh.visible=used>0;
       }else{
         submit(used);
         if(used&&shadow)mesh.computeBoundingSphere();
       }
     }
   });
   if(!shadow)mesh.frustumCulled=false;
   return m=>{
     if(separate){
       poses[used].copy(m);
       bounds[used].copy(geometry.boundingSphere).applyMatrix4(m);
     }else mesh.setMatrixAt(used,m);
     used++;
   };
 }
 land.updaters.push(state=>{
   for(const m of meshes)m.clear();
   for(const f of updates)f(state);
   for(const m of meshes)m.finish();
 });
 land.particles=(state,lights,dust)=>{
   if(state.high>.995)return;
   for(const f of particles)f(state,lights,dust);
 };
 return {land,pose,batch,updates,particles};
}
