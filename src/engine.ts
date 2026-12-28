// The world. Knows nothing about the language model or the game's language.

export type Law = "lone" | "crowd" | "stranger" | "none";

export type GameEvent =
  | { type: "famine" }
  | { type: "encounter"; kind: "met" | "took" | "lost" | "saved" | "wasSaved"; people: number; households?: number }
  | { type: "split"; from: number; to: number };

export interface People {
  id: number;
  name: string;
  color: number;
  origin: number | null;
  law: Law | null; // null until the first reading
  stock: number;
  households: number;
  before: { households: number; resources: number }; // what the people remembers
  events: GameEvent[]; // waiting to be read
  met: Set<number>;
  lastFamine: number;
  apart: number; // checks in a row spent in separate parts
  era: EraCounts;
  endedAt?: number;
}

interface EraCounts {
  paid: number;
  unpaid: number;
  contacts: Record<number, number>;
  taken: Record<number, number>;
  saved: Record<number, number>;
}

export const SIZE = 96; // the world is SIZE x SIZE cells
export const OLD_SIZE = 72; // records without a size come from this world
export const ERA = 60;
export const LAST_GENERATION = 8 * ERA;
export const NAMES = ["Morva", "Teşin", "Ilgın", "Ozra", "Karaç", "Sumru", "Belen", "Tirse",
  "Avlak", "Mersa", "Yonca", "Köpük", "Lodra", "Senir", "Pelit", "Uzgur"];

/** What a people pays per household, every generation. */
export const PRICE: Record<Law, number> = { lone: 3, crowd: 1, stranger: 1, none: 2 };

const SPLIT_CHECK = 20;
const MAX_PEOPLES = 10;

const around = (cell: number, radius: number, size: number) => {
  const cells: number[] = [];
  const x = cell % size, y = Math.floor(cell / size);
  for (let dy = -radius; dy <= radius; dy++)
    for (let dx = -radius; dx <= radius; dx++)
      if (dx || dy) cells.push(((y + dy + size) % size) * size + ((x + dx + size) % size));
  return cells;
};
const neighbourCells: Record<number, number[][]> = {}; // by size, worked out once

const newEra = (): EraCounts => ({ paid: 0, unpaid: 0, contacts: {}, taken: {}, saved: {} });
/** Of several encounters of the same kind, only the largest is told. First meetings are all told. */
const isStrongest = (event: GameEvent, all: GameEvent[]) =>
  event.type !== "encounter" || event.kind === "met" ||
  event === all.filter((e) => e.type === "encounter" && e.kind === event.kind)
    .reduce((a, b) => ((b as typeof event).households! > (a as typeof event).households! ? b : a));
const add = (counts: Record<number, number>, key: number) => { counts[key] = (counts[key] ?? 0) + 1; };

export class Engine {
  generation = 0;
  readonly size: number;
  readonly cells: number;
  owner: Int16Array; // people id, or -1 for an empty cell
  fertility: Float64Array; // what the land can hold
  land: Float64Array; // what it holds now
  peoples: People[] = [];
  private randomState: number;
  private near: number[][]; // the 8 cells around each cell

  constructor(seed: number, size = SIZE) {
    this.size = size;
    this.cells = size * size;
    this.owner = new Int16Array(this.cells).fill(-1);
    this.fertility = new Float64Array(this.cells).fill(0.04);
    this.near = neighbourCells[size] ??= Array.from({ length: this.cells }, (_, cell) => around(cell, 1, size));
    this.randomState = Math.imul(seed, 7919);
    const patches = Math.round(this.cells / 471); // the same share of fertile land in every size
    for (let i = 0; i < patches; i++) this.addFertility(0.5 + this.random() * 0.5);
    this.land = this.fertility.slice();

    const centres: number[] = [];
    for (let tries = 0; centres.length < 5 && tries < 900; tries++) {
      const cell = this.randomCell();
      if (this.fertility[cell] > 0.15 && centres.every((c) => this.distance(c, cell) > 22 - tries / 80)) centres.push(cell);
    }
    for (const centre of centres) {
      const people = this.addPeople();
      for (let cell = 0; cell < this.cells; cell++)
        if (this.distance(cell, centre) < 7 && this.random() < 0.42) this.owner[cell] = people.id;
    }
    this.count();
    for (const p of this.peoples) this.remember(p);
  }

  get living() { return this.peoples.filter((p) => p.endedAt === undefined); }
  get done() { return this.generation >= LAST_GENERATION || !this.living.length; }

  /** Runs until some peoples have to read, or until the game ends. Returns the readers. */
  advance(): number[] {
    while (!this.done) {
      const readers = this.tick();
      if (readers.length) return readers;
    }
    return [];
  }

  /** One generation and the checks that follow it. Returns the peoples that have to read. */
  tick(): number[] {
    this.step();
    if (this.generation % ERA === 0) this.turnEra();
    if (this.generation % SPLIT_CHECK === 0) this.checkSplits();
    return this.living.filter((p) => p.events.length).map((p) => p.id);
  }

  /** All laws take effect together. */
  applyLaws(laws: { people: number; law: Law | null }[]) {
    for (const { people, law } of laws) {
      const p = this.peoples[people];
      p.law = law;
      p.events = [];
      this.remember(p);
    }
  }

  neighbours(id: number) {
    const near = new Set<number>();
    this.owner.forEach((o, cell) => {
      if (o === id) for (const n of this.near[cell]) near.add(this.owner[n]);
    });
    return this.living.filter((p) => p.id !== id && near.has(p.id));
  }

  /** One generation of nature and law. */
  step() {
    const next = new Int16Array(this.cells).fill(-1);
    const start = this.randomCell(); // so that no corner of the map is paid for first
    for (let i = 0; i < this.cells; i++) {
      const cell = (start + i) % this.cells;
      next[cell] = this.nextOwner(cell);
    }
    this.owner = next;
    this.harvest();
    this.count();
    this.generation++;
    for (const p of this.living) {
      p.stock = Math.max(0, Math.min(p.stock, 60 + p.households * 2));
      if (!p.households) p.endedAt = this.generation;
    }
  }

  private nextOwner(cell: number): number {
    const near = new Map<number, number>(); // people id -> households around this cell
    let total = 0;
    for (const n of this.near[cell]) {
      const id = this.owner[n];
      if (id >= 0) { near.set(id, (near.get(id) ?? 0) + 1); total++; }
    }
    const id = this.owner[cell];
    if (id < 0) return total === 3 ? this.most([...near]) : -1;

    const own = this.peoples[id];
    const others = [...near].filter(([other]) => other !== id);
    for (const [other] of others) add(own.era.contacts, other);

    if (total !== 2 && total !== 3 && !this.isSaved(own, total, others)) return -1;

    for (const [other, count] of others) {
      const taker = this.peoples[other];
      if (taker.law === "none" && count >= 2 && count >= (near.get(id) ?? 0) && this.pay(taker)) {
        add(taker.era.taken, id);
        return other;
      }
    }
    return id;
  }

  /** Nature would let this household die. Does anyone pay for it? */
  private isSaved(own: People, total: number, others: [number, number][]): boolean {
    if (total !== 1 && total !== 4) return false;
    if (own.law === (total === 1 ? "lone" : "crowd") && this.pay(own)) return true;
    const willing = others.filter(([other]) => this.peoples[other].law === "stranger");
    if (!willing.length) return false;
    const saver = this.peoples[this.most(willing)];
    if (!this.pay(saver)) return false;
    add(saver.era.saved, own.id);
    return true;
  }

  private pay(people: People): boolean {
    const price = PRICE[people.law!];
    if (people.stock < price) { people.era.unpaid++; return false; }
    people.stock -= price;
    people.era.paid += price;
    return true;
  }

  private harvest() {
    for (let cell = 0; cell < this.cells; cell++) {
      const id = this.owner[cell];
      if (id >= 0) {
        const gathered = this.land[cell] * 0.06;
        this.land[cell] -= gathered;
        this.peoples[id].stock += gathered * 9 - 0.045;
      }
      this.land[cell] += (this.fertility[cell] - this.land[cell]) * 0.012;
    }
  }

  private turnEra() {
    for (const p of this.living) {
      const { paid, unpaid, contacts, taken, saved } = p.era;
      if (unpaid > 40 && unpaid > paid && this.generation - p.lastFamine >= 100) {
        p.lastFamine = this.generation;
        p.events.push({ type: "famine" });
      }
      for (const other of this.living) {
        if (contacts[other.id] > 60 && !p.met.has(other.id)) {
          p.met.add(other.id);
          other.met.add(p.id);
          this.encounter(p, "met", other, "met");
        }
        if (taken[other.id] >= 8) this.encounter(p, "took", other, "lost", taken[other.id]);
        if (saved[other.id] >= 8) this.encounter(p, "saved", other, "wasSaved", saved[other.id]);
      }
    }
    for (const p of this.peoples) {
      p.events = p.events.filter((e) => isStrongest(e, p.events));
      p.era = newEra();
    }
    this.moveFertility();
  }

  private encounter(a: People, aKind: "met" | "took" | "saved", b: People, bKind: "met" | "lost" | "wasSaved", households?: number) {
    a.events.push({ type: "encounter", kind: aKind, people: b.id, households });
    b.events.push({ type: "encounter", kind: bKind, people: a.id, households });
  }

  private checkSplits() {
    for (const p of this.living) {
      const second = this.parts(p.id)[1];
      const isApart = second && second.length >= 18 && second.length >= p.households * 0.2;
      p.apart = isApart && this.living.length < MAX_PEOPLES ? p.apart + 1 : 0;
      if (p.apart < 2) continue;

      p.apart = 0;
      this.remember(p); // both sides remember the people as it was before the split
      p.stock /= 2;
      const child = this.addPeople(p);
      for (const cell of second) this.owner[cell] = child.id;
      this.count();
      const split: GameEvent = { type: "split", from: p.id, to: child.id };
      child.events = [...p.events, split];
      p.events.push(split);
    }
  }

  /** Parts of a people with gaps of more than 3 cells between them, largest first. */
  private parts(id: number): number[][] {
    const seen = new Set<number>();
    const parts: number[][] = [];
    for (let cell = 0; cell < this.cells; cell++) {
      if (this.owner[cell] !== id || seen.has(cell)) continue;
      const part = [cell];
      seen.add(cell);
      for (const c of part)
        for (const n of around(c, 3, this.size))
          if (this.owner[n] === id && !seen.has(n)) { seen.add(n); part.push(n); }
      parts.push(part);
    }
    return parts.sort((a, b) => b.length - a.length);
  }

  private addPeople(from?: People): People {
    const id = this.peoples.length;
    const used = this.living.map((p) => p.color);
    let color = 0;
    while (used.includes(color)) color++;
    const round = Math.floor(id / NAMES.length);
    const people: People = {
      id, color,
      name: NAMES[id % NAMES.length] + (round ? ` ${round + 1}` : ""),
      origin: from?.id ?? null,
      law: from?.law ?? null,
      stock: from?.stock ?? 25,
      households: 0,
      before: { ...(from?.before ?? { households: 0, resources: 0 }) },
      events: [],
      met: new Set(from ? [...from.met, from.id] : []),
      lastFamine: from?.lastFamine ?? -100,
      apart: 0,
      era: newEra(),
    };
    from?.met.add(id);
    this.peoples.push(people);
    return people;
  }

  private remember(p: People) {
    p.before = { households: p.households, resources: Math.round(p.stock) };
  }

  private count() {
    for (const p of this.peoples) p.households = 0;
    for (const id of this.owner) if (id >= 0) this.peoples[id].households++;
  }

  private moveFertility() {
    let richest = this.randomCell();
    for (let i = 0; i < 40; i++) {
      const cell = this.randomCell();
      if (this.fertility[cell] > this.fertility[richest]) richest = cell;
    }
    for (let cell = 0; cell < this.cells; cell++) {
      const d = this.distance(cell, richest) / 11;
      if (d < 1.5) this.fertility[cell] *= 1 - 0.85 * Math.exp(-d * d);
    }
    this.addFertility(0.9);
  }

  private addFertility(strength: number) {
    const centre = this.randomCell();
    const radius = 6 + this.random() * 9;
    for (let cell = 0; cell < this.cells; cell++) {
      const d = this.distance(cell, centre) / radius;
      if (d < 1.6) this.fertility[cell] = Math.min(1, this.fertility[cell] + strength * Math.exp(-d * d * 1.6));
    }
  }

  /** The people with the most households. Ties are broken at random. */
  private most(counts: [number, number][]): number {
    const top = Math.max(...counts.map(([, count]) => count));
    const best = counts.filter(([, count]) => count === top);
    return best[best.length > 1 ? Math.floor(this.random() * best.length) : 0][0];
  }

  /** The edges wrap around. */
  private distance(a: number, b: number) {
    const dx = Math.abs((a % this.size) - (b % this.size));
    const dy = Math.abs(Math.floor(a / this.size) - Math.floor(b / this.size));
    return Math.hypot(Math.min(dx, this.size - dx), Math.min(dy, this.size - dy));
  }

  private randomCell() { return Math.floor(this.random() * this.cells); }

  private random() { // mulberry32
    this.randomState = (this.randomState + 0x6d2b79f5) | 0;
    let t = Math.imul(this.randomState ^ (this.randomState >>> 15), 1 | this.randomState);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
}

/** Rebuilds the world from the laws in a record, without calling the model. */
export function replay(seed: number, laws: { generation: number; people: number; law: Law | null }[], until = LAST_GENERATION, size = SIZE): Engine {
  const engine = new Engine(seed, size);
  while (!engine.done && engine.generation < until)
    if (engine.tick().length) engine.applyLaws(laws.filter((l) => l.generation === engine.generation));
  return engine;
}
