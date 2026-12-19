import {v,axisX,axisY,axisZ,sin,cos,PI,TAU,min,max,abs,mod,mix,dir,lerp,smooth,windowed,place,clamp,tint,blend} from './math.js';
import {Shape} from './shape.js';
import {curve} from './astronomy.js';
import {inJunction} from './line.js';
import {reply} from './junction/photograph/shutter.js';
import {stools} from './interior.js';
import {sleeve,jacket,face,ball,link,skinTones,cream,umber,ink,coal,teal,deep,lemon,chalk,gold,bronze,navy,sun,silk,ivory,red,cherry,wine,aqua} from './puppets.js';

const sides=[-1,1];
const at=(o,p)=>p.applyQuaternion(o.quaternion).add(o.position);

// Local coordinates let an object and the hands that hold it move together.
// Each character has independent eye, head, shoulder and arm motions.
function actor(rig,root,spot,{scale=.81,skin=0,hair,style,coat,shirt=cream,trim=gold,hat,seed=0,gloves=false,sitting=true}){
 const [x,z,a,y=2.521]=spot;
 const node=rig.pivot(root,x,y,z),body=new Shape();
 node.rotation.y=a;node.scale.setScalar(scale);
 const person=face(rig,node,{skin,hair,style,hat,seed});
 jacket(body,coat,shirt,trim);
 const torso=rig.part(node,body);
 if(sitting){
   const lap=new Shape();
   for(const k of sides){
     lap.rod(v(.154*k,-.326,.09),v(.161*k,-.337,.495),.163,navy,9,.103,.127);
     ball(lap,k*.164,-.357,.479,.139,.134,.141,navy,.133,9,6);
   }
   rig.bind(node,lap);
 }
 const arms=sides.map(k=>sleeve(rig,node,coat,gloves?chalk:skinTones[skin],k,false,.099,trim));
 const arm=(k,w,tilt=.663,forward=0,flare=0)=>{
   const a=at(torso,v(.302*k,.04,.015)),e=lerp(a,w,.463);
   const bend=Math.sqrt(max(.003,.354**2-.25*a.distanceToSquared(w)));
   const line=dir(a,w),sweep=v(k*(.673+flare),-1,-.411);
   sweep.addScaledVector(line,-sweep.dot(line)).normalize();
   arms[k>0?1:0](a,e.addScaledVector(sweep,bend),w,v(tilt,forward,-k*.412));
 };
 const pose=(t,s,bend,pitch,yaw,roll,emotion,shut=0,sway=1)=>{
   let w=t*2.978+seed*1.644;
   const lean=clamp(.283*bend,-.079,.079);
   torso.rotation.set(.038+.047*sin(w*.62)+sway*(pitch*.165+s.boost*.066),yaw*.232,lean+.024*sin(w),'YXZ');
   torso.position.y=.013*cos(w)+.013*sin(t*8.1+seed)-s.fire*.06;
   const h=person.h;
   h.position.copy(at(torso,v(0,.612,.028)));
   h.position.y+=.013*sin(w*1.362);
   h.rotation.set(.018*cos(w*1.52)+pitch,yaw+.037*sin(w*.881),roll+lean+.039*cos(w+.921),'YXZ');
   person.pulse(t,clamp(emotion),.78*sin(t*1.892+seed),shut);
   return h;
 };
 return {node,arm,pose,person,torso};
}
function photographer(rig,root){
 const {node,arm,pose,torso}=actor(rig,root,stools[0][0],
   {style:1,hair:0x29182a,skin:3,hat:lemon,coat:0x7744ac,trim:0xffb622,seed:4.32,scale:.769});
 const device=new Shape(),tie=new Shape();
 device.block(v(0,0,.011),.53,.314,.167,umber,.27);
 device.block(v(0,.127,.011),.553,.077,.182,ivory,.64);
 device.block(v(0,-.124,.011),.559,.055,.184,bronze,.67);
 device.block(v(0,.172,.016),.158,.067,.135,navy,.3);
 device.block(v(.14,.134,.079),.12,.078,.061,lemon,.41);
 device.cyl(v(-.184,.179,.008),.044,.053,red,8,.513);
 device.block(v(.149,.129,.107),.093,.049,.012,cream,-.89);
 const drum=(start,end,r,col,f=.676)=>device.rod(v(0,-.015,start),v(0,-.015,end),r,col,14,f);
 drum(.09,.128,.169,gold);drum(.122,.222,.144,navy);drum(.207,.23,.16,gold);
 drum(.23,.247,.132,ink);drum(.244,.256,.112,0x0c608b);
 ball(device,0,-.016,.254,.093,.094,.035,0x159ed6,.949,10,6);
 ball(device,-.029,.024,.285,.042,.029,.011,0xb9ffff,-.884,7,5);
 const cam=rig.part(node,device),light=rig.light(cam,v(.159,.134,.122),2.283,0xffd789,0,.49);
 const hot=rig.light(cam,v(.157,.122,.144),.954,0xfff9dc,0,.707);
 tie.rod(v(),v(0,1),.014,umber,6,.41);
 const straps=sides.map(k=>rig.part(node,tie));
 rig.act((t,s,eye,bend)=>{
   const seq=s.sec,first=s.flight===0?2.4:6.9;
   const near=windowed(first-1.5,first-.485,first+.557,first+1.294,seq);
   const exchange=inJunction(s.world);
   const far=exchange?windowed(14.681,15.31,16.079,16.611,seq):windowed(11.58,12.655,13.491,14.756,seq);
   const portrait=exchange?far:0;
   const stars=windowed(25.581,27.979,30.77,32.367,seq);
   const up=max(near,far,stars),breathe=sin(2.83*t);
   const click=min(abs(seq-first),abs(seq-(exchange?reply:13.2)),abs(seq-29.1));
   const flash=smooth(.174,0,click);
   light.alpha=.874*flash;hot.alpha=1.396*flash;
   const pitch=mix(-.245+.288*breathe,-.13+.064*breathe-.244*stars,up)+.047*portrait;
   const angle=-.41*near-.053*far-.174*stars+.129*cos(t*1.527);
   const yaw=mix(-.323+.664*sin(.891*t),mix(angle,.511,portrait),up);
   const head=pose(t,s,bend,pitch,yaw,.103*sin(t*2.081),.773-.53*up+.611*portrait,.852*flash);
   const p=at(head,v(0,.024-.439*portrait,.481));
   cam.position.copy(lerp(v(.028,.041+.027*breathe,.451),p,up));
   cam.position.z+=.086*sin(PI*up);
   cam.rotation.set(mix(.29+.141*cos(t*2.677),head.rotation.x,up),yaw*up,head.rotation.z*.925,'YXZ');
   for(const k of sides){
     link(straps[k===1?1:0],at(torso,v(.177*k,.199,.204)),at(cam,v(.23*k,.019,.016)));
     arm(k,at(cam,v(.253*k,-.095,.079)),.612,yaw*.82,.146);
   }
 });
}



function reader(rig,root,spot,paper=false){
 const look=paper
   ?{style:6,skin:1,hair:0x1d1424,coat:0x278e83,hat:0xeca838,seed:7.32,scale:.827}
   :{style:3,skin:4,hair:0x5c242d,coat:0xc22946,trim:sun,hat:0xff8d13,seed:13.6,scale:.751};
 const {node,arm,pose}=actor(rig,root,spot,look);
 const cover=new Shape(),leaf=new Shape(),w=paper?.424:.339,h=paper?.445:.398;
 const bound=paper?0xffdb99:0x155482;
 cover.cyl(v(),.024,h+.009,bound,6,.291);
 function print(b,x,y,z,k){
   for(let j=0;j<6;j++){
     let a=j===0?.206:j===1||j===2?.153:.256;
     b.block(v(x,y+.145-j*.052,z),a,.013,.002,j?bronze:cherry,.148);
   }
   b.block(v(x-.111*k,y+.064,z-.001),.043,.079,.002,0x519f97,.187);
 }
 for(let k of sides){
   const p=new Shape();
   p.block(v(w*k/2,0,.034),w,.011+h,.034,bound,.169);
   p.block(v((w-.018)*k/2),w-.018,h-.025,.046,cream,.058);
   if(paper)print(p,k*w/2,0,.054,k);
   else{
     p.block(v(k*w/2,.031,.056),.25,.162,.016,0x176b87,.254);
     ball(p,k*w/2,.031,.064,.065,.059,.013,sun,.392,9,6);
     p.bar(v(k*w/2-.106,-.011,.086),v(k*w/2+.106,.073,.086),.023,.017,cream,.471,axisZ);
     for(let y of [-.143,.152])p.block(v(k*w/2,y,.054),w-.041,.019,.009,gold,.61);
   }
   print(p,k*w/2,0,-.026,k);
   cover.add(p,v(),1,k*.199);
 }
 leaf.block(v(w*.471),w*.941,h-.051,.007,0xffe7b5,.201);
 print(leaf,w*.5,0,-.005,1);print(leaf,w*.5,0,.005,1);
 const book=rig.part(node,cover),page=rig.part(book,leaf,0,0,-.029);
 rig.act((t,s,eye,bend)=>{
   const local=mod(t+(paper?4.39:1.71),9.656);
   const glance=max(windowed(5.196,6.144,8.203,9.266,local),s.high);
   const flip=smooth(2.747,3.611,local);
   const yaw=mix(.168*sin(t*4.071),-.477+.437*sin(.984*t+look.seed),glance);
   const pitch=mix(.28+.074*cos(t*2.23),-.337+.117*sin(2.752*t),glance);
   pose(t,s,bend,pitch,yaw,.127*sin(t*2.177),.112+.599*glance);
   book.position.set(.012*sin(t*2.17),.138+.032*sin(t*3.672)-.164*glance,.552-.058*glance);
   book.rotation.set(.7+.218*glance+.073*sin(2.61*t),.054*sin(t*1.29),.077*sin(t*2.35),'YXZ');
   page.rotation.y=mix(.212,PI-.212,flip);
   for(let k of sides){
     const grip=v((w-.033)*k,-.151,.021);
     grip.z-=.172*w;
     if(k>0){
       let corner=at(page,v(w*.854,-.134,-.024));
       // The thumb starts the turn. Release before the page reaches the
       // chest, letting its own movement carry the rest of the way.
       corner.x=max(.038,corner.x);
       corner.z=max(-.18,corner.z);
       const tip=smooth(2.288,2.863,local)*(1-smooth(3.103,3.447,local));
       grip.lerp(corner,tip);
     }
     arm(k,at(book,grip),.815,.1*k,.211);
   }
 });
}
function tea(rig,root,spot,other=false){
 const look=other
   ?{style:4,skin:2,hair:0x592727,hat:0x437aae,coat:0xce3b2e,trim:cream,seed:10.76,scale:.773}
   :{style:5,skin:2,hair:0xffe6c1,coat:0x145573,trim:0xffac37,seed:8.55,scale:.824};
 const {node,arm,pose}=actor(rig,root,spot,look);
 let cup=new Shape();
 cup.cyl(v(),.09,.19,ivory,14,.355,.13);
 for(let y of [.086,-.086])cup.cyl(v(0,y),.116+y*.213,.014,gold,15,.526);
 cup.cyl(v(0,.096),.112,.009,0x7d3922,12,.237);
 cup.hoop(v(.133,-.004,0),axisZ,.072,.023,ivory,12,6,.21);
 const mug=rig.part(node,cup);
 const dish=new Shape();
 dish.cyl(v(),.159,.026,ivory,15,.384,.202);
 dish.cyl(v(0,.013),.203,.011,gold,16,.775);
 const plate=rig.part(node,dish);
 rig.act((t,s,eye,bend)=>{
   const time=mod(t+(other?2.36:8.777),10.713);
   const drink=windowed(1.339,2.263,3.712,4.693,time)*(1-s.high);
   const sip=windowed(2.338,2.767,3.297,3.666,time)*(1-s.high);
   const ah=windowed(4.767,5.007,5.467,6.673,time);
   const nod=windowed(6.414,7.715,8.669,9.842,time)*(1-s.high);
   const pitch=.212*nod-.126-.226*s.high+.097*sin(t*2.622)-.12*sip;
   const yaw=mix(-.282+.506*cos(t*1.21+look.seed),-.157,drink);
   const head=pose(t,s,bend,pitch,yaw,.096*cos(t*2.01),.229+.729*ah+.579*s.space,max(nod,sip*.936));
   plate.position.set(-.033-.114*drink,.013-.055*drink+.014*sin(t*2.69),.471);
   plate.rotation.z=.047*cos(t*3.03);
   mug.position.copy(lerp(at(plate,v(0,.119)),at(head,v(.016,-.243,.476)),drink));
   mug.position.z+=.114*sin(PI*drink);
   mug.rotation.set(-.067*drink-.613*sip,yaw*drink,.031*cos(3.531*t),'YXZ');
   arm(-1,at(plate,v(-.083,-.082,.024)),.971,.016);
   arm(1,at(mug,v(.159,-.058,.012)),.369,yaw);
 });
}

export function travelers(rig,roots){
 photographer(rig,roots[0]);
 reader(rig,roots[0],stools[0][1]);
 tea(rig,roots[0],stools[0][2]);
 reader(rig,roots[1],stools[1][0],true);
 tea(rig,roots[1],stools[1][2],true);
 inspector(rig,roots[1]);
 engineer(rig,roots[3]);
 sleeper(rig,roots[0]);
 stargazer(rig,roots[1]);
}

// The inspector walks the aisle, leans across to check a ticket and moves
// on. The punch and the paper meet in car space, independent of train pitch.
function inspector(rig,root){
 const guest=actor(rig,root,stools[1][3],{style:1,skin:2,hair:0x8d3f28,coat:0x259e9b,hat:0xe74072,scale:.759,seed:2.3});
 const crew=actor(rig,root,[0,-2.84,0,2.694],{style:2,skin:5,hair:ink,coat:0x1d4675,hat:0x153565,trim:gold,scale:.821,seed:3.6,gloves:true,sitting:false});
 const slip=new Shape();
 slip.block(v(),.229,.021,.404,0xffc557,.092);
 slip.block(v(0,.012,.067),.191,.014,.232,cream,.027);
 slip.block(v(0,.012,-.17),.23,.014,.037,cherry,.149);
 for(let j=0;j<3;j++)slip.block(v(.052*j-.071,.024,.074),.021,.01,.15,bronze,.123);
 const ticket=rig.part(guest.node,slip);
 const die=new Shape();
 die.cyl(v(0,.026),.059,.052,deep,9,.582);
 die.cyl(v(0,.073),.041,.078,gold,9,.657);
 ball(die,0,.138,0,.067,.062,.06,cherry,.362,9,5);
 const punch=rig.part(crew.node,die);
 const legs=sides.map(k=>{
   const trouser=new Shape(),sock=new Shape(),boot=new Shape();
   trouser.cyl(v(0,.5),.141,1,navy,9,.14,.107);
   sock.cyl(v(0,.5),.109,1,navy,9,.12,.091);
   ball(boot,0,0,.047,.111,.071,.174,umber,.376,9,5);
   return [trouser,sock,boot].map(b=>rig.part(crew.node,b));
 });
 const sash=new Shape();
 sash.bar(v(-.241,-.35,.224),v(.254,.167,.264),.072,.063,umber,.232,axisZ);
 sash.block(v(.049,-.363,0),.562,.073,.611,navy,.25);
 sash.block(v(-.047,-.328,.362),.111,.076,.047,gold,.517);
 rig.bind(crew.torso,sash);
 const toRoot=(o,p)=>at(o,p.multiplyScalar(o.scale.x));
 const fromRoot=(o,p)=>p.sub(o.position).applyQuaternion(o.quaternion.clone().invert()).divideScalar(o.scale.x);
 rig.act((t,s,eye,bend)=>{
   const q=s.sec;
   let greet=windowed(4.113,5.129,7.526,8.435,q);
   let show=windowed(4.584,5.536,7.219,8.342,q);
   let reach=windowed(5.451,6.067,6.691,7.207,q);
   let press=windowed(6.081,6.32,6.412,6.603,q);
   guest.pose(t,s,bend,mix(-.142+.18*sin(t*2.072),-.025+.142*cos(t*4.71),greet)-s.space*.281,
                 -.241+.562*sin(t*1.04)*(1-greet),.059*cos(t*1.411),.36+.57*greet);
   ticket.position.set(.046+.128*show,.043+.143*show+.032*cos(t*2.43),.439+.167*show);
   ticket.rotation.set(mix(1.087,.039,show),.149+.294*show,.075*sin(t*2.819),'YXZ');
   guest.arm(1,at(ticket,v(.096,-.038,-.132)),.955,.085);
   guest.arm(-1,lerp(at(ticket,v(-.097,-.052,-.139)),v(-.34,-.173,.318),show));
   // Uniform travel between short acceleration and deceleration ramps.
   const walk=(from,to)=>{
     const u=clamp((q-from)/(to-from)),r=.081;
     return (u<r?.5*u*u/r:u>1-r?1-r-.5*(1-u)**2/r:u-r*.5)/(1-r);
   };
   let z=-2.76+4.528*walk(.514,4.933)+1.513*walk(8.174,10.036)-6.041*walk(11.19,17.112);
   const pace=windowed(.514,.838,4.543,4.933,q)+windowed(8.174,8.55,9.731,10.036,q)+windowed(11.19,11.622,16.737,17.112,q);
   const yaw=-1.913*greet+PI*windowed(10.119,11.07,17.165,18.231,q)+.227*s.fire;
   const stride=.464,shift=q>10.48?3.281-z:z+2.76;
   const phase=PI*shift/stride;
   const nod=sin(3.552*t)*.012+.05*pace*abs(sin(phase));
   crew.node.position.set(.007+.037*pace*sin(phase),2.688+nod-.056*greet,z);
   crew.node.rotation.y=yaw;
   crew.pose(t,s,bend,.393*greet-.194*s.space+.084*sin(2.551*t),.447*sin(.676*t)*(1-greet),.051*cos(t*4.32),.286+.296*greet);
   for(let j=0;j<2;j++){
     const k=sides[j],f=mod(shift/stride*.5+j*.5,1);
     const swing=clamp(f*2-1),lift=sin(PI*swing)*pace;
     const step=(f<.5?1-4*f:2*smooth(0,1,swing)-1)*pace;
     const hip=v(k*.151,-.29,0);
     const ankle=v(k*.151,(1.767-crew.node.position.y+.137*lift)/.821,.5*stride/.821*step);
     const knee=lerp(hip,ankle,.495);
     const extra=Math.sqrt(max(.007,.456**2-.25*hip.distanceToSquared(ankle)));
     knee.addScaledVector(v(0,ankle.z,hip.y-ankle.y).normalize(),extra);
     const [a,b,foot]=legs[j];
     link(a,hip,knee);link(b,knee,ankle);foot.position.copy(ankle);foot.rotation.x=.184*lift*sin(TAU*swing);
     const palm=v(k*.411,-.428+.062*step,.141-.293*step);
     if(k===1){
       palm.lerp(v(.216,.088,.392),.853*s.high);
       crew.arm(k,palm,1.607,.159);
     }else{
       const mark=fromRoot(crew.node,toRoot(guest.node,at(ticket,v(-.021,.022,.141))));
       punch.position.copy(lerp(place(palm,0,-.099,.064),place(mark,0,.204*(1-press),0),reach));
       crew.arm(k,place(punch.position,0,.092,-.057),1.355,-.32);
     }
   }
 });
}

function engineer(rig,root){
 const {node,arm,pose,torso}=actor(rig,root,[.878,4.071,2.572,3.21],
    {style:2,skin:0,hair:0x592128,coat:0x193d62,trim:sun,hat:0xa61b2a,scale:.716,seed:2.17,gloves:true,sitting:false});
 const panel=new Shape();
 panel.block(v(0,2.937,3.809),2.844,.027,2.791,umber,.271);
 panel.block(v(0,3.332,2.463),2.993,.864,.093,navy,.187);
 panel.block(v(0,3.908,2.463),2.958,.273,.064,0x512d24,.234);
 for(let k of sides){
   panel.rod(v(k*1.113,3.041,2.596),v(k*1.113,4.051,2.596),.055,bronze,9,.583);
   panel.rod(v(k*1.253,3.15,2.597),v(k*1.253,3.856,2.597),.042,gold,9,.676);
   panel.rod(v(k*1.277,3.856,2.597),v(k*.204,3.856,2.597),.039,gold,9,.641);
   panel.block(v(k*1.123,3.027,3.223),.582,.208,.382,0x683623,.241);
   for(let j=0;j<5;j++){
     let x=k*(.907+j*.105);
     panel.rod(v(x,3.122,3.25),v(x,3.216,3.289),.026,bronze,7,.62);
     ball(panel,x,3.211,3.285,.038,.04,.048,j%3===0?teal:cherry,.632,7,4);
     ball(panel,x,3.156,3.168,.038,.023,.029,j%2===0?0xffba53:0xf14f1d,-.81,6,4);
   }
   for(let z of [2.73,3.85,5.084]){
     panel.block(v(k*1.426,3.482,z-.015),.108,1.093,.091,bronze,.473);
     panel.block(v(k*1.371,3.482,z-.011),.024,1.093,.034,gold,.649);
   }
   panel.block(v(k*1.361,3.028,3.974),.199,.056,2.667,gold,.439);
   panel.block(v(k*.827,4.009,3.86),1.315,.087,2.694,navy,.317);
   panel.block(v(k*1.384,3.962,3.867),.069,.046,2.684,0xffcb4a,-.872);
 }
 panel.cyl(v(-.461,3.418,3.077),.036,.387,bronze,9,.68);
 panel.hoop(v(-.461,3.431,3.199),axisZ,.274,.029,cherry,18,6,.508);
 for(let j=0;j<4;j++){
   const a=j*PI*.5;
   panel.rod(v(-.461,3.431,3.199),v(-.461+.275*cos(a),3.431+.275*sin(a),3.199),.016,gold,6,.761);
 }
 ball(panel,-.461,3.431,3.201,.068,.068,.066,gold,.616,9,5);
 rig.light(root,v(-.12,3.824,2.653),1.862,0xff7c23,.336,.051);
 panel.cyl(v(.846,2.969,4.104),.333,.069,bronze,14,.394);
 panel.cyl(v(.846,3.022,4.104),.349,.066,0x56212b,16,.245);
 panel.cyl(v(.846,3.046,4.104),.352,.014,gold,16,.472);
 ball(panel,.846,3.053,4.104,.35,.054,.35,wine,.144,16,6);
 const rest=new Shape();
 rest.block(v(0,-.166,-.391),.864,.399,.093,umber,.253);
 ball(rest,0,-.016,-.389,.433,.095,.075,wine,.199,16,6);
 ball(rest,0,-.105,-.343,.423,.171,.085,wine,.179,12,6);
 for(let k of sides){
   rest.rod(v(k*.414,-.351,-.406),v(k*.414,-.007,-.406),.027,gold,7,.513);
   ball(rest,k*.414,-.017,-.406,.039,.05,.038,bronze,.536,8,4);
 }
 curve(rest,r=>v(.412*cos(PI*r),-.026+.116*sin(PI*r),-.409),12,.018,gold,.577,6);
 rig.bind(node,rest);
 for(let j=0;j<6;j++)panel.block(v(-1.163+j*.388,2.957,3.916),.383,.014,1.478,j%2?0x51222a:0x441d27,.264);
 for(let k of sides){
   panel.block(v(.788*k,3.245,2.978),.676,.115,.218,bronze,.534);
   panel.block(v(.788*k,3.244,3.094),.602,.066,.021,0xe8651e,-.761);
   for(let j=0;j<7;j++)panel.block(v(.788*k+(j-3)*.079,3.244,3.115),.032,.083,.047,navy,.473);
 }
 panel.block(v(0,3.126,2.776),2.765,.411,.592,navy,.269);
 panel.block(v(0,3.344,2.898),2.887,.062,.409,bronze,.523);
 for(let i=0;i<5;i++){
   const x=(i-2)*.47;
   const gauge=(a,z,r,c,f)=>panel.rod(v(x,3.543,a),v(x,3.543,z),r,c,12,f);
   gauge(2.763,2.913,.196,navy,.215);gauge(2.913,2.984,.183,gold,.698);
   gauge(2.984,2.994,.144,cream,-.809);
   const arm=new Shape();
   arm.bar(v(0,-.016,0),v(0,.124,0),.027,.018,cherry,.24,axisZ);
   const needle=rig.part(root,arm,x,3.541,3.007);
   rig.act((t,s)=>{needle.rotation.z=.557+.485*sin(t*1.887+i)+sin(t*31)*.039-s.fire*1.946});
   panel.cyl(v(x,3.406,3.037),.066,.103,i===1?0x4ffbba:lemon,8,-.54);
 }
 for(let k of sides){
   let x=k*1.123;
   panel.rod(v(x,2.923,5.197),v(x,3.79,5.197),.023,gold,8,.733);
   ball(panel,x,3.836,5.191,.098,.098,.098,0xffc245,-.928);
   rig.light(root,v(x,3.837,5.205),.924,0xff9128,.62);
 }
 rig.bind(root,panel);
 const cord=new Shape(),bar=new Shape(),lever=new Shape(),grip=new Shape();
 cord.rod(v(),v(0,1),.021,umber,8,.271);
 cord.rod(v(.011,0,.013),v(.011,1,.013),.009,gold,5,.688);
 bar.rod(v(0,.028),v(0,.202),.045,bronze,8,.439,.021);
 bar.rod(v(0,.149),v(0,.163),.048,gold,8,.733);
 for(let k of sides){
   bar.rod(v(.143*k,0),v(.184*k,0),.056,gold,9,.672);
 }
 bar.rod(v(-.174,0),v(.174,0),.049,cherry,9,.42);
 lever.rod(v(),v(0,1),.026,bronze,8,.64);
 ball(grip,0,0,0,.073,.074,.071,red,.344,9,5);
 const string=rig.part(node,cord),whistle=rig.part(node,bar);
 const stick=rig.part(node,lever),throttle=rig.part(node,grip);
 rig.act((t,s,eye,bend)=>{
   const toot=windowed(15.964,16.481,16.706,17.098,s.sec)+windowed(17.023,17.382,18.153,18.482,s.sec);
   const rear=windowed(.213,1.295,3.18,4.706,mod(t+1.947,8.729));
   const glance=.113-1.089*rear-.635*toot;
   pose(t,s,bend,.087*cos(t*2.609)-.21*s.space-.145*toot,glance,.062*sin(t*2.752),.37+.492*rear);
   torso.rotation.y=.468*glance;
   const hand=v(-.496,.546-.279*toot,.383);
   whistle.position.copy(hand);link(string,v(-.493,1.189,.386),place(hand,0,.131,0));
   arm(-1,place(hand,0,-.061,-.046),.688,.097);
   const grip=v(.368,.014+.029*sin(t*2.891),.562-.294*s.boost);
   throttle.position.copy(grip);
   link(stick,v(.376,-.371,.545),grip);arm(1,place(grip,0,-.029,-.058),.721,.122);
 });
}


// A pocket orrery with an enameled globe, a tilted ring and a travelling moon.
function stargazer(rig,root){
 const {node,arm,pose}=actor(rig,root,stools[1][1],{skin:0,style:4,hair:0x722733,hat:teal,coat:0xe88616,trim:0x5e2252,scale:.757,seed:1.245});
 const stand=new Shape(),globe=new Shape(),moon=new Shape();
 stand.cyl(v(0,-.065),.13,.087,bronze,12,.511,.075);
 stand.cyl(v(),.036,.091,gold,9,.58);
 stand.hoop(v(0,.19),axisZ,.203,.014,gold,22,4,.64);
 stand.cyl(v(0,.381),.034,.063,bronze,8,.44);
 ball(globe,0,0,0,.138,.142,.138,0x219ada,.67,14,9);
 globe.hoop(v(),v(.252,.775,.124),.154,.013,0x7cf5f0,19,4,-.792);
 for(let i=0;i<7;i++){
   let a=i*2.399;
   ball(globe,.094*cos(a),.056*sin(a*2),.094*sin(a),.048,.032,.049,0x90e76a,.41,7,4);
 }
 ball(moon,.221,.048,0,.047,.047,.046,lemon,-.879,9,6);
 moon.rod(v(),v(.206,.041),.009,bronze,5,.744);
 const toy=rig.part(node,stand),earth=rig.part(toy,globe,0,.189,0);
 const satellite=rig.part(toy,moon,0,.183,0);
 rig.light(earth,v(0,.059,.121),.84,0x2fd3fa,.43,.071);
 rig.act((t,s,eye,bend)=>{
   let orbit=t*2.413+.61*sin(t*2.86);
   let lift=windowed(1.014,1.878,4.937,5.969,mod(t+.183,7.687))*(1-s.high);
   pose(t,s,bend,mix(.264-.14*lift,-.393,s.high),.196*cos(orbit)-.342*s.space,.123*cos(t*2.427),.281+.615*lift+.576*s.high);
   toy.position.set(-.046+.068*sin(t*1.88),.047+.169*lift,.483+.058*lift);
   toy.rotation.set(.036*cos(t*2.744),.058*sin(t*2.4),.122*sin(t*1.91));
   earth.rotation.y=t*2.401;satellite.rotation.y=orbit;
   arm(-1,at(toy,v(-.113,-.082,-.008)),.817,.15);
   arm(1,at(toy,v(.175,.066+.141*lift,-.019)),.326,-.077);
 });
}
function sleeper(rig,root){
 const {node,arm,pose}=actor(rig,root,stools[0][3],{skin:6,hair:0x302234,style:0,coat:0x4562a3,trim:cream,scale:.776,seed:4.646});
 const p=new Shape();
 ball(p,0,0,0,.323,.121,.199,cream,.088,12,6);
 for(const k of sides)ball(p,.297*k,0,0,.061,.094,.14,cream,.1,8,5);
 const cushion=rig.part(node,p);
 rig.act((t,s,eye,bend)=>{
   const awake=max(s.high,windowed(16.514,16.771,18.83,20.193,s.sec));
   const head=pose(t,s,bend,.275-.472*awake+.055*cos(1.839*t),-.421+.78*awake,-.408*(1-awake),.012+.798*awake,1-awake);
   cushion.position.set(.112,.261-.219*awake+.018*cos(t*1.839),.392);
   cushion.rotation.set(.056,-.239,-.236+.198*awake);
   head.position.y-=.055*(1-awake);head.position.x+=.079*(1-awake);
   arm(-1,at(cushion,v(-.277,-.081,.086)));arm(1,at(cushion,v(.217,-.091,.078)));
 });
}
