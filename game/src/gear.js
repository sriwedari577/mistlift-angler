// gear.js — rods, lines and lures. Gear changes the cast, the hook window,
// how much tension the line survives, and which fish come looking.
export const RODS = [
  { id:'willow', name:'Willow Rod', price:0, castReach:0.78, hookWindow:0.85, note:'Bendy, honest' },
  { id:'ashwood', name:'Ashwood Rod', price:120, castReach:0.92, hookWindow:1.05, note:'Farther casts' },
  { id:'mistwood', name:'Mistwood Rod', price:320, castReach:1.0, hookWindow:1.3, note:'Reads the bite' },
];
export const LINES = [
  { id:'hemp', name:'Hemp Line', price:0, tensionCap:100, note:'Snaps if bullied' },
  { id:'braided', name:'Braided Line', price:90, tensionCap:125, note:'Forgives surges' },
  { id:'silksteel', name:'Silksteel Line', price:260, tensionCap:155, note:'For the Old King' },
];
export const LURES = [
  { id:'fly', name:'Dawn Fly', price:0, note:'Leapers & perch' },
  { id:'spoon', name:'Ember Spoon', price:70, note:'Darts & runners' },
  { id:'moth', name:'Glow Moth', price:160, note:'Night feeders' },
];
export const GEAR_SHELVES = [
  { key:'rod', label:'ROD', items:RODS },
  { key:'line', label:'LINE', items:LINES },
  { key:'lure', label:'LURE', items:LURES },
];
export function currentGear(state) {
  return { rod: RODS[state.gear.rod], line: LINES[state.gear.line], lure: LURES[state.gear.lure] };
}
export function gearSummary(state) {
  const g = currentGear(state);
  return `${g.rod.name} · ${g.line.name} · ${g.lure.name}`;
}
