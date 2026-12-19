import {T,v,sin,cos,PI,TAU,hash,max,min,mod,abs,smooth,atan2} from './math.js';
import {meadow} from './castle-line.js';
import {rams,ladders,volleyAt} from './siege-plan.js';
import {rampart} from './castle-ward.js';
import {ramStroke,towers,towerZ,deckHeight} from './siege-gate.js';
import {ground} from './castle-country.js';

export function bowmen(){
 const stands=[];
 function put(x,y,z,angle){
   const id=stands.length;
   stands.push({x,y,z,angle,id,bank:Math.floor((x+120)/30),lag:hash(id,289)*.354});
 }
 for(const k of [-1,1]){
   for(let i=3;i<22;i++){
     const x=14+85*i/24;
     if(abs(x-57)<7.48)continue;
     put(x*k,rampart+.766,-.026,k*.16);
   }
   for(const [x,y,z,r] of [[14.51,25,-.33,8.49],[57,18,-1.53,6.556],[99,21,-2,9.298]]){
     const count=Math.round(r*1.68);
     for(let j=-3;j<3;j++){
       const a=TAU*(j+.5)/count;
       put(x*k+.987*r*sin(a),y+.137,z+.987*r*cos(a),a*.433);
     }
   }
 }
 for(let i=1;i<5;i++)put(-7.715+15.43*i/5,18.066,.461,0);
 return stands;
}

export function arrowFlight(archer,t,plan){
 const {x,y,z,id,bank,lag,angle}=archer;
 const phase=volleyAt(t-lag,bank,plan);
 const key=Math.floor((t-lag-plan.volleys[bank])/plan.interval);
 // Short flights end at the foot of the wall. The outer left towers
 // aim further inland to loft long shots clear of the curving viaduct.
 const long=hash(key,id,plan.seed)<=.29,bend=smooth(-52,-105,x);
 const land=long?54+32*bend+18*hash(43+id,key,plan.seed):22+5.1*hash(id,plan.seed,key);
 const distance=land-z-1.73;
 const rise=long?8.12+3.8*bend:1.63;
 const travel=(long?1.749+.298*bend:1.129)+.24*hash(7+id,key,plan.seed);
 const spread=.332*(hash(key,id,plan.seed+1)-.5);
 const yaw=min(.43-.42*smooth(89,107,x),long?max(angle,-.4+.529*bend):angle)+spread;
 const dx=distance*sin(yaw),dy=meadow-y-2.241;
 const at=a=>v(x+1.77*sin(yaw)+dx*a,y+2.21+dy*a+4*a*(1-a)*rise,z+1.73+distance*a);
 const f=min(1,phase/travel);
 const pitch=-atan2(dy+4*rise*(1-2*f),Math.hypot(dx,distance));
 const draw=smooth(plan.interval-1.01,plan.interval-.219,phase);
 return {phase,travel,pitch,at,draw,yaw:atan2(dx,distance),f};
}

export function assault({cast,plan,fx},{man,arrow}){
 const shots=bowmen();
 const shaft=new T.Matrix4(),shaftScale=v(),rot=new T.Euler(0,0,0,'YXZ');
 function volleys(t){
   for(const archer of shots){
     const {x,y,z,id}=archer;
     const {phase,travel,at,pitch,yaw,draw,f}=arrowFlight(archer,t,plan);
     man(1,x,y,z,yaw,1.039,t*2+id,'bow',draw);
     if(phase<travel){
       const p=at(f);
       if(!cast.visible(p.x,p.y,p.z,6))continue;
       shaft.makeRotationFromEuler(rot.set(pitch,yaw,0)).scale(shaftScale.set(1.413,1.429,1.404)).setPosition(p);
       arrow.setMatrixAt(arrow.count++,shaft);
       if(id%3===0)fx.light(p,1.649,1.479,0xffb32c,.61);
     }else if(phase<travel+.218){
       const p=at(1);
       fx.smoke(p,1.313+3.17*(phase-travel),0xc3995a,.419*smooth(.218,0,phase-travel),id*.413);
     }
   }
 }
 function climbing(t,salute){
   for(const [j,x] of ladders.entries()){
     const start=plan.phase+hash(j,plan.seed)*7;
     for(let i=0;i<6;i++){
       const y=mod((t*plan.charge+start)*2.163+i*4.01,24.06);
       const k=smooth(20.11,23.566,y);
       const step=y*PI/.757;
       const z=9.624-y*.336-3.617*k;
       const top=meadow+.36+min(21.571,y)-smooth(22.3,24.06,y)*.724;
       man(0,x,top,z,PI,.928,step,'climb',0,salute);
     }
     for(let i=0;i<5;i++){
       const q=mod(2.818*i-(t*plan.charge+start)*1.931,14.09);
       man(0,x,meadow+.293,9.66+q,PI,.91,q*3.5,'sword',.06,salute);
     }
     const swing=smooth(.32,.46,mod(t*1.264+start,1))*smooth(.871,.619,mod(t*1.264+start,1));
     man(1,x+1.011,rampart+.24,-1.982,-.489,1.081,t*4+j,'sword',swing,salute);
     if(swing>.83&&j%3===0)fx.light(v(x+.211,rampart+2.49,-.321),2.831,1.167,0xffd67a,.839);
   }
 }
 function engines(t,salute){
   for(let i=0;i<rams.length;i++){
     const {travel,back}=ramStroke(t,i,plan);
     const size=i?.68:1,x=rams[i],z=i?7.408:6.985,y=meadow+(i?.14:.381);
     for(let k of [-1,1]){
       for(let j=0;j<3;j++){
         const d=z+size*([-2.71,.217,2.757][j]+travel);
         man(0,x+2.628*k*size,y,d,-k*PI/2,.958*size,back*7,'ram',back,salute);
       }
     }
   }
   for(const [j,x] of towers.entries()){
     const drop=t-plan.bridges[j]-1.281;
     for(let deck=0;deck<3;deck++){
       const step=mod(t*.33+plan.phase+j*.618,1),sign=deck%2?-1:1;
       const h=meadow+.199+2.376+deckHeight*(deck+step);
       man(0,x+(step-.5)*4.624*sign,h,towerZ+3.093,sign*PI/2,.926,step*PI*10,'climb',0,salute);
       man(0,x+sign*1.6,h-step*deckHeight,towerZ+.371,-sign*1.07,.978,t*3.379+deck,'sword',.23,salute);
     }
     for(let i=0;i<9;i++){
       const z=mod(i*1.679-max(0,drop)*3.17,15.111);
       const h=rampart+.66+.051*min(z,7.3);
       if(drop<0&&z<8)continue;
       man(0,x+(i%2?.961:-.96),h,z-1.456,PI,.973,z*2.62,'sword',.13,salute);
     }
   }
   for(const {x,z,yaw,size} of plan.shots){
     for(let j=0;j<8;j++){
       const d=j<4?-5.167:5.167,a=(j%4)*3.041-3.17;
       const u=x+(d*cos(yaw)+a*sin(yaw))*size,w=z+(a*cos(yaw)-d*sin(yaw))*size;
       man(0,u,ground(u,w),w,yaw+(j<4?1:-1)*PI/2,.989,j+t*4,'ram',.58+.39*sin(t*3.428+j),salute);
     }
   }
 }
 function defend(t,salute){
   for(let i=0;i<47;i++){
     const k=i<23?1:-1;
     const x=k*(24+mod(i*6.77+t*(i%2?2.111:-2.414),68));
     if(abs(x)<63&&abs(x)>51)continue;
     man(1,x,rampart,-4.21,.5*PI*k*(i%2?1:-1),1.039,t*7.461+i,'spear',0,salute);
   }
   for(let i=0;i<44;i++){
     const x=-78+3.59*i;
     man(1,x,23.734,-24,.067*sin(i),1.127,i+t*2.67,i%2?'spear':'sword',0,salute);
   }
 }
 return (t,cheer)=>{
   volleys(t);climbing(t,cheer);
   engines(t,cheer);defend(t,cheer);
 };
}
