import {T,TAU,sin,cos,abs,max,clamp,floor,smooth,windowed} from './math.js';
import {arena,finalClash} from './rumble-line.js';
import {bounce} from './rift-armies.js';
import {floorAt} from './rift-terrain.js';

// The champions run alongside the train for five exchanges. Their
// meeting point and both hand paths share the same contact clock.
export function champions(land,cast,effects){
 const {route,view}=land;
 const faces=[0,1].map(()=>({target:new T.Object3D()}));
 const targets=faces.map(face=>({node:face.target,radius:6.85}));
 return state=>{
   const {age:t,s,wave}=state;
   if(t< -3||t>19.8)return;
   const {center,angle:a}=arena(route,t,s);
   const size=5.67;
   const beat=t/1.2,turn=floor(beat),h=(beat-turn)*1.2;
   const last=t>=finalClash;
   const when=last?t-finalClash:h,hit=!last&&h>.6?h-1.2:when;
   const swing=windowed(-.22,-.013,.077,.29,hit);
   const brace=windowed(-.52,-.265,-.189,-.04,hit);
   const salute=windowed(.02,.282,1,1.51,wave);
   const floorY=floorAt(-18.22,center.z);
   const both=last||turn%4===0;
   const knock=last?1.91:.713;
   const progress=clamp(when/knock);
   const rebound=bounce(when/knock);
   const contactY=floorY+size*.882;
   if(when<.38)effects.bonk(center.x,contactY,center.z,when,size,turn%2?1:-1);
   if(t>6&&t<17.4)view.keeperTarget=targets;
   for(let team=0;team<2;team++){
     const k=team*2-1,lose=both||team===(turn&1);
     const stride=t*7.854+team*2.081;
     const flight=lose?rebound:0;
     const flip=lose?smooth(0,1,progress):0;
     const step=abs(sin(stride));
     const recoil=smooth(.021,.405,when)*(last?1:smooth(1.2,.8,when));
     const gap=size*(1.483+.271*brace+(last?1.03:lose?.399:.15)*recoil);
     const x=center.x+k*cos(a)*gap,z=center.z-k*sin(a)*gap;
     const landAt=when-knock;
     const squash=1-.101*windowed(-.096,-.027,.054,.169,hit)+.114*flight
       -.198*(lose?windowed(-.044,0,.061,.161,landAt):0)-.074*brace+.031*step;
     const up=flight*(last?26.8:both?6.51:8.13)+.73*step*(1-flight)+1.77*salute;
     const y=floorY+size*1.058*squash+up;
     const face=faces[team];
     const greet=salute*(1-.75*flight);
     const blink=windowed(.092,.143,.168,.236,when);
     face.open=1-.433*blink;
     face.look=-k*(.358-.318*greet);
     face.pitch=.067+.13*greet-.24*recoil*(lose?0:1);
     face.gasp=max(swing,flight);
     face.salute=greet*(.932+.333*sin(19*t));
     const yaw=a-k*(.51+.186*swing+.067*brace-.314*flight-.444*greet+.046*cos(stride));
     const pitch=-.048-.21*flight+.147*swing-.071*brace;
     const roll=k*(.057*swing-.09*brace+.176*flight-TAU*flip*(last?2:1))+.053*sin(stride);
     cast.fighter(team,0,x,y,z,size,yaw,pitch,roll,squash,stride,flight,swing,-k,face);
     if(flight>.31)effects.dizzy(x,y,z,t,size,flight,team);
     if(lose&&landAt>0&&landAt<.35)effects.dust(x,floorY,z,landAt,size,team);
   }
 };
}
