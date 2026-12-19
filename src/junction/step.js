import {PI,TAU,sin,cos,smooth,clamp,fract,step} from '../math.js';

// The distance travelled is the gait clock. A planted sole stays on its
// mark through an acceleration or stop. During the short swing interval
// it eases through to the next mark, half a stride after the other foot.
export const planted=.256;
export function footfall(phase,side){
 const u=fract(phase+(side>0?.5:0)),swing=clamp((u-planted)/(1-2*planted));
 const lift=sin(PI*swing);
 return {along:step(swing)-u,lift,tilt:.22*lift*cos(PI*swing)};
}

export function walk(distance,stride,speed){
 const phase=distance/stride,moving=smooth(.016,.573,speed/stride);
 const swing=moving*sin(phase*TAU),weight=moving*cos(phase*TAU);
 return {phase,moving,swing,weight,up:swing*swing};
}
