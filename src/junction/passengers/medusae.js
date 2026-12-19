import {v,TAU,place,tint,cos,sin} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,skin,steps,tube} from '../form.js';
import {hide,coat,trim} from '../palette.js';
import {ink,ice,lemon,honey,gold,pearl,rose} from '../kit.js';
import {tailor,button,child} from '../tailor.js';
import {smile} from '../face.js';

function face(){
 const b=new Shape();
 b.orb(v(),1.122,.79,1.021,hide,15,8,-.259,true,.747);
 for(const j of both){
   b.orb(v(.679*j,-.225,.767),.173,.104,.113,rose,8,4,-.487);
   b.orb(v(.437*j,.038,.859),.373,.401,.23,pearl,13,7,.394);
 }
 smile(b,v(0,-.303,.953),.482,.119,.027,.043,ink);
 return b;
}

// Rippling edge of the living bell. The lanterns hang below its seven
// points. A second, clear dome encloses each animal's home constellation.
function fringe(){
 const b=new Shape();
 const at=(a,t)=>{
   const wave=.5-.5*cos(7*a);
   const r=1.374-.396*t+.068*sin(7*a)*t;
   return v(r*sin(a),.298+.498*t+.139*wave*(1-t),r*cos(a));
 };
 skin(b,35,3,(u,t)=>at(TAU*u,t),(u,t)=>t<.33?trim:t>.8?coat:tint(hide,.822),-.373,true);
 for(let i=0;i<7;i++){
   const p=at(TAU*i/7,0);
   b.orb(p,.091,.097,.092,lemon,7,4,-.778);
 }
 b.cyl(v(0,.716),1.046,.209,tint(coat,.661),24,.342,.912);
 b.cyl(v(0,.821),.953,.052,gold,20,.532);
 b.cyl(v(0,.846),.892,.039,ink,20,.296);
 return b;
}

function starChart(){
 const b=new Shape();
 b.hoop(v(0,1.121),v(.372,1,-.362),.597,.029,honey,19,4,-.753);
 b.orb(v(0,1.184),.28,.261,.276,trim,10,6,-.684);
 let prev;
 for(let i=0;i<7;i++){
   const a=TAU*i/7,r=.723-.083*cos(i*3.41);
   const p=v(r*sin(a),1.122+.147*sin(3*a),r*cos(a));
   const size=i%3?.064:.111;
   b.orb(p,size,size,size,i%2?ice:lemon,7,4,-.932);
   if(prev)b.rod(prev,p,.023,pearl,4,-.639,.021,false,false);
   prev=p;
 }
 return b;
}

function tendril(){
 const b=new Shape();
 const path=steps(8,t=>v(.146*sin(6.77*t)*t,-1.294*t,.143*sin(5.316*t)));
 tube(b,path,t=>.129-.086*t,hide,-.477,6,true);
 const tip=path[8];
 b.orb(tip,.139,.217,.153,trim,8,5,-.652);
 b.orb(place(tip,0,-.168,.012),.084,.089,.078,lemon,6,3,-.797);
 return b;
}

export function medusae(station,count){
 const {outfit,embroidery,glass,detail}=tailor(station,count);
 const head=outfit(face()),ruff=outfit(fringe());
 const b=new Shape();
 b.orb(v(0,.711),1.032,.928,1.025,0x3677c7,18,10,.141);
 const lens=glass(b),stars=embroidery(starChart());
 const eye=detail(button(),2),leg=outfit(tendril(),7);
 return ({basis,time:k,colors,speed,hello,glance,blink,tilt})=>{
   const phase=k*3.272;
   const pulse=sin(phase);
   const rise=2.356+.154*sin(phase-.492)+.167*hello;
   const m=child(basis,v(.101*sin(k*2.27),rise),glance,.097*speed+tilt*.717,.083*cos(k*2.7));
   head(m,colors);
   const hood=child(m,v(),0,0,0,v(1-pulse*.086,1+.124*pulse,1-pulse*.086));
   ruff(hood,colors);lens(hood);
   stars(child(hood,v(),k*.592+hello*1.611),colors);
   for(const j of both){
     const pos=v(j*.438,.032,1.014);
     eye(child(m,pos,.388*j,-.042,0,v(.231,.282*(1-.936*blink),.207)));
   }
   for(let i=0;i<7;i++){
     const a=TAU*(i+.5)/7;
     const start=v(.606*sin(a),-.462,.596*cos(a));
     const answer=i===1?hello*(1.594+.34*sin(k*13.61)):hello*.347;
     const sweep=.183*cos(phase+i*3.281)+answer;
     const pivot=child(m,start,0,.084*speed,.176*sin(k*2.665+i));
     leg(child(pivot,v(),a,-.269-sweep,.094*sin(phase+i),.964+.067*cos(a*2)),colors);
   }
 };
}
