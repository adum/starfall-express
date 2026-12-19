import {PI,max,windowed,smooth,axisY} from '../math.js';

// Wind between the flooded dolines, then straighten out for the nave.
export function cavernTurn(s){
 return .21*windowed(-30,35,65,119,s)-.308*windowed(67,132,151,221,s)
   +.247*windowed(161,220,241,308,s)-.067*windowed(258,306,334,401,s);
}

export function cavernView(camera,target,route,{s,age:t},aspect,narrow,portrait){
 const mixin=windowed(-3,-1.58,24.1,26.82,t);
 if(!mixin)return;
 const entrance=smooth(1.96,-1.58,t);
 const nave=windowed(14.72,17.63,21.87,24.61,t);
 const back=17.48+narrow*3.02+entrance*4.43+1.49*nave;
 const p=route.frame(s-back,8).xyz(2.86-1.58*narrow-1.26*portrait);
 const aim=route.at(s+21);
 p.y=route.at(s).y+7.41+.64*narrow+1.51*entrance+.81*nave;
 aim.y+=5.53+.48*entrance+2.48*nave;
 camera.position.lerp(p,mixin);
 camera.up.lerp(axisY,mixin).normalize();
 target.lerp(aim,mixin);
 const fov=max(60.4+3.12*narrow+3.18*nave,Math.atan(.536/aspect)*360/PI);
 return {mixin,fov};
}

// A narrow bridge with crossed braces, hand-cut pile heads and occasional
// lamps inside the hollow bronze collars. Keep the water visible between ties.
export function pitProps(b,route,s,strip){
 const wood=0x805137,oak=0x583a2d,iron=0x525770;
 for(let j=0;j<24;j+=3){
   const a=route.frame(s+j),end=route.frame(s+j+3);
   for(const k of [-1,1]){
     strip(b,a,end,k*1.03,-.664,.55,.48,wood,.349);
     strip(b,a,end,k*1.776,-.647,.141,.33,iron,.58);
     if(j%6!==0)continue;
     const x=1.91*k;
     const y=s+j<-42?-9:-3.65;
     b.rod(a.xyz(x*1.195,y),a.xyz(x,.092),.224,oak,7,.24,.175);
     b.bar(a.xyz(x*1.1,-1.94),a.xyz(x*.42,-.591),.181,.185,wood);
     b.bar(a.xyz(x*1.1,-1.99),end.xyz(x,-.646),.18,.174,oak);
     b.rod(a.xyz(x,-.351),a.xyz(x,.14),.217,iron,8,.68);
     if(j===6||j===18){
       b.rod(a.xyz(x,.152),a.xyz(x,.47),.102,0xffce72,8,-.94,.167);
       b.rod(a.xyz(x,.474),a.xyz(x,.579),.219,0x986739,8,.47,.081);
     }
   }
 }
}
