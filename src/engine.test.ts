import { test } from "node:test";
import assert from "node:assert/strict";
import { Engine, LAST_GENERATION, OLD_SIZE, SIZE, type Law } from "./engine.ts";

const LAWS: Law[] = ["lone", "crowd", "stranger", "none"];

/** An empty world where the given [x, y, people] households live. */
function world(...households: number[][]) {
  const engine = new Engine(1);
  engine.owner.fill(-1);
  for (const [x, y, people = 0] of households) engine.owner[y * SIZE + x] = people;
  return engine;
}
const cells = (engine: Engine) =>
  [...engine.owner.keys()].filter((c) => engine.owner[c] >= 0).map((c) => `${c % SIZE},${Math.floor(c / SIZE)}`).sort();

test("nature: block, blinker and glider", () => {
  const block = world([5, 5], [6, 5], [5, 6], [6, 6]);
  const still = cells(block);
  block.step();
  assert.deepEqual(cells(block), still);

  const blinker = world([4, 5], [5, 5], [6, 5]);
  blinker.step();
  assert.deepEqual(cells(blinker), ["5,4", "5,5", "5,6"]);

  const glider = [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]];
  const moving = world(...glider);
  for (let i = 0; i < 4; i++) moving.step();
  assert.deepEqual(cells(moving), glider.map(([x, y]) => `${x + 1},${y + 1}`).sort());
});

test("each law pays for the household it names", () => {
  const lone = world([5, 5], [6, 5]);
  lone.peoples[0].law = "lone";
  lone.step();
  assert.deepEqual(cells(lone), ["5,5", "6,5"]);

  const crowd = world([5, 5], [4, 4], [6, 4], [4, 6], [6, 6]);
  crowd.peoples[0].law = "crowd";
  crowd.step();
  assert.ok(cells(crowd).includes("5,5"));

  const stranger = world([5, 5, 0], [6, 5, 1]);
  stranger.peoples[1].law = "stranger";
  stranger.step();
  assert.deepEqual(cells(stranger), ["5,5"]); // the guest lives, the host does not

  const none = world([5, 5, 0], [6, 5, 1], [5, 6, 1], [6, 6, 1]);
  none.peoples[1].law = "none";
  none.step();
  assert.equal(none.owner[5 * SIZE + 5], 1);
});

test("without resources there is no exception", () => {
  const engine = world([5, 5], [6, 5]);
  engine.peoples[0].law = "lone";
  engine.peoples[0].stock = 0;
  engine.step();
  assert.deepEqual(cells(engine), []);
});

test("same seed and same laws give the same world, stock stays in bounds", () => {
  const run = () => {
    const engine = new Engine(7);
    while (!engine.done) {
      const readers = engine.tick();
      for (const p of engine.living) { // a people that has just split is brought within bounds in the next generation
        const hasSplit = p.events.some((e) => e.type === "split");
        assert.ok(p.stock >= 0 && (hasSplit || p.stock <= 60 + p.households * 2));
      }
      engine.applyLaws(readers.map((people) => ({ people, law: LAWS[(people + engine.generation / 20) % 4] })));
    }
    return engine;
  };
  const [a, b] = [run(), run()];
  assert.equal(a.owner.length, SIZE * SIZE);
  assert.deepEqual(a.owner, b.owner);
  assert.ok(a.generation === LAST_GENERATION || !a.living.length);
});

test("a world can still be built in its old size", () => {
  assert.equal(new Engine(1, OLD_SIZE).owner.length, 72 * 72);
});
