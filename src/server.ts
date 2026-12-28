// Serves the screen and plays games for it. Listens only on this computer.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { stripTypeScriptTypes } from "node:module";
import { basename, join } from "node:path";
import { OLD_SIZE, SIZE } from "./engine.ts";
import { GAMES, newSeed, play, save, type Game } from "./game.ts";
import { installedModels, languages, read, type Lang } from "./reading.ts";
import { answerSheet, openSheet, sheets } from "./sheets.ts";

const PORT = Number(process.env.PORT ?? 4321);

// The browser runs the same engine and language files, with the types removed.
const SCRIPTS = ["/page/page.ts", "/page/tree.ts", "/page/sheet.ts", "/engine.ts", "/lang/tr.ts", "/lang/en.ts"];

const source = (path: string) => readFileSync(join(import.meta.dirname, path), "utf8");
const records = () => (existsSync(GAMES) ? readdirSync(GAMES).filter((f) => f.endsWith(".json")).sort().reverse() : []);
const load = (file: string): Game => JSON.parse(readFileSync(join(GAMES, file), "utf8"));

function send(res: ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(body));
}

export const server = createServer(async (req, res) => {
  try {
    await handle(req, res);
  } catch (error) {
    if (!res.headersSent) send(res, 500, { error: String(error) });
    else res.destroy();
  }
});

async function handle(req: IncomingMessage, res: ServerResponse) {
  // Other sites open in the browser must not reach the game.
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host ?? "")) return send(res, 403, {});
  const path = decodeURIComponent(new URL(req.url!, "http://localhost").pathname);

  if (req.method === "POST" && path === "/api/games") return playFor(req, res);
  const sheet = sheets().find((s) => path === `/api/sheets/${s.id}`);
  if (sheet && req.method === "POST") {
    const body = await readJson(req, res);
    return body && send(res, 200, answerSheet(sheet.id, body.answers, body.finished === true));
  }
  if (req.method !== "GET") return send(res, 405, {});

  if (path === "/") return void res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(source("page/index.html"));
  if (SCRIPTS.includes(path))
    return void res.writeHead(200, { "content-type": "text/javascript; charset=utf-8" }).end(stripTypeScriptTypes(source(path)));
  if (path === "/api/models") return send(res, 200, await installedModels().catch(() => null));
  if (path === "/api/games")
    return send(res, 200, records().map((file) => { const { lang, text, model } = load(file); return { file, lang, text, model }; }));
  if (path === "/api/sheets") return send(res, 200, sheets());
  if (sheet) return send(res, 200, openSheet(sheet.id));
  const file = records().find((f) => path === `/api/games/${f}`);
  return file ? send(res, 200, load(file)) : send(res, 404, {});
}

/** Asking for JSON keeps out forms posted by other sites. */
async function readJson(req: IncomingMessage, res: ServerResponse): Promise<any> {
  if (req.headers["content-type"] !== "application/json") return void send(res, 415, {});
  let body = "";
  for await (const chunk of req) if ((body += chunk).length > 10_000) return void send(res, 413, {});
  return JSON.parse(body);
}

/** Plays a game and streams it, one JSON object per line: the seed and size, then each reading, then the record's name. */
async function playFor(req: IncomingMessage, res: ServerResponse) {
  const body = await readJson(req, res);
  if (!body) return;
  const { lang, model, text, seed = newSeed(), size = SIZE } = body as { lang: Lang; model: string; text: string; seed?: number; size?: number };
  const isValid = Object.hasOwn(languages, lang) && typeof text === "string" && text.trim() && text.length <= 240 && Number.isInteger(seed) && [SIZE, OLD_SIZE].includes(size);
  if (!isValid || !(await installedModels()).some((m) => m.name === model)) return send(res, 400, {});

  const line = (message: object) => res.write(JSON.stringify(message) + "\n");
  res.writeHead(200, { "content-type": "application/x-ndjson" });
  line({ seed, size });
  const game = await play({ lang, seed, size, model, text: text.trim() }, {
    onNode: (node) => line({ node }),
    reader: (...args) => {
      if (res.destroyed) throw new Error("the page was closed");
      return read(...args);
    },
  });
  line({ file: basename(save(game)) });
  res.end();
}

if (import.meta.main) server.listen(PORT, "127.0.0.1", () => console.log(`Carta Vitae: http://localhost:${PORT}`));
