import {v,axisX,axisY,axisZ,sin,cos,smooth,mix,max,min,place,dir,lerp,PI,TAU,sqrt,blend,tint,rng} from './math.js';
import {snow,fleece,shade,polar,whisker,slate,ink,skin,rose,red,garnet,amber,brass,lemon,curl,tuft,star} from './keeper-craft.js';

export function boots(b){
 for(let k of [-1,1]){
   const p=v(1.478*k,0,0);
   b.orb(place(p,0,1.612,-.061),1.349,1.928,1.309,shade,14,10,.046,true,.739);
   b.orb(place(p,.093*k,.308,.539),1.496,.83,1.792,polar,17,9,.083,true,.679);
   b.orb(place(p,.113*k,.567,.457),1.438,.804,1.727,whisker,16,9,.056,true,.814);
   for(let j=-1;j<2;j++){
     const toe=place(p,j*.791+.104*k,.306,2.036-.271*j*j);
     b.orb(toe,.562,.499,.684,skin,11,7,.131);
     b.orb(place(toe,0,.059,.502),.256,.203,.333,0xffeca9,8,6,.388);
   }
   for(let j=-3;j<=4;j++){
     const a=j*.534;
     const at=(r,y,d=0)=>place(p,k*r*sin(a+d),y,r*cos(a+d));
     tuft(b,at(1,2.352),at(1.296,1.536,.131),at(1.689,1.028+.353*sin(j*2.683),.188),
       .564,shade,fleece,.697);
   }
 }
}
export function body(b){
 const r=rng(7469);
 b.orb(v(0,4.131,-.245),3.221,3.363,2.544,shade,22,15,.065,true,.763);
 b.orb(v(0,4.408,.156),3.121,3.023,2.562,fleece,22,14,.052,true,.674);
 b.orb(v(0,5.437,-.263),3.731,2.108,2.506,whisker,24,11,.046,true,.741);
 // Offset rows of heavy locks with irregular points on the silhouette.
 for(let i=0;i<3;i++){
   const y=5.989-i*1.399,N=15+i;
   for(let j=0;j<N;j++){
     const a=TAU*(j+i*.5)/N;
     const h=r(1.56,2.28),w=r(.631,1.014),m=r(.02,.174);
     const at=(q,t,d=0)=>v((3.111+q)*sin(a+d),y-t,(-.24+i*.08)+(2.468+q)*cos(a+d));
     tuft(b,at(-.257,0),at(.169+.139*i,.561*h,m*.416),at(.412-.175*i,h,m),
       w,i===0?whisker:shade,i?whisker:snow,.788);
   }
 }
 b.orb(v(0,4.286,1.656),2.612,2.451,1.331,whisker,23,14,.039,true,.666);
 b.orb(v(0,4.654,1.712),2.148,2.02,1.263,fleece,20,12,.044,true,.824);
 for(let i=0;i<2;i++){
   for(let j=-2;j<=2;j++){
     const x=j*.735-.142*i,y=5.918-1.077*i-.096*j*j+r(-.116,.116),z=(i?2.746:2.331)-.088*j*j;
     tuft(b,v(x,y,z),v(x-.013+j*.085,y-.767,z+.467),v(x-.21+j*.268,y-r(1.148,1.847),z+.291),r(.592,.728),i?whisker:fleece,snow,.48);
   }
 }
 // Full knitted cowl, red and marigold like the bodywork.
 const section=(y,x,z)=>{
   const ring=[];
   for(let j=0;j<46;j++){
     const a=TAU*j/46;
     ring.push(v(x*sin(a),y-.23*cos(a)+.126*sin(a)+.09*sin(a*2),z*cos(a)+.193));
   }
   return ring;
 };
 let prev;
 for(let [y,x,z,c,c2] of [
    [6.057,2.84,2.562,garnet,garnet],[6.237,3.306,2.9,garnet,0xe8201b],
    [6.374,3.442,3.027,red,red],[6.461,3.467,3.032,amber,lemon],
    [6.694,3.41,2.973,red,0xff5630],[6.771,3.212,2.863,garnet,garnet],
    [6.872,3.34,2.968,0xda222a,red],[7.161,3.342,2.929,red,0xff5931],
    [7.37,3.024,2.709,0xff5738,red],[7.27,2.392,1.975,red,garnet]]){
   const line=section(y,x,z);
   if(prev)b.band(prev,line,c,.097,true,null,null,c2);
   prev=line;
 }
 const clasp=v(1.572,6.442,2.939),out=v(.362,0,.932);
 b.rod(clasp.clone().addScaledVector(out,-.32),clasp,.502,brass,18,.522);
 b.hoop(clasp,out,.467,.062,amber,20,6,.447);
 b.orb(clasp,.402,.4,.14,slate,13,8,.538);
 star(b,place(clasp,.006,0,.176),.357,lemon,amber,-.463);
}
export function scarf(b){
 const stream=t=>v(-.47*sin(t*2.441)-t*t*.623,-t*3.46,.366*sin(2.11*t)+.213*sin(t*6.36));
 const strip=(t)=>{
   const p=stream(t),w=.557+t*.14;
   const line=[];
   for(let j=0;j<16;j++){
     const a=TAU*j/16,c=cos(a);
     line.push(place(p,c*w,.078*c,sin(a)*.126-.118*c*c+.345*c*sin(t*4.1)));
   }
   return line;
 };
 let prev=strip(0);
 for(let [t,col,top=col] of [[.099,red],[.241,red,0xff5d31],[.398,red],[.579,0xe9201c],[.682,0xee2218],
     [.711,amber],[.756,red],[.838,lemon],[.903,red],[.928,amber],[1,red,garnet]]){
   const line=strip(t);
   b.band(prev,line,col,.064,true,null,null,top);
   prev=line;
 }
 b.cap(prev,garnet,.063);
 for(let j=-4;j<=4;j++){
   const p=place(stream(1),j*.141,0,-.065*j-.038);
   b.rod(p,place(p,-.06*j-.136,-.41-.108*cos(j*3),.058*sin(j*1.3)),.092,j%2?red:amber,7,.067,.073);
 }
 b.orb(v(0,-.228,-.044),.759,.573,.424,red,14,8,.09,true,.707);
}

export function sleeve(b,elbow){
 const w=elbow?1.056:1.268;
 b.orb(v(0,1.27),w,2.092,w,whisker,14,11,.042,true,.72);
 // Mirror the lay of the forearm hair, with a ruff around each wrist.
 for(let i=0;i<2;i++){
   const num=elbow?8:9;
   for(let j=0;j<num;j++){
     let a=TAU*(j+i*.423)/num;
     const point=(r,y,q)=>v(r*w*sin(a+q),y,r*w*cos(a+q));
     const s=i*.962;
     tuft(b,point(.674,s+.163,0),point(1.138,s+.724,.067),point(1.112-.149*i,s+1.734+.276*sin(3.854*j+.246*i),.224),
       .525*w,i?fleece:shade,i?snow:fleece,.814);
   }
 }
 if(elbow){
   b.cyl(v(0,2.348),.973,.49,garnet,18,.22);
   b.cyl(v(0,2.423),.991,.338,red,18,.138);
   b.cyl(v(0,2.553),1.011,.109,amber,18,.244);
 }
}
export function paw(b){
 b.orb(v(0,.684,.011),1.198,1.17,.648,slate,16,11,.151,true,.828);
 b.orb(v(-.035,.773,.516),.751,.656,.274,skin,14,8,.182);
 b.orb(v(-.035,.768,.708),.594,.503,.096,0xf88775,13,8,.14);
 for(let [x,y,a,d] of [[-1.46,1.929,-.873,1.01],[-.607,2.573,-.492,1.249],[.427,2.688,.292,1.339],[1.361,2.234,.724,1.106],[1.784,.926,.965,.48]]){
   const tip=v(x,y,.089+.043*cos(a)),bend=v((x+a)*.5,(y+d)*.5,-.131),root=v(a*.88,d,.039);
   curl(b,[root,bend,tip],[.494,.414,.341],[slate,skin,slate],.166,11,1.04);
   b.orb(tip,.346,.341,.348,slate,10,7,.175);
   b.orb(place(tip,0,-.063,.297),.229,.267,.114,0xff997a,10,7,.164);
 }
}
export function fist(b){
 b.orb(v(-.104,.123,-.599),1.09,1.12,.998,slate,14,9,.145);
 for(let j=-1;j<3;j++){
   const p=v((j-.5)*.476,-.179+j*j*.029,.116-.101*j*j);
   b.orb(p,.32,.691,.403,skin,11,8,.187,true,.636);
   b.orb(place(p,.022,-.382,-.087),.301,.403,.423,slate,10,7,.208);
 }
 b.orb(v(-.687,.371,.07),.539,.473,.64,slate,12,8,.19);
 b.orb(v(-.372,.417,.321),.567,.378,.486,skin,13,8,.164);
}
export function beacon(b){
 const iron=0x392134,copper=0xce5620;
 b.hoop(v(0,-.813),axisZ,.831,.103,amber,26,7,.6);
 for(let k of [-1,1]){
   b.rod(v(k*.769,-.794,0),v(k*.811,-1.733,.041),.113,iron,9,.52,.104);
   b.orb(v(k*.792,-1.41),.159,.178,.192,amber,10,6,.51);
 }
 for(let [y,d,r,w,col,fn=.44] of [[-.977,.19,.161,.14,amber],[-1.135,.41,.444,.194,iron],
    [-1.34,.108,.532,.473,amber],[-1.605,.453,1.145,.482,copper],[-1.822,.102,1.18,1.134,amber],
    [-1.928,.117,1.039,1.077,iron],[-1.995,.089,.967,.942,0xffc039,-.792],
    [-3.168,.092,.873,.913,0xffc54a,-.781],[-3.278,.183,1.018,.971,iron],
    [-3.436,.14,.943,1.058,amber],[-3.569,.176,.636,.982,copper],[-3.705,.153,.529,.607,iron],
    [-3.858,.231,.145,.33,amber]]){
   b.cyl(v(0,y),r,d,col,16,fn,w);
 }
 b.cyl(v(0,-2.577),.794,1.218,0xff6715,16,-.916,.876);
 for(let j=0;j<6;j++){
   const a=TAU*(j+.5)/6;
   b.rod(v(.921*sin(a),-1.879,.921*cos(a)),v(.831*sin(a),-3.269,.831*cos(a)),.073,iron,7,.424,.089);
 }
 for(let k of [-1,1]){
   const x=v(k*.785,-2.58,.032);
   b.orb(x,.168,.635,.248,0xffb825,9,6,-.934);
 }
 star(b,v(0,-2.576,.929),.732,0xfffdd4,0xffeb68,-1);
 b.orb(v(0,-3.94,0),.144,.184,.14,0xffc915,10,6,-.849);
}


