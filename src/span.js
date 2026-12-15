import {v,axisY,axisZ,cos,sin,TAU,PI,blend,tint,place,lerp,mix} from './math.js';
import {signs,trail} from './wild.js';

const hues=[
 [0x103a45,0x346758,0xafcc48,0xfff268],
 [0x211e38,0x251734,0xfff3d2,0xff8009],
 [0x163456,0x056091,0x35dedd,0xfffcda],
 [0x351532,0x701624,0xedbb75,0x66fff9],
 [0x7c2c5d,0xd9474d,0xffb935,0xffeed4],
 [0x121a35,0x90504b,0xffad3e,0x35fff1]
];
export function alienSpan(b,route,s,i,strip){
 const [bed,base,edge,glow]=hues[i-6];
 const F=route.frame(s);
 // Split box girders below the original sleepers. Echo the architecture of
 // each planet, all the way down to the cadence of the running lights.
 for(let j=0;j<24;j+=2){
   let a=route.frame(s+j),c=route.frame(s+j+2);
   strip(b,a,c,0,-.698,4.006,.496,bed);
   for(let k of signs){
     const bx=(i===7?(s+j)%4===0:i===10&&(s+j)%6!==0)?bed:edge;
     strip(b,a,c,k*2.027,-.621,.381,.647,base);
     strip(b,a,c,k*2.132,-.382,.227,.227,bx,.41);
     strip(b,a,c,k*2.181,-.741,.081,.092,(s+j)%6===0?glow:edge,(s+j)%6===0?-.89:.3);
     if(j%4===0){
       let p=a.xyz(k*2.179,-.164);
       if(i===7||i===11)b.bar(a.xyz(k*2.137,-.45),p,.21,.39,glow,-.72);
       else {
         b.cyl(a.xyz(k*2.179,-.269),.148,.19,bed,6,.31,.169);
         b.orb(p,.114,.16,.114,glow,6,4,-.81);
       }
     }
   }
 }
 for(let k of signs){
   const q=(t,x,y)=>route.frame(s+24*t).xyz(k*x,y);
   if(i===6||i===10){
     // Braids of living roots, or a coloured sugar twist.
     for(let m of signs){
       let path=t=>q(t,1.964+m*.43*sin(t*TAU*2),-1.981-5.34*(1-sin(t*PI))**2+m*.57*cos(t*TAU*2));
       trail(b,path,25,t=>.24+.413*(cos(PI*t)**4),m<0?base:edge,.34,6);
       for(let j=1;j<6;j+=2){
         let p=path(j/6);b.rod(q(j/6,2,-.91),p,.085,base,5);
         if(m===1)b.orb(place(p,0,-.263,0),.258,.482,.258,glow,7,5,-.71);
       }
     }
     b.rod(F.xyz(k*1.666,-12),F.xyz(k*1.998,-.86),.914,base,7,.2,.544);
   }else if(i===7){
     for(let l=0;l<4;l++){
       const t=l/4;
       for(let h of signs){
         let a=q(t+.125,2,-1.152),p=q(t+.125+h*.116,2,-3.21),c=q(t+.125,2,-5.32);
         b.bar(a,p,.32,.23,h<0?edge:base);b.bar(p,c,.32,.23,h<0?base:edge);
       }
       b.bar(q(t+.125,2,-2.49),q(t+.125,2,-4.1),.58,.53,glow,-.74);
     }
   }else if(i===8){
     b.rod(F.xyz(k*1.922,-19),F.xyz(k*1.815,-.82),.414,base,8,.37,.825);
     for(let y of [0,1.13]){
       let path=t=>q(t,2.025,-1.02-y-4.12*sin(PI*t));
       trail(b,path,16,.19,y?edge:base,.36,6);
       for(let j=1;j<12;j+=2){
         let p=path(j/12);
         if(y)b.orb(p,.321,.31,.321,glow,6,4,-.52);
         else b.rod(p,q(j/12,2,-.875),.055,edge,5);
       }
     }
   }else if(i===9){
     for(let m of signs){
       let path=t=>q(m===1?.5*t:1-.5*t,1.8+.52*sin(t*PI),-13+t*6+6.07*sin(t*PI*.5));
       trail(b,path,10,t=>.19+1.268*(1-t)**2,edge,.07,7,true);
       for(let j=1;j<=5;j++){
         let t=j/6,pt=path(t);
         b.rod(pt,q(m===1?.5*t:1-.5*t,1.72,-.891),.348,edge,7,.11,.125,false);
       }
     }
   }else{
     for(let l=0;l<12;l++){
       const t=l/12,len=1.93+7.64*(cos(t*PI)**4),x=1.79;
       b.rod(q(t,x,-len-.5),q(t,x,-.86),.341,base,8,.78);
       b.rod(q(t,x,-len-.63),q(t,x,-len),.379,edge,8,.65);
       b.rod(q(t,x,-len-.96),q(t,x,-len-.61),.144,glow,8,-.92,.31);
     }
   }
 }
}
