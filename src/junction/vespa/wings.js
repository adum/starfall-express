import {v,PI,cos,sin,place,smooth,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,arc,steps,tube,skin,pose} from '../form.js';
import {honey,gold,lemon,ice,turquoise,marine} from '../kit.js';

function foil(side,rear){
 const spars=new Shape(),membrane=new Shape();
 const p=(x,y,z)=>v(x*side,y,z);
 const end=rear?p(6.574,-.614,-5.809):p(9.264,.472,-1.947);
 const leading=rear?
    arc(p(.031,-.12,-.571),p(3.621,.122,-1.678),p(8.409,.051,-2.773),end):
    arc(p(0,.046,.063),p(4.816,.497,2.73),p(10.981,.491,.746),end);
 const trailing=rear?
    arc(p(.063,-.297,-.948),p(.761,-.334,-3.317),p(5.223,-.813,-7.074),end):
    arc(p(0,-.121,-.574),p(4.014,-.251,-1.832),p(7.841,.064,-4.093),end);
 const at=(u,t)=>{
   const q=leading(t).lerp(trailing(t),u);
   q.y+=.446*sin(t*PI)*sin(u*PI);
   return q;
 };
 // Two faces of the same film, wound in opposite directions. The veins
 // share endpoints on this cambered surface as it changes incidence.
 for(const face of both)skin(membrane,6,17,(u,t)=>at(face>0?u:1-u,t),rear?0x31c9ef:0x65f7fa,-.514);
 tube(spars,steps(19,leading),t=>.061+.127*(1-t),rear?honey:gold,.572,7,true);
 tube(spars,steps(19,trailing),t=>.052+.081*(1-t),ice,-.623,6);
 const rib=t=>.526-.277*sin(t*PI);
 tube(spars,steps(18,t=>at(rib(t),t)),t=>.037+.05*(1-t),lemon,-.732,5);
 for(let i=0;i<4;i++){
   const a=.129+i*.173;
   const top=t=>at(rib(a)*(1-t)+t,a+.211*t);
   tube(spars,steps(6,top),.052,honey,-.59,5);
   if(i===1||i===2)tube(spars,steps(5,t=>at(rib(a)*(1-t),a+.121*t)),.044,ice,-.58,5);
 }
 const root=p(.027,-.025,-.413);
 spars.rod(root,place(root,.677*side,.019,-.061),.49,marine,11,.52,.527);
 spars.orb(place(root,.517*side,0,-.076),.332,.468,.491,turquoise,10,6,-.562);
 spars.orb(end,.187,.179,.182,lemon,8,5,-.731);
 return {spars,membrane,end};
}

export const wingBeat=t=>16.76*t+.517*sin(2.411*t);
export function wings(station){
 const {batch}=station;
 const pairs=[];
 for(const side of both){
   for(const rear of [false,true]){
     const {spars,membrane,end}=foil(side,rear);
     const anchor=v(2.761*side,rear?-1.41:-1.051,rear?-2.178:-1.472);
     pairs.push({side,rear,anchor,end,tip:v(),
       film:batch(membrane,1,{material:station.view.junctionFX.pane,far:271,shadow:0,mirror:0,order:3}),
       ribs:batch(spars,1,{far:287,shadow:63,mirror:0})});
   }
 }
 let gleam=0;
 station.effects.push(({age:t},lights)=>{
   if(gleam>.01&&t<4.216)for(const {tip,rear} of pairs)
     lights.add(tip,3.97,3.97,rear?honey:ice,gleam*.761,.482);
 });
 return (m,t,wave)=>{
   const folding=windowed(7.533,10.274,16.911,18.361,t);
   const reply=windowed(0,.19,.63,1.285,wave);
   const beat=wingBeat(t)+1.633*reply;
   gleam=(.491+.367*sin(beat)+.43*reply)*smooth(4.6,3.42,t);
   for(const {side,rear,anchor,end,film,ribs,tip} of pairs){
     const stroke=beat-(rear?.631:0);
     const roll=.713+(rear?.433:.542)*sin(stroke)+.09*reply;
     const pitch=.141*cos(stroke)-.023;
     const wing=m.clone().multiply(pose(anchor,side*.052,pitch,side*(roll*(1-folding)+1.113*folding)));
     film(wing);ribs(wing);tip.copy(end).applyMatrix4(wing);
   }
 };
}
