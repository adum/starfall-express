import {T,v,axisX,axisY,axisZ,dir,cross,lerp,place,turn,sin,cos,sqrt,TAU,PI,min,max,abs,floor,ceil,clamp,mix,smooth,windowed,rng,hash,tint,blend,mod} from './math.js';
import {Shape} from './shape.js';
import {order,outer,pier,rise,bay,edge,end,aisle,span,clockZ,overpass,world,loc,archAt,black,deep,iron,green,leaf,sea,gold,gilt,bronze,brass,copper,rust,red,wine,terra,brick,clay,sand,honey,cream,chalk,soot,stone,slate,navy,blue,sky,cyan,light,shine,lemon,fire} from './meridian-base.js';
import {arch,endTruss,girder,wheelArch} from './steel.js';
import {gear} from './timepiece.js';
const roseY=25.88, gate=15.12,baseY=14.139;

function windowFan(){
 const b=new Shape();
 const ray=(r,h,z=.094)=>v(r*cos(h),r*sin(h)*.773,z);
 const colors=[0x398b91,0xffc18b,0xfcd684,0x98d8d7,0x87d4d9,0x379594,0xc87737,0xfae49b,0x92e2e9,0x287987];
 for(let i=0;i<36;i++){
   const a=i*PI/36,c=(i+1)*PI/36,m=(a+c)/2;
   let j=0;
   for(let [r,t] of [[0,8.14],[8.14,10.61],[10.61,12.18],[12.18,17.698],[17.698,18.4],[18.4,23.16],[23.16,24.2],[24.2,28.472],[28.472,30.06],[30.06,31.648]]){
     const color=colors[j++];
     const l=ray(r,a),p=ray(t,a),q=ray(t,c),d=ray(r,c),o=ray((r+t)*.5,m);
     const s=tint(color,.839+hash(i,j)*.144);
     b.tri(l,p,o,s,-.729);b.tri(l,d,o,color,-.866);
     b.tri(d,q,o,tint(s,1.189),-.768);b.tri(q,p,o,tint(s,.925),-.64);
     const metal=j%3===0?gold:green;
     if(t>8.14){
       b.bar(place(p,0,0,.105),place(q,0,0,.105),j%2===0?.256:.113,.257,metal,.486,axisZ);
       if(t-r>2&&t>11){
         b.bar(place(l,0,0,.022),place(o,0,0,.022),.109,.124,green,.412,axisZ);
         b.bar(place(o,0,0,.022),place(q,0,0,.022),.109,.124,green,.412,axisZ);
       }
     }
   }
   if(i%3===0)girder(b,ray(1,a,.521),ray(31.198,a,.521),.419,.593,leaf,iron,axisZ,gold);
   else b.bar(ray(3,a,.324),ray(31.347,a,.324),.132,.221,iron,.419,axisZ);
 }
 return b;
}
function northStar(){
 const b=new Shape();
 const rp=(t,r,z)=>v(r*sin(t),r*cos(t),z);
 function disk(z,r,c,f=.3){b.rod(v(0,0,z-.151),v(0,0,z),r,c,64,f)}
 disk(.962,9.139,green);
 disk(1.054,8.556,navy,-.117);
 for(let h=0;h<12;h++){
   const a=h*TAU/12;
   const r=(n,x,z=1.069)=>rp(a+n*PI/12,x,z);
   b.tri(r(-1,3.96),r(-1,8.47),r(0,7.236),0x318990,-.73);
   b.tri(r(1,3.96),r(1,8.47),r(0,7.236),0x3688a4,-.624);
   b.tri(r(-1,8.47),r(1,8.47),r(0,7.236),0xcb3e30,-.729);
   b.tri(r(-.823,4.274),r(.823,4.274),r(0,6.853),h%2?0x82ddec:lemon,-.867);
   const x=r(0,6.642,1.183);
   b.orb(x,.256,.256,.177,shine,8,4,-1);
   for(let k of [-1,1]){
     b.bar(r(0,7.234,1.17),r(k,8.559,1.17),.097,.127,brass,.52,axisZ);
     b.bar(r(0,7.234,1.17),r(k,3.947,1.17),.119,.129,gold,.491,axisZ);
   }
 }
 for(let [r,c,w] of [[9.134,brass,.3],[8.644,gold,.194],[8.264,iron,.078],[4.489,gold,.146],[4.183,brass,.193],[3.967,light,.097]])b.hoop(v(0,0,1.138),axisZ,r,w,c,64,6,.6);
 for(let i=0;i<8;i++){
   const a=i*TAU/8,ext=i%2?3.08:4.108;
   const p=rp(a,ext,1.413),c=rp(a,0,2.551);
   b.tri(c,rp(a-.386,1.502,1.379),p,0xf99134,-.563);
   b.tri(c,rp(a+.386,1.502,1.379),p,shine,-.994);
 }
 b.orb(v(0,0,2.483),.834,.825,.426,0xffeab7,18,7,-.98);
 for(let j=0;j<36;j++){
   const a=TAU*j/36;
   b.rod(rp(a,8.913,1.013),rp(a,8.913,1.377),.129,gilt,6,.498);
   if(j%3===0){
     b.bar(rp(a,9.236,1.051),rp(a,10.213,1.051),.475,.289,gold,.459,axisZ);
     b.orb(rp(a,10.211,1.11),.338,.338,.332,light,8,4,-.976);
   }
 }
 return b;
}
function sideDoor(){
 const b=new Shape();
 b.block(v(7.581,6.695),15.088,14.243,.515,iron,.391);
 b.block(v(7.581,6.695,.353),14.071,13.133,.111,green,.53);
 for(let j=0;j<10;j++)b.block(v(.889+j*1.497,6.713,.462),.067,13.279,.161,leaf,.51);
 for(let x of [.458,5.21,10.02,14.669]){
   b.block(v(x,6.413,.588),.437,14.027,.506,deep,.334);
   b.block(v(x,6.413,.879),.103,14.027,.089,brass,.479);
   for(let i=0;i<10;i++){
     let y=.544+i*1.361;
     b.rod(v(x,y,.874),v(x,y,1.016),.089,gilt,6,.575);
   }
 }
 for(let y of [.611,4.633,9.553,13.372]){
   b.block(v(7.566,y,.592),15.12,.46,.542,deep,.434);
   b.block(v(7.566,y,.87),15.12,.136,.113,gold,.446);
 }
 for(let i=0;i<3;i++){
   const x=2.849+i*4.749;
   b.block(v(x,7.049,.541),3.827,3.862,.268,bronze,.422);
   b.block(v(x,7.049,.721),3.519,3.527,.216,0x376a6c,-.31);
   for(let j of [-1,1]){
     b.bar(v(x+1.653*j,8.791,.875),v(x-1.664*j,5.346,.875),.153,.183,gold,.362,axisZ);
     b.bar(v(x+2.173*j,4.524,.779),v(x-2.173*j,.571,.779),.211,.28,leaf,.531,axisZ);
     b.bar(v(x+2.188*j,13.468,.779),v(x-2.188*j,9.588,.779),.211,.271,leaf,.475,axisZ);
   }
   b.hoop(v(x,7.061,.93),axisZ,1.628,.094,brass,18,5);
   b.rod(v(x,7.061,.831),v(x,7.061,1.055),.385,gold,8,.434);
 }
 for(let [r,w,c] of [[4.571,.197,bronze],[4.226,.366,gold],[3.793,.19,green],[3.631,.078,gilt]])b.hoop(v(0,7.008,1.51),axisZ,r,w,c,22,6,.51,-PI/2,PI/2);
 const point=(a,r,z=1.316)=>v(r*cos(a),7.008+r*sin(a),z);
 for(let j=-8;j<8;j++){
   let a=j*PI/16,t=a+PI/16;
   b.tri(point(0,0),point(a,4.071),point(t,4.071),j%2?wine:rust,.37,axisZ);
   b.bar(point(t,4.211,1.498),point(t,5.018,1.498),.294,.344,brass,.45,axisZ);
   b.orb(point(t,4.222,1.884),.115,.119,.126,light,6,4,-.936);
 }
 for(let i=-2;i<2;i++){
   let a=i*PI/4,t=a+PI/4,m=a+PI/8;
   b.tri(point(0,0,2.247),point(a,i%2?2.577:3.613,1.544),point(m,1.123,1.553),lemon,-.766);
   b.tri(point(0,0,2.247),point(t,i%2?3.613:2.577,1.544),point(m,1.123,1.553),brass,.417);
 }
 b.block(v(.065,6.697,1.256),.104,13.548,.224,shine,-.668);
 for(let i=0;i<43;i++)b.block(v(.254+i*.348,13.901,1.023),.208,.512,.448,gold,.427);
 return b;
}
function screenWall(){
 const b=new Shape();
 for(let k of [-1,1]){
   b.block(v(37.354*k,6.527,0),44.482,15.436,1.638,brick);
   for(let j=0;j<8;j++){
     let x=k*(17.511+j*5.39);
     b.block(v(x,7.387,.841),4.155,10.346,.172,rust);
     b.block(v(x,7.671,1.006),3.416,8.136,.216,deep);
     b.block(v(x,7.691,1.141),2.956,7.821,.123,light,-.513);
     for(let i=0;i<5;i++)b.block(v(x,4.152+i*1.675,1.294),3.071,.178,.179,iron,.434);
     b.block(v(x,7.641,1.224),.162,8.12,.221,green,.451);
     b.block(v(x,3.539,1.423),4.268,.434,.882,sand);
     wheelArch(b,x,11.327,-1.351,1.842,.594,sand,12,1.759,.493);
     b.block(v(x,13.125,1.496),.593,.775,.432,honey,.278);
     b.block(v(x+k*2.636,6.399,1.38),1.269,14.546,2.11,clay);
     for(let y of [1.18,3.83,10.812,11.691,13.551])b.block(v(x+k*2.636,y,1.512),1.623,.439,2.311,sand,.27);
   }
   b.block(v(45*k,14.382,.113),27.176,1.97,1.812,terra);
   for(let j=0;j<=7;j++){
     let x=(33.388+3.242*j)*k;
     const h=9.633*sin((j+.5)*PI/8);
     b.block(v(x,13.794+h*.5,.022),3.38,h,.81,brick);
     b.block(v(x,13.89+h*.393,1.104),2.289,h*.74,.27,sky,-.537);
     b.block(v(x,14.026+h*.364,1.282),.163,h*.793,.196,green,.413);
   }
   for(let y of [13.587,14.157]){
     b.block(v(37.117*k,y,1.71),44.33,.47,1.84,green,.426);
     b.block(v(37.117*k,y+.183,2.626),44.33,.173,.237,gold,.476);
   }
   b.block(v(15.747*k,6.73,1.69),1.683,15.933,2.73,deep,.413);
   b.block(v(15.747*k,6.73,3.123),.845,15.933,.174,leaf,.472);
   for(let x of [15.11,16.391])b.cyl(v(x*k,6.998,3.327),.213,14.852,brass,10,.474);
   for(let y of [.711,1.279,4.317,9.067,12.781,13.416])b.block(v(15.747*k,y,2.72),2.106,.282,1.938,gold,.49);
 }
 // Let the glass be seen between the diagonal tie bars.
 endTruss(b,-31.456,15.464,-1.169,62.912,2.67,16,true);
 b.block(v(0,13.728,1.407),31.118,.518,2.832,green,.442);
 b.block(v(0,13.501,2.84),31.418,.142,.245,gold,.533);
 for(let i=0;i<35;i++)b.block(v(-14.644+.864*i,13.731,2.855),.18,.198,.197,shine,-.94);
 b.block(v(0,15.147,2.523),18.079,2.829,.674,iron,.423);
 b.block(v(0,15.136,2.943),17.918,2.705,.373,gold,.531);
 return b;
}


function signal(){
 const b=new Shape();
 b.block(v(0,8.112),2.536,5.749,1.16,bronze,.447);
 b.block(v(0,8.112,.616),2.386,5.546,.921,black,.311);
 for(let j of [-1,1]){
   const h=8.112+1.251*j;
   b.rod(v(0,h,1.117),v(0,h,1.259),1.049,brass,14,.581);
   b.rod(v(0,h,1.24),v(0,h,1.418),.859,deep,14,.514);
   b.hoop(v(0,h,1.526),axisZ,.811,.079,gold,18,5,.492);
   b.hoop(v(0,h,1.869),axisZ,.933,.129,deep,12,5,.322,0,PI);
 }
 return b;
}
function lens(c){
 const b=new Shape();
 b.orb(v(),.765,.768,.384,c,14,7,-1);
 return b;
}
function semaphore(){
 const b=new Shape();
 b.block(v(2.736,0),5.496,.989,.286,wine,.325);
 b.block(v(2.729,0,.17),5.158,.817,.144,red,.262);
 b.block(v(4.338,0,.257),.759,.832,.119,cream,.285);
 b.block(v(5.214,0,.229),.134,.834,.162,gold,.472);
 b.rod(v(0,0,-.191),v(0,0,.383),.796,bronze,12,.442);
 b.rod(v(0,0,.361),v(0,0,.497),.627,green,12,.373);
 b.rod(v(0,0,.479),v(0,0,.657),.309,gilt,8,.614);
 return b;
}


// Tall panels of sunrise glass stand behind the working door and its
// smaller fan. All the new masonry clears the moving ironwork below.
function lancet(){
 const b=new Shape();
 const w=17.85,h=rise-13.933,X=w*.5;
 b.block(v(0,h/2,-.157),w+.021,h+.621,.466,green);
 b.block(v(0,h*.499,.239),w-.923,h-1.12,.46,0x7fc5cf,-.714);
 for(let k=-2;k<=2;k++){
   const x=k*3.162;
   const pt=(i,y,z=.514)=>v(x+i*1.586,y,z);
   for(let j=0;j<4;j++){
     const a=1.1+j*9.181;
     b.quad(pt(-1,a),pt(1,a),pt(1,a+9.195),pt(-1,a+9.195),j===0?0xef9142:0xffd796,-.648,axisZ,j===0?0xffd583:0xffefd0);
     const d=(r,x,y)=>pt(r*x,a+4.576+r*y,.743-.18*r);
     for(let s of [-1,1]){
       b.tri(d(1,-1,0),d(1,1,0),d(1,0,s*4.58),s===1?0x61c8c9:0x4fa6ba,-.796);
       b.tri(d(.78,-1,0),d(.78,1,0),d(.78,0,s*4.58),s===1?0xb4e0da:0x8acece,-.85);
       b.bar(pt(-1,a+4.58,.68),pt(0,a+4.58+s*4.58,.68),.126,.136,iron,.321,axisZ);
       b.bar(pt(1,a+4.58,.68),pt(0,a+4.58+s*4.58,.68),.126,.136,iron,.321,axisZ);
     }
   }
   b.block(pt(-1,19.8,.817),.278,39.116,.49,deep,.339);
   b.block(pt(-1,19.8,1.112),.078,38.829,.18,bronze,.385);
   b.block(pt(0,4.68,1.025),2.937,6.276,.341,green,.49);
   b.block(pt(0,4.739,1.286),2.339,5.626,.253,k%2?0x45939b:0xf2b255,-.58);
   b.block(pt(0,4.86,1.499),.211,5.975,.292,gold,.551);
 }
 for(const y of [1.071,8.263,19.431,28.62,37.76])b.block(v(0,y,1.038),w,.419,.436,green,.4);
 for(let i=0;i<=8;i++){
   const a=PI*i/8;
   b.bar(v(0,37.763,.718),v(8.11*cos(a),37.763+8.19*sin(a),.718),.272,.244,green,.4,axisZ);
 }
 wheelArch(b,0,37.763,-.891,4.488,.392,gold,14,4.481,.388);
 wheelArch(b,0,37.763,-.873,8.14,1.36,iron,14,8.309,.966);
 wheelArch(b,0,37.763,-1.391,8.169,.311,brass,14,8.316,.376);
 for(let s of [-1,1]){
   b.block(v(X*s,h*.5,.74),1.297,h,1.93,iron,.42);
   b.block(v((X-.662)*s,h*.5,1.733),.198,h,.249,brass,.454);
   for(let y of [2.431,7.973,37.635,41.08,48.541])b.block(v(X*s,y,1.187),2.229,.879,2.164,gold,.446);
 }
 b.block(v(0,46.129,1.123),1.781,2.638,1.713,bronze,.417);
 b.block(v(0,46.137,2.012),.883,1.654,.287,lemon,-.79);
 return b;
}
// The upper fan carries an astronomical sun wheel, read through three
// hundred metres of haze. The smaller stars below still mark the way out.
function astrolabe(){
 const b=new Shape();
 const p=(a,r,z=0)=>v(sin(a)*r,cos(a)*r,z);
 b.rod(v(0,0,-1.858),v(),22.216,deep,48,.43);
 b.rod(v(),v(0,0,.24),20.897,0x203f57,48,-.284);
 for(const [r,w,c] of [[22.253,.672,green],[21.33,.276,gold],[19.116,.537,brass],[9.678,.686,gold],[8.237,.216,bronze],[6.172,.49,lemon]]){
   b.hoop(v(0,0,.781),axisZ,r,w,c,56,6,.519);
 }
 for(let i=0;i<32;i++){
   const a=TAU*i/32,z=i%2;
   const u=p(a,z?14.97:18.4,.61),c=p(a,8.52,1.964);
   b.tri(p(a-.127,9.347,.45),u,c,0xff9635,-.533);
   b.tri(c,u,p(a+.127,9.347,.45),gilt,-.844);
   b.bar(p(a,19.346,1.203),p(a,20.743,1.203),z?.309:.777,.331,lemon,-.87,axisZ);
   if(z)continue;
   const d=p(a,i%4?26.63:29.63,.344);
   b.tri(p(a-.062,22.121,.44),p(a+.062,22.121,.44),d,gold,.59);
   b.orb(d,.697,.697,.633,shine,6,4,-.94);
 }
 b.orb(v(0,0,1.115),6.132,6.132,2.479,lemon,20,8,-.825);
 return b;
}
function cornerWindow(){
 const b=new Shape(),x=45*order,r=13.788*order;
 for(let j=0;j<24;j++){
   let a=j*PI/24,c=(j+1)*PI/24;
   const pt=(a,s,z=.132)=>v(x+s*r*cos(a),rise+s*34.492*sin(a),z);
   b.tri(pt(a,0),pt(a,1),pt(c,1),j%2?0x5dacb4:0x94cbc9,-.723);
   b.tri(pt(a,0,.254),pt(a,.656,.254),pt(c,.656,.254),j%2?0xffd596:0xe5ab67,-.764);
   b.bar(pt(a,.04,.713),pt(a,1,.713),.679,.866,green,.425,axisZ);
   for(let s of [.511,.677,.935])b.bar(pt(a,s,.812),pt(c,s,.812),.651,.777,s===.677?brass:iron,.45,axisZ);
 }
 return b;
}
function* upperFront(land,d){
 const k=v(order,order,2.012);
 land.put('fanlight',windowFan,world(0,rise,d),k);
 yield;
 land.put('sun wheel',astrolabe,world(0,rise+31.126,d-2.883));
 yield;
 land.sconces(world(0,rise+31.126,d-6.77),lemon,33.1,.589,.141);
 for(let s of [-1,1]){
   land.put('outer fan',cornerWindow,world(0,0,d),1,s<0?PI:0);
   for(let i=0;i<11;i++){
     const pitch=i<6?pier/6:(outer-pier)/5;
     const x=s*(i<6?(i+.5)*pitch:pier+(i-5.5)*pitch);
     land.put('lancet',lancet,world(x,13.937,d+2.711),v(pitch/17.85,1,1));
   }
 }
 const b=new Shape();
 for(let s of [-1,1]){
   const start=58.573;
   b.block(v((start+outer)*.5*s,6.1,-1.661),outer-start,16.5,2.664,brick);
   for(let j=0;j<22;j++){
     const x=s*(start+(j+.5)*(outer-start)/22);
     b.block(v(x,7.116,-.128),4.613,10.426,.613,terra);
     b.block(v(x,7.314,.325),3.67,9.091,.411,j%3===0?sky:light,-.631);
     b.block(v(x,7.586,.638),.363,9.126,.315,green,.413);
     b.block(v(x,9.22,.681),4.211,.338,.343,iron,.417);
     b.block(v(x,2.632,.535),4.826,.622,.659,sand,.28);
   }
   b.block(v((start+outer)*.5*s,13.46,.447),outer-start,1.295,1.332,honey);
 }
 b.block(v(0,rise-.239,.933),2*outer,1.896,4.837,iron,.427);
 for(let m of [-1,1])b.block(v(0,rise-.239+m*.763,3.443),2*outer,.351,.455,brass,.474);
 b.mesh(land.view.surface,land.ground).position.z=-d;
}

export function* fanlights(land){
 for(const d of [edge,end]){
   yield* upperFront(land,d);yield;
   land.put('fanlight',windowFan,world(0,baseY,d));
   land.put('rose',northStar,world(0,roseY,d-1.082));
   land.put('screen wall',screenWall,world(0,0,d));
   land.painter.type('great',world(0,15.142,d-3.166),17.561,2.571);
   land.sconces(world(0,roseY,d-4.01),lemon,14.62,.537,.197);
   yield;
   for(const s of [-1,1]){
     land.put('starter',signal,world(15.778*s,0,d-3.499));
     const go=world(15.778*s,9.363,d-5.185),stop=world(15.778*s,6.861,d-5.185);
     if(d===edge){
       land.put('green signal',()=>lens(0x54f5bf),go);
       land.sconces(place(go,0,0,.344),0x49ffc3,8.43,.981,.227);
       continue;
     }
     const green=land.actor('green signal',()=>lens(0x54f5bf),go);
     const red=land.actor('red signal',()=>lens(0xff3326),stop);
     const arm=land.actor('starter arm',semaphore,world(15.788*s,11.954,d-5.336));
     arm.scale.x=-s;
     const gate=land.actor('traverse',sideDoor,world(0,0,d+1.567));
     gate.scale.x=s;
     const small=land.actor('signal pinion',()=>gear(1.377,16,brass,bronze,5,.312),world(12.579*s,15.389,d-2.652));
     const large=land.actor('door wheel',()=>gear(2.926,34,gold,bronze,8,.489),world(16.881*s,15.389,d-2.652));
     const secondary=land.actor('lower pinion',()=>gear(1.721,20,copper,bronze,6,.297),world(21.528*s,15.389,d-2.652));
     land.updaters.push(({age})=>{
       const f=land.view.u.meridian.value.w;
       const done=age>19.523;
       green.visible=done;red.visible=!done;
       arm.rotation.z=-s*1.074*smooth(18.968,19.682,age);
       gate.position.x=s*15.984*f;
       gate.visible=f<.9995;
       small.rotation.z=s*11.608*f;
       large.rotation.z=-s*5.4635*f+PI/34;
       secondary.rotation.z=s*9.288*f;
     });
     land.ornaments.push(({age},lights,steam)=>{
       if(age<14.121||age>23.48)return;
       const done=age>19.523;
       const p=place(done?go:stop,0,0,.685);
       lights.add(p,8.08,8.08,done?0x48ffd6:0xff3326,.933,.154);
       const open=land.view.u.meridian.value.w;
       for(let i=0;i<9;i++){
         const t=mod(age*1.07+i/9,1);
         const power=windowed(17.05,17.377,19.96,20.542,age)*(.747-.112*t);
         const q=world(s*(.434+15.53*open+2.355*t),.632+5.75*t*t,d-4.804*t+1.522);
         steam.add(q,1.541+4.688*t,1.438+4.607*t,chalk,power*(1.-t),i*.198,t*1.516);
       }
     });
   }
   yield;
 }
}

