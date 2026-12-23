import {windowed,TAU,cos,sin,hash} from '../math.js';
import {cyan,white,gold,pink,sun} from './art.js';

const prizeColors=[white,sun,gold,cyan,pink];
export function burst(sprites,p,dt,life=.51,radius=2.9,inks=prizeColors,n=9){
 if(dt<0||dt>=life)return;
 const t=dt/life;
 for(let j=0;j<n;j++){
   const a=TAU*j/n+.18*sin(j*83);
   const d=radius*(.68+hash(j,461)*.64)*(1-(1-t)**2);
   const q=p.clone().addScaledVector(sprites.x,d*cos(a)).addScaledVector(sprites.y,d*sin(a)-1.4*t*t);
   const big=j%3===0;
   sprites.put(big?'spark':'dot',q,(big?.123:.46)*(1.135-t),0,1,inks[j%inks.length]);
 }
}

export function popup(sprites,p,value,dt,color=gold,k=.227,life=.76){
 if(dt<0||dt>=life)return;
 const t=dt/life;
 const size=k*windowed(0,.119,.641,.992,t);
 if(!size)return;
 const label='+'+value;
 for(let j=0;j<label.length;j++){
   const q=p.clone().addScaledVector(sprites.x,(j-(label.length-1)/2)*7*size)
     .addScaledVector(sprites.y,2.46+t*(7.36-3.837*t));
   sprites.put(label[j],q,size,0,1,color);
 }
}

// A single burst spreads from Zip. The ring is built of large square
// pixels, each fragment travelling in the plane of the current camera.
export function boost(land,p,t,wave){
 const game=land.round,s=land.sprites;
 if(wave<0||wave>1.408)return;
 const a=windowed(0,.09,.513,1.14,wave);
 if(a){
   const n=40,d=1.31+wave*24.91;
   for(let j=0;j<n;j++){
     const r=j*TAU/n+wave*.61;
     const q=p.clone().addScaledVector(s.x,d*cos(r)).addScaledVector(s.y,d*sin(r));
     const c=prizeColors[(j+Math.floor(wave*8))%prizeColors.length];
     s.put(j%4?'dot':'spark',q,a*(j%4?.489:.21),0,1,c);
   }
 }
 if(t>=0&&wave<.59&&game.coins.includes(game.last)){
   const q=p.clone().project(land.view.camera);
   if(q.z<1)land.starFrom=q;
 }
}
