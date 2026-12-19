import {T,v,sin,cos,PI,atan2,max,abs} from './math.js';
import {Shape} from './shape.js';
import {coat,shield,levy,sword,pike,shaft,longbow,boot,mail,steel} from './siege-knight.js';
import {iron,silk} from './castle-fabric.js';

function segment(r,c,finish){
 const b=new Shape();
 b.block(v(),r,r,1,c,finish);
 return b;
}
function mitten(c,w,h,d){
 const b=new Shape();
 b.block(v(),w,h,d,c,.33);
 return b;
}
export function garrison({cast}){
 const {batch,visible,eye,set}=cast;
 const root=new T.Matrix4(),joint=new T.Matrix4(),matrix=new T.Matrix4();
 const body=[false,true].map(team=>({
   close:batch(coat(team),385,true),mid:batch(levy(team,true),1930),far:batch(levy(team),3180),
   shield:batch(shield(team),385,true),spear:batch(pike(team),385,true)
 }));
 const archer=batch(coat(true,true),190,true),blade=batch(sword(),735,true);
 const limb=batch(segment(.277,mail,.24),3690,true),legs=batch(segment(.318,iron,.137),3220,true);
 const glove=batch(mitten(steel,.319,.316,.329),1660,true);
 const shoe=batch(mitten(boot,.374,.276,.56),1640,true);
 const bow=batch(longbow(),158,true),bowstring=batch(segment(.032,silk,.117),320);
 const arrow=batch(shaft(),414);
 function add(mesh,...args){
   set(joint,...args);
   mesh.setMatrixAt(mesh.count++,matrix.multiplyMatrices(root,joint));
 }
 function reach(mesh,x,y,z,a,b,c){
   const u=a-x,d=b-y,f=c-z,l=Math.sqrt(u*u+d*d+f*f);
   add(mesh,x+u*.5,y+d*.5,z+f*.5,atan2(u,f),-atan2(d,Math.sqrt(u*u+f*f)),0,1,1,l);
 }
 const hands=(k,x,y,z,elbow)=> {
   reach(limb,.579*k,1.947,0,.782*k,elbow,z*.29);
   reach(limb,.782*k,elbow,z*.29,x,y,z);
   add(glove,x,y,z);
 };
 // All tools share the same walking rig. On ladders the hands alternate
 // with the opposite knee. Archers pull the nock back to the cheek.
 function man(team,x,y,z,yaw,size,step,kind='spear',action=0,salute=0){
   if(!visible(x,y+1.6*size,z,3.61*size))return;
   const d2=(x-eye.x)**2+(y-eye.y)**2+(z-eye.z)**2;
   const clan=body[team],shoot=kind==='bow',ride=kind==='ride',up=kind==='climb',ram=kind==='ram';
   const walk=sin(step),knee=cos(step),moving=!(shoot||ride||ram);
   const lift=moving&&!up?.129*abs(walk):0;
   const gait=up?-.187:ram?.201*action:shoot?0:.104;
   set(root,x,y+lift*size,z,yaw,gait,.041*walk,size);
   const base=shoot?archer:clan.close;
   if(!shoot&&!ride&&!up&&!ram&&(d2>53**2||base.count>365)){
     add(d2<132**2?clan.mid:clan.far,0,0,0,0,0,.046*knee);return;
   }
   base.setMatrixAt(base.count++,root);
   for(let k=-1;k<=1;k+=2){
     let swing=k*walk,side=.284*k;
     let toeZ=ride?.41:up?.381:shoot?.271*k:ram?.312*k-.165*action:.548*swing;
     let toeY=ride?.116:up?.381+.366*swing:.144-lift+(moving?.373*max(0,k*knee):0);
     const kneeY=ride?.64:.5+toeY*.491,kneeZ=toeZ*.44+(ride||up?.45:.153);
     if(ride)side=.681*k;
     reach(legs,.27*k,1.132,0,side,kneeY,kneeZ);
     reach(legs,side,kneeY,kneeZ,side,toeY,toeZ);
     add(shoe,side,toeY,toeZ+.069);
   }
   if(shoot){
     const draw=action,pull=.78-1.137*draw,handY=1.824+.297*draw;
     hands(-1,-.134,handY,.987,1.792);
     hands(1,.131,handY,pull,1.637+.462*draw);
     add(bow,-.134,handY,.987);
     for(const k of [-1,1])reach(bowstring,-.134,handY+1.601*k,.409,.131,handY,pull);
     if(draw>.052)add(arrow,0,handY+.119,pull+2.163);
   }else if(up){
     for(const k of [-1,1])hands(k,k*.699,2.263-.47*k*walk,.548,1.913-.112*k*walk);
     add(clan.shield,0,1.547,-.634,PI,.112,0,.839);
   }else if(ram){
     for(const k of [-1,1])hands(k,k*.452,1.965+.27*action,.774,1.406);
   }else{
     const lift=salute*.851;
     hands(1,.633,1.393+.174*walk,.557,1.469);
     add(clan.shield,.581,1.524+.124*walk,.741,.363,action*-.126,.094*walk);
     hands(-1,-.744,1.639+.241*walk+lift,.447+.24*action,1.497+.534*lift);
     const spear=kind==='spear'||ride;
     add(spear?clan.spear:blade,-.744,1.639+.241*walk+lift,.447+.24*action,0,
       spear?.218+.122*walk+.363*action-.35*salute:.432+1.243*action+.18*knee-.57*salute,
       .179+.235*knee+.17*salute);
   }
 }
 return {man,arrow};
}
