import {axisY,max,PI,windowed} from '../math.js';

// A straight bore under the machine. Both runs of gallery walls share
// this axis, so the train and its escorts can run exactly abreast.
export function tunnelBend(s){
 return .18*windowed(-185,-120,-103,-37,s)-.22*windowed(434,509,536,648,s);
}
export function muralView(camera,target,route,{s,age},aspect,narrow,portrait){
 const mixin=windowed(-2.992,-2.011,24.46,26.78,age);
 if(!mixin)return;
 const p=route.frame(s-20.43-4.72*narrow,10).xyz(.89-.89*portrait);
 const floor=route.at(s).y;
 p.y=floor+6.742+.84*narrow+.57*max(0,p.y-floor);
 const look=route.at(s+26);
 look.y+=7.21+.329*narrow;
 camera.position.lerp(p,mixin);
 target.lerp(look,mixin);
 camera.up.lerp(axisY,mixin).normalize();
 return {mixin,fov:max(57.6+5.14*narrow,Math.atan(.667/aspect)*360/PI)};
}

export function dynamoBed(b,route,s,strip){
 for(let j=0;j<24;j+=2){
   const a=route.frame(s+j),d=route.frame(s+j+2);
   strip(b,a,d,0,-.712,5.326,.672,0x1a203f,.473);
   for(const k of [-1,1]){
     strip(b,a,d,k*2.37,-.378,.384,.234,0xbc672e,.526);
     strip(b,a,d,k*2.361,-.259,.147,.052,0xffcb66,-.705);
     strip(b,a,d,k*2.84,-.627,.673,.379,0x103953,.513);
     strip(b,a,d,k*2.89,-.426,.298,.046,0x30d6e5,-.931);
     if(j%4===0){
       const {p,r,f,u}=route.frame(s+j);
       b.box(p.addScaledVector(r,k*2.717).addScaledVector(u,-.356),r.multiplyScalar(.519),u.multiplyScalar(.127),f.multiplyScalar(.127),0xe29842,.627);
     }
   }
 }
}
