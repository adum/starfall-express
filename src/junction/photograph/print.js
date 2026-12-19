import {T,v,PI,sin,cos,smooth,mix,lerp,windowed,hash} from '../../math.js';
import {Shape} from '../../shape.js';
import {pose,tile,both,leaf} from '../form.js';
import {pearl,ice,coral,marine,honey,lemon,aqua,jade} from '../kit.js';
import {badge,letters} from '../type.js';
import {heart,star} from '../post/airmail.js';
import {child} from '../tailor.js';
import {signedPrint} from '../hello.js';
import {instant} from './film.js';

function border(){
 const b=new Shape();
 tile(b,v(0,-.163,-.061),3.454,2.947,.069,.221,marine,.43);
 tile(b,v(0,-.163,-.036),3.4,2.891,.074,.181,honey,-.631);
 tile(b,v(0,-.163,-.021),3.337,2.831,.067,.141,pearl,-.759);
 tile(b,v(0,0,-.011),3.124,2.244,.022,.046,marine,.32);
 letters(b,(x,y)=>v(x,y-1.349,.011),'ELSEWHERE',.276,marine,2.123,.904,-.17);
 for(const j of both)badge(b,v(j*1.413,-1.341,.04),.218,coral,jade);
 return b;
}

function feather(){
 const b=new Shape();
 for(let i=0;i<3;i++){
   const a=v(0,.174-.196*i,-.066),z=v(.68-.149*i,.436-.318*i,.074);
   leaf(b,a,z,v(.062,-.041,.129),v(-.021,.147),ice,i===2?honey:aqua,-.966,6);
   b.orb(z,.043,.048,.032,lemon,7,4,-.826);
 }
 return b;
}

// The print pulls free of the slot, unfolds a pair of fins and catches
// up to the Express. The last part is measured in the moving camera's
// frame so its brief fly-by also fits a narrow phone screen.
export function flight(camera,body,t){
 const u=smooth(15.751,16.068,t),f=smooth(15.935,16.579,t);
 const narrow=1-smooth(.611,1.581,camera.aspect);
 const rise=Math.tan(camera.fov*PI/360);
 const away=smooth(17.121,17.837,t);
 const z=7.153+.913*(1-f)+.144*cos(t*6.811)-away*1.316;
 const x=-.591+.226*narrow-.081*(t-16.736)-1.434*away;
 const y=.391+.061*narrow+.129*(t-16.434)+.492*away;
 const end=v(x*rise*z*camera.aspect,y*rise*z,-z).applyQuaternion(camera.quaternion).add(camera.position);
 const start=v(0,1.04+.529*u,.073).applyMatrix4(body);
 const p=lerp(start,end,f);
 p.y+=2.619*sin(f*PI);
 const orient=new T.Quaternion().setFromRotationMatrix(body);
 orient.slerp(camera.quaternion,smooth(15.869,16.434,t));
 const size=mix(.292,.977,smooth(16.006,16.567,t))*u;
 const rot=pose(v(),.079*sin(5.419*t)*f,-.078*f,f*(.139+.052*cos(8.3*t)+.789*away),size);
 return new T.Matrix4().makeRotationFromQuaternion(orient).setPosition(p).multiply(rot);
}

export function postcard(station){
 const {batch,camera}=station;
 const photo=instant(station);
 const opt={far:60,shadow:0,mirror:0};
 const mount=batch(border(),1,opt),wing=batch(feather(),2,opt);
 const foil=batch(star(),12,opt),love=batch(heart(),1,opt);
 return (body,state)=>{
   const {age:t,wave=Infinity}=state;
   if(!body||t<15.763||t>17.852){photo();return}
   const m=flight(camera,body,t);
   mount(m);photo(m,t);
   if(t<17.289)station.target(m,1.893*v().setFromMatrixColumn(m,0).length(),0,'crab');
   const extension=smooth(16.067,16.306,t);
   if(extension>.003)for(const j of both){
     const yaw=sin(t*25.16)*.804;
     wing(child(m,v(1.633*j,.171),yaw*j,0,0,v(j*extension,extension,extension)));
   }
   const signed=signedPrint(state.hail?.sign??t-wave);
   const sparkle=windowed(16.121,16.481,16.862,17.117,t);
   if(signed){
     const size=.518*smooth(0,.232,state.hail?.sign!=null?t-state.hail.sign:wave)*extension;
     if(size>.002)love(child(m,v(1.464,-.641,.102),0,0,-.313+.061*sin(t*13),size));
   }
   if(!signed&&sparkle<.002)return;
   for(let i=0;i<12;i++){
     const time=t-16.127-hash(i,9)*.739;
     const a=windowed(.03,.194,.203,signed?.673:.38,time)*extension;
     if(a<.001)continue;
     const u=PI*i/6;
     const r=1.094+.643*time;
     foil(child(m,v(1.822*r*cos(u),1.441*r*sin(u),.196),0,0,t*2.541,.137*a));
   }
 };
}
