import {v,place,axisZ,cos,sin,PI,TAU,tint,blend} from './math.js';
import {Shape} from './shape.js';

// Bonks have one enormous eye, spiral horns and a flame-coloured crest.
// Blips have three eyes, head fins and a skirt of little tentacles.
const dark=0x190d35,ivory=0xfffadd,white=0xffffff;
const teams=[
 {skin:0xff9c0d,tip:0xffdb37,shade:0xc04115,paw:0xff361c,stripe:0xffdd69,iris:0xbb369b},
 {skin:0x11dfed,tip:0x69ffce,shade:0x1747b6,paw:0x3850fc,stripe:0x85ffde,iris:0x145ebc}
];
const sides=[-1,1];

function disk(b,p,rx,ry,c,n=8,finish=0){
 const points=[];
 for(let i=0;i<n;i++)points.push(place(p,rx*cos(TAU*i/n),ry*sin(TAU*i/n),0));
 b.cap(points,c,finish,false,axisZ);
}

// Compact ellipsoids for the ranks in the distance. Share the seam and
// both poles so even the smallest figures have curved, shaded silhouettes.
function bulb(b,p,x,y,z,c,n=6,m=3){
 const k=b.vert(place(p,0,-y,0),v(0,-1),tint(c,.51),.21);
 for(let j=1;j<m;j++){
   const a=PI*j/m,q=sin(a),l=-cos(a),paint=tint(c,.89+.2*l);
   for(let i=0;i<n;i++){
     const u=q*cos(TAU*i/n),w=-q*sin(TAU*i/n);
     b.vert(place(p,x*u,y*l,z*w),v(u/x,l/y,w/z).normalize(),paint,.24);
   }
 }
 const top=b.vert(place(p,0,y,0),v(0,1),c,.28);
 for(let i=0;i<n;i++){
   let h=k+1+i,j=k+1+(i+1)%n;
   b.idx.push(k,j,h);
   for(let step=2;step<m;step++,h+=n,j+=n)b.idx.push(h,j,j+n,h,j+n,h+n);
   b.idx.push(h,j,top);
 }
}

export function scout(team,far){
 const b=new Shape(),{skin,paw,shade}=teams[team];
 const n=far?6:9;
 bulb(b,v(),1,team?.828:.97,.87,skin,n,far?3:5);
 for(const k of sides){
   if(team){
     const p=v(.714*k,.958,.221);
     if(!far)b.rod(v(k*.53,.42,.12),p,.127,shade,4,0,.092,true,false);
     bulb(b,p,.324,.364,.329,skin,far?4:6,far?2:3);
     if(!far){
       disk(b,place(p,0,0,.317),.23,.246,ivory,7);
       disk(b,place(p,0,0,.343),.16,.176,dark,6);
       b.rod(v(k*.69,.27),v(k*1.389,.68,-.23),.237,shade,4,0,.018,true,false);
     }
   }else{
     b.rod(v(.61*k,.49),v(1.1*k,1.21),.264,ivory,far?3:5,.09,0,true,false);
   }
   if(far)bulb(b,v(k*.98,-.157,.44),.369,.396,.367,paw,4,2);
 }
 if(!team&&!far)bulb(b,v(0,.914,-.12),.27,.427,.24,paw,5,2);
 const y=team?.242:.195,r=team?.413:.493;
 if(far){
   disk(b,v(0,y,.862),r,r,white,n,-.28);
   disk(b,v(0,y,.876),r*.63,r*.669,dark,n);
 }else{
   bulb(b,v(0,y,.703),r,r,.416,ivory,8,4);
   bulb(b,v(0,y,.982),r*.705,r*.729,.196,dark,8,3);
   disk(b,v(-.091,y+.113,1.19),.079,.083,white,6,-.7);
   bulb(b,v(0,-.422,.764),.317,.169,.134,dark,6,2);
   disk(b,v(.021,-.483,.882),.121,.06,0xff487d,5,-.15);
 }
 return b;
}

export function smallPaw(team,foot){
 const b=new Shape();
 bulb(b,v(),.417,foot?.28:.424,foot?.532:.417,teams[team].paw,6,3);
 return b;
}

export function eye(team,hero){
 const b=new Shape(),{iris,tip,shade}=teams[team];
 const n=hero?30:13;
 b.orb(v(),1.092,1.1,.745,shade,n,hero?13:6,.18);
 b.orb(v(0,0,.105),1,1,.818,ivory,n,hero?18:7,.21);
 b.orb(v(0,0,.726),.684,.719,.289,dark,n,hero?12:7,.04);
 if(hero){
   b.orb(v(0,-.052,.799),.601,.599,.264,iris,26,12,.19);
   b.orb(v(0,.012,.883),.521,.549,.227,dark,24,14,.07);
   for(let j=0;j<=14;j++){
     const a=-2.47+j*.127;
     b.orb(v(.568*cos(a),-.023+.599*sin(a),.908),.027,.049,.034,blend(tip,iris,.41),6,4,-.26);
   }
 }
 b.orb(v(-.221,.271,1.02),.189,.191,.121,white,hero?14:8,hero?9:4,-.88);
 if(hero)b.orb(v(.306,-.181,1.074),.082,.086,.059,0xcaffff,10,6,-.87);
 return b;
}

export function grin(hero){
 const b=new Shape();
 b.orb(v(),.374,.199,.086,dark,hero?24:9,hero?12:4,.015);
 b.orb(v(.027,-.098,.06),.191,.079,.042,0xff487d,hero?15:7,hero?8:3,-.22);
 for(const k of sides){
   b.orb(v(k*.229,.082,.071),.072,.074,.045,ivory,hero?12:6,hero?6:3,.014);
 }
 return b;
}

function horns(b,k,hero){
 const n=hero?13:6;
 const arc=[v(.64*k,.462),v(.88*k,.523),v(1.061*k,.72),v(1.128*k,.951),v(1.092*k,1.11),v(.986*k,1.251)];
 const radii=[.258,.232,.18,.111,.072,.008];
 for(let i=1;i<arc.length;i++){
   const c=i===1?0xec6413:i===2?0xffce6b:ivory;
   b.rod(arc[i-1],arc[i],radii[i-1],c,n,.25,radii[i],true,false);
   if(i<arc.length-1)b.orb(arc[i],radii[i],radii[i],radii[i],c,n,hero?9:3,.24);
 }
}

export function body(team,hero){
 const b=new Shape(),{skin,tip,paw,shade,stripe}=teams[team];
 const full=hero?36:13,tall=team?.823:.969;
 b.orb(v(),1,tall,.857,skin,full,hero?24:8,.28,true,.67);
 b.orb(v(0,-.438,.369),.736,team?.406:.504,.454,tip,hero?23:11,hero?14:6,.17,true,.81);
 if(!team){
   for(let i=0;i<3;i++){
     const p=v(0,.89-.103*i,.022-.31*i);
     b.rod(p,place(p,0,.463-.079*i,-.14),.227-.03*i,paw,hero?14:6,.33,.058,true,false);
     b.orb(place(p,0,.394-.079*i,-.125),.117,.135,.12,paw,hero?13:5,hero?8:3,.39);
   }
 }
 const main=team?.413:.493;
 const y=team?.242:.195;
 for(const k of sides){
   if(team){
     for(let i=0;i<3;i++){
       const p=v(.746*k,.409-.258*i,-.01);
       const q=v(k*(1.42-.08*i),.73-.446*i,-.243);
       b.rod(p,q,.218,i%2?paw:shade,hero?10:5,.16,.029,true,false);
       b.orb(q,.058,.063,.069,tip,hero?9:5,hero?6:3,-.46);
     }
     const stalk=v(k*.714,.997,.137);
     b.rod(v(.531*k,.46,.046),stalk,.151,shade,hero?14:6,.29,.092,true,false);
     b.orb(stalk,.346,.354,.356,skin,hero?20:8,hero?13:4,.25);
     if(!hero)b.add(eye(team,false),place(stalk,0,.017,.179),.263);
     for(let j=0;j<2;j++){
       const root=v(k*(.43+.249*j),-.49,-.49*j);
       const end=place(root,k*(.379+.049*j),-.476+.129*j,-.131);
       b.rod(root,end,.19,shade,hero?10:5,.15,.095,true,false);
       b.orb(end,.143,.137,.197,tip,hero?11:6,hero?7:3,.12);
     }
   }else horns(b,k,hero);
   b.orb(v(k*.605,-.191,.681),.161,.084,.043,team?0x7751da:0xff4236,hero?13:6,hero?8:3,-.22);
   if(hero)for(let i=0;i<8;i++){
     const a=i*.384+.24,h=.391*sin(i*2.38)+.08,r=Math.sqrt(1-(h/tall)**2);
     const size=.046+.026*cos(i*1.73);
     b.orb(v(k*.99*r*cos(a-.6),h,.852*r*sin(a-.6)),size,size,size,stripe,9,5,-.16);
   }
 }
 // The two giants get separate moving eyes and mouths.
 if(!hero){
   b.add(eye(team,false),v(0,y,.685),main);
   b.add(grin(false),v(0,-.402,.791),.89);
 }
 return b;
}

export function paw(team,hero){
 const b=new Shape(),{paw,shade,stripe}=teams[team];
 const n=hero?22:8;
 b.orb(v(0,0,-.178),.317,.314,.252,shade,n,hero?12:4,.24);
 b.orb(v(0,0,-.213),.331,.331,.092,stripe,n,hero?9:4,.26);
 b.orb(v(),.396,.414,.392,paw,n,hero?16:5,.31,true,.68);
 if(hero){
   for(let j=-1;j<=1;j++){
     b.orb(v(j*.205,.158-.052*j*j,.137),.184,.249,.223,paw,15,9,.3);
   }
   b.orb(v(0,-.183,.227),.314,.169,.161,blend(paw,stripe,.49),15,10,.23);
   for(let i=0;i<6;i++){
     const a=TAU*i/6;
     b.orb(v(.322*cos(a),.322*sin(a),-.212),.039,.039,.037,0xfffbd5,7,4,-.37);
   }
 }
 return b;
}
export function pad(team,hero){
 const b=new Shape(),{paw,tip,shade}=teams[team];
 b.orb(v(0,.096,-.09),.244,.299,.264,shade,hero?13:6,hero?10:4,.13);
 b.orb(v(),.396,.244,.529,paw,hero?19:7,hero?11:4,.24);
 if(hero){
   b.orb(v(0,-.118),.361,.142,.461,tip,16,9,.19);
   for(let i=-1;i<=1;i++)b.orb(v(.171*i,.022,.43-.034*i*i),.101,.119,.116,tip,10,6,.21);
 }
 return b;
}
export function arm(team,hero){
 const b=new Shape(),{skin,shade}=teams[team];
 b.rod(v(),axisZ,.172,skin,hero?16:6,.24,.205,true,false);
 if(hero)for(const d of [.34,.52,.7]){
   b.rod(v(0,0,d),v(0,0,d+.074),.182+.034*d,shade,13,.21,.185+.034*d,true,false);
 }
 return b;
}
