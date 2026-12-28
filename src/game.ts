// The loop: run the world, let peoples read when something happens, grow the tree.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { Engine, SIZE, type GameEvent, type Law } from "./engine.ts";
import { languages, read, type Answer, type Lang, type Observation } from "./reading.ts";

export const GAMES = process.env.GAMES ?? join(import.meta.dirname, "..", "games");

// 2: old interpretations are no longer shown to the model. 3: the law "none" is described neutrally.
// 4 showed the last interpretation and was given up (experiment 4), so 5 reads like 3.
// 5: the world is larger, 96 x 96 instead of 72 x 72.
export const VERSION = "5";
const MEMORY = 6;

export interface TreeNode {
  id: number;
  people: number;
  parent: number | null; // null: straight from the founding text
  generation: number;
  events: GameEvent[];
  households: number;
  resources: number;
  interpretation: string;
  law: Law | null; // null: the first reading went unanswered
  unanswered?: boolean;
}

export interface Game {
  readonly lang: Lang;
  seed: number;
  size?: number; // missing in old records, see OLD_SIZE
  text: string;
  model: string;
  version: string;
  pastHidden?: boolean; // experiment run B
  peoples: { id: number; name: string; color: number; endedAt?: number }[];
  nodes: TreeNode[];
}

export type Settings = Pick<Game, "lang" | "seed" | "size" | "text" | "model" | "pastHidden">;
type Reader = (model: string, lang: Lang, observation: Observation) => Promise<Answer | null>;

interface Hooks {
  onReading?(generation: number, readers: number): void;
  onNode?(node: TreeNode): void;
  reader?: Reader; // stands in for the language model in tests
}

export async function play(settings: Settings, { onReading, onNode, reader = read }: Hooks = {}): Promise<Game> {
  const engine = new Engine(settings.seed, settings.size);
  const game: Game = { ...settings, size: engine.size, version: VERSION, peoples: [], nodes: [] };
  const tips: (number | null)[] = []; // people id -> its latest node

  while (!engine.done) {
    const readers = engine.advance();
    if (readers.length) onReading?.(engine.generation, readers.length);

    const nodes: TreeNode[] = [];
    for (const id of readers) {
      const people = engine.peoples[id];
      const parent = tips[id] ?? (people.origin === null ? null : tips[people.origin]) ?? null;
      const answer = await reader(game.model, game.lang, observe(engine, game, id, parent));
      const node: TreeNode = {
        id: game.nodes.length + nodes.length, people: id, parent,
        generation: engine.generation, events: people.events,
        households: people.households, resources: Math.round(people.stock),
        interpretation: answer?.interpretation ?? (parent === null ? "" : game.nodes[parent].interpretation),
        law: answer?.law ?? people.law,
        ...(answer ? {} : { unanswered: true }),
      };
      nodes.push(node);
      onNode?.(node);
    }
    engine.applyLaws(nodes);
    game.nodes.push(...nodes);
    for (const node of nodes) tips[node.people] = node.id;
  }
  game.peoples = engine.peoples.map(({ id, name, color, endedAt }) => ({ id, name, color, endedAt }));
  return game;
}

/** A random world where at least one people gets to read. The first event comes before any law, so the text plays no part. */
export function newSeed(): number {
  for (;;) {
    const seed = 1 + Math.floor(Math.random() * 99999);
    if (new Engine(seed).advance().length) return seed;
  }
}

/** The last nodes on the way from the root to this node: the collective memory. */
export function branch(game: Game, tip: number | null): TreeNode[] {
  const nodes: TreeNode[] = [];
  while (tip !== null && nodes.length < MEMORY) {
    nodes.unshift(game.nodes[tip]);
    tip = game.nodes[tip].parent;
  }
  return nodes;
}

export function save(game: Game, path = join(GAMES, `${Date.now()}-${game.lang}-${game.seed}.json`)) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(game, null, 2));
  return path;
}

function observe(engine: Engine, game: Game, id: number, tip: number | null): Observation {
  const people = engine.peoples[id];
  const language = languages[game.lang];
  const lawName = (law: Law | null) => (law ? language.laws[law] : language.noLaw);
  const describe = (events: GameEvent[], self: number) =>
    events.map((e) => language.event(e, self, (other) => engine.peoples[other].name));
  const shown = !game.pastHidden;
  return {
    text: game.text,
    memory: shown ? branch(game, tip).map(({ generation, households, resources, events, people, law }) =>
      ({ generation, households, resources, events: describe(events, people), law: lawName(law) })) : [],
    generation: engine.generation,
    events: shown ? describe(people.events, id) : [],
    now: { households: people.households, resources: Math.round(people.stock) },
    before: shown ? people.before : null,
    neighbours: engine.neighbours(id).map((n) => ({ name: n.name, households: n.households, law: lawName(n.law) })),
  };
}
