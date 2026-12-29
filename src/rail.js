import {T,v,axisY,axisZ,sin,cos,sqrt,TAU,PI,abs,min,max,round,floor,clamp,smooth,mix,blend,tint,place,lerp,dir,cross,rng,hash} from './math.js';
import {Shape} from './shape.js';
import {valeSpan} from './voxel-line.js';
import {laundrySpan} from './laundry/line.js';
import {filamentSpan} from './petri/line.js';
import {gardenSpan} from './lanterns/line.js';
import {arcadeBed} from './arcade/line.js';
import {rackBed} from './mountain/viaduct.js';
import {dynamoBed} from './magitech/line.js';
import {libraryBed} from './library/line.js';
import {oilBed} from './oilfield/line.js';
import {pitProps} from './caverns/line.js';
import {causeway} from './jungle/line.js';
import {junctionSpan} from './junction/line.js';
import {deckClearance} from './junction/terminal/rails.js';
import {moonSpan} from './moon-line.js';
import {sunSpan} from './sun-line.js';
import {ashSpan} from './embers-line.js';
import {mawSpan} from './maw-line.js';
import {masonry} from './castle-light.js';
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
   let d=route.canyon?max(-159-i,i-465):i<0&&route.index!==0?-i:i-432;
   let air=route.skywhale||route.junction?1:route.canyon?smooth(-10,19,d):route.caverns?smooth(12,54,d):smooth(-34,17,d);
   // Light alone spans the last few metres of the flying switch.
   const lightWay=route.skywhale&&i>=-48&&i<474;
   if(!lightWay)tie(b,a,route.moon?1:air,i,rand);
   if(!lightWay)tie(b,route.frame(i+1),route.moon?1:air,i+1,rand);
   for(let s of signs){
     let x=.985*s;
     strip(b,a,c,x,-.077,.162,.164,blend(0xd0d7cd,0x82ecff,air),.77-air*1.58);
     strip(b,a,c,x,-.192,.259,.081,blend(0x583b38,0x326d9c,air),.47);
     if(air>.003){
       strip(b,a,c,s*1.46,-.448,.205,.215,navy,.56);
       strip(b,a,c,s*1.534,-.465,.095,.089,0x5ce6ff,-air);
     }
   }
   if(!lightWay&&d>2&&i%6===0){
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
 const finish=route.castle?masonry:0;
 const D=24,r=10.61,apex=-2.469,drop=8.46;
 // At Kingsmere the arches meet a climbing rail at each end. Keep the
 // piers plumb, with the spring line directly below the deck.
 function support(d){
   const frame=route.frame(s+d);
   if(!route.castle||Math.abs(frame.f.y)<.001)return frame;
   const {r,f,xyz}=frame;
   return {r,u:axisY,f:f.clone().setY(0).normalize(),xyz:(x,y)=>xyz(x,-1.136).addScaledVector(axisY,y+1.136)};
 }
 const loc=(d,x,y)=>support(d).xyz(x,y);
 // Slim piers with alternating voussoirs, hand-cut keystones, and a stepped cornice.
 const F=support(0);
 for(let k of signs){
   let x=2.127*k;
   let prev;
   for(let i=0;i<=16;i++){
     let a=i*PI/16,e=-cos(a),m=sin(a);
     let floorY=apex-drop*(1-m),w=D*.5+r*e;
     let pt=[loc(w,x,floorY),loc(w,x,-1.136),loc(w,x+.093*k,floorY),loc(w+e*.702,x+.093*k,floorY+m*.702)];
     if(prev){
       b.quad(prev[0],pt[0],pt[1],prev[1],tint(stone,rand(.955,1.02)),finish,null,edge);
       b.quad(prev[2],pt[2],pt[3],prev[3],tint(trim,rand(.76,.994)));
       if(k===1)b.quad(prev[0],pt[0],loc(w,-x,floorY),prev[4],tint(brown,.85));
     }
     pt.push(loc(w,-x,floorY));
     prev=pt;
   }
   b.quad(loc(0,x,-24),loc(1.4,x,-24),loc(1.4,x,-1.136),loc(0,x,-1.136),stone,finish);
   b.quad(loc(22.6,x,-24),loc(24,x,-24),loc(24,x,-1.136),loc(22.6,x,-1.136),stone,finish);
   b.bar(loc(12,x+.097*k,apex-.254),loc(12,x+.098*k,apex+.954),.995,.213,trim);
 }
 function abutment(frame,cap){
   const {u,r,f,xyz}=frame;
   const pier=(y,w,t,l,c)=>b.box(xyz(0,y),r.clone().multiplyScalar(.5*w),u.clone().multiplyScalar(t*.5),f.clone().multiplyScalar(-.5*l),c,finish);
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
 abutment(F,route.castle&&s===-48);
 if((route.bella&&s+D===432)||(route.castle&&s+D===480))abutment(support(D),true);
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
   if(route.skywhale){
     this.root=new T.Group();this.root.userData.mobile=true;root.add(this.root);
   }
 }
 *build(){
   for(let start=-480;start<1152;start+=48){
     let b=rails(this.route,start,start+48);
     let mesh=b.mesh(this.mat,this.root);
     // Keep the skywhale's light rails and the disappearing end of the
     // canyon launch ramp out of the shadow map.
     if(this.route.skywhale||(this.route.canyon&&start>=432))mesh.layers.set(1);
     // The orbital ramp fades in during launch. Its long shadow must
     // not be baked across the distant hills before the track is lit.
     if((this.route.mountain||this.route.canyon)&&(start< -96||start>=432))mesh.userData.mobile=true;
     if(this.route.junction)deckClearance(mesh);
     this.parts.push([start,start+48,mesh]);
     yield;
   }
   if(this.route.skywhale||this.route.canyon)return;
   let r=rng(this.route.index*153+3460);
   const extended=this.route.arcade||this.route.mountain||this.route.magitech||this.route.library||this.route.oilfield||this.route.caverns||this.route.laundry||this.route.jungle||this.route.junction||this.route.moon||this.route.sun||this.route.embers||this.route.maw||this.route.rumble||this.route.piano||this.route.reef||this.route.vale||this.route.squall||this.route.dunes||this.route.works;
   const first=this.route.petri||this.route.lanterns?-144:extended?-96:this.route.castle||this.route.index===0?-48:0;
   for(let start=first;start<(this.route.castle?480:432);start+=48){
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
       }else if(this.route.laundry)laundrySpan(b,this.route,s,strip);
       else if(this.route.petri)filamentSpan(b,this.route,s);
       else if(this.route.lanterns)gardenSpan(b,this.route,s,strip);
       else if(this.route.arcade)arcadeBed(b,this.route,s,strip);
       else if(this.route.mountain)rackBed(b,this.route,s,strip);
       else if(this.route.magitech)dynamoBed(b,this.route,s,strip);
       else if(this.route.library)libraryBed(b,this.route,s,strip);
       else if(this.route.oilfield)oilBed(b,this.route,s,strip,r);
       else if(this.route.caverns)pitProps(b,this.route,s,strip);
       else if(this.route.jungle)causeway(b,this.route,s,strip,r);
       else if(this.route.junction)junctionSpan(b,this.route,s,strip);
       else if(this.route.moon)moonSpan(b,this.route,s,strip);
       else if(this.route.sun)sunSpan(b,this.route,s,strip);
       else if(this.route.embers)ashSpan(b,this.route,s,strip);
       else if(this.route.castle)arch(b,this.route,s,0,r);
       else if(this.route.maw)mawSpan(b,this.route,s,strip);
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
     const mesh=b.mesh(this.mat,this.root);
     if(this.route.junction)deckClearance(mesh);
     this.parts.push([start,start+48,mesh]);
     yield;
   }
 }
 update(s,ferry){
   if(ferry){
     this.root.position.set(0,ferry.dy,ferry.dz);
     this.root.rotation.x=ferry.pitch;
   }
   // Both turns of the mountain line share one field of view.
   const loop=this.route.mountain&&s> -315&&s<647;
   const behind=this.route.skywhale?175:this.route.arcade||this.route.magitech||this.route.library||this.route.oilfield||this.route.caverns||this.route.laundry||this.route.jungle||this.route.junction||this.route.moon||this.route.sun||this.route.embers||this.route.maw||this.route.castle?96:34;
   for(let [a,b,m] of this.parts)m.visible=(loop&&b> -224&&a<624)||b>s-behind&&a<s+382;
 }
}
