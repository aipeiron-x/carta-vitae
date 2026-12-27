import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { request } from "node:http";
import type { AddressInfo } from "node:net";
import { server } from "./server.ts";

let port = 0;
before(() => new Promise<void>((done) => server.listen(0, "127.0.0.1", () => { port = (server.address() as AddressInfo).port; done(); })));
after(() => server.close());

const ask = (path: string, { method = "GET", headers = {}, body = "" } = {}) =>
  new Promise<{ status: number; text: string }>((done, fail) => {
    const req = request({ port, path, method, headers }, async (res) => {
      let text = "";
      for await (const chunk of res) text += chunk;
      done({ status: res.statusCode!, text });
    });
    req.on("error", fail).end(body);
  });
const json = { "content-type": "application/json" };

test("the page gets the engine and languages as plain JavaScript", async () => {
  assert.equal((await ask("/")).status, 200);
  for (const path of ["/page/page.ts", "/page/tree.ts", "/page/sheet.ts", "/engine.ts", "/lang/tr.ts", "/lang/en.ts"]) {
    const { status, text } = await ask(path);
    assert.equal(status, 200);
    assert.doesNotMatch(text, /import type|interface /);
  }
});

test("nothing else is served", async () => {
  for (const path of ["/server.ts", "/api/games/..%2F..%2Fpackage.json", "/../package.json", "/%2e%2e/package.json"])
    assert.equal((await ask(path)).status, 404);
  assert.equal((await ask("/", { headers: { host: "evil.example" } })).status, 403);
});

test("bad games are refused", async () => {
  const post = (game: object, headers: object = json) => ask("/api/games", { method: "POST", headers, body: JSON.stringify(game) });
  assert.equal((await post({}, { "content-type": "text/plain" })).status, 415);
  assert.equal((await post({ lang: "xx", text: "a", model: "m", seed: 1 })).status, 400);
  assert.equal((await post({ lang: "tr", text: " ", model: "m", seed: 1 })).status, 400);
  assert.equal((await post({ lang: "tr", text: "a".repeat(241), model: "m", seed: 1 })).status, 400);
});
