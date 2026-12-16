import {T,v,axisY,cos,sin,max} from './math.js';
import {arm,paw,pad,body,scout,smallPaw,eye,grin} from './rift-creatures.js';

// Allocate the instance buffers once. Only the figures close to the
// track cast moving shadows. The middle ranks retain articulated hands
// and feet, while the farthest figures move as single rigid bodies.
export function cast(land){
 const {camera,surface}=land.view,all=[];
 const matrix=new T.Matrix4(),limb=new T.Matrix4(),root=new T.Matrix4();
 const euler=new T.Euler(0,0,0,'YXZ'),scale=v(),hand=v(),shoulder=v();
 function batch(b,capacity,shadows=false){
   const mesh=new T.InstancedMesh(b.geometry(),surface,capacity);
   mesh.userData.mobile=true;mesh.frustumCulled=false;
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   (shadows?land.ground:land.atmos).add(mesh);
   all.push(mesh);
   return mesh;
 }
 function actor(mesh,m){
   mesh.setMatrixAt(mesh.count++,m);
 }
 function transform(m,x,y,z,yaw,pitch,roll,w,h=w,d=w){
   return m.makeRotationFromEuler(euler.set(pitch,yaw,roll))
     .scale(scale.set(w,h,d)).setPosition(x,y,z);
 }
 function joint(mesh,x,y,z,pitch,yaw,roll,size=1,h=size){
   transform(limb,x,y,z,yaw,pitch,roll,size,h);
   actor(mesh,matrix.multiplyMatrices(root,limb));
 }
 function rig(team,giant){
   const n=giant?1:256;
   return {
     body:batch(body(team,giant),n,true),
     fist:batch(paw(team,giant),2*n,true),
     foot:batch(pad(team,giant),2*n,true),
     limb:batch(arm(team,giant),2*n,true),
     eye:giant&&batch(eye(team,true),3),
     grin:giant&&batch(grin(true),1)
   };
 }
 function runners(team){
   const n=1536;
   return {
     body:batch(scout(team,false),n),
     fist:batch(smallPaw(team,false),2*n),
     foot:batch(smallPaw(team,true),2*n),
     limb:batch(arm(team,false),2*n)
   };
 }
 const casts=[0,1].map(team=>({
   giant:rig(team,true),near:rig(team,false),
   mid:runners(team),far:batch(scout(team,true),8192)
 }));
 // Each arm reaches from its shoulder to its moving mitten. Feet pump
 // on the run, then splay out when the creature goes cartwheeling.
 function fighter(team,d2,x,y,z,size,yaw,pitch,roll,squash,stride,flail,punch,side,face){
   const set=casts[team],radius2=size*size;
   const h=size*squash,w=size/Math.sqrt(squash);
   transform(root,x,y,z,yaw,pitch,roll,w,h,w);
   let rig=face?set.giant:set.near;
   if(!face&&(d2>radius2*1369||d2>69*69||rig.body.count===rig.body.instanceMatrix.count)){
     rig=set.mid;
     if(d2>radius2*8556||d2>132*132||rig.body.count===rig.body.instanceMatrix.count){
       actor(set.far,root);
       return;
     }
   }
   actor(rig.body,root);
   const walk=sin(stride),turn=cos(stride);
   for(let k=-1;k<=1;k+=2){
     const strike=k===side?punch:0,swing=k*walk;
     const reach=flail*(.53+.47*sin(stride+k))+(k!==side&&face?face.salute:0);
     const u=.97+.34*flail+.137*turn*k*(1-strike)-.293*strike;
     const high=-.103-.136*swing*(1-strike)+.214*strike+reach*.98;
     const fore=.45-.193*swing*(1-flail)*(1-strike)+.438*strike-.25*flail;
     hand.set(k*u,high,fore);shoulder.set(k*.695,.014,.01);
     limb.lookAt(hand,shoulder,axisY).scale(scale.set(1,1,hand.distanceTo(shoulder))).setPosition(shoulder);
     actor(rig.limb,matrix.multiplyMatrices(root,limb));
     joint(rig.fist,k*u,high,fore,-.28-reach*.67+.23*strike,k*(.49-.61*strike),-k*.27,1+.14*strike);
     joint(rig.foot,k*(.414+.258*flail),-.863+.18*max(0,k*turn)+flail*(.074+.124*swing),
       .045+.337*swing+.22*flail,.62*swing-.471*flail,k*(.172+.52*flail),k*.14);
   }
   if(face){
     face.target.position.set(x,y,z);
     face.target.updateMatrixWorld();
     const r=team?.413:.493;
     joint(rig.eye,0,team?.242:.195,.685,face.pitch,face.look,.02,r,r*face.open);
     if(team)for(const k of [-1,1]){
       joint(rig.eye,.714*k,1.014,.316,face.pitch+k*.044,face.look+.128*k,0,.263,.263*face.open);
     }
     joint(rig.grin,0,-.402,.798,0,0,.059*sin(stride*.5),1-.28*face.gasp,.89+.43*face.gasp);
   }
 }
 const frustum=new T.Frustum(),sphere=new T.Sphere();
 function inFrame(x,y,z,r){
   sphere.center.set(x,y,z);sphere.radius=r;
   return frustum.intersectsSphere(sphere);
 }
 function begin(){
   frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   for(const b of all)b.count=0;
 }
 function end(){
   for(const b of all){
     b.visible=b.count>0;
     if(!b.visible)continue;
     const data=b.instanceMatrix;
     data.clearUpdateRanges();data.addUpdateRange(0,16*b.count);
     data.needsUpdate=true;
   }
 }
 return {begin,end,inFrame,fighter,batch,stamp:(mesh,...args)=>actor(mesh,transform(matrix,...args))};
}
