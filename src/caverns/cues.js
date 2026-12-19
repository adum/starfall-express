// The water and sound share each fall's distance along the line,
// lateral offset, height, width and number of separate streams.
export const waterfalls=[
 [-21,15,9.6,4.9,4],[18,-35,18,8.3,7],[52,39,21.4,11,8],
 [84,-21,14.8,6.04,5],[113,13.2,8.74,4.78,4],
 [154,-18.7,11.1,6.36,6],[191.6,25.6,18.14,6.01,6],[243,-26,14.18,8.97,8],[267,13.3,9.67,5.5,5],
 [318,-31,18.77,8.75,6],[351,42,29.25,11.67,9],
 [389,-36,25.1,10.1,8],[429,18.75,11.57,6.49,5]
];

// Seconds from the carriage entering the beds. The actors and the
// score share these cues even when the audio device is asleep.
export const convoys=[[117,10.92,4.901,1],[270,10.94,13.34,-1]];
export const hammerBeat=.6;
export const blows=[7.5,11.4].flatMap(t=>[t,t+hammerBeat,t+2*hammerBeat]);
export const lowered=10.5;
export const drums=[15.9,16.2,16.8,17.1,17.4,18,18.3,18.6,19.2,19.8,20.1,20.4,21,21.3,21.9,22.2,22.8,23.1];
export const invocation=17.4,awakening=18.594;
export const votives=[[337,-8.832,1.328],[346,8.931,1.365],[358,-9.243,1.316],[364,9.188,1.377]];
export const firstLight=(s,x)=>awakening-1.664+(s-337)*.059+(x>0?.18:0);
