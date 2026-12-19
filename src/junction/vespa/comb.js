import {v,PI,TAU,cos,sin,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,steps,tube,terrace,pose,join,tile} from '../form.js';
import {amber,amberDark,chocolate} from './pendulum.js';
import {ink,pearl,honey,lemon,ice,coral,marine,gold,rose} from '../kit.js';
import {emblem} from '../symbols.js';

const warm=0xffcc36,dark=0x682139,brass=0xb74014;
export const sill=-2.771,pair=1.822;
const hex=(r,z=0)=>Array.from({length:6},(_,i)=>{
 const a=(i+.5)*TAU/6;
 return v(r*cos(a),r*sin(a),z);
});
function bevel(b,profile){
 let prev;
 for(const [r,z,c,f=.457] of profile){
   const row=hex(r,z);
   if(prev)b.band(prev,row,c,f);
   prev=row;
 }
}

// Both sides have a deep window recess with an inflated pane. The
// internal bevel narrows towards the traveller at the centre of the pod.
function port(b,glass){
 bevel(b,[
   [1.993,.472],[2.117,1.614,amberDark],[2.017,2.691,amber],
   [1.944,2.946,chocolate],[1.892,3.069,honey,-.683],
   [1.813,3.142,warm],[1.721,3.163,gold],[1.624,3.092,brass],
   [1.617,2.959,marine],[1.718,1.23,dark]
 ]);
 b.cap(hex(1.766,1.266),ink,.34);
 const R=hex(1.638,2.983);
 // A shallow convex dome softens the six-sided outline.
 const M=hex(1.113,3.142),N=hex(.578,3.21);
 glass.band(R,M,0xffc25c,.093);
 glass.band(M,N,0xffc25c,.093);
 glass.cap(N,0xffc25c,.093);
 for(let j=0;j<6;j++){
   const a=TAU*j/6,p=v(1.656*cos(a),1.656*sin(a),3.122);
   b.rod(p,place(p,0,0,.077),.082,lemon,7,-.557);
 }
}
function engine(b){
 // Luminous honeycomb port for the underside view.
 const at=t=>v(0,t,0);
 const ring=(a,h,r,k,c,f=.466)=>b.rod(at(a),at(a-h),r,c,6,f,k,false);
 ring(-5.917,.184,1.821,1.641,amberDark);
 ring(-6.081,.192,1.656,1.567,chocolate);
 ring(-6.246,.063,1.397,1.424,lemon,-.812);
 ring(-6.307,.035,1.211,1.198,marine);
 for(let i=-2;i<=2;i++){
   const p=at(-6.37),s=1.11-.171*Math.abs(i);
   b.block(place(p,0,0,.312*i),s,.117,.114,i%2?gold:ice,-.713);
 }
 for(const side of both){
   const p=v(0,-5.753,side*2.811);
   b.cyl(p,.426,.513,lemon,8,-.711,.822);
   b.cyl(place(p,0,-.256,0),.317,.267,amberDark,8,.418,.389);
 }
}

// Amber ribs describe one continuous capsule even on the freight cars.
export function capsule(){
 const b=new Shape();
 terrace(b,v(),6.933,9.071,2.943,[
   [-5.967,1.641,chocolate],[-5.894,.949,chocolate],[-5.713,.518,amber],
   [-5.677,.349,amberDark],[-5.532,.231,honey,-.748],[-5.261,.074,gold],
   [-5.043,.008,warm],[-4.908,0,amber],[-4.708,.061,chocolate],[-4.566,.128,amber],
   [-4.436,.183,amber]
 ],5);
 terrace(b,v(),6.676,9.126,2.937,[
   [-1.022,.389,marine],[-.922,.178,amberDark],[-.829,.019,honey,-.684],
   [-.656,0,warm],[-.241,.271,amber],[.073,.974,gold],[.19,1.457,chocolate]
 ],5);
 terrace(b,v(),3.449,8.647,1.691,[
   [-4.523,.117,chocolate],[-4.18,0,marine],[-1.224,0,chocolate],[-.914,.128,amberDark]
 ],4);
 for(const j of both){
   const p=v(0,sill,j*4.062);
   b.rod(p,place(p,0,0,.279*j),1.313,amber,14,.512,1.107);
   b.rod(place(p,0,0,.254*j),place(p,0,0,.339*j),1.017,chocolate,14,.529,.931);
   const badge=new Shape();
   emblem(badge,'hive',v(),.756);
   join(b,badge,pose(place(p,0,0,.364*j),j>0?0:PI));
   for(const k of both){
     const q=v(1.847*k,-4.844,3.041*j);
     tube(b,steps(13,t=>place(q,.344*k*sin(PI*t),4.296*t,.217*j*sin(t*PI))),
       .201,brass,.64,6,true);
   }
 }
 engine(b);
 return b;
}
export function portholes(){
 const b=new Shape(),g=new Shape(),metal=new Shape(),glass=new Shape();
 port(b,g);
 for(const j of both){
   for(const k of both){
     const m=pose(v(0,sill,k*pair),j*PI*.5);
     join(metal,b,m);join(glass,g,m);
   }
   baffle(metal,j);
 }
 return {metal,glass};
}
function baffle(b,j){
 const yaw=PI*.5*j;
 for(const k of both){
   const p=v(j*3.117,sill+1.479*k,0);
   tile(b,p,.983,.794,.657,.28,chocolate,.526,yaw,3);
   tile(b,place(p,.127*j,0,0),.662,.267,.295,.114,gold,.394,yaw,2);
 }
}

function cell(b,c,k){
 bevel(b,[
   [.921,.09],[.946,.448,chocolate],[.93,.61,amber],
   [.851,.689,gold],[.764,.699,honey,-.638],[.687,.564,brass]
 ]);
 const lid=hex(.716,.577);
 b.cap(lid,k?dark:ink,.38);
 if(!k)return;
 const top=hex(.462,.637);
 b.band(lid,top,c,.528);
 b.cap(top,c,-.491);
 b.rod(v(-.139,.228,.632),v(-.139,.228,.671),.139,pearl,6,-.644);
}
// Some cells of the baggage hold are empty. Amber cells glow through
// the cap, with pink dispatch lights on the express parcels.
export function parcels(){
 const b=new Shape();
 for(const j of both){
   const yaw=j*PI*.5;
   tile(b,v(j*2.778,sill,0),6.733,3.834,1.473,1.427,chocolate,.453,yaw,4);
   for(let row=-1;row<=1;row++){
     const n=row?3:4;
     for(let col=0;col<n;col++){
       const parcel=new Shape();
       const k=(col+9+row*2)%5;
       cell(parcel,[amberDark,rose,coral,gold,gold][k],k);
       const p=v(j*2.479,sill+row*1.364,(col-(n-1)*.5)*1.642);
       join(b,parcel,pose(p,yaw));
     }
   }
 }
 return b;
}
