import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

process.env.GAMES = mkdtempSync(join(tmpdir(), "carta-"));
const { answerSheet, openSheet, sheets } = await import("./sheets.ts");
const folder = join(process.env.GAMES, "experiment-tr-test");
mkdirSync(folder);
writeFileSync(join(folder, "question3.txt"), '1. "bir "iki""\n   a) X.\n   b) Y.\n\n2. "üç"\n   a) X.\n   b) Y.\n');
writeFileSync(join(folder, "question3-key.csv"), "no,run,depth,answer\n1,A,1,b\n2,C,5,a");

test("a sheet is saved, scored once finished, and then closed", () => {
  const id = "experiment-tr-test/question3";
  assert.deepEqual(openSheet(id).items[0], { text: 'bir "iki"', options: ["X.", "Y."] });

  assert.equal(answerSheet(id, ["b", "z"], true).scores, undefined); // one answer is missing
  assert.deepEqual(sheets(), [{ id, question: "question3", answered: 1, total: 2 }]);

  const { scores } = answerSheet(id, ["b", "b"], true);
  assert.deepEqual(scores?.map((s) => [s.right, s.total]), [[1, 1], [0, 0], [0, 1]]);
  assert.deepEqual(answerSheet(id, ["a", "a"], false).answers, ["b", "b"]);
});
