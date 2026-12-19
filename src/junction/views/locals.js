import {place} from '../../math.js';
import {point,pose} from '../form.js';
import {boards} from '../terminal/announcements.js';
import {location} from '../passengers/passages.js';
import {taxi} from '../taxi/cabs.js';
import {reception} from '../post/embrace.js';
import {conduct} from '../sol/cues.js';
import {angle} from '../photograph/photographer.js';
import {greet,stable} from '../vela/vela.js';
import {dream} from '../vela/dream.js';
import {shot,platform,local,level} from './marks.js';

export function locals(station){
 const {seed,route}=station.land;
 const visitor=role=>{
   const actor=station.company.people.find(q=>q.portrait===role);
   return state=>{
     state.stationPortrait=actor.ticket;
     const {p,yaw}=location(actor,state.age);
     return local(pose(p,yaw));
   };
 };
 const cab=({age,wave})=>local(taxi(age,1,wave,seed).m);
 const board=boards[0];
 const perch=()=>local(pose(point(...board.at),board.yaw));
 const letter=()=>local(reception);
 const sol=({age,wave})=>local(conduct(age,wave).m);
 const photographer=state=>local(angle(route,state).body);
 const nursery=({age,wave})=>local(greet(age,wave).body);
 const vela=({age,wave})=>local(greet(age,wave).head);
 const bubbles=({age,wave})=>{
   const {at}=dream(age,0,wave);
   return (x,y,z)=>place(at,x,y,z);
 };
 const express=state=>route.frame(state.s).xyz;
 const engine=state=>route.frame(state.s+31).xyz;
 return [
   // From the orrery to the taxi rank and baggage claim.
   shot(-3.6,'atlas',platform,
     [26.231,46.946,115.217,1.483,38.155,153.913,43,0.136],
     [4.762,18.119,102.522,0,22.683,154.733,44,0],
     {bend:[-1.738,-1.671,-5.677],width:1.57}),
   shot(-1.5,'cab',cab,
     [-11.621,4.162,24.986,-1.213,0.719,1.391,39,-0.093],
     [-1.821,1.966,19.97,-0.263,-0.052,0.239,45,0.003],
     {width:1.119}),
   shot(0.3,'bags',platform,
     [25.316,6.952,96.11,38.327,2.546,103.814,34,-0.043],
     [33.818,3.176,94.437,38.451,2.329,103.518,37,0.017],
     {width:1.348}),
   // Follow the travelers, including the moving queue.
   shot(1.8,'village',visitor('village'),
     [-1.417,3.734,6.914,0.219,2.107,0.311,43,0.009],
     [2.429,2.416,6.784,-0.14,1.968,0.037,44,-0.017],
     {width:0.936}),
   shot(3.6,'horn',visitor('horn'),
     [1.376,1.559,6.638,0.088,1.973,0.241,43,0.023],
     [0.436,1.617,6.619,-0.162,2.221,0.416,44,-0.027],
     {width:0.915}),
   shot(5.4,'bell',visitor('bell'),
     [-3.019,2.51,8.473,-0.062,1.933,0.081,39,0.046],
     [0.77,2.223,5.639,0.212,1.889,0.101,41,-0.027],
     {width:0.919}),
   // The announcer, the reunion and Sol's ticket inspection.
   shot(6.9,'speaker',perch,
     [-5.313,4.973,12.691,-0.62,2.086,0.054,41,0.023],
     [-3.089,4.23,8.231,-1.813,4.372,0,39,-0.028],
     {width:1.269}),
   shot(8.7,'letter',letter,
     [7.514,2.951,3.427,0,1.818,1.876,38,0.041],
     [3.871,2.412,5.987,0.06,2.213,0.213,38,-0.016],
     {bend:[-0.467,0.092,0.374],width:1.246}),
   shot(10.86,'sol',sol,
     [1.041,1.381,13.579,0.372,1.031,0.291,44,-0.023],
     [-2.613,1.192,18.384,0.472,1.346,0.134,43,0.017],
     {ease:0.516,width:1.406}),
   // The crab photographs the Express. The flash wakes the twins.
   shot(12.9,'vela',()=>level(stable),
     [-18.588,2.597,-35.967,1.225,6.219,-4.082,51,-0.023],
     [-16.258,6.804,-20.486,-3.615,5.422,-6.962,48,0.059],
     {width:0.926}),
   shot(14.7,'crab',photographer,
     [-0.678,0.903,4.787,0,0.031,0.317,56,0.014],
     [0.316,0.239,4.093,0,0.462,0.393,59,-0.029],
     {width:0.994}),
   shot(15.701,'stars',nursery,
     [-6.145,6.617,6.623,-0.176,5.519,-2.871,37,-0.021],
     [-6.122,6.263,5.721,-0.817,5.728,-2.41,40,0.027],
     {width:1.218}),
   shot(16.247,'vela',vela,
     [-3.987,3.114,15.229,-3.327,-0.523,1.89,47,-0.037],
     [-6.471,0.831,15.114,-2.059,-0.722,1.847,45,0.019],
     {width:1.262}),
   shot(17.32,'stars',bubbles,
     [-5.791,1.811,-4.289,1.086,0.237,-0.379,49,0.013],
     [-8.914,1.546,0.607,0.173,0.192,-2.597,46,-0.018],
     {width:1.011}),
   // Follow the island choir into the flyover.
   shot(18.667,'chorus',visitor('chorus'),
     [0.987,1.563,7.755,-0.411,1.492,0,42,0.021],
     [1.716,1.387,6.261,-0.285,1.697,0,42,-0.012],
     {width:0.913}),
   shot(20.4,'express',express,
     [-19.431,5.384,21.768,-5.72,4.887,6.312,38,-0.046],
     [-27.58,7.891,1.381,-4.78,5.427,3.996,44,0.042],
     {bend:[-0.67,-1.3,-1.398,-1.422,0.313],width:1.268}),
   shot(22.2,'kite',express,
     [-15.21,4.221,-33.592,-1.424,8.911,4.9,50,-0.091],
     [-13.7,6.418,-25.14,2.331,5.947,8.134,53,0.07],
     {width:1.33}),
   shot(24.3,'express',engine,
     [13.029,11.791,482.728,3.637,3.741,2.113,36,0.031],
     [31.617,44.373,556.173,2.312,4.773,-9.711,46,-0.06],
     {bend:[-0.143,-13.411,1.736],width:1.309,track:true})
 ];
}
