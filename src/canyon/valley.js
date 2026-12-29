import {abs,clamp,floor,max,min,mix,noise,sin,smooth,windowed} from '../math.js';

// East along the map = -Z in the railway's coordinate system. These samples
// trace the Colorado on the same local grid as the elevation model. Water
// flows west, toward decreasing station numbers.
const bends=[
 27,29,35,32,33,27.5,18.8,16,10,-10.8,-23,-35,-40.5,-41.5,
 -44,-42.5,-37.2,-25.8,-8.8,10.5,25.5,38,44.8,47.2,47.5,
 42,37.2,23.2,16.2,19.8,7.5,7.8,17.5,27.8,35.8,33.5,
 12.8,4,5.5,8.5,12.2,25.5,34.2,44,58.5,72.5,87.5,102.5,
 112.8,123.2,129,133.8,139.2,149,160.2,173,182.2,188,198.5,218,250.5,281
];
export const waterline=-34;
export const spans=[[84,180],[258,354]];

export function river(east){
 const k=clamp((east+250)*.05,1,bends.length-2.001),i=floor(k),u=k-i;
 const a=bends[i],b=bends[i+1];
 const m=.5*(b-bends[i-1]),n=.5*(bends[i+2]-a);
 return mix(a,b,u*u*(3-2*u))+u*(1-u)*(m*(1-u)-n*u);
}
export function breadth(t){
 const dx=(river(t+2)-river(t-2))*.25;
 return Math.sqrt(1+dx*dx)*(9.2+1.86*sin(.034*t+1)+1.44*sin(.079*t-.33)+
   2.7*windowed(89,116,157,186,t)-2.64*windowed(305,323,339,364,t));
}

export function decodeSurvey(packet){
 const data=atob(packet);
 let pos=0;
 const read=()=>data.charCodeAt(pos++)|(data.charCodeAt(pos++)<<8);
 function axis(){
   const points=new Float32Array(read());
   for(let i=0;i<points.length;i++)points[i]=((read()<<16)>>16)*.5;
   return points;
 }
 const x=axis(),t=axis(),heights=new Uint16Array(x.length*t.length);
 let h=0;
 for(let i=0;i<heights.length;i++){
   const delta=data.charCodeAt(pos++);
   h=delta===128?read():h+((delta<<24)>>24);
   heights[i]=h*2;
 }
 return {x,t,heights};
}

function bench(s,u,t,y,track){
 // The two arch seats have to be cut from rock on either side of a
 // gorge. Between the seats leave space below both the arch and deck.
 const d=abs(u),base=track-.69;
 const [[a,b],[c,dest]]=spans;
 const opening=max(0,min(s-a,b-s),min(s-c,dest-s));
 const out=smooth(2.9,5.6,d);
 const grit=noise(u*.41,t*.39,271)-.5;
 const lip=1.8*noise(t*.157,u*.159,292)+.8*grit;
 const exposure=smooth(0,12,opening);
 const pier=windowed(-123,-101,446,480,s);
 const line=base-(.33+lip*.42)*smooth(2.55,4.12,d)+.22*grit;
 const cut=base+max(0,d-3.54)*.313+lip*1.01+.71+max(0,d-25)*.192;
 const inside=windowed(173,196,238,269,s);
 const wall=base+max(0,d-4.44-lip)*1.61;
 let top=mix(line,cut,out);
 if(u<0)top=mix(base-max(0,d-4.53-lip)*.988+grit*.91,wall,inside);
 top=mix(line,top,out);
 let bottom=base-.44-max(0,d-3.78-lip)*1.08;
 if(opening>0){
   const dip=exposure*(19+7.4*grit)+smooth(4,37,opening)*18;
   bottom-=dip*1.69;
   top=min(top,base-dip+max(0,d-5)*1.52);
 }
 y=max(bottom,min(top,y));
 // Keep a low spur in front of the arch. Erode the intervening gully
 // down to the bank to leave both springings and the river in view.
 if(u>4)y-=windowed(80,99,137,172,s)*windowed(4,15,37,65,u)*14.5;
 const rise=windowed(181,203,218,256,s);
 if(u<0&&rise>0){
   const shoulder=base+min(22+6*grit,max(0,d-4.6-lip)*1.9)-max(0,d-25)*.76;
   y=mix(y,max(y,shoulder),rise);
 }
 return mix(y,line,pier*(1-out)*(1-exposure));
}

// Fold the survey onto a level river datum, with some extra vertical
// relief above the Tonto Platform. Incise the mapped channel, keeping the
// alluvial fans and little coves at the mouths of the tributaries.
export function reliefRow(route,t){
 const routeAt=route.atZ(-t),p=route.at(routeAt.s-1),q=route.at(routeAt.s+1);
 const f=(q.x-p.x)*.5,cosine=(p.z-q.z)*.5;
 const stream=river(t),half=breadth(t),riverCut=windowed(-235,-191,923,965,t);
 const rake=windowed(-187,-126,470,562,routeAt.s);
 return (x,h)=>{
   const u=(x-routeAt.x)*cosine,s=routeAt.s+f*(x-routeAt.x);
   const d=abs(u);
   const crack=noise(x*.087,t*.087,72);
   const fluting=noise(x*.325,t*.325,43)-.5;
   let y=(h-1040)*.108+max(h-1160,0)*.019;
   const erosion=noise(x*.227,t*.27,71)-.5;
   const cleft=abs(erosion*1.13+crack-.49);
   y+=2.37*(crack-.5)+1.42*fluting+1.38*erosion-.74*smooth(.19,0,cleft);
   // Differential weathering. Hard beds make persistent ledges;
   // dark schist near the river is broken up into angular ribs.
   const ledge=noise(y*.263,19.2,87)-.5;
   y+=1.63*ledge+.49*sin(y*1.385)*smooth(-7,8,y);
   // Steepen the harder beds and broaden the benches above and below.
   const tilt=y+.014*x+.007*t;
   for(const level of [2,19,33,49,69,106,129]){
     const off=tilt-level;
     if(abs(off)<8)y+=3.42*(smooth(-1.1,1.1,off)-smooth(-8,8,off));
   }
   if(rake&&d<58){
     const graded=bench(s,u,t,y,routeAt.y-.01*(s-routeAt.s));
     y=mix(y,graded,rake*(1-smooth(21,58,d)));
   }
   if(riverCut){
     const bank=abs(x-stream)-half+1.58*(crack-.5)+.79*fluting;
     const beach=noise(x*.042,t*.042,7);
     const ramp=bank*(.36+smooth(.45,.73,beach)*1.17)+max(0,bank-3)*.684;
     const floor=waterline+max(-5,ramp);
     const ledge=waterline+bank*(.24+beach*.39)+.8*fluting;
     const margin=max(9,min(26,half*1.408));
     const shore=mix(floor,max(y,ledge),smooth(.13,margin,bank));
     y=mix(y,shore,riverCut*(1-smooth(margin,margin+9,bank)));
   }
   // Clear a continuous swept volume for the rail where it descends
   // from space and rises again beyond the second curve.
   if(d<18)y=mix(y,min(y,routeAt.y-.48+max(0,d-3.01)*1.88),
     (1-smooth(8,18,d))*windowed(-320,-261,564,653,s));
   return y;
 };
}
