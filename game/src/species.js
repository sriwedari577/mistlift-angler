// species.js — twelve invented fish; each has its own silhouette, colours,
// pattern, weight range, coin value, favoured spots/times and fight temper.
export const SPECIES = [
  { id:'mistleaper', name:'Mistleaper', body:'#dda0b8', belly:'#fff3e2', fin:'#9e4a6e', pattern:'band', len:1.18, depth:0.3, tail:0.42, kg:[0.8,3.4], coinsPerKg:26, fight:0.75, leap:1.0, spots:[0,1], times:[0,2], lure:'fly', blurb:'Leaps at first light.' },
  { id:'emberfin', name:'Emberfin', body:'#e2703a', belly:'#ffd9a0', fin:'#9c3d1e', pattern:'stripes', len:0.98, depth:0.35, tail:0.36, kg:[0.5,2.2], coinsPerKg:30, fight:0.85, leap:0.7, spots:[1,3], times:[2,3], lure:'spoon', blurb:'Burns orange at dusk.' },
  { id:'glassbelly', name:'Glassbelly', body:'#93cbc4', belly:'#f4ffff', fin:'#4c8a83', pattern:'plain', len:0.8, depth:0.3, tail:0.3, kg:[0.2,0.9], coinsPerKg:34, fight:0.4, leap:0.3, spots:[0,2], times:[0,1], lure:'fly', blurb:'Almost see-through.' },
  { id:'reedrunner', name:'Reedrunner', body:'#7fa653', belly:'#e6efc8', fin:'#4c7038', pattern:'stripes', len:1.3, depth:0.26, tail:0.4, kg:[0.7,3.0], coinsPerKg:22, fight:0.95, leap:0.5, spots:[1], times:[0,1,2], lure:'spoon', blurb:'Long, green, impatient.' },
  { id:'stoneback', name:'Stoneback', body:'#8d8fa3', belly:'#d8d5c4', fin:'#565a73', pattern:'spots', len:1.0, depth:0.44, tail:0.32, kg:[1.2,5.2], coinsPerKg:20, fight:1.15, leap:0.15, spots:[2], times:[1,2], lure:'spoon', blurb:'Heavy as its name.' },
  { id:'lanterneel', name:'Lantern Eel', body:'#3d4a7a', belly:'#cfe0ff', fin:'#ffd76a', pattern:'glow', len:1.55, depth:0.19, tail:0.2, kg:[0.6,2.8], coinsPerKg:44, fight:1.0, leap:0.4, spots:[3], times:[3], lure:'moth', blurb:'Carries its own lamp.' },
  { id:'moonbelly', name:'Moonbelly', body:'#aebadd', belly:'#ffffff', fin:'#6474b8', pattern:'spots', len:0.92, depth:0.38, tail:0.34, kg:[0.4,1.8], coinsPerKg:36, fight:0.55, leap:0.6, spots:[0,3], times:[3,0], lure:'moth', blurb:'Round as a full moon.' },
  { id:'copperdart', name:'Copper Dart', body:'#c47b4a', belly:'#f7ddba', fin:'#7e4a26', pattern:'band', len:0.85, depth:0.28, tail:0.44, kg:[0.3,1.4], coinsPerKg:28, fight:0.9, leap:0.9, spots:[2,1], times:[1], lure:'spoon', blurb:'Darts, never drifts.' },
  { id:'velvetgloam', name:'Velvet Gloam', body:'#5b4370', belly:'#cbb8e0', fin:'#38284a', pattern:'plain', len:1.2, depth:0.4, tail:0.36, kg:[1.0,4.6], coinsPerKg:40, fight:1.25, leap:0.35, spots:[3,0], times:[2,3], lure:'moth', blurb:'A dusk heavyweight.' },
  { id:'thornfin', name:'Thornfin', body:'#4f7d6b', belly:'#d9ecd2', fin:'#274d3f', pattern:'stripes', len:0.9, depth:0.36, tail:0.3, kg:[0.5,2.0], coinsPerKg:24, fight:0.8, leap:0.45, spots:[1,2], times:[1,2], lure:'fly', blurb:'Spines up when hooked.' },
  { id:'prismperch', name:'Prism Perch', body:'#6ab7d6', belly:'#ffe9f4', fin:'#e58bb1', pattern:'band', len:0.98, depth:0.36, tail:0.38, kg:[0.6,2.6], coinsPerKg:38, fight:0.7, leap:0.8, spots:[0,2,3], times:[0,1], lure:'fly', blurb:'Every colour at once.' },
  { id:'oldking', name:'Old King of the Cove', body:'#d9a441', belly:'#fff0c0', fin:'#8a5a1d', pattern:'spots', len:1.6, depth:0.46, tail:0.46, kg:[4.0,9.5], coinsPerKg:60, fight:1.6, leap:1.0, spots:[3], times:[0,3], lure:'moth', blurb:'The legend. Rare.' },
];
export function speciesById(id) { return SPECIES.find((s) => s.id === id) || SPECIES[0]; }
export function rollWeightKg(rng, species) {
  const t = Math.pow(rng(), 1.6); // most fish modest, a few are trophies
  return Math.round((species.kg[0] + t * (species.kg[1] - species.kg[0])) * 10) / 10;
}
export function valueCoins(species, kg) { return Math.max(2, Math.round(kg * species.coinsPerKg)); }
