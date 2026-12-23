import {mod,sin} from '../math.js';
import {beat} from '../resonance.js';
import {closure,splash} from './line.js';


export const glassChanges=[4,0,3,2,5,3,0,1,4,6];
const hz=n=>440*2**((n-69)/12);

// Little rising thirds in the glass, then two answering voices. The same
// motif returns in the bass for the water bear's eight paddling feet.
const tune=new Map([
 [-8,64,1],[-7,67,1],[-6,71,3],[-3,76,1],[-2,74,2],
 [0,71,3],[3,67,1],[4,69,2],[6,66,1],[7,64,1],
 [8,66,3],[11,69,1],[12,73,2],[14,74,2],
 [16,76,3],[19,78,1],[20,79,2],[22,83,2],
 [24,78,3],[27,74,1],[28,76,2],[30,73,1],[31,71,1],
 [32,73,2],[34,76,1],[35,78,1],[36,81,3],[39,76,1],
 [40,55,2],[42,59,1],[43,62,2],[46,59,2],
 [48,54,2],[50,57,1],[51,61,2],[54,62,1],[55,64,1],
 [56,69,3],[59,73,1],[60,76,2],[62,81,2],
 [64,79,1],[65,78,1],[66,76,3],[70,74,1],[71,71,1],
 [72,69,2],[74,74,1],[75,76,1],[76,81,4]
].map(([i,...entry])=>[i,entry]));

function ping(s,n,t,level,side){
 s.note(n,t,level,1.97,'box',side);
 s.note(n+12,t+.007,level*.347,1.17,'wire',side*.763,-3.1);
 s.note(n,t+.041,level*.34,1.86,'harp',side*.61,4);
}

function bubble(s,n,t,level,side){
 const f=hz(n);
 s.glide(t,.127,[.58*f,.914*f,1.09*f,1.126*f],level,side,side*.914,'pipe');
 s.note(n+12,t+.082,.316*level,.67,'box',side);
}

export function petriScore(s,i,t,notes,violet){
 const j=mod(i,8),lead=tune.get(i);
 const split=i>=22&&i<40,bear=i>=40&&i<56;
 if(lead){
   const [n,d]=lead;
   const side=split?-.47:bear?.446:.248*sin(i*.786);
   if(bear){
     const f=hz(n);
     s.glide(t,d*beat*.824,[.849*f,f,.989*f,f,.965*f],.151,side,.38,'mist');
     ping(s,n+12,t+.154,.086,-side);
   }else{
     ping(s,n,t,.147,side);
     if(i>=0)s.note(n-12,t+.029,.084,d*beat+.124,'pipe',-.206);
     if(split)ping(s,notes[j%2?3:5]+12,t+.151,.104,.454);
     else if(violet)s.note(n,t+.206,.064,1.553,'harp',-side);
   }
 }
 if(i===-5||i===-2||i===1)bubble(s,i===-2?74:67,t+.087,.135,.48*sin(i));
 if(i<0)return;
 if(j===0){
   s.note(notes[0],t,.118,3.21,'pad',-.086);
   s.note(notes[2],t+.101,.058,2.987,'pad',.343,-2.71);
   s.note(notes[3],t+.17,.047,2.558,'pad',-.372,3.27);
 }
 // Plucked counter-rhythm in groups of 3 + 3 + 2.
 if(j===0||j===3||j===6){
   s.note(notes[j===0?0:j===3?2:1],t,.177,1.37,'harp',-.382);
   if(!bear)s.note(notes[j===0?1:4]+12,t+.149,.056,1.33,'box',.372);
 }
 if(bear&&j%2===1){
   s.tap(t,.081,.724,.49);
   bubble(s,notes[3],t+.063,.079,.316);
 }
 if(j===5&&!bear)bubble(s,notes[4]+12,t,.062,-.49);
 if(i===22){
   const pop=t+closure-i*beat;
   bubble(s,79,pop,.181,-.356);
   bubble(s,86,pop+.097,.163,.281);
   s.hiss(pop,.083,2584,.564,-.1);
 }
 if(i===37){
   s.glide(t,1.87,[369.99,370.5,550.8,554.36],.069,-.62,.62);
   s.bell(t+.177,739.99,.144,-.216);
 }
 if(i===65)s.glide(t,.423,[1174.66,931,518,197],.098,-.136,-.224);
 if(i===66){
   const drop=t+splash-i*beat;
   s.glide(drop,.451,[89,149,236,248],.197,-.136,-.201,'mist');
   s.hiss(drop,.171,1644,1.091,-.264);
   for(const [k,n] of [64,71,76,79,83].entries())bubble(s,n,drop+.096*k,.132-.012*k,.57*sin(k*2.461));
 }
}

export function petriReply(s,t){
 const call=[64,67,71,76,78,83];
 call.forEach((n,j)=>{
   const side=.693*sin(1.32*j);
   bubble(s,n,t+j*.103,.126,side);
   ping(s,n,t+.231+j*.119,.081,-side);
 });
 s.hiss(t,.062,3414,.983,-.13);
}
