# Carta Vitae: Technical

> The rules are in `rules.md`, the design is in `game-design.md`.

## 1. Principles

1. **The engine knows nothing about the language model or the game's language.** It only takes laws and produces a world and its events.
2. **The world waits for the reading.** Nobody intervenes, so real time is not needed. The outcome does not depend on the model's speed.
3. **The record is the tree itself.** The language, the seed, the text and the nodes are enough to rebuild a game. The model is not called again.
4. **The model's output is not trusted.** The schema provides the form, the code validates the content.

## 2. Stack

| Part | Choice |
|---|---|
| Programming language | TypeScript |
| Runtime | Node |
| Language model | Ollama, running locally |
| Game languages | Turkish and English, one file per language |
| Record | One JSON file per game |
| Screen | A single page, map in Canvas, tree in SVG |

There is no database, queue, Worker, PixiJS or Tauri. They are added if a measurement calls for them.

## 3. Files

All names in the code are in English.

```
src/
  engine.ts      # rules, seeded randomness, events; no dependencies
  reading.ts     # prompt, Ollama call, validation of the answer
  game.ts        # loop: run the engine, read on events, write the tree
  main.ts        # the game in the terminal, showing a recorded tree
  server.ts      # serves the page, plays the game, sends the readings
  page/          # the screen: index.html, page.ts, tree.ts, sheet.ts
  sheets.ts      # the experiment's questions: sheets, answers, result
  experiment.ts  # the first experiment, 20 games
  lang/tr.ts     # Turkish texts
  lang/en.ts     # English texts
games/           # JSON records
```

## 4. Data

```ts
type Lang = "tr" | "en";
type Law = "lone" | "crowd" | "stranger" | "none";

type GameEvent =
  | { type: "famine" }
  | { type: "encounter"; kind: "met" | "took" | "lost" | "saved" | "wasSaved";
      people: number; households?: number }
  | { type: "split"; from: number; to: number };

interface TreeNode {
  id: number;
  people: number;
  parent: number | null;     // null: straight from the founding text
  generation: number;
  events: GameEvent[];
  households: number;        // state at the time of reading
  resources: number;
  interpretation: string;    // in the game's language
  law: Law | null;           // null: the first reading went unanswered
  unanswered?: boolean;
}

interface Game {
  readonly lang: Lang;       // chosen at the start, never changes
  seed: number;
  size?: number;             // missing in old records, which are 72 × 72
  text: string;
  model: string;
  version: string;           // engine and prompt version
  pastHidden?: boolean;      // experiment run B
  peoples: { id: number; name: string; color: number; endedAt?: number }[];
  nodes: TreeNode[];
}
```

Events are stored as data, not as sentences. The language file builds the sentence, so the engine stays unaware of language.

When the engine or the prompt changes, old records may give different results. That is why the version is stored.

## 5. Language

Every language file has the same shape and carries three things: the screen texts, the prompt (rules, event sentences, question) and the law names.

| Code | Turkish | English |
|---|---|---|
| `lone` | yalnız | the lone |
| `crowd` | kalabalık | the crowd |
| `stranger` | yabancı | the stranger |
| `none` | hiç kimse | no one |

- The model chooses a law by its name in the game's language, and the code maps it to a `Law` value. The two languages never mix in a prompt.
- The language is written into the `Game` record when the game is created. While a game is running, the screen shows no language option and the code does not allow a change.
- A recorded game opens in its own language.
- The names of the peoples are the same in both languages.

## 6. The loop

```ts
while (!engine.done) {
  const readers = engine.advance();          // run until an event or the end of the game
  const answers = [];
  for (const people of readers)
    answers.push(await read(game, branch(people), engine.observe(people)));
  engine.applyLaws(answers);                 // all together
  addToTree(answers);
}
```

`branch(people)` is the last 6 nodes on the path from the root to the people's latest node. This is the memory. Each call is independent and no earlier conversation is carried over.

- Randomness lives inside the engine and is seeded. `Math.random` is not used.
- Calls are made one after another. They all see the same moment, so the order does not affect the outcome.

## 7. Ollama

```ts
const t = languages[game.lang];              // the game's language file

await fetch("http://127.0.0.1:11434/api/chat", {
  method: "POST",
  body: JSON.stringify({
    model, stream: false, think: false, keep_alive: "30m",
    format: {
      type: "object",
      properties: {
        interpretation: { type: "string" },
        law: { type: "string", enum: Object.values(t.laws) },
      },
      required: ["interpretation", "law"],
    },
    options: { temperature: 0.8, num_ctx: 4096, num_predict: 160 },
    messages: [
      { role: "system", content: t.rules },
      { role: "user", content: t.observation(observation) },
    ],
  }),
});
```

- The `think` field is not sent to models that do not support it.
- No seed is sent to the model. The difference between runs A and A′ measures the model's own randomness.
- The temperature and token limit are starting values, to be adjusted by measurement.
- The founding text enters the prompt as **data**, in quotation marks.
- The interpretation cannot be empty or longer than 160 characters. The law must be one of the four names in the game's language.
- The model is chosen at the start of the game, after the language. The list comes from `/api/tags` and shows only models that can generate text.
- If Ollama is not running or the model is not installed, the game does not start and says why.

### Talking to the screen

- **The browser runs the same engine.** The server hands out the `.ts` files with their types removed. There is no build step.
- **Only the readings travel.** The server plays the game and sends every new node as a line of JSON. The page rebuilds the map from the seed and the laws. Going back to an old node works the same way.
- **The experiment's questions are answered on the screen.** The key stays on the server, and the result is shown only once every question is done.
- **If the page is closed, the game stops** and is not saved.
- The server listens only on `127.0.0.1` and refuses requests from other sites. Interpretations are displayed as plain text, not as HTML.

## 8. Choosing a model

The first candidates are `gemma4:e4b` and `qwen3:8b`. Which one reads better has not been measured yet. Both are given the same 20 observations, in Turkish and in English. A different model may turn out better in each language. They are compared on:

- Rate of valid answers and response time
- Naturalness of the language, judged without knowing which model wrote it
- Whether the answer stays in the game's language
- Number of invented events that are not on the branch
- Consistency between interpretation and law

## 9. Tests

- **Nature:** Block, blinker and glider behave as expected.
- **Price:** A people with zero resources cannot apply any exception.
- **Resources:** The stock never goes below zero or above its cap.
- **Replay:** A game rebuilt from its record reaches the same final state.
- **Reading:** Broken JSON, missing fields and timeouts do not stop the game.
- **Language:** Both language files have the same fields. Every law name maps to the right code. The same seed and the same laws produce the same world in both languages.

## 10. Roadmap

1. **Engine (done):** Simplified from the prototype, with tests. The four laws are tried without a model.
2. **Reading (done):** The two language files are written, Ollama is connected and the tree is printed to the terminal as plain text.
3. **Screen (done):** Playable in the browser, opens recorded games. Moved ahead of the experiment.
4. **Experiment (done in Turkish, English is next):** `game-design.md`, section 8. **If the answer to either of the first two questions is no, the screen is not developed further.**

## 11. Open issues

- The graphics card and memory of the target computer are unknown. The model size and the length of the pauses depend on them.
