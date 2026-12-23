import {T,v,PI,TAU,cos,sin,min,max,abs,mix,clamp,smooth,windowed} from '../math.js';

// Stations along the keel, from the tip of the rostrum to the flukes.
// Each one gives the crown, keel, half breadth and line of the lower jaw.
// Shoulders, blanket and buckles are all cut from this same set of sections.
const sections=[
 [-80,-22,-22,.01,-22],
 [-79.84,-20.91,-23.46,2.88,-22.07],
 [-79.35,-19.73,-25.37,5.74,-22.32],
 [-78.2,-18.41,-28.21,9.44,-22.88],
 [-76,-16.64,-31.32,12.34,-23.73],
 [-72,-14.37,-34.86,15.51,-24.85],
 [-66,-11.83,-38.32,17.98,-25.81],
 [-59,-9.16,-41.91,19.69,-26.02],
 [-54,-7.71,-43.78,20.64,-25.39],
 [-49,-6.08,-45.63,21.21,-23.68],
 [-44,-4.85,-47.61,21.53,-21.15],
 [-38,-3.99,-49.12,22.16,-23.63],
 [-29,-3.42,-50.33,22.77,-26.92],
 [-16,-3.16,-50.12,22.92,-30.56],
 [-5,-3.21,-48.72,22.26,-31],
 [5,-3.33,-46.67,21.02,-30.8],
 [17,-3.67,-43.36,19,-29.49],
 [28,-4.64,-39.96,16.82,-28.07],
 [39,-6.54,-35.82,13.79,-25.84],
 [49,-9.17,-32.47,10.26,-24.87],
 [61,-13.45,-29.89,7.01,-23.71],
 [72,-16.06,-27.58,4.58,-23.95],
 [81,-17.65,-26.13,3.71,-23.82],
 [87,-19.32,-24.35,4.91,-23.77],
 [91,-21,-23.07,3.55,-22.35],
 [93,-22,-22,.03,-22]
];

// Shape-preserving Hermite interpolation. Closely spaced stations near
// the lips get the same curved silhouette as the longer run down the back.
function gradient(a,b,c,j){
 const l=(b[j]-a[j])/(b[0]-a[0]),r=(c[j]-b[j])/(c[0]-b[0]);
 return l*r>0?2*l*r/(l+r):0;
}
function sampler(stations){
 const end=stations.length-1;
 const slopes=stations.map((p,i)=>p.map((n,j)=>{
   if(i===0||i===end){
     const q=stations[i===0?1:i-1];return (q[j]-n)/(q[0]-p[0]);
   }
   return gradient(stations[i-1],p,stations[i+1],j);
 }));
 return s=>{
   let i=0;while(i<end-1&&s>stations[i+1][0])i++;
   const a=stations[i],b=stations[i+1],span=b[0]-a[0],k=clamp((s-a[0])/span);
   return a.map((n,j)=>mix(n,b[j],k*k*(3-2*k))+span*k*(1-k)*((1-k)*slopes[i][j]-k*slopes[i+1][j]));
 };
}
export const section=sampler(sections);
export function hide([z,top,bottom,radius,lip],angle,offset=0){
 const h=(top-bottom)*.5,base=(top+bottom)*.5;
 const dy=h*cos(angle),jaw=lip-base;
 const groove=windowed(-79.94,-78,-44,-41,z)*smooth(.93,.04,abs(dy-jaw));
 const fullness=1-.138*cos(angle)*windowed(-80,-69,-48,-28,z);
 return v((radius*fullness+offset-.64*groove)*sin(angle),
   base+dy+offset*cos(angle),z);
}

// A ring is transported as a unit round its moving spine. Only the
// articulated sections are uploaded each frame. Keeping the rest pose
// provides stable coordinates for the painted markings and the pleats.
function shell(rows,n,point,kind,small){
 const xyz=[],info=[],faces=[];
 for(let i=0;i<rows.length;i++){
   const row=rows[i],start=xyz.length/3;
   row.offset=start*3;
   for(let j=0;j<n;j++){
     const theta=j*TAU/n;
     const {p,u,w}=point(row,theta);
     xyz.push(p.x,p.y,p.z);
     info.push(u,w,kind,small?1:0);
     if(i){
       const a=start+j,b=start+(j+1)%n;
       faces.push(a-n,a,b,b,b-n,a-n);
     }
   }
   row.end=xyz.length;
 }
 const g=new T.BufferGeometry();
 const rest=new T.Float32BufferAttribute(xyz,3);
 g.setAttribute('rest',rest);
 g.setAttribute('skin',new T.Float32BufferAttribute(info,4));
 g.setAttribute('position',rest.clone());
 g.setIndex(faces);
 g.computeVertexNormals();
 g.computeBoundingSphere();
 return g;
}

function joints(geo,rows,span,side){
 const p=geo.attributes.position,n=geo.attributes.normal;
 p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage);
 const base=geo.attributes.rest.array,axis=n.array.slice();
 const a=p.array,b=n.array;
 // The tail flexes in the YZ plane, the flippers in XY.
 const d=side?0:2,k=side||1;
 geo.boundingSphere.radius+=span*.67;
 return (angle,twist)=>{
   let D=rows[0].along,Y=rows[0].height;
   let last,prev;
   for(const r of rows){
     const q=angle(r.weight);
     if(prev){
       const h=(q+last)*.5;
       const run=r.along-prev.along,rise=r.height-prev.height;
       D+=run*cos(h)-rise*sin(h);
       Y+=rise*cos(h)+run*sin(h);
     }
     const c=cos(q),s=sin(q);
     const twistAngle=twist?twist(r.weight):0;
     const ct=cos(twistAngle),st=sin(twistAngle);
     for(let i=r.offset;i<r.end;i+=3){
       const dy=base[i+1]-r.height,dx=base[i+d]*k-r.along;
       const y=ct*dy-st*(base[i+2-d]-r.middle);
       const ny=ct*axis[i+1]-st*axis[i+2-d];
       a[i+2-d]=r.middle+ct*(base[i+2-d]-r.middle)+st*dy;
       a[i+1]=Y+y*c+dx*s;
       a[i+d]=k*(D+dx*c-y*s);
       b[i+2-d]=ct*axis[i+2-d]+st*axis[i+1];
       b[i+1]=ny*c+k*axis[i+d]*s;
       b[i+d]=axis[i+d]*c-k*ny*s;
     }
     last=q;prev=r;
   }
   const from=rows[0].offset;
   for(const attr of [p,n]){
     attr.clearUpdateRanges();attr.addUpdateRange(from,a.length-from);
     attr.needsUpdate=true;
   }
   return {end:D,height:Y,angle:last};
 };
}

function torso(small){
 const rows=[];
 for(let i=1;i<sections.length;i++){
   const a=sections[i-1][0],b=sections[i][0];
   const count=Math.ceil((b-a)/(small?3.2:i<12?.87:1.33));
   for(let j=0;j<count;j++){
     const z=mix(a,b,j/count),measures=section(z);
     rows.push({measures,along:z,height:(measures[1]+measures[2])*.5,
       middle:0,weight:smooth(38,91,z)});
   }
 }
 rows.push({measures:section(93),along:93,height:-22,middle:0,weight:1});
 const g=shell(rows,small?48:132,({measures},angle)=>{
   const [z,top,bottom,,lip]=measures;
   const h=(top-bottom)*.5;
   const theta=Math.acos(clamp((lip-top+h)/max(h,.001),-.85,.85));
   const side=angle>PI?-1:1;
   const turn=min(angle,TAU-angle);
   // Reserve two longitudinal rings for the mouth itself. The shading
   // coordinate measures signed arc length down from this curve.
   const a=turn<PI*.5?turn*2*theta/PI:mix(theta,PI,turn*2/PI-1);
   const p=hide(measures,a*side);
   return {p,u:(theta-a)*h,w:PI-a};
 },0,small);
 return {g,rows:rows.filter((r,i)=>r.along>43&&r.along<91&&i%8===0),flex:joints(g,rows.filter(r=>r.along>=37),56,0)};
}

// Fin stations: distance from root, lift, centre of chord, half chord,
// and thickness. The leading edges of humpback fins are scalloped.
const paddles=[
 [0,0,-22.1,5.2,2.41],[3,-.4,-21.9,8.07,3.57],[9,-1.01,-21.15,8.54,3.29],
 [17,-1.36,-18.49,7.98,2.44],[25,-.95,-14.77,8.52,2.16],[33,-.35,-10.06,8.66,1.77],
 [42,.55,-3.07,7.55,1.45],[48,1.05,3.47,6.45,1.06],[54,2.08,11.04,4.31,.71],
 [58,3.95,16.87,2.63,.42],[60,5.14,20.21,.12,.06]
];
const wingPhase=(t,side)=>t*.822+side*.295-.19;
const yaw=beat=>-.363+.149*sin(beat-1.46);
const flex=(beat,k,call)=>-.232+(.347+.157*k)*sin(beat-1.35*k)+.17*call*k;
export const greeting=t=>windowed(0,.31,1.27,3.15,t);

// Follow the same joints without rebuilding the skin. Sample every
// fourth station for the short trail of vapour behind a flipper tip.
const chord=sampler(paddles);
const ribs=Array.from({length:17},(_,j)=>chord(60*j/16));
export function tip(out,t,side,wave){
 const beat=wingPhase(t,side),turn=yaw(beat);
 let x=0,y=0,prior=flex(beat,0,wave);
 for(let j=1;j<ribs.length;j++){
   const a=flex(beat,j/16,wave),mid=(a+prior)*.5;
   const lift=ribs[j][1]-ribs[j-1][1],span=ribs[j][0]-ribs[j-1][0];
   x+=span*cos(mid)-lift*sin(mid);
   y+=span*sin(mid)+lift*cos(mid);
   prior=a;
 }
 const z=ribs[16][2]+22.1;
 return out.set(side*(16.4+x*cos(turn)+z*sin(turn)),y-29.97,-22.1+z*cos(turn)-x*sin(turn));
}

const blades=[
 [0,0,-2,6.27,2.37],[3,-.05,-2.42,9.48,2.81],[9,-.07,-1.04,11.66,2.56],
 [16,.21,1.39,11.68,1.83],[22,.62,3.75,9.24,1.33],[27,1.61,6.1,7.33,.91],
 [31,2.87,9.96,4.59,.55],[34,4.48,15.73,.08,.05]
];
function blade(tail,side,small){
 const outline=tail?blades:paddles,length=outline.at(-1)[0];
 const segments=small?19:tail?42:64;
 const rows=[],sample=sampler(outline);
 for(let j=0;j<=segments;j++){
   const [along,height,middle,r,h]=sample(length*j/segments);
   rows.push({along,height,middle,r,h,weight:j/segments});
 }
 const g=shell(rows,small?14:28,({along,height,middle,r,h,weight},t)=>{
   const c=cos(t),q=sin(t);
   const rim=(tail?.344:.54)*windowed(.054,.213,.91,.997,weight);
   const lump=tail?sin(weight*83)*max(0,-c)**6:sin(weight*66)*max(0,c)**6;
   const z=middle-r*c-rim*lump;
   const p=v(side*along,height+h*q*(1+.293*c),z);
   return {p,u:weight,w:c};
 },tail?2:1,small);
 return {g,flex:joints(g,rows,length,side)};
}

// Screen contacts follow the surface. Sample the live skin on the
// flexible parts so a tap near the tip also works at full extension.
function contact(targets,parent,radius,p){
 const node=new T.Object3D();
 parent.add(node);node.position.copy(p);
 targets.push({node,radius});
 return node.position;
}
export function whaleBody(parent,mat,small=false,targets=[]){
 const scale=parent.scale.x;
 for(const z of [-68,-55,-37,-16,4,22,36]){
   const [,top,bottom,r]=section(z);
   contact(targets,parent,r*1.094*scale,v(0,(top+bottom)*.5,z));
 }
 const probes=[];
 const link=(node,i,r)=>{
   const position=contact(targets,node,r*scale,v());
   probes.push({position,attr:node.geometry.attributes.position,i});
 };
 const trunk=torso(small),body=new T.Mesh(trunk.g,mat);
 parent.add(body);
 if(!small)for(const row of trunk.rows)link(body,row.offset/3,8.1);
 const flukes=new T.Group();parent.add(flukes);
 const fins=[];
 for(const side of [-1,1]){
   const wing=blade(false,side,small),fin=new T.Mesh(wing.g,mat);
   const shoulder=new T.Group();
   shoulder.position.set(16.4*side,-29.97,-22.1);
   fin.position.z=22.1;
   parent.add(shoulder);shoulder.add(fin);
   if(!small)for(let k=9;k<65;k+=9)link(fin,k*28+7,k>46?5.29:8.29);
   const bladelet=blade(true,side,small);
   flukes.add(new T.Mesh(bladelet.g,mat));
   if(!small){
     contact(targets,flukes,11.18,v(10*side,0,0));
     contact(targets,flukes,9.03,v(25*side,1.5,6));
   }
   fins.push({side,shoulder,wing,bladelet});
 }
 return (t,wave)=>{
   const beat=1.069*t+1.16;
   // Keep the centre of the flukes below the approach rails until
   // the train has rolled over them. The tips can still fan upwards.
   const stroke=small?.756:.492+.264*smooth(2.41,5.37,t);
   const tail=trunk.flex(k=>k*stroke*sin(beat-2.13*k),k=>k*.15*sin(beat-1.45*k+.78));
   flukes.position.set(0,tail.height,tail.end);
   flukes.rotation.x=-tail.angle-.398*sin(beat-3.59);
   flukes.rotation.z=.24*sin(beat-1.98);
   for(const {side,shoulder,wing,bladelet} of fins){
     const rhythm=wingPhase(t,side);
     shoulder.rotation.y=side*yaw(rhythm);
     wing.flex(k=>flex(rhythm,k,wave),
       k=>.56*sin(rhythm-1.38-.61*k)*k-.18);
     bladelet.flex(k=>k*.284*cos(beat-2.9-k),k=>.192*k*sin(beat-3.1));
   }
   for(const {position,attr,i} of probes)position.fromBufferAttribute(attr,i);
 };
}
