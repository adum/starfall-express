import {T,v,mod,clamp,sin,cos,max,abs,windowed} from './math.js';
import {Shape} from './shape.js';
import {note} from './notation.js';
import {pianoShift} from './piano-line.js';
import {score,naturals,hasSharp,encore,flourish} from './piano-score.js';

const palette=[0,0x3ad9ff,0xff9625,0xff427d];
const length=2.4;
function keyShape(sharp,lit){
 const b=new Shape(),face=lit||(sharp?0x131023:0xe2d4c3),finish=lit?-.82:sharp?.69:.23;
 const right=sharp?3.29:10.45,h=sharp?.71:1.12,half=sharp?.728:1.126;
 const ring=(y,r)=>[v(-9.22,y,-r),v(-9.22,y,r),v(right,y,r),v(right,y,-r)];
 const trim=(sharp?.093:.043);
 const low=ring(-h,half),edge=ring(-trim,half),top=ring(0,half-trim);
 for(const p of top)if(p.x>0)p.x-=trim;
 b.band(low,edge,lit|| (sharp?0x080718:0xb7a6ae),finish);
 b.band(edge,top,lit|| (sharp?0x493954:0xfffbef),finish);
 b.cap(top,face,finish);
 return b.geometry();
}

// Keep every finish in the scene tree even when no key is down, so
// leaving the world releases all the geometry and instance buffers.
export function keyBanks(parent,material,make,colors,capacity){
 const pools=[false,true].map(sharp=>colors.map(color=>{
   const batch=new T.InstancedMesh(make(sharp,color),material,capacity);
   batch.userData.mobile=true;batch.frustumCulled=false;
   batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
   parent.add(batch);return batch;
 }));
 const batches=pools.flat();
 return {
   begin(){for(const batch of batches)batch.count=0},
   add(sharp,finish,matrix){
     const batch=pools[sharp][finish];
     batch.setMatrixAt(batch.count++,matrix);
   },
   end(){
     for(const batch of batches){
       batch.visible=batch.count>0;
       batch.instanceMatrix.needsUpdate=true;
     }
   }
 };
}

export function ivories(land){
 const {route,view}=land,keys=[],live=[],flashes=[];
 const banks=keyBanks(land.ground,view.surface,keyShape,palette,128);
 for(let n=-40;n<180;n++){
   const k=mod(n,7);
   for(let j=0;j<=(hasSharp(k)?1:0);j++){
     const s=(n+.5+.5*j)*length;
     const f=route.frame(s),a=route.frame(s-1.14),b=route.frame(s+1.14);
     const y=j?-.703:-1.44;
     keys.push({pitch:60+naturals[k]+j,s,f,y,j,lit:0,weight:0,
       center:f.xyz(0,y),width:Math.min(1,a.xyz(-9).distanceTo(b.xyz(-9))/2.26,a.xyz(10).distanceTo(b.xyz(10))/2.26)});
   }
 }
 function nearest(pitch,s){
   let dist=Infinity,found;
   for(const key of keys){
     if(key.pitch%12!==pitch%12)continue;
     const delta=abs(key.s-s);
     if(delta<dist){dist=delta;found=key}
   }
   return found;
 }
 const roll=score.map(({at,pitch,hand,duration})=>({
   at,lit:hand+1,duration:clamp(duration,.3,.76),
   key:nearest(pitch,at*18+pianoShift(at)+(hand?2.3:21))
 }));
 const echoes=Array.from({length:8},()=>land.actor('player note',()=>note(0xff4076,false,-.923),v()));
 const matrix=new T.Matrix4(),back=v(),right=v(),up=v(),point=v();
 let age,tail;
 const keyboard={
   live,
   hit(x,y){
     const eye=view.camera.position;
     const ray=v(2*x/view.w-1,1-2*y/view.h,.4).unproject(view.camera).sub(eye).normalize();
     if(ray.y>=-.009)return;
     const manual=this.soloHit?.(eye,ray);
     // Reject a tap through the moving train before testing the two
     // heights of the keys. Check the black keys first on a shared edge.
     for(let h of [4,2,.36]){
       const d=(h-eye.y)/ray.y;
       if(manual&&d>manual.distance)break;
       const p=point.copy(eye).addScaledVector(ray,d);
       const q=route.atZ(p.z);
       if(q.s>=tail-.26&&q.s<tail+39.1&&abs(q.x-p.x)<1.99)return;
     }
     if(manual)return manual;
     let front=Infinity,choice;
     for(const key of keys){
       if(key.s<tail-12||key.s>tail+59)continue;
       const {f,j}=key;
       const d=point.subVectors(key.center,eye).dot(f.u)/ray.dot(f.u);
       if(d<=0||d>front)continue;
       point.copy(eye).addScaledVector(ray,d).sub(key.center);
       const x=point.dot(f.r);
       if(x< -9.22||x>(j?3.29:10.45)||abs(point.dot(f.f))>(j?.728:1.2))continue;
       front=d;choice=key;
     }
     return choice;
   },
   play(input){
     const pitch=typeof input==='number'?input:input.pitch;
     const key=input.f?input:nearest(pitch,tail+(pitch===72?19.05:2.25));
     const prev=live.findIndex(entry=>entry.key===key);
     if(prev>=0)live.splice(prev,1);
     live.push({key,pitch,at:age,duration:.72,lit:3});
     if(live.length>24)live.shift();
     return pitch;
   }
 };
 land.updaters.push(state=>{
   if(state.age<age)live.length=0;
   age=state.age;tail=state.s;
   if(age> -1.75&&age<24.05)view.keyboard=keyboard;
   flashes.length=0;
   for(const key of keys)key.lit=key.weight=0;
   function strike(key,t,duration,lit){
     const w=windowed(-.051,.017,duration*.46,duration,t);
     if(!w)return;
     key.weight=max(key.weight,w);
     key.lit=max(key.lit,lit);
     flashes.push({key,t,w,lit});
   }
   for(const {key,at,duration,lit} of roll){
     if(at>age+.051)break;
     if(age-at<duration)strike(key,age-at,duration,lit);
   }
   while(live.length&&live[0].at+.74<age)live.shift();
   for(const {key,at,duration,lit} of live)strike(key,age-at,duration,lit);
   for(let i=0;i<echoes.length;i++){
     const head=echoes[i],event=live[live.length-1-i];
     head.visible=!!event;
     if(!event)continue;
     const {key,at}=event,d=age-at;
     head.position.copy(key.f.xyz(key.j?-5.6:5.9,key.y+.5+7.5*d));
     head.position.addScaledVector(key.f.f,d*state.v*.77);
     head.rotation.set(0,Math.atan2(-key.f.f.x,-key.f.f.z),-.268+.32*sin(8*d));
     head.scale.setScalar(.76*windowed(0,.086,.518,.724,d));
   }
   if(state.wave>=0&&state.wave<1.39){
     const t=age-state.wave;
     encore.forEach((pitch,i)=>{
       const offset=t+i*flourish;
       strike(nearest(pitch,18*offset+pianoShift(offset)+3),age-offset,.54,3);
     });
   }
   banks.begin();
   for(const key of keys){
     if(key.s<tail-31||key.s>tail+270)continue;
     const {j,f,lit,weight,y,width}=key;
     const angle=.028*weight;
     right.copy(f.r).multiplyScalar(cos(angle)).addScaledVector(f.u,-sin(angle));
     up.copy(f.u).multiplyScalar(cos(angle)).addScaledVector(f.r,sin(angle));
     back.copy(f.f).multiplyScalar(-width);
     key.center.copy(f.p).addScaledVector(f.u,y-.25*weight);
     matrix.makeBasis(right,up,back).setPosition(key.center);
     banks.add(j,weight>.2?lit:0,matrix);
   }
   banks.end();
 });
 function accents(lights){
   for(const {key,t,w,lit} of flashes){
     for(const k of [-1,1]){
       const x=k<0?-6.4:key.j?2.83:6.9,p=key.f.xyz(x,key.y+.43);
       lights.add(p,5.3,4,palette[lit],.54*w);
       for(let i=0;i<3;i++){
         const root=key.f.xyz(x+.93*sin(i*4+key.pitch),key.y+.26+max(0,t)*(4.45+2.33*i),.51*cos(i*12+key.s));
         lights.add(root,.81,.93,palette[lit],.94*w,.84);
       }
     }
   }
 }
 return {keyboard,accents};
}
