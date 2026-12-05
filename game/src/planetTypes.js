export const PLANET_TYPES = {
  cratered: {
    label: 'Cratered rock',
    base: '#8e8174',
    dark: '#443e39',
    light: '#c7bba6',
    accent: '#f0d59a',
    tags: ['mineral', 'ruin', 'geology'],
    scanDifficulty: 1,
  },
  ice: {
    label: 'Ice world',
    base: '#9ed4e8',
    dark: '#315f78',
    light: '#e9fbff',
    accent: '#72f2ff',
    tags: ['life', 'geology', 'phenomenon'],
    scanDifficulty: 1,
  },
  gas: {
    label: 'Ringed gas giant',
    base: '#c88f5d',
    dark: '#5f3529',
    light: '#f2d59a',
    accent: '#ffd783',
    tags: ['phenomenon', 'mineral', 'life'],
    scanDifficulty: 1.15,
  },
  lava: {
    label: 'Lava-veined world',
    base: '#3d2731',
    dark: '#130a10',
    light: '#ff8b45',
    accent: '#ffd25f',
    tags: ['mineral', 'geology', 'hazard'],
    scanDifficulty: 1.2,
  },
  ocean: {
    label: 'Ocean world',
    base: '#2278b7',
    dark: '#082c55',
    light: '#7ee5ff',
    accent: '#44ffa8',
    tags: ['life', 'geology', 'phenomenon'],
    scanDifficulty: 1,
  },
  forest: {
    label: 'Forested moon',
    base: '#3f9f62',
    dark: '#103a2b',
    light: '#b5e886',
    accent: '#f4ff9d',
    tags: ['life', 'ruin', 'mineral'],
    scanDifficulty: 1,
  },
  desert: {
    label: 'Desert world',
    base: '#c79555',
    dark: '#644326',
    light: '#f4d492',
    accent: '#fff0ad',
    tags: ['ruin', 'mineral', 'geology'],
    scanDifficulty: 1,
  },
  shattered: {
    label: 'Shattered moon',
    base: '#a99aa8',
    dark: '#3a303f',
    light: '#e8d8ee',
    accent: '#ff9ad5',
    tags: ['mineral', 'phenomenon', 'ruin'],
    scanDifficulty: 1.3,
  },
  station: {
    label: 'Guild station',
    base: '#6f8da8',
    dark: '#1a2e42',
    light: '#d3e7ff',
    accent: '#71f7ff',
    tags: ['guild', 'rumor'],
    scanDifficulty: 0.8,
  },
  derelict: {
    label: 'Derelict hulk',
    base: '#766b62',
    dark: '#171319',
    light: '#d2b68a',
    accent: '#ff725e',
    tags: ['ruin', 'phenomenon', 'hazard'],
    scanDifficulty: 1.4,
  },
  comet: {
    label: 'Comet stream',
    base: '#8fd8ff',
    dark: '#1b3e5f',
    light: '#ffffff',
    accent: '#9fffe6',
    tags: ['phenomenon', 'life', 'mineral'],
    scanDifficulty: 1.1,
  },
  anomaly: {
    label: 'Farlight anomaly',
    base: '#6b4dff',
    dark: '#150d38',
    light: '#d9c9ff',
    accent: '#ffdf6e',
    tags: ['phenomenon', 'ruin', 'life'],
    scanDifficulty: 1.5,
  },
};

export const ZONE_PROFILES = {
  inner: {
    label: 'Inner Belt',
    scanValue: 1,
    color: '#79d8ff',
    danger: 0,
  },
  mid: {
    label: 'Middling Band',
    scanValue: 1.45,
    color: '#9df0c2',
    danger: 0.15,
  },
  rim: {
    label: 'Far Rim',
    scanValue: 2.25,
    color: '#ff9f6e',
    danger: 0.7,
  },
  deep: {
    label: 'Deep Rim',
    scanValue: 3.1,
    color: '#e484ff',
    danger: 1,
  },
};

export function typeDefinition(type) {
  return PLANET_TYPES[type] ?? PLANET_TYPES.cratered;
}

export function zoneDefinition(zone) {
  return ZONE_PROFILES[zone] ?? ZONE_PROFILES.inner;
}
