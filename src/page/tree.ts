// The tree of readings: time runs left to right, every people has its own row.
import { ERA, LAST_GENERATION, type Law, type People } from "../engine.ts";
import type { Language } from "../reading.ts";
import { COLORS, h, type Shown } from "./page.ts";

const ROW = 58;
const TOP = 24;
const LEFT = 16;
const TIP = 290; // room for each people's last words

export function svg(tag: string, attributes: Record<string, string | number> = {}, ...children: Node[]) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
  element.append(...children);
  return element;
}

/** Each law has its own shape, so colour can stay with the people. */
export function lawShape(law: Law | null, color: string) {
  const open = { fill: "var(--bg)", stroke: color, "stroke-width": 2.5 };
  switch (law) {
    case "lone": return svg("circle", { r: 5, ...open });
    case "crowd": return svg("circle", { r: 6.5, fill: color });
    case "stranger": return svg("path", { d: "M0-7.5L7.5 0L0 7.5L-7.5 0Z", ...open });
    case "none": return svg("rect", { x: -5.5, y: -5.5, width: 11, height: 11, fill: color });
    default: return svg("circle", { r: 2.5, fill: color });
  }
}

/** A people's children sit under it, the latest split closest, so that no branch crosses another. */
function order(peoples: People[], origin: number | null = null): People[] {
  const children = peoples.filter((p) => p.origin === origin);
  if (origin !== null) children.reverse();
  return children.flatMap((p) => [p, ...order(peoples, p.id)]);
}

export function drawTree(box: HTMLElement, { nodes, engine }: Shown, language: Language, selected: number, select: (id: number) => void) {
  const { ui } = language;
  const rows = order(engine.peoples);
  const width = Math.max(680, box.clientWidth);
  const height = TOP + rows.length * ROW;
  const x = (generation: number) => LEFT + (generation / LAST_GENERATION) * (width - LEFT - TIP - 16);
  const y = (people: number) => TOP + (rows.findIndex((p) => p.id === people) + 0.5) * ROW;
  const root = { x: LEFT, y: TOP + (rows.length * ROW) / 2 };

  const picture = svg("svg", { width, height, viewBox: `0 0 ${width} ${height}` });
  for (let g = ERA; g <= LAST_GENERATION; g += ERA) {
    const label = svg("text", { x: x(g), y: 12, "text-anchor": "middle" });
    label.textContent = String(g);
    picture.append(svg("path", { d: `M${x(g)} ${TOP}V${height}`, stroke: "var(--line)", "stroke-width": 1, opacity: 0.6 }), label);
  }

  for (const people of rows) {
    const color = COLORS[people.color];
    const own = nodes.filter((n) => n.people === people.id);
    const row = y(people.id);
    const end = x(people.endedAt ?? engine.generation);
    const firstRead = own.length ? x(own[0].generation) : end;
    const line = (d: string, opacity: number) =>
      picture.append(svg("path", { d, fill: "none", stroke: color, "stroke-width": 2.5, opacity }));

    if (people.origin === null) {
      // From the founding text to the first reading: carried, but not yet read.
      line(`M${root.x} ${root.y}C${root.x + 30} ${root.y} ${root.x} ${row} ${root.x + 34} ${row}H${Math.max(firstRead, root.x + 34)}`, 0.3);
    } else if (own.length) line(`M${firstRead - 14} ${y(people.origin)}C${firstRead} ${y(people.origin)} ${firstRead - 14} ${row} ${firstRead} ${row}`, 1);
    if (own.length) line(`M${firstRead} ${row}H${end}`, 1);
    if (people.endedAt !== undefined) picture.append(svg("path", { d: `M${end} ${row - 6}V${row + 6}`, stroke: color, "stroke-width": 2.5 }));

    const words = own.findLast((n) => !n.unanswered)?.interpretation;
    const tip = svg("foreignObject", { x: width - TIP, y: row - ROW / 2, width: TIP, height: ROW });
    tip.append(h("div", { className: people.endedAt === undefined ? "tip" : "tip ended" },
      h("b", { style: `color:${color}` }, people.name + (people.endedAt === undefined ? "" : ` · ${ui.ended(people.endedAt)}`)),
      h("span", { title: words ?? "" }, words ? `“${words}”` : "")));
    picture.append(tip);
  }
  picture.append(svg("circle", { cx: root.x, cy: root.y, r: 7, fill: "var(--ink)" }));

  for (const node of nodes) {
    const people = engine.peoples[node.people];
    const isSame = node.parent !== null && nodes[node.parent].interpretation === node.interpretation;
    const mark = lawShape(node.law, COLORS[people.color]);
    if (isSame) mark.setAttribute("opacity", "0.45");
    const button = svg("g", {
      class: node.id === selected ? "node selected" : "node", transform: `translate(${x(node.generation)} ${y(node.people)})`,
      role: "button", tabindex: 0, "data-id": node.id,
      "aria-label": `${people.name}, ${ui.generation(node.generation)}: ${node.interpretation || ui.unanswered}. ${node.law ? language.laws[node.law] : language.noLaw}`,
    }, svg("circle", { r: 11, class: "halo" }), mark);
    button.addEventListener("click", () => select(node.id));
    button.addEventListener("keydown", (event) => {
      const { key } = event as KeyboardEvent;
      if (key === "Enter" || key === " ") { event.preventDefault(); select(node.id); }
    });
    picture.append(button);
  }

  const focused = box.contains(document.activeElement) ? (document.activeElement as SVGElement).dataset.id : undefined;
  box.replaceChildren(picture);
  if (focused) box.querySelector<SVGElement>(`[data-id="${focused}"]`)?.focus();
}
