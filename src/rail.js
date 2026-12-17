import {T,v,axisY,axisZ,sin,cos,sqrt,TAU,PI,abs,min,max,round,floor,clamp,smooth,mix,blend,tint,place,lerp,dir,cross,rng,hash} from './math.js';
import {Shape} from './shape.js';
import {valeSpan} from './voxel-line.js';
import {mawSpan} from './maw-line.js';
import {rumbleSpan} from './rumble-line.js';
import {pianoSpan} from './piano-line.js';
import {reefSpan} from './reef-line.js';
import {galeSpan} from './gale-line.js';
import {duneSpan} from './dune-line.js';
import {millSpan} from './works-road.js';
import {ironWay} from './wick-iron.js';
import {saltSpan} from './saltrail.js';
import {metroSpan} from './metrosill.js';
import {alienSpan} from './span.js';
import {truss,filigree} from './trestle.js';
import {paint} from './stock.js';
import {biomeAt} from './line.js';
import {LEG} from './track.js';
const {gold,red,bronze,sun,silk,navy,steel,dark,ivory,ink}=paint;
const signs=[-1,1];
function tie(b,f,air,i,rnd){
 const loc=f.xyz;
 const color=blend(rnd.pick([0x74402e,0x743c2e,0x995035,0x935337]),0x344765,air);
 const width=1.782+air*.25;
 b.box(loc(0,-.337),f.r.clone().multiplyScalar(width),f.u.clone().multiplyScalar(.105),f.f.clone().multiplyScalar(-.162),color,.12+air*.32);
 for(let k of signs){
   let p=k*1.222;
   b.box(loc(p,-.216),f.r.clone().multiplyScalar(.079),f.u.clone().multiplyScalar(.041),f.f.clone().multiplyScalar(-.091),air>.42?0x76eaff:steel,.45-air*1.37);
 }
 if(air>.05){
   for(let k of signs){
     let x=(width-.148)*k;
     b.box(loc(x,-.312),f.r.clone().multiplyScalar(.082),f.u.clone().multiplyScalar(.126),f.f.clone().multiplyScalar(-.175),i%3===0?sun:0x4dc7fe,-air);
   }
 }
}
function strip(b,a,c,x,y,w,h,color,finish=.2,caps=false){
 const path=f=>[f.xyz(x-w*.5,y-h*.5),f.xyz(x-w*.5,y+h*.5),f.xyz(x+w*.5,y+h*.5),f.xyz(x+w*.5,y-h*.5)];
 let A=path(a),B=path(c);
 b.band(A,B,color,finish);
 if(caps){b.cap(A,color,finish,true);b.cap(B,color,finish)}
}
function rails(route,start,end){
 const b=new Shape(),rand=rng(start*57+92);
 for(let i=start;i<end;i+=2){
   let a=route.frame(i),c=route.frame(i+2);
   let d=i<0&&route.index!==0?-i:i-432;
   let air=smooth(-34,17,d);
   tie(b,a,air,i,rand);
   tie(b,route.frame(i+1),air,i+1,rand);
   for(let s of signs){
     let x=.985*s;
     strip(b,a,c,x,-.077,.162,.164,blend(0xd0d7cd,0x82ecff,air),.77-air*1.58);
     strip(b,a,c,x,-.192,.259,.081,blend(0x583b38,0x326d9c,air),.47);
     if(air>.003){
       strip(b,a,c,s*1.46,-.448,.205,.215,navy,.56);
       strip(b,a,c,s*1.534,-.465,.095,.089,0x5ce6ff,-air);
     }
   }
   if(d>2&&i%6===0){
     let f=route.frame(i+1);
     for(let k of signs){
       b.bar(f.xyz(0,-1.185),a.xyz(k*1.606,-.36),.19,.161,bronze,.69);
       b.bar(f.xyz(0,-1.185),c.xyz(k*1.606,-.36),.19,.161,gold,.63);
     }
     b.bar(f.xyz(-.66,-.793),f.xyz(.66,-.793),.22,.083,0x42cfee,-.75);
   }
 }
 return b;
}
function stoneColors(id){
 return [
 [0xd99c65,0xf9d299,0x9f6149,0x7b4844,0x624246],
 [0xb65a39,0xf99955,0x85392d,0x592a32,0x552e2d],
 [0x525481,0x9cc4b1,0x3f355e,0x251f44,0x192d4b],
 [0xb5a394,0xdadbe8,0x80767e,0x4c465f,0x443f59],
 [0x9f5347,0xefad78,0x6b3540,0x572e39,0x46283b],
 [0x372238,0xe68a38,0x7d4142,0x261529,0x2b1c31]
 ][id];
}
function arch(b,route,s,id,rand){
 const [stone,trim,edge,brown,bed]=stoneColors(id);
 const D=24,r=10.61,apex=-2.469,drop=8.46;
 const loc=(d,x,y)=>route.frame(s+d).xyz(x,y);
 // Slim piers with alternating voussoirs, hand-cut keystones, and a stepped cornice.
 let F=route.frame(s);
 for(let k of signs){
   let x=2.127*k;
   let prev;
   for(let i=0;i<=16;i++){
     let a=i*PI/16,e=-cos(a),m=sin(a);
     let floorY=apex-drop*(1-m),w=D*.5+r*e;
     let pt=[loc(w,x,floorY),loc(w,x,-1.136),loc(w,x+.093*k,floorY),loc(w+e*.702,x+.093*k,floorY+m*.702)];
     if(prev){
       b.quad(prev[0],pt[0],pt[1],prev[1],tint(stone,rand(.955,1.02)),0,null,edge);
       b.quad(prev[2],pt[2],pt[3],prev[3],tint(trim,rand(.76,.994)));
       if(k===1)b.quad(prev[0],pt[0],loc(w,-x,floorY),prev[4],tint(brown,.85));
     }
     pt.push(loc(w,-x,floorY));
     prev=pt;
   }
   b.quad(loc(0,x,-24),loc(1.4,x,-24),loc(1.4,x,-1.136),loc(0,x,-1.136),stone);
   b.quad(loc(22.6,x,-24),loc(24,x,-24),loc(24,x,-1.136),loc(22.6,x,-1.136),stone);
   b.bar(loc(12,x+.097*k,apex-.254),loc(12,x+.098*k,apex+.954),.995,.213,trim);
 }
 function abutment(frame,cap){
   const {u,r,f,xyz}=frame;
   const pier=(y,w,t,l,c)=>b.box(xyz(0,y),r.clone().multiplyScalar(.5*w),u.clone().multiplyScalar(t*.5),f.clone().multiplyScalar(-.5*l),c);
   pier(-12.5,4.61,22.5,2.866,stone);
   pier(-8.633,4.978,.346,3.18,trim);
   pier(-8.933,4.778,.284,3.003,edge);
   pier(-11.956,5.148,2.356,3.463,brown);
   pier(-10.917,5.273,.295,3.589,trim);
   pier(-1.615,4.966,.61,3.625,edge);
   if(cap){
     pier(-.832,5.111,.876,3.307,trim);
     pier(-.633,5.21,.214,3.362,bronze);
     for(let k of signs){
       const p=xyz(k*2.38,-.454);
       b.cyl(place(p,0,.311,0),.261,.648,navy,9,.38,.216);
       b.cyl(place(p,0,.609,0),.284,.154,gold,9,.46);
       b.orb(place(p,0,.842,0),.207,.248,.207,0x84ffff,10,6,-.99);
     }
   }
 }
 abutment(F,false);
 if(route.bella&&s+D===432)abutment(route.frame(s+D),true);
 for(let i=0;i<24;i+=2){
   const a=route.frame(s+i),c=route.frame(s+i+2);
   strip(b,a,c,0,-.92,4.51,1.024,edge);
   strip(b,a,c,0,-.494,4.05,.094,rand.pick([bed,tint(bed,1.04)]));
   for(let k of signs){
     strip(b,a,c,2.207*k,-.412,.477,.235,id===3?0xe3e8f0:tint(trim,rand(.82,1.017)));
     strip(b,a,c,2.268*k,-1.125,.20,.238,brown);
     strip(b,a,c,2.27*k,-1.313,.269,.165,stone);
     strip(b,a,c,2.201*k,.127,.065,.065,dark,.46);
     if(i%4===0){
       b.rod(a.xyz(k*2.202,-.38),a.xyz(k*2.202,.202),.06,navy,6,.51);
       b.rod(a.xyz(k*2.202,.19),a.xyz(k*2.202,.253),.083,gold,7,.61);
     }
   }
 }
 // Keep the marker caps below the swing arms and brake gear.
 for(let k of signs){
   let p=F.xyz(k*2.311,-.48);
   b.cyl(place(p,0,.142,0),.218,.491,bronze,8,.31,.144);
   b.cyl(place(p,0,.427,0),.17,.12,navy,8,.39);
   b.cyl(place(p,0,.602,0),.115,.289,id===2?0x64fff0:0xffbe45,8,-.87);
   b.cyl(place(p,0,.774,0),.18,.116,navy,8,.41,.079);
   b.orb(place(p,0,.866,0),.079,.076,.079,gold,6,4,.42);
 }
}
export class Railway {
 constructor(route,view,root){
   this.route=route;this.parts=[];this.root=root;this.mat=view.rail;
 }
 *build(){
   for(let start=-480;start<1152;start+=48){
     let b=rails(this.route,start,start+48);
     let mesh=b.mesh(this.mat,this.root);
     this.parts.push([start,start+48,mesh]);
     yield;
   }
   let r=rng(this.route.index*153+3460);
   for(let start=this.route.maw||this.route.rumble||this.route.piano||this.route.reef||this.route.vale||this.route.squall||this.route.dunes||this.route.works?-96:this.route.index===0?-48:0;start<432;start+=48){
     const b=new Shape();
     const i=biomeAt(this.route.index);
     for(let s of [start,start+24]){
       if(this.route.blizzard){
         for(let d=0;d<24;d+=2)strip(b,this.route.frame(s+d),this.route.frame(s+d+2),0,-.66,3.76,.487,0x354768,.33);
       }else if(this.route.station){
         for(let d=0;d<24;d+=2){
           const a=this.route.frame(s+d),q=this.route.frame(s+d+2);
           strip(b,a,q,0,-.726,5.665,.562,0x3b3032,.314);
           for(let k of [-1,1]){
             strip(b,a,q,2.377*k,-.461,.194,.241,0x80512c,.519);
             strip(b,a,q,2.373*k,-.319,.083,.079,0xcb8842,.647);
           }
         }
       }else if(this.route.maw)mawSpan(b,this.route,s,strip);
       else if(this.route.rumble)rumbleSpan(b,this.route,s,strip);
       else if(this.route.piano)pianoSpan(b,this.route,s,strip);
       else if(this.route.reef)reefSpan(b,this.route,s,strip);
       else if(this.route.vale)valeSpan(b,this.route,s,strip);
       else if(this.route.squall)galeSpan(b,this.route,s,strip);
       else if(this.route.dunes)duneSpan(b,this.route,s,strip);
         else if(this.route.works)millSpan(b,this.route,s,strip,r);
       else if(this.route.sewer)ironWay(b,this.route,s,strip,r);
       else if(this.route.atlantic)saltSpan(b,this.route,s,strip,r);
       else if(this.route.city)metroSpan(b,this.route,s,strip);
       else if(i>=6)alienSpan(b,this.route,s,i,strip);
       else if(i===1||i===3||i===5)truss(b,this.route,s,i,r,strip);
       else{
         arch(b,this.route,s,i,r);
         if(i===2||i===4)filigree(b,this.route,s,i);
       }
     }
     this.parts.push([start,start+48,b.mesh(this.mat,this.root)]);
     yield;
   }
 }
 update(s){
   const behind=this.route.maw?96:34;
   for(let [a,b,m] of this.parts)m.visible=b>s-behind&&a<s+382;
 }
}
