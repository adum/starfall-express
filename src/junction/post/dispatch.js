import {ceil} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,steps} from '../form.js';
import {level,alignment,frame} from '../map.js';
import {lengths,sleeper} from '../terminal/rails.js';
import {pearl,marine,ink,gold,honey,lemon} from '../kit.js';

export const scarlet=0xe42b39,burgundy=0x81173c,vanilla=0xffebbc;
export const east=13.248,ground=level+.429,start=118.946;
export const west=-52.42,basement=-18.268,end=91.316;

// The local post runs on very narrow gauge from the island to a
// sorting room in the hull. It ducks under both approaching main lines.
export function dispatches(){
 const line=alignment([east,ground,start],[east,ground,105],
   [[east,ground,92],[14.41,2.773,80],[10.71,1.27,71]],
   [[7.01,-.233,62],[-.43,-4.361,56],[-11.971,-7.06,54]],
   [[-35.053,-12.458,50],[west,basement,57.943],[west,basement,77]],
   [west,basement,end]);
 return [-.483,3.182].map((time,j)=>({
   id:'post',line,cars:7,pitch:4.83,lead:1.18,span:2.53,apron:5.351,
   position:t=>(t-time)*(j?21.931:23.621)
 }));
}

export function letterRail(station,line){
 const b=new Shape(),s0=-5.614,s1=line.length+6.33;
 const n=ceil((s1-s0)/1.717),path=steps(n,u=>frame(line,s0+u*(s1-s0)));
 const rail=(...args)=>lengths(b,path,...args);
 rail(0,-.273,2.122,.331,marine,.51);
 rail(0,-.473,1.53,.362,scarlet,.38);
 for(const side of both){
   rail(side*.696,-.067,.179,.138,pearl,.623);
   rail(side*1.033,-.277,.191,.158,honey,-.911);
 }
 for(let j=0;j<n;j++){
   const q=path[j];
   sleeper(b,q,0,-.211,2.317,.236,.282,gold,.51);
   if(j%4)continue;
   sleeper(b,q,0,-.413,2.151,.316,.671,ink,.447);
   sleeper(b,q,0,-.599,1.973,.211,.537,lemon,-.857);
 }
 const {view,land}=station;
 b.mesh(view.surface,land.ground);
}
