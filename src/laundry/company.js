import {sin,cos,PI,TAU,mix,smooth,windowed,mod,hash} from '../math.js';
import {lineHeight} from './lines.js';
import {beats} from './lettering.js';

// The four work stations overlap by a few metres. The last little star
// at each station is the first one to appear at the next.
export const crew=[
 {name:'mallow',x:-15,d:80,w:1.068},{name:'wringer',x:15,d:168,w:1.09},
 {name:'hare',x:-13,d:255,w:.946},{name:'owl',x:16,d:346,w:1.24}
];
export function company(stage){
 for(const [i,role] of crew.entries()){
   const {d,x,w}=role;
   if(d<stage.s-57||d>stage.s+184)continue;
   const {t,wave}=stage;
   const phase=[t*4.71,t*3.76,t*2.48+1,t*3.032][i],angle=sin(phase),bob=cos(phase);
   const point=(dx,y)=>[x+dx*w,y*w];
   function art(key,dx,y,z,width,h,a=0,px=.5,py=.5,flip=false){
     stage.card(key,...point(dx,y),d-z*w,width*w,h?h*w:undefined,a,1,px,py,flip);
   }
   const headY=14.13+(i===2?1.71:0)+.51*bob+wave*.97;
   const lean=.54*angle;
   const collar=6.7+(i===2?1.9:0);
   const tilt=.069*angle+.056*wave;
   function arm(k,X,Y,z,pointing=0){
     const dx=k*5.163;
     const x1=dx+lean,y1=collar+2.517+.486*bob;
     const elbow=dx+k*(2.29+.38*sin(phase));
     const h=(y1+Y)*.5-2.23;
     stage.link('sleeve'+i,...point(x1,y1),...point(elbow,h),d-.27*w,4.51*w,.97,1.86*w);
     stage.link('sleeve'+i,...point(elbow,h),...point(X,Y),d-z*w,3.71*w,1,1.97*w);
     art('paw'+i,X,Y,z+.15,3.786,3.82,pointing,.5,.45,k<0);
   }
   art('shirt'+i,0,collar,0,13.72,16.93,tilt*.61);
   if(i===2)for(const k of [-1,1]){
     const flop=k*(.348+.126*sin(phase+k))+.14*wave;
     art('ear',lean-k*2.083,headY+2.81,.12,3.636,10.23,flop,.5,.943,k>0);
   }
   const blink=mod(t-[2.211,7.114,11.762,17.472][i],2.949)<(i===2?.347:.158);
   art(role.name+(blink?'Shut':''),lean,headY,.376,i===3?15.74:13.338,0,tilt);
   stage.mark(...point(lean,headY),d-.32,6.41*w);
   stage.mark(...point(0,collar),d-.47,6.6*w);
   if(!i){
     const dip=5.78+1.79*angle+.703*wave;
     art('board',2.068,5.18,.63,6.618,8.232,-.216);
     art('star'+(angle>.587?1:2),.32,dip,.932,6.382,5.978,-.275*angle);
     arm(-1,-2.5,dip-.37,1.18,.468);
     arm(1,3.25,dip+.268,1.21,-.41);
     art('foam',-.181,3.658,1.6,18.168,4.653,.058*angle);
     art('tub',0,-.329,1.892,20.284,9.724,.018*bob);
     for(let j=0;j<37;j++){
       const age=mod(t*(.397+.34*hash(j,14))+hash(j,8),1);
       const h=age*11.287;
       const X=(j%2?1:-1)*(2+4.7*hash(j,15)+age*5.6)+1.41*sin(h*.56);
       const size=(.47+1.424*hash(j,16))*(1-.5*age)*windowed(0,.079,.812,.986,age);
       if(size>.061)art('bubble',X,3.21+h,j%3===0?.16:2.183+1.1*age,size,size,.54*angle);
     }
   }else if(i===1){
     art('wringerBase',-.02,1.931,.827,17.457,12.27);
     for(const k of [-1,1])art('roller',0,4.127+k*1.442,1.077,11.793,3.18,.037*k*bob);
     // A star goes into the rolls point-first. Its two tips fold out
     // again as soon as its middle has cleared the gap.
     for(let j=0;j<3;j++){
       const u=mod(t*.43+j/3,1),b=windowed(.14,.267,.32,.471,u);
       const up=smooth(.279,.943,u),size=4.46*windowed(0,.141,.833,1,u);
       if(size>.026){
         const dx=-1.96-10.2*up-1.809*sin(PI*up);
         const y=9.37-5.21*smooth(.02,.251,u)+14.13*up;
         art('star'+(b>.4?1:u<.31?2:0),dx,y,u<.224?.715:1.247,size*(1+.31*b),size*(1-.777*b),-.452+.537*b+up*4.781);
       }
     }
     art('wheel',6.34,4.481,1.388,6.76,6.76,-phase);
     arm(1,6.34+2.76*angle,4.481+2.76*bob,1.66,-.412);
     arm(-1,-5.591,7.48+.441*bob+2.076*wave,1.56,.573);
   }else if(i===2){
     // The right hand carries a star up to the line, then lets go.
     // Its top point stays fixed to the moving peg as the star swings.
     const dt=t-beats[2],lift=smooth(-1.147,-.033,dt),release=smooth(.066,.992,dt);
     const peg=-5.341,height=lineHeight(t,d,20.5,peg);
     const swing=mix(.257*angle,-.358*sin(4.986*dt)*Math.exp(-Math.max(0,dt)*.728),lift);
     const pin=mix(-7.817+.32*angle,peg,lift);
     const y=mix(12.992+.571*bob,height+.093,lift);
     const size=4.777,X=pin+size*.442*sin(swing),Y=y-size*.439*cos(swing);
     arm(1,mix((X-x)/w+.814,6.174+.38*angle,release),mix(Y/w-1.352,9.717+.47*bob,release),.965,2.82);
     arm(-1,-4.98,7.62+.49*bob,1.04,.147);
     stage.star(X,Y,d-1.28,size,swing,dt>.136?1:0);
     const clip=smooth(-.248,-.002,dt);
     if(clip>.001)stage.card('peg',peg,height+1.481-1.141*clip,d-1.423,1.083*clip,2.26*clip,.27-.477*clip);
   }else{
     const squeeze=(1-angle)*.5;
     const height=10.72-5.017*squeeze;
     art('bellows',-.847,5.077,1.287,17.367,height,-.145);
     arm(1,5.161,4.2+height*.351,1.45,.727);
     arm(-1,-4.165,5.217-height*.136,1.45,-.42);
     for(let j=0;j<20;j++){
       const u=mod((phase-PI*.613)/TAU-.416*hash(j,43)+j%2,2)*.5;
       const size=(.82+2.26*hash(j,65))*windowed(.003,.097,.658,.916,u);
       if(size<.018)continue;
       const dx=-9.3-u*(17+hash(j,11)*41);
       const y=6.432+u*(.9+27*hash(j,63))+u*u*39.4;
       const drift=1.29+u*(16*hash(j,81)+5.32);
       stage.star(...point(dx,y),d-drift*w,size*w,cos(u*26+j)*.388,j%4===1?1:0);
     }
   }
 }
}
