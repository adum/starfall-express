import {circuit} from '../line.js';
import {encounter,wormhole} from '../starline.js';
import {axisY,v,PI,windowed,smooth,max,mix} from '../math.js';

// The centre of the tube is (0, 0, 0). Two turns match the offset
// lanes of the maze and put the track back on axis at the platforms.
export function arcadeTurn(s,index){
 const k=Math.floor(index/circuit)%2?-1:1;
 return k*.67*(windowed(28,48,54,74,s)-windowed(74,94,100,120,s));
}
// Start levelling out beyond the orbital handoff. The camera trails
// the rear car by up to 34 m and must stay above the incoming rails.
export function arcadePitch(s,flight){
 return s<0?flight*smooth(-128,-238,s):flight;
}
export function arcadeRise(s){
 return 8.2*windowed(147,184,197,232,s)+5.7*windowed(234,261,265,296,s);
}

// One continuous dolly. First look through the glass, crane over the
// maze, then follow the side-scrolling islands and chase the fighters.
export function arcadeView(camera,target,route,{s,age},aspect,narrow,portrait){
 // Keep the orbital camera on its banking arc until clear of the tube.
 const tunnel=age<0&&encounter(route.index-1)===wormhole;
 const mixin=windowed(tunnel?-3:-3.87,tunnel?-1.83:-2.51,24.35,26.67,age);
 if(!mixin)return;
 const chase=windowed(.27,3.61,5.37,9.12,age);
 const run=windowed(5.03,9.47,12.06,16.62,age);
 const fly=smooth(12.82,16.74,age);
 const fleet=windowed(14.288,16.35,19.31,20.655,age);
 const enter=smooth(.144,-2.33,age);
 const boss=windowed(17.8,20.72,22.85,24.91,age);
 const rear=route.at(s);
 const mid=route.at(s+19);
 const front=route.at(s+38);
 const x=.25*rear.x+.5*mid.x+.25*front.x;
 // Wide enough to see the side-scrolling stage on a portrait phone.
 // Keep the rear carriage in view as the train drops off the second hill.
 const side=run*(1-.162*portrait);
 const reach=8.3+9.6*enter-6.39*portrait*(1+enter)+4.68*chase+side*29.7-2*fly;
 const depth=21+6*narrow+7*enter-30.5*side-2*chase-1.7*fly+1.287*fleet;
 const lift=9.12+2*narrow+4.1*enter+31.3*chase+4.47*run+1.8*fly-1.27*boss;
 const base=mix(rear.y,mid.y,run);
 const p=v(x+reach,base+lift,rear.z+depth);
 const look=route.at(s+19.8+4*fly+3*chase-4.1*run*portrait);
 look.x=x-.63*fly+6.51*enter*(1-portrait);
 look.y=mix(base,mid.y,.7*enter)+4.15+6.1*enter-1.86*chase+4.8*run+4.23*fly+2.25*boss+2.43*fleet;
 camera.position.lerp(p,mixin);
 target.lerp(look,mixin);
 camera.up.lerp(axisY,mixin).normalize();
 const lens=54+5.3*narrow+2.63*enter+4.8*chase+4.39*run+4.86*fly;
 const width=.584+.16*enter+.092*fly+.087*chase+.16*run;
 return {mixin,fov:max(lens,Math.atan(width/aspect)*360/PI)};
}

// The same pair of traces runs through all three boards. They change
// colour as the train climbs off one board and onto the next.
export function arcadeBed(b,route,s,strip){
 for(let j=0;j<24;j+=2){
   const t=s+j;
   const a=route.frame(t),q=route.frame(t+2);
   const c=t<0?0xff4b86:t<144?0x247aff:t<288?0xffba30:0x1be4fa;
   const gold=t>=144&&t<288;
   strip(b,a,q,0,-.69,4.56,.506,0x151235,.68);
   for(const k of [-1,1]){
     strip(b,a,q,k*2.123,-.438,.384,.368,gold?0x96244b:0x292568,.59);
     strip(b,a,q,k*2.241,-.296,.22,.124,c,-1);
     strip(b,a,q,k*2.247,-.707,.12,.208,c,-.84);
     if(j%6===0){
       const {r,u,f}=a;
       b.box(a.xyz(k*2.231,-.38),r.multiplyScalar(.242),u.multiplyScalar(.211),f.multiplyScalar(-.17),gold?0xffffc7:0xf46daa,-.82);
     }
   }
 }
}
