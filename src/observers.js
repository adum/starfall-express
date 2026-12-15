import {v,sin,cos,PI,TAU,max,min,lerp,dir,place,cross,mix,clamp,smooth,tint,axisX,axisY,axisZ,windowed,mod} from './math.js';
import {Shape} from './shape.js';
import {curve} from './astronomy.js';
import {inBlizzard} from './line.js';
import {face,ball,cream,umber,ink,coal,teal,deep,lemon,chalk,gold,bronze,navy,sun,silk,ivory,red,cherry,wine,aqua} from './puppets.js';

import {sleeve,jacket} from './puppets.js';
import {tabby} from './tabby.js';
import {charm,chart} from './souvenirs.js';

// A pair of opera glasses comes off the ledge and up to the passenger's
// eyes. Both grips are in the instrument's local coordinates.
function fieldGlasses(rig,root){
 const glass=new Shape();
 for(let k of [-1,1]){
   let tube=(a,d,r,col,r2=r,finish=.51)=>glass.rod(v(k*.167,0,a),v(k*.167,0,d),r,col,16,finish,r2);
   tube(-.032,.076,.108,umber);
   tube(.075,.161,.105,gold,.124);
   tube(.152,.371,.135,deep,.16);
   tube(.354,.404,.17,bronze,.174);
   tube(.386,.41,.179,gold);
   tube(.409,.423,.141,ink);
   ball(glass,k*.167,0,.421,.12,.12,.047,0x135487,.962);
   ball(glass,k*.167-.026,.046,.46,.036,.03,.009,0x94f9ff,-.794,7,5);
 }
 glass.rod(v(-.148,0,.16),v(.148,0,.16),.039,bronze,9,.572);
 glass.rod(v(0,0,.117),v(0,0,.241),.05,gold,10,.77);
 return rig.part(root,glass);
}
function armBend(a,w,pole){
 const line=dir(a,w);
 pole.addScaledVector(line,-line.dot(pole)).normalize();
 let r=Math.sqrt(max(.0021,.393**2-.25*a.distanceToSquared(w)));
 return lerp(a,w,.492).addScaledVector(pole,r);
}
export function observers(rig,root){
 const hero=face(rig,root,{detail:true}),body=new Shape();
 jacket(body,teal,cream,sun,true);
 const torso=rig.part(root,body),cat=tabby(rig,root);
 const arms=[-1,1].map(k=>sleeve(rig,root,teal,chalk,k,k<0,.111,lemon));
 const glasses=fieldGlasses(rig,root),pendant=charm(rig,root),atlas=chart(rig,root);
 const guest=rig.guest('friend',hero.h,.784);
 const legs=new Shape();
 for(let k of [-1,1]){
   legs.rod(v(k*.154,-.582),v(k*.174,-.237),.138,navy,9,.208,.156);
   ball(legs,k*.154,-.554,.083,.153,.077,.202,umber,.215);
 }
 rig.bind(torso,legs);
 rig.act((t,s,eye,turn)=>{
   const age=s.sec,initial=s.flight===0,hello=guest.weight;
   // Two different greetings, a moment with the cat, then a closer look
   // through the glasses. The passengers settle back before the hatch moves.
   const waveA=initial?smooth(3.937,2.915,age):windowed(4.41,5.116,6.961,7.67,age);
   const waveB=windowed(14.982,15.721,16.491,17.471,age);
   const salute=inBlizzard(s.world)?windowed(8.129,9.171,12.692,13.682,s.age)*(1-hello):0;
   const wave=max(waveA,waveB,hello,salute);
   const action=s.flight%3;
   const pet=(1-salute)*(1-hello)*(initial?windowed(4.256,5.488,7.188,8.191,age):windowed(7.19,8.023,8.864,9.791,age));
   const engage=(1-salute)*(1-hello)*(initial?windowed(8.776,9.796,13.431,14.416,age):windowed(9.847,10.913,13.921,14.913,age));
   const lift=action===0?engage:0,play=action===1?engage:0,read=action===2?engage:0;
   const look=smooth(.682,.974,lift),scope=smooth(.083,.856,lift);
   const cover=smooth(3.64,4.174,s.cam),hold=smooth(2.251,4.71,s.cam);
   const adjust=windowed(2.925,3.647,4.177,4.808,s.cam);
   const go=s.space;
   const point=windowed(5.74,6.396,6.841,7.124,age)*(initial?0:1);
   const breath=sin(t*3.43)+.41*sin(t*5.217);
   const waveSpeed=sin(t*10.794+.62)+.274*sin(t*15.44)+.217*guest.pulse;
   const bob=.049*hello+.023*guest.pulse+.019*breath+.041*wave*cos(t*6.067)+.024*sin(t*2.2)*s.boost;
   const excited=.53+.47*sin(t*2.478+.092);
   const x=-.409+.046*sin(t*1.86)+.18*pet+.038*wave-.031*hold-.058*turn;
   const toy=pendant(t,play),map=atlas(t,x,read);
   const y=2.384+bob+.061*play+.138*hold-.058*s.fire*cos(t*3.17)+.041*pet-.036*look;
   const z=3.968+.069*wave-.135*hold-.133*scope-.123*read+.02*sin(t*1.77);
   torso.position.set(x,y,z);
   torso.rotation.set(.123+.027*breath,.119+.418*pet+.223*wave-.961*salute,-.096*pet+.054*sin(3.21*t),'YXZ');
   const at=p=>p.applyQuaternion(torso.quaternion).add(torso.position);
   const h=hero.h;
   const yawEye=Math.atan2(eye.x-x,eye.z-z);
   const pitchEye=Math.atan2(eye.y-2.989,Math.hypot(eye.x-x,eye.z-z));
   const watch=windowed(.5,1.6,2.19,3.28,mod(t+.504,6.71))*(1-wave);
   let yaw=mix(.229+.426*sin(t*1.045)+.117*sin(t*2.17),yawEye,.616+.327*wave);
   yaw=mix(yaw,.89+.103*cos(t*1.14),watch);
   yaw=mix(yaw,.417+.56*sin(t*1.611+.2*s.flight),scope);
   yaw=mix(yaw,1.149+.059*sin(t*3.31),pet);
   yaw=mix(yaw,.847+.213*sin(t*3.373),play);
   yaw=mix(yaw,.316*sin(t*2.384),read);
   yaw=mix(yaw,yawEye*.68+.638*sin(t*1.831),hold);
   yaw=mix(yaw,-1.186+.083*sin(4.12*t),salute);
   yaw=mix(yaw,yawEye,hello);
   let pitch=mix(-.222-.044*sin(t*1.9),-pitchEye,wave*.839);
   pitch=mix(pitch,-.118-.136*sin(t*2.284),scope);
   pitch=mix(pitch,.252+.046*cos(t*4.3),pet);
   pitch=mix(pitch,.284+.074*cos(4.372*t),play+read);
   pitch=mix(pitch,-.21-.254*go+.119*cos(t*2.68),hold);
   pitch=mix(pitch,-.361+.061*sin(3.597*t),salute);
   pitch=mix(pitch,-pitchEye+.159*guest.pulse,hello);
   h.position.copy(at(v(.016,.615,.043)));
   h.position.x+=pet*.027-.032*wave-.098*play;
   h.position.y+=.016*sin(t*4.851)+.023*pet;
   h.rotation.set(pitch,yaw,.144*wave+.089*sin(t*2.899)-.19*pet-.17*turn,'YXZ');
   h.scale.setScalar(1.005);
   const headPoint=p=>p.applyQuaternion(h.quaternion).add(h.position);
   const smile=clamp(.262+.53*wave+.372*excited+.262*pet+.48*go-.495*look-.281*adjust);
   hero.pulse(t,smile,.876*sin(t*2.02),pet*.757*smooth(.01,.82,sin(t*3.785)),cover);
   glasses.position.copy(lerp(v(x,1.754,3.957),headPoint(v(0,.013,.414)),lift));
   // Lift behind the coaming before pushing the lenses out over it.
   glasses.position.z=min(glasses.position.z+.073*sin(lift*PI),3.956+.584*smooth(2.314,2.768,glasses.position.y));
   glasses.rotation.set(pitch*lift+.38*(1-lift),yaw*lift,h.rotation.z*lift,'YXZ');
   const grip=(k)=>v(.288*k,-.099,.202).applyQuaternion(glasses.quaternion).add(glasses.position);
   cat(t,s,eye,yawEye,pet,look,hold,go,point,toy,read);
   for(let index=0;index<2;index++){
     let k=index*2-1;
     const a=at(v(.313*k,.04,.04));
     const rest=v(k===-1?-.772:.039,2.305+.007*cos(t*6.32),4.486);
     let wrist=rest.clone(),angles=v(1.533,.109*k,-.047*k);
     let pole=v(.644*k,-1,-.182);
     if(k<0){
       wrist.lerp(v(-.918-.102*waveSpeed-.14*salute,2.938+.131*hold+.066*hello+.063*cos(t*7.685)+.196*salute,4.363+.049*sin(t*6.153)+.16*salute),wave);
       angles.lerp(v(-.261,.31-1.36*salute,.123+.662*waveSpeed),wave);
       pole.lerp(v(-1,-.23,-.266),wave);
     }else{
       wrist.lerp(v(.479+.097*sin(4.11*t),3.062+.027*cos(t*3.291),4.116+.093*cos(t*4.11)),pet);
       angles.lerp(v(1.706,.165,-1.219),pet);
       pole.lerp(v(.981,-.467,-.756),pet);
       wrist.lerp(place(toy.grasp,-.017,-.033,-.013),toy.reach);
       angles.lerp(v(.193,.282,-.208),play);
       pole.lerp(v(.924,-.442,-.791),play);
     }
     wrist.lerp(map.edge(k),map.open);
     angles.lerp(v(.394,k*.213,-k*.228),map.open);
     wrist.lerp(grip(k),scope);
     angles.lerp(v(.474,yaw,-.319*k),scope);
     const brow=headPoint(v(k*.335,.159,.362));
     wrist.lerp(brow,adjust);
     angles.lerp(v(-.072,yaw,-.295*k),adjust);
     wrist.y+=.048*sin(lift*PI);
     arms[index](a,armBend(a,wrist,pole),wrist,angles,max(adjust,scope,map.open,.27*(1-wave)));
   }
 });
}