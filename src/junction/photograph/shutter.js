import {v} from '../../math.js';

// The passenger sits 2.313 m behind the centre of coach one. The
// platform photographer and the returning flash use the same clock.
export const shutter=15.673,reply=shutter+.27;
export const studio=v(7.356,3.432,-269.75);
export const passenger=(route,s)=>route.frame(s+2.817).xyz(.951,2.863);
