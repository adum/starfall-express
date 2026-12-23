import {v,TAU,cos,sin,windowed,smooth,place,blend} from '../math.js';
import {Shape,Company} from '../shape.js';
import {lapis,honey,gold,teal,bronze,cream} from './tile.js';
import {street} from './line.js';

function lantern(c){
 const b=new Shape();
 b.cyl(v(0,-.439),.197,.362,gold,6,.451,.322,false);
 b.cyl(v(0,-.061),.327,.711,c,6,-.81,.386,false);
 b.cyl(v(0,.46),.386,.375,blend(c,cream,.4),6,-.79,.276,false);
 b.cyl(v(0,.622),.318,.128,bronze,6,.491,.271,false);
 b.cyl(v(0,-.741),.031,.3,honey,4,-.36);
 return b;
}

function lampPost(){
 const b=new Shape();
 b.block(v(0,-.344),.572,.681,.672,lapis,.19);
 b.block(v(-.54,-.711),1.744,.216,.734,bronze,.31);
 b.rod(v(0,-.741),v(-1.31,-1.186),.124,gold,6,.61);
 b.cyl(v(0,.124),.275,.417,bronze,8,.71,.169);
 b.cyl(v(0,.383),.309,.162,gold,8,.693);
 b.cyl(v(0,.713),.206,.556,honey,6,-.791,.267,false);
 b.cyl(v(0,1.105),.301,.314,teal,8,.658,.087);
 b.orb(v(0,1.323),.091,.114,.088,gold,7,4,.786);
 return b;
}

// Lanterns along the viaduct lead to a rising procession above the
// tiled roofs. Each has a fixed birth time and drift on a given lap.
export function festival(land,glints,lights){
 const {route,rand}=land;
 for(let s=-72;s<432;s+=18){
   if(s>78&&s<161)continue;
   const {at,h,yaw}=street(route,s);
   for(let side of [-1,1]){
     const p=at(side*2.941,h);
     const g=land.model('pier lamps',lampPost);
     g.userData.cull=[0,144];
     land.props.put(g,p,.81,yaw+(side<0?Math.PI:0));
     lights.push({p:place(p,0,.58,0),s,r:2.35,power:0});
   }
 }
 const company=new Company(land),colors=[0xff9d1e,0xff6022,0xe83445];
 const pieces=colors.map(c=>company.piece(()=>lantern(c),136));
 const floating=[];
 for(const [center,side,n] of [[31,-1,13],[191,-1,26],[228,1,21],[266,-1,15],[345,1,17],[416,1,16],[488,-1,26]]){
   for(let j=0;j<n;j++){
     const s=center+rand(-29,29),x=side*rand(12.3,46);
     const {at,h}=street(route,s);
     const roof=s>163&&s<245;
     const p=at(x,roof?h+rand(3,7):rand(0,8));
     const speed=rand(1.31,2.77),birth=s/18-rand(2,16);
     floating.push({s,p,birth,speed,phase:rand(0,TAU),color:rand.int(0,2),size:rand(.496,1.004)});
   }
 }
 company.callbacks.push(({s,age,wave})=>{
   for(const light of floating){
     const d=light.s-s,t=age-light.birth;
     if(d< -31||d>242||t<=0)continue;
     const {phase,color,speed,size}=light;
     const k=size*windowed(-31,-22,192,242,d)*smooth(0,1.341,t);
     if(k<.002)continue;
     const h=2.4*windowed(0,.956,1.122,3.616,wave);
     const x=phase+.677*t;
     const p=place(light.p,1.818*sin(x)+.173*t,t*speed+h+.422*sin(x*1.366),2.793*cos(x*.492));
     company.stamp(pieces[color],null,p,x*.725,k,.171*cos(x),.114*sin(x*1.188));
     glints.add(p,k*4.961,colors[color],.304+.043*cos(7.661*t));
   }
 });
 land.updaters.push(state=>company.update(state));
}
