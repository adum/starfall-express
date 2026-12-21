import {T,v,axisY,axisZ,place,PI,TAU,sin,cos,rng} from '../math.js';
import {Shape} from '../shape.js';
import {star,diamond,crystal,arc,disk,cog,luminous,fixed,iron,slate,night,teal,brass,copper,
  cream,gold,ice,mint,pink} from './kit.js';

// Twenty interlocking brass leaves slide into the rim. The stars pin
// their seams, so the lock turns before the daylight comes through.
export const irisProgram=[`
 varying vec2 pt;
 void main(){
   pt=position.xy;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
`,`

 varying vec2 pt;
 float line(float x,float w){
   return 1.-smoothstep(w*.381,w*.561+fwidth(x)*.61,abs(x));
 }
 void main(){
   float t=dynamo.x;
   float wake=smoothstep(16.,19.89,t);
   float open=smoothstep(19.46,21.974,t);
   float r=length(pt);
   float a=atan(pt.y,pt.x)+.011*t+.347*wake+1.036*open;
   float tooth=fract(a*3.183099-r*.14);
   float hole=23.*open*(.966+.034*tooth);
   if(r<hole)discard;
   float excess=r-hole;
   vec3 gold=vec3(.91,.537,.188);
   vec3 energy=mix(vec3(.127,.861,1.),vec3(1.,.506,.146),open*.54);
   vec3 c=mix(vec3(.081,.077,.167),vec3(.222,.273,.387),tooth);
   c+=gold*(.477*line(tooth-.097,.053)+.331*line(tooth-.859,.02));
   c+=gold*(line(excess-6.13,.182)+.38*line(excess-6.64,.106)+.428*line(r-12.21,.214));
   c+=energy*(line(excess-.227,.442)*1.36+.457*exp(-excess*.775)+
     .698*line(excess-5.868,.154)+.529*line(r-11.864,.105));
   c+=gold*smoothstep(.617,.988,cos(a*60.))*line(excess-7.539,1.348);
   c+=energy*(.683+.42*wake)*step(.87,cos(a*20.))*line(excess-4.86,.874);
   float star=pow(abs(cos(4.*a)),8.);
   c+=mix(gold,energy,.6)*line(r-1.21-star*2.62,1.41)*(1.-open);
   c+=energy*2.57*exp(-.31*r*r)*(1.-open);
   c+=vec3(.23,.123,.339)*wake*exp(-.244*excess);
   gl_FragColor=vec4(fogged(c,vec3(pt.x,pt.y+13.964,-431.353)),1.);
 }
`];

function shell(land){
 // Enclose the long sightline above, below and behind the reliefs.
 // Keep this very low-poly envelope when the decorative bays cull.
 const b=new Shape();
 b.block(v(0,-2.179,-204),52,1.979,456,night,.28);
 b.block(v(0,-4.632,-204),45,3.151,454,iron,.26);
 b.block(v(0,35.421,-204),50,2.928,456,night,.19);
 for(const k of [-1,1]){
   b.block(v(k*24.597,15.64,-204),1.55,36,456,night,.17);
   b.block(v(k*24.304,-1.112,-204),2.8,2.926,456,brass,.385);
   b.block(v(k*23.57,29.295,-204),5.224,10.94,456,iron,.313);
   for(let i=0;i<3;i++){
     const x=k*(16+i*2.81),y=-5.664+.47*i;
     b.rod(v(x,y,22),v(x,y,-430),.886-i*.093,i===1?gold:brass,9,.303);
   }
 }
 b.mesh(land.view.surface,land.ground).layers.set(1);
 const iris=new T.Mesh(new T.PlaneGeometry(49.4,36),land.view.magitechFX.iris);
 iris.position.set(0,13.964,-431.353);
 iris.layers.set(1);
 land.ground.add(iris);
 land.cast.callbacks.push(({age})=>{iris.visible=age<21.975});
}

function rim(exit){
 const b=new Shape();
 const h=13.67,r=exit?16.819:13.031;
 const p=v(0,h);
 const at=(j,rad,z)=>place(p,rad*cos(j*PI/40),rad*sin(j*PI/40),z);
 // The broad bezel is also the end cap of the tunnel hull.
 for(let j=0;j<40;j++){
   const a=(d,z)=>at(j,d,z),q=(d,z)=>at(j+1,d,z);
   b.quad(a(r,1.3),a(r,-.449),q(r,-.449),q(r,1.3),teal,.229);
   b.quad(a(r,1.303),q(r,1.303),q(22,1.303),a(22,1.303),j%2?iron:slate,.421);
   b.quad(a(20,.709),q(20,.709),q(28,.709),a(28,.709),iron,.258);
   b.rod(a(r+.172,1.55),q(r+.172,1.55),.296,gold,8,.633);
   b.rod(a(r+.762,1.831),q(r+.762,1.831),.231,ice,7,-.859);
   const mid=at(j+.5,(r+19.64)/2,1.42);
   star(b,mid,j%4?.636:1.414,j%4?gold:mint,4,-.591,(j+.5)*PI/40);
   b.rod(a(19.5,1.53),q(19.5,1.53),.51,brass,9,.532);
   b.rod(a(20.17,1.53),q(20.17,1.53),.137,gold,7,-.226);
   if(j%2===1&&!exit){
     b.bar(q(20.31,1.099),q(j%4===1?24.82:22.36,1.099),1.537,.711,copper,.417,axisZ);
     b.bar(q(20.31,1.472),q(j%4===1?24.76:22.33,1.472),.422,.21,cream,.313,axisZ);
   }
 }
 // Tall triangular spandrels close the square shoulders behind the arc.
 for(const k of [-1,1]){
   const x=(r+25)*.5*k;
   b.block(v(x,5.997,.327),25-r,15.437,2.371,iron,.339);
   b.block(v(23.352*k,14.918),7.42,36.36,1.401,slate,.272);
   b.block(v(19.458*k,31.051),11.638,8.712,1.313,iron,.267);
   for(const [d,rad,c] of [[.244,.459,gold],[.879,.216,mint],[1.637,.36,brass]]){
     b.cyl(v(k*(r+d),6.294,1.593),rad,14.834,c,9,c===mint?-.856:.513);
   }
   b.cyl(v(k*(r+.846),.287,1.411),1.498,2.474,brass,9,.529,1.341);
   for(let i=0;i<7;i++)diamond(b,v(k*(r+2.965),1.691+1.863*i,1.559),.598,.928,i%2?brass:ice);
 }
 b.block(v(0,-4.816,.051),55,7.312,2.912,slate,.27);
 for(const y of [-1.422,-4.926,-8.544])b.block(v(0,y,1.368),y< -5?41:57,.406,.898,brass,.593);
 return b;
}

// Floating jewel-topped line shafts. The smaller ones continue into
// the cloud banks on the far side of the lock.
function lanternTower(c){
 const b=new Shape();
 for(const [y,h,r,d,color] of [
   [-14,15,.157,2.074,brass],[-5,6,2.182,3.327,iron],[1,6,3.331,3.027,slate],
   [7,6,3.027,2.871,teal],[11,2,3.281,3.179,brass],[12.783,1.633,2.877,2.747,iron],
   [14.39,1.81,2.874,.661,brass],[15.842,1.42,1.216,.284,gold]]){
   b.cyl(v(0,y),r,h,color,12,.467,d);
 }
 for(let j=0;j<12;j++){
   const a=j*PI/6;
   const pt=(h,r)=>v(r*cos(a),h,r*sin(a));
   b.rod(pt(-2.93,3.337),pt(11.35,2.964),.173,brass,7,.487);
   for(let i=0;i<5;i++){
     const rad=3.199-.054*i;
     b.rod(pt(i*2.302-.611,rad),pt(i*2.302+1.008,rad),.266,(i+j)%3?c:cream,7,-.521);
   }
 }
 for(const y of [-7,-3,2.183,9.944,11.711,13.427]){
   const r=y< -4?2.193:y>13?2.838:3.374;
   b.hoop(v(0,y),axisY,r,.269,brass,18,6,.539);
   b.hoop(v(0,y+.219),axisY,r,.113,gold,18,6,-.266);
 }
 b.hoop(v(0,19.109),axisZ,3.247,.142,gold,29,6,.501);
 crystal(b,v(0,19.109),1.268,2.736,c);
 b.hoop(v(0,19.109),v(.201,1,.48),1.993,.061,c,26,5,-.741);
 return b;
}

function face(land){
 const b=new Shape();
 for(const k of [-1,1]){
   const d=22.211*k;
   b.block(v(d,12,1.016),11.924,37.619,4.718,teal,.358);
   b.block(v(k*27.301,9.796),5.147,28.152,6.126,iron,.393);
   for(const y of [-4.4,-1.177,15.284,25.713,27.162,29.353]){
     b.block(v(d,y,1.313),12.936,y===15.284?.423:1.036,5.363,brass,.51);
   }
   for(let j=0;j<5;j++){
     const x=k*(26.725+j*2.065),h=25.17-3.454*j;
     b.cyl(v(x,h*.412,-1),1.352,h+11.262,j%2?copper:brass,9,.48);
     b.cyl(v(x,h*.412,.177),.193,h+10.241,j%2?gold:ice,7,-.558);
   }
   const p=v(d,8.511,3.386);
   disk(b,p,7.993,night,42);
   arc(b,place(p,0,0,.041),7.832,.137,gold);
   arc(b,place(p,0,0,.063),6.804,.071,ice,0,TAU,48,-.637);
   b.hoop(p,axisZ,8.283,.331,brass,42,7,.54);
   for(let j=0;j<24;j++){
     const a=j*PI/12;
     diamond(b,place(p,7.323*cos(a),7.323*sin(a),.071),.26,.34,j%3?brass:mint);
   }
   for(let j=0;j<4;j++){
     const x=k*(17.258+3.031*j);
     b.cyl(v(x,21.58,3.432),.874,9.323,iron,10,.387);
     b.cyl(v(x,21.58,4.15),.37,8.557,j%2?gold:ice,8,-.784);
     for(const h of [17.36,23.765,25.317])b.cyl(v(x,h,3.432),1.07,.568,brass,12,.597);
   }
   b.hoop(v(d,8.511,4.187),axisZ,3.011,.199,gold,27);
   crystal(b,v(d,8.511,5.72),1.418,2.711,k>0?pink:ice);
   luminous(land,-25,v(d,8.511,31),16.34,k>0?pink:ice,.927,1.481);
 }
 const hull=b.mesh(land.view.surface,land.ground);
 hull.layers.set(1);hull.position.z=24;
 const wheel=land.cast.piece(()=>cog(24),2,false);
 land.cast.callbacks.push(({s,age})=>{
   if(s>8)return;
   for(const k of [-1,1])land.cast.stamp(wheel,null,v(k*22.211,8.511,27.724),0,6.448,0,k*age*.671);
 });
}

export function* gates(land){
 shell(land);
 yield;
 for(const exit of [false,true]){
   const z=exit?-431.959:24.001;
   const m=rim(exit).mesh(land.view.surface,land.ground);
   m.layers.set(1);m.position.z=z;
   yield;
 }
 face(land);
 yield;
 const towers=[ice,pink,cream].map(c=>fixed(land.model('lantern'+c,()=>lanternTower(c)),245));
 for(const k of [-1,1]){
   for(const [s,x,y,size,tower] of [[-14,38,5,1.426,0],[-4,29,21,1.174,1],[7,47,-3,1.063,2],[-8,60,-14,1.311,0]]){
     land.props.put(towers[tower],v(k*x,y,-s),size);
   }
 }
 yield;
 const r=rng(land.seed+5814);
 for(const k of [-1,1]){
   for(let i=0;i<24;i++){
     const s=449+i*5.634;
     const x=k*r(29,85),y=r(-48,-16),size=r(.587,1.647);
     const t=i%3;
     land.props.put(towers[t],v(x,y,-s),size);
     luminous(land,s,v(x,y+size*19.109,1-s),size*15,[ice,pink,cream][t],.726);
   }
 }
}
