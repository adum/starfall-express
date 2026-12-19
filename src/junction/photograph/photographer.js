import {v,sin,cos,smooth,atan2,mix,max,mod,windowed,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,pose} from '../form.js';
import {child} from '../tailor.js';
import {jewel} from '../face.js';
import {aqua,ice,violet} from '../kit.js';
import {tripod,box,focus,stalk,mitten} from './snaps.js';
import {postcard} from './print.js';
import {studio,passenger,shutter} from './shutter.js';

export function angle(route,state){
 const {s,age:t,wave=Infinity}=state;
 const {x,y,z}=passenger(route,s).sub(studio);
 const tracking=windowed(13.981,15.411,15.73,16.308,t);
 const rest=1-tracking;
 const spin=mix(-.204+.132*sin(3.78*t),atan2(x,z),tracking);
 const kick=windowed(0,.094,.096,.381,t-shutter);
 const pitch=mix(-.169+.07*cos(4.97*t),-atan2(y,Math.hypot(x,z)),tracking)-.197*kick;
 const flash=windowed(-.025,.01,.031,.187,t-shutter);
 const hello=max(windowed(.088,.313,1.072,1.456,wave),windowed(16.08,16.412,17.027,17.341,t));
 const p=place(studio,0,.084*rest*sin(t*6.124)+.096*kick+.127*hello*rest,.13*kick);
 const body=pose(p,spin,pitch,rest*(.058*sin(t*3.9)+.094*hello));
 return {body,spin,rest,flash,kick,hello};
}

export function* photographer(station){
 const {batch,land}=station;
 const small={far:79,shadow:0,mirror:0};
 const opt={far:107,shadow:55,mirror:42};
 const mount=batch(tripod(),1,opt),head=batch(box(),1,opt);
 const wrists=batch(mitten(),2,opt),orbs=batch(stalk(),2,opt);
 const lens=batch(focus(),1,small),pupils=batch(jewel(violet),2,small);
 const shade=new Shape();
 shade.quad(v(-1,0,1),v(1,0,1),v(1,0,-1),v(-1,0,-1),0);
 const shadow=batch(shade,1,{material:station.view.junctionFX.foot,shadow:0,mirror:0,order:-2});
 const print=postcard(station);
 const light=v(),m=pose(studio),foot=pose(place(studio,0,-2.353,0),0,0,0,2.09);
 station.motion.push(state=>{
   const {age:t}=state;
   if(t<5.919||t>18.112){print(null,state);return}
   const {body,rest,flash,kick,hello}=angle(land.route,state);
   print(body,state);
   shadow(foot);mount(m);head(body);station.target(body,1.852,.268,'crab');
   const focus=smooth(14.589,15.589,t)*(1-smooth(15.731,16.361,t));
   const ring=child(body,v(0,0,.967+.168*focus-.181*kick),0,0,focus*1.788);
   lens(ring);
   light.set(0,0,.567).applyMatrix4(ring);
   const blink=max(windowed(.038,.091,.151,.206,mod(t,2.483)),flash);
   for(const j of both){
     const wave=sin(t*9.958+j)*hello*.495;
     const lift=.197*sin(t*5.161+j)-.157+.253*kick+.769*wave;
     const wrist=child(body,v(j*1.128,-.384),-.373*j,.121,j*lift,v(.846*j,.851,.914));
     wrists(wrist);
     const post=child(body,v(.833*j,.704),-.107*j,-.181*rest,j*(-.146+.141*sin(3.918*t+j)),1-.288*kick);
     orbs(post);
     const squint=1-.936*max(blink,j===1?.899*windowed(16.42,16.57,16.71,16.811,t):0);
     pupils(child(post,v(-j*.021,.683,.356),0,0,0,v(.211,.244*squint,.128)));
   }
 });
 station.effects.push(({age:t},lights)=>{
   const a=windowed(-.026,.008,.042,.236,t-shutter);
   if(a>.01){
     lights.add(light,2.753,2.744,ice,.918*a,.783);
     lights.add(light,5.213,5.223,aqua,.326*a,.17);
   }
 });
 yield;
}
