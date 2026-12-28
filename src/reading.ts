// Asks the language model how a people reads the founding text.
import type { GameEvent, Law } from "./engine.ts";
import { en } from "./lang/en.ts";
import { tr } from "./lang/tr.ts";

export type Lang = "tr" | "en";

export interface State { households: number; resources: number }

/** What a people remembers of a reading. Its old words are left out, so that it returns to the text itself. */
export interface Memory extends State {
  generation: number;
  events: string[];
  law: string;
}

/** Everything a people sees, with names and laws already in the game's language. */
export interface Observation {
  text: string;
  memory: Memory[];
  generation: number;
  events: string[];
  now: State;
  before: State | null; // null when the past is hidden (experiment run B)
  neighbours: { name: string; households: number; law: string }[];
}

export interface Language {
  laws: Record<Law, string>;
  noLaw: string;
  rules: string;
  event(event: GameEvent, self: number, name: (people: number) => string): string;
  observation(o: Observation): string;
  ui: {
    askText: string; tooLong: string; askModel: string; building: string; reading(peoples: number): string;
    generation(n: number): string; households(n: number): string; ended(n: number): string;
    neverRead: string; unanswered: string; again: string; same: string; saved: string;
    // the screen
    // The player sees these names. The model sees `laws`, so changing these does not touch the game.
    lawsTitle: string; lawNames: Record<Law, string>; lawMeaning: Record<Law, string>;
    tagline: string; model: string; text: string; hint: string; example: string; build: string; records: string;
    sameWorldNote: string; peoples(n: number): string; map: string; branch: string; nobodyYet: string; now: string;
    finished: string; broken: string; sameWorld: string; newWorld: string; earlier: string; root: string;
    sheets: string; question1: string; question3: string; sheetHint: string; back: string; finish: string; missing(n: number): string;
    notSaved: string; result: string; chance(percent: number): string; pastShown: string; pastHidden: string; depth(from: number, to?: number): string;
    noOllama: string; noModels: string; noModel(model: string): string;
  };
}

export interface Answer { interpretation: string; law: Law }

export const languages: Record<Lang, Language> = { tr, en };

const OLLAMA = "http://127.0.0.1:11434";

export interface Model { name: string; size: number; capabilities?: string[] }

/** The models in the local Ollama that can write text. */
export async function installedModels(): Promise<Model[]> {
  const res = await fetch(`${OLLAMA}/api/tags`);
  const { models } = (await res.json()) as { models: Model[] };
  return models.filter((m) => m.capabilities?.includes("completion") ?? true);
}

/** The model's words are not trusted: returns null unless they fit the rules. */
export function parseAnswer(content: string, language: Language): Answer | null {
  try {
    const answer = JSON.parse(content);
    const law = (Object.keys(language.laws) as Law[]).find((l) => language.laws[l] === answer.law);
    const interpretation = String(answer.interpretation ?? "").replace(/\p{Cc}+/gu, " ").trim();
    return law && interpretation && interpretation.length <= 160 ? { interpretation, law } : null;
  } catch {
    return null;
  }
}

export async function read(model: string, lang: Lang, observation: Observation): Promise<Answer | null> {
  const language = languages[lang];
  const request = {
    model,
    stream: false,
    keep_alive: "30m",
    format: {
      type: "object",
      properties: {
        interpretation: { type: "string" },
        law: { type: "string", enum: Object.values(language.laws) },
      },
      required: ["interpretation", "law"],
    },
    options: { temperature: 0.8, num_ctx: 4096, num_predict: 160 },
    messages: [
      { role: "system", content: language.rules },
      { role: "user", content: language.observation(observation) },
    ],
  };
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const info = (await installedModels()).find((m) => m.name === model);
      const body = JSON.stringify({ ...request, think: info?.capabilities?.includes("thinking") ? false : undefined });
      const res = await fetch(`${OLLAMA}/api/chat`, { method: "POST", body, signal: AbortSignal.timeout(120_000) });
      const answer = parseAnswer((await res.json()).message?.content, language);
      if (answer) return answer;
    } catch { /* try once more, then the old law stays */ }
  }
  return null;
}
