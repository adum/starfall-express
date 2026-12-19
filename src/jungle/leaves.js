import {v,place,sin,cos,PI,TAU,rng,clamp,mix} from '../math.js';
import {sheet,Prints,printMaterial} from '../illustrations.js';
import {stratusShader} from '../stratus.js';

// Each impression of a branch has its own tilt, scale and value. Very
// small leaflets join into shadow masses in the coarser mip levels.
const greens=['#0d3d31','#185237','#286739','#407f3c','#619137','#86ae42','#bbc648','#d5d969'];
function leaf(c,x,y,a,w,l,t,midrib=false){
 const h=sin(a),k=cos(a);
 c.save();c.transform(k,h,-h,k,x,y);
 c.beginPath();c.moveTo(0,0);
 c.bezierCurveTo(-.65*w,-.09*l,-.78*w,-.71*l,.055*w,-l);
 c.bezierCurveTo(.51*w,-.81*l,.827*w,-.221*l,0,0);
 c.fillStyle=greens[clamp(t,0,7)];c.fill();
 if(midrib){
   c.beginPath();c.moveTo(.055*w,-l);c.quadraticCurveTo(-.22*w,-.41*l,0,0);
   c.quadraticCurveTo(.23*w,-.18*l,.276*w,-.47*l);
   c.fillStyle='rgba(9,38,30,.22)';c.fill();
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-.165*w,-.314*l,.055*w,-l);
   c.strokeStyle='rgba(248,239,139,.51)';c.lineWidth=.017*l;c.stroke();
 }
 c.restore();
}
function crown(seed){
 return function*(c){
   const r=rng(seed);
   for(let i=0;i<101;i++){
     const a=r(0,TAU),d=Math.sqrt(r());
     const x=260+cos(a)*d*195,y=251+sin(a)*d*180;
     const hue=r.int(-1,1)+Math.floor(i/27)+(seed%2);
     for(let j=0;j<36;j++){
       const t=r(0,TAU),s=r(8,39);
       leaf(c,x+s*cos(t),y+s*sin(t),t+r(.3,2.8),r(4,9),r(8,20),hue+r.int(-1,1));
     }
     if(i%22===21)yield;
   }
 };
}
function vine(seed){
 return c=>{
   const r=rng(seed);
   for(let i=0;i<7;i++){
     const x0=r(48,216),m=PI*i;
     const end=i===3?462:r(150,448);
     const at=y=>x0+13*sin(y*.022+m)+5*sin(y*.05+2*m);
     c.beginPath();c.moveTo(at(0),0);
     for(let y=0;y<=end;y+=5)c.lineTo(at(y),y);
     c.strokeStyle='#524a21';c.lineWidth=r(2,5);c.stroke();
     for(let y=r(13,39),k=0;y<end;y+=r(8,26),k++){
       const a=(k%2?1:-1)*r(1.11,2.72);
       leaf(c,at(y),y,a,r(11,26),r(22,40),r.int(0,4)+i%3,true);
     }
   }
 };
}
function undergrowth(c){
 const r=rng(711);
 for(let i=0;i<75;i++){
   const a=r(-1.39,1.39),x=r(206,306);
   const l=Math.min(r(103,447),206/(.13+Math.abs(sin(a))));
   leaf(c,x,493,a,r(.26,.44)*l,l,r.int(0,4)+Math.floor(i/40),true);
 }
}
function fern(c){
 const r=rng(132);
 for(let i=0;i<28;i++){
   const a=r(-1.33,1.33),h=r(153,360)*(1-.4*Math.abs(sin(a))),k=r.int(1,4);
   const x=250+r(-31,31);
   c.save();c.translate(x,377);c.rotate(a);
   c.beginPath();c.moveTo(0,0);c.lineTo(0,-h);c.lineWidth=3;c.strokeStyle=greens[k];c.stroke();
   for(let j=2;j<26;j++){
     const d=j/26;
     leaf(c,0,-d*h,(j%2?1:-1)*(.48+.69*(1-d)),12,h*(.15+.069*sin(PI*d))*(1-d*.61),k+(j%2),true);
   }
   c.restore();
 }
}
function frond(c){
 const r=rng(555);
 for(let j=0;j<36;j++){
   const d=j/36,y=499-474*d;
   for(const side of [-1,1]){
     const angle=(1.19-d*.63)*side,span=(.56+.48*sin(d*4.03))*(.987-d*.24);
     leaf(c,127,y,angle,17,Math.min(y*.83,span*r(93,138)),r.int(2,5)+side,true);
   }
 }
 c.beginPath();c.moveTo(128,511);c.lineTo(127,11);c.strokeStyle='#91a855';c.lineWidth=4;c.stroke();
}
function tendril(c){
 const r=rng(7771);
 const at=y=>62+13*sin(y*.024)+4*sin(y*.047);
 c.beginPath();c.moveTo(at(0),0);
 for(let y=0;y<=477;y+=4)c.lineTo(at(y),y);
 c.strokeStyle='#4e5222';c.lineWidth=4;c.stroke();
 for(let y=15;y<482;y+=r(19,38)){
   leaf(c,at(y),y,r.sign()*r(1.32,2.66),r(14,22),r(26,39),r.int(2,6),true);
 }
}
function orchids(c,kind){
 const r=rng(98+kind*413);
 const petals=[
   ['#fff1d0','#ffb6b6','#de5588','#f07396','#ffbcba'],
   ['#eff0ff','#b499ff','#ba54c6','#bb56be','#ffadff'],
   ['#ffc430','#ff8b2c','#c13b1a','#ff5531','#ff9732']
 ][kind];
 for(let j=0;j<24;j++)leaf(c,154,369,r(-1.552,1.552),r(14,43),r(53,146),r.int(1,5),true);
 for(let i=0;i<3;i++){
   if(kind===2&&i===0)continue;
   const start=(i-1)*(.79-kind*.09)+r(-.12,.161);
   const at=y=>155+start*(379-y)*.466+12*cos(y*.019+i);
   const end=i===1?43:r(80,181);
   c.beginPath();c.moveTo(at(372),372);
   for(let j=372;j>=end;j-=3)c.lineTo(at(j),j);
   c.strokeStyle='#8fa34d';c.lineWidth=5;c.stroke();
   for(let y=end;y<(kind===1?197:286);y+=r(39,63)){
     c.save();c.translate(at(y),y);c.rotate(start+r(-.53,.51));
     const d=r(.74,1.12);c.scale(d*(kind===2?.56:1),d);
     for(let k=0;k<5;k++){
       c.save();c.rotate(TAU*k/5);
       c.beginPath();c.moveTo(0,0);
       c.bezierCurveTo(-28,-15,-19,-37,0,-32);
       c.bezierCurveTo(18,-37,27,-11,0,0);
       c.fillStyle=petals[k];c.fill();
       c.beginPath();c.moveTo(-6,-20);c.lineTo(0,1);c.lineTo(4,-15);
       c.fillStyle='#cd3074';c.fill();c.restore();
     }
     c.beginPath();c.arc(0,3,7,0,TAU);c.fillStyle='#ffd338';c.fill();
     c.restore();
   }
 }
}
export const leaves=[
 ['walnut',512,512,crown(774)],['lime',512,512,crown(513)],['fern',512,384,fern],
 ['arum',512,512,undergrowth],['liana',256,512,vine(12)],['creeper',256,512,vine(23)],
 ['palm',256,512,frond],['twig',128,512,tendril],
 ...[0,1,2].map(i=>['orchid'+i,315,384,c=>orchids(c,i)])
];
const vert=`
 uniform float now;
 attribute vec3 dye;
 varying vec3 P;
 varying vec2 tex;
 varying float value;
 void main(){
   tex=uv;
   vec4 p=modelMatrix*vec4(position,1.);
   float flutter=sin(dot(p.xz,vec2(.318,.223))+now*.82)+.36*sin(1.413*p.y+.82*p.z+now*2.34);
   p.x+=flutter*(.017+.064*smoothstep(0.,14.,p.y));
   value=dye.x;
   P=p.xyz;
   gl_Position=projectionMatrix*viewMatrix*p;
 }
`;
const frag=`
 varying vec3 P;
 varying vec2 tex;
 varying float value;
 uniform sampler2D art,grain;
 uniform vec3 eye,haze,horizon,sunDir,ambient,direct,cloudHigh,cloudLow;
 uniform float mist,high,mirrorPass,sea,stratus,phase;
 ${stratusShader}
 void main(){
   vec4 ink=texture2D(art,tex);
   if(ink.a<.36||(mirrorPass>.5&&P.y<sea))discard;
   vec3 ray=P-eye;
   float d=length(ray);
   float gap=.5+.5*sin(.29*P.x+.183*P.z+.069*P.y+.732*sin(.173*P.z));
   float sunlit=smoothstep(.14,.89,gap);
   vec3 col=(ink.rgb/ink.a)*value;
   col*=ambient*(.79+.26*smoothstep(-1.,24.,P.y))+direct*(.244+.513*sunlit);
   float glow=max(0.,dot(normalize(ray),sunDir));
   float canopy=smoothstep(104.,152.,-P.z)*(1.-smoothstep(249.,287.,-P.z));
   col*=mix(vec3(.886,.915,.774),vec3(.45,.677,.532),canopy*(1.-smoothstep(10.,27.,P.y)));
   col+=vec3(.009,.063,.096)+vec3(.41,.29,.085)*pow(glow,8.)*(.141+.49*sunlit);
   vec3 fog=mix(haze,horizon,smoothstep(72.,328.,d)*(.5+.5*glow));
   float wet=1.-smoothstep(-5.,16.,P.y);
   float clear=exp(-max(0.,d-13.)*(.0043+.0023*wet+.012*mist))*(1.-smoothstep(195.,374.,d));
   vec3 result=mix(mix(fog,cloudHigh,.76*mist),col,clear*(1.-high));
   if(stratus>0.&&d>37.)result=mix(result,reentryCloud(ray/d),stratus*smoothstep(37.,69.,d));
   gl_FragColor=vec4(result,1.);
 }
`;

export function* nursery(land){
 const small=land.view.tile;
 const atlas=yield* sheet(leaves,small?864:1600,small?.52:1);
 const material=printMaterial(atlas,land.view.u,vert,frag);
 let batch;
 // Assemble the leaves into short stands so whole sections can be culled.
 function flush(){
   batch?.finish();batch=new Prints(atlas,material,land.atmos);
 }
 function spray(key,p,w,h,angle,light=1,lean=0,tilt=0){
   if(key==='orchid')key+=Math.floor(Math.abs(p.x*.319+p.z*.048))%3;
   const x=cos(angle),z=-sin(angle);
   const u=v(x*cos(tilt),sin(tilt),z*cos(tilt)).multiplyScalar(w*.5);
   const y=v(-z*lean-x*h*sin(tilt),h*cos(tilt),x*lean-z*h*sin(tilt));
   const a=p.clone().sub(u),b=p.clone().add(u);
   const topA=a.clone().add(y),topB=b.clone().add(y);
   // A tall crown can lean over the rails, never through a passing car.
   if(key==='walnut'||key==='lime'||key==='arum'||key==='fern'){
     for(const q of [p,a,b,topA,topB]){
       if(q.y<15&&land.clear(q.x,q.z)<8.4)return;
     }
   }
   batch.quad(key,topA,topB,b,a,light);
 }
 function fronds(p,angle,scale,r){
   const n=r.int(8,13);
   for(let i=0;i<n;i++){
     const a=TAU*i/n+angle+ r(-.17,.17),h=r(2,5)*scale,l=r(3.3,6.6)*scale,u=sin(a),w=cos(a);
     const d=r(.26,1.15),light=r(.83,1.22);
     const tip=(t,k)=>place(p,l*t*u+w*k*1.26*scale,h*(t-1.33*t*t)*2.31-l*d*t*t*.22,l*t*w-u*k*1.26*scale);
     for(let j=0;j<4;j++)batch.quad('palm',tip((j+1)/4,-1),tip((j+1)/4,1),tip(j/4,1),tip(j/4,-1),light,0,(3-j)/4,1,(4-j)/4);
   }
 }
 flush();
 land.garden={spray,flush,fronds};
}
