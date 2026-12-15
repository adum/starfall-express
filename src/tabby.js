import {v,PI,TAU,cos,sin,smooth,max,min,place,mix,windowed,mod,axisY,clamp,lerp} from './math.js';
import {Shape} from './shape.js';
import {ball,link,eye,blinking,navy,teal,deep,gold,cream,red,cherry,umber,ink,lemon} from './puppets.js';
import {curve} from './astronomy.js';

const fur=0xf58526,stripe=0xa94021,white=0xffefcc,pink=0xfb8782,muzzle=0xffdb98;
function ear(b,k){
 const a=v(-.14*k,-.022,.064),c=v(.121*k,-.104,.062),t=v(.103*k,.198,-.039),m=v(.062*k,-.074,-.125);
 b.tri(a,t,c,fur,.13);b.tri(c,t,m,stripe,.167);b.tri(m,t,a,fur,.143);
 b.tri(v(-.076*k,-.019,.078),v(.078*k,.128,.011),v(.091*k,-.064,.073),pink,-.18);
 ball(b,t.x,t.y,t.z,.016,.02,.016,fur,.134,7,4);
}
export function tabby(rig,root){
 const body=rig.pivot(root,.636,2.24,4.083);
 const b=new Shape();
 ball(b,0,.092,-.029,.285,.361,.264,fur,.122,17,10);
 ball(b,0,.124,.123,.211,.294,.142,white,.023,13,8);
 b.cyl(v(0,.269,0),.24,.091,0x087d98,17,.344);
 ball(b,0,.254,.266,.061,.073,.056,gold,.699,10,6);
 ball(b,0,.219,.311,.019,.011,.011,ink);
 for(let k of [-1,1]){
   ball(b,k*.203,-.103,-.109,.166,.22,.209,fur,.159);
   for(let j=0;j<2;j++)ball(b,k*.251,.122-.099*j,.052,.042,.041,.105,stripe,.25);
 }
 rig.bind(body,b);
 const head=rig.pivot(body,0,.464,.064),face=new Shape();
 ball(face,0,.023,0,.342,.296,.286,fur,.056,21,12);
 ball(face,0,-.107,.041,.331,.173,.221,white,.097,18,10);
 ball(face,0,-.148,.158,.248,.134,.119,white,.087,16,9);
 for(let j of [-1,0,1]){
   let end=v(j*.094,.122+.061*!!j,.261-.019*!!j);
   curve(face,t=>v(j*(.126-.038*t),mix(.293,end.y,t),.278*Math.sqrt(max(.0,1-(((.293*(1-t)+end.y*t-.023)/.296)**2)-((j*.108/.336)**2)))+.009),10,t=>.029*(1-.788*t),stripe,.107,6);
 }
 const ears=[],eyes=[],feet=[],forelegs=[];
 for(let k of [-1,1]){
   const e=new Shape();ear(e,k);ears.push(rig.part(head,e,k*.205,.196));
   eyes.push(eye(rig,head,k,true,true));
   for(let j of [0,1]){
     const p=v(k*.324,.006-j*.076,.057);
     face.rod(p,v(.241*k,-.04-j*.053,.198),.03,stripe,8,.15,.011);
   }
   ball(face,.068*k,-.113,.245,.111,.077,.064,0xfff3ce,.049,11,8);
   const lip=t=>v(k*(.004+.077*t),-.128-.021*sin(PI*t),.309+.002*sin(PI*t));
   curve(face,lip,6,.0074,umber,.1,5);
   for(let j of [-1,0,1]){
     face.rod(v(.147*k,-.113+.012*j,.256),v(.427*k,-.109+.093*j,.228),.005,white,4,-.489,.0019);
   }
   const leg=new Shape();
   leg.rod(v(),v(0,1),.112,fur,10,.099,.087);
   ball(leg,0,.013,0,.114,.209,.113,fur,.175);
   forelegs.push(rig.part(root,leg));
   let paw=new Shape();
   ball(paw,0,.053,-.105,.098,.11,.202,fur,.137);
   ball(paw,0,0,.029,.101,.084,.094,white,.10);
   for(let j of [-1,0,1])ball(paw,.054*j,-.036,.079,.043,.044,.046,white,.19,8,5);
   feet.push(rig.part(root,paw,.615+k*.169,2.275,4.539));
 }
 ball(face,0,-.086,.306,.036,.026,.019,0x843532,.136);
 rig.bind(head,face);
 // Each link follows the next point of a lazy S curve, including the white tip.
 const segments=[],hello=rig.guest('cat',head,.597);
 for(let j=0;j<16;j++){
   const b=new Shape(),r=.064+(j/16)*.023,c=j>13?white:j%4<2?fur:stripe;
   b.rod(v(),v(0,1.062),r,c,9,.229,r+.001);
   b.orb(v(0,0,0),r,.596,r,c,9,5,.195);
   if(j===15)ball(b,0,.985,0,r,.828,r,white,.173);
   segments.push(rig.part(root,b));
 }
 return (t,s,eye,heroYaw,pet,look,hold,go,point,toy,read)=>{
   const phase=t*2.917;
   const blink=blinking(t,4.287,1.872);
   const watch=windowed(.18,.83,2.23,3.91,mod(t+3.784,8.432));
   const hi=hello.weight,play=toy.reach*(1-hi),rear=watch*(1-pet)*(1-go)*(1-hi);
   const snooze=(1-hi)*windowed(9.595,11.061,12.7,14.223,s.sec)*(s.flight%3===0);
   const crouch=snooze;
   const lifted=max(windowed(1.079,1.493,2.041,2.406,mod(t,8.882))*(1-hold)*(1-pet),hi);
   const reach=sin(phase)+.447*sin(t*1.491);
   body.position.set(.631-.093*hold-.073*pet+.023*sin(t*1.45),2.24-.061*crouch+(.243+.046*sin(t*2.352))*hold,4.057-.156*hold);
   body.rotation.set(-.064*pet,.047+.057*sin(t*2.58),-.1*lifted+.03*reach);
   const attentive=clamp(look+point+go);
   head.position.set(-.041*pet,.519+.077*hi-.061*play+.016*hello.pulse+.012*reach-.253*crouch+.063*pet+.031*lifted,.061+.072*crouch-.065*pet);
   let yaw=mix(mix(.537*heroYaw-.074+.232*sin(t*1.296),-.962,rear),-.731,pet);
   yaw=mix(yaw,-.808,read);
   yaw=mix(yaw,Math.atan2(toy.end.x-.612,.433),play);
   head.rotation.set(-.163-.145*rear-.343*attentive+.21*snooze+.386*play+.494*read+.092*cos(t*2.45),mix(yaw-.105*look+.135*go,heroYaw,hi),
                     .092*sin(t*1.54)+.282*rear+.256*pet-.08*point+.176*hello.pulse,'YXZ');
   for(let i=0;i<2;i++){
     let k=2*i-1;
     const twitch=sin(t*33+.69*i)*windowed(.0,.125,.173,.42,mod(t+i*1.27,3.716));
     ears[i].rotation.set(.119*twitch+.06*reach, k*.178,-k*(.048+.592*pet+.392*hold+.289*twitch+.207*hello.pulse));
     eyes[i].scale.y=max(.044,blink*(1-.934*max(pet*(1-hi),snooze)));
     feet[i].position.y=2.283+.008*cos(phase+i)+(i===1?.225*lifted+.178*hi+.071*hello.pulse:0);
     feet[i].position.x=.615+k*.169-.049*hold;
     feet[i].position.z=4.539-.041*hold;
     let bat=(i===0?play:0)*smooth(2.372,2.593,toy.end.y)*smooth(.083,.953,cos(4.081*t-.632));
     feet[i].position.lerp(v(toy.end.x+.054,toy.end.y-.024,toy.end.z+.015),bat);
     link(forelegs[i],v(k*.155,.104,.083).applyQuaternion(body.quaternion).add(body.position),place(feet[i].position,0,.022,-.082));
     feet[i].rotation.x=(i===1?-.829*lifted-.486*hi:-.949*bat)+.055*sin(t*5+i);
   }
   let p=v(.797,2.083,3.837);
   for(let [j,o] of segments.entries()){
     let u=(j+1)/16,swish=sin(t*2.73-u*3.885)+.513*sin(1.68*t+u*1.665);
     let q=v(.784+.341*sin(u*1.916)+(.109+.038*pet+.064*hi)*swish*u,
       2.084+u*(.857+.381*reach*.293)-.32*hold*u+.087*sin(u*6+t*2.536),
       3.839+.137*sin(u*PI)+.142*u*swish-.143*u);
     link(o,p,q);p=q;
   }
 };
}
