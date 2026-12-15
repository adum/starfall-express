import {v,axisY,sin,cos,PI,TAU,max,sqrt,place,mix,smooth} from './math.js';
import {Shape} from './shape.js';
import {paint} from './stock.js';
import {uv} from './glazing.js';
import {bearing,ram,pair} from './linkage.js';
const {gold,sun,navy,cherry,red,ink,steel,ivory,bronze}=paint;

// The two panes are manufactured with a shallow bow. Folded, their enamel
// edges lie back to back. When shut the tangents match at the knuckle.
function profile(plan,bay){
 const W=plan.outer,w=W-.069,top=plan.top+.148,base=bay.bottom+.044;
 const bow=.326,shut=PI*.5-bow,lip=.134;
 const H=.5*(top-base)/sin(shut);
 const rise=Math.tan(bow*.5)*H*.5;
 const arch=x=>1-sqrt(max(0,1-x*x/(w*w)));
 const depth=z=>.072+4*(z/H)*(1-z/H)*rise;
 const slope=z=>4*(1-2*z/H)*rise/H;
 const cut=x=>(plan.radius+.231)*arch(x);
 const axisY=z=>top-z*sin(shut)+depth(z)*cos(shut);
 const axisZ=z=>lip+z*cos(shut)+depth(z)*sin(shut);
 const cheek=(k,z,lower=false)=>v(k*(W+.012),lower?top+base-axisY(z):axisY(z),axisZ(z));
 return {W,w,top,hip:plan.hip,H,lip,base,shut,depth,slope,cut,cheek,axisY,axisZ};
}
function sweep(b,path,r,c,polish,steps=8){
 let a=path(0);
 for(let i=1;i<=steps;i++){
   const p=path(i/steps);
   b.rod(a,p,r,c,8,polish,r,true,false);
   a=p;
 }
}
function leaf(kit,joint,P,upper){
 const {w,H,cut,depth,slope}=P;
 const metal=new Shape(),glass=new Shape();
 const cols=upper?26:2,rows=9;
 for(let i=0;i<=cols;i++){
   const x=-w*cos(PI*i/cols),start=upper?cut(x):0;
   for(let j=0;j<=rows;j++){
     const z=mix(start,H,j/rows);
     const n=glass.vert(v(x,depth(z),z),v(0,1,-slope(z)).normalize(),uv(.5+.5*x/w,j/rows,1));
     if(i&&j)glass.idx.push(n-rows-2,n-rows-1,n-1,n-1,n-rows-1,n);
   }
 }
 for(let k of pair){
   const start=upper?cut(w):0,x=k*w;
   const side=t=>{let z=mix(start,H,t);return v(x,depth(z),z)};
   sweep(metal,side,.078,navy,.47);
   sweep(metal,t=>place(side(t),-k*.019,.064,0),.035,gold,.72);
   const tab=upper?H:0;
   const a=v(x,depth(tab)+.044,tab),b=v(k*(w-.218),depth(tab)+.044,tab);
   const z=tab+(upper?-.214:.214);
   metal.bar(v(x,depth(z)+.048,z),b,.057,.042,bronze,.72);
   metal.block(a,.186,.094,.14,navy,.58);
 }
 if(upper){
   const arc=t=>{const x=-w*cos(t*PI),z=cut(x);return v(x,depth(z),z)};
   sweep(metal,arc,.092,navy,.45,26);
   sweep(metal,t=>place(arc(t),0,.062,-.012),.061,red,.57,26);
   sweep(metal,t=>place(arc(t),0,.098,.04),.026,gold,.78,26);
   sweep(metal,t=>place(arc(t),0,.018,.087),.026,bronze,.73,26);
 }else{
   metal.block(v(0,.068,H),w*2,.119,.147,navy,.52);
   metal.block(v(0,.137,H-.017),w*2,.037,.089,red,.62);
   metal.block(v(0,.131,H-.076),w*2,.047,.035,gold,.785);
   for(let k of pair){
     metal.bar(v(k*w,.223,H-.339),v(k*(w-.359),.144,H),.066,.04,gold,.71);
     metal.block(v(k*(w-.071),.143,H-.055),.16,.047,.183,bronze,.52);
   }
 }
 const pin=upper?H:0;
 metal.block(v(0,.078,pin+(upper?-.034:.034)),w*2,.092,.073,navy,.51);
 for(let i=0;i<16;i++){
   if((i%2===0)!==upper)continue;
   const x=-w+i*w/8;
   metal.rod(v(x+.004,0,pin),v(x+w/8-.004,0,pin),.078,i%2===0?bronze:steel,10,.58);
 }
 kit.solid.add(joint,metal);kit.glass.add(joint,glass);
}

// A quarter turn of the wheel pushes the two cross bolts into their sockets.
function deadbolt(kit,plate,w,z){
 let xMax=w-.095;
 let frame=new Shape();
 const hub=(b,a,e,r,c,shine=.61)=>b.rod(v(0,a,0),v(0,e,0),r,c,22,shine);
 const slide=[],pin=.274,length=.611;
 const pinStart=sqrt(length*length-pin*pin);
 for(let k of pair){
   frame.block(v(k*w*.532,.121,z),w*.933,.057,.134,navy,.771);
   for(let x of [w*.52,w*.81]){
     frame.block(v(k*x,.193,z),.12,.148,.197,bronze,.668);
     frame.block(v(k*x,.252,z),.143,.037,.201,gold,.754);
   }
   frame.block(v(k*(w-.062),.193,z),.221,.159,.211,cherry,.542);
   frame.block(v(k*(w-.081),.274,z),.131,.031,.133,sun,.696);
   const rod=new Shape();
   const a=(x)=>v(k*x,.193,z);
   rod.rod(a(pinStart),a(xMax-.219),.059,0xffcc67,8,.629);
   rod.rod(a(xMax-.352),a(xMax-.215),.088,sun,9,.731);
   rod.block(a(pinStart),.184,.135,.192,red,.605);
   rod.cyl(v(pinStart*k,.276,z),.053,.136,steel,9,.606);
   // A crank on each face pin drives a guided horizontal bolt.
   const link=new Shape();
   link.block(v(k*length*.5,0,0),length,.057,.096,red,.567);
   link.block(v(k*length*.5,.035,0),length-.099,.018,.039,gold,.699);
   for(let x of [0,k*length]){
     link.cyl(v(x,0,0),.089,.069,bronze,10,.686);
     link.cyl(v(x,.04,0),.053,.044,ivory,10,.688);
   }
   slide.push({k,bolt:kit.part(rod,plate),link:kit.part(link,plate)});
 }
 const base=new Shape();
 hub(base,.09,.151,.393,ink);hub(base,.15,.184,.374,gold);
 hub(base,.182,.272,.322,navy);
 base.hoop(v(0,.278,0),axisY,.281,.026,bronze,24,5,.767);
 for(let j=0;j<8;j++){
   const a=j*TAU/8;
   base.cyl(v(.314*cos(a),.273,.314*sin(a)),.021,.03,sun,6,.622);
 }
 frame.add(base,v(0,0,z));
 kit.solid.add(plate,frame);
 const dial=new Shape();
 dial.block(v(0,.412,0),.872,.064,.131,bronze,.652);
 dial.block(v(0,.452,0),.86,.034,.078,gold,.768);
 for(let side of pair){
   dial.cyl(v(pin*side,.386,0),.047,.093,gold,9,.742);
   dial.cyl(v(.417*side,.433,0),.098,.112,red,10,.69);
   dial.cyl(v(.417*side,.498,0),.063,.041,ivory,10,.8);
 }
 hub(dial,.259,.386,.111,steel,.596);hub(dial,.384,.481,.176,gold,.761);
 hub(dial,.473,.508,.13,navy);hub(dial,.504,.526,.097,0x54a4c5,-.51);
 const lock=kit.part(dial,plate,0,0,z);
 kit.actions.push(({clampDown:t})=>{
   const a=smooth(0,.84,t);
   lock.rotation.y=(1-a)*PI*.5-.056*sin(PI*smooth(.729,1,t));
   const x=pin*cos(lock.rotation.y),zOff=pin*sin(lock.rotation.y);
   const span=sqrt(length*length-zOff*zOff);
   for(let {k,bolt,link} of slide){
     bolt.position.x=k*(x+span-pinStart);
     link.position.set(k*x,.332,z-k*zOff);
     link.rotation.y=-Math.atan2(zOff,span);
   }
 });
 return lock;
}
// Side quarterlights and the curved transom stay on the last travelling rib.
// Their profiles are taken from the folded door in its closed position.
function jambs(kit,leader,P){
 const {W,w,top,hip,base,lip,H,cheek,cut,axisY,axisZ}=P;
 const b=new Shape(),g=new Shape();
 for(let k of pair){
   const normal=v(k),sx=k*(W+.014);
   for(let i=0;i<=16;i++){
     const t=i/16,z=t<.5?mix(cut(w),H,t*2):mix(H,0,t*2-1);
     const edge=cheek(k,z,t>.5),p=v(sx,edge.y,0);
     const n=g.vert(p,normal,uv(0,t));
     g.vert(edge,normal,uv(1,t));
     if(i)g.idx.push(n-2,n-1,n,n,n-1,n+1);
   }
   // These are the channels followed by the pins on the lower pane.
   b.rod(v(sx,base,lip),v(sx,hip+.086,lip),.049,steel,8,.72);
   b.block(v(sx,base+.173,lip-.042),.143,.357,.208,cherry,.553);
   b.block(v(sx,base+.33,lip-.048),.158,.051,.249,gold,.684);
   for(let low of [true,false]){
     const p=t=>cheek(k,mix(low?0:cut(w),H,t),low);
     sweep(b,p,.056,navy,.57,8);
     sweep(b,t=>place(p(t),k*.034,0,.027),.027,bronze,.713,8);
   }
   // Slotted runners, drive tube mount and a brass guide on the domed roof.
   b.block(v(k*(W+.037),hip-.127,-H*.512),.112,.172,H+.088,navy,.54);
   b.block(v(k*(W+.073),hip-.064,-H*.512),.126,.062,H+.091,gold,.73);
   b.block(v(k*(W+.055),hip-.197,-H+.086),.172,.491,.249,cherry,.46);
   bearing(b,k,v(k*(W+.231),hip-.206,-H+.086),.187);
   const x=k*.782;
   b.block(v(x,top-.227,-H*.455),.154,.113,H+.202,navy,.523);
   b.block(v(x,top-.165,-H*.455),.137,.041,H+.219,gold,.616);
   b.rod(v(x,top-.128,-H-.069),v(x,top-.128,lip+.028),.038,steel,8,.621);
   for(let a of [0,1]){
      b.block(v(x,top-.175,lip-H*a-.049),.202,.214,.133,bronze,.637);
      bearing(b,k,v(x+k*.08,top-.137,lip-H*a-.05),.091,.126);
   }
 }
 for(let i=0;i<=24;i++){
   const phi=i/24*PI,x=-w*cos(phi),u=.5+.5*x/w,z=cut(x);
   const y=axisY(z),d=axisZ(z),h=hip+sin(phi)*(top-.148-hip);
   const normal=v(-cos(phi)*(top-hip),sin(phi)*W,.074).normalize();
   const n=g.vert(v(-W*cos(phi),h,0),normal,uv(u,0));
   g.vert(v(x,y,d),normal,uv(u,1));
   if(i)g.idx.push(n-2,n-1,n,n,n-1,n+1);
 }
 kit.solid.add(leader,b);kit.glass.add(leader,g);
}
export function endScreen(kit,bay,leader,plan){
 const P=profile(plan,bay);
 const {W,w,top,hip,lip,H,shut,depth,cut}=P;
 const upper=kit.pivot(leader),lower=kit.pivot(leader);
 // The foot of the screen beds into a slotted sill with two relief ports.
 const sill=kit.fixed;
 const z=bay.end+P.lip;
 sill.block(v(0,P.base-.156,z-.048),W*2+.012,.228,.354,navy,.518);
 sill.block(v(0,P.base-.065,z+.041),W*2-.085,.074,.202,cherry,.561);
 sill.block(v(0,P.base-.11,z+.139),W*2-.027,.052,.045,gold,.702);
 for(let k of pair){
   const a=v(k*(W-.071),P.base-.068,z+.013),b=v(k*(W+.125),P.base+.024,z+.147);
   sill.rod(a,b,.112,bronze,10,.54,.119);
   sill.rod(b,place(b,k*.069,.039,.051),.14,gold,10,.678);
   sill.rod(b,place(b,k*.078,.044,.058),.082,ink,10,.43);
 }
 jambs(kit,leader,P);
 leaf(kit,upper,P,true);leaf(kit,lower,P,false);
 // On the underside of the folded packet, the lock clears the upper
 // pane when it closes. This keeps the observation deck's view open.
 const over=bay.reverse;
 const boltZ=over?H-.267:.271;
 const wheel=deadbolt(kit,kit.pivot(over?upper:lower,0,depth(boltZ)-.075,0),w,boltZ);
 const clearance=over?.239:.617;
 const trolley=new Shape(),joint=new Shape(),shoe=new Shape(),sled=new Shape();
 const arms=[],sleeves=[];
 for(let k of pair){
   const x=k*(W+.241);
   const mover=k*.782;
   trolley.block(v(mover,.093,.027),.213,.159,.219,navy,.578);
   bearing(trolley,k,v(mover+k*.102,0,0),.107);
   trolley.rod(v(mover,0,0),v(mover,.085,cut(mover)),.086,bronze,10,.764);
   trolley.rod(v(mover,0,0),v(mover,-.201,0),.055,steel,9,.638);
   if(!over){
     // Telescopic trolley legs allow the bolt to clear the roof while parked.
     for(let j=1;j<=3;j++){
       const sleeve=new Shape(),r=.092-.01*j;
       sleeve.cyl(v(0,.09,0),r,.198,j===2?red:steel,10,.62);
       sleeve.cyl(v(0,.176,0),r+.011,.036,gold,10,.742);
       sleeves.push({part:kit.part(sleeve,leader,mover),j});
     }
   }
   sled.block(v(mover,.02,0),.203,.134,.281,navy,.49);
   sled.block(v(mover,.092,0),.197,.044,.237,gold,.775);
   sled.cyl(v(mover,.126,0),.094,.188,red,10,.635);
   sled.cyl(v(mover,.201,0),.099,.047,gold,10,.712);
   bearing(joint,k,v(x,0,0),.189);
   joint.rod(v(k*(w-.111),0,0),v(x,0,0),.079,bronze,10,.766);
   const shoeX=k*(W+.025);
   shoe.rod(v(k*(w-.102),0,0),v(shoeX,0,0),.081,steel,9,.477);
   shoe.block(v(shoeX,0,0),.123,.236,.166,navy,.526);
   bearing(shoe,k,v(shoeX+k*.044,0,0),.104);
   const start=v(x,hip-.206,-H+.086);
   arms.push({start,actuate:ram(kit,leader,k,H*.805,.099)});
 }
 const pivot=kit.part(trolley,leader),elbow=kit.part(joint,leader);
 const slider=kit.part(shoe,leader),runner=kit.part(sled,leader);
 // The fold is a triangle with two equal, constant length sides. As the
 // rams draw the knee inward, the shoe is forced down the side guide.
 kit.actions.push(({roll,drop})=>{
   const angle=shut*drop;
   const rear=lip-H*(1-roll),y=top+clearance*(1-smooth(0,.683,drop));
   const depth=H*cos(angle),fall=H*sin(angle);
   upper.position.set(0,y,rear);upper.rotation.x=angle;
   lower.position.set(0,y-fall,rear+depth);lower.rotation.x=PI-angle;
   runner.position.set(0,top-.142,rear);
   for(const {part,j} of sleeves){
     part.position.y=top-.142+(.004+j*(y-top)*.244);
     part.position.z=rear;
   }
   pivot.position.copy(upper.position);elbow.position.copy(lower.position);
   slider.position.set(0,y-2*fall,rear);
   for(const {actuate,start} of arms)actuate(start,v(start.x,y-fall,rear+depth));
 });
 return {upper,lower,pivot,elbow,slider,runner,P,wheel};
}
