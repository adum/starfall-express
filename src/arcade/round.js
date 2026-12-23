// The pickup times also clock the animation and the chip voices.
// A slow frame can skip an instant, never an award.
export const dots=Array.from({length:20},(_,i)=>(i+1)*.3);
export const creditTime=-2.1,keyTime=6.6;
export const checkpoints=[7.2,9,10.8,12.6,14.4];
export const blocks=[8.1,9.9,11.7,13.5];
export const coinOffsets=[-.57,-.3,0,.3,.57];
export const rocks=[15.12,15.9,16.65,17.55,18.3,18.93];
export const bugs=[16.32,16.92,17.22,17.84,18.12,18.59,19.17,19.48];
export const fireTime=hit=>hit-.342;
export const jackpot=22.5,record=19850,bonus=1500;
export const strikes=Array.from({length:10},(_,i)=>jackpot-(9-i)*.3);
export const reels=[strikes[8],strikes[5],strikes[2]];
export const boardAt=t=>t<7.2?0:t<14.4?1:2;
export const prizes=[
 ...dots.map(t=>[t,100]),[keyTime,500],
 ...blocks.map(t=>[t,500]),...blocks.flatMap(t=>coinOffsets.map(d=>[t+d,100])),
 ...rocks.map(t=>[t,250]),...bugs.map(t=>[t,250]),[jackpot,6000]
].sort((a,b)=>a[0]-b[0]);

export class Round{
 constructor(){
   this.reset();
 }
 reset(){
   this.coins=[Infinity,Infinity,Infinity];
   this.last=-Infinity;
 }
 // The game runs itself. A tap or a wave can fill the star for this
 // board once. Further waves still set off the special effects.
 boost(t){
   if(t< -3||t>=jackpot||t<this.last)return false;
   const j=boardAt(t);
   if(this.coins[j]<Infinity&&t-this.last<.735)return false;
   this.coins[j]=Math.min(t,this.coins[j]);
   this.last=t;
   return true;
 }
 score(t){
   let total=0;
   for(const [at,n] of prizes){
     if(at>t+.00001)break;
     total+=n;
   }
   for(const at of this.coins)if(t>=at)total+=bonus;
   return total;
 }
}
