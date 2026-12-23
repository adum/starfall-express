import {fissures} from './path.js';

// A brief strike settles into the ringing note of each splinter.
// Higher partials die first as the sound travels past the carriage roof.
function ice(s,n,t,gain,length,side){
 const c=s.ctx,pan=c.createStereoPanner?.(),hz=440*2**((n-69)/12);
 if(pan){
   pan.pan.setValueAtTime(side,t);
   pan.pan.linearRampToValueAtTime(-side*.83,t+length);
   pan.connect(s.music);
 }
 for(const [ratio,level,decay] of [[1,1,1],[1.62,.39,.65],[2.71,.19,.28]]){
   const o=c.createOscillator(),a=c.createGain(),end=t+length*decay;
   o.frequency.setValueAtTime(hz*ratio*1.046,t);
   o.frequency.exponentialRampToValueAtTime(hz*ratio,t+.006);
   a.gain.setValueAtTime(0,t);
   a.gain.linearRampToValueAtTime(gain*level,t+.002);
   a.gain.exponentialRampToValueAtTime(.00001,end);
   o.connect(a);a.connect(pan||s.music);o.start(t);o.stop(end+.01);
 }
}

const falls=[[2,3,5],[5,3,4,1],[1,2,4,3,5]];
export function cometScore(s,i,t,notes){
 if(i===93)s.glide(t,3.94,[98,110,147,166,196,147,98,65,49],.079,.23,-.87,'mist');
 for(const [j,vent] of fissures.entries())if(i===vent.tick){
   const side=vent.pan;
   s.tap(t,.173,2.87-.47*j,side);
   s.tap(t+.031+.007*j,.103,1.49+.48*j,-side);
   s.hiss(t,.139,3220-j*405,.157,side);
   s.hiss(t+.086,.067,4080,.316,side*.54);
   s.hiss(t+.038,.277,583+j*116,1.28+.181*j,side,'lowpass');
   s.glide(t,.647+j*.117,[195,89,53,41],.115,side,side*.4,'mist');
   for(const [k,n] of falls[j].entries()){
     const at=t+.039+k*(.064+.016*j)+k*k*.006,x=side*(1-k*.59);
     s.note(notes[n]+24,at,.042-k*.004,.89+.092*k,ice,x);
     if(k%2===0)s.note(notes[n]+24,at+.019,.039,1.52,'box',x);
   }
 }
 if(i===102)s.glide(t,.84,[738,684,392,294,193],.026,.93,-.67);
 if(i===104){
   s.glide(t,1.28,[587,496,294,196,146],.054,-.75,.83,'ooh');
   s.hiss(t,.127,1372,1.72,.661);
 }
}
