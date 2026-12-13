// species.js — everything that swims in Emberfin Cove, plus the spots,
// baits and gear that change your odds. Pure data + the catch roller.

// rarity: common | uncommon | rare | legendary
// shape: body proportions for the painter (long = length/height, snout, tail)
// pattern: stripes | spots | scales | plain | glow
export const SPECIES = [
  { id: 'perch',   name: 'Pebble Perch',    rarity: 'common',    weight: 30, kg: [0.2, 0.9],  coins: 6,   fight: 0.35,
    body: '#7fae56', belly: '#e8efc8', fin: '#4c7a34', pattern: 'stripes', long: 2.1, snout: 0.4, tail: 0.8 },
  { id: 'roach',   name: 'Reed Roach',      rarity: 'common',    weight: 26, kg: [0.15, 0.7], coins: 5,   fight: 0.3,
    body: '#a8b8a4', belly: '#f2f2e2', fin: '#c46a4a', pattern: 'plain',   long: 2.3, snout: 0.35, tail: 0.85 },
  { id: 'carp',    name: 'Copper Carp',     rarity: 'common',    weight: 20, kg: [0.8, 3.2],  coins: 11,  fight: 0.55,
    body: '#c98a3e', belly: '#f6ddae', fin: '#9c6418', pattern: 'scales',  long: 2.2, snout: 0.45, tail: 0.9 },
  { id: 'dace',    name: 'Silver Dace',     rarity: 'common',    weight: 18, kg: [0.1, 0.5],  coins: 7,   fight: 0.4,
    body: '#c9d6dd', belly: '#ffffff', fin: '#7d99a8', pattern: 'plain',   long: 2.7, snout: 0.3, tail: 0.95 },
  { id: 'trout',   name: 'Ember Trout',     rarity: 'uncommon',  weight: 13, kg: [0.6, 2.4],  coins: 22,  fight: 0.7,
    body: '#5d7f6e', belly: '#f3d9b8', fin: '#d96f3c', pattern: 'spots',   long: 2.6, snout: 0.5, tail: 0.9 },
  { id: 'pike',    name: 'Glass Pike',      rarity: 'uncommon',  weight: 10, kg: [1.2, 4.5],  coins: 30,  fight: 0.85,
    body: '#6e9a8a', belly: '#e6f0d8', fin: '#476f60', pattern: 'spots',   long: 3.4, snout: 0.95, tail: 0.8 },
  { id: 'eel',     name: 'Velvet Eel',      rarity: 'uncommon',  weight: 9,  kg: [0.5, 1.8],  coins: 26,  fight: 0.75,
    body: '#4a4460', belly: '#9a92b8', fin: '#332e48', pattern: 'plain',   long: 4.4, snout: 0.55, tail: 0.45 },
  { id: 'catfish', name: 'Lantern Catfish', rarity: 'rare',      weight: 6,  kg: [2.0, 7.5],  coins: 55,  fight: 1.0,
    body: '#5a6e8c', belly: '#cfd8e6', fin: '#3c4e68', pattern: 'plain',   long: 2.5, snout: 0.7, tail: 0.85, whiskers: true },
  { id: 'koi',     name: 'Ember Koi',       rarity: 'rare',      weight: 5,  kg: [1.0, 3.6],  coins: 70,  fight: 0.8,
    body: '#f2e6d4', belly: '#ffffff', fin: '#e2603c', pattern: 'spots',   long: 2.3, snout: 0.45, tail: 1.15 },
  { id: 'salmon',  name: 'Aurora Salmon',   rarity: 'rare',      weight: 4,  kg: [2.5, 6.5],  coins: 85,  fight: 1.1,
    body: '#7d8fb8', belly: '#f6cfd8', fin: '#54688f', pattern: 'scales',  long: 2.8, snout: 0.6, tail: 0.95 },
  { id: 'sturgeon',name: 'Crown Sturgeon',  rarity: 'rare',      weight: 3,  kg: [4.0, 11.0], coins: 120, fight: 1.25,
    body: '#6b6257', belly: '#d8cfba', fin: '#4a4238', pattern: 'scales',  long: 3.6, snout: 1.0, tail: 1.0 },
  { id: 'kingkoi', name: 'Sunken King Koi', rarity: 'legendary', weight: 1.2, kg: [5.0, 9.0], coins: 300, fight: 1.45,
    body: '#e8b93c', belly: '#fff3c4', fin: '#c97e1e', pattern: 'glow',    long: 2.4, snout: 0.5, tail: 1.3 },
];

export const SPOTS = [
  { id: 'reeds', name: 'Reed Shallows', depth: 0.25, rareBoost: 0.55, wait: [1.6, 3.6], tint: '#2e7d6b',
    blurb: 'Warm shallows. Quick bites, modest fish, almost never a snag.' },
  { id: 'pier',  name: 'Sunken Pier',   depth: 0.55, rareBoost: 1.0,  wait: [2.2, 4.6], tint: '#256b7d',
    blurb: 'Old pilings hide everything from roach to pike.' },
  { id: 'deep',  name: 'Lantern Deep',  depth: 0.9,  rareBoost: 1.9,  wait: [3.0, 6.0], tint: '#1d4e6e',
    blurb: 'Cold and dark under the lanterns. Slow bites, heavy fighters.' },
];

export const BAITS = [
  { id: 'worm',   name: 'Garden Worm',  icon: '🪱', key: 'Q', rareBoost: 1.0, biteSpeed: 1.0, price: 0,
    blurb: 'Free from the dock bucket. Honest bait.' },
  { id: 'grub',   name: 'Glow Grub',    icon: '✨', key: 'W', rareBoost: 1.7, biteSpeed: 1.15, price: 4,
    blurb: 'Shines in deep water. Rare fish notice.' },
  { id: 'minnow', name: 'Silver Minnow', icon: '🐟', key: 'E', rareBoost: 2.6, biteSpeed: 0.9, price: 9,
    blurb: 'Predators cannot resist. Pike and salmon country.' },
];

// Gear tiers bought in the shop. Index = level owned (0 = starter gear).
export const GEAR = [
  { id: 'rod', name: 'Rod', icon: '🎣', tiers: [
    { label: 'Bamboo Cane', price: 0,   reel: 1.0,  cast: 1.0 },
    { label: 'Willow Rod',  price: 60,  reel: 1.3,  cast: 1.12 },
    { label: 'Emberglass Rod', price: 150, reel: 1.65, cast: 1.25 },
  ], blurb: 'Reels faster and casts farther into deep water.' },
  { id: 'line', name: 'Line', icon: '🧵', tiers: [
    { label: 'Twine',        price: 0,   strength: 1.0 },
    { label: 'Braided Line', price: 50,  strength: 1.45 },
    { label: 'Kingsilk Line', price: 130, strength: 2.0 },
  ], blurb: 'Forgives more tension before it snaps.' },
  { id: 'charm', name: 'Luck Charm', icon: '🍀', tiers: [
    { label: 'No charm',     price: 0,   luck: 1.0 },
    { label: 'Clover Knot',  price: 45,  luck: 1.5 },
    { label: 'Lantern Pearl', price: 120, luck: 2.2 },
  ], blurb: 'Rare fish find your hook more often.' },
];

const RARITY_FACTOR = { common: 1, uncommon: 1, rare: 1, legendary: 1 };

// Roll what just bit: spot depth, bait, charm, cast distance and the
// approaching dusk all bend the table toward bigger, rarer fish.
export function rollCatch(rng, { spot, bait, charmLuck, castDepth, dusk }) {
  const rows = SPECIES.map((s) => {
    let w = s.weight;
    if (s.rarity === 'uncommon') w *= 0.7 + spot.rareBoost * 0.5;
    if (s.rarity === 'rare') w *= spot.rareBoost * bait.rareBoost * charmLuck;
    if (s.rarity === 'legendary') w *= spot.rareBoost * bait.rareBoost * charmLuck * (0.4 + dusk * 1.6);
    if (s.rarity === 'common') w *= 1.25 - castDepth * 0.55;
    w *= RARITY_FACTOR[s.rarity];
    return { species: s, weight: Math.max(0.02, w) };
  });
  const species = rng.weighted(rows).species;
  // Weight skews small; a trophy roll occasionally blows past the top end.
  const t = Math.pow(rng.next(), 1.6);
  let kg = species.kg[0] + t * (species.kg[1] - species.kg[0]);
  const trophy = rng.chance(0.06);
  if (trophy) kg *= rng.range(1.25, 1.6);
  const sizeFrac = (kg - species.kg[0]) / (species.kg[1] - species.kg[0]);
  const coins = Math.max(2, Math.round(species.coins * (0.55 + sizeFrac * 1.1) * (trophy ? 1.8 : 1)));
  const cm = Math.round(14 + Math.cbrt(kg) * 26 * (species.long / 2.4));
  return { species, kg, coins, cm, trophy };
}
