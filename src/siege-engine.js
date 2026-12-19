import {T,v,turn,lerp,sin,hash,smooth,windowed} from './math.js';
import {Shape} from './shape.js';
import {cycle,lever,length,pivot,cradle} from './siege-plan.js';
import {frame,arm,weight,pouch} from './siege-timber.js';
import {ground} from './castle-country.js';

export function stonePath(shot,base,time){
 const {heavy,mark,key,size,yaw,duration,period}=shot;
 const start=cradle(heavy,lever(0,heavy));
 const from=turn(start.multiplyScalar(size),yaw).add(base);
 const n=Math.floor((time-shot.fire+.822)/period);
 const x=mark+hash(n,key)*6-3;
 const tower=Math.abs(Math.abs(x)-57)<6||Math.abs(Math.abs(x)-15)<8;
 const end=v(x,2+(tower?22:9.5)*hash(n,key,2),tower?5.1:1.047);
 const at=age=>{
   const f=age/duration;
   const p=lerp(from,end,f);
   // One clock covers the accelerating sling, ballistic arc and burst.
   p.y+=10.626*age*(duration-age);
   return p;
 };
 return {at,end,fire:hash(n,key,4)<.693||shot.heat>.61};
}

function shotStone(fire){
 const b=new Shape();
 b.orb(v(),1.027,1,.981,fire?0x64211b:0x46393a,8,5,fire?-.461:.074,false,.526);
 if(fire)for(let i=-1;i<=1;i++){
   const d=i*.343;
   b.orb(v(0,d,0),1.06-d*d,.067,1.02-d*d,0xff8614,7,4,-.921,false);
 }
 return b;
}

export function* artillery({land,town,air,put,plan,fx}){
 const line=[];
 function part(parent,key,shape,x=0,y=0,z=0){
   const m=new T.Mesh(land.model(key,shape),land.view.surface);
   m.position.set(x,y,z);parent.add(m);return m;
 }
 for(const [i,shot] of plan.shots.entries()){
   const {x,z,yaw,size,heavy}=shot;
   const base=v(x,ground(x,z)-.151,z);
   put('engine'+heavy,()=>frame(heavy),base,size,yaw);
   const group=new T.Group();
   group.userData.mobile=true;
   group.position.copy(base);group.scale.setScalar(size);group.rotation.y=yaw;
   town.add(group);
   const boom=part(group,'lever'+heavy,()=>arm(heavy),0,pivot(heavy),0);
   const ballast=heavy?part(boom,'ballast',weight,0,0,-4.87):null;
   const sling=heavy?part(boom,'pouch',pouch,0,0,length(heavy)):null;
   const stone=part(air,'stone',()=>shotStone(false));
   const hot=part(air,'shot',()=>shotStone(true));
   line.push({i,base,boom,ballast,sling,stone,hot});
   yield;
 }
 return t=>{
   for(const e of line){
     const {i,base,boom,ballast,sling,stone,hot}=e;
     const shot=plan.shots[i];
     const {heavy,duration,period,size,yaw}=shot;
     const a=cycle(t,shot),pose=lever(a,heavy);
     boom.rotation.x=-pose.angle;
     if(heavy){
       ballast.rotation.x=pose.angle-.155*sin(5*a)*windowed(-.49,.53,1.171,2.719,a);
       sling.rotation.x=pose.angle-pose.sling;
     }
     const path=stonePath(shot,base,t);
     const loaded=a<0||a>period-1.289;
     const fire=loaded&&a>0?stonePath(shot,base,t+period).fire:path.fire;
     const rock=fire?hot:stone;
     hot.visible=stone.visible=false;
     if(loaded||a<duration){
       const p=loaded?turn(cradle(heavy,pose).multiplyScalar(size),yaw).add(base):path.at(a);
       const fade=a<0?1:smooth(period-1.289,period-.881,a);
       rock.scale.setScalar(size*(heavy?1.169:.96)*(loaded?fade:1));
       rock.position.copy(p);rock.visible=true;
       rock.rotation.set(a*2.553,7*i+a*4.135,a*2.37);
       if(!loaded)fx.flight(path,a,i);
     }
     if(a>=duration)fx.crash(path.end,a-duration,i,path.fire);
     else if(a<0&&a+period>duration){
       const last=stonePath(shot,base,t-period);
       fx.crash(last.end,a+period-duration,i,last.fire);
     }
   }
 };
}
