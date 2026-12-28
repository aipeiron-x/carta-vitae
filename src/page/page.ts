// The screen. Runs the same engine as the server, so only the readings travel.
import { Engine, OLD_SIZE, replay, type Law } from "../engine.ts";
import type { Game, TreeNode } from "../game.ts";
import { en } from "../lang/en.ts";
import { tr } from "../lang/tr.ts";
import type { Lang, Model } from "../reading.ts";
import type { SheetInfo } from "../sheets.ts";
import { sheetScreen } from "./sheet.ts";
import { drawTree, lawShape, svg } from "./tree.ts";

export const COLORS = ["#ff6b57", "#ffd84a", "#57c4ff", "#ff9bd6", "#f5f5ee", "#a98bff", "#3fe0c5", "#d99b62", "#5a7dff", "#d8456f"];

type Settings = Pick<Game, "lang" | "model" | "text"> & { seed?: number; size?: number };
/** A game on the screen: its settings, the readings shown so far, and the world they led to. */
export interface Shown { game: Settings; nodes: TreeNode[]; engine: Engine }

export const languages = { tr, en };
export const main = document.querySelector("main")!;
const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));
const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: object = {}, ...children: (Node | string)[]) {
  const element = Object.assign(document.createElement(tag), props);
  element.append(...children);
  return element;
}
export const title = () => h("h1", {}, h("a", { href: "/" }, "Carta Vitae"));

// ---------- start ----------

async function startScreen(draft: Settings, earlier?: Shown) {
  const { ui } = languages[draft.lang];
  document.documentElement.lang = draft.lang;

  const languageButton = (lang: Lang, name: string) => {
    const button = h("button", { type: "button", lang, onclick: () => startScreen({ ...draft, lang, text: text.value, model: model.value || draft.model }, earlier) }, name);
    button.setAttribute("aria-pressed", String(lang === draft.lang));
    return button;
  };
  const model = h("select", { required: true });
  const text = h("textarea", { rows: 3, maxLength: 240, required: true, placeholder: ui.example, value: draft.text });
  const go = h("button", { className: "go", disabled: true }, ui.build);
  const problem = h("p", { role: "status" });
  const records = h("ul", { className: "records" });
  const sheets = h("ul", { className: "records" });
  const sheetsSection = h("section", { hidden: true }, h("h2", {}, ui.sheets), sheets);
  const recordsSection = h("section", { hidden: true }, h("h2", {}, ui.records), records);

  main.replaceChildren(title(), h("form", {
    className: "start",
    onsubmit: (event: Event) => {
      event.preventDefault();
      if (!text.value.trim()) return text.focus();
      live({ ...draft, model: model.value, text: text.value.trim() }, earlier);
    },
  },
    h("p", { className: "tagline" }, ui.tagline),
    ...(earlier ? [h("p", {}, ui.sameWorldNote)] : []),
    h("div", { className: "row" }, languageButton("tr", "Türkçe"), languageButton("en", "English")),
    h("label", {}, ui.model, model),
    h("label", {}, ui.text, text),
    h("p", { className: "soft" }, ui.hint),
    h("div", { className: "row" }, go),
    problem,
    sheetsSection,
    recordsSection,
  ));

  const models: Model[] | null = await (await fetch("/api/models")).json();
  if (!models?.length) problem.textContent = models ? ui.noModels : ui.noOllama;
  else {
    model.append(...models.map((m) => h("option", { value: m.name }, `${m.name} (${(m.size / 1e9).toFixed(1)} GB)`)));
    model.value = draft.model;
    if (!model.value) model.selectedIndex = 0;
    go.disabled = false;
  }
  const papers: SheetInfo[] = await (await fetch("/api/sheets")).json();
  sheetsSection.hidden = !papers.length;
  sheets.append(...papers.map((s) => h("li", {}, h("button", { type: "button", onclick: () => sheetScreen(s.id) },
    `${ui[s.question]} `, h("span", { className: "soft" }, `${s.answered}/${s.total}, ${s.id.split("/")[0]}`)))));
  const games: (Settings & { file: string })[] = await (await fetch("/api/games")).json();
  recordsSection.hidden = !games.length;
  records.append(...games.map((g) => h("li", {}, h("button", { type: "button", onclick: () => openRecord(g.file) },
    `“${g.text}” `, h("span", { className: "soft" }, `${g.lang}, ${g.model}`)))));
}

// ---------- game ----------

async function openRecord(file: string) {
  const { lang, model, text, seed, size = OLD_SIZE, nodes }: Game = await (await fetch(`/api/games/${encodeURIComponent(file)}`)).json();
  gameScreen({ game: { lang, model, text, seed, size }, nodes, engine: replay(seed, nodes, undefined, size) }).finish();
}

async function live(settings: Settings, earlier?: Shown) {
  const { ui } = languages[settings.lang];
  const response = await fetch("/api/games", {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(settings),
  });
  const messages = response.ok ? lines(response) : null;
  const { seed, size } = (await messages?.next())?.value ?? {};
  if (!messages || seed === undefined) return startScreen(settings, earlier);

  const engine = new Engine(seed, size);
  const shown: Shown = { game: { ...settings, seed, size }, nodes: [], engine };
  const screen = gameScreen(shown, earlier);
  try {
    while (!engine.done) {
      const readers = engine.tick();
      screen.passTime();
      if (!readers.length) {
        if (!isStill) await sleep(30);
        continue;
      }
      screen.say(ui.reading(readers.length)); // time stops here
      for (const _ of readers) {
        shown.nodes.push((await messages.next()).value.node);
        screen.render();
      }
      engine.applyLaws(shown.nodes.slice(-readers.length));
      screen.say("");
    }
    if (!(await messages.next()).value?.file) throw new Error("not saved");
    screen.finish();
  } catch {
    screen.say(ui.broken);
  }
}

/** Reads a stream of one JSON object per line. */
async function* lines(response: Response): AsyncGenerator<any, undefined> {
  const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
  for (let rest = ""; ; ) {
    const { value, done } = await reader.read();
    if (done) return;
    const parts = (rest + value).split("\n");
    rest = parts.pop()!;
    for (const part of parts) yield JSON.parse(part);
  }
}

function gameScreen(shown: Shown, earlier?: Shown) {
  const language = languages[shown.game.lang];
  const { ui } = language;
  document.documentElement.lang = shown.game.lang;
  let selected: { from: Shown; id: number } | null = null; // null follows the present

  const map = h("canvas", { id: "map" });
  map.setAttribute("role", "img");
  map.setAttribute("aria-label", ui.map);
  const count = h("p", { className: "count" });
  const message = h("p", { className: "message soft", role: "status" }, ui.building);
  const now = h("button", { hidden: true, onclick: () => { selected = null; render(); } }, ui.now);
  const branch = h("ol", { className: "branch" });
  const actions = h("div", { className: "row", hidden: true },
    h("button", { className: "go", onclick: () => startScreen(shown.game, shown) }, ui.sameWorld),
    h("button", { onclick: () => startScreen({ ...shown.game, seed: undefined, size: undefined }) }, ui.newWorld));
  const trees = [shown, ...(earlier ? [earlier] : [])].map((from) => ({ from, box: h("div", { className: "tree" }) }));

  main.replaceChildren(title(), h("p", { className: "text" }, `“${shown.game.text}”`),
    h("div", { className: "game" },
      h("section", {}, map, count, message, now),
      h("div", { className: "trees" }, actions, legend(),
        ...trees.map(({ from, box }) => h("section", {},
          ...(from === earlier ? [h("h2", {}, `${ui.earlier}: “${from.game.text}”`)] : []), box))),
      h("section", { className: "path" }, h("h2", {}, ui.branch), branch)));

  function legend() {
    const laws = Object.entries(ui.lawNames) as [Law, string][];
    return h("section", { className: "legend" }, h("h2", {}, ui.lawsTitle), h("ul", {}, ...laws.map(([law, name]) =>
      h("li", {}, svg("svg", { width: 18, height: 18, viewBox: "-9 -9 18 18", "aria-hidden": "true" }, lawShape(law, "currentColor")),
        h("span", {}, h("b", {}, name), h("span", { className: "soft" }, `: ${ui.lawMeaning[law]}`))))));
  }

  /** The map and the count, for the present or for the selected reading. */
  function passTime() {
    if (selected) return;
    paint(map, shown.engine);
    describe(shown.engine);
  }
  function describe(engine: Engine) {
    const { living } = engine;
    count.textContent = [ui.generation(engine.generation), ui.peoples(living.length), ui.households(living.reduce((sum, p) => sum + p.households, 0))].join(" · ");
  }

  function render() {
    const { from, id } = selected ?? { from: shown, id: shown.nodes.length - 1 };
    for (const tree of trees)
      drawTree(tree.box, tree.from, languages[tree.from.game.lang], tree.from === from ? id : -1,
        (id) => { selected = { from: tree.from, id }; render(); });
    now.hidden = !selected;
    if (selected) {
      const past = replay(from.game.seed!, from.nodes, from.nodes[id].generation, from.game.size);
      paint(map, past);
      describe(past);
    } else passTime();
    showBranch(from, id);
  }

  /** Every reading on the way from the root to this one. */
  function showBranch(from: Shown, tip: number) {
    const { event, noLaw, ui } = languages[from.game.lang];
    const path: TreeNode[] = [];
    for (let id: number | null = tip; id !== null && id >= 0; id = from.nodes[id].parent) path.unshift(from.nodes[id]);
    const name = (people: number) => from.engine.peoples[people].name;
    branch.replaceChildren(
      h("li", {}, h("p", { className: "soft" }, ui.root), h("q", {}, from.game.text)),
      ...path.map((n) => h("li", { className: n.id === tip ? "selected" : "" },
        h("p", { className: "soft" }, h("b", { style: `color:${COLORS[from.engine.peoples[n.people].color]}` }, name(n.people)),
          ` · ${ui.generation(n.generation)} · ${ui.households(n.households)}`),
        h("p", { className: "soft" }, n.events.map((e) => event(e, n.people, name)).join(" ")),
        n.unanswered ? h("p", {}, ui.unanswered) : h("q", {}, n.interpretation),
        h("p", {}, `→ ${n.law ? ui.lawNames[n.law] : noLaw}`))),
      ...(path.length ? [] : [h("li", { className: "soft" }, ui.nobodyYet)]));
  }

  new ResizeObserver(render).observe(trees[0].box);
  render();
  return {
    render, passTime,
    say(words: string) { message.textContent = words; },
    finish() { message.textContent = ui.finished; actions.hidden = false; render(); },
  };
}

function paint(canvas: HTMLCanvasElement, engine: Engine) {
  const size = 8, side = engine.size;
  if (canvas.width !== side * size) canvas.width = canvas.height = side * size;
  const pen = canvas.getContext("2d")!;
  engine.owner.forEach((id, cell) => {
    const x = (cell % side) * size, y = Math.floor(cell / side) * size, land = engine.land[cell];
    pen.fillStyle = `rgb(${13 + land * 50} ${26 + land * 118} ${21 + land * 52})`;
    pen.fillRect(x, y, size, size);
    if (id < 0) return;
    pen.fillStyle = COLORS[engine.peoples[id].color];
    pen.fillRect(x + 0.5, y + 0.5, size - 1, size - 1);
  });
}

if (location.hash) sheetScreen(location.hash.slice(1));
else startScreen({ lang: navigator.language.startsWith("tr") ? "tr" : "en", model: "gemma4:e4b", text: "" });
