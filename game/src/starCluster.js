import { SeededRandom } from './seededRandom.js';
import { zoneDefinition } from './planetTypes.js';

const BODY_LAYOUT = [
  { id: 'haven-spur', name: 'Haven Spur', type: 'station', zone: 'inner', angle: 150, orbit: 1050, radius: 58, scanCap: 1, station: true, fuelPrice: 1.6 },
  { id: 'cairnrock', name: 'Cairnrock', type: 'cratered', zone: 'inner', angle: 15, orbit: 850, radius: 44, scanCap: 2 },
  { id: 'brinehome', name: 'Brinehome', type: 'ocean', zone: 'inner', angle: 70, orbit: 1180, radius: 55, scanCap: 2 },
  { id: 'verdant-mote', name: 'Verdant Mote', type: 'forest', zone: 'inner', angle: 205, orbit: 1250, radius: 48, scanCap: 2 },
  { id: 'emberline', name: 'Emberline', type: 'lava', zone: 'inner', angle: 315, orbit: 1350, radius: 46, scanCap: 2 },
  { id: 'threnody', name: 'Threnody', type: 'desert', zone: 'mid', angle: 35, orbit: 1850, radius: 57, scanCap: 3 },
  { id: 'icebound-vel', name: 'Icebound Vel', type: 'ice', zone: 'mid', angle: 115, orbit: 2000, radius: 53, scanCap: 3 },
  { id: 'ringed-cress', name: 'Ringed Cress', type: 'gas', zone: 'mid', angle: 250, orbit: 2100, radius: 86, scanCap: 3, skimFuel: true },
  { id: 'morrow-anchor', name: 'Morrow Anchor', type: 'station', zone: 'mid', angle: 175, orbit: 2300, radius: 62, scanCap: 1, station: true, fuelPrice: 2.1 },
  { id: 'shattered-lume', name: 'Shattered Lume', type: 'shattered', zone: 'mid', angle: 300, orbit: 2500, radius: 52, scanCap: 3 },
  { id: 'auric-maw', name: 'Auric Maw', type: 'lava', zone: 'rim', angle: 10, orbit: 3150, radius: 62, scanCap: 3 },
  { id: 'night-bloom', name: 'Night Bloom', type: 'forest', zone: 'rim', angle: 85, orbit: 3300, radius: 58, scanCap: 3 },
  { id: 'cindersleeve', name: 'Cindersleeve Hulk', type: 'derelict', zone: 'rim', angle: 160, orbit: 3400, radius: 66, scanCap: 3, rare: true },
  { id: 'glasswake', name: 'Glasswake Comet', type: 'comet', zone: 'rim', angle: 220, orbit: 3350, radius: 49, scanCap: 3, rare: true },
  { id: 'stormcrown', name: 'Stormcrown', type: 'gas', zone: 'rim', angle: 140, orbit: 3750, radius: 96, scanCap: 3, skimFuel: true },
  { id: 'outer-pale', name: 'The Outer Pale', type: 'cratered', zone: 'deep', angle: 280, orbit: 3650, radius: 54, scanCap: 3, rare: true },
  { id: 'radiant-spire', name: 'Radiant Spire', type: 'anomaly', zone: 'deep', angle: 335, orbit: 3850, radius: 70, scanCap: 3, rare: true },
];

function degreesToRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

export function generateStarCluster(seedText = 'farlight-main') {
  const rng = new SeededRandom(`cluster:${seedText}`);
  const bodies = BODY_LAYOUT.map((layout, index) => {
    const angle = degreesToRadians(layout.angle + rng.range(-4, 4));
    const orbit = layout.orbit + rng.range(-55, 55);
    const zone = zoneDefinition(layout.zone);
    return {
      ...layout,
      x: Math.cos(angle) * orbit,
      y: Math.sin(angle) * orbit,
      orbit,
      angle,
      scanRadius: layout.radius * (layout.station ? 3.2 : 3.8) + 55,
      baseScanValue: Math.round((34 + index * 3 + rng.range(0, 18)) * zone.scanValue),
      hueShift: rng.range(-8, 8),
      mapSeed: rng.integer(1000, 999999),
      scannedCount: 0,
      fullyScanned: false,
      revealed: layout.zone !== 'deep' || index % 2 === 0,
    };
  });

  const hazards = [
    {
      id: 'maw-flare',
      kind: 'flare',
      label: 'Auric flare wash',
      x: 2520,
      y: 320,
      radius: 520,
      color: '#ff7048',
      period: 8,
      phase: rng.range(0, 8),
    },
    {
      id: 'pale-belt',
      kind: 'belt',
      label: 'Pale shard belt',
      x: 620,
      y: -3180,
      radius: 610,
      color: '#d8c8ff',
      period: 11,
      phase: rng.range(0, 11),
    },
    {
      id: 'cinder-static',
      kind: 'flare',
      label: 'Cinder static veil',
      x: -2870,
      y: 940,
      radius: 470,
      color: '#ff4e9a',
      period: 9,
      phase: rng.range(0, 9),
    },
  ];

  return {
    seedText,
    centerStar: { x: 0, y: 0, radius: 145, name: 'Farlight' },
    bodies,
    hazards,
    outerRadius: 4200,
    startBodyId: 'haven-spur',
  };
}

export function findBodyById(cluster, id) {
  return cluster.bodies.find((body) => body.id === id);
}

export function nearestBody(cluster, point, maximumDistance = Infinity) {
  let best = null;
  let bestDistance = maximumDistance;
  for (const body of cluster.bodies) {
    const d = Math.hypot(body.x - point.x, body.y - point.y);
    if (d < bestDistance) {
      best = body;
      bestDistance = d;
    }
  }
  return best ? { body: best, distance: bestDistance } : null;
}

export function bodiesInZone(cluster, zone) {
  return cluster.bodies.filter((body) => body.zone === zone && !body.station);
}

export function rareBodies(cluster) {
  return cluster.bodies.filter((body) => body.rare);
}

export function stationBodies(cluster) {
  return cluster.bodies.filter((body) => body.station);
}
