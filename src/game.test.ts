import { test } from "node:test";
import assert from "node:assert/strict";
import { replay, type Law } from "./engine.ts";
import { branch, play } from "./game.ts";
import { languages, parseAnswer, type Observation } from "./reading.ts";

const LAWS: Law[] = ["lone", "crowd", "stranger", "none"];
const settings = { seed: 1, text: "Misafiri koru.", model: "test" } as const;

/** Stands in for the language model. Every fifth reading goes unanswered. */
function fakeReader(seen: Observation[] = []) {
  return async (_model: string, _lang: string, o: Observation) => {
    const i = seen.push(o);
    return i % 5 ? { interpretation: `reading ${i}`, law: LAWS[i % 4] } : null;
  };
}

test("a record rebuilds the same world, in either language", async () => {
  const tr = await play({ ...settings, lang: "tr" }, { reader: fakeReader() });
  const en = await play({ ...settings, lang: "en" }, { reader: fakeReader() });
  assert.ok(tr.nodes.length > 0);
  assert.deepEqual(tr.nodes, en.nodes);
  const world = replay(tr.seed, JSON.parse(JSON.stringify(tr.nodes)));
  assert.deepEqual(world.peoples.map((p) => p.endedAt), tr.peoples.map((p) => p.endedAt));
  assert.deepEqual(world.owner, replay(en.seed, en.nodes).owner);
});

test("memory is the last 6 nodes of a people's own branch", async () => {
  const seen: Observation[] = [];
  const game = await play({ ...settings, lang: "tr" }, { reader: fakeReader(seen) });
  seen.forEach((o, i) => assert.deepEqual(
    o.memory.map((m) => m.generation), branch(game, game.nodes[i].parent).map((n) => n.generation)));
  assert.ok(seen.some((o) => o.memory.length === 6) && seen.every((o) => o.memory.length <= 6));
});

test("only the last interpretation is handed down, also to a people that broke away", async () => {
  const seen: Observation[] = [];
  const { nodes } = await play({ ...settings, lang: "tr" }, { reader: fakeReader(seen) });
  seen.forEach((o, i) => {
    const { parent } = nodes[i];
    const last = parent === null ? "" : nodes[parent].interpretation;
    assert.equal(o.lastReading, last);
    const prompt = languages.tr.observation(o);
    assert.deepEqual(prompt.match(/reading \d+/g) ?? [], last ? [last] : []);
  });
  assert.ok(nodes.some((n) => n.parent !== null && nodes[n.parent].people !== n.people));
});

test("a hidden past shows only the current state", async () => {
  const seen: Observation[] = [];
  await play({ ...settings, lang: "tr", pastHidden: true }, { reader: fakeReader(seen) });
  assert.ok(seen.length && seen.every((o) => !o.memory.length && !o.events.length && !o.lastReading && o.before === null));
});

test("broken answers are refused, law names map to the right code", () => {
  for (const language of Object.values(languages)) {
    for (const law of LAWS)
      assert.equal(parseAnswer(JSON.stringify({ interpretation: "x", law: language.laws[law] }), language)?.law, law);
    for (const bad of ["{", "null", "{}", '{"interpretation":"x"}', '{"interpretation":"x","law":"toString"}',
      JSON.stringify({ interpretation: "", law: language.laws.lone }),
      JSON.stringify({ interpretation: "x".repeat(161), law: language.laws.lone })])
      assert.equal(parseAnswer(bad, language), null);
  }
});
