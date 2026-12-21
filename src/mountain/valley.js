import {TAU,sin,cos,min,max,mod,sqrt,abs,mix,clamp,smooth,windowed,noise,fbm,rng,tint,blend,cross} from '../math.js';
import {Shape} from '../shape.js';
import {polar,foot,chainage,climb} from './line.js';
import {gap} from './rock.js';

export const waterline=-31;
const ridge=(t,c,w)=>max(0,1-abs(t-c)/w);
const cornice=(a,k)=> {
 const x=cos(a),z=sin(a);
 return noise(x*k+2.23,z*k+1.24,172+k);
};

// A lake at the head of a glacial valley. A second watershed on the
// far side gives the open part of each turn a changing skyline.
export function ground(a,r){
 a=mod(a,TAU);
 const x=cos(a)*r,z=-sin(a)*r;
 const ridges=fbm(.025*x,.025*z,716);
 const d=r+23*(ridges-.5)+11*sin(5*a+.37)+7*cos(9*a-.312);
 const spur=(theta,width)=>smooth(width,.01,gap(theta,a));
 const fall=1-smooth(20,91,d);
 const foothill=77*spur(4.209,.743)+34*spur(3.249,.554)+41*spur(1.286,.832)+35*spur(.383,.496);
 const outcrop=16*spur(4.265,1.714)+7*spur(1.226,1.139);
 const bay=19*spur(2.63,.97)+12*spur(5.388,.685);
 let hill=(41+foothill+26*(ridges-.48))*fall*fall+outcrop*fall;
 hill-=bay*smooth(42,99,d);
 // A clear channel under the two tangents, even on a narrow approach.
 const inlet=smooth(0,1,spur(5.115,.733));
 hill*=1-.92*inlet;
 const shore=fbm(x*.011,z*.012,1238);
 const scrub=.466*cos(6*a-.438)+.36*sin(9*a+1.46)+.255*cos(a*12);
 const curve=111+24*scrub+10*(shore-.52);
 const pasture=smooth(curve-29,curve+36,r+13*ridges);
 let base=-46+hill+(ridges-.39)*10+pasture*(36+23*shore+scrub*14);
 // The promontory on the south shore opens into a gentler shoulder.
 const slope=14-1.114*(r-43)-33*smooth(4.391,5.161,a)+12.3*(ridges-.5);
 const town=windowed(3.728,4.184,4.924,5.345,a)*smooth(98,63,r);
 base=mix(base,slope,town);
 // Carry the Alpine meadows almost to the bases of the piers,
 // preserving the full width of the approach and the lowest turn.
 const below=mix(chainage(a)*climb-10,-13,smooth(4.42,5.179,a));
 const shelf=below-.253*max(0,r-42)+1.478*sin(7.9*a+.26*r)+1.53*fbm(x*.145,z*.186,729);
 base+=smooth(28,45,r)*smooth(95,62,r)*4.4*(fbm(.193*x,.174*z,2381)-.54);
 // An apron of grass below the dairy farm at the shoulder.
 const field=spur(3.239,.372)*smooth(73,54,r);
 const bank=25.121-1.57*max(0,r-48.867)+4.72*(ridges-.43);
 let y=mix(base,max(base,bank),field);
 if(r>104){
   const channel=1-.919*spur(4.929,.662)-.61*spur(1.973,.607);
   const valley=windowed(101,139,346,480,r);
   const fold=fbm(x*.0171,z*.0157,673)-.489;
   const ice=26*(.5-abs(2*noise(x*.038,z*.023,275)-1));
   for(let i=0;i<3;i++){
     const h=cornice(a,5+i*3),fine=cornice(a,17+i*5);
     const spine=[212,322,477][i]+31*sin(a*4+i*1.9)+21*(h-.4)+38*fold;
     let ht=[2,31,76][i]+h*[23,76,123][i];
     ht+=(22+17*i)*(fine-.49)+(12+7*i)*sin(a*8+i*2.284);
     const uplift=ridge(r,spine,[97,141,171][i])*(ht+ice+39*fold);
     y=max(y,base+uplift*mix(1,channel,valley)*smooth(104,175,r));
   }
   y+=(41*fold+ice*.329+11*(ridges-.5))*smooth(115,219,r);
 }
 return mix(min(y,shelf),y,smooth(73,106,r));
}

function topography(b,a,p,q,rand){
 const n=cross(p.clone().sub(a),q.clone().sub(a)).normalize();
 if(n.y<0)n.negate();
 const x=(a.x+p.x+q.x)/3+foot,y=(a.y+p.y+q.y)/3,z=(a.z+p.z+q.z)/3;
 if(y<waterline-9&&max(a.y,p.y,q.y)<waterline-1)return;
 const d=sqrt(x*x+z*z);
 const rough=fbm(x*.022,z*.022,12);
 const glade=fbm(x*.082,z*.093,826);
 let c=blend(0x1e6157,0xa8c758,smooth(.22,.757,.664*rough+.34*glade));
 const fir=blend(0x144750,0x537b4d,glade);
 c=blend(c,fir,smooth(124,205,d)*smooth(-39,-4,y));
 const outcrop=fbm(.111*y+.028*z,x*.17+z*.079,712);
 const stone=blend(0x3f4b68,0xb39687,clamp(.792*outcrop+.117*glade+.186*rough));
 c=blend(c,stone,max(smooth(.786,.331,n.y+.38*(outcrop-.533)),smooth(18,61,y+rough*38-19)*smooth(102,153,d)));
 c=blend(c,0xd6bd7d,.762*smooth(waterline+6,waterline+.8,y));
 const snow=smooth(56,83,y+(rough-.5)*62+(glade-.5)*29+n.y*29);
 const glacier=clamp(1.52*n.y+.523*rough-.082);
 c=blend(c,blend(0x779bd6,0xfffdf4,glacier),snow*clamp(.77+n.y*.32));
 b.tri(a,p,q,tint(c,rand(.93,1.065)),.007,n);
}

export function* valley(land){
 const rand=rng(2188);
 const n=Shape.tile?182:296;
 let before,b=new Shape();
 for(let i=0;i<=109;i++){
   const r=10+i*2.152+.0047*i*i+.000252*i*i*i;
   const row=[];
   for(let j=0;j<n;j++){
     const a=(j+rand(-.313,.313))*TAU/n;
     const u=r+rand(-.413,.413)*(2.13+i*i*.000769);
     row.push(polar(a,u,ground(a,u)));
   }
   if(before)for(let j=0;j<n;j++){
     const k=(j+1)%n;
     topography(b,before[j],row[j],row[k],rand);
     topography(b,before[j],row[k],before[k],rand);
   }
   if(i===31||i===66||i===109){
     // Snow peaks need no per-frame shadow pass. They still receive
     // atmospheric perspective and cast a silhouette in the water.
     b.mesh(land.view.terrain,i>31?land.atmos:land.ground);
     b=new Shape();
   }
   before=row;
   if(i%2===0)yield;
 }
}
