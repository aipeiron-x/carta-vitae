// The game in the terminal.
//   node src/main.ts                 start a game
//   node src/main.ts games/x.json    show a recorded tree
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { newSeed, play, save, type Game } from "./game.ts";
import { installedModels, languages, type Lang } from "./reading.ts";

const COLORS = [203, 220, 75, 212, 255, 141, 79, 173, 69, 168];

function show(game: Game) {
  const language = languages[game.lang];
  const { ui } = language;
  const paint = (people: number, text: string) =>
    process.stdout.isTTY ? `\x1b[1;38;5;${COLORS[game.peoples[people].color]}m${text}\x1b[0m` : text;
  const name = (people: number) => game.peoples[people].name;

  const draw = (parent: number | null, prefix: string) => {
    const children = game.nodes.filter((n) => n.parent === parent);
    const forks = parent === null || children.length > 1;
    children.forEach((node, i) => {
      const isLast = i === children.length - 1;
      const inner = forks ? prefix + (isLast ? "   " : "│  ") : prefix;
      const events = node.events.map((e) => language.event(e, node.people, name)).join(" ");
      const same = parent !== null && game.nodes[parent].interpretation === node.interpretation;
      const words = node.unanswered ? `(${ui.unanswered})` : same ? `(${ui.same})` : `“${node.interpretation}”`;
      console.log(prefix + (forks ? (isLast ? "└─ " : "├─ ") : "") +
        `${paint(node.people, name(node.people))} · ${ui.generation(node.generation)} · ${ui.households(node.households)} · ${events}`);
      console.log(`${inner}   ${words} → ${node.law ? language.laws[node.law] : language.noLaw}`);
      draw(node.id, inner);
      const { endedAt } = game.peoples[node.people];
      if (endedAt !== undefined && game.nodes.findLast((n) => n.people === node.people) === node)
        console.log(`${inner}   † ${ui.ended(endedAt)}`);
    });
  };

  console.log(`\n“${game.text}”`);
  draw(null, "");
  const silent = game.peoples.filter((p) => !game.nodes.some((n) => n.people === p.id));
  if (silent.length) console.log(`${ui.neverRead}: ${silent.map((p) => p.name).join(", ")}`);
}

async function start() {
  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  const ask = async (question: string, isValid: (answer: string) => boolean, complaint?: string) => {
    for (;;) {
      const answer = (await terminal.question(question)).trim();
      if (isValid(answer)) return answer;
      if (complaint) console.log(complaint);
    }
  };

  console.log("Carta Vitae\n");
  for (let seed = newSeed(), next = ""; next !== "3"; ) {
    const lang = (await ask("Dil / Language (tr, en): ", (a) => a === "tr" || a === "en")) as Lang;
    const { ui } = languages[lang];
    const models = await installedModels().catch(() => null);
    if (!models?.length) { console.log(models ? ui.noModels : ui.noOllama); break; }

    models.forEach((m, i) => console.log(`${String(i + 1).padStart(3)}) ${m.name} (${(m.size / 1e9).toFixed(1)} GB)`));
    const model = models[Number(await ask(ui.askModel, (a) => models[Number(a) - 1] !== undefined)) - 1].name;
    const text = await ask(ui.askText, (a) => a.length > 0 && a.length <= 240, ui.tooLong);

    console.log(`\n${ui.building}`);
    const game = await play({ lang, seed, text, model }, {
      onReading: (generation, readers) => console.log(`${ui.generation(generation)}: ${ui.reading(readers)}`),
    });
    show(game);
    console.log(`\n${ui.saved}: ${save(game)}\n`);

    next = await ask(ui.again, (a) => ["1", "2", "3"].includes(a));
    if (next === "2") seed = newSeed();
  }
  terminal.close();
}

const record = process.argv[2];
if (record) show(JSON.parse(readFileSync(record, "utf8")));
else await start();
