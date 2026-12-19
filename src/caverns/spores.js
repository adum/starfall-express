import {v,place,turn,PI,TAU,sin,cos,mod,windowed,smooth,rng} from '../math.js';
import {Shape} from '../shape.js';
import {lathe,mint,wick,azure,amethyst} from './kit.js';
import {awakening} from './cues.js';

// A nursery form. The cap contracts like a little swimming bell, pushing
// the seed up out of the mist. Roots and cap move on separate beats.
function seed(color){
 const b=new Shape();
 lathe(b,v(),[
   [-.241,.089,0xb6fff2,-.69],[-.113,.478,0xffe9c3,-.93],
   [0,.982,color,-1],[.247,.846,color,-.79],[.574,.604,color,-.763],
   [.776,.304,0xfff7cd,-.883],[.819,.018,color,-.683]
 ],12,.069,.953,.051);
 b.orb(v(0,-.169),.438,.415,.438,0x1d1b3c,10,6,.21);
 for(const k of [-1,1]){
   b.orb(v(.164*k,-.224,.414),.072,.109,.051,0xbaffff,6,4,-.994);
   b.orb(v(.4*k,.496,.442),.091,.081,.065,0xfff6bd,7,4,-.954);
 }
 return b;
}
function filaments(){
 const b=new Shape();
 for(let j=0;j<5;j++){
   const h=.814+.68*(.5+.5*sin(j*17)),a=TAU*j/5;
   let last=turn(v(.263,-.237),a);
   for(let i=1;i<=4;i++){
     const u=i/4;
     const p=turn(v(.216+.151*sin(6*u+j),-.217-u*h,.11*cos(u*6-j)),a);
     b.rod(last,p,.041-.017*u,0xb3f7ee,4,-.733,.031-.014*u,true,false);
     last=p;
   }
   b.orb(last,.063,.121,.062,0xaffffc,5,3,-.876);
 }
 return b;
}

export function* spores(land){
 const {route,cast}=land,r=rng(land.seed+7101);
 const hues=[mint,wick,azure,amethyst];
 const seeds=hues.map(c=>cast.piece(seed(c),48,false));
 const trails=cast.piece(filaments(),192,false);
 const drift=[];
 // In still air they gather in the tall fissures. After the procession
 // the newly fledged brood floats past the choir on both banks.
 for(let i=0;i<172;i++){
   const brood=i>=94;
   const s=brood?r(382,463):r(-34,437);
   const side=r.sign(),phase=r(0,TAU);
   const x=side*(brood?r(4.52,12.86):r(7.64,18.625));
   const {p,r:right}=route.frame(s);
   p.addScaledVector(right,x);
   const delay=brood?awakening+.72+.026*(s-382)+r(-.611,.866):0;
   const k=r(.207,brood?.629:.44);
   const id=i%4;
   drift.push({p,s,k,phase,id,delay,brood});
 }
 yield;
 const wake=[];
 for(let i=0;i<20;i++){
   wake.push({side:i%2?1:-1,phase:r(0,TAU),id:i%4,delay:i*.042,
     along:r(-2,23),k:r(.292,.617),speed:r(.882,1.062)});
 }
 const light=[];
 function fly(t,id,p,k,phase,roll){
   k*=smooth(1.83,5.23,p.distanceTo(land.view.u.eye.value));
   if(k<.026)return;
   const pulse=sin(t*8.19+phase),w=k*(1+.194*pulse);
   const yaw=sin(t*3.3+phase)*.54;
   cast.stamp(seeds[id],null,p,yaw,v(w,k*(1-.095*pulse),w),-.073,roll);
   cast.stamp(trails,null,p,yaw,v(k,k*(1+.13*cos(t*8.19+phase)),k),.165,roll+.22*cos(t*6.661+phase));
   light.push({p,k,c:hues[id]});
 }
 cast.callbacks.push(({age:t,s,wave})=>{
   light.length=0;
   for(const item of drift){
     const {p,s:d,id,k,phase,brood,delay}=item;
     const visible=windowed(-19,-9,44,78,d-s);
     if(!visible)continue;
     const u=brood?(t-delay)*.149:mod(t*.121+phase,1);
     const size=visible*windowed(0,.16,.79,1,u);
     if(size<=0)continue;
     const a=phase+u*8.14,h=(brood?12.641:17.12)*u;
     const q=place(p,1.33*cos(a),h+.392*sin(a*4.03),1.689*sin(a));
     fly(t,id,q,k*size,phase,.219*sin(a));
   }
   // A wave stirs two streams from the water. Each follows the tangent
   // at its own station on the bend, sweeping aft past the brake van.
   if(wave<0||wave>3.52||t-wave< -3||t-wave>24.54)return;
   for(const {side,id,phase,delay,along,k,speed} of wake){
     const u=(wave-delay)*.444*speed;
     if(u<=0||u>=1)continue;
     const a=phase+u*6.43;
     const pos=s+along-15.24*u;
     const {p,r}=route.frame(pos);
     const x=3.157+2.18*u+.738*sin(a)+1.231*sin(u*PI);
     p.addScaledVector(r,side*x);
     p.y+=.511+10.769*u+.571*sin(a*3);
     const size=windowed(0,.147,.723,1,u)*smooth(-13.7,-7.04,pos-s);
     fly(t,id,p,k*size,phase,.434*side*cos(a));
   }
 });
 land.sparks.push(({age:t,s},lamp)=>{
   for(const {p,k,c} of light){
     lamp.add(p,k*6.941,k*5.647,c,.394);
     lamp.add(place(p,0,-1.728*k,0),k*1.881,k*2.784,c,.493,.279,t*.79);
   }
   // Finer spores catch the light between the travelling lamps.
   for(let i=0;i<103;i++){
     const phase=i*83.443,d=mod(phase-s,76)-12;
     const size=windowed(-12,-5,41,63,d);
     if(!size)continue;
     const u=mod(phase*.027+t*.216,1);
     const {p,r}=route.frame(s+d);
     p.addScaledVector(r,(i%2?1:-1)*(3.6+14.66*mod(phase,1)+cos(t*2+phase)));
     p.y+=.76+u*9.68;
     const k=.364+.142*cos(i*.514+t);
     lamp.add(p,k,k*1.339,hues[i%4],size*.788*windowed(0,.21,.76,1,u),.146,phase+t);
   }
 });
}
