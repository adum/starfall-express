import {v,PI,cos,sin} from '../math.js';
import {ice,gold,aqua} from './kit.js';

// Wide capitals for the station signs. Build the printing plates once,
// in units of one tenth the cap height. The counters in the round letters
// are genuine cutouts, including when the sign is lit from behind.
const alphabet=new Map();
function glyph(key){
 if(alphabet.has(key))return alphabet.get(key);
 const faces=[];
 let width=8;
 const quad=(...points)=>faces.push(points);
 const box=(x,y,X,Y)=>quad(x,y,X,y,X,Y,x,Y);
 const arc=(x,y,r,R,a,z,n=5)=>{
   const at=(r,t)=>[x+r*cos(t*PI),y+r*sin(t*PI)];
   for(let i=0;i<n;i++){
     const p=a+(z-a)*i/n,q=a+(z-a)*(i+1)/n;
     quad(...at(r,p),...at(R,p),...at(R,q),...at(r,q));
   }
 };
 const bowl=()=>{
   box(0,0,2,10);box(2,8.15,5,10);box(2,4,5,5.85);
   arc(5,7,1.15,3,-.5,.5,8);
 };
 const round=(left=true)=>{
   const x=left?3.7:5.3,a=left?.5:0;
   arc(x,6.3,1.7,3.7,a,a+.5);
   arc(x,3.7,1.7,3.7,a+(left?.5:-.5),a+(left?1:0));
   if(left)box(0,3.7,2,6.3);else box(7,3.7,9,6.3);
 };
 switch(key){
 case ' ':width=3;break;
 case 'A':
   width=9.6;
   quad(0,0,2.2,0,5.08,10,3.59,10);
   quad(4.52,10,6.01,10,9.6,0,7.4,0);
   box(2.27,2.08,7.31,3.94);break;
 case 'B':
   width=8.15;box(0,0,2,10);box(2,8.2,4.89,10);
   arc(4.89,7.07,1.13,2.93,-.5,.5,8);
   box(2,4.14,5.22,5.94);
   arc(5.22,2.97,1.17,2.97,-.5,.5,8);
   box(2,0,5.22,1.8);break;
 case 'C':case 'G':
   round();box(3.7,8,8,10);
   if(key==='G'){
     width=8.6;box(3.7,0,8.6,2);box(6.65,1.9,8.6,4.62);box(4.3,4.01,8.6,5.84);
   }else box(3.7,0,8,2);
   break;
 case 'D':
   width=9;round(false);box(0,0,2,10);box(2,0,5.3,2);box(2,8,5.3,10);break;
 case 'E':case 'F':
   width=7.6;box(0,0,2,10);quad(2,8.08,6.93,8.08,7.6,10,2,10);
   box(2,4.13,6.6,5.94);
   if(key==='E')quad(2,0,7.6,0,6.93,1.92,2,1.92);
   break;
 case 'H':
   width=8.65;box(0,0,2,10);box(6.65,0,8.65,10);box(2,4.1,6.65,6.02);break;
 case 'I':width=2.11;box(0,0,width,10);break;
 case 'J':width=7.4;box(5.4,3.6,7.4,10);arc(3.8,3.6,1.6,3.6,-.5,0);box(0,0,3.8,2);break;
 case 'K':
   width=8.72;box(0,0,2,10);quad(1.85,3,1.85,5.67,5.91,10,8.57,10);
   quad(2.78,4.78,4.16,6.18,8.72,0,6.15,0);break;
 case 'L':width=7.4;box(0,0,2,10);quad(2,0,7.4,0,6.72,1.92,2,1.92);break;
 case 'M':
   width=11;box(0,0,1.94,10);box(9.06,0,11,10);
   quad(1.9,10,2.47,10,6.36,4,4.84,2.81);
   quad(4.64,4,8.53,10,9.1,10,6.16,2.81);box(4.84,2.81,6.16,4);break;
 case 'N':
   width=8.9;box(0,0,1.94,10);box(6.96,0,8.9,10);
   quad(1.89,6.71,1.89,10,7,3.29,7,0);break;
 case 'O':case '0':case 'Q':
   width=9;round();round(false);box(3.7,8,5.3,10);box(3.7,0,5.3,2);
   if(key==='Q')quad(4.61,3.96,6.84,3.96,9.28,-.49,6.99,-.49);
   break;
 case 'P':case 'R':
   bowl();
   if(key==='R'){width=8.52;quad(3,4.4,5.52,4.4,8.52,0,5.99,0)}
   break;
 case 'S':
   box(2.962,8.08,7.89,10);arc(2.962,7.038,1.042,2.962,.5,1.5,8);
   box(2.962,4.076,5.038,5.924);arc(5.038,2.962,1.042,2.962,-.5,.5,8);
   box(0,0,5.038,1.92);break;
 case 'T':width=8.6;box(0,8.08,8.6,10);box(3.3,0,5.3,8.08);break;
 case 'U':
   width=8.8;box(0,3.8,2,10);box(6.8,3.8,8.8,10);box(3.8,0,5,2);
   arc(3.8,3.8,1.8,3.8,1,1.5);arc(5,3.8,1.8,3.8,-.5,0);break;
 case 'V':
   width=9.6;quad(0,10,2.25,10,5.17,0,3.51,0);quad(4.43,0,7.35,10,9.6,10,6.09,0);break;
 case 'W':
   width=13;
   quad(0,10,2.13,10,4.22,0,2.46,0);quad(2.97,0,5.56,8.11,7.05,8.11,4.78,0);
   quad(5.95,8.11,7.44,8.11,10.03,0,8.22,0);quad(8.78,0,10.87,10,13,10,10.54,0);break;
 case 'X':case 'Y':
   width=9.2;
   if(key==='X'){
     quad(0,0,2.45,0,9.2,10,6.75,10);quad(0,10,2.45,10,9.2,0,6.75,0);
   }else{
     quad(0,10,2.4,10,5.44,4.71,3.6,3.62);quad(6.8,10,9.2,10,5.6,3.62,3.76,4.71);
     box(3.6,0,5.6,4.49);
   }
   break;
 case 'Z':
   box(0,8.14,8,10);box(0,0,8,1.86);
   quad(0,1.86,2.69,1.84,8,8.14,5.31,8.16);break;
 case '1':width=5;box(2.94,0,5,10);quad(0,8.43,3,10,3,7.91,0,6.27);break;
 case '2':
   box(0,8.08,4.916,10);arc(4.916,6.916,1.164,3.084,-.317,.5,8);
   quad(0,1.88,1.229,.579,6.621,4.347,5.557,5.948);box(0,0,8,1.927);break;
 case '3':box(0,8.08,4.866,10);box(1.68,4.043,4.866,5.957);
   box(0,0,4.866,1.92);arc(4.866,7.02,1.06,2.98,-.5,.5,8);arc(4.866,2.98,1.06,2.98,-.5,.5,8);break;
 case '4':width=8.89;box(5.11,0,7.11,5.5);box(0,2.19,8.89,4.05);
   quad(0,4.05,2.29,4.04,5.47,10,3.25,10);break;
 case '5':
   box(0,4.281,1.911,10);box(1.87,8.121,7.81,10);
   box(1.87,4.281,4.891,6.221);arc(4.891,3.111,1.171,3.111,-.5,.5,8);
   box(0,0,4.891,1.94);break;
 case '6':
   round();box(3.7,8,7.35,10);box(3.7,0,4.99,2);
   box(1.57,4.24,4.99,6.15);arc(4.99,3.075,1.139,3.075,-.5,.5,8);break;
 default:throw new Error('No plate for '+key);
 }
 const plate={width,faces};
 alphabet.set(key,plate);
 return plate;
}

// Map the printing plane into a model. Use the same outlines for the
// large marquee, angled platform flags and the small names on cars.
export function letters(b,at,word,h,color=ice,spacing=2.1,stretch=1,finish=-.931){
 const run=Array.from(word,glyph);
 const total=run.reduce((n,g)=>n+g.width+spacing,-spacing);
 const u=h*.1;
 let x=-total*.5;
 const p=(i,j)=>at((x+i)*stretch*u,(j-5)*u);
 for(const {width,faces} of run){
   for(const [i,j,k,l,m,n,q,r] of faces)b.quad(p(i,j),p(k,l),p(m,n),p(q,r),color,finish);
   x+=width+spacing;
 }
 return total*u*stretch;
}

// A four-point crossing and its two orbiting lights.
export function badge(b,p,r,core=gold,rim=aqua){
 const at=(x,y,d=0)=>v(p.x+r*x,p.y+r*y,p.z+r*d);
 const radial=(angle,l)=>at(l*cos(angle),l*sin(angle),.021);
 for(let i=0;i<4;i++){
   const a=PI*i/2;
   b.quad(at(0,0,.021),radial(a-.785,.236),radial(a,i%2?.851:.694),radial(a+.785,.236),core,-.907);
 }
 const ellipse=(t,k)=>{
   const x=1.037*k*cos(t),y=.52*k*sin(t);
   return at(.91*x-.413*y,.413*x+.91*y);
 };
 for(let i=1;i<=32;i++){
   const a=PI*i/16,z=a-PI/16;
   b.quad(ellipse(z,1),ellipse(a,1),ellipse(a,.8),ellipse(z,.8),rim,-.87);
 }
 for(let i=0;i<2;i++){
   const q=ellipse(i*PI+.323,.927);
   b.orb(q,.182*r,.182*r,.11*r,core,8,4,-.924);
 }
}
