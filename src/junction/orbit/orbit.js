import {v,PI,axisX,axisY,place,sin,smooth,mix,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,lathe,pose,terrace} from '../form.js';
import {convoy,bellows} from '../stock.js';
import {orbitalBeat} from '../refrain.js';
import {induction} from './induction.js';
import {drop} from './droplet.js';
import {turbo} from './turbo.js';
import {pearl,ceramic,ink,ocean,marine,lemon,lime,aqua,honey} from '../kit.js';

const leafGreen=0x16ca65,bottle=0x006251;
const height=6.157;

function cradle(){
 const b=new Shape();
 terrace(b,v(),5.177,8.276,2.092,[
   [.002,.592,ink],[.612,.379,marine],[.924,.04,lime,-.859],
   [1.341,0,bottle],[1.622,.468,leafGreen],[1.716,.714,marine]
 ],3);
 for(const j of both){
   const x=j*2.071;
   b.bar(v(x,1.031,-2.796),v(x,1.031,2.796),.436,.633,pearl,.573);
   for(const k of both){
     b.rod(v(j*1.67,.432,k*2.644),v(j*2.48,.432,k*2.644),.493,bottle,8,.526);
   }
 }
 b.hoop(v(0,height),axisX,4.182,.348,bottle,22,6,.632);
 b.hoop(v(0,height),axisX,4.381,.143,lime,22,5,-.859);
 for(let i=0;i<4;i++){
   const start=i*PI*.5+PI*.25;
   b.hoop(v(0,height),axisX,4.237,.419,ceramic,6,5,.429,start,start+.317);
 }
 return b;
}

// Inside each moving bearing the saucer stays level and the liquid
// passengers stay in their bowls, even across the inverted section.
function bowl(){
 const b=new Shape();
 lathe(b,v(),[[-3.491,.08],[-2.971,2.267,marine],[-2.638,2.615,bottle],
   [-2.172,3.027,leafGreen],[-1.891,3.205,lemon,-.826],[-1.433,3.412,leafGreen],
   [-1.324,3.36,pearl],[-1.324,0,ocean]],14);
 b.hoop(v(0,1.887),axisY,3.052,.156,honey,16,5,-.559);
 b.orb(v(0,3.027),2.004,.671,2.003,leafGreen,12,6,-.316);
 b.orb(v(0,3.429),1.137,.316,1.137,lemon,11,5,-.623);
 return b;
}
function cover(){
 const b=new Shape();
 b.orb(v(),3.634,3.664,3.634,0x35ebba,16,10,.186);
 return b;
}

export function* orbit(station){
 const train=convoy(station,'halo');
 const {drive,vehicles,batch}=train;
 const opt={far:596,shadow:126,mirror:0};
 const frames=batch(cradle(),vehicles,opt);
 const locoCount=vehicles/train.trip.cars,gondolas=vehicles-locoCount;
 const floor=batch(bowl(),gondolas,opt);
 const glass=batch(cover(),gondolas,{far:553,shadow:0,mirror:0,material:station.view.junctionFX.pane,order:3});
 const rider=[lime,aqua,lemon].map(c=>batch(drop(c),gondolas,opt));
 bellows(train,1.089,.542,3.813,.67);
 drive(({index,run,m,xyz},{age:t,wave=Infinity})=>{
   frames(m);
   if(t<6.3)station.target(m,5.781,height,'orbit','orbit'+run);
   if(!index)return;
   const center=xyz(0,height);
   const level=pose(center);
   floor(level);glass(level);
   const n=index+run*11;
   const salute=windowed(.06,.346,1.119,1.789,wave-index*.061);
   const h=1+.075*sin(t*4.782+n)+salute*.139;
   const angle=.613*sin(.911*t+n*4.41);
   const position=place(center,0,(h-1)*.847,0);
   rider[n%rider.length](pose(position,angle,0,.133*sin(4.2*t+n),v(1/h,h,1)));
 });
 yield;
 turbo(station,train,height);
 yield;
 yield* induction(station,train,height);
 station.effects.push(({age:t,wave=Infinity,hail},lights)=>{
   const fade=windowed(-6,-4,10.9,12.1,t);
   if(!fade)return;
   for(const q of train.active){
     const personal=hail?.ticket==='orbit'+q.run;
     // A greeting sent to the ring runs down the train, each bowl
     // glinting in turn as its passenger sings a note of the reply.
     const u=wave-q.index*(personal?orbitalBeat:.11);
     const pulse=personal?windowed(-.032,.049,.17,.431,u):windowed(.024,.193,.407,.852,u);
     const p=q.xyz(0,height+1.242).add(v(0,0,3.316));
     // The same lamps are pinpoints from the Express and nearly fill
     // the frame from beside the bowls. Keep the riders legible.
     const far=smooth(24,85,p.distanceTo(station.camera.position));
     const size=mix(5.813+3.524*pulse,
       12.71+3.339*sin(t*5.132-q.index)+(personal?15.384:11.348)*pulse,far);
     lights.add(p,size,size,q.index?lime:honey,(.419+.47*pulse)*fade*mix(.251,1,far),.229+pulse*.49);
     if(personal&&pulse>.001){
       const glint=q.xyz(0,height+9.3,1.13).add(v(0,0,6));
       const flare=mix(6.211,17.481,far);
       lights.add(glint,flare,flare,lemon,pulse*mix(.57,.84,far),.794);
     }
   }
 });
 yield;
}
