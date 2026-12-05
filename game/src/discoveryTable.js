import { SeededRandom } from './seededRandom.js';
import { typeDefinition, zoneDefinition } from './planetTypes.js';

export const DISCOVERY_TABLE = [
  { id: 'cairn-song', tags: ['ruin'], title: 'Singing cairn field', text: 'Stone markers hum in ordered intervals, a survey cipher older than the Guild.', rarity: 'uncommon', weight: 3, credits: 42 },
  { id: 'copper-veins', tags: ['mineral'], title: 'Copperlight veins', text: 'Exposed metallic seams glitter like a map of rivers frozen in stone.', rarity: 'common', weight: 6, credits: 28 },
  { id: 'glass-craters', tags: ['geology'], title: 'Glassed crater chain', text: 'A line of impact bowls has fused into green glass beads facing the outer dark.', rarity: 'common', weight: 6, credits: 25 },
  { id: 'buried-orrery', tags: ['ruin'], title: 'Buried brass orrery', text: 'Half a mechanical sky-model turns under the dust, still tracking vanished planets.', rarity: 'rare', weight: 1, credits: 95, hint: 'Its outermost pointer leans toward the Radiant Spire.' },
  { id: 'fossil-shadows', tags: ['life'], title: 'Fossil shadows', text: 'Flat silhouettes of many-legged swimmers are preserved beneath a mineral crust.', rarity: 'uncommon', weight: 3, credits: 48 },
  { id: 'cryo-mats', tags: ['life'], title: 'Cryovolcanic microbial mats', text: 'Warm vents under the ice carry living mats that fluoresce in slow blue waves.', rarity: 'rare', weight: 2, credits: 110, hint: 'The vent plume carries spores rimward, toward Night Bloom.' },
  { id: 'pressure-cathedral', tags: ['geology'], title: 'Pressure cathedral', text: 'The ice sheet has folded into hollow vaults tall enough to hold a station.', rarity: 'uncommon', weight: 3, credits: 46 },
  { id: 'black-ice-choir', tags: ['phenomenon'], title: 'Black ice choir', text: 'Wind through frozen crevasses makes a chord that answers the ship scanner.', rarity: 'common', weight: 5, credits: 31 },
  { id: 'ancient-floe-script', tags: ['ruin'], title: 'Floe-cut script', text: 'Parallel grooves in the ice repeat a warning symbol carved around a missing moon.', rarity: 'rare', weight: 1, credits: 92 },
  { id: 'brine-geysers', tags: ['geology'], title: 'Brine geyser lattice', text: 'Salty plumes erupt in a hexagonal lattice, feeding a hidden warm ocean.', rarity: 'common', weight: 6, credits: 34 },
  { id: 'banded-leviathan', tags: ['life'], title: 'Banded storm leviathan', text: 'A kilometers-long drifting organism rides the cloud bands, trailing silver spores.', rarity: 'rare', weight: 2, credits: 118, hint: 'Its spores drift in the same direction as the Glasswake comet stream.' },
  { id: 'lightning-harvest', tags: ['phenomenon'], title: 'Lightning harvest', text: 'Ball lightning gathers in repeating rows, as if herded by an invisible intelligence.', rarity: 'uncommon', weight: 3, credits: 55 },
  { id: 'ring-shepherds', tags: ['geology'], title: 'Shepherd moonlets', text: 'Three unlisted moonlets braid the ring into bright ropes and dark gaps.', rarity: 'common', weight: 6, credits: 36 },
  { id: 'aerostat-wreck', tags: ['ruin'], title: 'Aerostat wreck garden', text: 'Deflated survey balloons hang in the upper atmosphere like seed pods.', rarity: 'uncommon', weight: 3, credits: 58 },
  { id: 'metallic-rain', tags: ['mineral'], title: 'Metallic rain band', text: 'A narrow band of clouds rains reflective droplets that never reach the depths.', rarity: 'rare', weight: 1, credits: 105 },
  { id: 'magma-lily', tags: ['life'], title: 'Magma lily blooms', text: 'Silicate flowers open near lava tubes, feeding on heat rather than sunlight.', rarity: 'rare', weight: 2, credits: 112 },
  { id: 'obsidian-causeway', tags: ['ruin'], title: 'Obsidian causeway', text: 'A black glass road crosses the caldera and stops at a door-shaped shadow.', rarity: 'rare', weight: 1, credits: 98, hint: 'Scorched star-chart fragments point beyond the inner belt.' },
  { id: 'crystal-fumaroles', tags: ['mineral'], title: 'Crystal fumaroles', text: 'Vent chimneys grow luminous crystals that chime when the ship passes overhead.', rarity: 'common', weight: 6, credits: 30 },
  { id: 'firefall-basin', tags: ['geology'], title: 'Firefall basin', text: 'A molten waterfall loops through natural channels in defiance of gravity models.', rarity: 'uncommon', weight: 3, credits: 51 },
  { id: 'cooled-titan', tags: ['hazard'], title: 'Cooled titan shell', text: 'The crust is the hardened skin of a colossal lava bubble that could burst again.', rarity: 'uncommon', weight: 2, credits: 44 },
  { id: 'reef-cities', tags: ['life'], title: 'Bioluminescent reef cities', text: 'Living reefs arrange themselves into streets, plazas and signal towers under the waves.', rarity: 'rare', weight: 2, credits: 120, hint: 'Their brightest towers answer light patterns from the Radiant Spire.' },
  { id: 'tidal-archive', tags: ['ruin'], title: 'Tidal archive', text: 'Stone tablets rise only at low tide, each etched with depth measurements of a vanished sea.', rarity: 'uncommon', weight: 3, credits: 57 },
  { id: 'pearl-current', tags: ['mineral'], title: 'Pearl current', text: 'A warm current carries millions of tiny pearls around the equator in a bright ribbon.', rarity: 'common', weight: 6, credits: 37 },
  { id: 'whalefall-orchard', tags: ['life'], title: 'Whalefall orchard', text: 'Abyssal trees grow from the bones of leviathans, fruit glowing like lanterns.', rarity: 'uncommon', weight: 3, credits: 62 },
  { id: 'green-flash', tags: ['phenomenon'], title: 'Triple green flash', text: 'At sunset the atmosphere flashes three times, each flash sharper than the last.', rarity: 'common', weight: 5, credits: 27 },
  { id: 'spore-lanterns', tags: ['life'], title: 'Spore lantern migration', text: 'Floating spores rise in columns at dusk and steer around the ship as if curious.', rarity: 'uncommon', weight: 3, credits: 56 },
  { id: 'root-covered-vault', tags: ['ruin'], title: 'Root-covered vault', text: 'A stone vault is wrapped in giant roots; its door bears a broken surveyor seal.', rarity: 'rare', weight: 1, credits: 94, hint: 'A rubbing inside matches the derelict Cindersleeve registry marks.' },
  { id: 'amber-fungus', tags: ['mineral'], title: 'Amber fungus veins', text: 'Transparent fungal veins preserve ancient pollen and tiny perfectly whole insects.', rarity: 'common', weight: 6, credits: 33 },
  { id: 'canopy-eyes', tags: ['life'], title: 'Canopy of watching eyes', text: 'Reflective leaves turn together, following the skiff like a thousand patient eyes.', rarity: 'common', weight: 5, credits: 32 },
  { id: 'night-chorus', tags: ['phenomenon'], title: 'Infrasonic night chorus', text: 'The forest sings below hearing, synchronizing with pulses from deep space.', rarity: 'rare', weight: 1, credits: 89 },
  { id: 'sail-oracle', tags: ['ruin'], title: 'Sand-sailed oracle', text: 'A wind-driven machine crosses the dunes, repeating a route no living pilot remembers.', rarity: 'rare', weight: 1, credits: 90 },
  { id: 'glass-oasis', tags: ['geology'], title: 'Glass oasis', text: 'A circular patch of fused sand holds a pool of water clear enough to read through.', rarity: 'common', weight: 6, credits: 29 },
  { id: 'blue-scarab-swarms', tags: ['life'], title: 'Blue scarab swarms', text: 'Iridescent insects gather into temporary letters when the scanner sweeps overhead.', rarity: 'uncommon', weight: 3, credits: 54 },
  { id: 'sun-metal-cache', tags: ['mineral'], title: 'Sun-metal cache', text: 'Natural metallic nodules lie arranged in spiral rows around a magnetic anomaly.', rarity: 'common', weight: 6, credits: 38 },
  { id: 'dune-tide-locked', tags: ['phenomenon'], title: 'Dune tide', text: 'Whole dunes move in a daily wave, leaving behind polished stones in repeating patterns.', rarity: 'uncommon', weight: 3, credits: 47 },
  { id: 'moon-shard-core', tags: ['mineral'], title: 'Exposed moon core', text: 'The broken interior glitters with dense violet metal unavailable in the inner belt.', rarity: 'rare', weight: 2, credits: 116 },
  { id: 'frozen-collision', tags: ['phenomenon'], title: 'Frozen collision', text: 'Two fragments hang locked mid-impact, suspended by a persistent gravitational eddy.', rarity: 'rare', weight: 1, credits: 101 },
  { id: 'memorial-plates', tags: ['ruin'], title: 'Memorial plate field', text: 'Thousands of engraved plates orbit the largest shard, each naming a lost cartographer.', rarity: 'uncommon', weight: 3, credits: 60 },
  { id: 'shear-crystals', tags: ['geology'], title: 'Shear crystal forest', text: 'Crystal splinters grow along fracture lines and sing when the solar wind rises.', rarity: 'common', weight: 6, credits: 35 },
  { id: 'hulk-warm-heart', tags: ['ruin'], title: 'Warm reactor heart', text: 'The derelict still holds a living reactor rhythm, pulsing once every thirteen seconds.', rarity: 'rare', weight: 2, credits: 125, hint: 'Its final course tape names the Outer Pale as a refuge.' },
  { id: 'choir-of-suits', tags: ['hazard'], title: 'Choir of empty suits', text: 'Rows of pressure suits turn toward the scanner, visors reflecting a star that is not there.', rarity: 'rare', weight: 1, credits: 132 },
  { id: 'mapped-missile', tags: ['phenomenon'], title: 'Cartographic torpedo', text: 'An ancient probe torpedo carries a star chart etched in acid-proof ceramic.', rarity: 'uncommon', weight: 3, credits: 76, hint: 'The chart marks a priceless anomaly rimward of Auric Maw.' },
  { id: 'comet-nursery', tags: ['life'], title: 'Comet nursery', text: 'Ice grains shelter colonies of translucent plankton feeding on the coma glow.', rarity: 'rare', weight: 2, credits: 108 },
  { id: 'prism-tail', tags: ['phenomenon'], title: 'Prismatic tail braid', text: 'The comet tail braids into seven colors whenever Farlight flare activity peaks.', rarity: 'common', weight: 6, credits: 42 },
  { id: 'xenon-snow', tags: ['mineral'], title: 'Xenon snowdrifts', text: 'Heavy-gas snow collects in blue drifts that can be skimmed for premium fuel catalyst.', rarity: 'uncommon', weight: 3, credits: 70 },
  { id: 'anomaly-clock', tags: ['phenomenon'], title: 'Impossible clockwork halo', text: 'A halo of light ticks backward, then forward, then pauses when observed directly.', rarity: 'rare', weight: 2, credits: 145 },
  { id: 'spire-garden', tags: ['life'], title: 'Light-eating spire garden', text: 'Crystalline growths drink photons and cast shadows brighter than the surrounding space.', rarity: 'rare', weight: 1, credits: 150 },
  { id: 'archive-beacon', tags: ['ruin'], title: 'First Guild archive beacon', text: 'The original Guild beacon still transmits a welcome in a language no living pilot speaks.', rarity: 'rare', weight: 1, credits: 140, hint: 'Its last verse is a route home through the Pale shard belt.' },
  { id: 'guild-harbor-log', tags: ['guild'], title: 'Harbor traffic cipher', text: 'Dock manifests reveal which captains vanished chasing rim rumors and which returned rich.', rarity: 'common', weight: 6, credits: 24 },
  { id: 'station-rumor-rim', tags: ['rumor'], title: 'Rimward rumor', text: 'A retiring navigator swears the deep rim pays triple for anyone brave enough to scan it.', rarity: 'common', weight: 6, credits: 22, hint: 'Rare sites cluster beyond the outer hazard belts.' },
  { id: 'station-rumor-storm', tags: ['rumor'], title: 'Storm-skimmer rumor', text: 'Station engineers say gas giants can refill a patient tank, but never for free.', rarity: 'common', weight: 6, credits: 21 },
];

export function discoveryCandidatesForBody(body) {
  const type = typeDefinition(body.type);
  return DISCOVERY_TABLE.filter((entry) => entry.tags.some((tag) => type.tags.includes(tag)));
}

export function chooseDiscoveryForBody(body, scanIndex, clusterSeed) {
  const candidates = discoveryCandidatesForBody(body);
  const rng = new SeededRandom(`discovery:${clusterSeed}:${body.id}:${scanIndex}`);
  const rarityBoosted = candidates.map((entry) => ({
    ...entry,
    weight: entry.weight + (scanIndex > 0 && entry.rarity !== 'common' ? 1.5 : 0) + (body.rare && entry.rarity === 'rare' ? 1.2 : 0),
  }));
  return rng.weighted(rarityBoosted);
}

export function rewardForDiscovery(body, discovery) {
  const rarityMultiplier = discovery.rarity === 'rare' ? 1.65 : discovery.rarity === 'uncommon' ? 1.25 : 1;
  const zoneMultiplier = zoneDefinition(body.zone).scanValue;
  return Math.round((discovery.credits + body.baseScanValue * 0.45) * rarityMultiplier * zoneMultiplier);
}

export function discoveryRarityLabel(discovery) {
  if (discovery.rarity === 'rare') return 'RARE FIND';
  if (discovery.rarity === 'uncommon') return 'NOTABLE FIND';
  return 'SURVEY FIND';
}
