import {v,axisX,axisY,PI,place,windowed,max} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,pose,lathe,join} from '../form.js';
import {hinge,strut} from '../pivot.js';
import {gold,honey,marine,aqua} from '../kit.js';
import {cloud,floss,periwinkle,indigo,peacock,silk} from './velvet.js';
import {stable} from './vela.js';

function thigh(){
 const b=new Shape();
 b.orb(v(0,0,.171),1.051,1.019,.681,periwinkle,16,10,.281,true,.72);
 b.rod(v(0,0,.233),v(0,0,.934),.997,periwinkle,14,.316,.591);
 b.orb(v(0,0,.97),.631,.684,.316,cloud,14,8,.317);
 for(let i=0;i<3;i++){
   const r=.611-.112*i;
   b.orb(v(0,r+.229,.395+i*.126),.206-.034*i,.171,.041,i?floss:honey,8,5,-.28);
 }
 return b;
}

function shin(){
 const b=new Shape();
 b.rod(v(),v(0,0,.951),.539,cloud,15,.282,.377);
 const sock=new Shape();
 lathe(sock,v(),[[.126,.51],[.179,.548,gold],[.231,.556,marine],
   [.288,.553,aqua,-.719],[.337,.537,marine],[.398,.508,gold],
   [.746,.461,peacock],[.813,.475,marine],[.866,.496,gold],
   [.934,.52,marine],[.958,.524,honey],[.993,.161,indigo]],14);
 join(b,sock,pose(v(),0,PI/2));
 return b;
}

function pad(){
 const b=new Shape();
 b.orb(v(0,.742),.62,.538,.664,cloud,14,8,.261);
 b.orb(v(0,.411,.206),.824,.402,1.113,periwinkle,14,8,.268);
 for(let i=-1;i<=1;i++){
   const z=.983-.177*i*i;
   b.orb(v(i*.477,.296,z),.334,.291,.511,cloud,11,6,.238);
   b.orb(v(i*.491,.263,z+.241),.262,.243,.31,silk,9,5,.448);
 }
 b.hoop(v(0,.868),axisY,.561,.113,gold,16,6,.622);
 return b;
}

// The ground anchors stay fixed through the long lean. Each of the
// three pairs has a different bend, from a forward elbow to a hock.
export function legs(station){
 const opt={far:169,shadow:74,mirror:58};
 const hip=station.batch(thigh(),6,opt),calf=station.batch(shin(),6,opt);
 const foot=station.batch(pad(),6,opt);
 const shadow=new Shape();
 shadow.quad(v(-1,0,1),v(1,0,1),v(1,0,-1),v(-1,0,-1),0);
 const shade=station.batch(shadow,6,{material:station.view.junctionFX.foot,shadow:0,mirror:0,order:-2});
 const stance=pose(stable,-.159);
 const limbs=[];
 for(const j of both){
   for(let i=-1;i<=1;i++){
     const root=v(j*(i?1.978:2.496),-1.407,i*3.061);
     const p=v(j*(i?2.29:2.902),0,i*3.712).applyMatrix4(stance);
     p.y=1.06;
     const pole=v(j*.347,-.144,i===1?.916:-1);
     limbs.push({j,i,root,p,pole});
   }
 }
 return ({body,t,sniff,hello})=>{
   for(const {j,i,p,pole,root} of limbs){
     const weight=i===1&&j===-1?windowed(13.212,13.578,13.761,14.067,t):0;
     const heel=place(p,-.157*weight,.485*weight,.181*weight);
     const ankle=place(heel,0,.891,0);
     const shoulder=root.clone().applyMatrix4(body);
     const span=max(2.113,ankle.distanceTo(shoulder)*.503);
     const knee=hinge(shoulder,ankle,pole,span,span*1.017);
     hip(strut(shoulder,knee,axisX));
     calf(strut(knee,ankle,axisX));
     foot(pose(heel,-.167+j*.227,.112*weight));
     shade(pose(place(p,0,.017,.261),0,0,0,(1-.261*weight)*1.604));
   }
 };
}
