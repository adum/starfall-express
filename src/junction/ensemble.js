import {min,sin} from '../math.js';

// Each player plugs into the same music and echo buses as a regular note.
// A note owns its oscillators. Even a jump mid-phrase leaves no drone behind.
export function player(s,n,t,d,side,cents,wave){
 const c=s.ctx,level=c.createGain(),osc=c.createOscillator();
 const hz=440*2**((n-69+cents/100)/12);
 if(wave)osc.setPeriodicWave(s.waves[wave]);
 osc.frequency.value=hz;
 if(c.createStereoPanner){
   const pan=c.createStereoPanner();
   pan.pan.value=side;
   level.connect(pan);pan.connect(s.music);
 }else level.connect(s.music);
 osc.start(t);osc.stop(t+d+.023);
 return {c,osc,hz,level,gain:level.gain};
}

// Flat-wound strings. The transient at the bridge falls silent much faster
// than the body, and the pitch settles as the string leaves the finger.
export function bass(s,n,t,p,d,side,cents){
 const {c,osc,hz,level,gain}=player(s,n,t,d,side,cents,'pulse');
 const box=c.createBiquadFilter();
 box.type='lowpass';box.Q.value=.83;
 box.frequency.setValueAtTime(1927,t);
 box.frequency.exponentialRampToValueAtTime(hz*3.186,t+.147);
 osc.connect(box);box.connect(level);
 osc.detune.setValueAtTime(53,t);
 osc.detune.exponentialRampToValueAtTime(.061,t+.074);
 gain.setValueAtTime(0,t);
 gain.linearRampToValueAtTime(p,t+.009);
 gain.exponentialRampToValueAtTime(.284*p,t+.77*d);
 gain.linearRampToValueAtTime(0,t+d);
}

// The tines are tuned just off a harmonic. The struck edge rings briefly,
// leaving a soft electric chord between the horn and choir phrases.
export function keys(s,n,t,p,d,side,cents){
 const {c,osc,hz,level,gain}=player(s,n,t,d,side,cents);
 const tine=c.createOscillator(),ring=c.createGain();
 tine.frequency.value=hz*2.008;
 ring.gain.setValueAtTime(hz*1.896,t);
 ring.gain.exponentialRampToValueAtTime(hz*.146,t+.169);
 ring.gain.exponentialRampToValueAtTime(hz*.034,t+d);
 tine.connect(ring);ring.connect(osc.frequency);
 tine.start(t);tine.stop(t+d);
 osc.connect(level);
 gain.setValueAtTime(0,t);
 gain.linearRampToValueAtTime(p,t+.004);
 gain.exponentialRampToValueAtTime(p*.143,t+d*.806);
 gain.linearRampToValueAtTime(0,t+d);
}

function bend(osc,t,d,scoop,depth){
 const a=osc.detune;
 a.setValueAtTime(-scoop,t);
 a.linearRampToValueAtTime(9,t+min(.056,d*.237));
 for(let i=2;i<=d*29;i++){
   const u=i/29;
   a.linearRampToValueAtTime(depth*min(1,u*5)*sin(u*32.31),t+u);
 }
 a.linearRampToValueAtTime(-41,t+d+.045);
}

export function trumpet(s,n,t,p,d,side,cents){
 const {c,osc,hz,level,gain}=player(s,n,t,d+.079,side,cents,'signal');
 const mute=c.createBiquadFilter();
 mute.type='lowpass';mute.Q.value=1.37;
 mute.frequency.setValueAtTime(651,t);
 mute.frequency.linearRampToValueAtTime(hz*5.16+711,t+.035);
 mute.frequency.exponentialRampToValueAtTime(hz*2.33+389,t+d*.76);
 mute.frequency.exponentialRampToValueAtTime(464,t+d+.054);
 osc.connect(mute);mute.connect(level);
 bend(osc,t,d,d>.31?142:68,11);
 gain.setValueAtTime(0,t);
 gain.linearRampToValueAtTime(p,t+.022);
 gain.linearRampToValueAtTime(.713*p,t+.683*d);
 gain.linearRampToValueAtTime(.401*p,t+d);
 gain.linearRampToValueAtTime(0,t+d+.079);
}

// A round vowel opening into an 'ah'. Stagger the breath and tuning of
// neighbouring singers a little so a unison still sounds like a group.
export function singer(s,n,t,p,d,side,cents){
 const {c,osc,level,gain}=player(s,n,t,d+.136,side,cents,'ooh');
 const mouth=c.createBiquadFilter(),nose=c.createBiquadFilter();
 mouth.type=nose.type='peaking';
 mouth.Q.value=3.24;mouth.gain.value=5.3;
 nose.Q.value=4.07;nose.gain.value=3.6;
 for(const [part,from,to] of [[mouth,412,794],[nose,918,1311]]){
   part.frequency.setValueAtTime(from,t);
   part.frequency.linearRampToValueAtTime(to,t+.52*d);
   part.frequency.linearRampToValueAtTime(from,t+d+.124);
 }
 osc.connect(mouth);mouth.connect(nose);nose.connect(level);
 bend(osc,t,d,127,17);
 gain.setValueAtTime(0,t);
 gain.linearRampToValueAtTime(p,t+min(.081,.41*d));
 gain.linearRampToValueAtTime(.853*p,t+d*.837);
 gain.linearRampToValueAtTime(0,t+d+.136);
}
