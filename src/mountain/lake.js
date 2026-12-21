import {v,PI,cos,sin,tint,lerp,rng} from '../math.js';
import {Shape} from '../shape.js';
import {waterline,ground} from './valley.js';
import {polar} from './line.js';
import {chalet} from './chalets.js';
import {fir} from './grove.js';
import {site,terrace,fence,flowers} from './terrace.js';

const signs=[-1,1],white=0xfff8da,umber=0x764433,blue=0x154867,red=0xd82c1e;
function pier(b){
 const at=site(4.24,82.82,-29.236);
 const path=(x,t)=>at(x,10.201*t,-4.143-t*8.364);
 for(const k of signs){
   const pt=(x,z)=>at(k*(5.488+x),0,z);
   b.bar(pt(0,-9.587),pt(0,5.539),1.988,.436,umber);
   for(let i=0;i<6;i++){
     const z=5-i*2.73;
     b.cyl(pt(.895,z),.173,6.116,umber,7);
     b.cyl(pt(.895,z),.219,.33,white,7);
   }
   b.bar(path(k*1.386,0),path(k*1.386,1),.256,.587,blue);
 }
 for(let j=0;j<=31;j++)b.block(path(0,j/31),.389,.363,2.669,tint(umber,1+.151*sin(j*.72)),.034,4.24);
}

function sloop(){
 const b=new Shape();
 b.orb(v(0,.074),.978,.714,3.513,blue,12,5,.213);
 b.orb(v(0,.453),1.057,.426,3.283,white,11,5,.21);
 b.orb(v(0,.643),.85,.319,2.86,umber,10,4);
 b.cyl(v(0,4.47),.073,8.111,umber,6);
 for(const k of signs){
   const foot=v(.184,1.161,2.731*k);
   const peak=v(0,k===1?8.014:6.077);
   const base=v(0,1.14,.084*k);
   const sail=x=>{
     const p=lerp(base,peak,x),q=lerp(foot,peak,x);
     const m=lerp(p,q,.457);m.x+=.538*(1-x);
     return [p,m,q];
   };
   for(let j=0;j<7;j++){
     const a=sail(j/7),c=sail((j+1)/7);
     for(let i=0;i<2;i++){
       const paint=k>0&&j===4?red:white;
       if(j===6)b.tri(a[i],a[i+1],peak,paint);
       else b.quad(a[i],a[i+1],c[i+1],c[i],paint);
     }
   }
   b.tri(v(.61*k,.176,1.714),v(1.932*k,.139,6.67),v(.735*k,.145,3.714),0x97dada,-.333);
 }
 b.tri(v(0,8),v(0,8.586),v(0,8.121,1.779),red);
 return b;
}

const courses=[[.173,81,.012],[.866,83,-.011],[2.31,88,.009],[2.738,77,-.012],
 [3.31,83,.009],[5.371,75,-.013],[5.395,87,-.01]];
export function* lakeside(land){
 const rand=rng(7314+land.seed),b=new Shape();
 pier(b);
 // A farm in the saddle, then the cottages above the jetty.
 for(const [a,r,k,id] of [[3.263,44.981,.799,3],[4.131,67,.971,2],[4.366,67.828,.969,3],
   [4.496,72.14,1.03,0],[4.443,61.47,.934,1],[4.101,54.72,.912,4],[4.482,50.1,.813,3]]){
   const pt=site(a,r,ground(a,r)+1.151);
   terrace(b,pt,4.22,3.993,rand);
   fence(b,pt,-3.24,3.24,3.716);
   land.put('house'+id,()=>chalet(id),pt(0),k,a+PI/2+(a<4?-.593:rand(-.278,.272)));
   for(const sign of signs){
     flowers(land,pt(sign*2,.073,3.582),a+PI*.5,id,.94);
     fir(land,pt(3.437*sign,-.077,-.3),rand(3.72,5.848),rand.pick([0,1,2,3]));
   }
   yield;
 }
 for(let j=0;j<18;j++){
   const a=3.245+rand.sign()*rand(.118,.212);
   const r=rand(42.2,50.65);
   fir(land,polar(a,r,ground(a,r)-.632),rand(2.36,6.121),rand.pick([0,0,1,2]));
 }
 // Tiny settlements across the water sit on gentler patches of turf.
 for(const angle of [.18,1.116,1.891,2.424,3.46,4.287,5.473,6.12]){
   const r0=rand(129,159),taken=[];
   for(let i=0;i<31&&taken.length<9;i++){
     const r=r0+rand(-18,12),a=angle+rand(-.161,.168);
     const y=ground(a,r);
     if(y<waterline+3.171||y>21)continue;
     if(Math.abs(ground(a,r+2)-ground(a,r-2))>3.1||Math.abs(ground(a+.017,r)-ground(a-.017,r))>3.6)continue;
     const p=polar(a,r,y+.127);
     if(taken.some(q=>q.distanceTo(p)<8.614))continue;
     taken.push(p);
     const id=rand.int(0,4);
     land.put('croft'+id,()=>chalet(id,false,true),p,rand(.548,1.008),a+rand(-.441,.437));
   }
   yield;
 }
 b.mesh(land.view.surface,land.ground);
 const cast=land.cast,boats=cast.piece(sloop,courses.length);
 cast.callbacks.push(({age})=>{
   let j=0;
   for(const [a,r,speed] of courses){
     const t=a+(age-11)*speed;
     const p=polar(t,r,waterline+.09*sin(j+age*2.316));
     cast.stamp(boats,null,p,t+(speed<0?PI:0),.919+.132*cos(j),.022*sin(age*1.32+j),.146+.056*sin(age+j));
     j++;
   }
 });
}
