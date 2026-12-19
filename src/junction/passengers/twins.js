import {v,axisX,cos,sin,TAU,mod,fract,smooth,step,clamp,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {both} from '../form.js';
import {tailor,child,button} from '../tailor.js';
import {coat} from '../palette.js';
import {strut} from '../pivot.js';
import {sneaker,spring,acrobat,flounce,beanie,pinwheel} from './double.js';

// One oversized shoe between the pair of them. The lower twin follows
// a ballistic arc. The upper twin feels each bounce through the spring
// and is still heading down after the shoe leaves the ground again.
export function skip(distance,speed,k,hello){
 const stride=1.319,phase=fract(distance/stride);
 const moving=smooth(.04,.958,speed);
 const flight=clamp((phase-.149)/.702);
 const hop=4*flight*(1-flight)*moving;
 const lift=hop*.431;
 const boot=v(0,lift,stride*(step(flight)-phase));
 const toe=.468*lift*(1-2*flight);
 const wave=TAU*(phase-.148);
 const stretch=.128*sin(4.774*k)*(1-moving)-.204*cos(wave)*moving;
 const base=v(.064*sin(4.284*k),1.123+.931*lift+.069*stretch);
 const top=v(.146*cos(k*3.827)+.102*hello*sin(k*6.71),
   base.y+1.493+stretch+.295*hello,-.068*sin(wave)*moving);
 return {boot,toe,base,top,stretch};
}

export function twins(station,count){
 const {outfit,embroidery,detail}=tailor(station,count);
 const foot=outfit(sneaker()),coil=outfit(spring());
 const b=new Shape();
 b.rod(v(),v(0,0,1),.252,coat,9,.437);
 const ankle=outfit(b),body=outfit(acrobat(),2),palm=embroidery(flounce(),4);
 const cap=outfit(beanie()),rotor=detail(pinwheel()),eye=detail(button(),4);
 return ({basis,time:k,distance,speed,colors,glance,tilt,hello,blink})=>{
   const {boot,toe,base,top,stretch}=skip(distance,speed,k,hello);
   foot(child(basis,boot,0,toe),colors);
   const bridge=(a,b)=>basis.clone().multiply(strut(a,b,axisX));
   ankle(bridge(v(0,.418).add(boot),base),colors);
   coil(bridge(base,top),colors);

   function twin(p,sign,palette){
     const high=sign>0;
     const turn=glance*(high?.947:.563)+sign*.429*sin(3.831*k)*(1-.857*hello);
     const roll=.142*cos(3.954*k+sign*.676)+sign*.113*hello;
     const face=child(basis,p,turn,.641*tilt,roll,high?.911:1);
     body(face,palette);
     const shut=high?blink:windowed(.331,.405,.477,.561,mod(k,3.641));
     for(const j of both){
       const size=v(.166,.207-.189*shut,.144);
       eye(child(face,v(.289*j,.064,.728),.192*j,-.127,0,size));
       const salute=(j===sign?1:.284)*hello*(1.079+.311*cos(k*15.83+sign));
       const angle=-.475+.171*sin(4.331*k+j)+.376*stretch+salute;
       palm(child(face,v(j*.665,-.173),-.093*j,0,j*angle,v(j,1,1)),palette);
     }
     if(high){
       cap(face,palette);
       const spin=5.439*k+distance*3.12+hello*1.582;
       rotor(child(face,v(0,.829),spin));
     }
   }
   twin(base,-1,colors);
   twin(top,1,[colors[2],colors[1],colors[0]]);
 };
}
