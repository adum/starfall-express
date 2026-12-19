import {landing as embrace} from './post/embrace.js';
import {ring,punch,go} from './sol/cues.js';
import {shutter,reply} from './photograph/shutter.js';
import {loading,unloading,pickDuration,landing} from './basalt/freight.js';
import {sneeze as spill} from './basalt/tickets.js';
import {coo,nuzzle,sneeze} from './vela/vela.js';

function platform(cue){
 // Catch the visitor coming out of the mail. He squeaks twice as the
 // courier lifts him up and turns about on the near island.
 cue(embrace,(s,t)=>{
   s.tap(t,.197,1.439,-.713);
   s.glide(t+.069,.204,[491,739,622],.042,-.653,-.589);
   s.glide(t+.277,.319,[553,822,883,741,562],.048,-.627,-.648);
 });
 cue(punch,(s,t)=>{
   s.catchPlate(t,.393,1.218,-.432);
   s.tap(t+.043,.306,2.081,-.394);
   s.droplet(t+.103,584,-.371,.061);
 });
 cue(go,(s,t)=>{
   s.catchPlate(t,.141,.741,-.657);
   s.glide(t+.024,.391,[246.9,292,369.99,369,441],.062,-.557,-.671,'reed');
 });
 cue(ring,(s,t)=>s.bell(t,659.26,.648,-.47));
}

function photography(cue){
 cue(shutter,(s,t)=>{
   s.catchPlate(t,.244,1.637,.491);
   s.hiss(t+.001,.163,4837,.108,.553);
   s.tap(t+.041,.293,2.92,.52);
   s.tap(t+.073,.181,3.191,.519);
   // Wind the film through the miniature rollers in the crab's shell.
   s.glide(t+.087,.316,[746,792,799,721,471],.031,.479,.356,'pulse');
 });
 cue(reply,(s,t)=>{
   s.tap(t,.138,2.341,-.041);
   s.hiss(t+.012,.079,3824,.095,.09);
   s.tap(t+.063,.129,2.964,.121);
   s.glide(t+.129,.546,[289,295,394,491,586,589],.046,.433,-.612);
   for(const [i,n] of [79,83,86].entries())s.note(n,t+.319+.089*i,.062,1.347,'box',-.347-.131*i);
 });
}

function baggage(cue){
 for(const [inward,start,end] of [[true,loading,loading+pickDuration],[false,unloading,landing]]){
   const x=inward?-.731:-.422;
   cue(start,(s,t)=>{
     s.catchPlate(t,.183,.697,x);
     s.glide(t+.07,.981,[94,119,164,171,156,119],.036,x,x-.137,'pulse');
   });
   cue(end,(s,t)=>{
     s.tap(t,inward?.184:.327,.594,x);
     s.catchPlate(t+.041,.137,.763,x);
   });
 }
 // A trunk sneezes a whole book of tickets. The last one flies up
 // past the window with a papery flutter on its way back down.
 cue(spill-.26,(s,t)=>s.glide(t,.231,[195,231,254,312],.064,-.472,-.596,'reed'));
 cue(spill,(s,t)=>{
   s.catchPlate(t,.191,1.183,-.623);
   s.glide(t,.243,[397,278,159,127],.092,-.66,-.588,'chip');
   s.hiss(t,.173,2476,.661,-.541);
   for(let j=0;j<5;j++){
     s.hiss(t+.616+j*.041,.121,4735-j*338,.071,-.57+j*.08);
   }
 });
}

function nursery(cue){
 cue(coo,(s,t)=>{
   s.hiss(t,.129,1629,.99,.47,'lowpass');
   s.glide(t,1.426,[122,153,179,199,196,195,186,151,147,122],.104,.279,.453,'ooh');
   s.glide(t+.086,1.316,[241,337,392,394,367,288,254],.057,.337,.412,'pipe');
   s.glide(t+.181,1.152,[114,146,148,130,106,73],.046,.366,.461,'mist');
 });
 cue(nuzzle,(s,t)=>{
   s.glide(t,.638,[146,173,213,198,159,134],.071,.468,.322,'ooh');
   s.hiss(t+.397,.094,1941,.54,.337);
 });
 cue(sneeze,(s,t)=>{
   s.glide(t,.364,[346,289,177,231,253],.096,.354,.192,'horn');
   s.hiss(t,.141,1572,.569,.391);
   for(const [i,f] of [330,493.88,587.33].entries()){
     s.droplet(t+.103+i*.066,f,.171+i*.131,.054);
   }
   // The tiny sleeper whistles twice before its bubbles vanish.
   s.glide(t+.317,.243,[734,937,990,981],.053,.273,.38);
   s.glide(t+.588,.371,[779,978,995,963,724],.051,.41,.592);
 });
}

export function platformSounds(cue){
 platform(cue);
 photography(cue);
 baggage(cue);
 nursery(cue);
}
