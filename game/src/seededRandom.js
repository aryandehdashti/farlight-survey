export function hashStringToSeed(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export class SeededRandom {
  constructor(seedText) {
    this.state = typeof seedText === 'number' ? seedText >>> 0 : hashStringToSeed(String(seedText));
    if (this.state === 0) this.state = 0x9e3779b9;
  }

  next() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let value = this.state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }

  range(min, max) {
    return min + (max - min) * this.next();
  }

  integer(min, max) {
    return Math.floor(this.range(min, max + 1));
  }

  pick(items) {
    return items[Math.floor(this.next() * items.length)];
  }

  weighted(items, weightKey = 'weight') {
    const total = items.reduce((sum, item) => sum + (item[weightKey] ?? 1), 0);
    let roll = this.next() * total;
    for (const item of items) {
      roll -= item[weightKey] ?? 1;
      if (roll <= 0) return item;
    }
    return items[items.length - 1];
  }

  fork(label) {
    return new SeededRandom(`${this.state}:${label}`);
  }
}
