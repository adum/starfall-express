import {v,round,windowed,sin,smooth,mix,PI} from '../math.js';
import {gold,cyan,pink,white,ink,cream,palette,shades} from './art.js';
import {icon} from './pixels.js';
import {banner} from './attract.js';
import {label} from './letters.js';
import {boardAt,bonus,jackpot,record} from './round.js';

export function medals(add){
 const star=icon(`
 .....y.....
 ....yyy....
 ....wyy....
 yyyywyyyyyy
 .ywwyyyyyy.
 ..yyyyyyyo.
 ...yyyyyo..
 ..yyyaayyo.
 ..yya.ayyo.
 .ya.....ayo
`,palette).outline(ink,true);
 const outline=star.map(c=>c===ink?ink:0x262351);
 add('medal',star);
 add('win',banner('ALL CLEAR!',shades,0x7037e2));
 add('best',banner('NEW HI SCORE',shades,0xb32176));
 add('slot',outline.outline(0x9c97c5).outline(ink));
 add('lit',outline.outline(cyan,true).outline(ink));
 add('ask',label('TAP OR W').outline(ink,true));
}

function results(land,t){
 const {counter,round:game}=land;
 const d=t-jackpot;
 const show=windowed(.413,.74,2.551,3.253,d);
 if(!show)return;
 const {x:w,y:h}=land.view.u.resolution.value;
 const score=game.score(t),best=score>record;
 const k=Math.max(1,Math.min(Math.floor(w/191),round(h/199)));
 const x=round(.5*w),y=round(.757*h);
 const slip=round(k*(1-show)*(d<1?24:66));
 const place=(key,u,v0,pixel,c=white,a=1)=>{
   const pos=v(round(x+k*u),round(y+k*v0)+slip);
   counter.put(key,pos,pixel,0,1,c,undefined,undefined,show*a);
 };
 const pulse=windowed(.511,.741,.742,.961,d);
 place(best?'best':'win',0,0,k*(1+.063*pulse));
 const digits=String(score).padStart(6,'0');
 for(let i=0;i<digits.length;i++){
   const f=smooth(.65+i*.045,.914+i*.045,d);
   place(digits[i],(i-2.5)*14,-17-(1-f)*8,2*k,best?cream:cyan,f);
 }
 if(!land.view.preview)for(let j=0;j<3;j++){
   const shine=windowed(.819+.071*j,1.077+.071*j,1.157+.071*j,1.454+.071*j,d);
   const size=k*(1.182+.466*shine);
   const won=game.coins[j]<jackpot;
   place(won?'medal':'slot',(j-1)*22,20.5+(j%2?3.5:0),size,white,smooth(.68,1.042,d));
 }
 for(let i=0;i<10;i++){
   const angle=7.287*t+5.17*i;
   const side=i%2?1:-1;
   const k0=.62+.52*sin(angle);
   place('spark',side*(40+(i%5)*7),20.74*sin(i*1.729+.522),k*k0,i%3?cream:pink);
 }
}

export function scoreboard(land,t){
 const {counter,round:game}=land;
 if(t>jackpot+.33)results(land,t);
 const visible=windowed(-.82,-.213,jackpot+.28,jackpot+.653,t);
 if(!visible)return;
 const {x:w,y:h}=land.view.u.resolution.value;
 const k=Math.max(1,round(Math.min(w/215,h/236)));
 const x=round(.024*w),y=h-round(.039*h)-k*7;
 const place=(key,x0,y0,size,c=white,alpha=1)=>{
   counter.put(key,v(round(x+x0),round(y-y0-(1-visible)*h*.18)),size,0,1,c,undefined,undefined,alpha*visible);
 };
 const target=game.score(t);
 const digits=String(target).padStart(6,'0');
 place('1UP',10*k,0,k,target>record?gold:pink);
 for(let i=0;i<digits.length;i++){
   place(digits[i],(26.5+7*i)*k,0,k,target>record?cream:white);
 }
 // The silent gallery tile has no controls for collecting bonus stars.
 if(land.view.preview)return;
 const board=boardAt(t);
 const lastStar=Math.max(...game.coins.filter(time=>time<=t));
 const elapsed=t-7.2*board;
 if(t<game.coins[board]&&t>=lastStar+1.4){
   const hint=windowed(.32,.73,2.617,3.22,elapsed);
   if(hint)place('ask',71*k,14*k,k,cyan,hint);
 }
 for(let i=0;i<3;i++){
   const dt=t-game.coins[i];
   if(dt<0){
     const lit=i===board&&t<jackpot;
     const size=lit?.846+.045*sin(t*7.436):.725;
     place(lit?'lit':'slot',(7+i*14)*k,14*k,size*k,lit?white:0xabb4ce);
   }else{
     const flying=game.coins[i]===game.last&&game.last>=0&&land.starFrom;
     const pop=windowed(0,.083,.152,.359,dt-(flying?.428:0));
     const slot=(7+i*14)*k;
     if(flying&&dt<.464){
       const p=flying;
       const sx=(1+p.x)*.5*w-x;
       const sy=y-(1+p.y)*.5*h;
       place('lit',slot,14*k,.855*k);
       for(let j=4;j>=0;j--){
         const u=smooth(0,.464,dt-.018*j);
         if(j&&u===0)continue;
         const arc=sin(PI*u);
         const px=mix(sx,slot,u),py=mix(sy,14*k,u)-.122*h*arc;
         place(j?'spark':'medal',px,py,k*(j?.97-.106*j:.861+1.089*arc),j%2?cream:white);
       }
     }else place('medal',slot,14*k,(.861+.379*pop)*k);
     if(dt<1.4&&game.coins[i]===lastStar){
       const a=windowed(0,.052,.926,1.4,dt);
       for(const [j,m] of [...'+'+bonus].entries())place(m,(51+j*7)*k,14*k,k,cyan,a);
     }
   }
 }
}
