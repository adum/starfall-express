import {T,v,cos,sin,PI,TAU,max,smooth,windowed,fract,rng} from './math.js';
import {Shape} from './shape.js';
import {sides} from './moon-kit.js';
import {pads} from './moon-plan.js';
import {deck,headings} from './moon-port.js';
import {ship,nozzle,boosterOffset,hip,foot,reach,outrigger,shoe} from './moon-ships.js';

// Metres above the pad and a short shock-absorber stroke. Author both
// directions in time relative to wheel contact so a seek is repeatable.
export function flight(site,t){
 const rising=!!site.launch;
 const q=rising?t-site.launch:site.land-t;
 const u=max(0,q);
 const height=rising?u*u*(4.93+.81*u):u*u*(1.814+.28*u)+.81*u;
 const spring=rising?0:.262*windowed(0,.115,.123,.369,-q);
 const gear=rising?smooth(2.84,.531,q):smooth(3.434,1.561,q);
 const power=rising?smooth(-.813,.033,q):smooth(-.23,.17,q)*(.77+.23*smooth(.76,2.74,q));
 const shear=rising?.115*u*u:u*u/(1+.044*u*u);
 return {height,spring,gear,power,shear};
}

function flames(land,i){
 const root=new T.Group(),plane=new T.PlaneGeometry(1,1);
 const bells=[];
 for(const j of [-1,0,1]){
   const mesh=new T.Mesh(plane,land.view.moonFX.exhaust);
   mesh.renderOrder=14;
   root.add(mesh);
   const r=j===0?2.41:i===0?1.148:i===1?1.679:1.381;
   bells.push({mesh,r,origin:v(j*boosterOffset[i],j?3.481:nozzle+.049)});
 }
 land.atmos.add(root);
 root.matrixAutoUpdate=false;
 return {
   update(frame,t,throttle){
     root.visible=throttle>.003;
     if(!root.visible)return;
     root.matrix.copy(frame);root.matrixWorldNeedsUpdate=true;
     for(const {mesh,r,origin} of bells){
       const flicker=1+.045*sin(t*48+origin.x)+.077*sin(t*31+origin.x*1.53);
       const length=r*9.1*throttle*flicker;
       mesh.scale.set(r*6.41*Math.sqrt(throttle),length,1);
       mesh.position.copy(origin);mesh.position.y-=length*.5;
     }
   },
   light(lights,t,frame,k){
     if(k<.001)return;
     for(const {r,origin} of bells){
       const p=origin.clone().applyMatrix4(frame);
       const size=r*7.151*k;
       p.y-=.293;
       lights.add(p,size*1.428,size,0x539cff,.77*k,.17);
       lights.add(p,size*.495,size*.74,0xffda9a,.973*k,.153);
     }
   }
 };
}

function chassis({land,batch,pose,updates,particles,ships}){
 const legs=batch(outrigger(),4*pads.length),shoes=batch(shoe(),4*pads.length);
 const joint=new T.Matrix4(),stretch=v(),pivot=v(),ankle=v();
 const lamp=land.view.u.engineLight.value;
 updates.push(()=>lamp.set(0,0,0,0));
 return i=>{
   const site=pads[i],{x,d,size}=site,side=i===1?1:-1;
   const body=land.actor('ship'+i,()=>ship(i),v(x,deck,-d),size);
   ships.push({node:body,size});
   const plume=flames(land,i);
   let burn=0;
   updates.push(({age:t,s})=>{
     const {height,spring,gear,power,shear}=flight(site,t);
     const active=height<464&&d>s-82;
     body.visible=active;
     burn=active?power:0;
     if(!active){plume.update(null,t,0);return}
     body.position.set(x+side*shear*1.771,deck+height-spring*size,-d-.871*shear);
     body.rotation.set(-.0041*shear,headings[i]-.031*side*shear,.0094*side*shear,'YXZ');
     body.updateMatrix();
     const base=body.matrix;
     const length=hip-foot-spring-3.715*(1-gear);
     const spread=1.324+(reach-1.324)*gear;
     for(let j=0;j<4;j++){
       const a=PI*(j*.5+.25);
       const r=5.26;
       pivot.set(r*sin(a),hip,r*cos(a));
       stretch.set(1,length/(hip-foot),spread/reach);
       legs(joint.multiplyMatrices(base,pose(pivot,a,0,0,stretch)));
       ankle.set((r+spread)*sin(a),hip-length-foot,(r+spread)*cos(a));
       shoes(joint.multiplyMatrices(base,pose(ankle,a)));
     }
     plume.update(base,t,power);
     const glow=power*(1.12+.16*cos(t*38.9))*smooth(88,3,height);
     if(glow>lamp.w){
       const p=body.position;
       lamp.set(p.x,p.y+max(.3,nozzle*size-1.45),p.z,glow);
     }
   });
   particles.push(({age:t},lights)=>{
     if(!body.visible||body.position.y>178)return;
     const pulse=.24+.705*max(0,cos(t*8.865))**2;
     for(const s of sides){
       const p=v((boosterOffset[i]+3.498)*s,5.93).applyMatrix4(body.matrix);
       lights.add(p,4.731,4.731,s>0?0xff3415:0x22ff85,pulse,.2);
     }
     plume.light(lights,t,body.matrix,burn);
   });
 };
}

// The impulse fans loose grains outwards. After the engine shuts off,
// those already in flight continue over the rim on low ballistic arcs.
function scour({batch,pose,particles,updates}){
 const b=new Shape();
 b.block(v(),.12,.081,1.233,0xced8f7,-.71);
 const fleck=batch(b,825,false),random=rng(71124);
 const shots=Array.from({length:275},()=>({
   a:random(0,TAU),offset:random(),span:random(1.013,1.887),speed:random(14.3,26.4),
   lift:random(.197,1.345),size:random(.42,1.741),base:random(3.8,12.33)
 }));
 const launch=(site,t)=>site.launch?windowed(-.641,.158,.894,1.78,t-site.launch):
   windowed(-1.73,-.364,.049,.216,t-site.land);
 const p=v(),scale=v();
 updates.push(({age:t})=>{
   for(const site of pads){
     if(t<(site.land||site.launch)-1.74||t>(site.land||site.launch)+3.672)continue;
     for(const {a,offset,span,speed,lift,size,base} of shots){
       const u=fract(t/span+offset),q=u*span;
       const heat=launch(site,t-q);
       if(heat<.016)continue;
       const r=base+speed*q*(.477+.523*heat);
       const h=lift*4*u*(1-u);
       const length=size*heat*(1-u*u);
       p.set(site.x+r*sin(a),deck+.14+h, -site.d+r*cos(a));
       scale.set(length,length,length*(1.43-u));
       fleck(pose(p,a,.098*(2*u-1),0,scale));
     }
   }
 });
 particles.push(({age:t},lights,dust)=>{
   for(const site of pads){
     const {x,d}=site;
     const heat=launch(site,t);
     if(heat>0){
       lights.add(v(x,deck+1.11,-d),42.75,10.78,0x559dff,.874*heat,.137);
       lights.add(v(x,deck+.472,-d),25.17,5.38,0xffbc68,.922*heat,.062);
     }
     for(let j=0;j<91;j++){
       const {a,offset,span,speed,lift,size,base}=shots[j];
       const u=fract(t/span+offset),q=u*span,k=launch(site,t-q);
       if(k<.005)continue;
       const r=base+q*speed*.791;
       p.set(x+r*sin(a),deck+lift*(.543+1.014*sin(PI*u)),-d+r*cos(a));
       const w=(6.862+size*5.61)*(.745+u);
       dust.add(p,w,w*(.194+.258*lift),j%2?0xe3e7f2:0x919db4,
         .531*k*smooth(0,.116,u)*smooth(1,.423,u),offset,.143*sin(a));
     }
   }
 });
}

export function* flights(plant){
 plant.ships=[];
 const build=chassis(plant);
 for(let i=0;i<pads.length;i++){
   build(i);
   yield;
 }
 scour(plant);
}
