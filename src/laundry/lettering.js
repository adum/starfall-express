import {sin,cos,TAU,windowed} from '../math.js';
import {press,cream,ink,gold} from './ink.js';

// All the lettering is drawn with the same nib as the scenery. The
// sound belongs to a rooftop, so it goes by with the rest of the scene.
const marks={
 S:'M31 7 C14 -6 -8 17 14 23 C49 28 24 57 4 43',
 P:'M5 50 L4 4 C41 -5 42 32 6 27',
 L:'M7 3 L5 49 L33 47',
 I:'M16 4 L18 47 M6 3 L28 3 M5 48 L29 48',
 H:'M3 3 L4 50 M31 2 L30 49 M6 28 L28 24',
 Q:'M14 3 C-3 8 -2 52 16 49 C39 48 39 -2 14 3 M19 34 L36 55',
 U:'M4 1 Q-2 51 15 49 Q34 52 32 2',
 E:'M32 3 L6 4 L4 48 L34 47 M6 25 L26 24',
 A:'M2 50 L17 3 L33 49 M9 34 L27 31',
 K:'M6 3 L5 49 M29 3 L7 26 L31 50',
 F:'M4 50 L6 4 L35 3 M6 25 L26 23',
 W:'M1 1 L9 49 L18 23 L26 49 L36 2',
 O:'M18 2 C-1 1 -5 50 17 50 C39 49 39 3 18 2',
 Z:'M3 4 L33 2 L3 49 L35 47',
 C:'M33 7 C10 -11 -8 48 18 49 Q29 49 34 39',
 T:'M2 4 L36 2 M18 4 L17 49',
 '!':'M15 1 L17 32 M17 48 L17 49'
};
function word(text){
 return c=>{
   const {line}=press(c);
   for(const [i,a] of [...text].entries()){
     c.save();c.translate(23+48*i,24+6*cos(i));
     c.rotate(-.117+.139*sin(i*3.78));c.transform(1,0,-.133,1,3,0);
     c.save();c.translate(1,4);line(marks[a],15.72,ink);c.restore();
     line(marks[a],15.27,ink);line(marks[a],8.813,a==='!'?gold:cream);
     c.restore();
   }
 };
}
const calls=['SPLISH!','SQUEAK!','CLICK!','FWOOSH!','Z'];
export const sounds=calls.map(text=>[text,48*text.length+31,102,word(text)]);

export const beats=[3.17,7.723,12.556,17.617];
export function lettering(stage){
 const {t}=stage;
 for(const [i,[x,h,d]] of [[5.41,12.17,76],[-9.22,12.62,163],[6.62,11.88,255],[-9.84,13.31,343]].entries()){
   const u=(t-beats[i])/1.03;
   if(u<=0||u>=1)continue;
   const size=(12.59+1.174*sin(11*u))*windowed(0,.18,.693,1,u);
   if(size>.04)stage.card(calls[i],x,h+3.512*u,d,size,undefined,(i%2?-.13:.16)+.085*sin(7.37*u));
 }
 if(t<17.4||t>24.11)return;
 for(let i=0;i<3;i++){
   const q=(i+t*.885)%3/3;
   const size=(1.89+q*2.348)*windowed(0,.15,.814,1,q);
   if(size>.04)stage.card('Z',-12-7.31*q,13+q*11.44,413,size,size,.161*sin(q*TAU));
 }
}
