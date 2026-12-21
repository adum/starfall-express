import {v,PI,sin,turn,place,rng,fract,mix} from '../math.js';
import {Shape} from '../shape.js';
import {polar,climb,azimuth,radiusAt} from './line.js';
import {ground} from './valley.js';
import {site,terrace,flowers,fence} from './terrace.js';
import {chalet,clockTower} from './chalets.js';
import {fir} from './grove.js';

const hamlet=[
 // Position along the line, rise from the track, scale, style
 [9.4,1.343,1.057,0],[20.9,2.14,.96,2],
 [32.1,1.251,1.062,1],[44.78,2.13,1,-1],
 [58.56,2.72,.843,3],[70.6,1.673,1.069,4],[83.163,1.38,.951,0]
];
export function* village(land){
 const rand=rng(land.seed+1764);
 const b=new Shape(),smoke=[];
 let last;
 for(const [s,h,scale,id] of hamlet){
   const a=azimuth(s),y=climb*s+h;
   const pt=site(a,radiusAt(s)-8.948,y);
   if(last)steps(b,last,{s,y});
   last={s,y};
   const w=id<0?5.98:5.24;
   terrace(b,pt,w,5.063,rand);
   const z=id<0?-.092:rand(-.742,.087);
   const angle=a+PI/2+rand(-.231,.103);
   if(id<0)land.put('tower',clockTower,pt(0,0,z),scale,angle);
   else{
     land.put('house'+id,()=>chalet(id),pt(0,0,z),scale,angle);
     if(id!==1)smoke.push(pt(0,0,z).add(turn(v(1.296,id%2?7.41:7.04,-.56),angle).multiplyScalar(scale)));
   }
   const n=id<0?3:id%2===0?2:1;
   for(let j=0;j<n;j++){
     const side=j===2?1.72:j===1?-.673:.624;
     land.hikers.push({s,id:(id+2+j)%4,a:a+PI/2-.47,p:pt(side,.009,4.036),k:j===1?.726:.91});
   }
   fence(b,pt,-w*.772,-.982,4.832);
   fence(b,pt,1.017,w*.746,4.832);
   for(const side of [-1,1]){
     fir(land,pt((w-.96)*side,-.121,rand(-3.82,.882)),rand(3.617,8.1),rand.pick([0,0,1,2,3]));
     for(let i=0;i<3;i++){
       const p=pt(side*(1.47+i*1.211),.026,rand(4.14,4.817));
       flowers(land,p,a+PI*.5,rand.pick([0,0,1,2,3,4]),rand(.672,1.224));
     }
   }
   yield;
 }
 b.mesh(land.view.surface,land.ground);
 land.chimneys=smoke;
}

export function chimneys(land,state,steam){
 const {t,high}=state;
 if(state.age>19)return;
 for(const p of land.chimneys)for(let j=0;j<7;j++){
   const n=fract(j*.143+p.z),k=fract(n+t*.317);
   const q=v(p.x+k*(1.69+.491*sin(t+n*8)),p.y+k*5.476,p.z+k*.717);
   const d=.521+2*k;
   steam.add(q,d,d*1.09,0xffeada,.327*(1-high)*sin(PI*k),n);
 }
}

// Steps on the outside of the retaining wall meet a small landing at
// each door. Follow the curvature so none of them foul the gauge.
function steps(b,a,c){
 const n=Math.ceil((c.y-a.y)/.217);
 const pt=(t,offset=0)=>{
   const s=mix(a.s+1.05,c.s-1.05,t);
   return polar(azimuth(s),radiusAt(s)-3.438+offset,mix(a.y,c.y,t));
 };
 for(let i=0;i<n;i++){
   const s=mix(a.s+1.05,c.s-1.05,(i+.5)/n);
   const p=pt((i+.5)/n);
   b.block(place(p,0,-.148,0),1.021,.341,(c.s-a.s-2.09)/n+.018,i%2?0xa88469:0xbb956e,.082,azimuth(s));
 }
 const count=Math.ceil(n/4);
 for(let j=0;j<=count;j++){
   const p=pt(j/count,.482);
   b.cyl(place(p,0,.394,0),.059,.951,0x453537,5);
   if(j<count)b.bar(place(p,0,.829,0),place(pt((j+1)/count,.482),0,.829,0),.087,.079,0x633124);
 }
}
