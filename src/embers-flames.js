import {v,TAU,place,sin,cos,blend,rng,hash,smooth,mod,windowed} from './math.js';
import {Shape} from './shape.js';
import {soot,flame,perFire} from './embers-light.js';
import {pits,firepit,campsite} from './embers-camps.js';

function hearth(ring){
 const b=new Shape(),r=rng(7);
 if(ring)for(let i=0;i<15;i++){
   const a=TAU*i/15;
   const p=v(1.38*sin(a),.094,1.38*cos(a));
   b.orb(p,r(.219,.432),r(.16,.35),r(.24,.37),r.pick([0x414044,0x302833,0x443843]),6,4,soot,false);
 }
 for(let i=0;i<65;i++){
   const a=r(0,TAU),d=r(.31,1.21);
   b.orb(v(d*sin(a),.063,d*cos(a)),r(.07,.21),r(.04,.167),r(.07,.19),r.pick([0xfa4709,0xc12806,0xff7b13,0x581104]),5,3,flame,false);
 }
 for(let i=0;i<8;i++){
   const a=i*2.36;
   const p=v(1.32*sin(a),.21,1.32*cos(a)),q=v(-.53*sin(a+.5),r(.39,.936),-.53*cos(a+.5));
   b.rod(p,q,.139,0x211922,7,soot,.102,false);
   b.rod(p,place(p,.02,.014,.01),.115,0xda3b09,7,flame);
 }
 return b;
}

function tongues(seed){
 const b=new Shape(),r=rng(seed);
 for(let j=0;j<13;j++){
   const a=j*2.41,d=j?j/15:0,w=r(.26,.56),height=r(1.68,2.33)*(1-.62*d);
   const lean=r(-.48,.27);
   let prev,color;
   for(const [y,k,c] of [[0,.54,0xff6011],[.19,1,0xffed8c],[.42,.81,0xffb328],[.72,.44,0xff5b09],[1,.014,0xe72a04]]){
     const x=d*sin(a)+y*lean+.11*sin(y*7+a);
     const z=d*cos(a)+.11*sin(a+y*6);
     const next=Array.from({length:7},(_,i)=>v(x+sin(TAU*i/7)*w*k,.14+y*height,z+cos(TAU*i/7)*w*k));
     if(prev)b.band(prev,next,color,flame,true,null,null,c);
     prev=next;color=c;
   }
 }
 return b;
}

export function kindle(land,camp){
 const {p,seed,size,kind}=camp,id=seed%4;
 campsite(land,camp);
 const [lift,width,height]=pits[kind],ring=kind==='hearth'||kind==='kettle';
 const coals=camp.coals=place(p,0,size*lift,0);
 if(kind!=='hearth'&&kind!=='logs')land.put('pit'+kind,()=>firepit(kind),p,size,seed);
 land.put('hearth'+ring,()=>hearth(ring),coals,size*width,seed);
 camp.flames=land.actor('fire'+id,()=>tongues(43+id),coals,size*width,seed);
 camp.height=size*height;
 camp.target={node:camp.flames,radius:3.94*size,y:1.34};
}

export function firelight(land,camps,state){
 const {s,age,wave,high}=state,view=land.view,points=view.u.hearths.value;
 const targets=[];
 let n=0;
 for(const a of camps){
   const {coals:p,size,height,seed}=a,d=a.s-s,t=age+seed%47;
   const answer=windowed(-12,1,62,94,d+wave*18);
   const flare=answer*windowed(.1,.51,1.04,2.37,wave);
   const flutter=.093*sin(7.7*t)+.127*sin(11.83*t+.33)+.061*sin(16.6*t);
   a.flames.scale.y=height*(1+flutter+.39*flare);
   a.heat=1+.65*flutter+.66*flare;
   a.flare=flare;
   const power=windowed(-31,-18,82,107,d)*a.heat*size;
   if(power>0){
     const x=p.x+.124*sin(t*8.47),z=p.z+.11*sin(t*6.11);
     points[n].set(x,p.y+height*(1.23+.44*flutter),z,power);
     for(let j=0;j<perFire;j++){
       const hem=a.hems[j],q=view.u.hems.value[n*perFire+j];
       if(!hem){q.set(0,0,100,0);continue}
       const dx=hem.foot.x-x,dz=hem.foot.z-z,len=Math.hypot(dx,dz);
       q.set(dx/len,dz/len,len,hem.width);
     }
     n++;
   }
   if(d> -17&&d<116&&age<23.7&&high<.3){
     targets.push(a.target);
     for(const update of a.watchers)update(state,view.camera.position,answer);
   }
 }
 // There are at most six fires near the water. Reuse the last light
 // for the swinging lamp and its reflection between the two piers.
 if(land.lantern&&s>149&&s<260){
   const p=land.lantern;
   const power=windowed(149,181,239,260,s)*(.47+.044*sin(11*age));
   points[n].set(p.x,p.y,p.z,power);
   for(let j=0;j<perFire;j++)view.u.hems.value[n*perFire+j].set(0,0,100,0);
   n++;
 }
 while(n<points.length)points[n++].set(0,-120,0,0);
 view.keeperTarget=targets;
}

export function airborne(camps,land,state,lights,steam){
 const {s,age:t,high}=state;
 if(high>.99)return;
 if(land.lantern){
   const brightness=windowed(86,152,219,255,s)*(.86+.08*sin(11*t));
   if(brightness){
     lights.add(land.lantern,5.8,5.8,0xff6b1c,.54*brightness);
     lights.add(land.lantern,1.56,1.73,0xffad32,.96*brightness);
   }
 }
 for(const a of camps){
   const {seed,coals:p,heat,flare}=a,size=a.height;
   const d=a.s-s,fade=windowed(-34,-20,93,226,d)*(1-high);
   if(fade<=.001)continue;
   const glow=fade*heat;
   lights.add(place(p,0,.87*size,0),9.2*size,7.4*size,0xff650e,glow*.59);
   lights.add(place(p,0,.67*size,0),18*size,11*size,0xfc4718,glow*.119);
   lights.add(place(p,0,1.24*size,0),3.24*size,4.6*size,0xffae2a,glow*.59);
   const near=fade*smooth(123,70,d);
   if(!near)continue;
   for(let j=0;j<32;j++){
     const rate=hash(j,seed),life=mod(t*(.374+.52*rate)+hash(j,seed+1),1);
     const turn=j*2.46+life*5.1,m=life*(.35+rate);
     const x=.54*cos(j*4.38)+m*(2*state.ashes.wind+.64*sin(turn));
     const y=.59+life*(1.73+3.11*rate+flare*1.46);
     const z=.61*sin(j*3.41)+m*.74*cos(turn);
     const alpha=near*windowed(.01,.16,.49,1,life)*(.47+.86*rate+.42*flare);
     lights.add(place(p,size*x,size*y,size*z),.14*size,.283*size,0xff8124,alpha,0,-.3*sin(turn)+.26);
   }
   for(let j=0;j<11;j++){
     const u=mod(t*.226+seed*.137+j/11,1),k=hash(j,seed+2);
     const height=1.55+u*(7+3*k);
     const drift=u*(2.74+2.33*u)*state.ashes.wind+.29*sin(7*u+seed);
     const q=place(p,size*drift,size*height,(k-.5)*size*(1.32+u));
     const w=size*(1.21+u*5.4);
     const c=blend(0xa74b25,0x343644,smooth(0,.36,u));
     steam.add(q,w,w*1.32,c,near*.24*windowed(0,.09,.36,1,u),k+3,u*.66);
   }
 }
 // Blow the ash across fixed sections of street. Fade it out before
 // crossing the lens and before the next section is recycled.
 const eye=land.view.camera.position,block=Math.floor(-eye.z/5);
 const drift=t*1.23*state.ashes.wind;
 for(let i=block-1;i<=block+10;i++){
   const z=-i*5,x=land.route.atZ(z).x;
   for(let j=0;j<16;j++){
     const u=hash(i,j,34),w=hash(i,j,46);
     const y=mod(21*hash(i,j,1)-t*(.68+u*.42),21);
     const p=v(x+mod(u*54+drift,54)-27+.43*sin(1.49*t+54*w),y,z-5*w+.41*cos(27*u+t*.84));
     const distance=eye.distanceTo(p);
     const fade=windowed(2.7,7,23,41,distance)*windowed(0,1.3,17,21,y)*(1-high);
     const size=.113+.079*hash(j,i,9);
     lights.add(p,size,size*.69,0x92909a,fade*(.137+.076*sin(t*2.4+67*w)),0,7*u+t*1.86);
   }
 }
}
