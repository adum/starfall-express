import {v,TAU,sin,cos,abs,mod,clamp,mix,max,min,smooth,hash} from './math.js';
import {tide} from './headlands.js';

// Deep swells travel east into the headland. Vary the arrival time down
// the coast, so each crest runs along a reef instead of breaking at once.
export const period=4.438,wavelength=56.4;
export function rollTime(s){
 return 1.64241-.0141*s+.255*sin(s*.0623-.8)+.167*sin(s*.134+.74);
}
export const impact=(s,d)=>rollTime(s)-(d-13)*period/wavelength;
export const waveAge=(s,d,t)=>mod(t-impact(s,d),period);
export function shoal(land,s,d,y=0){
 const p=land.route.at(s);p.y=tide+y;p.x-=d;return p;
}
// Local outcrops take most of the force. The smaller, staggered fissures
// between them stay active while the leading plumes fall back to the water.
export const reefs=[[-22,11,8,.72],[7,12,9,.99],[26,23,8,1.084],[57,18,7,.85],
   [79,11,7,.722],[98,12,10,.75],[119,13,11,1.169],[136,17,7,.776],[156,25,9,1.246],
   [187,20,13,.844],[207,12,8,.687],[219,12,8,.737],[234,16.3,7.41,1.018],
   [263,11.8,6.1,.641],[278,14,8,.958],[310,9.1,5.47,.712],[322,19,7,.867],
   [347,18,11,1.244],[370,25,8,.852],[392,11,9,.895],[414,14,9,1.173],[433,18,12,.844]];
export function breakerSites(land){
 let sites=[];
 const site=(s,d,width,power,type=0)=>sites.push({s,d,width,power,type,p:shoal(land,s,d),when:impact(s,d)});
 for(let [s,d,w,h] of reefs){
    site(s,d,w,h);
 }
 for(let j=0;j<32;j++)site(-29+15.63*j,9.62+2.064*sin(j*9.91),6.291,.408+.147*sin(6.1*j),1);
 // A ring of breakers at the foot of the light.
 for(let [s,d,w,h] of [[302,57,9,.67],[312,69,10,.918],[326,68,9,.627],[329,44,9,.547]])site(s,d,w,h,2);
 // Skerries flanking the natural arch and the needles beyond the gallery.
 for(let [s,d,w,h] of [[91,42,6.2,.397],[101,46,7.4,.647],[137,115,13,.648],
     [154,108,8,.43],[174,94,9,.693],[183,83,11,.467],[211,94,7,.564],
     [485,44,8,.628],[494,72,10,.487],[507,52,12,.793]])site(s,d,w,h,3);
 return sites;
}
export const seaPhase=`
 const float swellCycle=${period}, spacing=${wavelength};
 const float curlSpeed=6.28318531/spacing;
 float arrive(float s){
   return 1.64241-.0141*s+.255*sin(s*.0623-.8)+.167*sin(s*.134+.74);
 }
 float crestPhase(float s,float d,float t){
   return 6.28318531*((t-arrive(s))/swellCycle+(d-13.)/spacing);
 }
`;
