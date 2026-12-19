import {v,PI,TAU,axisX,cos,sin,floor,mod,mix,step,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {both} from '../form.js';
import {opal,iris,orchid,brass,teal,prism} from '../basalt/stone.js';
import {child,tailor} from '../tailor.js';
import {delegate} from '../basalt/vault.js';
import {glove} from '../basalt/regent.js';
import {trim} from '../palette.js';
import {ice,lemon} from '../kit.js';

// Three crystals, two hands. Each throw crosses the body. The catching
// hand carries its crystal inwards through a low arc before sending it
// back. Using an absolute throw number makes every catch seekable.
const flight=2.321;
function carry(u,side){
 if(u<flight-1){
   const t=u/(flight-1);
   return v(side*mix(.452,1.147,step(t)),-.531+.091*sin(PI*t),1.121);
 }
 const t=(u-flight+1)/(3-flight);
 return v(side*mix(1.147,.452,step(t)),-.531-.317*sin(PI*t),1.121);
}

export function cascade(time,hands,throws){
 const beat=time/.414;
 for(let i=0;i<2;i++){
   const u=mod(beat-i,2),side=both[i];
   hands(carry(u,side),side,u);
 }
 for(let i=0;i<3;i++){
   const u=mod(beat-i,3);
   const n=floor((beat-i)/3)*3+i,side=both[mod(n,2)];
   if(u>=flight){
     throws(carry(u-1,-side),i,0);
   }else{
     const t=u/flight,lift=4*t*(1-t);
     const p=v(mix(.452,-1.147,t)*side,-.531+1.817*lift,1.121+.067*lift);
     throws(p,i,lift);
   }
 }
}

function stone(colors){
 const b=new Shape(),[middle,edge]=colors;
 opal(b,v(0,-.231),v(0,.233),.174,middle,edge,5);
 b.hoop(v(),axisX,.17,.023,edge,9,4,-.683);
 b.orb(v(.047,.071,.137),.048,.049,.045,ice,6,4,-.927);
 return b;
}

export function jugglers(station,count){
 const {batch}=station;
 const {detail,embroidery}=tailor(station,count);
 const bodies=[0,1,2].map(i=>batch(delegate(i,false),count,{far:82,shadow:49,mirror:39}));
 const palm=detail(glove(),2);
 const gems=[[brass,lemon],[iris,orchid],[teal,prism]].map(c=>detail(stone(c)));
 const b=new Shape();
 for(const j of both){
   b.orb(v(j*.785,.062,1.711),.264,.424,.174,trim,9,6,-.916);
   b.orb(v(j*.758,.123,1.824),.104,.177,.085,lemon,7,4,-.929);
 }
 const lights=embroidery(b);
 return ({basis,time:k,glance,tilt,hello,blink,colors,style})=>{
   const lean=.061*cos(4.437*k);
   const origin=v(0,1.943+.113*sin(k*3.53)+.184*hello);
   const stage=child(basis,origin,.779*glance);
   const head=child(stage,v(),.077*sin(k*7.598),.562*tilt,lean,.469);
   bodies[style](head);
   lights(child(head,v(),0,0,0,v(1,1-.924*blink,1)),colors);
   cascade(k,(p,j,u)=>{
     const wave=sin(u*PI)*.316;
     palm(child(stage,p,-j*.311,1.249+.473*wave,-j*(.383+wave),.318));
   },(p,i,lift)=>{
     const spin=k*6.538+i*TAU/3;
     const size=.741+.206*lift+.182*hello*lift;
     gems[i](child(stage,place(p,0,.319,0),spin,lift*PI*1.46,spin*.517,size));
   });
 };
}
