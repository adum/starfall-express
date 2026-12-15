import {T,v,min,place,hash,floor,sin,windowed,smooth,blend,max} from './math.js';
import {Shape} from './shape.js';
import {Motes} from './particles.js';
import {blade,depth,shelf,gust,cover,passShift,lee} from './drifts.js';

// A rolling wave of soft powder and a separate ballistic spray of packed
// snow. Evaluate age analytically so a long frame never leaves a bald spot.
export function spindrift(land){
 const {route,view}=land;
 const flour=new Motes(view,460,false,24);
 flour.mesh.material.userData.owned=true;
 land.atmos.add(flour.mesh);
 const sh=new Shape();
 sh.orb(v(),.94,1,.78,0xedfaff,5,3,.24,false,.82);
 const clumps=new T.InstancedMesh(sh.geometry(),view.surface,604);
 clumps.instanceMatrix.setUsage(T.DynamicDrawUsage);
 clumps.userData.mobile=true;clumps.frustumCulled=false;
 land.ground.add(clumps);
 const piece=new T.Object3D();
 const cast=(p,r,f,age)=>{
   if(r<.007||clumps.count>=604)return;
   piece.position.copy(p);piece.scale.setScalar(r);
   piece.rotation.set(f*26+age*16,age*14+f*4,9*f);
   piece.updateMatrix();clumps.setMatrixAt(clumps.count++,piece.matrix);
 };
 const puff=(p,w,h,col,alpha,seed,turn=0)=>flour.add(p,w,h,col,alpha,seed+2,turn);
 const count=view.tile?62:141;
 return state=>{
   const {s,age,t,high}=state;
   const g=gust(age),nose=s+blade;
   const past=a=>18*a+passShift(age)-passShift(age-a);
   const pace=min(1,state.v/18);
   clumps.count=0;
   // Packed snow on the wings rolls up and breaks away over the lip.
   for(let i=0;i<=53;i++){
     const rate=38,id=floor(t*rate)-i,a=t-id/rate;
     const d=nose-2.52-past(a),h=depth(d),charge=smooth(.012,1.965,h);
     const amount=shelf(d)*(.069+.931*smooth(.292,1.941,h))*(1-smooth(.381,1.224,a));
     if(amount<.001)continue;
     const {xyz}=route.frame(d);
     for(let k of [-1,1]){
       const u=hash(id,k,93),w=hash(id,k,18),f=hash(id,k,75);
       const y=.588+.494*h+(5.71+6.459*charge+5.19*w)*a-10.778*a*a;
       const x=2.911+(9.224+3.41*u)*a;
       const p=xyz(x*k-g*3.286*a*a,y,(6.77+u*3.691)*a*pace+.326+.824*f);
       const r=(.93+1.146*f+4.44*a+.467*charge)*(.71+.29*amount);
       const c=blend(0x548aba,0xf2fcff,smooth(.47,5.12,y)*.705+.226*w);
       puff(p,r*1.213,r*1.228,c,amount*(.587-.136*a),u,-k*(.193+1.483*a));
       const q=xyz(k*(2.823+a*(7.271+f*2.844))-a*a*g,1.079+.216*h+(4.774+2.661*u)*a-5.984*a*a,a*(4.665+5.06*w)*pace+.542);
       puff(q,r*1.233,r*1.142,0xd2efff,.387*amount,w,a*k);
     }
   }
   for(let i=0;i<count*1.43;i++){
     let id=floor(t*count)-i,a=t-id/count;
     let d=nose-2.52-past(a),h=depth(d),charge=smooth(.017,1.816,h);
     let f=hash(id,98),u=hash(id,71),z=hash(id,82);
     if(u>.232+.761*charge||a>(1.39-f*.29)||shelf(d)<.04)continue;
     const {xyz}=route.frame(d);
     for(let k of [-1,1]){
       const w=hash(id,k,85),v=hash(id,k,117);
       const y=1.355+.425*h+(4.31+w*(9.928+charge*5.197))*a-11.08*a*a;
       if(y<.07)continue;
       const p=xyz(k*(2.677+.751*v+pace*a*(3.528+z*8.613))-a*a*2.14*g,y,(2.625+f*10.435)*a*pace-.918);
       cast(p,(.054+.128*v*v)*(.62+.852*charge)*shelf(d)*windowed(.012,.095,.844,1.39-f*.29,a),w,a);
     }
   }
   // Spindrift curls away from the wheels and skims the roof towards the
   // lee side. The first movement of the canopy shakes off the thickest load.
   for(let offset of [28.641,16.682,7.586,1.792]){
     let scale=offset>25?1.6:offset>3?.776:1.018;
     for(let j=0;j<18;j++){
       const rate=19,id=floor(t*rate)-j,a=t-id/rate,ds=s+offset-past(a);
       const q=shelf(ds)*(1-smooth(.24,.932,a));
       if(q<.011)continue;
       const {xyz}=route.frame(ds);
       for(let k of [-1,1]){
         if(k===-1&&offset>3)continue;
         const f=hash(id,k,12),w=hash(id,15,k),r=(.561+1.61*a+.441*f)*scale;
         const p=xyz(k*(1.222+.478*w+a*(1.42+1.84*w))-a*a*g,.23+a*(1.91+f*1.346)-1.32*a*a,3.71*a);
         puff(p,r*2.24,r*1.227,0xe6f7ff,(.274+.242*g)*q,f,.15*k);
         if(j%2===1)cast(place(p,.135,.138,.136),.09*q*(.5+f),w,a);
       }
     }
   }
   for(let j=0;j<63;j++){
     const rate=55,id=floor(t*rate)-j,a=t-id/rate;
     const f=hash(id,41),w=hash(id,46),u=hash(id,132);
     const shedding=windowed(17.49,17.97,19.52,20.12,age-a);
     const thick=cover(age-a);
     const strength=thick*(.091+.129*g)+shedding*.538;
     if(strength<.001)continue;
     const offset=1.189+f*22.044;
     const {xyz}=route.frame(s+offset-past(a));
     const x=(w*2-1)*1.672-(2.744+g*6.313)*a;
     const y=(offset<19.83?4.354:3.46)+.156*w+(u*2.714+shedding)*a-1.917*a*a;
     const p=xyz(x,y,(7.93+u*3.857)*a*pace);
     const r=(.421+1.843*a+.623*f);
     const q=strength*windowed(.0,.093,.26,1.067,a);
     puff(p,r*2.174,r*.845,0xecfcff,q*.743,f,-.087);
     if(shedding>.02||f>.643)cast(place(p,0,-a*a*2.83,.021),(.049+.192*u*u)*q,w,a);
   }
   // Low, ragged sheets of blowing snow cross the line in the gusts.
   for(let j=0;j<48;j++){
     const id=floor(age*12)-j,a=age-id/12;
     const ds=id/12*18+passShift(id/12)+hash(id,201)*68+3;
     const alpha=windowed(.04,.83,2.33,3.913,a)*shelf(ds)*(1-.88*lee(ds));
     if(alpha<.01)continue;
     const f=hash(id,202),w=hash(id,203),u=hash(id,204);
     let x=18-a*(9.7+3.22*w);
     const p=route.frame(ds).xyz(x,1.426+4.737*f+.458*sin(a*3.132)+.217*max(0,Math.abs(x)-5),a*2);
     const r=9.36+13.73*u;
     puff(p,r*1.251,r*(.167+.09*f),0xf3faff,alpha*(.047+.169*g*g),w,.02+f*.122);
   }
   clumps.visible=clumps.count>0;
   if(clumps.visible){
     clumps.instanceMatrix.clearUpdateRanges();
     clumps.instanceMatrix.addUpdateRange(0,16*clumps.count);
     clumps.instanceMatrix.needsUpdate=true;
   }
   flour.emit();
 };
}
