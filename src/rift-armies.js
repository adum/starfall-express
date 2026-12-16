import {sin,cos,abs,floor,PI,TAU,clamp,smooth,windowed,min,max} from './math.js';
import {floorAt} from './rift-terrain.js';
import {rumbleShift,arena,finalClash} from './rumble-line.js';

// Each rippling front is made of opposing files. The front pair trade
// places as winners and losers. Reserves stagger their charge, so a big
// hit can bowl over three or four rows in succession.
export function* ranks(land,files){
 const {route,rand:r}=land;
 function file(x,z,a,size,rows,first,beat,delay,power){
   const line=route.atZ(z);
   files.push({x:line.x+x,bank:x<0?-1:1,z,dx:cos(a),dz:-sin(a),a,size,rows,first,beat,delay,power,
     seed:r(0,TAU),spin:r.sign(),double:r.int(2,5),pace:r(8,16)});
 }
 for(const bank of [-1,1]){
   for(let j=0;j<36;j++){
     const front=54-19.4*j,side=j%2,period=r.pick([1.2,1.5,1.8,2.1]);
     const phase=r(0,TAU);
     for(let x=21+r(0,2);x<111;x+=r(2.14,3.1)){
       const curl=sin(.1*x+phase),z=front+3.16*curl+2*sin(.165*x+j)+r(-1.1,1.1);
       const a=-bank*(1.25-.372*curl+r(-.27,.21));
       const rows=x<38?r.int(2,3):r.int(3,4),size=r(.747,1.137);
       const ripple=.0191*x+.082*curl+r(-.083,.083);
       file(x*bank,z,a,size,rows,side,period,ripple,r(1,6.76)*(r()<.14?2.34:1));
     }
     if(j%6===0)yield;
   }
   // Larger free-for-alls run right up to the ballast.
   for(let lane=0;lane<3;lane++){
     for(let z=53+r(0,9);z> -603;z-=r(8.87,13.46)){
       const x=(bank>0?6.77:8.92)+lane*4.32+r(-.94,1.02);
       const size=bank>0&&lane<2?r(.73,.94):r(1.053,1.94);
       file(bank*x,z,-bank*r(.51,1.48),size,1,r.int(0,1),r.pick([1.2,1.5,1.8,2.1]),
         r()<.39?0:r(0,1.8),r(3.71,10.84));
     }
   }
   yield;
 }
}

// Unit flight time maps onto a ballistic rise and fall. The second,
// smaller arc is the bounce after the first landing.
export function bounce(t){
 const u=clamp(t),v=clamp((t-1)*3.1);
 return 4*(u*(1-u)+.104*v*(1-v));
}

export function melee(land,cast,files,effects){
 const {view,route}=land,eye=view.camera.position;
 const last=arena(route,finalClash,18*finalClash+rumbleShift(finalClash)).center;
 return state=>{
   const t=state.age;
   // Fix each wave at its point of origin. The rider can still start a
   // second wave as the final collision is rolling across the valley.
   const start=t-state.wave;
   const source=state.wave>=0&&state.wave<4.5?route.at(18*start+rumbleShift(start)+11):null;
   const since=t-finalClash,shock=since>=0&&since<4.5;
   if(source)effects.ripple(source,state.wave);
   if(shock)effects.ripple(last,since);
   for(const group of files){
     const {x,z,a,dx,dz,size,seed,rows,beat,first,delay,power,bank}=group;
     if(z>eye.z+24||z<eye.z-245)continue;
     const range2=(x-eye.x)**2+(z-eye.z)**2;
     if(range2>244**2||!cast.inFrame(x,12,z,33))continue;
     const ripple=source?state.wave-Math.sqrt((x-source.x)**2+(z-source.z)**2)*.012:-1;
     const boom=shock?since-Math.sqrt((x-last.x)**2+(z-last.z)**2)*.012:-1;
     const cheer=max(bounce(ripple/1.12),bounce(boom/1.12));
     const flip=smooth(0,1.12,ripple)+smooth(0,1.12,boom);
     for(let row=0;row<rows;row++){
       const cycles=(t-delay-row*.087)/beat,round=floor(cycles);
       const u=cycles-round,h=beat*u,hit=h>beat*.5?h-beat:h;
       const unison=round%group.double===0;
       const recovery=smooth(.72,1,u),run=smooth(.6,.98,u);
       const drive=windowed(-.216,-.034,.048,.26,hit);
       const stride=seed+t*group.pace+row*2.41;
       const angle=a+.12*sin(stride*.31);
       const burst=h<.38&&!row&&range2<92**2;
       if(burst)effects.bonk(x,floorAt(x-route.atZ(z).x,z)+1.34*size,z,h,size,group.spin);
       for(let side=-1;side<=1;side+=2){
         const team=side===1?first:1-first;
         const loser=unison||((round+row)&1)===team;
         const flying=loser||row>0;
         const p=u/(loser?.61:.43);
         const flight=flying?bounce(p):0;
         const recoil=smooth(0,.378,u)*(1-recovery);
         const miss=row?1.86:loser?3.23:.938;
         const gap=(row?1.19+2.25*row:1.066)+miss*recoil+.151*sin(seed+row+side)*sin(PI*u);
         const drift=.233*sin(stride*.47+side)+row*.284*sin(seed+side)+flight*.611*group.spin;
         const px=x+side*dx*size*gap-dz*drift,pz=z+side*dz*size*gap+dx*drift;
         if(!cast.inFrame(px,9,pz,24))continue;
         const line=route.atZ(pz);
         const ring=bank<0?windowed(-292,-268,-187,-158,pz)*smooth(-38,-25,px-line.x):0;
         const s=size*(row?1-.086*row:1)*(1+.098*sin(seed+side*row+side))*(1-.244*ring);
         const local=bank*max(3.91+1.06*s,bank*(px-line.x));
         const X=line.x+local,Y=floorAt(local,pz);
         const room=bank<0?1-.97*ring:smooth(11.6,18,local);
         const walk=stride+side*.73;
         const jolt=p-.994;
         const squash=1-.3*windowed(-.139,-.021,.054,.161,hit)
           +(flying?.19*flight-.37*windowed(-.073,-.012,.048,.165,jolt):0)+.047*sin(2*walk);
         const leap=(power*(row?.81:1)+.66*size)*flight+cheer*(7.14+power*.79);
         const lift=min(1.61,leap)*(1-room)+room*leap+.315*abs(sin(walk))*(1-flight);
         const y=Y+s*(1.031*squash+lift*.041)+lift;
         const d2=(X-eye.x)**2+(pz-eye.z)**2+(y-eye.y)**2;
         if(d2>232**2||!cast.inFrame(X,y,pz,s*2.49))continue;
         const turn=room*side*group.spin;
         const somersault=flying?smooth(0,.989,p):0;
         const spin=side*group.spin*TAU*(somersault+flip);
         const tilt=flying?flight*.57:0;
         const pitch=-.08+.271*run*(1-u)+.16*drive-tilt+(row?spin:0);
         const roll=.119*sin(walk)+side*(.28*drive-.56*flight)+(row?0:spin);
         const yaw=angle-side*(.784+.187*drive+.14*sin(walk*.6))+turn*flight*.82;
         cast.fighter(team,d2,X,y,pz,s,yaw,pitch,roll,squash,walk,max(flight,cheer),drive,-side);
         if(!row&&d2<51**2&&room>.62){
           if(flying&&jolt>0&&jolt<.38)effects.dust(X,Y,pz,jolt,s,team);
           if(flight>.31&&power>5.37)effects.dizzy(X,y,pz,t,s,flight,team);
         }
       }
     }
   }
 };
}
