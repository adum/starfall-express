import {v,place,PI,sin,cos,floor,smooth} from '../math.js';
import {icon,Pixels} from './pixels.js';
import {palette,white,cyan,mint,sun,pink,ink,gold} from './art.js';
import {clockBug} from './bugs.js';
import {bugs} from './round.js';
import {burst,popup} from './prizes.js';

function beetle(i,down){
 const p=new Pixels(42,27);
 const wing=icon(down?`
 ............yy.
 ..........lllo.
 .......lllwwll.
 ....lllwwwccctt
 ..llwwccccctttd
 lwwccccctttdd..
 .lccttttddd....
 .ctttddd...nn..
 ..ddd..nnnn....
 .....nnnn......
`:`
 ll.............
 .llww..........
 .lllwww........
 ..llwwwwww.....
 ...lllwwwwwww..
 ....lllwwwwwwww
 .llccllccccccct
 ..lwccctttttttd
 ...llllctttdddn
 .....ttttdddnnn
 ........ddnnss.
`,{...palette,s:0x622290}).outline(ink);
 const pilot=clockBug(i,down);
 pilot.fill(0,19,pilot.w,6,-1);
 p.add(pilot,8,0);
 const y=down?12:2;
 p.add(wing,0,y).add(wing,25,y,true);
 p.fill(15,18,12,2,ink).fill(17,19,8,2,i%2?0x178abd:0xc43e6b);
 const lamp=icon(down?'byyck .oww. .ooc. ..o..':'byyck .owl. ..r..',palette);
 p.add(lamp,14,19).add(lamp,23,19,true);
 return p;
}

export function flightArt(add){
 for(let i=0;i<4;i++){
   add('flit'+i+'a',beetle(i,false));
   add('flit'+i+'b',beetle(i,true));
 }
}

// Eight of the bugs dive away from a three-row flight. The others
// bank out in pairs as their clockwork leader comes down the track.
const runs=[
 [14,32.1,20.3,45],[12,-3.36,25.82,58],[10,16.841,2.675,37.8],
 [8,26.6,2.37,35],[6,9.627,30.633,51],[9,26.16,8.64,39],
 [7,-16.87,3.027,33],[0,-33.452,20.175,51]
];

export function flightPlan(route){
 return Array.from({length:15},(_,id)=>{
   const row=floor(id/5),column=id%5-2;
   const index=runs.findIndex(a=>a[0]===id);
   if(index<0)return {row,column,id};
   const [,x,y,lead]=runs[index];
   const hit=bugs[index];
   const point=place(route.at(18*hit+lead),x,y,0);
   const attack=hit-(index?.985+.081*(id%4):.611);
   return {row,column,id,hit,p:point,attack};
 });
}

export function beetleAt(f,t){
 const {row,column,id,hit,p,attack}=f;
 const k=hit?smooth(attack,hit,t):0;
 const dive=hit?Math.min(1,Math.max(0,(t-attack)/(hit-attack))):0;
 const away=smooth(18.599+.061*(id%5),19.947+.069*(id%5),t);
 const drift=sin(3.49*t);
 const x=column*14.526+drift*6.313-3.27;
 const y=49-row*10.278+1.457*cos(5*t)+.655*sin(t*5.1+column);
 const z=-18*t-83.31-row*2.866;
 const pos=v(x,y,z);
 if(!hit){
   pos.x+=(column<0?-1:1)*84.52*away;
   pos.y+=52.31*away;
   pos.z+=34.67*away;
   return pos;
 }
 const u=dive*dive*(1.68-.68*dive);
 pos.lerp(p,u);
 pos.x+=((id%2)?9.731:-8.267)*sin(PI*dive);
 pos.y+=3.92*sin(k*PI);
 return pos;
}

export function squadron(land,shots){
 const flight=flightPlan(land.route),{sprites}=land;
 for(const {p,hit} of flight)if(hit)shots.push({hit,p});
 land.cast.callbacks.push(({age:t,wave})=>{
   if(t<15.105||t>20.593)return;
   for(const f of flight){
     const {id,row,p,hit,attack}=f;
     const enter=smooth(15.136+.132*(2-row),15.791+.115*(2-row),t);
     if(hit&&t>=hit){
       const dt=t-hit;
       if(dt<.948){
         burst(sprites,p,dt,.692,7.983,[cyan,pink,sun,white],17);
         popup(sprites,p,250,dt,mint,.317,.932);
       }
       continue;
     }
     const size=enter*(hit?1:smooth(20.568,19.369,t));
     if(!size)continue;
     const dive=hit?smooth(attack,hit,t):0;
     const tilt=.094*cos(t*5.096+id)+dive*.382*(id%2?1:-1);
     const pos=beetleAt(f,t);
     pos.y+=26.36*(1-enter);
     const step=floor(t*8.3333+row*.33)%2;
     const art='flit'+([0,2,1,3][(row+(land.late?1:0))%4])+(step?'a':'b');
     const k=(.276+.033*dive)*size;
     sprites.put(art,pos,k,tilt);
     if(dive>.08){
       for(let j=1;j<9;j++){
         const a=beetleAt(f,t-j*.034);
         const c=wave<1.674?cyan:j%2?gold:pink;
         sprites.put(j%4?'dot':'spark',a,(j%4?.463:.142)*(1-j/11)*dive,0,1,c);
       }
     }
   }
 });
}
