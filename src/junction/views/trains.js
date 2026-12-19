import {carriage} from '../trips.js';
import {freight,shipment} from '../basalt/freight.js';
import {shot,platform,local,level} from './marks.js';

export function trains(station){
 const trip=id=>station.services.find(train=>train.id===id);
 const car=(id,i=0)=>{
   const run=trip(id);
   return state=>carriage(run,state.age,i).xyz;
 };
 const loop=trip('halo'),beetle=trip('march');
 const orbit=i=>state=>level(carriage(loop,state.age,i).p);
 const post=state=>carriage(station.mailRuns[1],state.age,0).xyz;
 function luggage({age:t}){
   const wagon=carriage(beetle,t,5);
   return local(shipment(t,freight(t,false),false,wagon.m).m);
 }
 return [
   // Orbit, first alongside the engine, then by an upright glass bowl.
   shot(-3.6,'orbit',orbit(0),
     [47,-22,-31,-7.164,-5.711,0,38,0.091],
     [11,-6.551,-26.487,2.187,-5.293,0,38,-0.113],
     {bend:[1.7,8.758,-4],width:1.36}),
   shot(-1.2,'orbit',orbit(4),
     [-14.171,-6.282,-20.176,-0.379,-4.754,-0.82,39,0.031],
     [-15.941,0.694,-21.961,-0.454,-4.582,-0.46,31,0.057],
     {bend:[-0.157,-1.38,0.42],width:1.083}),
   // Pelago and Vespa arrive on different levels.
   shot(0,'pelago',car('tide'),
     [4,9.6,39,-1.05,7.481,1,38,-0.018],
     [17.15,8.618,19.187,0.3,6.986,2.262,40,0.044],
     {bend:[1.114,2.046,2.6],width:1.126}),
   shot(2.1,'vespa',car('hive'),
     [-10,-3,24,-1.281,-3.825,-0.513,44,0.02],
     [-24,-6.965,9.316,-0.612,-3.411,-2.439,37,0.017],
     {width:1.15}),
   shot(3.6,'post',post,
     [-7.1,4.1,12,-0.1,2.3,-0.5,37,-0.027],
     [-5.7,4.124,4.586,-0.5,2.86,0.435,46,0.041],
     {width:1.062}),
   // Floris opens for boarding.
   shot(5.4,'floris',car('bloom'),
     [-6.7,8.43,25,0,6.884,0,43,-0.04],
     [-16.982,5.964,16.37,0,7.51,1,44,0.043],
     {width:1.08}),
   shot(7.2,'seed',platform,
     [9.531,3.586,169.977,15.012,3.061,173.22,53,0.013],
     [11.761,3.198,171.586,18.02,3.116,173.22,45,0],
     {width:1.26}),
   // Basalt and the rising crystal regent.
   shot(8.7,'scarab',car('march'),
     [-11.318,6.961,30.642,-1.122,6.482,1.246,38,-0.016],
     [3.6,12.29,24.258,0.017,8.085,1.084,47,0.036],
     {width:1.153}),
   shot(10.5,'regent',car('march'),
     [13.616,15.208,8.973,1.128,14.487,-1.8,34,-0.033],
     [11.627,14.978,7.417,1.159,15.513,-2.5,34,0.013],
     {width:1.04}),
   shot(12.3,'fish',car('tide',2),
     [14.674,5.868,3.437,0,6.841,-0.54,39,0.022],
     [13.472,6.341,-3.967,0,6.528,0.461,36,-0.02],
     {width:1.138}),
   // Follow the luggage from the freight crane to the island.
   shot(14.4,'chest',luggage,
     [-5.173,7.04,279.698,0.323,2.921,-0.1,37,0.031],
     [-7.391,4.18,281.093,-0.443,2.851,0.142,47,-0.047],
     {bend:[0.47,4.646,-1.021,-1.653,-0.205,-0.308,2.419,0],ease:0.143,width:1.094,track:true}),
   shot(18.14,'chest',luggage,
     [-3.831,2.716,280.36,0.145,3.31,0,46,0.003],
     [-4.359,3.692,281.545,-0.254,2.692,0,43,0.029],
     {bend:[0,0.241,-0.147,0,-0.036],width:1.13,track:true}),
   // Ride with KITE until the far portal takes the tail.
   shot(19.8,'kite',car('kite'),
     [12.37,4.481,42,0,6.9,7.12,51,0.09],
     [-10.38,8.391,35.673,0.31,7.241,8.119,44,-0.089],
     {bend:[-0.7,-2,1],width:1.28}),
   shot(21.6,'kite',car('kite',3),
     [-15.97,5.94,5.03,-1.136,6.1,0.328,41,-0.052],
     [-11.7,6.714,-4.17,-2,6.37,0,38,0.063],
     {width:1.17}),
   shot(23.7,'portal',platform,
     [6.389,12.89,436.928,42.216,17.714,477.371,49,0.039],
     [21.841,24.874,479.254,61.163,49.173,564.72,38,0],
     {width:1.263})
 ];
}
