// The experiment's questions, one at a time.
import type { Sheet } from "../sheets.ts";
import { h, languages, main, title } from "./page.ts";

const LETTERS = ["a", "b", "c", "d"];

export async function sheetScreen(id: string) {
  const url = `/api/sheets/${id}`;
  let sheet: Sheet = await (await fetch(url)).json();
  const { ui } = languages[sheet.lang];
  const { items, question } = sheet;
  let { answers } = sheet;
  let at = answers.indexOf(null); // the first unanswered one
  if (at < 0) at = items.length;
  document.documentElement.lang = sheet.lang;

  let saving = Promise.resolve(); // one at a time, so that an older save never overwrites a newer one
  const save = (finished = false) => saving = saving.then(async () => {
    const response = await fetch(url, {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ answers, finished }),
    });
    sheet = await response.json();
  }).catch(() => alert(ui.notSaved));
  const show = (index: number) => { at = index; render(); };
  const choose = (letter: string) => {
    if (at >= items.length || LETTERS.indexOf(letter) >= items[at].options.length) return;
    answers = answers.with(at, letter);
    save();
    show(at + 1);
  };

  function render() {
    if (sheet.scores) return main.replaceChildren(title(), result());
    const heading = h("h2", { tabIndex: -1 }, ui[question]);
    const back = h("button", { onclick: () => show(at - 1), disabled: at === 0 }, ui.back);
    if (at === items.length) {
      const missing = answers.filter((a) => !a).length;
      const next = missing
        ? h("button", { className: "go", onclick: () => show(answers.indexOf(null)) }, `${answers.indexOf(null) + 1}`)
        : h("button", { className: "go", onclick: () => save(true).then(render) }, ui.finish);
      main.replaceChildren(title(), h("div", { className: "sheet" }, heading, h("p", {}, ui.missing(missing)), h("div", { className: "row" }, back, next)));
    } else {
      const { text, options } = items[at];
      main.replaceChildren(title(), h("div", { className: "sheet" },
        h("div", {}, h("p", { className: "soft" }, `${at + 1} / ${items.length}`), h("progress", { max: items.length, value: at })),
        heading,
        h("p", { className: "text" }, `“${text}”`),
        h("div", { className: options.length < 3 ? "options few" : "options" }, ...options.map((option, i) => {
          const button = h("button", { onclick: () => choose(LETTERS[i]) }, h("b", {}, LETTERS[i]),
            h("ul", {}, ...option.split(/(?<=\.) /).map((sentence) => h("li", {}, sentence))));
          button.setAttribute("aria-pressed", String(answers[at] === LETTERS[i]));
          return button;
        })),
        h("div", { className: "row" }, back),
        h("p", { className: "soft" }, ui.sheetHint)));
    }
    heading.focus({ preventScroll: true });
    scrollTo(0, 0);
  }

  function result() {
    return h("div", { className: "sheet" }, h("h2", {}, ui[question]), h("p", { className: "text" }, ui.result),
      h("dl", { className: "scores" }, ...sheet.scores!.map((s) => h("div", {},
        h("dt", {}, s.run ? (s.run === "A" ? ui.pastShown : ui.pastHidden) : ui.depth(s.from!, s.to)),
        h("dd", {}, `${s.right} / ${s.total}`)))),
      h("p", { className: "soft" }, ui.chance(100 / items[0].options.length)));
  }

  document.onkeydown = (event) => {
    if (!event.metaKey && !event.ctrlKey && !event.altKey && LETTERS.includes(event.key) && main.querySelector(".options")) choose(event.key);
  };
  render();
}
