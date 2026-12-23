import {axisY,dir,cross,mix,smooth,windowed,max,PI,cos,sin,TAU} from '../math.js';

// The train enters over one lip of the glass and climbs out over the
// opposite one. Both inclines run well beyond the diameter of the dish.
export const dishCenter=-208, radius=260, lip=26, bottom=-13.8;
export function dishTurn(s){
 return -.04+.26*windowed(-102,1,32,99,s)-.32*windowed(42,109,126,211,s)
   +.335*windowed(134,223,248,335,s)-.218*windowed(263,348,372,451,s);
}
export function dishRise(s){
 return 64*smooth(36,-138,s)+46*smooth(348,491,s)
   +3.3*windowed(63,130,141,210,s)-2.35*windowed(152,210,232,279,s)
   +3.9*windowed(222,292,301,367,s);
}
export const closure=6.65,dropX=-46,dropZ=-416,splash=19.93;
export const inDrop=t=>t>=-1.92&&t<24.56;

// A long sight line keeps the train low in frame and gives the swimmers
// room overhead. Look farther down into the dish during the descent.
export function dishView(camera,target,route,{age,s},aspect,narrow,portrait){
 const mixin=windowed(-3.41,-2.56,24.27,26.64,age);
 if(!mixin)return;
 const down=smooth(23,-109,s),up=smooth(334,481,s);
 const p=route.at(s),f=dir(route.at(s-13),route.at(s+27));
 f.y*=.775+.213*down;
 f.normalize();
 const r=cross(f,axisY).normalize(),u=cross(r,f);
 const x=9.047-narrow*2.49-portrait*1.36,y=8.786+.93*narrow+1.27*down;
 const offset=p.clone().addScaledVector(r,x).addScaledVector(u,y)
   .addScaledVector(f,-Math.sqrt(16.7**2-x*x-y*y));
 camera.position.lerp(offset,mixin).sub(p).setLength(16.7).add(p);
 camera.up.lerp(u,mixin).normalize();
 const ahead=p.clone().addScaledVector(f,15.24)
   .addScaledVector(u,mix(5.4,5.92,down)+.43*up-.418*portrait)
   .addScaledVector(r,-.09+.358*portrait);
 target.lerp(ahead,mixin);
 return {mixin,fov:max(57+7.58*narrow+4.71*portrait+4.42*down,Math.atan(.51/aspect)*360/PI)};
}

// Paired luminous strands braid beneath the ties of the railway.
export function filamentSpan(b,route,s){
 const pairs=[0x48f6f8,0xffac27,0x41f1b2,0xff5182];
 const at=(f,a,side)=>f.xyz(side*1.48*cos(a),-2.001+side*1.344*sin(a));
 for(let i=0;i<24;i++){
   const f=route.frame(s+i),g=route.frame(s+i+1);
   const a=i*TAU/24,d=(i+1)*TAU/24;
   const left=at(f,a,-1),right=at(f,a,1);
   if(i%2===0){
     const p=f.xyz(0,-2.001);
     b.rod(left,p,.104,pairs[i/2%4],6,-.61);
     b.rod(right,p,.104,pairs[(i/2+1)%4],6,-.61);
   }
   for(const side of [-1,1]){
     const q=side>0?right:left;
     b.rod(q,at(g,d,side),.184,side<0?0x28b7de:0x8761fe,7,.57,.184,true,false);
     if(i%2===0)b.orb(q,.238,.238,.238,side<0?0x8af6ff:0xd78cff,7,4,-.6);
   }
 }
}
