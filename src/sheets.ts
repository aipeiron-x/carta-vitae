// The experiment's questions for a human reader. The key stays on the server.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { GAMES } from "./game.ts";
import type { Lang } from "./reading.ts";

type Question = "question1" | "question3";
export interface SheetInfo { id: string; question: Question; answered: number; total: number }
export interface Score { run?: string; from?: number; to?: number; right: number; total: number }
export interface Sheet {
  lang: Lang;
  question: Question;
  items: { text: string; options: string[] }[];
  answers: (string | null)[];
  scores?: Score[]; // only once the reader has finished
}

const LETTERS = ["a", "b", "c", "d"];
const file = (id: string, ending: string) => readFileSync(join(GAMES, id + ending), "utf8");

export function sheets(): SheetInfo[] {
  if (!existsSync(GAMES)) return [];
  return readdirSync(GAMES).filter((f) => f.startsWith("experiment-")).flatMap((folder) =>
    (["question3", "question1"] as Question[]).filter((q) => existsSync(join(GAMES, folder, `${q}.txt`))).map((question) => {
      const id = `${folder}/${question}`;
      const { items, answers } = openSheet(id);
      return { id, question, answered: answers.filter(Boolean).length, total: items.length };
    }));
}

export function openSheet(id: string): Sheet {
  const items = file(id, ".txt").trim().split("\n\n").map((block) => {
    const [text, ...options] = block.split("\n");
    return { text: text.replace(/^\d+\. "(.*)"$/, "$1"), options: options.map((o) => o.replace(/^ *[a-d]\) /, "")) };
  });
  const saved = existsSync(join(GAMES, `${id}-answers.json`)) ? JSON.parse(file(id, "-answers.json")) : {};
  const answers: Sheet["answers"] = items.map((_, i) => saved.answers?.[i] ?? null);
  return {
    lang: id.split("-")[1] as Lang, question: id.split("/")[1] as Question, items, answers,
    scores: saved.finished ? score(id, answers) : undefined,
  };
}

/** Saves the answers. A finished sheet does not change any more. */
export function answerSheet(id: string, answers: unknown, finished: boolean): Sheet {
  const sheet = openSheet(id);
  if (sheet.scores || !Array.isArray(answers)) return sheet;
  const clean = sheet.items.map((_, i) => (LETTERS.includes(answers[i]) ? answers[i] : null));
  writeFileSync(join(GAMES, `${id}-answers.json`), JSON.stringify({ answers: clean, finished: finished && clean.every(Boolean) }));
  return openSheet(id);
}

/** Question 1 compares the runs, question 3 how deep in the tree the reading is. */
function score(id: string, answers: Sheet["answers"]): Score[] {
  const key = file(id, "-key.csv").trim().split("\n").slice(1).map((line) => line.split(","));
  const rows = key.map(([, run, depth, letter], i) => ({ run, depth: Number(depth), isRight: answers[i] === letter }));
  const count = (group: typeof rows) => ({ right: group.filter((r) => r.isRight).length, total: group.length });
  if (id.endsWith("question1")) return ["A", "B"].map((run) => ({ run, ...count(rows.filter((r) => r.run === run)) }));
  return [[1, 2], [3, 4], [5]].map(([from, to]) => ({ from, to, ...count(rows.filter((r) => r.depth >= from && r.depth <= (to ?? Infinity))) }));
}
