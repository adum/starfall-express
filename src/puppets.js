import {T,v,axisX,axisY,axisZ,TAU,PI,sin,cos,sqrt,abs,pow,min,max,mix,dir,cross,clamp,smooth,mod,blend,tint,place,lerp,turn,windowed} from './math.js';
import {Shape} from './shape.js';
import {paint} from './stock.js';
import {curve} from './astronomy.js';

export const {gold,bronze,navy,sun,silk,ivory,red,cherry,wine,aqua}=paint;
export const cream=0xffefd0,umber=0x45202a,ink=0x241328,coal=0x15152a,teal=0x13a6aa,deep=0x11426a,lemon=0xffab20,chalk=0xfffaf2;
export const skinTones=[0xffb373,0x984930,0xf2a866,0xbf684a,0xffc894,0x6c3931,0xd6916d];
const signs=[-1,1];
export function ball(b,x,y,z,rx,ry,rz,c,f=.145,n=12,m=8){
 b.orb(v(x,y,z),rx,ry,rz,c,n,m,f);
}
function ellipse(b,p,u,w,d,yaw,c,f=.173,n=13,m=8){
 let sub=new Shape();
 sub.orb(v(),u,w,d,c,n,m,f);
 b.add(sub,p,1,yaw);
}
function facePoint(x,y,raise=0){
 return v(x,y,.376*sqrt(max(.005,1-(x/.414)**2-((y-.023)/.401)**2))+raise);
}
export function blinking(t,period,shift){
 const w=mod(t+shift,period*3);
 const k=mod(w,period);
 const dip=q=>smooth(0,.067,q)*smooth(.193,.083,q);
 return 1-.976*max(dip(k),dip(w-.326));
}
export function eye(rig,head,k,detail,pet=false){
 const b=new Shape();
 const w=pet?.057:.056,h=pet?.072:.082;
 ball(b,0,0,0,w,h,.027,ink,.21,detail?14:8,detail?9:5);
 if(detail){
   ball(b,0,.008,.014,w*.773,h*.782,.021,0x121126,.123,10,7);
   ball(b,-.012,.029,.034,.019,.021,.01,0xfffef2,-.986,8,5);
   ball(b,.018,-.024,.031,.009,.0085,.006,0x8ddffd,-.612,6,4);
 }else ball(b,-.012,.024,.021,.018,.021,.011,chalk,-.92,5,4);
 let p=pet?v(k*.135,-.012,.252):facePoint(k*.157,.011,.006);
 const o=rig.part(head,b,p.x,p.y,p.z);o.rotation.y=k*.376;
 return o;
}
function cap(b,color,highlight,brim=false){
 const ring=(a,c)=>b.cyl(v(0,a,-.039),.464,.064,c,22,.406);
 ball(b,0,.281,-.041,.454,.236,.431,color,.295,22,11);
 ring(.234,highlight);ring(.288,color);
 if(brim){
   ball(b,0,.189,.263,.424,.041,.321,coal,.577,19,5);
   b.cyl(v(0,.337,-.02),.467,.132,color,19,.396,.482);
   b.cyl(v(0,.414,-.02),.484,.034,highlight,19,.571,.485);
   b.rod(v(0,.308,.427),v(0,.308,.464),.113,gold,11,.648);
   b.rod(v(0,.308,.465),v(0,.308,.474),.072,sun,6,-.284);
 }else{
   ball(b,0,.524,0,.083,.066,.078,highlight,.3);
 }
}
// The goggles hang from a real axle on the flight cap. The bronze bridge,
// glass, and adjustable side straps all follow the same rotation.
function flightCap(rig,head,b){
 ball(b,0,.202,-.081,.471,.333,.435,0x0e84a0,.41,23,14);
 for(const k of signs){
   curve(b,t=>v(.161*k,.196+.321*sin(t*PI),.411*cos(t*PI)-.06),15,.0123,0x6ad7c4,.36,5);
   const brim=t=>v(k*.459*sin(t),.222-.065*(1-cos(t)),.448*cos(t)-.069);
   curve(b,t=>brim(t*PI*.48),11,.039,umber,.257,6);
   curve(b,t=>place(brim(t*PI*.457),0,.024,.023),11,.013,gold,.631,5);
   const drum=(x,x2,r,c,f=.498)=>b.rod(v(k*x,.006,-.027),v(k*x2,.006,-.027),r,c,14,f);
   drum(.352,.447,.171,umber);drum(.44,.475,.152,bronze);
   drum(.469,.497,.123,gold);drum(.496,.507,.087,deep);
   drum(.506,.514,.028,sun,-.476);
 }
 ball(b,0,.532,-.126,.079,.055,.076,lemon,.55);
 const g=new Shape();
 for(let k of signs){
   const pt=(u,d=0)=>v(k*(.182+.35*d),.019,u-.125*d);
   let point=z=>pt(z+.058,z-.401);
   const ring=(a,d,r,c,f=.412)=>g.rod(point(a),point(d),r,c,20,f);
   ring(.307,.396,.191,umber);ring(.382,.432,.183,gold,.816);
   ring(.426,.454,.148,navy,.647);ring(.448,.46,.125,0x2facc1,.944);
   ellipse(g,point(.458),.113,.118,.044,k*.366,0x3cd2ef,.879);
   ellipse(g,place(point(.478),-.033,.045,.02),.056,.021,.018,k*.352,0xdeffff,-.751,8,4);
   g.bar(v(.424*k,0,-.03),v(.342*k,.018,.361),.06,.113,umber,.52);
   g.bar(v(.451*k,0,-.01),v(.374*k,.019,.349),.023,.042,brass,.67);
 }
 g.rod(v(-.083,.026,.484),v(.083,.026,.484),.031,gold,8,.572);
 return rig.part(head,g);
}
const brass=0xe59b35;
export function face(rig,parent,{skin=0,hair=0x4e2930,style=0,detail=false,seed=0,hat=cherry}={}){
 const h=rig.pivot(parent),b=new Shape(),c=skinTones[skin],blush=blend(c,0xf35743,.518);
 ball(b,0,.023,0,.414,.401,.376,c,.074,detail?24:14,detail?16:9);
 const capOn=style===2||style===4;
 ball(b,0,capOn?.032:.083,-.152,.427,capOn?.301:.405,capOn?.297:.341,hair,.22,detail?21:11,detail?10:7);
 for(let k of signs){
   ball(b,.398*k,-.029,-.014,.084,.111,.085,c);
   ball(b,.427*k,-.034,.047,.036,.049,.031,blush);
   let p=facePoint(k*.238,-.092,.001);
   ellipse(b,p,.082,.039,.014,k*.649,blush,-.108,detail?14:7,detail?7:4);
   ball(b,k*.351,capOn?.107:.159,.135,.093,capOn?.107:.169,.122,hair,.178);
 }
 ball(b,0,-.068,.372,.041,.034,.033,blend(c,0xe46636,.331),.074,10,6);
 // Overlapping locks give each silhouette a different parting.
 if(style!==5){
   for(let j=-2;j<=2;j++){
     const crowned=style===3||style===2||style===4;
     const x=.131*j,y=(detail?.211:crowned?.215:.282)+(detail?.028:.054)*sin(seed*.36+j*1.32);
     const p=facePoint(x,.209,detail?-.113:crowned?-.073:-.041);
     const col=j===-1?blend(hair,0xff8b44,.113):hair;
     ellipse(b,v(x,y,p.z),.122,.127+.017*cos(seed+j),.098,.77*x,col,.23,detail?15:9,detail?9:6);
   }
 }
 if(style===1){
   for(let j=0;j<11;j++){
     const a=j*PI/10;
     ball(b,.396*cos(a),.113+.315*sin(a),-.067,.147,.153,.197,hair,.112,9,6);
   }
 }
 if(style===1){
   for(let k of signs){
     ball(b,k*.39,.292,-.231,.186,.205,.189,hair,.22);
     ball(b,k*.322,.293,.033,.083,.12,.074,hat,.29);
   }
 }else if(style===2)cap(b,hat,gold,true);
 else if(style===3){
   ball(b,0,.264,-.067,.472,.324,.471,hat,.173,18,10);
   b.cyl(v(0,.222,-.044),.481,.117,hat,22,.207);
   for(let y of [.16,.285])b.cyl(v(0,y,-.044),.484,.023,y>.231?sun:tint(hat,.875),22,.293);
   ball(b,0,.586,-.075,.136,.134,.134,cream,.291);
   for(let j=0;j<12;j++){
     const a=j*TAU/12;
     b.rod(v(.476*cos(a),.161,.476*sin(a)-.044),v(.476*cos(a),.282,.476*sin(a)-.044),.012,lemon,5,.257);
   }
 }else if(style===4)cap(b,hat,cream);
 else if(style===5){
   ball(b,0,.044,-.221,.454,.371,.313,hair,.162);
   for(let k of signs){
     ball(b,k*.085,-.119,.359,.097,.048,.044,hair,.098);
     b.hoop(v(k*.158,.01,.39),axisZ,.114,.018,bronze,15,5,.713);
   }
   b.rod(v(-.056,.01,.39),v(.056,.01,.39),.018,bronze,5,.532);
 }else if(style===6){
   ball(b,0,.304,-.14,.45,.216,.425,hair,.093);
   ball(b,.123,.44,-.287,.184,.207,.183,hair,.157);
   b.cyl(v(.104,.425,-.291),.19,.083,hat,12,.22);
 }
 const goggles=detail?flightCap(rig,h,b):null;
 const eyes=signs.map(k=>eye(rig,h,k,detail));
 const brows=[];
 for(let k of signs){
   let p=facePoint(.157*k,.132,.012);
   const arch=new Shape();
   curve(arch,u=>v(.102*(u-.5),.016*sin(PI*u),0),5,.012,hair,.009,4);
   const q=rig.part(h,arch,p.x,p.y,p.z);
   q.rotation.y=k*.39;brows.push(q);
 }
 // The open smile is rigged separately from the cheeks.
 let smile=new Shape();
 let upper=u=>v(.156*(u-.5),-.019*sin(PI*u),.004-.012*cos(PI*u)**2);
 let lower=u=>v(.156*(u-.5),-.089*sin(PI*u),-.011);
 for(let j=0;j<10;j++){
   const a=j/10,d=(j+1)/10;
   smile.quad(upper(a),upper(d),lower(d),lower(a),0x681b25,.038);
   if(j>1&&j<8){
     let pos=q=>place(lower(q),0,.028*sin(PI*(q-.19)/.62),.009);
     smile.quad(pos(a),pos(d),place(lower(d),0,.001,.005),place(lower(a),0,.001,.005),0xfc6657,-.308);
   }
 }
 curve(smile,upper,9,.012,0x69212b,.1,5);
 const mouth=rig.part(h,smile,0,-.135,.356);
 rig.bind(h,b);
 const pulse=(t,emotion=0,look=0,shut=0,lowering=0)=>{
   const open=blinking(t,3.17+mod(seed,1.24),seed+.69);
   for(let j=0;j<2;j++){
     eyes[j].scale.y=max(.046,open*(1-shut));
     eyes[j].position.x=signs[j]*.157+look*.014;
     brows[j].position.y=.131+.022*emotion+.008*sin(t*2.81+j*.43);
     brows[j].rotation.z=signs[j]*(.034*emotion-.072);
   }
   mouth.scale.y=.173+.875*max(.024,emotion);
   mouth.scale.x=.764+.24*smooth(.0,.48,emotion);
   if(goggles)goggles.rotation.x=-.811+.83*lowering;
 };
 return {h,eyes,mouth,goggles,pulse};
}

// The elbow and wrist are separate joints. Keep the cuff normal to the arm
// when the passenger turns, waves, or brings something up to their face.
export function link(o,from,to){
 const d=to.clone().sub(from),l=max(.0001,d.length());
 o.position.copy(from);o.scale.y=l;
 o.quaternion.setFromUnitVectors(axisY,d.multiplyScalar(1/l));
}
export function sleeve(rig,parent,coat,handColor,side,open=false,r=.103,band=cream){
 const upper=new Shape(),lower=new Shape(),hand=new Shape(),fingers=open?new Shape():null,a=r*1.195;
 upper.rod(v(),v(0,1),a,coat,10,.174,r);
 upper.orb(v(),a,.254,a,coat,10,6,.174);
 lower.rod(v(),v(0,.881),r,coat,10,.176,r*.879);
 lower.orb(v(),r,.232,r,coat,10,6,.174);
 lower.rod(v(0,.756),v(0,.971),r*.991,band,10,.348,r*1.08);
 lower.rod(v(0,.749),v(0,.79),r*1.018,tint(band,.722),10,.42);
 const a1=rig.part(parent,upper),a2=rig.part(parent,lower);
 if(open){
   ball(hand,0,.072,0,.113,.093,.081,handColor,.119);
   for(let j=0;j<4;j++){
     let dx=j-1.5,h=.236-.031*abs(dx)+.007*side*dx;
     let q=v(.063*dx,h-.134,0);
     fingers.rod(v(.049*dx,0),q,.041,handColor,8,.078,.034);
     ball(fingers,q.x,q.y,0,.034,.037,.035,handColor,.088,8,5);
   }
   ball(hand,-side*.114,.092,.033,.063,.076,.053,handColor,.19,9,6);
 }else{
   ball(hand,0,.051,.009,.094,.104,.095,handColor,.064,10,7);
   ball(hand,-side*.063,.054,.069,.057,.046,.059,handColor,.089,8,5);
 }
 const palm=rig.part(parent,hand);
 const knuckles=open?rig.part(palm,fingers,0,.134):null;
 return (shoulder,elbow,wrist,angles=null,closed=0)=>{
   if(knuckles)knuckles.rotation.x=1.669*closed;
   link(a1,shoulder,elbow);link(a2,elbow,wrist);
   palm.position.copy(wrist);
   if(angles)palm.rotation.set(angles.x,angles.y,angles.z,'YXZ');
   else palm.quaternion.copy(a2.quaternion);
 };
}
export function jacket(b,coat,shirt,accent,detail=false){
 b.cyl(v(0,-.161),.369,.476,coat,18,.162,.333);
 ball(b,0,.063,0,.356,.198,.321,coat,.136,16,10);
 b.cyl(v(0,-.363),.382,.091,tint(coat,.791),17,.247,.371);
 b.cyl(v(0,.196,0),.162,.233,shirt,13,.156);
 b.tri(v(-.164,.181,.279),v(.164,.181,.279),v(0,-.082,.359),shirt,.177);
 for(let k of [-1,1]){
   b.tri(v(.037*k,.15,.323),v(.221*k,.155,.251),v(.139*k,.001,.345),accent,.114);
   for(let j=0;j<3;j++)ball(b,k*.079,.002-j*.124,.356,.024,.024,.024,gold,.57,6,5);
 }
 if(detail){
   for(let k of signs){
     b.rod(v(k*.238,-.368,.281),v(k*.213,.184,.214),.032,umber,7,.247);
     b.rod(v(k*.238,-.368,.283),v(k*.213,.184,.217),.012,bronze,6,.331);
   }
   ball(b,0,.172,0,.354,.089,.351,cherry,.191);
   ball(b,0,.21,-.003,.327,.084,.304,red,.227);
   ball(b,.137,.138,.334,.104,.085,.064,red,.153);
   b.bar(v(.138,.162,.372),v(.193,-.142,.357),.13,.041,red,.17,axisZ);
   b.bar(v(.186,-.095,.381),v(.192,-.125,.384),.132,.042,cream,.33,axisZ);
 }
}
