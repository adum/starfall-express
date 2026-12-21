import {max,PI,axisY,windowed} from '../math.js';

// The long aisles curve just enough to bring the spines on the outside
// of a bend into view. Through each doorway the engineer sees straight on.
export function libraryTurn(s){
 return .278*windowed(-17,44,57,113,s)-.262*windowed(62,123,144,204,s)
   +.245*windowed(151,210,238,300,s)-.28*windowed(245,307,335,396,s)
   +.089*windowed(353,422,444,522,s);
}
export function libraryView(camera,target,route,{s,age},aspect,narrow,portrait){
 const mixin=windowed(-3,-1.976,24.33,26.88,age);
 if(!mixin)return;
 const p=route.frame(s-18.36-3.14*narrow,10).xyz(2.72-1.36*narrow-1.26*portrait);
 const floor=route.at(s).y;
 p.y=floor+7.27+1.02*narrow+.55*max(0,p.y-floor);
 const q=route.at(s+26);
 q.y+=8.42+.741*portrait;
 camera.position.lerp(p,mixin);
 target.lerp(q,mixin);
 camera.up.lerp(axisY,mixin).normalize();
 return {mixin,fov:max(61.4+2.2*narrow,Math.atan(.565/aspect)*360/PI)};
}

export function libraryBed(b,route,s,strip){
 for(let j=0;j<24;j+=2){
   const a=route.frame(s+j),d=route.frame(s+j+2);
   strip(b,a,d,0,-.778,4.46,.69,0x542332,.13);
   for(const sign of [-1,1]){
     strip(b,a,d,2.13*sign,-.603,.221,.61,0x843532,.268);
     strip(b,a,d,2.104*sign,-.282,.139,.095,0xf7ae43,.65);
   }
 }
}
