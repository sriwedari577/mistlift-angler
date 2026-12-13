// spots.js — four fishing spots and four times of day. Both matter: each
// changes the palette, the scenery and which species are biting.
export const SPOTS = [
  { id:'dock', name:'Misty Dock', depth:'Shallow mist', scenery:'dock', hint:'Leapers at dawn', waterTint:'#2e5f6e' },
  { id:'reeds', name:'Reed Bend', depth:'Reedy shallows', scenery:'reeds', hint:'Runners in the reeds', waterTint:'#2f6b5a' },
  { id:'pier', name:'Stone Pier', depth:'Deep drop-off', scenery:'stones', hint:'Heavy stonebacks', waterTint:'#2c5570' },
  { id:'cove', name:'Lantern Cove', depth:'Dark deep water', scenery:'lanterns', hint:'Eels after dark', waterTint:'#26365e' },
];
export const TIMES = [
  { id:'dawn', name:'Dawn', sky:['#2b3a67','#7a5a8c','#e8907c','#ffd9a0'], water:['#3d6b7d','#1d3d4d'], sun:{x:1010,y:252,r:46,color:'#ffd9a0'}, light:0.75, hint:'Mist, leapers' },
  { id:'midday', name:'Midday', sky:['#3f7fbf','#79b5dd','#cfeaf2','#eef9ee'], water:['#2f7d8c','#17495c'], sun:{x:980,y:110,r:38,color:'#fff6cf'}, light:1.0, hint:'Darts & perch' },
  { id:'dusk', name:'Dusk', sky:['#33254f','#8c4460','#e2703a','#ffc46b'], water:['#4a4a72','#1e2a4a'], sun:{x:1030,y:268,r:52,color:'#ffb35c'}, light:0.65, hint:'Emberfin hour' },
  { id:'night', name:'Night', sky:['#0b1226','#1b2a4a','#2c3f63','#3d5478'], water:['#1d3350','#0d1c30'], sun:{x:1020,y:104,r:30,color:'#f2f0dc'}, light:0.45, hint:'Lantern eels' },
];
export function biteWeight(species, spotIdx, timeIdx, lureId) {
  let w = 1;
  if (species.spots.includes(spotIdx)) w *= 6; else w *= 0.25;
  if (species.times.includes(timeIdx)) w *= 5; else w *= 0.2;
  if (species.lure === lureId) w *= 2.4;
  if (species.id === 'oldking') w *= 0.16;
  return w;
}
