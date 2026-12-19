import {beats} from './lettering.js';

// Play the emphases from the same cue sheet as the hand lettering.
function foley(s,t,beat){
 if(beat===0){
   s.hiss(t,.22,2940,.618,-.48);
   s.hiss(t+.059,.18,1382,.94,-.42);
   for(const [i,hz] of [412,672,765,954].entries())
     s.glide(t+.118*i,.092,[hz*.66,hz,hz*1.28],.047,-.42,-.26,'mist');
 }else if(beat===1){
   s.glide(t,.294,[370,640,774,718,686],.042,.49,.38,'wire');
   s.glide(t+.308,.163,[723,551,481,466],.041,.38,.46,'wire');
   s.tap(t+.498,.159,.75,.42);
 }else if(beat===2){
   s.tap(t,.298,1.322,-.368);
   s.tap(t+.053,.212,1.743,-.328);
   s.note(90,t+.081,.119,.897,'box',-.31);
 }else{
   s.hiss(t,.273,906,1.257,.56);
   s.hiss(t+.187,.159,2227,.933,-.228);
   s.glide(t,.675,[207,350,618,880,1175],.073,.58,-.4,'pipe');
 }
}
export function laundryReply(s,t){
 for(const [i,n] of [74,78,81,86,88,93,90,86].entries()){
   const a=t+.083*i+.007*i*i,pan=(i-3.5)*.167;
   s.note(n,a,.115,1.34,'box',pan);
   s.note(n-12,a+.011,.058,.644,'harp',pan,7);
 }
}

// Ten bars of a little music-box two-step. The quarter-beat delay on
// offbeats is shared by both the tune and the plucked accompaniment.
const tune=[
 [78,81,86,0,83,81,78,76],[74,0,71,74,79,0,0,0],
 [76,79,83,0,81,79,76,74],[73,76,81,0,76,0,73,0],
 [71,74,78,81,83,0,86,0],[85,0,81,0,78,76,73,0],
 [79,83,86,0,90,0,86,83],[81,78,76,74,69,0,0,0],
 [71,0,76,0,79,0,78,76],[74,0,73,0,74,0,0,0]
];
export function laundryScore(s,i,t,chord){
 if(i<0){
   if(i===-6||i===-5||i===-3||i===-1){
     const pitch=({6:62,5:69,3:74,1:76})[-i];
     s.note(pitch,t,.105,1.71,'box',-.24);
   }
   return;
 }
 for(const [j,cue] of beats.entries()){
   if(Math.floor(cue/.3)===i)foley(s,t+cue-i*.3,j);
 }
 const b=Math.floor(i/8),u=i%8,p=t+(u%2?.075:0),side=b%2?.298:-.298;
 const key=tune[b][u];
 if(key){
   s.note(key,p,.144,1.167,'box',side);
   s.note(key-12,p+.012,.079,.672,'harp',side,-5);
 }
 if(u===0||u===4){
   const bass=u===0?chord[0]+12:chord[1];
   s.note(bass,t,.116,.511,'pulse',.08);
   s.note(bass,t+.016,.069,.581,'pipe',.08);
 }
 if((u===2||u===6)&&i<76){
   s.note(chord[2],t,.101,.371,'harp',-.307);
   s.note(chord[4],t+.013,.083,.338,'harp',.278);
 }
 if(u===5&&b%2&&b<8){
   s.note(chord[3]+12,p,.072,.594,'pipe',-side);
   s.note(chord[4]+12,p+.284,.067,.554,'pipe',-side);
 }
 if(i===76)for(const [j,n] of [50,57,66,74,81,86].entries())
   s.note(n,t+.11*j,.126,2.077,j>2?'box':'harp',.153*(j-2));
}
