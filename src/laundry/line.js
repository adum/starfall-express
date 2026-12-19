import {axisY,v,windowed,PI,max} from '../math.js';

// Read the procession like a long illustrated strip. The horizon, viewing
// distance and vanishing point stay put for the full run along the roofs.
export function laundryView(camera,target,route,{s,age:t},aspect,narrow,portrait){
 const mixin=windowed(-3,-1.83,23.99,26.6,t);
 if(!mixin)return;
 const back=19.5+4*narrow;
 const y=route.at(s).y+8.34+.67*narrow;
 const lift=Math.max(0,route.at(s-back).y-route.at(s).y);
 camera.position.lerp(v(3.32-1.75*narrow-1.19*portrait,y+lift,back-s),mixin);
 camera.up.lerp(axisY,mixin).normalize();
 target.lerp(v(-.2,y-1.78-.35*lift,-s-21),mixin);
 return {mixin,fov:max(58.2+4*narrow,Math.atan(.611/aspect)*360/PI)};
}

export function laundrySpan(b,route,s,strip){
 for(let j=0;j<24;j+=3){
   const a=route.frame(s+j),end=route.frame(s+j+3);
   for(const side of [-1,1]){
     strip(b,a,end,side*1.711,-.987,.281,1.22,0x3e4851);
     strip(b,a,end,side*1.72,-.471,.51,.134,0xb0855b);
     strip(b,a,end,side*1.72,-1.633,.452,.159,0x202f3f);
     b.bar(a.xyz(1.896*side,-.493),end.xyz(1.896*side,-1.631),.14,.148,0x24313b);
     if(j===0&&s>=-24&&s<=432){
       const p=a.xyz(side*1.474,-1.07);
       b.bar(p,a.xyz(side*1.978,-29),.566,.732,0x263342);
       b.bar(a.xyz(side*1.491,-6.8),a.xyz(side*1.491,-1.4,6),.392,.317,0x586168);
     }
   }
 }
}
