import {v,axisZ,PI,smooth,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {point,both,tile,terrace,join,pose} from '../form.js';
import {level,services} from '../map.js';
import {letters,badge} from '../type.js';
import {emblem,runes} from '../symbols.js';
import {boards,flip,drum} from './announcements.js';
import {pearl,ceramic,silver,marine,ink,ocean,gold,aqua,ice,lemon,turquoise} from '../kit.js';

// The end of the cantilever stands on the outside of the island so the
// middle and the whole edge beside the Express stay open for passengers.
const rowY=i=>.745-1.407*i;
function frame({side,title,rows,at}){
 const b=new Shape(),x=3.312*side;
 const base=level-at[1];
 const socket=v(x,base,-.663);
 terrace(b,socket,1.661,2.241,.728,[
   [0,0,ocean],[.214,0,gold],[.267,.061,marine],[.819,.267,ceramic]
 ],4);
 tile(b,v(x,(base-.417)*.5,-.169),.823,-base-1.078,.861,.374,marine,.652);
 b.block(v(x+.179*side,(base-1.2)*.5,-.121),.143,-base-1.934,.173,ice,-.775);
 b.bar(place(socket,0,2.71,0),v(-side*.186,-2.11,-.681),.613,.679,silver,.63);
 for(const [z,w,h,c,f] of [[-.26,8.792,6.461,marine,.531],[-.105,8.673,6.31,ceramic,.719],
   [.012,8.493,6.106,turquoise,-.815],[.064,8.226,5.94,ocean,.389],[.104,8.101,5.771,ink,.476]]){
   tile(b,v(0,0,z),w,h,z<-.2?1.015:.217,.781,c,f,0,6);
 }
 const top=title==='ARRIVALS'?aqua:lemon;
 badge(b,v(-3.277,2.174,.169),.542,top,ice);
 letters(b,(x,y)=>v(.461+x,2.136+y,.182),title,.647,top,2.691,title==='ARRIVALS'?.944:.841);
 b.block(v(0,1.487,.176),7.387,.048,.116,silver,.427);
 for(const side of both){
   tile(b,v(4.314*side,-.099,.121),.234,2.884,.607,.122,marine,.608);
   tile(b,v(4.314*side,-.088,.146),.123,2.19,.11,.061,top,-.929);
 }
 for(const [i,id] of rows.entries()){
   const {color,number,body}=services[id],y=rowY(i);
   tile(b,v(-2.713,y,.138),2.094,1.244,.191,.317,body,.269);
   tile(b,v(-2.69,y,.17),2.036,1.182,.103,.28,marine,.434);
   letters(b,(x,h)=>v(-2.268+x,y+h,.216),String(number),.783,color,1);
   emblem(b,id,v(-3.168,y,.208),.436,color);
   tile(b,v(3.379,y,.173),.754,1.212,.186,.304,ocean,.512);
   const j=title==='ARRIVALS'?-1:1;
   for(const k of both){
     const z=y+.199*k;
     const tip=v(3.379,z+.099*j,.253);
     for(const s of both)b.bar(tip,v(3.379+s*.241,z-.131*j,.253),.127,.132,k===j?ice:color,-.874,axisZ);
   }
 }
 return b;
}

function roller(id){
 const b=new Shape(),{name,color}=services[id];
 const w=4.369;
 tile(b,v(0,0,.213),w,1.266,.426,.137,0x192550,.294);
 runes(b,v(0,0,.249),name,.556,color);
 const back=new Shape();
 letters(back,(x,y)=>v(x,y,.247),name,.692,pearl,1.718,.93);
 join(b,back,pose(v(),0,PI));
 return b;
}
export function* arrivals({model,batch,motion,lamp}){
 for(const spec of boards){
   const {title,at,rows,yaw,time}=spec,p=point(...at),m=pose(p,yaw);
   model(title,()=>frame(spec),167,65,55)(p,1,yaw);
   lamp(v(-3.253,2.166,.316).applyMatrix4(m),title==='ARRIVALS'?aqua:lemon,1.681,.38,.173,65);
   const panels=rows.map((id,i)=>({
     spin:batch(roller(id),1,{far:99,shadow:0,mirror:0}),
     pivot:v(.685,rowY(i),.369)
   }));
   // Rotate a double-sided drum through half a turn. The overshoot
   // settles each line into place just before the eye comes alongside.
   motion.push(({age:t})=>{
     for(let i=0;i<panels.length;i++){
       const {spin,pivot}=panels[i];
       const u=smooth(0,drum,t-flip(time,i))-1;
       const angle=PI*(1+2.061*u*u*u+1.061*u*u);
       spin(m.clone().multiply(pose(pivot,0,angle)));
     }
   });
   yield;
 }
}
