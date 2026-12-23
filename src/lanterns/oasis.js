import {v,sin,cos,mix,TAU,PI,tint,place,max,lerp} from '../math.js';
import {Shape,Company} from '../shape.js';
import {lapis,teal,gold,cream,wood,bronze,rose,night,lamp,jewel} from './tile.js';
import {passenger} from './travellers.js';
import {dune} from './city.js';

// Date palms in three layers. Each ribbon of leaflets folds down a
// little further than the central rib. The upper and lower surfaces
// catch different colours of the city light.
function datePalm(detailed){
 const b=new Shape();
 const ray=v(0,1,0);
 let p=v(0,-.814);
 for(let i=0;i<10;i++){
   const q=v(1.036*sin(i*.246),i*.903);
   const r=.482-.021*i;
   b.rod(p,q,r+.047,i%2?0xa36042:0x8d4d3d,7,.14,r-.062,false,false);
   p=q;
 }
 const tips=detailed?14:9;
 for(let j=0;j<tips;j++){
   const a=2.4*j,angle=(j%3)*.362-.081;
   const f=v(sin(a),0,cos(a)),side=v(cos(a),0,-sin(a));
   const blade=(t,k=0)=>{
     const r=(4.624-.47*cos(j))*t*(1.12-.44*angle);
     const width=.789*Math.pow(max(0,sin(PI*t)),.72);
     return p.clone().addScaledVector(f,r)
       .addScaledVector(side,k*width+.342*cos(j)*t*t)
       .addScaledVector(ray,(1.143+angle*4.386)*t-3.986*t*t+.91*sin(PI*t)-.743*Math.abs(k)*width);
   };
   const color=[0x006f65,0x188766,0x429868][j%3];
   for(let k of [-1,1]){
     const n=detailed?10:4;
     for(let i=0;i<n;i++){
       const u=i/n,d=(i+1)/n;
       const c=tint(color,(k<0?.87:1.14)*(.618+.483*d));
       b.quad(blade(u),blade(d),blade(d,k),blade(mix(u,d,.633),k),c,.19);
       if(detailed&&i>0&&i<n-1)b.tri(blade(u),blade(mix(u,d,.633),k),blade(u,k*.641),tint(c,.827));
     }
   }
 }
 if(detailed)for(let j=0;j<3;j++)b.orb(place(p,.298*cos(2*j),-.423,.294*sin(2*j)),.294,.612,.307,0xea7330,8,5);
 return b;
}
export function palm(land,p,k,yaw){
 for(const detailed of [false,true]){
   const g=land.model('date'+detailed,()=>datePalm(detailed));
   g.userData.cull=detailed?[0,95]:[95,406];
   g.userData.ranges=detailed?{shadow:[0,36],mirror:[0,36]}:
     {shadow:[36,406],mirror:[36,406]};
   land.props.put(g,p,k,yaw);
 }
}

function tent(k){
 const b=new Shape(),main=[0xbb2748,0xea8322,0x16568f][k];
 const roof=(i,r)=>{
   const a=i*PI/10;
   return v(5.91*r*cos(a),6.333-3.248*r-.562*sin(PI*r),5.91*r*sin(a));
 };
 for(let i=0;i<20;i++){
   const c=i%2?cream:main;
   const p=roof(i,1),q=roof(i+1,1);
   b.tri(roof(i,0),roof(i+1,.25),roof(i,.25),c);
   for(let j=1;j<4;j++)b.quad(roof(i,j/4),roof(i+1,j/4),roof(i+1,(j+1)/4),roof(i,(j+1)/4),c);
   b.tri(p,q,place(lerp(p,q,.5),0,-.971,0),c);
   if(i%2===0)b.rod(p,place(p,0,-6.1,0),.108,wood,6);
   if(i>=8||i<2)b.quad(p,q,place(q,0,-6.17,0),place(p,0,-6.17,0),tint(c,.74));
 }
 b.cyl(v(0,2.44),.213,10.265,bronze);
 b.orb(v(0,7.441),.329,.436,.321,gold,8,5,.716);
 b.tri(v(0,6.512),v(0,7.392),v(1.954,7.01),main);
 return b;
}

function camel(color,cloth){
 const b=new Shape(),creamFur=tint(color,1.254);
 b.orb(v(0,2.199),.723,.933,1.521,color,14,8,.033,true,.71);
 b.orb(v(0,2.776,-.222),.618,.824,.846,color,12,8);
 // Arched neck, small ears, muzzle and dark nose.
 b.rod(v(0,2.371,.944),v(0,2.703,1.914),.58,color,10,.04,.339);
 b.orb(v(0,2.721,1.931),.352,.339,.37,color,10,6);
 b.rod(v(0,2.668,1.913),v(0,3.942,2.107),.342,color,10,.08,.204);
 b.orb(v(0,4.044,2.233),.27,.296,.424,color,12,7);
 b.orb(v(0,3.939,2.594),.222,.181,.313,creamFur,11,6);
 b.cyl(v(0,3.265,2.012),.324,.15,cloth,9);
 b.cyl(v(0,3.18,2.012),.339,.056,gold,8,.49);
 b.hoop(v(0,3.948,2.56),v(0,0,1),.213,.036,cloth,12,4);
 b.rod(v(0,2.49,-1.39),v(0,1.447,-1.637),.105,color,6,.08,.043);
 b.orb(v(0,1.402,-1.628),.097,.274,.086,wood,7,4);
 b.orb(v(0,3.164,-.104),.746,.541,1.038,cloth,14,7);
 for(let s of [-1,1]){
   b.orb(v(.182*s,4.284,2.021),.097,.219,.102,color,7,4);
   b.orb(v(.25*s,4.066,2.307),.047,.055,.063,night,7,4);
   b.orb(v(.124*s,3.981,2.824),.047,.031,.049,wood,7,4);
   b.rod(v(.196*s,3.957,2.53),v(.394*s,2.847,1.479),.026,bronze,4);
   b.rod(v(.394*s,2.847,1.479),v(.574*s,3.278,.261),.026,bronze,4);
   b.block(v(s*.669,2.584,-.087),.168,1.492,1.854,cloth);
   b.block(v(s*.669,1.918,-.087),.193,.11,1.853,gold,.471);
   jewel(b,(x,y,z)=>v(s*(.79+z),2.644+y,x-.083),.609,teal,gold,.44,6);
   for(let i=-3;i<=3;i++)b.cyl(v(s*.679,1.747,i*.261-.079),.044,.246,cream,5);
 }
 return b;
}

function mount(herd,c,k){
 const b=new Shape();
 if(k===2)b.orb(v(0,.094,.065),.164,.131,.268,wood,7,4);
 else b.rod(v(),v(0,0,1),k===0?.213:.114,c,7,.061,k===0?.122:.081);
 return herd.piece(b,48);
}

function caravan(land,glints){
 const herd=new Company(land),{seed}=land;
 const riders=[herd.piece(passenger(1),4),herd.piece(passenger(0),4)];
 const hide=[0xc47539,0xf0b169];
 const camels=hide.map((c,i)=>herd.piece(camel(c,i?rose:lapis),8));
 const upper=mount(herd,0xcf7841,0),lower=mount(herd,0xe5954c,1),hoof=mount(herd,0,2);
 const beacon=herd.piece(lamp,12);
 herd.callbacks.push(({age:t})=>{
   if(t< -3.6||t>4)return;
   for(let j=0;j<10;j++){
     const path=j<6,yaw=path?2.577:2.109,scale=path?1.134:1.247;
     const f=v(sin(yaw),0,cos(yaw)),phase=j*1.776+(t+2.4)*3.258;
     const p=(path?v(-37,0,67):v(-45,0,-9)).addScaledVector(f,((path?j:j-6)*6.751+(t+2.4)*1.811));
     const floor=dune(p.x,p.z,seed);
     p.y=floor+.06*sin(phase*2);
     const frame=herd.pose(p,yaw,scale,.029*sin(phase)).clone();
     const light=v(.594,3.064,.941).applyMatrix4(frame);
     herd.put(camels[j%2],frame);
     if(j%3!==1)herd.stamp(riders[j%2],frame,v(0,3.536,-.166),0,.694,.038*sin(phase));
     herd.stamp(beacon,null,light,yaw,.474,.291*sin(phase));
     glints.add(light,2.491,0xff8921,.579);
     for(const s of [-1,1])for(const end of [-1,1]){
       const q=phase+s*PI*.5+end*.614;
       const hip=v(s*.371,2.072,end*.919).applyMatrix4(frame);
       const foot=place(hip,0,0,0).addScaledVector(f,.553*sin(q));
       foot.y=dune(foot.x,foot.z,seed)+max(0,cos(q))*.29;
       const knee=lerp(hip,foot,.531).addScaledVector(f,end*(.17+.142*cos(q)));
       herd.span(upper,null,hip,knee,scale);herd.span(lower,null,knee,foot,scale);
       herd.stamp(hoof,null,foot,yaw,scale);
     }
   }
 });
 land.updaters.push(state=>herd.update(state));
}

export function* oasis(land,glints,lights){
 const {rand,seed}=land;
 caravan(land,glints);
 yield;
 for(let [x,z,yaw] of [[-49,52,1.83],[-57,39,1.62],[-59,69,1.61],[26,41,-1.399],[40,56,-1.2],[-57,-27,1.44],[-64,-15,1.76],[38,-4,-1.03]]){
   const h=dune(x,z,seed),style=rand.int(0,2),p=v(x,h,z);
   land.put('tent'+style,()=>tent(style),p,1,yaw);
   const q=place(p,4.59*sin(yaw),1.787,4.59*cos(yaw));
   land.put('sconce',lamp,q,1.187);
   lights.push({p:q,s:-z,r:5.34,power:0});
 }
 yield;
 for(let [x,z,count] of [[-27,68,2],[-51,37,3],[-22,11,4],[26,59,2],[27,16,2],[42,-14,4],[-30,-29,4],[-67,-36,5],[57,-30,5]]){
   for(let i=0;i<count;i++){
     const u=x+rand(-6,6),w=z+rand(-5,5);
     // Keep the crowns below the crossing carpets, including when
     // the dunes shift up under a tree on subsequent visits.
     const y=dune(u,w,seed)-.23;
     const scale=rand(.927,1.871);
     const low=z>-20&&z<20;
     palm(land,v(u,y,w),low?Math.min(scale,(10.25-y)/10.7):scale,rand(0,TAU));
   }
 }
}
