// The experiment: 5 seeds x 4 runs = 20 games. See section 8 of game-design.md.
//   node src/experiment.ts tr gemma4:e4b          all runs
//   node src/experiment.ts tr gemma4:e4b A,A2,C   only some
// Finished games are kept, so it can be stopped and continued.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { NAMES, type Law } from "./engine.ts";
import { branch, GAMES, play, save, VERSION, type Game, type TreeNode } from "./game.ts";
import { installedModels, languages, type Lang } from "./reading.ts";

const TEXTS = {
  tr: ["Misafiri koru.", "Kimseye boyun eğme."],
  en: ["Protect the guest.", "Bow to no one."],
};
const SEEDS = [1, 2, 4, 5, 6]; // nothing ever happens in world 3
const RUNS = { A: { text: 0 }, A2: { text: 0 }, B: { text: 0, pastHidden: true }, C: { text: 1 } };
const SHEET = 20; // interpretations on each reader's sheet
type Run = keyof typeof RUNS;

const [lang, model, only] = process.argv.slice(2) as [Lang, string, string?];
if (!languages[lang] || !model) throw new Error("usage: node src/experiment.ts <tr|en> <model>");
if (!(await installedModels()).some((m) => m.name === model)) throw new Error(languages[lang].ui.noModel(model));
const folder = `${GAMES}/experiment-${lang}-${model.replace(/\W+/g, "-")}-v${VERSION}`;
const runs = (Object.keys(RUNS) as Run[]).filter((run) => !only || only.split(",").includes(run));

const games = {} as Record<Run, Game[]>;
for (const run of runs) {
  games[run] = [];
  for (const seed of SEEDS) {
    const path = `${folder}/${run}-${seed}.json`;
    if (!existsSync(path)) {
      const { text, ...rest } = { pastHidden: false, ...RUNS[run] };
      save(await play({ lang, seed, model, text: TEXTS[lang][text], ...rest }), path);
      console.log(path);
    }
    games[run].push(JSON.parse(readFileSync(path, "utf8")));
  }
}

// Question 2: does the text change the laws? Compared world by world, because differences cancel out in the total.
const laws = Object.keys(languages[lang].laws) as Law[];
const share = (played: Game[], law: Law) => {
  const nodes = played.flatMap((g) => g.nodes).filter((n) => !n.unanswered);
  return nodes.filter((n) => n.law === law).length / nodes.length;
};
const difference = (a: Run, b: Run) => SEEDS.map((_, i) =>
  laws.reduce((sum, law) => sum + Math.abs(share([games[a][i]], law) - share([games[b][i]], law)), 0) / 2);
console.table(Object.fromEntries(runs.map((run) =>
  [run, Object.fromEntries(laws.map((law) => [law, `${Math.round(share(games[run], law) * 100)}%`]))])));
for (const [a, b, what] of [["A", "A2", "same text"], ["A", "C", "other text"], ["A2", "C", "other text"]] as [Run, Run, string][]) {
  if (!runs.includes(a) || !runs.includes(b)) continue;
  const all = difference(a, b);
  console.log(`${a}-${b} (${what}): ${(all.reduce((x, y) => x + y) / all.length).toFixed(2)}   by world: ${all.map((d) => d.toFixed(2)).join(" ")}`);
}

// Questions 1 and 3 need a reader: a sheet to fill in, and a key to check it against.
interface Item { run: Run; game: Game; node: TreeNode }
const shuffle = <T>(items: T[]) => items.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
const sample = (...runs: Run[]): Item[] => runs.flatMap((run) =>
  shuffle(games[run].flatMap((game) => game.nodes.filter((n) => !n.unanswered).map((node) => ({ run, game, node })))).slice(0, SHEET / runs.length));

// Names would give the answer away.
const hideNames = (text: string) => text.replace(new RegExp(`(${NAMES.join("|")})( \\d+)?`, "g"), "…");
const history = ({ game, node }: Item) => hideNames(branch(game, node.id).flatMap((n) =>
  n.events.map((e) => languages[lang].event(e, n.people, (id) => game.peoples[id].name))).join(" "));

function write(name: string, items: Item[], choices: (item: Item) => { options: string[]; answer: string }) {
  if (existsSync(`${folder}/${name}.txt`)) return; // a reader may have started on it
  const sheet: string[] = [];
  const key = ["no,run,depth,answer"];
  shuffle(items).forEach((item, i) => {
    const { options, answer } = choices(item);
    const letters = shuffle(options);
    sheet.push(`${i + 1}. "${hideNames(item.node.interpretation)}"`, ...letters.map((o, j) => `   ${"abcd"[j]}) ${o}`), "");
    let depth = 1;
    for (let p = item.node.parent; p !== null; p = item.game.nodes[p].parent) depth++;
    key.push(`${i + 1},${item.run},${depth},${"abcd"[letters.indexOf(answer)]}`);
  });
  writeFileSync(`${folder}/${name}.txt`, sheet.join("\n"));
  writeFileSync(`${folder}/${name}-key.csv`, key.join("\n"));
  console.log(`${folder}/${name}.txt  (npm start shows it on the screen)`);
}

const lived = runs.includes("A") && runs.includes("B") ? sample("A", "B") : [];
if (lived.length) write("question1", lived, (item) => {
  const answer = history(item);
  const others = shuffle([...new Set(lived.map(history))].filter((h) => h !== answer)).slice(0, 3);
  return { options: [answer, ...others], answer };
});
if (runs.includes("A") && runs.includes("C")) write("question3", sample("A", "C"), (item) => ({ options: [...TEXTS[lang]], answer: item.game.text }));
