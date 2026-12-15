import {v,cos,sin,max,min,abs,exp,clamp,smooth,windowed} from './math.js';
// Independent sets of falling drops, roof impacts and rivulets.
export const rainLayers=2;
// Strike time, route station, crosswind offset, conductor height, side the
// bolt comes from, colour, peak, tuned bell (zero for open-sky discharges).
export const strikes=[
 [-2.02,47,-27,14,-26,0,.75,0],
 [-.827,81,31,17,26,1,.937,0],
 [.47,59,-23,12,-34,0,1,246.94],
 [1.926,99,39,20,34,1,.97,293.66],
 [3.383,106,-23,10.7,-42,0,1,369.99],
 [4.968,176,24,9.2,37,0,.94,329.63],
 [6.125,186,-45,4.67,-31,1,.914,0],
 [7.447,251,-79,-8,44,0,.884,0],
 [8.741,227,-87,-18,-24,1,1,0],
 [9.787,281,22,13,52,0,.961,0],
 [10.914,271,-39,24.7,-49,1,.943,0],
 [12.02,270,-20,21.4,-29,0,.96,220],
 [13.642,299,32,17.12,44,1,.995,329.63],
 [14.862,290,-19,15,-37,0,1.02,440],
 [16.09,374,-66,5,-33,0,.815,0],
 [17.162,355,35,15,42,1,.897,0],
 [18.358,342,-26,10.4,-36,0,.991,293.66],
 [19.736,417,-36,-1.38,-43,1,.946,0],
 [20.926,432,32,17.2,29,0,.977,392],
 [22.054,442,-17,13.4,-36,1,1,493.88],
 [23.516,472,25,11.2,36,0,.98,587.33],
 [24.592,541,-87,4,-63,1,.769,0]
];
export function locate(route,record,i){
 const [t,s,x,y,bend,kind,power,bell]=record,q=route.at(s);
 return {t,s,x,y,bend,kind,power,bell,p:v(q.x+x,y,q.z),i};
}
export const wind=t=>.67+.187*sin(1.86*t)+.103*sin(4.071*t+.264)+.579*windowed(4.86,7.78,9.71,11.563,t)
                         -.361*windowed(11.649,12.526,14.794,16.638,t)+.545*windowed(16.714,18.39,21,22.318,t);
export const rainfall=t=>windowed(-3.84,-1.921,23.836,26.144,t)*(.766+.224*wind(t)+.093*cos(t*1.473-.319));
export const life=t=>t<-.09||t>1.25?0:smooth(-.084,.002,t)*(.733*exp(-max(0,t)*5.546)+.267*exp(-max(0,t)*2.431));
export const fade=t=>t<-.39||t>2.073?0:windowed(-.396,.01,.127,1.464,t);
export function tempest(land){
 const list=land.strikes=strikes.map((a,i)=>locate(land.route,a,i));
 land.updaters.push(state=>{
   const {age:t,wave,s}=state,u=land.view.u;
   let main=null,power=0,sky=0;
   for(const node of list){
     const dt=t-node.t;
     let punch=node.power*life(dt),q=fade(dt)*node.power;
     sky+=q;
     if(punch>power){main=node;power=punch}
   }
   const signal=windowed(0,.229,1.113,2.106,wave);
   u.squall.value.set(t,rainfall(t),wind(t),power);
   u.gale.value.set(s,power,signal,min(1,sky)*.587);
   if(main)u.thunder.value.set(main.p.x,main.p.y,main.p.z,power);
   u.funnel.value.set(-57.64+7.317*sin(.524*t-1.512),5,-235+4.839*sin(.937*t),windowed(-2.68,3.49,12.68,14.275,t));
 });
}
